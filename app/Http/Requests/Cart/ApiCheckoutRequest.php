<?php

namespace App\Http\Requests\Cart;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi proses checkout melalui REST API (dari keranjang atau direct).
 */
class ApiCheckoutRequest extends FormRequest
{
    /**
     * Memastikan pengguna sudah login.
     */
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    /**
     * Aturan validasi checkout API.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'product_id' => 'nullable|exists:products,id',
            'quantity' => 'nullable|integer|min:1',
            'shipping_address' => 'required|string|min:15|max:500',
            'payment_proof' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ];
    }

    /**
     * Pesan kesalahan validasi Bahasa Indonesia.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'product_id.exists' => 'Produk yang dipilih tidak ditemukan.',
            'quantity.min' => 'Jumlah pembelian minimal 1 item.',
            'shipping_address.required' => 'Alamat pengiriman lengkap wajib diisi.',
            'shipping_address.min' => 'Alamat pengiriman minimal 15 karakter.',
            'shipping_address.max' => 'Alamat pengiriman maksimal 500 karakter.',
            'payment_proof.image' => 'Bukti pembayaran harus berupa file gambar.',
            'payment_proof.mimes' => 'Format gambar harus jpeg, png, jpg, atau webp.',
            'payment_proof.max' => 'Ukuran gambar maksimal 2MB.',
        ];
    }
}
