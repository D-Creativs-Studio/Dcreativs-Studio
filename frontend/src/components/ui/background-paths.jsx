import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { pauseOffscreen } from "@/components/utils/pauseOffscreen";
import { startLogo } from "@/components/ui/hero-logo/start-logo";

// The logo moves from the very first paint: the still image drifts with plain CSS, which needs no script.
// The live 3D logo then starts by itself on every device. It begins in the same pose as the still and
// inside the same drifting box, so the swap is instant and invisible.
// The camera frames the logo by height, so each still lines up with the live logo that replaces it.
// Phones: large and centred behind the text. Desktop: whole logo on the right, in front of the headline.
// The phone canvas is wider than the screen, so its edges stay hidden while it drifts.
// The desktop canvas is 20% larger than the still (and the scale smaller to match), leaving room to turn at any angle.
const LOGO_SCALE = { mobile: 4.2, desktop: 2.75 };
const DESKTOP = "(min-width: 1024px)";

function HeroLogo() {
  const driftRef = useRef(null);
  const canvasRef = useRef(null);
  const [live, setLive] = useState(false);

  // If React has to rebuild the ready-made HTML, counting from the first paint keeps the drift going from
  // where it was instead of restarting it.
  useLayoutEffect(() => {
    const painted = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
    const drift = driftRef.current.getAnimations?.()[0];
    if (drift && painted && drift.startTime > painted) drift.startTime = painted;
  }, []);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const getScale = () => (media.matches ? LOGO_SCALE.desktop : LOGO_SCALE.mobile);
    const logo = startLogo(canvasRef.current, { scale: getScale(), onReady: () => setLive(true) });

    // The logo floats above the headline and buttons, so it ignores the pointer itself.
    // The mouse position is read from the whole hero instead: -1 to 1 on each axis.
    const hero = canvasRef.current.closest("section");
    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      logo.update({
        pointer: {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: 1 - ((e.clientY - r.top) / r.height) * 2,
        },
      });
    };
    const onScreenChange = () => logo.update({ scale: getScale() });
    hero.addEventListener("pointermove", onMove, { passive: true });
    media.addEventListener("change", onScreenChange);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      media.removeEventListener("change", onScreenChange);
      logo.stop();
      setLive(false);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-50 lg:inset-auto lg:z-20 lg:right-[calc(50%-min(55.6vw,69rem))] lg:top-[54%] lg:aspect-square lg:w-[min(60vw,112vh,66rem)] lg:-translate-y-1/2 lg:opacity-100"
    >
      <div ref={driftRef} className="hero-logo-drift absolute inset-0">
        <picture>
          <source media={DESKTOP} srcSet="/hero-logo-desktop.webp" />
          <img
            src="/hero-logo.webp"
            alt=""
            width="900"
            height="900"
            decoding="sync"
            className={`absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 ${live ? "invisible" : ""}`}
          />
        </picture>
        <div ref={canvasRef} className={`absolute -inset-x-[15%] inset-y-0 overflow-hidden lg:-inset-[10%] ${live ? "" : "opacity-0"}`} />
      </div>
    </div>
  );
}

// Plain CSS animation (.shooting-star), so the stars cost the page no script time
const ShootingStar = ({ delay, top, left, duration }) => (
  <div className="absolute pointer-events-none z-0" style={{ top: `${top}%`, left: `${left}%`, transform: "rotate(215deg)" }}>
    <div
      className="shooting-star h-[1.5px] w-[150px] bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_10px_1px_rgba(255,255,255,0.4)] sm:w-[200px]"
      style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
    />
  </div>
);

export function BackgroundPaths({ title, subtitle }) {
  return (
    <section ref={pauseOffscreen} id="home" className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#02010C] pt-32 pb-12 font-body text-white selection:bg-[#4100F5] selection:text-white sm:pt-40 sm:pb-16 lg:pt-24 lg:pb-8">
      {/* Lavender-to-purple light from the top right. A plain gradient: no blur filters to slow phones down */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_4%,rgba(196,181,253,0.65)_0,rgba(180,160,253,0.6)_4rem,rgba(136,95,255,0.5)_9rem,rgba(65,0,245,0.32)_20rem,transparent_36rem)] lg:bg-[radial-gradient(circle_at_84%_11%,rgba(204,189,255,0.9)_0,rgba(196,178,255,0.86)_4vw,rgba(160,130,250,0.7)_10vw,rgba(80,10,225,0.62)_18vw,rgba(50,0,170,0.38)_28vw,transparent_44vw)]"
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <ShootingStar delay={0.5} top={10} left={80} duration={2.5} />
        <ShootingStar delay={2.1} top={-5} left={50} duration={3} />
        <ShootingStar delay={4.5} top={20} left={95} duration={2.2} />
        <ShootingStar delay={6.2} top={40} left={110} duration={3.5} />
        <ShootingStar delay={8.0} top={-10} left={70} duration={2.8} />
      </div>

      <HeroLogo />

      <div className="site-container relative z-10 mx-auto px-[var(--page-gutter)]">
        {/* No entrance animation: this is already on screen as static HTML before React loads,
            so re-animating it would make the headline jump */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="mb-6 font-heading font-extrabold lg:mb-7">{title}</h1>

          <p className="mb-10 max-w-2xl font-body text-base font-normal leading-snug text-slate-200/90 sm:mb-12 sm:text-lg sm:leading-relaxed lg:mb-8 lg:max-w-[32rem] lg:text-[1.0625rem] lg:font-light xl:max-w-[46rem] lg:leading-snug lg:text-white">
            {subtitle}
          </p>

          <div className="flex w-full flex-col items-center gap-3.5 px-4 sm:w-auto sm:flex-row sm:gap-5 sm:px-0">
            <a
              href="#portfolio"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/70 bg-gradient-to-r from-[#4100F5] to-[#885FFF] px-8 py-3 font-heading text-base font-semibold text-white shadow-[0_0_25px_rgba(65,0,245,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-95 sm:w-auto sm:min-w-[15rem] sm:text-lg lg:min-w-[17rem] lg:text-xl"
            >
              See Our Work
            </a>
            <a
              href="#contact"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/80 bg-[#02010C]/40 px-8 py-3 font-heading text-base font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-[#4100F5] active:scale-95 sm:w-auto sm:min-w-[15rem] sm:text-lg lg:min-w-[17rem] lg:text-xl"
            >
              Start a Project
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
