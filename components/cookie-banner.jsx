/* Pripoli — GDPR Cookie consent banner */

const CONSENT_KEY = 'pripoli_cookie_consent';

function CookiePolicyModal({ onClose }) {
  return (
    <div className="cookie-modal-overlay" onClick={onClose}>
      <div className="cookie-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Evästekäytäntö">
        <button className="cookie-modal-close" onClick={onClose} aria-label="Sulje">✕</button>

        <div className="cookie-modal-logo">P</div>
        <h2 className="cookie-modal-title">Evästekäytäntö</h2>
        <p className="cookie-modal-updated">Päivitetty 25.5.2026</p>

        <div className="cookie-modal-body">
          <p>Ravintola Pripoli (Hocus Pocus Meal Oy, Y-tunnus 3489057-4) käyttää verkkosivustollaan vain toiminnallisesti välttämättömiä evästeisiin verrattavia tekniikoita. <strong>Emme kerää analytiikka- tai markkinointievästeitä.</strong></p>

          <h3>Käytössä olevat tekniikat</h3>

          <table className="cookie-table">
            <thead>
              <tr>
                <th>Nimi</th>
                <th>Tyyppi</th>
                <th>Tarkoitus</th>
                <th>Voimassaolo</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>pripoli_sid</code></td>
                <td>sessionStorage</td>
                <td>AI-assistentin istuntotunniste — pitää chat-historian selainikkunan aukiolon ajan</td>
                <td>Suljetaan selain-ikkunan yhteydessä</td>
              </tr>
              <tr>
                <td><code>pripoli_tokens</code></td>
                <td>sessionStorage</td>
                <td>Seuraa käytettyä token-kiintiötä yhden session aikana</td>
                <td>Suljetaan selain-ikkunan yhteydessä</td>
              </tr>
              <tr>
                <td><code>pripoli_disabled</code></td>
                <td>sessionStorage</td>
                <td>Merkitsee sessiorajan täyttymisen, jotta sivua ei tarvitse päivittää</td>
                <td>Suljetaan selain-ikkunan yhteydessä</td>
              </tr>
              <tr>
                <td><code>pripoli_cookie_consent</code></td>
                <td>localStorage</td>
                <td>Tallentaa hyväksymisesi tämän bannerin piilottamiseksi tulevilla käynneillä</td>
                <td>12 kuukautta</td>
              </tr>
            </tbody>
          </table>

          <p>Kaikki yllä mainitut tiedot tallennetaan <strong>ainoastaan omalle laitteellesi</strong> — emme siirrä niitä kolmansille osapuolille emmekä käytä niitä mainontaan.</p>

          <h3>Ulkoiset palvelut</h3>
          <p>Sivusto voi ladata resursseja seuraavilta luotetuilta palveluntarjoajilta:</p>
          <ul>
            <li><strong>Google Fonts</strong> — verkkokehyskirjastot (kirjasintyypit). <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Googlen tietosuojaseloste</a></li>
            <li><strong>Calendly</strong> — ajanvarauswidget (ladataan vain, kun avaat varausnäkymän). <a href="https://calendly.com/privacy" target="_blank" rel="noopener noreferrer">Calendlyn tietosuojaseloste</a></li>
            <li><strong>Unsplash</strong> — kuvapankki (kuvat ladataan Unsplashin CDN:ltä). <a href="https://unsplash.com/privacy" target="_blank" rel="noopener noreferrer">Unsplashin tietosuojaseloste</a></li>
          </ul>

          <h3>Rekisterinpitäjä</h3>
          <p>
            Hocus Pocus Meal Oy (Y-tunnus 3489057-4)<br />
            Ravintola Pripoli, Tiedepuisto 4K, 28600 Pori<br />
            Sähköposti: <a href="mailto:ravintola@ravintolapripoli.fi">ravintola@ravintolapripoli.fi</a>
          </p>

          <h3>Rekisteröidyn oikeudet</h3>
          <p>Sinulla on oikeus EU:n yleisen tietosuoja-asetuksen (GDPR) nojalla pyytää pääsyä, oikaisua tai poistoa henkilötiedoistasi. Koska emme kerää henkilötietoja selaimesi kautta, voit poistaa kaikki tallennetut tiedot itse tyhjentämällä selaimesi sessionStorage- ja localStorage-tiedot.</p>

          <p>Tietosuoja-asioissa ota yhteyttä: <a href="mailto:ravintola@ravintolapripoli.fi">ravintola@ravintolapripoli.fi</a></p>
        </div>

        <div className="cookie-modal-footer">
          <button className="btn" onClick={onClose}>Sulje</button>
        </div>
      </div>
    </div>
  );
}

function CookieBanner() {
  const [status, setStatus] = React.useState(() => localStorage.getItem(CONSENT_KEY));
  const [policyOpen, setPolicyOpen] = React.useState(false);

  function accept() {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setStatus('accepted');
  }

  // Already consented — render nothing (but allow policy modal from footer link)
  if (status === 'accepted') {
    return policyOpen ? <CookiePolicyModal onClose={() => setPolicyOpen(false)} /> : null;
  }

  return (
    <React.Fragment>
      <div className="cookie-banner" role="region" aria-label="Evästeilmoitus">
        <div className="cookie-banner-inner">
          <div className="cookie-banner-text">
            <strong>Evästeet ja yksityisyys</strong>
            <span>Käytämme vain toiminnallisesti välttämättömiä tekniikoita (sessionStorage). Ei analytiikka- tai markkinointievästeitä.</span>
          </div>
          <div className="cookie-banner-actions">
            <button className="cookie-policy-btn" onClick={() => setPolicyOpen(true)}>Lisätietoja</button>
            <button className="cookie-accept-btn btn" onClick={accept}>Hyväksyn</button>
          </div>
        </div>
      </div>
      {policyOpen && <CookiePolicyModal onClose={() => setPolicyOpen(false)} />}
    </React.Fragment>
  );
}

window.CookieBanner = CookieBanner;
window.CookiePolicyModal = CookiePolicyModal;
