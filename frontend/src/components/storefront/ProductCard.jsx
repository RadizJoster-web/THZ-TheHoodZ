import { Link } from 'react-router-dom';
import { formatRupiah } from '../../services/format';

/**
 * Kartu produk katalog Storefront (menampilkan cover gambar pertama & info ringkas).
 */
export default function ProductCard({ product }) {
  return (
    <div className="col">
      <div className="product-card h-100 d-flex flex-column position-relative">
        <Link to={`/product/${product.slug}`} className="text-decoration-none d-block">
          <div className="img-zoom-container position-relative">
            <img src={product.image_url} alt={product.name} loading="lazy" />
            <span className="position-absolute top-0 start-0 m-2 badge rounded-0 bg-dark text-white border border-secondary" style={{ fontSize: '0.6rem' }}>
              {product.size}
            </span>
            {product.stock <= 0 ? (
              <span className="position-absolute top-50 start-50 translate-middle badge rounded-0 bg-danger text-uppercase px-2 py-1 fw-bold">
                SOLD OUT
              </span>
            ) : product.stock <= 5 ? (
              <span className="position-absolute bottom-0 start-0 m-2 badge rounded-0 bg-warning text-black fw-bold" style={{ fontSize: '0.58rem' }}>
                SISA {product.stock}
              </span>
            ) : null}
          </div>
        </Link>

        <div className="p-2 p-md-3 mt-auto d-flex align-items-center justify-content-between border-top" style={{ borderColor: '#262626' }}>
          <div className="overflow-hidden pe-2">
            <span className="text-secondary d-block text-uppercase" style={{ fontSize: '0.58rem', letterSpacing: '0.06em' }}>
              {product.category?.name}
            </span>
            <Link to={`/product/${product.slug}`} className="text-white text-decoration-none fw-bold text-uppercase d-block text-truncate" style={{ fontSize: '0.78rem' }} title={product.name}>
              {product.name}
            </Link>
            <span className="text-neon fw-bold d-block mt-1" style={{ fontSize: '0.85rem' }}>
              {formatRupiah(product.price)}
            </span>
          </div>

          <Link to={`/product/${product.slug}`} className="btn btn-neon rounded-0 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '30px', height: '30px' }} title="Detail & Beli">
            <i className="bi bi-plus-lg" />
          </Link>
        </div>
      </div>
    </div>
  );
}
