import { useCallback, useEffect, useState } from 'react';
import ProductFormModal from '../../components/admin/ProductFormModal';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import PaginationBar from '../../components/common/PaginationBar';
import api from '../../services/api';
import { extractApiError, formatRupiah } from '../../services/format';

/**
 * Halaman CRUD Produk Pakaian Admin dengan filter kategori, pencarian, sorting, dan modal upload.
 */
export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [filters, setFilters] = useState({ search: '', category_id: '', size: '', sort_by: 'created_at', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalState, setModalState] = useState({ open: false, product: null });

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  const loadProducts = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/products', {
        params: {
          search: filters.search || undefined,
          category_id: filters.category_id || undefined,
          size: filters.size || undefined,
          sort_by: filters.sort_by,
          page: filters.page,
        },
      })
      .then((res) => { setProducts(res.data.data); setMeta(res.data.meta); })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus produk ini?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      loadProducts();
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold text-white mb-1">Inventaris Produk Pakaian</h4>
          <span className="text-muted small">Kelola stok, harga, ukuran, dan galeri foto produk via REST API.</span>
        </div>
        <button className="btn btn-sm btn-neon px-3" onClick={() => setModalState({ open: true, product: null })}>
          <i className="bi bi-plus-lg me-1" /> Tambah Produk
        </button>
      </div>

      <ErrorAlert message={error} onClose={() => setError('')} />

      <div className="card card-admin p-4">
        <div className="row g-2 mb-3">
          <div className="col-md-4">
            <input className="form-control form-control-sm" placeholder="Cari nama produk..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })} />
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.category_id} onChange={(e) => setFilters({ ...filters, category_id: e.target.value, page: 1 })}>
              <option value="">Semua Kategori</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={filters.size} onChange={(e) => setFilters({ ...filters, size: e.target.value, page: 1 })}>
              <option value="">Semua Ukuran</option>
              {['S', 'M', 'L', 'XL', 'XXL'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filters.sort_by} onChange={(e) => setFilters({ ...filters, sort_by: e.target.value, page: 1 })}>
              <option value="created_at">Urutkan: Terbaru</option>
              <option value="price">Urutkan: Harga</option>
              <option value="stock">Urutkan: Stok</option>
              <option value="name">Urutkan: Nama</option>
            </select>
          </div>
        </div>

        {loading ? <LoadingState /> : products.length === 0 ? <EmptyState title="Produk Tidak Ditemukan" /> : (
          <>
            <div className="table-responsive">
              <table className="table table-admin align-middle mb-0 small">
                <thead><tr><th>Foto</th><th>Produk</th><th>Kategori</th><th>Size</th><th>Harga</th><th>Stok</th><th className="text-end">Aksi</th></tr></thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td><img src={p.image_url} alt={p.name} className="rounded-1 border border-secondary" style={{ width: '42px', height: '52px', objectFit: 'cover' }} /></td>
                      <td className="text-white fw-semibold">{p.name}</td>
                      <td><span className="badge bg-secondary">{p.category?.name}</span></td>
                      <td><span className="badge bg-dark border border-secondary">{p.size}</span></td>
                      <td className="fw-bold">{formatRupiah(p.price)}</td>
                      <td><span className={`badge rounded-pill ${p.stock <= 5 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'}`}>{p.stock} pcs</span></td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-secondary text-white me-1" onClick={() => setModalState({ open: true, product: p })}><i className="bi bi-pencil" /></button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.id)}><i className="bi bi-trash" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar meta={meta} onPageChange={(page) => setFilters({ ...filters, page })} />
          </>
        )}
      </div>

      {modalState.open && (
        <ProductFormModal
          product={modalState.product}
          categories={categories}
          onClose={() => setModalState({ open: false, product: null })}
          onSaved={() => { setModalState({ open: false, product: null }); loadProducts(); }}
        />
      )}
    </div>
  );
}
