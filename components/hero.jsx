/* Pripoli — hero (cinematic, slow zoom, parallax, slider) */

function Hero({ variant = "still" }) {
  const { IMG, LUNCH_DAYS } = window.PRIPOLI;
  const slides = [IMG.heroA, IMG.heroB, IMG.heroC];
  const [active, setActive] = React.useState(0);
  const [scrollY, setScrollY] = React.useState(0);
  const ref = React.useRef(null);

  // pick today's lunch (or default to Wed) for the floating card
  const todayIdx = (() => {
    const d = new Date().getDay(); // 0=Su
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 };
    return map[d] ?? 2;
  })();
  const todayLunch = LUNCH_DAYS[todayIdx];
  const featured = todayLunch.mains.find(m => m.featured) || todayLunch.mains[0];

  // slow auto-advance for slider variant
  React.useEffect(() => {
    if (variant !== "slider") return;
    const id = setInterval(() => setActive(a => (a + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [variant]);

  // parallax
  React.useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const imageStyle = { transform: `translateY(${scrollY * 0.18}px) scale(1.05)` };

  return (
    <section className="hero" id="top" ref={ref} data-screen-label="Hero">
      <div className="hero-media">
        {slides.map((src, i) => (
          <div
            key={i}
            className={"hero-slide " + (i === active ? "is-active" : "")}
            style={{
              backgroundImage: `url(${src})`,
              ...imageStyle,
            }}
            aria-hidden={i !== active}
          />
        ))}
        <div className="hero-vignette" />
        <div className="hero-gradient" />
      </div>

      {/* vertical brand rail */}
      <div className="hero-rail">
        <span className="hero-rail-mark serif italic">Pripoli</span>
        <span className="hero-rail-line" />
        <span className="hero-rail-tag">Est. MMIV — Pori</span>
      </div>

      <div className="hero-shell container">
        <div className="hero-meta">
          <span className="hero-meta-line" />
          <span>Tiedepuisto 4K · Pori</span>
          <span className="hero-meta-dot">●</span>
          <span>Lounas ma–pe 10:30 — 13:30</span>
        </div>

        <h1 className="hero-headline serif">
          <span className="hl-line"><span>Porin moderni</span></span>
          <span className="hl-line"><span><em className="italic">kohtaamispaikka.</em></span></span>
        </h1>

        <p className="hero-sub">
          Lounaat, yritystapahtumat ja unohtumattomat tilaisuudet —<br/>
          ravintola jossa kokoukset päättyvät hyviin keskusteluihin.
        </p>

        <div className="hero-cta">
          <a href="#lounas" className="btn btn-primary">
            Katso lounas
            <span className="arrow">→</span>
          </a>
          <a href="#tilat" className="btn btn-ghost">
            Varaa tila
            <span className="arrow">→</span>
          </a>
          <a href="#tarjous" className="btn-link">
            Pyydä tarjous
            <span className="arrow">↗</span>
          </a>
        </div>
      </div>

      {/* slider dots */}
      {variant === "slider" && (
        <div className="hero-dots" role="tablist" aria-label="Hero-kuvat">
          {slides.map((_, i) => (
            <button
              key={i}
              className={"hero-dot " + (i === active ? "is-active" : "")}
              onClick={() => setActive(i)}
              aria-label={`Kuva ${i+1}`}
            >
              <span className="hero-dot-fill" />
            </button>
          ))}
        </div>
      )}

      {/* corner data — magazine touch */}
      <div className="hero-corner hero-corner-tl">
        <span className="eyebrow">№ 01 — Etusivu</span>
      </div>
      <div className="hero-corner hero-corner-tr">
        <span className="eyebrow">61.4847° N / 21.7972° E</span>
      </div>
      <div className="hero-corner hero-corner-bl">
        <div className="hero-rating">
          <div className="hero-rating-stars">
            {[1,2,3,4,5].map(i => <span key={i}>★</span>)}
          </div>
          <div>
            <div className="hero-rating-n">4.9 / 5</div>
            <div className="hero-rating-l">Google · 612 arvostelua</div>
          </div>
        </div>
      </div>
      <div className="hero-corner hero-corner-br">
        <a href="#intro" className="hero-scroll" aria-label="Vieritä alas">
          <span>Vieritä</span>
          <span className="hero-scroll-line" />
        </a>
      </div>

      {/* floating today's lunch card */}
      <a href="#lounas" className="hero-today">
        <div className="hero-today-tag">
          <span className="hero-today-dot" />
          <span>Tänään lounaalla — {todayLunch.long}</span>
        </div>
        <div className="hero-today-card">
          <div className="hero-today-img">
            <img src={IMG[featured.img]} alt={featured.name} />
          </div>
          <div className="hero-today-body">
            <div className="eyebrow">Päivän suosikki</div>
            <div className="serif hero-today-name">{featured.name}</div>
            <div className="hero-today-foot">
              <span className="hero-today-price">14,90 €</span>
              <span className="hero-today-cta">
                Katso menu <span className="arrow">→</span>
              </span>
            </div>
          </div>
        </div>
      </a>
    </section>
  );
}

window.Hero = Hero;
