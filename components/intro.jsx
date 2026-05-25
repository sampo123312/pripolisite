/* Pripoli — intro / about section */

function Intro() {
  const { IMG, STATS } = window.PRIPOLI;
  return (
    <section className="intro section-pad" id="intro" data-screen-label="Intro">
      <div className="container intro-grid">
        <div className="intro-left reveal">
          <div className="eyebrow">№ 02 — Talo</div>
          <h2 className="intro-headline serif">
            Teknologiakeskuksen sydämessä —
            <em className="italic"> Porin paras lounas ja tilat.</em>
          </h2>
        </div>

        <div className="intro-right">
          <p className="intro-lede reveal">
            Ravintola Pripoli sijaitsee Tiedepuisto 4K:ssa Porissa. Tarjoilemme
            päivittäin vaihtuvaa lounasta maanantaista perjantaihin — kolmen ruokalajin
            kokonaisuus joka sisältää keiton, pääruoan, salaattibuffetin, leivät,
            juomat ja jälkiruoan.
          </p>
          <p className="intro-body reveal muted">
            Ravintolan yhteydessä toimii useita kokous- ja tapahtumatiloja kahdeksasta
            henkilöstä yli sataan. Meiltä onnistuu aamukokous, lounastapahtuma,
            seminaari ja koko päivän koulutus — yhdessä paikassa, saman katon alla.
          </p>

          <div className="intro-feats reveal">
            {[
              ["Lounas", "Ma–Pe 10:30 – 13:30"],
              ["Avoinna", "Ma–Pe 7:30 – 14:30"],
              ["Tilat", "8 – 120 henkilölle"],
              ["Sijainti", "Tiedepuisto 4K, 28600 Pori"],
            ].map(([k,v]) => (
              <div key={k} className="intro-feat">
                <div className="intro-feat-k">{k}</div>
                <div className="intro-feat-v">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="intro-images container">
        <div className="intro-img intro-img-1 reveal">
          <div className="img-shell">
            <img src={IMG.intro1} alt="Pripolin ravintolasali" />
            <span className="img-cap">01 — Ravintolasali</span>
          </div>
        </div>
        <div className="intro-img intro-img-2 reveal">
          <div className="img-shell">
            <img src={IMG.intro2} alt="Kokoustila Kabinetti" />
            <span className="img-cap">02 — Kabinetti, 8–18 hlö</span>
          </div>
        </div>
        <aside className="intro-pull reveal">
          <span className="eyebrow">Ravintola Pripoli</span>
          <p className="serif">
            "Sama keittiö tarjoilee arkipäivän lounaan ja sadan hengen
            seminaarin — samalla huolella, samalla tasolla."
          </p>
          <div className="intro-pull-sig">
            <div className="intro-pull-sig-name">Katja Viitala</div>
            <div className="intro-pull-sig-role">Ravintolapäällikkö, Hocus Pocus Meal Oy</div>
          </div>
        </aside>
      </div>

      {/* Stats row */}
      {STATS && (
        <div className="container intro-stats reveal">
          {STATS.map(s => (
            <div key={s.n} className="intro-stat">
              <div className="serif intro-stat-n">{s.n}</div>
              <div className="intro-stat-l muted">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

window.Intro = Intro;
