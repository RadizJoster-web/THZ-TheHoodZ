<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Requests\Order\UpdateOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\FileUploadService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Mengelola CRUD Pesanan & Verifikasi Bukti Pembayaran melalui REST API Admin.
 */
class ApiOrderController extends Controller
{
    public function __construct(protected FileUploadService $fileService) {}

    /**
     * Menampilkan daftar pesanan dengan filter status, search, sorting, dan pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['user', 'product', 'items.product']);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('search')) {
            $kw = $request->input('search');
            $query->where(function ($q) use ($kw) {
                $q->where('order_code', 'like', "%{$kw}%")
                  ->orWhereHas('user', fn($u) => $u->where('name', 'like', "%{$kw}%")->orWhere('email', 'like', "%{$kw}%"));
            });
        }

        $orders = $query->latest()->paginate(min(max((int) $request->input('per_page', 10), 1), 50));

        return response()->json([
            'success' => true,
            'data' => OrderResource::collection($orders->items()),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    /**
     * Membuat pesanan manual baru dari dashboard Admin.
     */
    public function store(StoreOrderRequest $request): JsonResponse
    {
        $product = Product::findOrFail($request->input('product_id'));
        $qty = (int) $request->input('quantity');
        $proofPath = $request->hasFile('payment_proof')
            ? $this->fileService->upload($request->file('payment_proof'), 'payments')
            : null;

        $order = Order::create([
            'order_code' => 'THZ-' . Carbon::now()->format('Ymd') . '-' . strtoupper(substr(uniqid(), -4)),
            'user_id' => $request->input('user_id'),
            'product_id' => $product->id,
            'quantity' => $qty,
            'total_price' => $product->price * $qty,
            'shipping_address' => $request->input('shipping_address'),
            'payment_proof' => $proofPath,
            'status' => $request->input('status'),
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => $qty,
            'unit_price' => $product->price,
            'subtotal' => $product->price * $qty,
        ]);

        $product->decrement('stock', $qty);

        return response()->json([
            'success' => true,
            'message' => 'Pesanan manual berhasil dibuat.',
            'data' => new OrderResource($order->load(['user', 'product', 'items.product'])),
        ], 201);
    }

    /**
     * Menampilkan detail lengkap satu pesanan.
     */
    public function show(Order $order): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => new OrderResource($order->load(['user', 'product', 'items.product'])),
        ]);
    }

    /**
     * Memperbarui status pesanan dan menyesuaikan stok jika dibatalkan.
     */
    public function update(UpdateOrderRequest $request, Order $order): JsonResponse
    {
        $order->load('items.product');
        $oldStatus = $order->status;
        $newStatus = $request->input('status');

        if ($request->hasFile('payment_proof')) {
            $this->fileService->delete($order->payment_proof);
            $order->payment_proof = $this->fileService->upload($request->file('payment_proof'), 'payments');
        }

        if ($newStatus === 'cancelled' && $oldStatus !== 'cancelled') {
            foreach ($order->items as $item) {
                $item->product?->increment('stock', $item->quantity);
            }
        } elseif ($oldStatus === 'cancelled' && $newStatus !== 'cancelled') {
            foreach ($order->items as $item) {
                $item->product?->decrement('stock', $item->quantity);
            }
        }

        $order->status = $newStatus;
        $order->shipping_address = $request->input('shipping_address');
        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Status pesanan berhasil diperbarui.',
            'data' => new OrderResource($order->load(['user', 'product', 'items.product'])),
        ]);
    }

    /**
     * Menghapus pesanan dan berkas bukti pembayaran terkait.
     */
    public function destroy(Order $order): JsonResponse
    {
        $this->fileService->delete($order->payment_proof);
        $order->delete();

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dihapus.',
        ]);
    }
}
