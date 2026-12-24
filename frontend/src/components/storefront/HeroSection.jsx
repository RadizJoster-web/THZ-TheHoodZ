/**
 * Bagian Hero Banner dan Ticker Marquee halaman utama Storefront.
 */
export default function HeroSection() {
  return (
    <>
      <section className="py-4 py-md-5 border-bottom" style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #17171C 100%)', borderColor: '#262626' }}>
        <div className="container-fluid px-3 px-md-4 px-lg-5 py-2">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="d-inline-block text-neon fw-bold mb-2 font-marker" style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)' }}>
                // RULE THE STREETS
              </span>
              <h1 className="font-display text-white text-uppercase lh-1 mb-3" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)' }}>
                BUILT DIFFERENT<span className="text-neon">.</span>
              </h1>
              <p className="text-secondary mb-4" style={{ maxWidth: '540px', fontSize: '0.98rem' }}>
                Streetwear that breaks conventional rules and defines contemporary underground culture. Heavy knit engineering, oversized cuts, and pure monochrome attitude.
              </p>
              <a href="#product-drops" className="btn btn-neon px-4 py-2 text-uppercase fw-bold">
                SHOP NOW <i className="bi bi-arrow-right ms-2" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="py-2 border-bottom overflow-hidden text-nowrap" style={{ backgroundColor: '#050505', borderColor: '#262626' }}>
        <div className="d-flex align-items-center justify-content-around text-uppercase fw-bold text-white-50" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>
          <span>WORLDWIDE SHIPPING</span>
          <span className="text-neon">+</span>
          <span>MULTI-ITEM CART</span>
          <span className="text-neon">+</span>
          <span>SECURE CHECKOUT</span>
          <span className="text-neon">+</span>
          <span>AUTHENTIC THZ GEAR</span>
        </div>
      </div>
    </>
  );
}
