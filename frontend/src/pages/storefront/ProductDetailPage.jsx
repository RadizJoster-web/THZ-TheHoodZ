import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import ProductCard from '../../components/storefront/ProductCard';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { extractApiError, formatRupiah } from '../../services/format';

/**
 * Halaman detail produk dengan galeri multi-gambar, tombol Tambah ke Keranjang, dan Direct Checkout.
 */
export default function ProductDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setLoading(true);
    setFeedback({ type: '', text: '' });
    api
      .get(`/products/${slug}`)
      .then((res) => {
        const prod = res.data.data.product;
        setProduct(prod);
        setRelated(res.data.data.related || []);
        setActiveImage(prod.image_url);
        setQty(1);
      })
      .catch((err) => setFeedback({ type: 'error', text: extractApiError(err).message }))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = async (goToCart = false) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await addToCart(product.id, qty);
      if (goToCart) {
        navigate('/cart');
      } else {
        setFeedback({ type: 'success', text: 'Produk berhasil ditambahkan ke keranjang belanja!' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: extractApiError(err).message });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingState message="Memuat detail produk..." />;
  if (!product) return <div className="container py-5"><ErrorAlert message={feedback.text || 'Produk tidak ditemukan.'} /></div>;

  return (
    <div className="container-fluid px-3 px-md-4 px-lg-5 py-4">
      <div className="row g-4 g-lg-5">
        <div className="col-lg-5">
          <div className="border p-2 mb-2 bg-black text-center" style={{ borderColor: '#262626' }}>
            <div className="d-flex align-items-center justify-content-center" style={{ height: 'min(50vh, 420px)' }}>
              <img src={activeImage} alt={product.name} className="img-fluid" style={{ maxHeight: '100%', objectFit: 'contain' }} />
            </div>
          </div>

          {product.gallery_urls?.length > 1 && (
            <div className="d-flex gap-2 overflow-x-auto pb-2">
              {product.gallery_urls.map((url, idx) => (
                <button key={idx} type="button" onClick={() => setActiveImage(url)} className="p-0 border bg-black flex-shrink-0" style={{ width: '58px', height: '72px', borderColor: activeImage === url ? '#D4FF00' : '#333' }}>
                  <img src={url} alt={`Angle ${idx + 1}`} className="w-100 h-100 object-fit-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="col-lg-7">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="badge rounded-0 bg-neon fw-bold">{product.category?.name}</span>
            <span className="badge rounded-0 bg-dark border border-secondary">UKURAN {product.size}</span>
            <span className={`badge rounded-0 ${product.stock > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
              {product.stock > 0 ? `STOK (${product.stock} PCS)` : 'HABIS'}
            </span>
          </div>

          <h1 className="font-display text-uppercase text-white mb-2" style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)' }}>
            {product.name}
          </h1>
          <div className="fs-3 fw-bold text-neon mb-3">{formatRupiah(product.price)}</div>
          <p className="text-secondary small mb-4" style={{ lineHeight: 1.7 }}>{product.description}</p>

          {feedback.type === 'error' && <ErrorAlert message={feedback.text} onClose={() => setFeedback({ type: '', text: '' })} />}
          {feedback.type === 'success' && (
            <div className="alert alert-success rounded-0 border-0 py-2 small d-flex justify-content-between align-items-center">
              <span><i className="bi bi-check-circle me-2" />{feedback.text}</span>
              <Link to="/cart" className="btn btn-sm btn-neon">LIHAT KERANJANG</Link>
            </div>
          )}

          {product.stock > 0 ? (
            <div className="p-3 p-md-4 border" style={{ backgroundColor: '#121212', borderColor: '#262626' }}>
              <div className="d-flex align-items-center gap-3 mb-3">
                <label className="text-secondary small text-uppercase fw-semibold mb-0">Jumlah:</label>
                <div className="input-group" style={{ maxWidth: '140px' }}>
                  <button className="btn btn-dark border-secondary rounded-0" type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                  <input type="number" className="form-control bg-dark border-secondary text-white text-center rounded-0" value={qty} min={1} max={product.stock} onChange={(e) => setQty(Math.min(product.stock, Math.max(1, Number(e.target.value) || 1)))} />
                  <button className="btn btn-dark border-secondary rounded-0" type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <span className="ms-auto fw-bold text-neon fs-5">{formatRupiah(product.price * qty)}</span>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button disabled={busy} onClick={() => handleAddToCart(false)} className="btn btn-outline-light rounded-0 flex-grow-1 py-2 text-uppercase fw-bold">
                  <i className="bi bi-cart-plus me-2" /> TAMBAH KE KERANJANG
                </button>
                <button disabled={busy} onClick={() => handleAddToCart(true)} className="btn btn-neon flex-grow-1 py-2 text-uppercase fw-bold">
                  BELI SEKARANG <i className="bi bi-arrow-right ms-1" />
                </button>
              </div>
            </div>
          ) : (
            <div className="alert alert-danger rounded-0 text-center fw-bold">STOK HABIS (SOLD OUT)</div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-5 pt-4 border-top" style={{ borderColor: '#262626' }}>
          <h4 className="font-display text-uppercase text-white mb-3">PRODUK SERUPA</h4>
          <div className="row g-2 g-md-3 row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </div>
      )}
    </div>
  );
}
