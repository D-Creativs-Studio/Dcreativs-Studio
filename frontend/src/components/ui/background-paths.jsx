import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";

// The 3D logo (and the three.js library behind it, about 270 KB) never blocks first paint and
// other pages never download it. A still of the logo shows straight away in the same spot.
const LogoModelBackground = lazy(() =>
  import("@/components/ui/logo-model-background").then((m) => ({ default: m.LogoModelBackground }))
);

const INTERACTIONS = ["pointerdown", "touchstart", "scroll", "keydown"];

// When to swap the still for the live 3D logo: once the page is idle on desktop, and on the
// visitor's first touch or scroll on phones and tablets, where 3D start-up freezes the page.
function useLoad3D() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let idleId;
    let timer;
    const start = () => {
      stopListening();
      if (window.requestIdleCallback) idleId = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
      else timer = window.setTimeout(() => setReady(true), 300);
    };
    const events = window.matchMedia("(min-width: 1024px)").matches ? ["load"] : INTERACTIONS;
    const stopListening = () => events.forEach((type) => window.removeEventListener(type, start));
    if (events[0] === "load" && document.readyState === "complete") start();
    else events.forEach((type) => window.addEventListener(type, start, { passive: true }));
    return () => {
      stopListening();
      window.clearTimeout(timer);
      if (idleId) window.cancelIdleCallback(idleId);
    };
  }, []);
  return ready;
}

// The live logo starts in the same pose as the still, so the swap is instant and invisible (a cross-fade
// would make the logo dim halfway). The camera frames the logo by height, so each still lines up with the live logo that replaces it.
// Phones: large and centred behind the text. Desktop: whole logo on the right, in front of the headline.
// Its canvas is 20% larger than the still (and the scale smaller to match), leaving room to turn at any angle.
const LOGO_SCALE = { mobile: 4.2, desktop: 2.75 };

function HeroLogo() {
  const load3D = useLoad3D();
  const [live, setLive] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-50 lg:inset-auto lg:z-20 lg:right-[calc(50%-min(55.6vw,69rem))] lg:top-[54%] lg:aspect-square lg:w-[min(60vw,112vh,66rem)] lg:-translate-y-1/2 lg:opacity-100"
    >
      <picture>
        <source media="(min-width: 1024px)" srcSet="/hero-logo-desktop.webp" />
        <img
          src="/hero-logo.webp"
          alt=""
          width="900"
          height="900"
          decoding="sync"
          className={`absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 ${live ? "invisible" : ""}`}
        />
      </picture>
      {load3D && (
        <Suspense fallback={null}>
          <div className="absolute inset-0 lg:-inset-[10%]">
            <LogoModelBackground
              scale={isDesktop ? LOGO_SCALE.desktop : LOGO_SCALE.mobile}
              className={live ? "" : "opacity-0"}
              onReady={() => setLive(true)}
            />
          </div>
        </Suspense>
      )}
    </div>
  );
}

const ShootingStar = ({ delay, top, left, duration }) => (
  <div className="absolute pointer-events-none z-0 will-change-transform" style={{ top: `${top}%`, left: `${left}%`, transform: 'rotate(215deg) translateZ(0)' }}>
    <motion.div
      initial={{ x: 0, opacity: 0, scaleX: 0 }}
      animate={{ 
        x: [0, 1200],
        opacity: [0, 1, 0],
        scaleX: [0, 1, 0] 
      }}
      transition={{
        duration: duration,
        delay: delay,
        repeat: Infinity,
        ease: "easeOut"
      }}
      className="w-[150px] sm:w-[200px] h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent"
      style={{
        boxShadow: "0 0 10px 1px rgba(255,255,255,0.4)",
        willChange: "transform, opacity",
      }}
    />
  </div>
);

export function BackgroundPaths({ title, subtitle }) {
  return (
    <section id="home" className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#02010C] pt-32 pb-12 font-body text-white selection:bg-[#4100F5] selection:text-white sm:pt-40 sm:pb-16 lg:pt-24 lg:pb-8">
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
