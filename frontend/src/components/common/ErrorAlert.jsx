/**
 * Komponen alert untuk menampilkan pesan error API atau validasi backend.
 */
export default function ErrorAlert({ message, errors = {}, onClose }) {
  if (!message && Object.keys(errors).length === 0) return null;

  const flatErrors = Object.values(errors).flat();

  return (
    <div className="alert alert-danger rounded-0 border-0 mb-3" style={{ background: 'rgba(244,63,94,0.15)', borderLeft: '4px solid #F43F5E', color: '#FB7185' }}>
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <div className="fw-semibold">
            <i className="bi bi-exclamation-triangle-fill me-2" />
            {message}
          </div>
          {flatErrors.length > 0 && (
            <ul className="mb-0 mt-1 ps-4 small">
              {flatErrors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          )}
        </div>
        {onClose && (
          <button type="button" className="btn-close btn-close-white btn-sm" onClick={onClose} />
        )}
      </div>
    </div>
  );
}
