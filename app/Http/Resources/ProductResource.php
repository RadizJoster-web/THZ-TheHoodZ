<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi data model Product beserta URL gambar ke format JSON API.
 */
class ProductResource extends JsonResource
{
    /**
     * Mengubah data produk menjadi array JSON dengan URL publik lengkap.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $gallery = [];
        if ($this->image) {
            $gallery[] = $this->image;
        }
        if (is_array($this->images)) {
            foreach ($this->images as $img) {
                if (!in_array($img, $gallery, true)) {
                    $gallery[] = $img;
                }
            }
        }

        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'name' => $this->name,
            'slug' => $this->slug,
            'size' => $this->size,
            'price' => $this->price,
            'stock' => $this->stock,
            'image' => $this->image,
            'image_url' => $this->image ? asset('storage/' . $this->image) : asset('storage/products/hoodie-boxy-black.jpg'),
            'gallery_urls' => array_map(fn(string $path) => asset('storage/' . $path), $gallery),
            'description' => $this->description,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
