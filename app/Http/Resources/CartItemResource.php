<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi data item keranjang belanja ke format JSON API.
 */
class CartItemResource extends JsonResource
{
    /**
     * Mengubah item keranjang menjadi array JSON beserta subtotal.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $unitPrice = $this->product ? $this->product->price : 0;

        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'quantity' => $this->quantity,
            'subtotal' => $unitPrice * $this->quantity,
            'product' => new ProductResource($this->whenLoaded('product')),
        ];
    }
}
