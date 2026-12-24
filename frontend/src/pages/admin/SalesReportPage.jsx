import { useCallback, useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import api from '../../services/api';
import { extractApiError, formatDate, formatRupiah } from '../../services/format';

/**
 * Halaman Laporan Penjualan (Fitur Baru UAS) dengan filter tanggal/status & produk terlaris.
 */
export default function SalesReportPage() {
  const [report, setReport] = useState(null);
  const [filters, setFilters] = useState({ start_date: '', end_date: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReport = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/reports/sales', {
        params: {
          start_date: filters.start_date || undefined,
          end_date: filters.end_date || undefined,
          status: filters.status || undefined,
        },
      })
      .then((res) => setReport(res.data.data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { loadReport(); }, [loadReport]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold text-white mb-1">Laporan Penjualan (Sales Report)</h4>
          <span className="text-muted small">Rekap omzet, volume item terjual, dan daftar produk terlaris.</span>
        </div>
        <button className="btn btn-outline-light btn-sm" onClick={() => window.print()}>
          <i className="bi bi-printer me-1" /> Cetak Laporan
        </button>
      </div>

      <ErrorAlert message={error} onClose={() => setError('')} />

      <div className="card card-admin p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small text-muted mb-1">Tanggal Mulai</label>
            <input type="date" className="form-control form-control-sm" value={filters.start_date} onChange={(e) => setFilters({ ...filters, start_date: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small text-muted mb-1">Tanggal Akhir</label>
            <input type="date" className="form-control form-control-sm" value={filters.end_date} onChange={(e) => setFilters({ ...filters, end_date: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small text-muted mb-1">Status Transaksi</label>
            <select className="form-select form-select-sm" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="shipped">Shipped</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="col-md-3">
            <button className="btn btn-secondary btn-sm w-100" onClick={() => setFilters({ start_date: '', end_date: '', status: '' })}>
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {loading ? <LoadingState message="Menyusun laporan penjualan..." /> : !report ? null : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card card-admin p-3">
                <span className="text-muted small">Total Omzet Valid</span>
                <div className="fs-4 fw-bold text-emerald mt-1">{formatRupiah(report.summary.total_revenue)}</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card card-admin p-3">
                <span className="text-muted small">Total Transaksi Valid / Semua</span>
                <div className="fs-4 fw-bold text-white mt-1">{report.summary.valid_transactions} / {report.summary.total_transactions}</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card card-admin p-3">
                <span className="text-muted small">Total Item Terjual</span>
                <div className="fs-4 fw-bold text-neon mt-1">{report.summary.total_items_sold} pcs</div>
              </div>
            </div>
          </div>

          <div className="card card-admin p-4 mb-4">
            <h6 className="fw-bold text-white mb-3">Top 5 Produk Terlaris</h6>
            {report.top_products.length === 0 ? <p className="text-muted small mb-0">Belum ada penjualan pada periode ini.</p> : (
              <div className="table-responsive">
                <table className="table table-admin align-middle mb-0 small">
                  <thead><tr><th>Produk</th><th>Ukuran</th><th>Terjual</th><th className="text-end">Total Pendapatan</th></tr></thead>
                  <tbody>
                    {report.top_products.map((tp, idx) => (
                      <tr key={idx}>
                        <td className="text-white fw-semibold">{tp.product?.name || '-'}</td>
                        <td>{tp.product?.size || '-'}</td>
                        <td><span className="badge bg-neon text-black">{tp.total_sold} pcs</span></td>
                        <td className="text-end fw-bold">{formatRupiah(tp.total_revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card card-admin p-4">
            <h6 className="fw-bold text-white mb-3">Rincian Transaksi</h6>
            {report.transactions.length === 0 ? <EmptyState title="Tidak Ada Transaksi" /> : (
              <div className="table-responsive">
                <table className="table table-admin align-middle mb-0 small">
                  <thead><tr><th>Invoice</th><th>Tanggal</th><th>Pembeli</th><th>Qty</th><th>Status</th><th className="text-end">Total</th></tr></thead>
                  <tbody>
                    {report.transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="font-monospace text-white">{t.order_code}</td>
                        <td className="text-muted">{formatDate(t.created_at)}</td>
                        <td>{t.user?.name || t.user?.username}</td>
                        <td>{t.quantity} pcs</td>
                        <td><span className="badge bg-secondary text-uppercase">{t.status}</span></td>
                        <td className="text-end fw-bold">{formatRupiah(t.total_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
