<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration untuk tabel keranjang belanja pelanggan TheHoodZ.
 */
return new class extends Migration
{
    /**
     * Menjalankan migrasi tabel cart_items.
     */
    public function up(): void
    {
        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->unsignedInteger('quantity')->default(1);
            $table->timestamps();

            $table->unique(['user_id', 'product_id']);
        });
    }

    /**
     * Membatalkan migrasi tabel cart_items.
     */
    public function down(): void
    {
        Schema::dropIfExists('cart_items');
    }
};
