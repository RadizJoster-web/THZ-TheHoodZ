<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi data pesanan beserta detail item dan bukti bayar ke JSON API.
 */
class OrderResource extends JsonResource
{
    /**
     * Mengubah transaksi pesanan menjadi array JSON.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_code' => $this->order_code,
            'user_id' => $this->user_id,
            'user' => new UserResource($this->whenLoaded('user')),
            'product_id' => $this->product_id,
            'product' => new ProductResource($this->whenLoaded('product')),
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'quantity' => $this->quantity,
            'total_price' => $this->total_price,
            'shipping_address' => $this->shipping_address,
            'payment_proof' => $this->payment_proof,
            'payment_proof_url' => $this->payment_proof ? asset('storage/' . $this->payment_proof) : null,
            'status' => $this->status,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
