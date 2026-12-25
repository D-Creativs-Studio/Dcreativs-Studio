import { useState } from "react";
import { PresenceContext } from "framer-motion";
import { useIsHydrating } from "@/components/utils/hydration";

// Tells framer-motion to skip entrance animations, so ready-made HTML is visible at once and stays put
const SKIP_ENTRANCES = { id: "first-load", initial: false, isPresent: true, register: () => () => {}, onExitComplete: null };

/* The page a visitor lands on arrives as finished HTML, so it must not fade in from nothing.
   Pages opened after that animate as designed. */
export function FirstLoad({ pathname, children }) {
  const hydrating = useIsHydrating();
  const [landingPath] = useState(hydrating ? pathname : null);
  return <PresenceContext.Provider value={pathname === landingPath ? SKIP_ENTRANCES : null}>{children}</PresenceContext.Provider>;
}

/* Content further down the landing page keeps its scroll-in animations. Until this part is running,
   index.css ([data-waiting]) shows it plainly, so it is never blank. */
const markReady = (element) => { element?.removeAttribute("data-waiting"); };
export function BelowFold({ children }) {
  return (
    <PresenceContext.Provider value={null}>
      <div data-waiting="" ref={markReady} className="contents">{children}</div>
    </PresenceContext.Provider>
  );
}
