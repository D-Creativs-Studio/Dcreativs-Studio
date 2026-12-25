import { createLogoScene } from "./logo-scene";

/* Runs the hero logo off the page's main thread, so 3D start-up and drawing never hold up
   scrolling or taps. Messages: { start } once, then changes for logo.update(). */
let logo;
const fail = () => self.postMessage("failed");

self.onmessage = ({ data }) => {
  if (!data.start) {
    logo?.update(data);
    return;
  }
  try {
    logo = createLogoScene({ ...data.start, onReady: () => self.postMessage("ready") });
    logo.loaded.catch(fail);
  } catch {
    fail(); // no WebGL inside workers here (Safari 16): the page draws the logo itself
  }
};
