import { useLayoutEffect, useRef } from "react";

/* Two-line block title: the short top line is scaled so it is exactly as wide
   as the large bottom line, so together they form a clean rectangle.
   Re-measured on resize and once the brand font has loaded. */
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
    <span className="mx-auto inline-flex w-max max-w-full flex-col items-start">
      <span
        ref={topRef}
        className="block whitespace-nowrap font-bold leading-[0.95] tracking-[-0.02em] text-white/95"
      >
        {top}
      </span>
      <span
        ref={bottomRef}
        className="block whitespace-nowrap font-extrabold leading-[0.92] tracking-[-0.03em] text-white text-[clamp(3.75rem,17vw,11.5rem)] drop-shadow-[0_0_35px_rgba(255,255,255,0.2)]"
      >
        {bottom}
      </span>
    </span>
  );
}

export default HeroBlockTitle;
