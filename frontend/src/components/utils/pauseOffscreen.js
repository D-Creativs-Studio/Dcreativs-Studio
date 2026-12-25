/* Use as a ref on an element with endless CSS animations: <div ref={pauseOffscreen}>.
   They stop while it is off screen (see [data-offscreen] in index.css), because every running
   animation adds work to each scroll step, even when nobody can see it. */
export function pauseOffscreen(element) {
  if (!element) return undefined;
  const observer = new IntersectionObserver(
    ([entry]) => element.toggleAttribute("data-offscreen", !entry.isIntersecting),
    { rootMargin: "100px" }
  );
  observer.observe(element);
  return () => observer.disconnect();
}
