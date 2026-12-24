import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import PaginationBar from '../../components/common/PaginationBar';
import HeroSection from '../../components/storefront/HeroSection';
import ProductCard from '../../components/storefront/ProductCard';
import api from '../../services/api';
import { extractApiError } from '../../services/format';

/**
 * Halaman utama Katalog Storefront dengan search, filter, sorting, dan pagination via API.
 */
export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeCategory = searchParams.get('category') || '';
  const activeSort = searchParams.get('sort') || '';
  const activeSearch = searchParams.get('search') || '';
  const activePage = Number(searchParams.get('page') || 1);
  const [searchInput, setSearchInput] = useState(activeSearch);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/products', {
        params: {
          category: activeCategory || undefined,
          search: activeSearch || undefined,
          sort: activeSort || undefined,
          page: activePage,
          per_page: 10,
        },
      })
      .then((res) => {
        setProducts(res.data.data);
        setMeta(res.data.meta);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [activeCategory, activeSearch, activeSort, activePage]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter({ search: searchInput.trim() });
  };

  return (
    <>
      <HeroSection />
      <div className="container-fluid px-3 px-md-4 px-lg-5 my-4 my-md-5" id="product-drops">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="font-display text-uppercase text-white m-0">
            NEW DROPS <i className="bi bi-arrow-right text-neon ms-1" />
          </h2>
          {meta && <span className="badge rounded-0 bg-dark text-secondary border border-secondary px-3 py-2">{meta.total} PRODUK</span>}
        </div>

        <div className="row g-3 align-items-center mb-4 pb-3 border-bottom" style={{ borderColor: '#262626' }}>
          <div className="col-lg-6 d-flex flex-wrap gap-2">
            <button onClick={() => updateFilter({ category: '' })} className={`btn btn-sm rounded-0 text-uppercase fw-semibold ${!activeCategory ? 'btn-neon' : 'btn-dark border-secondary text-secondary'}`}>
              ALL DROPS
            </button>
            {categories.map((cat) => (
              <button key={cat.id} onClick={() => updateFilter({ category: cat.slug })} className={`btn btn-sm rounded-0 text-uppercase fw-semibold ${activeCategory === cat.slug ? 'btn-neon' : 'btn-dark border-secondary text-secondary'}`}>
                {cat.name} ({cat.products_count})
              </button>
            ))}
          </div>

          <div className="col-lg-6">
            <form onSubmit={handleSearchSubmit} className="row g-2 justify-content-lg-end">
              <div className="col-7 col-sm-6">
                <div className="input-group input-group-sm">
                  <input type="text" className="form-control rounded-0 bg-dark border-secondary text-white" placeholder="Cari produk..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                  <button className="btn btn-neon btn-sm" type="submit"><i className="bi bi-search" /></button>
                </div>
              </div>
              <div className="col-5 col-sm-4">
                <select className="form-select form-select-sm rounded-0 bg-dark border-secondary text-white" value={activeSort} onChange={(e) => updateFilter({ sort: e.target.value })}>
                  <option value="">Terbaru</option>
                  <option value="price_low">Harga Terendah</option>
                  <option value="price_high">Harga Tertinggi</option>
                  <option value="name">Nama (A-Z)</option>
                </select>
              </div>
            </form>
          </div>
        </div>

        <ErrorAlert message={error} onClose={() => setError('')} />

        {loading ? (
          <LoadingState message="Mengambil katalog produk..." />
        ) : products.length === 0 ? (
          <EmptyState
            icon="bi-search"
            title="Produk Tidak Ditemukan"
            subtitle="Coba ubah kata kunci pencarian atau pilih kategori lain."
            action={<button onClick={() => { setSearchInput(''); setSearchParams({}); }} className="btn btn-neon btn-sm px-4">RESET FILTER</button>}
          />
        ) : (
          <>
            <div className="row g-2 g-md-3 row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <PaginationBar meta={meta} onPageChange={(page) => updateFilter({ page: String(page) })} />
          </>
        )}
      </div>
    </>
  );
}
