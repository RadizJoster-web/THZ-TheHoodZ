import { Outlet } from 'react-router-dom';
import StoreFooter from './StoreFooter';
import StoreNavbar from './StoreNavbar';

/**
 * Wrapper layout halaman publik Storefront (Navbar + Konten + Footer).
 */
export default function StorefrontLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <StoreNavbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <StoreFooter />
    </div>
  );
}
