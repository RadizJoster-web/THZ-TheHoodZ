/**
 * Komponen indikator loading standar untuk request API.
 */
export default function LoadingState({ message = 'Memuat data...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
      <div className="spinner-border text-neon mb-3" role="status" />
      <span className="small text-uppercase">{message}</span>
    </div>
  );
}
