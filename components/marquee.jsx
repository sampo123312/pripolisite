/* Pripoli — mega type section break that scrolls slowly */

function Marquee({ items = [], speed = 60, kind = "default" }) {
  // Duplicate items so it loops seamlessly
  const loop = [...items, ...items];
  return (
    <section className={"marquee marquee-" + kind} aria-hidden="true">
      <div className="marquee-track" style={{ animationDuration: `${speed}s` }}>
        {loop.map((it, i) => (
          <span key={i} className="marquee-item serif">
            <span className="italic">{it.text}</span>
            {it.meta && <span className="marquee-meta">{it.meta}</span>}
            <span className="marquee-sep">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}

window.Marquee = Marquee;
