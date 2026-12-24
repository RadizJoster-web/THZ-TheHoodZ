<?php

namespace Database\Seeders;

use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

/**
 * Seeder untuk data transaksi pesanan awal, detail item, dan keranjang belanja.
 */
class OrderSeeder extends Seeder
{
    /**
     * Menjalankan seeding pesanan awal beserta order_items dan cart_items.
     */
    public function run(): void
    {
        $customer = User::where('role', 'customer')->first();
        $products = Product::all();

        if (!$customer || $products->count() < 7) {
            return;
        }

        $samples = [
            [
                'order_code' => 'THZ-20260915-0001',
                'items' => [['product' => $products[0], 'qty' => 1], ['product' => $products[6], 'qty' => 1]],
                'status' => 'completed',
                'created_at' => Carbon::now()->subMonths(3)->setDay(15),
            ],
            [
                'order_code' => 'THZ-20261010-0002',
                'items' => [['product' => $products[2], 'qty' => 2]],
                'status' => 'shipped',
                'created_at' => Carbon::now()->subMonths(2)->setDay(10),
            ],
            [
                'order_code' => 'THZ-20261105-0003',
                'items' => [['product' => $products[3], 'qty' => 1], ['product' => $products[4], 'qty' => 2]],
                'status' => 'paid',
                'created_at' => Carbon::now()->subMonths(1)->setDay(5),
            ],
            [
                'order_code' => 'THZ-20261201-0004',
                'items' => [['product' => $products[2], 'qty' => 1]],
                'status' => 'paid',
                'created_at' => Carbon::now()->subWeeks(2),
            ],
            [
                'order_code' => 'THZ-20261220-0005',
                'items' => [['product' => $products[5], 'qty' => 1]],
                'status' => 'pending',
                'created_at' => Carbon::now()->subDays(1),
            ],
        ];

        foreach ($samples as $sample) {
            $totalPrice = 0;
            $totalQty = 0;
            foreach ($sample['items'] as $line) {
                $totalPrice += $line['product']->price * $line['qty'];
                $totalQty += $line['qty'];
            }

            $order = Order::updateOrCreate(
                ['order_code' => $sample['order_code']],
                [
                    'user_id' => $customer->id,
                    'product_id' => $sample['items'][0]['product']->id,
                    'quantity' => $totalQty,
                    'total_price' => $totalPrice,
                    'shipping_address' => 'Jl. Boulevard Raya Blok A4 No. 12, Kelapa Gading, Jakarta Utara',
                    'payment_proof' => null,
                    'status' => $sample['status'],
                    'created_at' => $sample['created_at'],
                    'updated_at' => $sample['created_at'],
                ]
            );

            OrderItem::where('order_id', $order->id)->delete();
            foreach ($sample['items'] as $line) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $line['product']->id,
                    'quantity' => $line['qty'],
                    'unit_price' => $line['product']->price,
                    'subtotal' => $line['product']->price * $line['qty'],
                ]);
            }
        }

        CartItem::updateOrCreate(
            ['user_id' => $customer->id, 'product_id' => $products[0]->id],
            ['quantity' => 1]
        );
    }
}
