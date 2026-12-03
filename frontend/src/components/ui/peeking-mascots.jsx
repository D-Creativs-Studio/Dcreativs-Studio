import "./peeking-mascots.css";

/* ─────────────────────────────────────────────────────────────────
   The D'Creativs crew (the friendly mascots from the About section).

   <PeekingMascots> wraps a card; the crew sits behind the card's top
   edge and peeks over it. A still image: no motion, no speech bubble.
   The wrapped card must have an opaque background so the hidden part
   stays hidden.
   ───────────────────────────────────────────────────────────────── */

const SRC = "/friendly-mascots.webp";

export function PeekingMascots({ children, className = "", align = "right" }) {
  return (
    <div className={`peek-host peek-${align} ${className}`}>
      <div aria-hidden="true" className="peek-crew">
        <img
          src={SRC}
          alt=""
          width="1122"
          height="1402"
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`peek-crew-image ${align === "left" ? "is-mirrored" : ""}`}
        />
      </div>
      <div className="peek-card">{children}</div>
    </div>
  );
}

export default PeekingMascots;
