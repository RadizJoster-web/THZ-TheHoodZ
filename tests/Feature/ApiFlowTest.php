<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pengujian otomatis alur utama Laravel REST API TheHoodZ (Auth, Role, Cart, Admin, Report).
 */
class ApiFlowTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Mengisi database testing dengan data awal sebelum setiap pengujian.
     */
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }
    /**
     * Memastikan endpoint publik katalog dan kategori merespons 200 JSON.
     */
    public function test_public_catalog_endpoints_work(): void
    {
        $this->getJson('/api/categories')->assertOk()->assertJson(['success' => true]);
        $this->getJson('/api/products?sort=price_low')->assertOk()->assertJson(['success' => true]);
    }

    /**
     * Memastikan akses tanpa token ditolak (401) dan login salah ditolak (401).
     */
    public function test_authentication_and_unauthorized_rejection(): void
    {
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();

        $this->postJson('/api/login', [
            'email' => 'admin@thehoodz.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized();
    }

    /**
     * Memastikan customer dapat mengakses keranjang, namun ditolak (403) pada endpoint admin.
     */
    public function test_customer_role_can_access_cart_and_is_blocked_from_admin(): void
    {
        $customer = User::where('email', 'customer@thehoodz.com')->firstOrFail();

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/cart')
            ->assertOk()
            ->assertJson(['success' => true]);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertForbidden();
    }

    /**
     * Memastikan admin dapat mengakses dashboard, laporan penjualan, dan seluruh endpoint CRUD.
     */
    public function test_admin_role_can_access_dashboard_crud_and_sales_report(): void
    {
        $admin = User::where('email', 'admin@thehoodz.com')->firstOrFail();

        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/dashboard')->assertOk();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/reports/sales')->assertOk();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/categories')->assertOk();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/products')->assertOk();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/orders')->assertOk();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/users')->assertOk();
    }
}
