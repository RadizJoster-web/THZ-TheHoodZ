import { useCallback, useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingState from '../../components/common/LoadingState';
import PaginationBar from '../../components/common/PaginationBar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { extractApiError } from '../../services/format';

const INIT_FORM = { name: '', username: '', email: '', role: 'customer', password: '', password_confirmation: '' };

/**
 * Halaman CRUD Manajemen Pengguna & Pengaturan Role Admin via REST API.
 */
export default function UsersPage() {
  const { user: activeUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT_FORM);
  const [errState, setErrState] = useState({ message: '', errors: {} });

  const loadUsers = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/users', { params: { search: search || undefined, role: roleFilter || undefined, page } })
      .then((res) => { setUsers(res.data.data); setMeta(res.data.meta); })
      .catch((err) => setErrState(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [search, roleFilter, page]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrState({ message: '', errors: {} });
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) { delete payload.password; delete payload.password_confirmation; }
        await api.put(`/admin/users/${editing.id}`, payload);
      } else {
        await api.post('/admin/users', form);
      }
      setEditing(null);
      setForm(INIT_FORM);
      loadUsers();
    } catch (err) {
      setErrState(extractApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus pengguna ini?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      loadUsers();
    } catch (err) {
      setErrState(extractApiError(err));
    }
  };

  return (
    <div>
      <h4 className="fw-bold text-white mb-1">Manajemen Pengguna &amp; Role</h4>
      <p className="text-muted small mb-4">Kelola akun admin dan customer melalui REST API.</p>
      <ErrorAlert message={errState.message} errors={errState.errors} onClose={() => setErrState({ message: '', errors: {} })} />

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={handleSubmit} className="card card-admin p-4">
            <h6 className="fw-bold text-white mb-3">{editing ? `Edit: ${editing.username}` : 'Tambah Pengguna'}</h6>
            <div className="mb-2"><label className="form-label small text-muted">Nama</label><input className="form-control form-control-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="mb-2"><label className="form-label small text-muted">Username</label><input className="form-control form-control-sm" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></div>
            <div className="mb-2"><label className="form-label small text-muted">Email</label><input type="email" className="form-control form-control-sm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div className="mb-2">
              <label className="form-label small text-muted">Role</label>
              <select className="form-select form-select-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="mb-2"><label className="form-label small text-muted">Password {editing ? '(Opsional)' : ''}</label><input type="password" className="form-control form-control-sm" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} /></div>
            <div className="mb-3"><label className="form-label small text-muted">Konfirmasi Password</label><input type="password" className="form-control form-control-sm" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} required={!editing && Boolean(form.password)} /></div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-neon btn-sm flex-grow-1">{editing ? 'Perbarui' : 'Simpan'}</button>
              {editing && <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditing(null); setForm(INIT_FORM); }}>Batal</button>}
            </div>
          </form>
        </div>

        <div className="col-lg-8">
          <div className="card card-admin p-4">
            <div className="row g-2 mb-3">
              <div className="col-md-8"><input className="form-control form-control-sm" placeholder="Cari nama / email / username..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
              <div className="col-md-4">
                <select className="form-select form-select-sm" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
                  <option value="">Semua Role</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
            </div>
            {loading ? <LoadingState /> : users.length === 0 ? <EmptyState title="Pengguna Tidak Ditemukan" /> : (
              <>
                <div className="table-responsive">
                  <table className="table table-admin align-middle mb-0 small">
                    <thead><tr><th>Nama</th><th>Username</th><th>Email</th><th>Role</th><th className="text-end">Aksi</th></tr></thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="text-white fw-semibold">{u.name}</td>
                          <td className="font-monospace text-emerald">{u.username}</td>
                          <td className="text-muted">{u.email}</td>
                          <td><span className={`badge rounded-pill ${u.role === 'admin' ? 'bg-danger-subtle text-rose' : 'bg-primary-subtle text-primary'}`}>{u.role.toUpperCase()}</span></td>
                          <td className="text-end">
                            <button className="btn btn-sm btn-outline-secondary text-white me-1" onClick={() => { setEditing(u); setForm({ ...INIT_FORM, name: u.name || '', username: u.username, email: u.email, role: u.role }); }}><i className="bi bi-pencil" /></button>
                            {activeUser?.id !== u.id && <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.id)}><i className="bi bi-trash" /></button>}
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
