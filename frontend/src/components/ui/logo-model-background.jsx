import { Suspense, useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Center } from "@react-three/drei";
import * as THREE from "three";

/* The canvas floats above the headline and buttons, so it ignores the pointer itself.
   The mouse position is read from the whole hero instead: -1 to 1 on each axis. */
function useHeroPointer(areaRef) {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const hero = areaRef.current?.closest("section");
    if (!hero) return;
    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      pointer.current = {
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: 1 - ((e.clientY - r.top) / r.height) * 2,
      };
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    return () => hero.removeEventListener("pointermove", onMove);
  }, [areaRef]);

  return pointer;
}

// The logo always starts in this exact pose, because the still image it replaces shows the same one.
// If the pose, camera, lights or scale change, capture public/hero-logo*.webp again.
const START_ANGLE = Math.PI - 0.45; // facing front, about to turn through face-on
const EASE_IN = 1.2; // seconds to get up to speed, so it starts moving from rest

function Model({ scale, pointer, onReady }) {
  const { scene } = useGLTF("/models/logo.glb");
  const floatRef = useRef();
  const spinRef = useRef();
  const frames = useRef(0);
  const elapsed = useRef(0);
  const time = useRef(0);

  useFrame((_, rawDelta) => {
    const float = floatRef.current;
    const spin = spinRef.current;
    if (!float || !spin) return;

    // By the third frame the logo has really been drawn, so it can take over from the still image.
    // Until then it holds the starting pose.
    frames.current += 1;
    if (frames.current === 3) onReady?.();
    if (frames.current > 3) {
      const delta = Math.min(rawDelta, 0.05); // no jump after a slow frame or a pause
      elapsed.current += delta;
      time.current += delta * Math.min(elapsed.current / EASE_IN, 1);
    }

    // Slow floating
    const phase = time.current * 0.625;
    float.rotation.set(Math.cos(phase) * 0.1875, Math.sin(phase) * 0.1875, Math.sin(phase) * 0.075);
    float.position.y = Math.sin(phase) * 0.2;

    // Continuous auto-rotation, with a gentle tilt towards the mouse
    spin.rotation.y = START_ANGLE + time.current * 0.5;
    spin.rotation.x = THREE.MathUtils.lerp(spin.rotation.x, pointer.current.y * 0.45, 0.06);
    spin.rotation.z = THREE.MathUtils.lerp(spin.rotation.z, -pointer.current.x * 0.35, 0.06);
  });

  return (
    <group ref={floatRef}>
      <group ref={spinRef}>
        <Center cacheKey={scale}>
          <primitive object={scene} scale={scale} />
        </Center>
      </group>
    </group>
  );
}

export function LogoModelBackground({ className = "opacity-75", scale = 4.2, onReady }) {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef);
  const pointer = useHeroPointer(containerRef);
  return (
    <div ref={containerRef} className={`absolute inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      <Canvas
        // The canvas is never the pointer's target, so React Three Fiber's own events are not needed
        style={{ pointerEvents: "none" }}
        frameloop={isInView ? "always" : "never"}
        // A long lens, so the near end of the logo does not balloon when it is turned edge-on
        camera={{ position: [0, 0, 12], fov: 23.4 }}
        // Cap resolution at 1.5x: phones render at 2-3x by default, which is very expensive
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: typeof window !== "undefined" ? window.devicePixelRatio < 2 : true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 5]} intensity={3} color="#885FFF" />
        <directionalLight position={[-5, -5, -2]} intensity={2.2} color="#4100F5" />
        <pointLight position={[0, 2, 4]} intensity={2.5} color="#ffffff" />
        <Suspense fallback={null}>
          <Model scale={scale} pointer={pointer} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
