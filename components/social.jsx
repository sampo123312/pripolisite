/* Pripoli — Social proof: testimonials carousel + stats counters + logos */

function Stat({ value, label }) {
  // animate numeric prefix on view
  const ref = React.useRef(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown(true); }, { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="stat reveal" ref={ref}>
      <div className={"stat-num serif " + (shown ? "in" : "")}>{value}</div>
      <div className="stat-label muted">{label}</div>
    </div>
  );
}

function Social() {
  const { TESTIMONIALS, CLIENT_LOGOS, STATS } = window.PRIPOLI;
  const [i, setI] = React.useState(0);
  const t = TESTIMONIALS[i];

  React.useEffect(() => {
    const id = setInterval(() => setI(x => (x + 1) % TESTIMONIALS.length), 7000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="social section-pad" id="kokemukset" data-screen-label="Kokemukset">
      <div className="container">
        {/* Stats row */}
        <div className="stats-row">
          {STATS.map(s => <Stat key={s.label} value={s.n} label={s.label} />)}
        </div>

        <div className="hairline" style={{margin:"clamp(60px,8vw,100px) 0"}}/>

        {/* Testimonials */}
        <div className="quote-block">
          <div className="quote-head reveal">
            <div className="eyebrow">№ 06 — Kokemukset</div>
            <h2 className="serif quote-title">
              Mitä vieraat sanovat <em className="italic">jälkikäteen.</em>
            </h2>
          </div>

          <div className="quote-stage">
            <div className="quote-google reveal">
              <div className="quote-google-logo">
                <span style={{color:"#4285F4"}}>G</span>
                <span style={{color:"#EA4335"}}>o</span>
                <span style={{color:"#FBBC05"}}>o</span>
                <span style={{color:"#4285F4"}}>g</span>
                <span style={{color:"#34A853"}}>l</span>
                <span style={{color:"#EA4335"}}>e</span>
                <span className="muted" style={{marginLeft:8}}>Reviews</span>
              </div>
              <div className="quote-google-meta">
                <div className="quote-google-stars">★★★★★</div>
                <span>4.9 · 612 arvostelua</span>
              </div>
            </div>

            <blockquote key={i} className="quote-card">
              <div className="quote-mark serif italic">“</div>
              <p className="quote-text serif">{t.quote}</p>
              <div className="quote-foot">
                <div>
                  <div className="quote-author">{t.author}</div>
                  <div className="quote-role muted">{t.role}</div>
                </div>
                <div className="quote-stars">
                  {Array.from({length: t.rating}).map((_, k) => <span key={k}>★</span>)}
                </div>
              </div>
            </blockquote>

            <div className="quote-nav">
              {TESTIMONIALS.map((_, k) => (
                <button
                  key={k}
                  className={"quote-dot " + (k === i ? "is-active" : "")}
                  onClick={() => setI(k)}
                  aria-label={`Kokemus ${k+1}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="hairline" style={{margin:"clamp(60px,8vw,100px) 0"}}/>

        {/* Client logos */}
        <div className="logos">
          <div className="logos-label reveal">
            <span className="eyebrow">Luotamme jo —</span>
          </div>
          <div className="logos-track">
            {CLIENT_LOGOS.map((l, k) => (
              <div key={k} className="logo-cell serif reveal">{l}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

window.Social = Social;
