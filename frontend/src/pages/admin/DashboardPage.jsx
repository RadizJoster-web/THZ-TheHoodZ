import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardCharts from '../../components/admin/DashboardCharts';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import api from '../../services/api';
import { extractApiError, formatRupiah } from '../../services/format';

/**
 * Halaman utama Executive Dashboard Admin terhubung ke GET /api/admin/dashboard.
 */
export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Memuat statistik dashboard..." />;
  if (error) return <ErrorAlert message={error} />;

  const { cards, revenue_chart, stock_chart, recent_orders, low_stock_products } = data;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold text-white mb-1">Executive Dashboard</h4>
          <span className="text-muted small">Ringkasan performa finansial, transaksi, dan stok TheHoodZ secara real-time.</span>
        </div>
        <Link to="/admin/reports" className="btn btn-sm btn-neon px-3">
          <i className="bi bi-bar-chart-line me-1" /> Laporan Penjualan
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card card-admin p-3 h-100">
            <span className="text-muted small">Total Pendapatan Bersih</span>
            <div className="fs-4 fw-bold text-white mt-1">{formatRupiah(cards.total_revenue)}</div>
            <span className="text-emerald small">Paid, Shipped, Completed</span>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card card-admin p-3 h-100">
            <span className="text-muted small">Total Pesanan Masuk</span>
            <div className="fs-4 fw-bold text-white mt-1">{cards.total_orders} <span className="fs-6 text-muted">transaksi</span></div>
            <span className="text-amber small">{cards.pending_orders} Menunggu Verifikasi</span>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card card-admin p-3 h-100">
            <span className="text-muted small">Produk &amp; Total Stok</span>
            <div className="fs-4 fw-bold text-white mt-1">{cards.total_stock} <span className="fs-6 text-muted">pcs</span></div>
            <span className="text-info small">{cards.total_products} SKU Aktif</span>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card card-admin p-3 h-100">
            <span className="text-muted small">Pelanggan Terdaftar</span>
            <div className="fs-4 fw-bold text-white mt-1">{cards.total_customers} <span className="fs-6 text-muted">customer</span></div>
            <span className="text-muted small">Akun aktif terdaftar</span>
          </div>
        </div>
      </div>

      <DashboardCharts revenueChart={revenue_chart} stockChart={stock_chart} totalRevenue={cards.total_revenue} />

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card card-admin p-4 h-100">
            <div className="d-flex justify-content-between mb-3">
              <h6 className="fw-semibold text-white m-0">5 Pesanan Terbaru</h6>
              <Link to="/admin/orders" className="text-emerald small text-decoration-none">Lihat Semua &rarr;</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-admin align-middle mb-0 small">
                <thead><tr><th>Kode</th><th>Pembeli</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {recent_orders.map((o) => (
                    <tr key={o.id}>
                      <td className="font-monospace text-white">{o.order_code}</td>
                      <td>{o.user?.name || o.user?.username}</td>
                      <td className="fw-semibold">{formatRupiah(o.total_price)}</td>
                      <td><span className="badge bg-secondary text-uppercase">{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card card-admin p-4 h-100">
            <h6 className="fw-semibold text-white mb-3">Stok Menipis (&le; 5 pcs)</h6>
            {low_stock_products.length === 0 ? (
              <p className="text-muted small mb-0">Semua stok produk dalam batas aman.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {low_stock_products.map((p) => (
                  <li key={p.id} className="list-group-item bg-transparent text-white d-flex justify-content-between px-0 border-secondary">
                    <span className="small text-truncate me-2">{p.name}</span>
                    <span className="badge bg-danger rounded-pill">{p.stock} pcs</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
