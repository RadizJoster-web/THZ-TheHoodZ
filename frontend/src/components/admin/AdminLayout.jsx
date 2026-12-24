import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

/**
 * Wrapper layout halaman Admin dengan fixed sidebar dan drawer responsif mobile.
 */
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-shell">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="sidebar-backdrop d-lg-none" onClick={() => setSidebarOpen(false)} />}

      <div className="admin-main-wrapper">
        <div className="d-lg-none d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom" style={{ borderColor: 'var(--admin-border)' }}>
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-sm btn-dark border-secondary" onClick={() => setSidebarOpen(true)}>
              <i className="bi bi-list fs-5" />
            </button>
            <span className="fw-bold">THEHOODZ ADMIN</span>
          </div>
          <span className="badge bg-secondary font-monospace">API PANEL</span>
        </div>

        <Outlet />
      </div>
    </div>
  );
}
