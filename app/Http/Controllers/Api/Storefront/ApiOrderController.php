<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\ApiCheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\FileUploadService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Mengelola checkout (keranjang/direct), riwayat pesanan, dan upload bukti bayar API.
 */
class ApiOrderController extends Controller
{
    public function __construct(protected FileUploadService $fileService) {}

    /**
     * Menampilkan daftar riwayat pesanan pelanggan yang sedang login.
     */
    public function myOrders(Request $request): JsonResponse
    {
        $orders = Order::with(['product', 'items.product'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => OrderResource::collection($orders),
        ]);
    }

    /**
     * Memproses checkout dari keranjang belanja atau pembelian langsung (direct).
     */
    public function checkout(ApiCheckoutRequest $request): JsonResponse
    {
        $user = $request->user();
        $lines = [];
        $clearCart = false;

        if ($request->filled('product_id')) {
            $product = Product::findOrFail($request->input('product_id'));
            $qty = (int) ($request->input('quantity') ?: 1);
            if ($product->stock < $qty) {
                return response()->json(['success' => false, 'message' => 'Stok produk tidak mencukupi.'], 422);
            }
            $lines[] = ['product' => $product, 'quantity' => $qty];
        } else {
            $cartItems = CartItem::with('product')->where('user_id', $user->id)->get();
            if ($cartItems->isEmpty()) {
                return response()->json(['success' => false, 'message' => 'Keranjang belanja masih kosong.'], 422);
            }
            foreach ($cartItems as $item) {
                if (!$item->product || $item->product->stock < $item->quantity) {
                    return response()->json([
                        'success' => false,
                        'message' => "Stok {$item->product?->name} tidak mencukupi.",
                    ], 422);
                }
                $lines[] = ['product' => $item->product, 'quantity' => $item->quantity];
            }
            $clearCart = true;
        }

        $proofPath = $request->hasFile('payment_proof')
            ? $this->fileService->upload($request->file('payment_proof'), 'payments')
            : null;

        $order = DB::transaction(function () use ($user, $request, $lines, $proofPath, $clearCart) {
            $totalPrice = 0;
            $totalQty = 0;
            foreach ($lines as $line) {
                $totalPrice += $line['product']->price * $line['quantity'];
                $totalQty += $line['quantity'];
            }

            $orderCode = 'THZ-' . Carbon::now()->format('Ymd') . '-' . strtoupper(substr(uniqid(), -4));
            $order = Order::create([
                'order_code' => $orderCode,
                'user_id' => $user->id,
                'product_id' => $lines[0]['product']->id,
                'quantity' => $totalQty,
                'total_price' => $totalPrice,
                'shipping_address' => $request->input('shipping_address'),
                'payment_proof' => $proofPath,
                'status' => 'pending',
            ]);

            foreach ($lines as $line) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $line['product']->id,
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['product']->price,
                    'subtotal' => $line['product']->price * $line['quantity'],
                ]);
                $line['product']->decrement('stock', $line['quantity']);
            }

            if ($clearCart) {
                CartItem::where('user_id', $user->id)->delete();
            }

            return $order->load(['product', 'items.product']);
        });

        return response()->json([
            'success' => true,
            'message' => "Pesanan {$order->order_code} berhasil dibuat!",
            'data' => new OrderResource($order),
        ], 201);
    }

    /**
     * Mengunggah atau mengganti foto bukti transfer pada pesanan berstatus pending.
     */
    public function uploadProof(Request $request, Order $order): JsonResponse
    {
        if ($order->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        if ($order->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Bukti bayar hanya dapat diubah ketika status masih Pending.',
            ], 422);
        }

        $request->validate([
            'payment_proof' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ], [
            'payment_proof.required' => 'Foto bukti transfer wajib dipilih.',
            'payment_proof.image' => 'File harus berupa gambar.',
            'payment_proof.max' => 'Ukuran file maksimal 2MB.',
        ]);

        $this->fileService->delete($order->payment_proof);
        $order->payment_proof = $this->fileService->upload($request->file('payment_proof'), 'payments');
        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Bukti pembayaran berhasil diunggah.',
            'data' => new OrderResource($order->load(['product', 'items.product'])),
        ]);
    }
}
