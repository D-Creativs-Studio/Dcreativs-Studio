import { Suspense, useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Float, Center } from "@react-three/drei";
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

function Model({ scale, pointer, onReady }) {
  const { scene } = useGLTF("/models/logo.glb");
  const modelRef = useRef();
  const frames = useRef(0);

  useFrame((_, delta) => {
    // By the third frame the logo has really been drawn, so the still image can fade out
    frames.current += 1;
    if (frames.current === 3) onReady?.();

    const model = modelRef.current;
    if (!model) return;

    // Continuous auto-rotation, with a gentle tilt towards the mouse
    model.rotation.y += delta * 0.5;
    model.rotation.x = THREE.MathUtils.lerp(model.rotation.x, pointer.current.y * 0.45, 0.06);
    model.rotation.z = THREE.MathUtils.lerp(model.rotation.z, -pointer.current.x * 0.35, 0.06);
  });

  return (
    <Center>
      <primitive ref={modelRef} object={scene} scale={scale} />
    </Center>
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
          <Float speed={2.5} rotationIntensity={1.5} floatIntensity={2}>
            <Model scale={scale} pointer={pointer} onReady={onReady} />
          </Float>
        </Suspense>
      </Canvas>
    </div>
  );
}
