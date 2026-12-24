import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../services/format';

/**
 * Halaman login pengguna (Admin dan Customer) terhubung ke POST /api/login.
 */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errState, setErrState] = useState({ message: '', errors: {} });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrState({ message: '', errors: {} });

    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/', { replace: true });
    } catch (err) {
      setErrState(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="p-4 p-md-5 border" style={{ backgroundColor: '#121212', borderColor: '#262626' }}>
            <div className="text-center mb-4">
              <span className="badge rounded-0 px-2 py-1 bg-neon fw-bold mb-2">THEHOODZ ID</span>
              <h2 className="font-display text-uppercase text-white">LOGIN KE AKUN</h2>
              <p className="text-secondary small mb-0">Masuk untuk belanja, kelola keranjang, dan pantau pesanan.</p>
            </div>

            <ErrorAlert message={errState.message} errors={errState.errors} onClose={() => setErrState({ message: '', errors: {} })} />

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-uppercase fw-semibold text-secondary small">Email</label>
                <input type="email" className="form-control rounded-0 bg-dark border-secondary text-white" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="nama@email.com" />
              </div>

              <div className="mb-4">
                <label className="form-label text-uppercase fw-semibold text-secondary small">Password</label>
                <input type="password" className="form-control rounded-0 bg-dark border-secondary text-white" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
              </div>

              <button type="submit" disabled={submitting} className="btn btn-neon w-100 py-3 text-uppercase fw-bold">
                {submitting ? 'MEMPROSES...' : 'MASUK SEKARANG'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top border-dark text-center small text-secondary">
              Belum punya akun?{' '}
              <Link to="/register" className="text-neon text-decoration-none fw-bold">Daftar Di Sini</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
