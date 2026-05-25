/* Pripoli — masonry gallery + lightbox */

function Gallery() {
  const { IMG } = window.PRIPOLI;
  const items = [
    { src: IMG.gal1, cap: "Ravintola Pripoli, Tiedepuisto 4K", h: 1.30 },
    { src: IMG.gal2, cap: "Lounaslautanen — päivän pääruoka", h: 0.95 },
    { src: IMG.gal3, cap: "Kokoustila, kabinetti", h: 0.95 },
    { src: IMG.gal4, cap: "Pääsali, yritystilaisuus", h: 1.20 },
    { src: IMG.gal5, cap: "Lounashetki, Tiedepuisto", h: 1.00 },
    { src: IMG.gal6, cap: "Keittiön tuoreet raaka-aineet", h: 0.85 },
    { src: IMG.gal7, cap: "Neuvotteluhuone, kokouslounas", h: 0.85 },
    { src: IMG.gal8, cap: "Sali seminaarikattauksessa", h: 1.20 },
    { src: IMG.gal9, cap: "Hidaspaistettu härkä, juuressose", h: 1.00 },
  ];

  const [open, setOpen] = React.useState(null);

  React.useEffect(() => {
    function onKey(e) {
      if (open === null) return;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen(o => (o + 1) % items.length);
      if (e.key === "ArrowLeft")  setOpen(o => (o - 1 + items.length) % items.length);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section className="gallery section-pad" id="galleria" data-screen-label="Galleria">
      <div className="container">
        <header className="gallery-head">
          <div className="reveal">
            <div className="eyebrow">№ 05 — Galleria</div>
            <h2 className="serif gallery-title">
              Katso talo<br/>
              <em className="italic">ennen kuin astut sisään.</em>
            </h2>
          </div>
          <div className="gallery-meta reveal muted">
            <span>{items.length} kuvaa · Pripolin arkisto 2024–2025</span>
          </div>
        </header>

        <div className="masonry">
          {items.map((it, i) => (
            <button
              key={i}
              className="masonry-cell reveal"
              style={{ aspectRatio: `1 / ${it.h}` }}
              onClick={() => setOpen(i)}
              aria-label={`Avaa: ${it.cap}`}
            >
              <div className="img-shell">
                <img src={it.src} alt={it.cap} loading="lazy" />
                <span className="img-cap">{String(i+1).padStart(2,"0")} — {it.cap}</span>
                <span className="masonry-zoom">
                  <span>+</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* lightbox */}
      <div className={"lightbox " + (open !== null ? "is-open" : "")} onClick={() => setOpen(null)}>
        {open !== null && (
          <div className="lightbox-stage" onClick={e => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setOpen(null)} aria-label="Sulje">×</button>
            <button className="lightbox-arrow lightbox-prev" onClick={() => setOpen(o => (o - 1 + items.length) % items.length)} aria-label="Edellinen">‹</button>
            <button className="lightbox-arrow lightbox-next" onClick={() => setOpen(o => (o + 1) % items.length)} aria-label="Seuraava">›</button>
            <div className="lightbox-img">
              <img src={items[open].src} alt={items[open].cap} />
            </div>
            <div className="lightbox-meta">
              <span className="eyebrow">{String(open+1).padStart(2,"0")} / {String(items.length).padStart(2,"0")}</span>
              <span className="serif lightbox-cap">{items[open].cap}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

window.Gallery = Gallery;
