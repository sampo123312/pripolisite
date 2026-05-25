/* Pripoli — booking section (lunch reservations + event enquiries) */

const CALENDLY_URL = 'https://calendly.com/makelakonsta5/30min';

function Booking() {
  const today = new Date();
  const [tab, setTab] = React.useState("lounas"); // "lounas" | "tilaisuus"

  // Switch to event tab when navigated via #tarjous
  React.useEffect(() => {
    if (window.location.hash === "#tarjous") setTab("tilaisuus");
    function onHash() {
      if (window.location.hash === "#tarjous") setTab("tilaisuus");
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <section className="booking section-pad" id="varaa" data-screen-label="Varaa">
      <span id="tarjous" style={{position:"absolute", marginTop:"-80px"}} />
      <div className="container booking-shell">
        <div className="booking-head">
          <div className="reveal">
            <div className="eyebrow">№ 07 — Varaa</div>
            <h2 className="serif booking-title">
              Lounaalle tai tilaisuuteen —<br/>
              <em className="italic">varaa paikkasi.</em>
            </h2>
          </div>
          <p className="booking-lede reveal muted">
            Lounas ma–pe 10:30 – 13:30. Yritystapahtumiin ja kokouksiin
            pyydä tarjous — vastaamme saman päivän aikana.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="booking-tabs">
          <button
            className={"booking-tab " + (tab === "lounas" ? "is-active" : "")}
            onClick={() => setTab("lounas")}
          >
            <span className="serif">Lounas</span>
            <span className="muted">Ma–Pe · 10:30–13:30</span>
          </button>
          <button
            className={"booking-tab " + (tab === "tilaisuus" ? "is-active" : "")}
            onClick={() => setTab("tilaisuus")}
          >
            <span className="serif">Tilaisuus</span>
            <span className="muted">Kokoukset &amp; tapahtumat</span>
          </button>
        </div>

        {tab === "lounas" ? (
          <LunchBooking />
        ) : (
          <EventBooking />
        )}
      </div>
    </section>
  );
}

function LunchBooking() {
  const today = new Date();
  const [month, setMonth] = React.useState(today.getMonth());
  const [year, setYear]   = React.useState(today.getFullYear());
  const [selected, setSelected] = React.useState(() => {
    // default to next weekday
    const d = new Date(today);
    const dow = d.getDay();
    if (dow === 0) d.setDate(d.getDate() + 1);
    if (dow === 6) d.setDate(d.getDate() + 2);
    return isoLocal(d);
  });
  const [time, setTime]     = React.useState("11:30");
  const [guests, setGuests] = React.useState(2);
  const [name, setName]     = React.useState("");
  const [email, setEmail]   = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError]     = React.useState(null);
  const [submitted, setSubmitted] = React.useState(false);

  const monthNames = ["Tammikuu","Helmikuu","Maaliskuu","Huhtikuu","Toukokuu","Kesäkuu","Heinäkuu","Elokuu","Syyskuu","Lokakuu","Marraskuu","Joulukuu"];
  const dayNames = ["Ma","Ti","Ke","To","Pe","La","Su"];
  const times = ["10:30","11:00","11:30","12:00","12:30","13:00"];

  function isoLocal(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function buildCalendar(y, m) {
    const firstDay = (new Date(y, m, 1).getDay() + 6) % 7;
    const daysIn = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysIn; d++) cells.push(new Date(y, m, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }
  function shift(delta) {
    let m = month + delta, y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setMonth(m); setYear(y);
  }
  function isPast(d) {
    const t = new Date(today); t.setHours(0,0,0,0); return d < t;
  }
  function isWeekend(d) { return d.getDay() === 0 || d.getDay() === 6; }

  const cells = buildCalendar(year, month);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name || !email || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, date: selected, time, guests }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Jokin meni pieleen.');
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="booking-card booking-success">
        <div className="serif booking-success-mark">✓</div>
        <h3 className="serif">Varaus vastaanotettu</h3>
        <p className="muted">Lähetämme vahvistuksen osoitteeseen <strong>{email}</strong>.</p>
        <div className="booking-success-detail muted">
          {selected.split("-").reverse().join(".")} · klo {time} · {guests} hlö
        </div>
      </div>
    );
  }

  return (
    <form className="booking-card" onSubmit={handleSubmit}>
      <div className="booking-grid">
        {/* Calendar */}
        <div className="booking-cal">
          <div className="booking-cal-head">
            <button type="button" className="booking-cal-nav" onClick={() => shift(-1)} aria-label="Edellinen kuukausi">‹</button>
            <div className="booking-cal-title serif">{monthNames[month]} {year}</div>
            <button type="button" className="booking-cal-nav" onClick={() => shift(1)} aria-label="Seuraava kuukausi">›</button>
          </div>
          <div className="booking-cal-grid">
            {dayNames.map(n => <div key={n} className="booking-cal-dow">{n}</div>)}
            {cells.map((d, i) => {
              if (!d) return <div key={i} className="booking-cal-empty"/>;
              const isSelected = isoLocal(d) === selected;
              const disabled = isPast(d) || isWeekend(d);
              return (
                <button
                  type="button"
                  key={i}
                  className={"booking-cal-day " + (isSelected ? "is-selected " : "") + (disabled ? "is-past" : "")}
                  onClick={() => !disabled && setSelected(isoLocal(d))}
                  disabled={disabled}
                >
                  <span>{d.getDate()}</span>
                </button>
              );
            })}
          </div>
          <div className="booking-cal-note muted">Ma–Pe avoinna</div>
        </div>

        {/* Details + form */}
        <div className="booking-side">
          <div className="booking-field">
            <div className="eyebrow">Valittu päivä</div>
            <div className="booking-field-val serif">
              {selected.split("-").reverse().join(".")} —{" "}
              {["Su","Ma","Ti","Ke","To","Pe","La"][new Date(selected + "T12:00:00").getDay()]}
            </div>
          </div>

          <div className="booking-field">
            <div className="eyebrow">Aika</div>
            <div className="booking-times">
              {times.map(tm => (
                <button
                  type="button"
                  key={tm}
                  className={"booking-time " + (tm === time ? "is-active" : "")}
                  onClick={() => setTime(tm)}
                >{tm}</button>
              ))}
            </div>
          </div>

          <div className="booking-field">
            <div className="eyebrow">Henkilömäärä</div>
            <div className="booking-guests">
              <button type="button" onClick={() => setGuests(g => Math.max(1, g-1))} aria-label="Vähemmän">−</button>
              <span className="serif">{guests}</span>
              <button type="button" onClick={() => setGuests(g => Math.min(18, g+1))} aria-label="Enemmän">+</button>
            </div>
            {guests >= 10 && (
              <div className="booking-field-hint muted">Yli 10 hlö — suosittelemme kabinettia. <a href="#tilat" style={{color:"var(--accent)"}}>Katso tilat →</a></div>
            )}
          </div>

          <div className="booking-field">
            <div className="eyebrow">Nimi</div>
            <input
              className="booking-input"
              type="text"
              placeholder="Etu- ja sukunimi"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="booking-field">
            <div className="eyebrow">Sähköposti</div>
            <input
              className="booking-input"
              type="email"
              placeholder="nimi@yritys.fi"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          {error && <div className="booking-error">{error}</div>}
          <button className="btn btn-primary booking-submit" type="submit" disabled={loading}>
            {loading ? "Lähetetään…" : "Varaa lounaalle"}
            {!loading && <span className="arrow">→</span>}
          </button>
          <div className="booking-note muted">
            Maksuton peruutus 2 h ennen. Vahvistus tulee sähköpostiin.
          </div>
        </div>
      </div>
    </form>
  );
}

function EventBooking() {
  const [submitted, setSubmitted] = React.useState(false);
  const [loading, setLoading]     = React.useState(false);
  const [error, setError]         = React.useState(null);
  const [form, setForm] = React.useState({ name:"", company:"", email:"", phone:"", guests:"", date:"", type:"", notes:"" });

  function set(k) { return e => setForm(f => ({...f, [k]: e.target.value})); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Jokin meni pieleen.');
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="booking-card booking-success rfq-success">
        <div className="serif booking-success-mark">✓</div>
        <h3 className="serif">Tarjouspyyntö lähetetty</h3>
        <p className="muted">Eerika Pouttu ottaa yhteyttä <strong>{form.email}</strong> saman arkipäivän sisällä.</p>
        <div className="rfq-contact-row">
          <a href="tel:+358505671732" className="btn btn-ghost btn-sm">050 567 1732</a>
          <a href="mailto:eerika.pouttu@pori.fi" className="btn-link">eerika.pouttu@pori.fi <span className="arrow">↗</span></a>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-card" id="tarjous">
      <div className="rfq-intro">
        <div className="rfq-intro-text">
          <div className="eyebrow">Tapahtumat &amp; kokoukset</div>
          <h3 className="serif rfq-title">Pyydä tarjous —<br/><em className="italic">vastaamme saman päivän aikana.</em></h3>
          <p className="muted">Tai varaa suoraan kalenteri: <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" style={{color:"var(--accent)"}}>Calendly → aika Eerikan kanssa</a></p>
        </div>
        <div className="rfq-contact">
          <div className="eyebrow">Tapahtumakoordinaattori</div>
          <div className="serif rfq-contact-name">Eerika Pouttu</div>
          <a href="tel:+358505671732" className="rfq-contact-link">050 567 1732</a>
          <a href="mailto:eerika.pouttu@pori.fi" className="rfq-contact-link">eerika.pouttu@pori.fi</a>
        </div>
      </div>

      <form className="rfq-form" onSubmit={handleSubmit}>
        <label className="rfq-row">
          <span className="eyebrow">Nimi *</span>
          <input type="text" placeholder="Etu- ja sukunimi" value={form.name} onChange={set("name")} required />
        </label>
        <label className="rfq-row">
          <span className="eyebrow">Yritys</span>
          <input type="text" placeholder="Yrityksen nimi" value={form.company} onChange={set("company")} />
        </label>
        <label className="rfq-row">
          <span className="eyebrow">Sähköposti *</span>
          <input type="email" placeholder="nimi@yritys.fi" value={form.email} onChange={set("email")} required />
        </label>
        <label className="rfq-row">
          <span className="eyebrow">Puhelin</span>
          <input type="tel" placeholder="050 000 0000" value={form.phone} onChange={set("phone")} />
        </label>
        <label className="rfq-row">
          <span className="eyebrow">Vieraita *</span>
          <input type="number" placeholder="esim. 25" min="1" value={form.guests} onChange={set("guests")} required />
        </label>
        <label className="rfq-row">
          <span className="eyebrow">Toivottu ajankohta</span>
          <input type="date" value={form.date} onChange={set("date")} />
        </label>
        <label className="rfq-row rfq-full">
          <span className="eyebrow">Tilaisuuden tyyppi</span>
          <select value={form.type} onChange={set("type")}>
            <option value="">Valitse...</option>
            <option value="kokous">Kokous / neuvottelu</option>
            <option value="seminaari">Seminaari / koulutus</option>
            <option value="yritysjuhla">Yritysjuhla / pikkujoulut</option>
            <option value="lounas">Lounaistilaisuus</option>
            <option value="muu">Muu tilaisuus</option>
          </select>
        </label>
        <label className="rfq-row rfq-full">
          <span className="eyebrow">Lisätietoja</span>
          <textarea rows="3" placeholder="Esim. ohjelma, ruokavaliot, erityistoiveet..." value={form.notes} onChange={set("notes")}></textarea>
        </label>
        {error && <div className="booking-error rfq-full">{error}</div>}
        <button className="btn btn-primary rfq-submit" type="submit" disabled={loading}>
          {loading ? "Lähetetään…" : "Lähetä tarjouspyyntö"}
          {!loading && <span className="arrow">→</span>}
        </button>
      </form>
    </div>
  );
}

window.Booking = Booking;
