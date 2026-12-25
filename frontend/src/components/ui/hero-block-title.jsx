import { useLayoutEffect, useRef } from "react";

/* Two-line block title: the short top line is scaled so it is exactly as wide
   as the large bottom line, so together they form a clean rectangle.
   Re-measured on resize and once the brand font has loaded. Both lines take their
   size from --hero-size (see .hero-title in index.css); the top line starts at the
   ratio that is already right for "Built To Be / Noticed.", so nothing jumps. */
export function HeroBlockTitle({ top, bottom }) {
  const topRef = useRef(null);
  const bottomRef = useRef(null);

  useLayoutEffect(() => {
    const topEl = topRef.current;
    const bottomEl = bottomRef.current;
    if (!topEl || !bottomEl) return;
    const REF = 100; // measure the top line at a known size, then scale
    const fit = () => {
      topEl.style.fontSize = `${REF}px`;
      const topWidth = topEl.scrollWidth;
      const target = bottomEl.getBoundingClientRect().width;
      if (topWidth && target) topEl.style.fontSize = `${(REF * target) / topWidth}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(bottomEl);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [top, bottom]);

  return (
    <span className="hero-title">
      <span ref={topRef} className="hero-title-top">{top}</span>{" "}
      <span ref={bottomRef} data-text={bottom} className="hero-title-bottom">{bottom}</span>
    </span>
  );
}

export default HeroBlockTitle;
