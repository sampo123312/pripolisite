/* Pripoli — app entry */

function PripoliTweaks() {
  const { TweaksPanel, useTweaks, TweakSection, TweakRadio, TweakColor, TweakToggle } = window;
  const [t, setTweak] = useTweaks(window.__PRIPOLI_TWEAKS_DEFAULTS);

  // apply tweaks → body attrs / CSS vars
  React.useEffect(() => {
    document.body.setAttribute("data-grain", t.grain ? "true" : "false");
    document.documentElement.setAttribute("data-scheme", t.scheme);
    document.documentElement.setAttribute("data-accent", t.accent);
    document.documentElement.setAttribute("data-serif",  t.serifDisplay);
  }, [t]);

  return (
    <React.Fragment>
      {/* host these on root for non-tweaks-on initial render */}
      <ApplyDefaults t={t} />

      <TweaksPanel title="Tweaks — Pripoli">
        <TweakSection label="Värimaailma">
          <TweakRadio
            label="Skeema"
            value={t.scheme}
            onChange={v => setTweak("scheme", v)}
            options={[
              { value: "dark",  label: "Dark"  },
              { value: "light", label: "Light" },
            ]}
          />
          <TweakRadio
            label="Aksentti"
            value={t.accent}
            onChange={v => setTweak("accent", v)}
            options={[
              { value: "blue",      label: "Sininen" },
              { value: "champagne", label: "Samppanja" },
              { value: "copper",    label: "Kupari" },
              { value: "rust",      label: "Ruoste" },
              { value: "moss",      label: "Sammal" },
            ]}
          />
        </TweakSection>

        <TweakSection label="Typografia">
          <TweakRadio
            label="Display-serif"
            value={t.serifDisplay}
            onChange={v => setTweak("serifDisplay", v)}
            options={[
              { value: "cormorant", label: "Cormorant" },
              { value: "marcellus", label: "Marcellus" },
              { value: "eb",        label: "EB Garamond" },
            ]}
          />
        </TweakSection>

        <TweakSection label="Hero">
          <TweakRadio
            label="Variantti"
            value={t.heroVariant}
            onChange={v => setTweak("heroVariant", v)}
            options={[
              { value: "still",  label: "Still" },
              { value: "slider", label: "Slider" },
            ]}
          />
        </TweakSection>

        <TweakSection label="Pinta">
          <TweakToggle
            label="Filmirae"
            value={t.grain}
            onChange={v => setTweak("grain", v)}
          />
        </TweakSection>
      </TweaksPanel>

      {/* Now render the site with current tweaks */}
      <window.Site heroVariant={t.heroVariant} />
    </React.Fragment>
  );
}

function ApplyDefaults({ t }) {
  // Marcellus, EB Garamond on demand
  React.useEffect(() => {
    if (t.serifDisplay === "marcellus" && !document.getElementById("font-marcellus")) {
      const l = document.createElement("link");
      l.id = "font-marcellus";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Marcellus&display=swap";
      document.head.appendChild(l);
    }
    if (t.serifDisplay === "eb" && !document.getElementById("font-eb")) {
      const l = document.createElement("link");
      l.id = "font-eb";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap";
      document.head.appendChild(l);
    }
  }, [t.serifDisplay]);
  return null;
}

function Site({ heroVariant = "still" }) {
  return (
    <React.Fragment>
      <window.Nav />
      <window.Hero variant={heroVariant} />
      <window.Intro />
      <window.Marquee
        speed={70}
        items={[
          { text: "Lounas, ma–pe", meta: "10:30 — 13:30" },
          { text: "Yritystapahtumat", meta: "8 — 120 hlö" },
          { text: "Kabinetit & sali", meta: "Tiedepuisto 4K" },
          { text: "Jokiterassi", meta: "Touko — Elo" },
          { text: "Kokoukset & seminaarit", meta: "Hybridivalmius" },
        ]}
      />
      <window.Lunch />
      <window.Spaces />
      <window.Marquee
        kind="dark"
        speed={80}
        items={[
          { text: "Räätälöity menu" },
          { text: "Hybridineuvottelu" },
          { text: "Live-keittiö" },
          { text: "Kausituotteet" },
          { text: "Paikallista raaka-ainetta" },
          { text: "Pohjoismainen viinilista" },
        ]}
      />
      <window.Gallery />
      <window.Social />
      <window.Booking />
      <window.Footer />
      <window.Chatbot />
      <window.CookieBanner />
    </React.Fragment>
  );
}
window.Site = Site;

/* Scroll reveal observer ------------------------------------------------- */
function useRevealObserver() {
  React.useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    function attach() {
      document.querySelectorAll(".reveal, .reveal-mask").forEach(el => {
        if (!el.dataset.revealAttached) {
          el.dataset.revealAttached = "1";
          io.observe(el);
        }
      });
    }
    attach();
    const id = setInterval(attach, 800);
    return () => { io.disconnect(); clearInterval(id); };
  }, []);
}

function App() {
  useRevealObserver();
  return <PripoliTweaks />;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
