import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { extractApiError, formatRupiah } from '../../services/format';

/**
 * Halaman Keranjang Belanja (Fitur Baru UAS) dan Checkout multi-item dengan upload bukti bayar.
 */
export default function CartPage() {
  const { cart, loading, updateItem, removeItem, fetchCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errState, setErrState] = useState({ message: '', errors: {} });

  const handleQty = async (item, nextQty) => {
    if (nextQty < 1) return;
    setErrState({ message: '', errors: {} });
    try {
      await updateItem(item.id, nextQty);
    } catch (err) {
      setErrState(extractApiError(err));
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrState({ message: '', errors: {} });

    const formData = new FormData();
    formData.append('shipping_address', shippingAddress);
    if (proofFile) formData.append('payment_proof', proofFile);

    try {
      await api.post('/checkout', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      await fetchCart();
      navigate('/my-orders', { state: { success: 'Checkout berhasil! Pesanan Anda sedang menunggu verifikasi.' } });
    } catch (err) {
      setErrState(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Memuat keranjang belanja..." />;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom" style={{ borderColor: '#262626' }}>
        <div>
          <span className="badge rounded-0 bg-neon fw-bold mb-1">SHOPPING CART</span>
          <h2 className="font-display text-uppercase text-white m-0">KERANJANG BELANJA</h2>
        </div>
        <Link to="/" className="btn btn-outline-light rounded-0 btn-sm">LANJUT BELANJA</Link>
      </div>

      <ErrorAlert message={errState.message} errors={errState.errors} onClose={() => setErrState({ message: '', errors: {} })} />

      {cart.items.length === 0 ? (
        <EmptyState
          icon="bi-cart-x"
          title="Keranjang Masih Kosong"
          subtitle="Pilih pakaian streetwear favoritmu di katalog untuk mulai berbelanja."
          action={<Link to="/" className="btn btn-neon px-4">JELAJAHI KATALOG</Link>}
        />
      ) : (
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="d-flex flex-column gap-3">
              {cart.items.map((item) => (
                <div key={item.id} className="p-3 border d-flex gap-3 align-items-center" style={{ backgroundColor: '#121212', borderColor: '#262626' }}>
                  <img src={item.product?.image_url} alt={item.product?.name} style={{ width: '70px', height: '86px', objectFit: 'cover' }} className="border border-secondary" />
                  <div className="flex-grow-1 overflow-hidden">
                    <Link to={`/product/${item.product?.slug}`} className="text-white text-decoration-none fw-bold text-uppercase d-block text-truncate small">
                      {item.product?.name}
                    </Link>
                    <div className="text-secondary small">Size {item.product?.size} &bull; {formatRupiah(item.product?.price)}</div>
                    <div className="d-flex align-items-center gap-2 mt-2">
                      <div className="input-group input-group-sm" style={{ width: '110px' }}>
                        <button className="btn btn-dark border-secondary rounded-0" onClick={() => handleQty(item, item.quantity - 1)}>-</button>
                        <span className="form-control bg-dark border-secondary text-white text-center">{item.quantity}</span>
                        <button className="btn btn-dark border-secondary rounded-0" onClick={() => handleQty(item, item.quantity + 1)}>+</button>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="btn btn-outline-danger btn-sm rounded-0">
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                  <div className="text-end fw-bold text-neon">{formatRupiah(item.subtotal)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-5">
            <form onSubmit={handleCheckout} className="p-4 border" style={{ backgroundColor: '#121212', borderColor: '#262626' }}>
              <h5 className="text-white text-uppercase fw-bold mb-3 border-bottom pb-2" style={{ borderColor: '#262626' }}>
                RINGKASAN &amp; CHECKOUT
              </h5>
              <div className="d-flex justify-content-between mb-2 small text-secondary">
                <span>Total Item</span>
                <span className="text-white fw-semibold">{cart.total_items} pcs</span>
              </div>
              <div className="d-flex justify-content-between mb-3 fs-5 fw-bold">
                <span>Total Bayar</span>
                <span className="text-neon">{formatRupiah(cart.total_price)}</span>
              </div>

              <div className="mb-3">
                <label className="form-label text-secondary small text-uppercase fw-semibold">Alamat Lengkap Pengiriman</label>
                <textarea rows={3} className="form-control rounded-0 bg-dark border-secondary text-white" required value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="Jl. Sudirman No. 10, Jakarta Selatan..." />
              </div>

              <div className="mb-4">
                <label className="form-label text-secondary small text-uppercase fw-semibold">Bukti Transfer (Opsional)</label>
                <input type="file" accept="image/*" className="form-control rounded-0 bg-dark border-secondary text-white" onChange={(e) => setProofFile(e.target.files[0] || null)} />
              </div>

              <button type="submit" disabled={submitting} className="btn btn-neon w-100 py-3 text-uppercase fw-bold">
                {submitting ? 'MEMPROSES...' : 'PROSES CHECKOUT SEKARANG'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
