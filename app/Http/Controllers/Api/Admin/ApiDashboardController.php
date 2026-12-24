<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ProductResource;
use App\Services\DashboardStatsService;
use Illuminate\Http\JsonResponse;

/**
 * Menyediakan data statistik dan visualisasi Dashboard Admin via REST API.
 */
class ApiDashboardController extends Controller
{
    public function __construct(protected DashboardStatsService $statsService) {}

    /**
     * Mengembalikan ringkasan KPI, data Chart.js, pesanan terbaru, dan stok menipis.
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'cards' => $this->statsService->getSummaryCards(),
                'revenue_chart' => $this->statsService->getMonthlyRevenueChart(),
                'stock_chart' => $this->statsService->getCategoryStockDistribution(),
                'status_counts' => $this->statsService->getOrderStatusCounts(),
                'recent_orders' => OrderResource::collection($this->statsService->getRecentOrders()),
                'low_stock_products' => ProductResource::collection($this->statsService->getLowStockProducts()),
            ],
        ]);
    }
}
