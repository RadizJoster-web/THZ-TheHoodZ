import { useState } from 'react';
import ErrorAlert from '../common/ErrorAlert';
import api from '../../services/api';
import { extractApiError } from '../../services/format';

/**
 * Modal form tambah & ubah produk dengan dukungan multi-image upload + live preview.
 */
export default function ProductFormModal({ product, categories, onClose, onSaved }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState({
    category_id: product?.category_id || categories[0]?.id || '',
    name: product?.name || '',
    size: product?.size || 'L',
    price: product?.price || '',
    stock: product?.stock ?? 10,
    description: product?.description || '',
  });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errState, setErrState] = useState({ message: '', errors: {} });

  const handleFiles = (fileList) => {
    const arr = Array.from(fileList || []);
    setFiles(arr);
    setPreviews(arr.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrState({ message: '', errors: {} });

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((f) => fd.append('images[]', f));

    try {
      if (isEdit) {
        fd.append('_method', 'PUT');
        await api.post(`/admin/products/${product.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/admin/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      onSaved();
    } catch (err) {
      setErrState(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content card-admin text-white">
          <div className="modal-header border-secondary">
            <h5 className="modal-title fw-bold">{isEdit ? `Edit Produk: ${product.name}` : 'Tambah Produk Baru'}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <ErrorAlert message={errState.message} errors={errState.errors} />
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small text-muted">Kategori</label>
                  <select className="form-select" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-muted">Ukuran</label>
                  <select className="form-select" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} required>
                    {['S', 'M', 'L', 'XL', 'XXL'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small text-muted">Nama Produk</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small text-muted">Harga Satuan (Rp)</label>
                  <input type="number" min={1000} className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-muted">Stok</label>
                  <input type="number" min={0} className="form-control" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small text-muted">Foto Produk (Bisa pilih banyak, urutan ke-1 jadi Cover)</label>
                <input type="file" multiple accept="image/*" className="form-control" required={!isEdit} onChange={(e) => handleFiles(e.target.files)} />
                {previews.length > 0 && (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {previews.map((src, i) => (
                      <div key={i} className="position-relative border rounded-2 overflow-hidden" style={{ width: '68px', height: '84px' }}>
                        <img src={src} alt="Preview" className="w-100 h-100 object-fit-cover" />
                        <span className="position-absolute bottom-0 start-0 end-0 text-center text-black fw-bold" style={{ background: i === 0 ? '#D4FF00' : '#38BDF8', fontSize: '0.55rem' }}>
                          {i === 0 ? 'COVER' : 'DETAIL'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-2">
                <label className="form-label small text-muted">Deskripsi</label>
                <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>
            </div>

            <div className="modal-footer border-secondary">
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Batal</button>
              <button type="submit" disabled={saving} className="btn btn-neon btn-sm px-4">{saving ? 'Menyimpan...' : 'Simpan Produk'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
