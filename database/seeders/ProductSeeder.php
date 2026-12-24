<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

/**
 * Seeder 7 produk mockup TheHoodZ (5 produk berbeda + 2 produk varian sama).
 */
class ProductSeeder extends Seeder
{
    /**
     * Menjalankan seeding data mockup produk pakaian TheHoodZ.
     */
    public function run(): void
    {
        $hoodie = Category::where('slug', 'hoodie')->firstOrFail();
        $jacket = Category::where('slug', 'jacket')->firstOrFail();
        $sweater = Category::where('slug', 'sweater')->firstOrFail();
        $baju = Category::where('slug', 'baju')->firstOrFail();

        $products = [
            // 5 Produk Mockup Masing-Masing Berbeda
            [
                'category_id' => $hoodie->id,
                'name' => 'THZ Signature Boxy Heavy Hoodie Black',
                'slug' => 'thz-signature-boxy-heavy-hoodie-black',
                'size' => 'L',
                'price' => 320000,
                'stock' => 25,
                'image' => 'products/hoodie-boxy-black.jpg',
                'images' => ['products/hoodie-boxy-black.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Heavyweight cotton fleece 380 gsm dengan potongan boxy drop-shoulder, saku kanguru ganda, dan woven tag neon lime khas TheHoodZ.',
            ],
            [
                'category_id' => $jacket->id,
                'name' => 'THZ Urban Tactical Coach Jacket Olive',
                'slug' => 'thz-urban-tactical-coach-jacket-olive',
                'size' => 'L',
                'price' => 350000,
                'stock' => 14,
                'image' => 'products/jacket-coach-olive.jpg',
                'images' => ['products/jacket-coach-olive.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Bahan taslan water-repellent warna army olive dengan furing jaring bernapas dan kancing snap matte black.',
            ],
            [
                'category_id' => $jacket->id,
                'name' => 'THZ Stealth Leather-Trim Varsity Jacket',
                'slug' => 'thz-stealth-leather-trim-varsity-jacket',
                'size' => 'M',
                'price' => 450000,
                'stock' => 8,
                'image' => 'products/jacket-varsity-black.jpg',
                'images' => ['products/jacket-varsity-black.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Kombinasi badan wol hitam pekat dengan lengan semi-kulit matte dan rib kerah bergaris aksen acid neon lime.',
            ],
            [
                'category_id' => $sweater->id,
                'name' => 'THZ Vintage Wash Crewneck Heather Grey',
                'slug' => 'thz-vintage-wash-crewneck-heather-grey',
                'size' => 'XL',
                'price' => 275000,
                'stock' => 18,
                'image' => 'products/sweater-crewneck-grey.jpg',
                'images' => ['products/sweater-crewneck-grey.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Crewneck sweatshirt katun fleece 330 gsm vintage wash dengan rib leher dan pergelangan tangan tebal anti melar.',
            ],
            [
                'category_id' => $baju->id,
                'name' => 'THZ Heavy Graphic Boxy Tee Raw White',
                'slug' => 'thz-heavy-graphic-boxy-tee-raw-white',
                'size' => 'M',
                'price' => 165000,
                'stock' => 40,
                'image' => 'products/tshirt-graphic-white.jpg',
                'images' => ['products/tshirt-graphic-white.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Cotton combed 16s heavy knit 235 gsm warna raw white dengan sablon tipografi brutalist THE HOODZ kontras tinggi.',
            ],

            // 2 Produk Mockup Sama (Varian Ukuran Berbeda dari Produk yang Sama)
            [
                'category_id' => $hoodie->id,
                'name' => 'THZ Signature Boxy Heavy Hoodie Black (Size M)',
                'slug' => 'thz-signature-boxy-heavy-hoodie-black-m',
                'size' => 'M',
                'price' => 320000,
                'stock' => 4,
                'image' => 'products/hoodie-boxy-black.jpg',
                'images' => ['products/hoodie-boxy-black.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Varian ukuran M dari THZ Signature Boxy Heavy Hoodie Black berbahan cotton fleece 380 gsm.',
            ],
            [
                'category_id' => $hoodie->id,
                'name' => 'THZ Signature Boxy Heavy Hoodie Black (Size XL)',
                'slug' => 'thz-signature-boxy-heavy-hoodie-black-xl',
                'size' => 'XL',
                'price' => 320000,
                'stock' => 12,
                'image' => 'products/hoodie-boxy-black.jpg',
                'images' => ['products/hoodie-boxy-black.jpg', 'products/detail-fabric-spec.svg'],
                'description' => 'Varian ukuran XL dari THZ Signature Boxy Heavy Hoodie Black berbahan cotton fleece 380 gsm.',
            ],
        ];

        foreach ($products as $data) {
            Product::updateOrCreate(['slug' => $data['slug']], $data);
        }
    }
}
