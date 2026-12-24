import { useCallback, useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import PaginationBar from '../../components/common/PaginationBar';
import api from '../../services/api';
import { extractApiError } from '../../services/format';

/**
 * Halaman CRUD Kategori Pakaian terhubung ke /api/admin/categories.
 */
export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errState, setErrState] = useState({ message: '', errors: {} });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });

  const loadData = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/categories', { params: { search: search || undefined, page } })
      .then((res) => { setItems(res.data.data); setMeta(res.data.meta); })
      .catch((err) => setErrState(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [search, page]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrState({ message: '', errors: {} });
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing.id}`, form);
      } else {
        await api.post('/admin/categories', form);
      }
      setEditing(null);
      setForm({ name: '', description: '' });
      loadData();
    } catch (err) {
      setErrState(extractApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus kategori ini?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      loadData();
    } catch (err) {
      setErrState(extractApiError(err));
    }
  };

  return (
    <div>
      <h4 className="fw-bold text-white mb-1">Manajemen Kategori Pakaian</h4>
      <p className="text-muted small mb-4">Kelola master kategori melalui REST API.</p>

      <ErrorAlert message={errState.message} errors={errState.errors} onClose={() => setErrState({ message: '', errors: {} })} />

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={handleSubmit} className="card card-admin p-4">
            <h6 className="fw-bold text-white mb-3">{editing ? `Edit: ${editing.name}` : 'Tambah Kategori Baru'}</h6>
            <div className="mb-3">
              <label className="form-label small text-muted">Nama Kategori</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label small text-muted">Deskripsi</label>
              <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-neon btn-sm flex-grow-1">{editing ? 'Perbarui' : 'Simpan'}</button>
              {editing && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditing(null); setForm({ name: '', description: '' }); }}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="col-lg-8">
          <div className="card card-admin p-4">
            <div className="mb-3">
              <input className="form-control form-control-sm" placeholder="Cari kategori..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>

            {loading ? <LoadingState /> : items.length === 0 ? <EmptyState title="Belum Ada Kategori" /> : (
              <>
                <div className="table-responsive">
                  <table className="table table-admin align-middle mb-0 small">
                    <thead><tr><th>Nama</th><th>Slug</th><th>Produk</th><th className="text-end">Aksi</th></tr></thead>
                    <tbody>
                      {items.map((cat) => (
                        <tr key={cat.id}>
                          <td className="text-white fw-semibold">{cat.name}</td>
                          <td className="font-monospace text-muted">{cat.slug}</td>
                          <td><span className="badge bg-secondary">{cat.products_count ?? 0}</span></td>
                          <td className="text-end">
                            <button className="btn btn-sm btn-outline-secondary text-white me-1" onClick={() => { setEditing(cat); setForm({ name: cat.name, description: cat.description || '' }); }}>
                              <i className="bi bi-pencil" />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(cat.id)}>
                              <i className="bi bi-trash" />
                            </button>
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
      </div>
    </div>
  );
}
