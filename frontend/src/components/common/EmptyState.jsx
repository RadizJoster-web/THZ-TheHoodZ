/**
 * Komponen tampilan saat data dari API kosong.
 */
export default function EmptyState({ icon = 'bi-inbox', title = 'Data Tidak Ditemukan', subtitle = '', action = null }) {
  return (
    <div className="p-5 text-center border my-3" style={{ backgroundColor: '#121215', borderColor: '#262626' }}>
      <i className={`bi ${icon} text-secondary display-4 d-block mb-3`} />
      <h5 className="text-white text-uppercase fw-bold">{title}</h5>
      {subtitle && <p className="text-secondary small mb-3">{subtitle}</p>}
      {action}
    </div>
  );
}
