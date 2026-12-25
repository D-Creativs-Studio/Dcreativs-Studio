// Keeps project work from being saved: no right-click or long-press menu, no dragging out, no "save page".
// The matching rules in vercel.json stop a file's address being opened by itself.
// A determined person can still take a screenshot; no website can prevent that.
const PROJECT_FILE = /^\/(projects|project-media|models)\//;

const isProjectMedia = (element) => {
  if (!(element instanceof Element)) return false;
  if (element.closest(".protected-media")) return true;
  if (!element.matches("img, video")) return false;
  const src = element.currentSrc || element.src;
  return Boolean(src) && PROJECT_FILE.test(new URL(src, window.location.href).pathname);
};

export function protectMedia() {
  // Overlays often sit above a picture, so look at everything under the pointer
  const onMenu = (event) => {
    if ([event.target, ...document.elementsFromPoint(event.clientX, event.clientY)].some(isProjectMedia)) event.preventDefault();
  };
  const onDrag = (event) => {
    if (isProjectMedia(event.target) || event.target.querySelector?.("img, video")) event.preventDefault();
  };
  const onKey = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") event.preventDefault();
  };
  document.addEventListener("contextmenu", onMenu);
  document.addEventListener("dragstart", onDrag);
  document.addEventListener("keydown", onKey);
  return () => {
    document.removeEventListener("contextmenu", onMenu);
    document.removeEventListener("dragstart", onDrag);
    document.removeEventListener("keydown", onKey);
  };
}
