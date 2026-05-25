/* Pripoli — top nav (floating, blur background) */

function Nav() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#lounas",   label: "Lounas" },
    { href: "#tilat",    label: "Tilat & tapahtumat" },
    { href: "#galleria", label: "Galleria" },
    { href: "#kokemukset", label: "Kokemukset" },
    { href: "#yhteys",   label: "Yhteys" },
  ];

  return (
    <React.Fragment>
      <header className={"nav " + (scrolled ? "is-scrolled" : "")}>
        <div className="nav-inner container">
          <a href="#top" className="nav-brand" aria-label="Ravintola Pripoli">
            <span className="brand-mark">P</span>
            <span className="brand-word">
              <span className="brand-name">Pripoli</span>
              <span className="brand-sub">Ravintola — Pori</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Päävalikko">
            {links.map(l => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>

          <div className="nav-cta">
            <a href="#varaa" className="btn btn-ghost btn-sm">
              Varaa pöytä
              <span className="arrow">→</span>
            </a>
            <button
              className={"nav-burger " + (open ? "is-open" : "")}
              aria-label="Avaa valikko"
              onClick={() => setOpen(o => !o)}
            >
              <span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      {/* mobile overlay */}
      <div className={"nav-overlay " + (open ? "is-open" : "")} onClick={() => setOpen(false)}>
        <div className="nav-overlay-inner" onClick={e => e.stopPropagation()}>
          <div className="eyebrow">Valikko</div>
          <div className="nav-overlay-links">
            {links.map((l, i) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{transitionDelay: `${0.05 * i + 0.1}s`}}>
                <span className="serif">{l.label}</span>
              </a>
            ))}
          </div>
          <div className="nav-overlay-foot">
            <a href="#varaa" className="btn btn-primary" onClick={() => setOpen(false)}>
              Varaa pöytä
              <span className="arrow">→</span>
            </a>
            <div className="muted" style={{fontFamily:"var(--mono)", fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase", marginTop: 16}}>
              044 239 3547 · ravintola@ravintolapripoli.fi
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

window.Nav = Nav;
