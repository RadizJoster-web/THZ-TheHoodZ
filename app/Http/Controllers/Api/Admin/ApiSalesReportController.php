<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Menyediakan Laporan Penjualan (Sales Report) terfilter untuk Admin API.
 */
class ApiSalesReportController extends Controller
{
    /**
     * Menghasilkan ringkasan omzet, produk terlaris, dan daftar transaksi sesuai filter tanggal/status.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['user', 'items.product']);

        if ($request->filled('start_date')) {
            $query->whereDate('created_at', '>=', $request->input('start_date'));
        }
        if ($request->filled('end_date')) {
            $query->whereDate('created_at', '<=', $request->input('end_date'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $orders = $query->latest()->get();
        $paidOrders = $orders->whereIn('status', ['paid', 'shipped', 'completed']);

        $topProducts = OrderItem::select(
            'product_id',
            DB::raw('SUM(quantity) as total_sold'),
            DB::raw('SUM(subtotal) as total_revenue')
        )
            ->whereIn('order_id', $paidOrders->pluck('id'))
            ->with('product:id,name,size,price')
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => [
                    'total_transactions' => $orders->count(),
                    'valid_transactions' => $paidOrders->count(),
                    'total_items_sold' => (int) $paidOrders->sum('quantity'),
                    'total_revenue' => (int) $paidOrders->sum('total_price'),
                ],
                'top_products' => $topProducts,
                'transactions' => OrderResource::collection($orders),
            ],
        ]);
    }
}
