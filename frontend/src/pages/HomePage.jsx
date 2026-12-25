import { lazy, Suspense, useLayoutEffect, useRef } from "react";
import { BelowFold } from "@/components/common/FirstLoad";
import { SEO } from "@/components/common/SEO";
import { HomeHero } from "@/components/sections/HomeHero";
import { About } from "@/components/sections/About";

const HomeSections = lazy(() => import("@/components/sections/HomeSections"));

/* The hero stays pinned while the About section slides up over it like a curtain.
   When the hero is taller than the screen (short phones, landscape) it scrolls to its end first. */
function HeroCurtain() {
  const heroRef = useRef(null);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const measure = () => hero.style.setProperty("--hero-height", `${hero.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* The extra screen of height keeps the hero pinned exactly until it is covered. After that it
          scrolls away, which also lets the 3D logo stop rendering. */}
      <div className="relative z-0">
        <div ref={heroRef} className="sticky top-[min(0px,calc(100svh-var(--hero-height,100svh)))]">
          <HomeHero />
        </div>
        <div aria-hidden="true" className="h-[100svh]" />
      </div>
      <div className="relative z-10 -mt-[100svh] flex min-h-screen flex-col justify-center overflow-hidden rounded-t-[2rem] bg-[#F8F8F6] shadow-[0_-30px_80px_rgba(2,1,12,0.55)] sm:rounded-t-[3rem]">
        <BelowFold><About /></BelowFold>
      </div>
    </>
  );
}

export function HomePage() {
  return (
    <>
      <SEO
        title="Digital Experience & Brand Innovation"
        description="D'Creativs Studio crafts bespoke digital experiences, high-performance web platforms, 3D motion graphics, and scalable brand identity systems that captivate and convert."
      />
      <HeroCurtain />
      <Suspense fallback={<div className="min-h-screen bg-[#030412]" />}>
        <HomeSections />
      </Suspense>
    </>
  );
}
