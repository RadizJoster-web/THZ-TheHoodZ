import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../services/format';

/**
 * Halaman registrasi customer baru terhubung ke POST /api/register.
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', name: '', email: '', password: '', password_confirmation: '' });
  const [submitting, setSubmitting] = useState(false);
  const [errState, setErrState] = useState({ message: '', errors: {} });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrState({ message: '', errors: {} });

    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setErrState(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="p-4 p-md-5 border" style={{ backgroundColor: '#121212', borderColor: '#262626' }}>
            <div className="text-center mb-4">
              <span className="badge rounded-0 px-2 py-1 bg-neon fw-bold mb-2">JOIN THE CULTURE</span>
              <h2 className="font-display text-uppercase text-white">DAFTAR AKUN BARU</h2>
              <p className="text-secondary small mb-0">Daftar sekarang untuk memesan koleksi terbaru TheHoodZ.</p>
            </div>

            <ErrorAlert message={errState.message} errors={errState.errors} onClose={() => setErrState({ message: '', errors: {} })} />

            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label text-uppercase fw-semibold text-secondary small">Username</label>
                  <input name="username" className="form-control rounded-0 bg-dark border-secondary text-white" value={form.username} onChange={handleChange} required placeholder="thz_crew" />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-uppercase fw-semibold text-secondary small">Nama Lengkap</label>
                  <input name="name" className="form-control rounded-0 bg-dark border-secondary text-white" value={form.name} onChange={handleChange} placeholder="Budi Streetwear" />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label text-uppercase fw-semibold text-secondary small">Alamat Email</label>
                <input type="email" name="email" className="form-control rounded-0 bg-dark border-secondary text-white" value={form.email} onChange={handleChange} required placeholder="budi@example.com" />
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label text-uppercase fw-semibold text-secondary small">Password (Min. 8)</label>
                  <input type="password" name="password" className="form-control rounded-0 bg-dark border-secondary text-white" value={form.password} onChange={handleChange} required placeholder="••••••••" />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-uppercase fw-semibold text-secondary small">Konfirmasi Password</label>
                  <input type="password" name="password_confirmation" className="form-control rounded-0 bg-dark border-secondary text-white" value={form.password_confirmation} onChange={handleChange} required placeholder="••••••••" />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-neon w-100 py-3 text-uppercase fw-bold">
                {submitting ? 'MEMPROSES...' : 'BUAT AKUN SAYA'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top border-dark text-center small text-secondary">
              Sudah memiliki akun?{' '}
              <Link to="/login" className="text-neon text-decoration-none fw-bold">Login Di Sini</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
