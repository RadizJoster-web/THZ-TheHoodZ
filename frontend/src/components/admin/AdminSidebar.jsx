import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Sidebar navigasi tetap (fixed) untuk Backoffice Admin TheHoodZ.
 */
export default function AdminSidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `nav-link py-2 px-3 d-flex align-items-center ${isActive ? 'active-admin-pill' : 'text-muted-admin'}`;

  return (
    <aside className={`admin-sidebar d-flex flex-column ${open ? 'show' : ''}`}>
      <div className="p-3 border-bottom d-flex align-items-center justify-content-between" style={{ borderColor: 'var(--admin-border)' }}>
        <Link to="/admin/dashboard" className="d-flex align-items-center text-white text-decoration-none">
          <div className="p-1 px-2 rounded-2 me-2" style={{ backgroundColor: '#1A1A1F', border: '1px solid #2B2B33' }}>
            <i className="bi bi-layers-fill text-emerald" />
          </div>
          <div>
            <span className="fw-bold d-block" style={{ fontSize: '0.92rem' }}>THEHOODZ</span>
            <span className="text-muted d-block" style={{ fontSize: '0.6rem', letterSpacing: '0.08em' }}>ADMIN BACKOFFICE</span>
          </div>
        </Link>
        <button className="btn btn-sm btn-dark d-lg-none border-0 text-muted" onClick={onClose}>
          <i className="bi bi-x-lg" />
        </button>
      </div>

      <div className="px-3 py-3 flex-grow-1">
        <div className="text-uppercase fw-semibold mb-2 px-2" style={{ fontSize: '0.65rem', color: 'var(--admin-text-muted)' }}>
          Platform
        </div>
        <ul className="nav flex-column mb-3 gap-1" style={{ fontSize: '0.8rem' }}>
          <li><NavLink to="/admin/dashboard" className={navClass} onClick={onClose}><i className="bi bi-grid-1x2-fill me-2" />Dashboard</NavLink></li>
          <li><NavLink to="/admin/categories" className={navClass} onClick={onClose}><i className="bi bi-tags-fill me-2" />Kategori Pakaian</NavLink></li>
          <li><NavLink to="/admin/products" className={navClass} onClick={onClose}><i className="bi bi-box-seam-fill me-2" />Produk Pakaian</NavLink></li>
          <li><NavLink to="/admin/orders" className={navClass} onClick={onClose}><i className="bi bi-receipt-cutoff me-2" />Pesanan &amp; Bukti</NavLink></li>
          <li><NavLink to="/admin/reports" className={navClass} onClick={onClose}><i className="bi bi-bar-chart-line-fill me-2" />Laporan Penjualan</NavLink></li>
        </ul>

        <div className="text-uppercase fw-semibold mb-2 px-2" style={{ fontSize: '0.65rem', color: 'var(--admin-text-muted)' }}>
          System
        </div>
        <ul className="nav flex-column gap-1" style={{ fontSize: '0.8rem' }}>
          <li><NavLink to="/admin/users" className={navClass} onClick={onClose}><i className="bi bi-people-fill me-2" />Manajemen User</NavLink></li>
          <li><Link to="/" className="nav-link py-2 px-3 d-flex align-items-center text-muted-admin"><i className="bi bi-shop me-2" />Lihat Toko</Link></li>
        </ul>
      </div>

      <div className="p-3 border-top d-flex align-items-center justify-content-between" style={{ borderColor: 'var(--admin-border)' }}>
        <span className="small text-truncate text-white" style={{ maxWidth: '130px' }}>
          <i className="bi bi-person-circle text-emerald me-2" />{user?.username || user?.name}
        </span>
        <button onClick={handleLogout} className="btn btn-sm btn-outline-danger py-1 px-2" title="Keluar">
          <i className="bi bi-power" />
        </button>
      </div>
    </aside>
  );
}
