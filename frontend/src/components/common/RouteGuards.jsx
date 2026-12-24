import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingState from './LoadingState';

/**
 * Pelindung rute yang memerlukan autentikasi login (customer atau admin).
 */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingState message="Memeriksa sesi..." />;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}

/**
 * Pelindung rute khusus administrator (role === 'admin').
 */
export function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingState message="Memverifikasi akses admin..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;

  return children;
}
