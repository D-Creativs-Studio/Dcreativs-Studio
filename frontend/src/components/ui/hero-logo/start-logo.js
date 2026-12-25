const MODEL_URL = "/models/logo.glb";

const whenIdle = () =>
  new Promise((resolve) => {
    if (window.requestIdleCallback) window.requestIdleCallback(resolve, { timeout: 2000 });
    else window.setTimeout(resolve, 300);
  });

/* Puts the live 3D logo inside `container` and starts it straight away, in a worker where the
   browser allows it. Without WebGL or a connection the still image simply stays. */
export function startLogo(container, { scale, onReady }) {
  const state = { scale, running: true, pointer: { x: 0, y: 0 } };
  let stopped = false;
  let target; // whatever is drawing the logo: { update, dispose }
  let canvas;

  const measure = () => ({ width: container.clientWidth || 1, height: container.clientHeight || 1 });

  const addCanvas = () => {
    canvas?.remove();
    canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    container.append(canvas);
    return canvas;
  };

  const options = (model, surface) => ({
    canvas: surface, model, ...measure(), pixelRatio: window.devicePixelRatio || 1, scale: state.scale,
  });

  const connect = (next) => {
    target = next;
    target.update({ running: state.running, pointer: state.pointer });
  };

  const startOnPage = async (model) => {
    await whenIdle();
    const { createLogoScene } = await import("./logo-scene");
    if (stopped) return;
    const logo = createLogoScene({ ...options(model, addCanvas()), onReady });
    connect(logo);
    await logo.loaded;
  };

  const startInWorker = (model) => {
    const worker = new Worker(new URL("./logo-worker.js", import.meta.url), { type: "module" });
    const fallBack = () => {
      worker.terminate();
      target = undefined;
      if (!stopped) startOnPage(model).catch(() => {});
    };
    worker.onerror = fallBack;
    worker.onmessage = ({ data }) => {
      if (stopped) return;
      if (data === "ready") onReady();
      if (data === "failed") fallBack();
    };
    const surface = addCanvas().transferControlToOffscreen();
    worker.postMessage({ start: options(model, surface) }, [surface]);
    connect({ update: (changes) => worker.postMessage(changes), dispose: () => worker.terminate() });
  };

  const start = async () => {
    const response = await fetch(MODEL_URL);
    if (!response.ok) return;
    const model = await response.arrayBuffer();
    if (stopped) return;
    if (window.Worker && HTMLCanvasElement.prototype.transferControlToOffscreen) startInWorker(model);
    else await startOnPage(model);
  };
  start().catch(() => {});

  const update = (changes) => {
    Object.assign(state, changes);
    target?.update(changes);
  };

  const resizeObserver = new ResizeObserver(() => target?.update({ size: measure() }));
  resizeObserver.observe(container);
  // Nothing is drawn while the hero is off screen
  const viewObserver = new IntersectionObserver(([entry]) => update({ running: entry.isIntersecting }));
  viewObserver.observe(container);

  return {
    update,
    stop() {
      stopped = true;
      resizeObserver.disconnect();
      viewObserver.disconnect();
      target?.dispose();
      canvas?.remove();
    },
  };
}
