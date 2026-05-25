/* Pripoli — footer with embedded map and newsletter */

function MapBlock() {
  const src = "https://www.google.com/maps?q=Tiedepuisto+4K,+28600+Pori,+Finland&z=15&output=embed";
  return (
    <div className="map">
      <iframe
        title="Pripoli sijainti — Tiedepuisto 4K, Pori"
        className="map-frame"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="map-overlay">
        <div className="map-card">
          <div className="map-card-mark">P</div>
          <div className="map-card-body">
            <div className="eyebrow">Sijainti</div>
            <div className="serif map-card-name">Ravintola Pripoli</div>
            <div className="map-card-addr">Tiedepuisto 4K<br/>28600 Pori</div>
            <div className="map-card-actions">
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=Tiedepuisto+4K,+28600+Pori"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link map-card-link"
              >
                Aja tänne <span className="arrow">↗</span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Tiedepuisto+4K,+28600+Pori"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link map-card-link"
              >
                Avaa kartalla <span className="arrow">↗</span>
              </a>
            </div>
          </div>
        </div>
        <div className="map-coords">61.4847° N · 21.7972° E</div>
      </div>
    </div>
  );
}

function Footer() {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);

  return (
    <footer className="footer" id="yhteys" data-screen-label="Yhteys">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-mark">P</div>
            <div className="footer-title serif">Ravintola Pripoli</div>
            <p className="footer-tag muted">
              Tiedepuisto 4K, 28600 Pori —<br/>
              Teknologiakeskus Pripolin sydämessä.
            </p>
          </div>

          <div className="footer-col">
            <div className="eyebrow">Yhteys</div>
            <a href="tel:+358442393547" className="footer-link">044 239 3547</a>
            <a href="mailto:ravintola@ravintolapripoli.fi" className="footer-link">ravintola@ravintolapripoli.fi</a>
            <div className="footer-col-sub" style={{marginTop:'12px'}}>
              <div className="eyebrow" style={{marginBottom:'6px'}}>Tapahtumat &amp; kokoukset</div>
              <span className="footer-link-static">Eerika Pouttu</span>
              <a href="tel:+358505671732" className="footer-link">050 567 1732</a>
              <a href="mailto:eerika.pouttu@pori.fi" className="footer-link">eerika.pouttu@pori.fi</a>
            </div>
          </div>

          <div className="footer-col">
            <div className="eyebrow">Aukioloajat</div>
            <div className="footer-hours">
              <div><span>Ma–Pe</span><span>7:30 — 14:30</span></div>
              <div><span>La–Su</span><span>Suljettu</span></div>
            </div>
            <div className="footer-hours-note muted">Lounas ma–pe 10:30 – 13:30</div>
            <div className="footer-hours-note muted" style={{marginTop:'8px'}}>
              Lämmin lounas 13,20 € · Keitto 9,00 €
            </div>
          </div>

          <div className="footer-col footer-news">
            <div className="eyebrow">Uutiskirje</div>
            <p className="muted">
              Kuukausittain — uusi lounaslista, kausimenu, tapahtumakutsut.
            </p>
            <form className={"news-form " + (sent ? "is-sent" : "")} onSubmit={e => { e.preventDefault(); setSent(true); }}>
              <input
                type="email"
                placeholder="sinä@yritys.fi"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              <button type="submit" aria-label="Tilaa">
                {sent ? "✓" : <span className="arrow">→</span>}
              </button>
            </form>
            <div className="news-note muted">Eroaa milloin tahansa.</div>
          </div>
        </div>

        <MapBlock />

        <div className="footer-bottom">
          <div className="footer-socials">
            {["Instagram","Facebook","LinkedIn"].map(s => (
              <a key={s} href="#" className="footer-social-link">
                <span>{s}</span>
                <span className="arrow">↗</span>
              </a>
            ))}
          </div>
          <div className="footer-legal muted">
            <span>© 2026 Hocus Pocus Meal Oy · Y-tunnus 3489057-4</span>
            <span className="footer-legal-sep">·</span>
            <button
              className="footer-cookie-link"
              onClick={() => {
                if (window.CookiePolicyModal) {
                  const div = document.createElement('div');
                  document.body.appendChild(div);
                  const root = ReactDOM.createRoot(div);
                  function ModalWrapper() {
                    const [open, setOpen] = React.useState(true);
                    if (!open) { setTimeout(() => { root.unmount(); div.remove(); }, 300); return null; }
                    return <window.CookiePolicyModal onClose={() => setOpen(false)} />;
                  }
                  root.render(<ModalWrapper />);
                }
              }}
            >Evästekäytäntö</button>
            <span className="footer-legal-sep">·</span>
            <a href="mailto:ravintola@ravintolapripoli.fi">Ota yhteyttä</a>
          </div>
        </div>

        <div className="footer-mega serif" aria-hidden="true">
          PRIPOLI
        </div>
      </div>
    </footer>
  );
}

window.Footer = Footer;
