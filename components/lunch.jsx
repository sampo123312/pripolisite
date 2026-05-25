/* Pripoli — lunch section: interactive day cards + week switcher
   Fetches live data from /api/menu/current when available,
   falls back to static data.jsx content otherwise. */

function Lunch() {
  const { LUNCH_DAYS, TAG_LABELS, IMG } = window.PRIPOLI;

  // Default active day = today's weekday index (Mon=0…Fri=4), else Wed
  const todayIndex = React.useMemo(() => {
    const dow = new Date().getDay(); // 0=Sun,1=Mon…6=Sat
    return (dow >= 1 && dow <= 5) ? dow - 1 : 2;
  }, []);
  const [active, setActive]     = React.useState(todayIndex);
  const [week, setWeek]         = React.useState(0);
  const [liveData, setLiveData] = React.useState(null);
  const [loadingLive, setLoadingLive] = React.useState(true);

  // Try to fetch the live menu from Supabase on mount
  React.useEffect(() => {
    fetch('/api/menu/current')
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.days) setLiveData(data.days); })
      .catch(() => {})
      .finally(() => setLoadingLive(false));
  }, []);

  function getISOWeek(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }
  function getMondayOfWeek(offset) {
    const now = new Date();
    const dow = now.getDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    const mon = new Date(now);
    mon.setDate(now.getDate() + diff + offset * 7);
    mon.setHours(0, 0, 0, 0);
    return mon;
  }

  const displayMonday  = getMondayOfWeek(week);
  const displayFriday  = new Date(displayMonday);
  displayFriday.setDate(displayMonday.getDate() + 4);
  const fmt            = d => `${d.getDate()}.${d.getMonth() + 1}.`;
  const displayWeekNum = getISOWeek(displayMonday);
  const dateRange      = `${fmt(displayMonday)}–${fmt(displayFriday)}`;
  const weekLabel      =
    week === 0 ? `Viikko ${displayWeekNum} — ${dateRange} — tämä viikko`
    : week > 0 ? `Viikko ${displayWeekNum} — ${dateRange} — tuleva`
    :            `Viikko ${displayWeekNum} — ${dateRange}`;

  // Compute per-day date strings from the real monday of the displayed week
  function dayDate(i) {
    const d = new Date(displayMonday);
    d.setDate(displayMonday.getDate() + i);
    return `${d.getDate()}.${d.getMonth() + 1}`;
  }

  // Use live data for current week; static data for other weeks
  const menuDays = (week === 0 && liveData) ? liveData : LUNCH_DAYS;
  const futureNoData = week > 0 && !liveData;
  const day = menuDays[Math.min(active, menuDays.length - 1)];

  const isLive = week === 0 && liveData !== null;

  return (
    <section className="lunch section-pad" id="lounas" data-screen-label="Lounas">
      <div className="container">
        <header className="lunch-head">
          <div className="reveal">
            <div className="eyebrow">№ 03 — Lounas</div>
            <h2 className="serif lunch-title">
              Lounaslista, joka<br/>
              <em className="italic">muistetaan vielä iltapäivällä.</em>
            </h2>
          </div>
          <div className="lunch-meta reveal">
            <p className="muted">
              Lounas tarjoillaan ma–pe klo 10:30 – 13:30.
              Hinta 14,90 €, sis. keiton, pääruoan, kahvin ja jälkiruoan.
              {isLive && <span style={{ marginLeft: '8px', fontSize: '11px', opacity: 0.6 }}>✦ Reaaliaikainen</span>}
            </p>
            <div className="lunch-week">
              <button className="lunch-week-btn" onClick={() => setWeek(w => Math.max(-2, w - 1))} aria-label="Edellinen viikko">‹</button>
              <span className="lunch-week-label">{weekLabel}</span>
              <button className="lunch-week-btn" onClick={() => setWeek(w => Math.min(1, w + 1))} aria-label="Seuraava viikko">›</button>
            </div>
          </div>
        </header>

        {/* Day tabs */}
        <div className="lunch-days" role="tablist">
          {menuDays.map((d, i) => (
            <button
              key={d.id}
              role="tab"
              aria-selected={i === active}
              className={"lunch-day " + (i === active ? "is-active" : "")}
              onClick={() => setActive(i)}
            >
              <span className="lunch-day-short">{d.short}</span>
              <span className="lunch-day-long">{d.long}</span>
              <span className="lunch-day-date">{dayDate(i)}.</span>
              <span className="lunch-day-bar" />
            </button>
          ))}
        </div>

        {/* Future week — no data yet */}
        {futureNoData && (
          <div className="lunch-future-notice reveal">
            <div className="lunch-future-icon">✦</div>
            <p className="serif">Ensi viikon lounaslista julkaistaan perjantaina.</p>
            <p className="muted" style={{ fontSize: '13px', marginTop: '8px' }}>
              Seuraa meitä sosiaalisessa mediassa tai kysy suoraan ravintolasta.
            </p>
          </div>
        )}

        {/* Day content */}
        {!futureNoData && day && (
          <div className="lunch-body" key={day.id + week}>
            <div className="lunch-soup reveal">
              <div className="lunch-soup-label eyebrow">Keitto</div>
              <div className="lunch-soup-name serif">
                {day.soup.name}
                <span className="lunch-tags">
                  {(day.soup.tags || []).map(t => (
                    <span key={t} className="lunch-tag" title={TAG_LABELS[t]}>{t}</span>
                  ))}
                </span>
              </div>
            </div>

            <div className="lunch-mains">
              {(day.mains || []).map((m, i) => (
                <article key={i} className={"lunch-card reveal " + (m.featured ? "is-featured" : "")}>
                  {m.featured && <span className="lunch-card-flag">Tämän päivän suosikki</span>}
                  <div className="lunch-card-img">
                    <div className="img-shell">
                      <img src={IMG[m.img] || IMG.dish1} alt={m.name} />
                    </div>
                  </div>
                  <div className="lunch-card-body">
                    <div className="lunch-card-num">{String(i+1).padStart(2,"0")}</div>
                    <h3 className="lunch-card-name serif">{m.name}</h3>
                    <div className="lunch-card-foot">
                      <div className="lunch-tags">
                        {(m.tags || []).map(t => (
                          <span key={t} className="lunch-tag" title={TAG_LABELS[t]}>{t}</span>
                        ))}
                        {(!m.tags || m.tags.length === 0) && <span className="lunch-tag is-empty">—</span>}
                      </div>
                      <button className="lunch-card-cta" aria-label="Lue lisää">
                        <span>Tilaa pöytään</span>
                        <span className="arrow">→</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="lunch-foot reveal">
              <div className="lunch-dessert">
                <span className="eyebrow">Jälkiruoka päivän mukaan</span>
                <div className="serif lunch-dessert-name">{day.dessert}</div>
              </div>
              <div className="lunch-legend">
                {Object.entries(TAG_LABELS).map(([k,v]) => (
                  <div key={k} className="lunch-legend-item">
                    <span className="lunch-tag">{k}</span>
                    <span className="muted">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

window.Lunch = Lunch;
