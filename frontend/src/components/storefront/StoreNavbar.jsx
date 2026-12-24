import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

/**
 * Navbar utama Storefront TheHoodZ dengan indikator keranjang & status login.
 */
export default function StoreNavbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top border-bottom" style={{ backgroundColor: '#0A0A0A', borderColor: '#1F1F1F' }}>
      <div className="container-fluid px-3 px-md-4 px-lg-5">
        <Link className="navbar-brand d-flex align-items-center text-white text-decoration-none" to="/">
          <span className="font-display fw-bold fs-4" style={{ letterSpacing: '0.08em' }}>THEHOODZ</span>
          <span className="badge ms-2 px-2 py-1 text-black fw-bold rounded-0 bg-neon" style={{ fontSize: '0.6rem' }}>THZ</span>
        </Link>

        <button className="navbar-toggler border-0 text-white" type="button" data-bs-toggle="collapse" data-bs-target="#thzNav">
          <i className="bi bi-list fs-2" />
        </button>

        <div className="collapse navbar-collapse" id="thzNav">
          <ul className="navbar-nav mx-auto text-uppercase" style={{ fontSize: '0.8rem', letterSpacing: '0.1em', fontWeight: 600 }}>
            <li className="nav-item"><Link className="nav-link px-3 text-secondary thz-nav-link" to="/">SHOP ALL</Link></li>
            <li className="nav-item"><Link className="nav-link px-3 text-secondary thz-nav-link" to="/?category=hoodie">HOODIE</Link></li>
            <li className="nav-item"><Link className="nav-link px-3 text-secondary thz-nav-link" to="/?category=jacket">JACKET</Link></li>
            <li className="nav-item"><Link className="nav-link px-3 text-secondary thz-nav-link" to="/?category=sweater">SWEATER</Link></li>
            <li className="nav-item"><Link className="nav-link px-3 text-secondary thz-nav-link" to="/?category=baju">BAJU</Link></li>
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2 pt-2 pt-lg-0">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="btn btn-sm btn-neon px-3 py-2" style={{ fontSize: '0.75rem' }}>
                    <i className="bi bi-speedometer2 me-1" /> ADMIN
                  </Link>
                )}

                <Link to="/cart" className="btn btn-outline-secondary text-white border-0 position-relative p-2" title="Keranjang Belanja">
                  <i className="bi bi-cart3 fs-5" />
                  {cart.total_items > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-black fw-bold bg-neon" style={{ fontSize: '0.6rem' }}>
                      {cart.total_items}
                    </span>
                  )}
                </Link>

                <Link to="/my-orders" className="btn btn-outline-secondary text-white border-0 p-2" title="Pesanan Saya">
                  <i className="bi bi-bag-check fs-5" />
                </Link>

                <span className="text-secondary small px-2 d-none d-md-inline">
                  <i className="bi bi-person-circle text-neon me-1" />
                  {user.username || user.name}
                </span>

                <button onClick={handleLogout} className="btn btn-outline-danger btn-sm rounded-0 px-3" style={{ fontSize: '0.75rem' }}>
                  KELUAR
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-light rounded-0 px-3 py-2 text-uppercase fw-semibold" style={{ fontSize: '0.75rem' }}>
                  LOGIN
                </Link>
                <Link to="/register" className="btn btn-neon px-3 py-2 text-uppercase" style={{ fontSize: '0.75rem' }}>
                  REGISTER
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
