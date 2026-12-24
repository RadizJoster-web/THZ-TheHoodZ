<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\FileUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Mengelola CRUD Produk Pakaian & Multi-Image Upload melalui REST API Admin.
 */
class ApiProductController extends Controller
{
    public function __construct(protected FileUploadService $fileService) {}

    /**
     * Menampilkan daftar produk dengan search, filter kategori/ukuran, sorting, dan pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Product::with('category');

        if ($request->filled('search')) {
            $kw = $request->input('search');
            $query->where(fn($q) => $q->where('name', 'like', "%{$kw}%")->orWhere('slug', 'like', "%{$kw}%"));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->input('category_id'));
        }
        if ($request->filled('size')) {
            $query->where('size', $request->input('size'));
        }

        $sortBy = in_array($request->input('sort_by'), ['name', 'price', 'stock', 'created_at'], true)
            ? $request->input('sort_by') : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';
        $products = $query->orderBy($sortBy, $sortDir)->paginate(min(max((int) $request->input('per_page', 10), 1), 50));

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
     * Menyimpan produk baru beserta unggahan multi-gambar.
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $gallery = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $gallery[] = $this->fileService->upload($file, 'products');
            }
        }

        $product = Product::create([
            'category_id' => $request->input('category_id'),
            'name' => $request->input('name'),
            'slug' => Str::slug($request->input('name') . '-' . Str::random(4)),
            'size' => $request->input('size'),
            'price' => $request->input('price'),
            'stock' => $request->input('stock'),
            'image' => $gallery[0] ?? null,
            'images' => $gallery,
            'description' => $request->input('description'),
        ])->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Produk baru berhasil ditambahkan.',
            'data' => new ProductResource($product),
        ], 201);
    }

    /**
     * Menampilkan detail produk berdasarkan ID.
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => new ProductResource($product->load('category')),
        ]);
    }

    /**
     * Memperbarui data produk dan mengganti gambar jika diunggah berkas baru.
     */
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->only(['category_id', 'name', 'size', 'price', 'stock', 'description']);

        if ($request->hasFile('images')) {
            if (is_array($product->images)) {
                foreach ($product->images as $oldImg) {
                    $this->fileService->delete($oldImg);
                }
            }
            $gallery = [];
            foreach ($request->file('images') as $file) {
                $gallery[] = $this->fileService->upload($file, 'products');
            }
            $data['images'] = $gallery;
            $data['image'] = $gallery[0];
        }

        $product->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil diperbarui.',
            'data' => new ProductResource($product->load('category')),
        ]);
    }

    /**
     * Menghapus produk beserta berkas gambarnya dari storage.
     */
    public function destroy(Product $product): JsonResponse
    {
        if (is_array($product->images)) {
            foreach ($product->images as $img) {
                $this->fileService->delete($img);
            }
        } else {
            $this->fileService->delete($product->image);
        }

        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil dihapus.',
        ]);
    }
}
