import { useSyncExternalStore } from "react";

// Every public page is built to HTML ahead of time (scripts/build-seo.mjs). In the browser React first
// "hydrates" that HTML: its first render must match it exactly, so anything that depends on the visitor's
// screen or saved choices waits for the render straight after. These hooks handle that.
const never = () => () => {};

/** True while building the HTML and during the first matching render; false from then on. */
export const useIsHydrating = () => useSyncExternalStore(never, () => false, () => true);

/** Live media query. Reads false while hydrating. */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}
