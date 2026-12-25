import { useCallback, useEffect, useRef, useState } from "react";
import { useIsHydrating, useMediaQuery } from "@/components/utils/hydration";
import { Monitor, Pause, Play, RotateCcw, Smartphone } from "lucide-react";

/* ─────────────────────────────────────────────────────────────────
   SiteWalkthrough
   A self-playing tour of a client website, built from page captures, so visitors can see
   every page without the site's address ever being shown or linked. It scrolls each page
   on its own and moves to the next; visitors can pause, scroll themselves, switch pages,
   or flip between the desktop and phone versions.
   ───────────────────────────────────────────────────────────────── */

const SPEED = { desktop: 110, mobile: 95 }; // on-screen pixels per second
const PAUSE_AT_END = 1600; // ms to rest at the bottom of a page before the next one

const blockMenu = (event) => event.preventDefault();

export function SiteWalkthrough({ title, pages }) {
  const hydrating = useIsHydrating();
  const onPhone = useMediaQuery("(max-width: 767px)");
  const [chosenDevice, setDevice] = useState(null);
  const device = chosenDevice || (onPhone ? "mobile" : "desktop");
  const [pageIndex, setPageIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);
  const [visit, setVisit] = useState(0); // bumps on every page change, so a one-page site loops too
  const userStopped = useRef(false);
  const frameRef = useRef(null);
  const scrollerRef = useRef(null);
  const restUntil = useRef(0);

  const page = pages[pageIndex];

  // Start playing once the viewer is on screen (unless the visitor prefers less motion)
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && !reduce && !userStopped.current) {
          restUntil.current = Math.max(restUntil.current, performance.now() + 1200);
          setPlaying(true);
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // New page or device: back to the top of it
  useEffect(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    restUntil.current = performance.now() + 700;
  }, [pageIndex, device, visit]);

  // Auto-scroll loop
  useEffect(() => {
    if (!playing || !inView) return undefined;
    let raf;
    let last = performance.now();
    let carry = 0;
    const step = (now) => {
      const el = scrollerRef.current;
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      if (el && now > restUntil.current) {
        const max = el.scrollHeight - el.clientHeight;
        if (max > 0 && el.scrollTop < max - 1) {
          carry += SPEED[device] * dt;
          const whole = Math.floor(carry);
          if (whole >= 1) {
            el.scrollTop += whole;
            carry -= whole;
          }
        } else if (restUntil.current < now - PAUSE_AT_END) {
          // reached the bottom: rest, then move on to the next page
          restUntil.current = now + PAUSE_AT_END;
        } else {
          setPageIndex((i) => (i + 1) % pages.length);
          setVisit((v) => v + 1);
          restUntil.current = now + 10_000; // held until the page-change effect resets it
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, device, pages.length]);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? el.scrollTop / max : 0);
  }, []);

  // Any hands-on scrolling pauses the tour
  const takeOver = () => {
    if (playing) {
      userStopped.current = true;
      setPlaying(false);
    }
  };

  const togglePlay = () => {
    userStopped.current = playing;
    setPlaying(!playing);
  };

  const goTo = (i) => {
    setPageIndex(i);
    setVisit((v) => v + 1);
  };

  // The page capture inside its phone or browser frame
  const renderScreen = (view) => {
    const isMobile = view === "mobile";
    return (
      <div className={isMobile ? "flex justify-center bg-gradient-to-b from-[#14112b] to-[#0b0b14] px-4 py-6 sm:py-10" : ""}>
        <div
          className={
            isMobile
              ? "relative w-full max-w-[320px] aspect-[390/844] overflow-hidden rounded-[2.2rem] border-[6px] border-[#26232f] bg-black shadow-2xl"
              : "relative w-full h-[min(62vh,560px)] sm:h-[min(74vh,820px)] overflow-hidden bg-white"
          }
        >
          <div
            ref={scrollerRef}
            onScroll={onScroll}
            onWheel={takeOver}
            onTouchStart={takeOver}
            onPointerDown={takeOver}
            onContextMenu={blockMenu}
            tabIndex={0}
            aria-label={`${page.name} page of ${title}. Scroll to explore.`}
            className="protected-media absolute inset-0 overflow-y-auto [scrollbar-width:thin]"
          >
            {page[view].map((shot, i) => (
              <img
                key={shot.src}
                src={shot.src}
                width={shot.w}
                height={shot.h}
                alt={i === 0 ? `${title} ${page.name} page, ${isMobile ? "phone" : "desktop"} view` : ""}
                loading={i < 2 && !hydrating ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="block w-full h-auto"
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section ref={frameRef} aria-label={`${title} website walkthrough`} className="mb-14 sm:mb-20">
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-black/10 bg-[#0b0b14] shadow-[0_30px_60px_-30px_rgba(3,4,18,0.45)]">
        {/* Browser bar: shows the page name, never an address */}
        <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-3">
          <span aria-hidden="true" className="hidden sm:flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </span>
          <p className="min-w-0 flex-1 truncate rounded-full bg-white/[0.07] px-4 py-1.5 text-center font-body text-xs sm:text-sm text-white/75">
            {title} <span className="text-white/40">·</span> {page.name}
          </p>
          <div className="flex shrink-0 items-center gap-1" role="group" aria-label="View as">
            {[
              ["desktop", Monitor, "Desktop view"],
              ["mobile", Smartphone, "Phone view"],
            ].map(([key, Icon, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDevice(key)}
                aria-pressed={device === key}
                aria-label={label}
                className={`flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors ${
                  device === key ? "bg-[#4100F5] text-white" : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>

        {/* Page tabs */}
        {pages.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-2 sm:px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={`${title} pages`}>
            {pages.map((p, i) => (
              <button
                key={p.name}
                type="button"
                role="tab"
                aria-selected={i === pageIndex}
                onClick={() => goTo(i)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-body text-xs sm:text-sm font-medium transition-colors ${
                  i === pageIndex ? "bg-white text-[#030412]" : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}

        {/* Screen */}
        {hydrating ? (
          <>
            {/* Ready-made HTML doesn't know the screen size, so it holds both and CSS shows the right one */}
            <div className="md:hidden">{renderScreen("mobile")}</div>
            <div className="hidden md:block">{renderScreen("desktop")}</div>
          </>
        ) : renderScreen(device)}

        {/* Controls */}
        <div className="flex items-center gap-3 border-t border-white/10 px-3 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#4100F5] px-4 py-2 font-body text-xs sm:text-sm font-semibold text-white hover:bg-[#5212FF]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause tour" : "Play tour"}
          </button>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div className="h-full rounded-full bg-[#885FFF]" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span className="shrink-0 font-body text-xs text-white/55">
            {pageIndex + 1} / {pages.length}
          </span>
          <button
            type="button"
            onClick={() => {
              goTo(0);
            }}
            aria-label="Restart the tour"
            className="flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        A guided tour of the live site. It plays on its own; scroll inside it, pick a page, or switch to the phone view to explore.
      </p>
    </section>
  );
}

export default SiteWalkthrough;
