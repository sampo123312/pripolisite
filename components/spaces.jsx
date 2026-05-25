/* Pripoli — Spaces & event types */

function Spaces() {
  const { SPACES, EVENT_TYPES, IMG } = window.PRIPOLI;
  const [active, setActive] = React.useState("kabinetti");
  const cur = SPACES.find(s => s.id === active) || SPACES[0];

  return (
    <section className="spaces section-pad" id="tilat" data-screen-label="Tilat">
      <div className="container">
        <header className="spaces-head">
          <div className="reveal">
            <div className="eyebrow">№ 04 — Tilat &amp; tapahtumat</div>
            <h2 className="serif spaces-title">
              Neljä tilaa.<br/>
              <em className="italic">Yksi taso.</em>
            </h2>
          </div>
          <p className="spaces-lede reveal muted">
            Yhdistämme kokoukset ja juhlat saman katon alle —
            kahdeksan hengen kabinetti, sadan hengen sali, jokiterassi
            kesäkuukausille. Jokainen vieras tuntuu ainoalta.
          </p>
        </header>

        {/* Asymmetric showcase */}
        <div className="spaces-stage">
          <div className="spaces-stage-img reveal">
            <img key={cur.id} src={IMG[cur.img]} alt={cur.title} />
            <div className="spaces-stage-overlay">
              <div className="spaces-stage-num">0{SPACES.findIndex(s => s.id === active) + 1}</div>
              <div className="spaces-stage-name serif">{cur.title}</div>
            </div>
          </div>
          <div className="spaces-stage-info reveal">
            <div className="spaces-info-row">
              <span className="eyebrow">Tila</span>
              <span className="serif spaces-info-title">{cur.title}</span>
            </div>
            <div className="spaces-info-row">
              <span className="eyebrow">Kapasiteetti</span>
              <span className="spaces-info-val">{cur.capacity}</span>
            </div>
            <div className="spaces-info-row">
              <span className="eyebrow">Sopii</span>
              <p className="spaces-info-val">{cur.note}</p>
            </div>
            <div className="spaces-info-row">
              <span className="eyebrow">Sisältyy</span>
              <ul className="spaces-info-list">
                {cur.features.map(f => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div className="spaces-info-cta">
              <a href="#varaa" className="btn btn-primary">
                Kysy saatavuus <span className="arrow">→</span>
              </a>
              <a href="#tarjous" className="btn-link">Pyydä tarjous <span className="arrow">↗</span></a>
            </div>
          </div>
        </div>

        {/* Space switcher */}
        <div className="spaces-switch">
          {SPACES.map(s => (
            <button
              key={s.id}
              className={"spaces-switch-btn " + (s.id === active ? "is-active" : "")}
              onClick={() => setActive(s.id)}
            >
              <span className="spaces-switch-img">
                <img src={IMG[s.img]} alt="" />
              </span>
              <span className="spaces-switch-meta">
                <span className="spaces-switch-name serif">{s.title}</span>
                <span className="spaces-switch-cap muted">{s.capacity}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Event types */}
        <div className="events-row">
          <div className="events-head reveal">
            <span className="eyebrow">Tapahtumatyypit</span>
          </div>
          <div className="events-grid">
            {EVENT_TYPES.map(e => (
              <article key={e.code} className="event-card reveal">
                <div className="event-card-num">{e.code}</div>
                <h3 className="event-card-title serif">{e.title}</h3>
                <p className="event-card-sub muted">{e.sub}</p>
                <a href="#tarjous" className="event-card-link">
                  <span>Tutustu</span>
                  <span className="arrow">→</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

window.Spaces = Spaces;
