import { startTransition, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { BelowFold } from "@/components/common/FirstLoad";
import { useIsHydrating } from "@/components/utils/hydration";
import { Services } from "@/components/sections/Services";
import { Portfolio } from "@/components/sections/Portfolio";
import { Team } from "@/components/sections/Team";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";

const SECTIONS = [Services, Portfolio, Team, Testimonials, FAQ, Contact];

// Everything on the home page below the first two sections. HomePage loads it as a separate
// chunk (it brings in the GSAP scroll library), so the hero never waits for it.
// The sections are added one by one, from the top, whenever the browser has a free moment: building
// them all at once froze slow phones for seconds. A link to a section (#contact) adds them all.
// When Home is the landing page, all of them are already in the HTML: each sits in its own Suspense, so
// React brings them to life one at a time instead.
export default function HomeSections() {
  const { hash } = useLocation();
  const [count, setCount] = useState(useIsHydrating() ? SECTIONS.length : 1);
  if (hash && count < SECTIONS.length) setCount(SECTIONS.length);

  useEffect(() => {
    if (count >= SECTIONS.length) return;
    const next = () => startTransition(() => setCount((n) => Math.min(n + 1, SECTIONS.length)));
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(next, { timeout: 400 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(next, 60);
    return () => window.clearTimeout(id);
  }, [count]);

  return SECTIONS.slice(0, count).map((Section, i) => (
    <Suspense key={i} fallback={null}>
      <BelowFold><Section /></BelowFold>
    </Suspense>
  ));
}
