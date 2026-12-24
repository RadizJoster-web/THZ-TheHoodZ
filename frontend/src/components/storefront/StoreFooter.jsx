/**
 * Footer storefront bertema Urban Brutalist Streetwear TheHoodZ.
 */
export default function StoreFooter() {
  return (
    <footer className="border-top mt-5" style={{ backgroundColor: '#050505', borderColor: '#1A1A1A' }}>
      <div className="container py-5">
        <div className="row g-4 align-items-center mb-4">
          <div className="col-lg-6">
            <span className="fs-2 font-display text-white text-uppercase" style={{ letterSpacing: '0.06em' }}>
              THEHOODZ
            </span>
            <p className="text-secondary mt-2 mb-0 small" style={{ maxWidth: '460px' }}>
              Monochrome aesthetics, drop-shoulder silhouettes, and heavy-knit engineering. Powered by Laravel REST API &amp; React SPA.
            </p>
          </div>
          <div className="col-lg-6 text-lg-end">
            <span className="badge rounded-0 p-2 bg-neon fw-bold me-2">EST. 2026</span>
            <span className="badge rounded-0 p-2 bg-dark text-white border border-secondary">JAKARTA / INDONESIA</span>
          </div>
        </div>
        <div className="pt-3 border-top border-dark d-flex flex-wrap justify-content-between text-secondary small">
          <span>&copy; {new Date().getFullYear()} THEHOODZ (THZ) Official.</span>
          <span className="text-white-50">RULE THE STREETS &bull; BUILT DIFFERENT</span>
        </div>
      </div>
    </footer>
  );
}
