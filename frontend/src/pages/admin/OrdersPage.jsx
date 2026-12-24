import { useCallback, useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import PaginationBar from '../../components/common/PaginationBar';
import api from '../../services/api';
import { extractApiError, formatDate, formatRupiah } from '../../services/format';

const STATUSES = ['', 'pending', 'paid', 'shipped', 'completed', 'cancelled'];

/**
 * Halaman Manajemen Pesanan & Verifikasi Bukti Pembayaran Admin via REST API.
 */
export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/orders', { params: { status: statusFilter || undefined, search: search || undefined, page } })
      .then((res) => { setOrders(res.data.data); setMeta(res.data.meta); })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [statusFilter, search, page]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleStatusChange = async (order, nextStatus) => {
    try {
      await api.put(`/admin/orders/${order.id}`, {
        status: nextStatus,
        shipping_address: order.shipping_address,
      });
      loadOrders();
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus pesanan ini?')) return;
    try {
      await api.delete(`/admin/orders/${id}`);
      loadOrders();
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  return (
    <div>
      <h4 className="fw-bold text-white mb-1">Pesanan &amp; Verifikasi Bukti Bayar</h4>
      <p className="text-muted small mb-4">Filter status transaksi, lihat bukti transfer, dan perbarui status pengiriman.</p>

      <ErrorAlert message={error} onClose={() => setError('')} />

      <div className="card card-admin p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-wrap gap-1">
            {STATUSES.map((st) => (
              <button key={st || 'all'} onClick={() => { setStatusFilter(st); setPage(1); }} className={`btn btn-sm rounded-pill px-3 ${statusFilter === st ? 'btn-neon' : 'btn-dark text-muted'}`}>
                {st ? st.toUpperCase() : 'SEMUA'}
              </button>
            ))}
          </div>
          <input className="form-control form-control-sm" style={{ maxWidth: '240px' }} placeholder="Cari invoice / pembeli..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>

        {loading ? <LoadingState /> : orders.length === 0 ? <EmptyState title="Belum Ada Pesanan" /> : (
          <>
            <div className="table-responsive">
              <table className="table table-admin align-middle mb-0 small">
                <thead><tr><th>Invoice</th><th>Pembeli</th><th>Item</th><th>Total</th><th>Bukti</th><th>Status</th><th className="text-end">Aksi</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <div className="font-monospace text-white fw-semibold">{o.order_code}</div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>{formatDate(o.created_at)}</div>
                      </td>
                      <td>
                        <div className="text-white">{o.user?.name || o.user?.username}</div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{o.user?.email}</div>
                      </td>
                      <td>
                        {o.items?.length > 0 ? o.items.map((it) => (
                          <div key={it.id}>{it.product?.name} &times; {it.quantity}</div>
                        )) : <div>{o.product?.name} &times; {o.quantity}</div>}
                      </td>
                      <td className="fw-bold text-white">{formatRupiah(o.total_price)}</td>
                      <td>
                        {o.payment_proof_url ? (
                          <a href={o.payment_proof_url} target="_blank" rel="noreferrer" className="badge bg-info-subtle text-info text-decoration-none">
                            <i className="bi bi-image me-1" /> Lihat
                          </a>
                        ) : <span className="text-muted">-</span>}
                      </td>
                      <td>
                        <select className="form-select form-select-sm" style={{ minWidth: '120px' }} value={o.status} onChange={(e) => handleStatusChange(o, e.target.value)}>
                          {STATUSES.filter(Boolean).map((st) => <option key={st} value={st}>{st.toUpperCase()}</option>)}
                        </select>
                      </td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(o.id)}><i className="bi bi-trash" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
