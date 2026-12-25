import {
  ACESFilmicToneMapping, AmbientLight, Box3, DirectionalLight, Group, MathUtils,
  PerspectiveCamera, PointLight, Scene, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// The logo always starts in this exact pose, because the still image it replaces shows the same one.
// If the pose, camera, lights or scale change, capture public/hero-logo*.webp again.
const START_ANGLE = Math.PI - 0.45; // facing front, about to turn through face-on
const EASE_IN = 0.8; // seconds to get up to speed, so it starts moving from rest

// Phones report 2-3x, which is very expensive to draw. Slow devices step down further, to 1x.
const MAX_PIXEL_RATIO = 1.5;
const SLOW_FRAME = 1 / 38;
const SAMPLE_FRAMES = 40;

/* Draws the rotating logo on a canvas. Needs no DOM, so it runs in a worker (logo-worker.js)
   or, in browsers without OffscreenCanvas, on the page itself. */
export function createLogoScene({ canvas, model, width, height, pixelRatio, scale, onReady }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: pixelRatio < 2 });
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  // A long lens, so the near end of the logo does not balloon when it is turned edge-on
  const camera = new PerspectiveCamera(23.4, 1, 0.1, 1000);
  camera.position.z = 12;

  const light = (item, x, y, z) => {
    item.position.set(x, y, z);
    scene.add(item);
  };
  scene.add(new AmbientLight("#ffffff", 1.5));
  light(new DirectionalLight("#885FFF", 3), 5, 8, 5);
  light(new DirectionalLight("#4100F5", 2.2), -5, -5, -2);
  light(new PointLight("#ffffff", 2.5), 0, 2, 4);

  const float = new Group();
  const spin = new Group();
  scene.add(float.add(spin));

  let logo;
  let ratio = Math.min(Math.max(pixelRatio, 1), MAX_PIXEL_RATIO);
  let size = { width, height };
  let pointer = { x: 0, y: 0 };
  let running = false;
  let disposed = false;
  let frameId;
  let last;
  let frames = 0;
  let elapsed = 0;
  let time = 0;
  let sampled = 0;
  let sampleTime = 0;

  const resize = () => {
    renderer.setPixelRatio(ratio);
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
  };

  const applyScale = (value) => {
    logo.scale.setScalar(value);
    logo.position.set(0, 0, 0);
    spin.remove(logo); // measured on its own, without the current rotation
    logo.position.copy(new Box3().setFromObject(logo, true).getCenter(new Vector3())).negate();
    spin.add(logo);
  };

  const checkSpeed = (delta) => {
    if (ratio <= 1 || delta > 0.25) return; // a pause, not a slow frame
    sampled += 1;
    sampleTime += delta;
    if (sampled < SAMPLE_FRAMES) return;
    if (sampleTime / sampled > SLOW_FRAME) {
      ratio = Math.max(1, ratio - 0.25);
      resize();
    }
    sampled = 0;
    sampleTime = 0;
  };

  const draw = (now) => {
    frameId = requestAnimationFrame(draw);
    const rawDelta = last === undefined ? 0 : (now - last) / 1000;
    last = now;
    frames += 1;

    // By the third frame the logo has really been drawn, so it can take over from the still image.
    // Until then it holds the starting pose.
    if (frames > 3) {
      checkSpeed(rawDelta);
      const delta = Math.min(rawDelta, 0.05); // no jump after a slow frame or a pause
      elapsed += delta;
      time += delta * Math.min(elapsed / EASE_IN, 1);
    }

    // Slow rocking. The up-and-down drift is CSS (.hero-logo-drift), shared with the still image.
    const phase = time * 0.625;
    float.rotation.set(Math.cos(phase) * 0.1875, Math.sin(phase) * 0.1875, Math.sin(phase) * 0.075);

    // Continuous auto-rotation, with a gentle tilt towards the mouse
    spin.rotation.y = START_ANGLE + time * 0.5;
    spin.rotation.x = MathUtils.lerp(spin.rotation.x, pointer.y * 0.45, 0.06);
    spin.rotation.z = MathUtils.lerp(spin.rotation.z, -pointer.x * 0.35, 0.06);

    renderer.render(scene, camera);
    if (frames === 3) onReady();
  };

  const updateLoop = () => {
    cancelAnimationFrame(frameId);
    last = undefined;
    if (running && logo && !disposed) frameId = requestAnimationFrame(draw);
  };

  resize();
  const loaded = new GLTFLoader().parseAsync(model, "").then((gltf) => {
    if (disposed) return;
    logo = gltf.scene;
    applyScale(scale);
    updateLoop();
  });

  return {
    loaded,
    update(changes) {
      if (changes.pointer) pointer = changes.pointer;
      if (changes.size) {
        size = changes.size;
        resize();
      }
      if (changes.scale) {
        scale = changes.scale;
        if (logo) applyScale(scale);
      }
      if (changes.running !== undefined && changes.running !== running) {
        running = changes.running;
        updateLoop();
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      logo?.traverse((item) => {
        item.geometry?.dispose();
        item.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
