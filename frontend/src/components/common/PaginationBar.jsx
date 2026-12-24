/**
 * Komponen navigasi pagination dark neon yang terhubung ke meta Laravel API.
 */
export default function PaginationBar({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;

  const pages = Array.from({ length: meta.last_page }, (_, idx) => idx + 1);

  return (
    <nav className="d-flex justify-content-center mt-4">
      <ul className="pagination thz-pagination mb-0 gap-1">
        <li className={`page-item ${meta.current_page <= 1 ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onPageChange(meta.current_page - 1)}>
            &laquo;
          </button>
        </li>
        {pages.map((page) => (
          <li key={page} className={`page-item ${page === meta.current_page ? 'active' : ''}`}>
            <button className="page-link" onClick={() => onPageChange(page)}>
              {page}
            </button>
          </li>
        ))}
        <li className={`page-item ${meta.current_page >= meta.last_page ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onPageChange(meta.current_page + 1)}>
            &raquo;
          </button>
        </li>
      </ul>
    </nav>
  );
}
