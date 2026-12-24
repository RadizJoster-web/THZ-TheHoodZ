<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Menyediakan endpoint katalog publik (kategori, daftar & detail produk).
 */
class ApiCatalogController extends Controller
{
    /**
     * Mengambil daftar seluruh kategori beserta jumlah produk.
     */
    public function categories(): JsonResponse
    {
        $categories = Category::withCount('products')->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => CategoryResource::collection($categories),
        ]);
    }

    /**
     * Mengambil daftar produk dengan dukungan search, filter, sorting, dan pagination.
     */
    public function products(Request $request): JsonResponse
    {
        $query = Product::with('category')->latest();

        if ($request->filled('search')) {
            $keyword = $request->input('search');
            $query->where(function ($q) use ($keyword) {
                $q->where('name', 'like', "%{$keyword}%")
                  ->orWhere('description', 'like', "%{$keyword}%");
            });
        }

        if ($request->filled('category')) {
            $slug = $request->input('category');
            $query->whereHas('category', fn($q) => $q->where('slug', $slug));
        }

        if ($request->filled('size')) {
            $query->where('size', $request->input('size'));
        }

        match ($request->input('sort')) {
            'price_low' => $query->reorder('price', 'asc'),
            'price_high' => $query->reorder('price', 'desc'),
            'name' => $query->reorder('name', 'asc'),
            default => null,
        };

        $perPage = min(max((int) $request->input('per_page', 10), 1), 50);
        $products = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => ProductResource::collection($products->items()),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    /**
     * Mengambil detail produk berdasarkan slug beserta produk serupa.
     */
    public function show(string $slug): JsonResponse
    {
        $product = Product::with('category')->where('slug', $slug)->firstOrFail();

        $related = Product::with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'product' => new ProductResource($product),
                'related' => ProductResource::collection($related),
            ],
        ]);
    }
}
