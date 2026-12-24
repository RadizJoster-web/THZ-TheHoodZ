<?php

namespace App\Http\Requests\Cart;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi penambahan atau perubahan jumlah item keranjang belanja.
 */
class CartItemRequest extends FormRequest
{
    /**
     * Memastikan pengguna sudah terautentikasi.
     */
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    /**
     * Aturan validasi item keranjang.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'product_id' => $isUpdate ? 'sometimes|exists:products,id' : 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ];
    }

    /**
     * Pesan validasi dalam Bahasa Indonesia.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'product_id.required' => 'Produk wajib dipilih.',
            'product_id.exists' => 'Produk tidak ditemukan.',
            'quantity.required' => 'Jumlah produk wajib diisi.',
            'quantity.min' => 'Jumlah produk minimal 1 item.',
        ];
    }
}
