<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\CartItemRequest;
use App\Http\Resources\CartItemResource;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Mengelola fitur Keranjang Belanja (Cart) pelanggan melalui REST API.
 */
class ApiCartController extends Controller
{
    /**
     * Menampilkan isi keranjang belanja pengguna yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $items = CartItem::with('product.category')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        $totalPrice = $items->sum(fn($item) => ($item->product?->price ?? 0) * $item->quantity);
        $totalQty = $items->sum('quantity');

        return response()->json([
            'success' => true,
            'data' => [
                'items' => CartItemResource::collection($items),
                'total_items' => $totalQty,
                'total_price' => $totalPrice,
            ],
        ]);
    }

    /**
     * Menambahkan produk ke keranjang belanja atau menambah jumlahnya.
     */
    public function store(CartItemRequest $request): JsonResponse
    {
        $product = Product::findOrFail($request->input('product_id'));
        $existing = CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        $newQty = ($existing ? $existing->quantity : 0) + (int) $request->input('quantity');
        if ($newQty > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => "Stok tidak mencukupi. Sisa stok tersedia: {$product->stock} pcs.",
            ], 422);
        }

        $cartItem = CartItem::updateOrCreate(
            ['user_id' => $request->user()->id, 'product_id' => $product->id],
            ['quantity' => $newQty]
        );
        $cartItem->load('product.category');

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil ditambahkan ke keranjang.',
            'data' => new CartItemResource($cartItem),
        ], 201);
    }

    /**
     * Memperbarui jumlah item tertentu di dalam keranjang belanja.
     */
    public function update(CartItemRequest $request, CartItem $cartItem): JsonResponse
    {
        if ($cartItem->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $qty = (int) $request->input('quantity');
        if ($qty > $cartItem->product->stock) {
            return response()->json([
                'success' => false,
                'message' => "Jumlah melebihi stok tersedia ({$cartItem->product->stock} pcs).",
            ], 422);
        }

        $cartItem->update(['quantity' => $qty]);
        $cartItem->load('product.category');

        return response()->json([
            'success' => true,
            'message' => 'Jumlah keranjang diperbarui.',
            'data' => new CartItemResource($cartItem),
        ]);
    }

    /**
     * Menghapus item dari keranjang belanja pelanggan.
     */
    public function destroy(Request $request, CartItem $cartItem): JsonResponse
    {
        if ($cartItem->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $cartItem->delete();

        return response()->json([
            'success' => true,
            'message' => 'Item berhasil dihapus dari keranjang.',
        ]);
    }
}
