import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import api from '../../services/api';
import { extractApiError, formatDate, formatRupiah } from '../../services/format';

const STATUS_BADGE = {
  pending: 'bg-warning text-black',
  paid: 'bg-info text-black',
  shipped: 'bg-primary text-white',
  completed: 'bg-success text-white',
  cancelled: 'bg-danger text-white',
};

/**
 * Halaman riwayat pesanan pelanggan beserta detail item dan upload bukti transfer.
 */
export default function MyOrdersPage() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');
  const [uploadingId, setUploadingId] = useState(null);

  const loadOrders = () => {
    setLoading(true);
    api
      .get('/my-orders')
      .then((res) => setOrders(res.data.data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUploadProof = async (orderId, file) => {
    if (!file) return;
    setUploadingId(orderId);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('payment_proof', file);
    try {
      await api.post(`/my-orders/${orderId}/upload-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Bukti pembayaran berhasil diunggah.');
      loadOrders();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom" style={{ borderColor: '#262626' }}>
        <div>
          <span className="badge rounded-0 bg-neon fw-bold mb-1">TRANSACTION LOG</span>
          <h2 className="font-display text-uppercase text-white m-0">PESANAN SAYA</h2>
        </div>
        <Link to="/" className="btn btn-outline-light rounded-0 btn-sm">BELANJA LAGI</Link>
      </div>

      {success && <div className="alert alert-success rounded-0 border-0 py-2 small">{success}</div>}
      <ErrorAlert message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingState message="Memuat riwayat pesanan..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="bi-bag-x"
          title="Belum Ada Pesanan"
          subtitle="Anda belum pernah melakukan transaksi di TheHoodZ."
          action={<Link to="/" className="btn btn-neon px-4">JELAJAHI KATALOG</Link>}
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => (
            <div key={order.id} className="p-3 p-md-4 border" style={{ backgroundColor: '#121212', borderColor: '#262626' }}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2 mb-3" style={{ borderColor: '#222' }}>
                <div>
                  <span className="font-monospace fw-bold text-white">{order.order_code}</span>
                  <span className="text-secondary small ms-2">&bull; {formatDate(order.created_at)}</span>
                </div>
                <span className={`badge rounded-0 px-2 py-1 fw-bold text-uppercase ${STATUS_BADGE[order.status] || 'bg-secondary'}`}>
                  {order.status}
                </span>
              </div>

              <div className="d-flex flex-column gap-2 mb-3">
                {(order.items?.length ? order.items : [{ id: 0, product: order.product, quantity: order.quantity, subtotal: order.total_price }]).map((line) => (
                  <div key={line.id} className="d-flex align-items-center gap-3">
                    <img src={line.product?.image_url} alt={line.product?.name} style={{ width: '50px', height: '62px', objectFit: 'cover' }} className="border border-secondary" />
                    <div className="flex-grow-1">
                      <div className="text-white fw-semibold small text-uppercase">{line.product?.name}</div>
                      <div className="text-secondary small">Size {line.product?.size} &times; {line.quantity} pcs</div>
                    </div>
                    <div className="text-white small fw-semibold">{formatRupiah(line.subtotal)}</div>
                  </div>
                ))}
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top border-dark">
                <div className="small text-secondary"><i className="bi bi-geo-alt me-1" />{order.shipping_address}</div>
                <div className="d-flex align-items-center gap-3">
                  <span className="fs-5 fw-bold text-neon">{formatRupiah(order.total_price)}</span>
                  {order.status === 'pending' && (
                    <label className="btn btn-sm btn-neon mb-0" style={{ cursor: 'pointer' }}>
                      {uploadingId === order.id ? 'MENGUNGGAH...' : order.payment_proof_url ? 'GANTI BUKTI' : 'UPLOAD BUKTI'}
                      <input type="file" accept="image/*" className="d-none" onChange={(e) => handleUploadProof(order.id, e.target.files[0])} />
                    </label>
                  )}
                  {order.payment_proof_url && (
                    <a href={order.payment_proof_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-secondary text-white rounded-0">
                      <i className="bi bi-eye me-1" /> Bukti
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
