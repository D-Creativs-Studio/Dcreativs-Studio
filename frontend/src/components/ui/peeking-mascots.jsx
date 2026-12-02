import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import "./peeking-mascots.css";

/* ─────────────────────────────────────────────────────────────────
   The D'Creativs crew (the friendly mascots from the About section).

   <MascotArt>      the artwork itself: leans towards the cursor, rises a
                    little and says hello when hovered (or tapped on touch).
                    Its parent decides where it sits.
   <PeekingMascots> wraps a card; the crew hides behind the card's top
                    edge and peeks over it. The wrapped card must have an
                    opaque background so the hidden part stays hidden.
   ───────────────────────────────────────────────────────────────── */

const SRC = "/friendly-mascots.webp";
const SPRING = { stiffness: 140, damping: 18, mass: 0.6 };

export function MascotArt({ bubble = "Hi there!", mirrored = false, bubbleSide = "left", imgClassName = "", className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: "120px 0px" });
  const [active, setActive] = useState(false);
  const tapTimer = useRef(null);
  const bubbleRef = useRef(null);

  // Keep the speech bubble fully on screen: measure it once shown and nudge it inward
  useLayoutEffect(() => {
    const bubble = bubbleRef.current;
    if (!active || !bubble) return;
    bubble.style.translate = "0px 0px";
    // Layout position (ignores the bubble's own entrance scale animation)
    const host = bubble.offsetParent?.getBoundingClientRect();
    if (!host) return;
    const left = host.left + bubble.offsetLeft;
    const top = host.top + bubble.offsetTop;
    const box = { left, right: left + bubble.offsetWidth, top };
    const margin = 12;
    const viewport = document.documentElement.clientWidth;
    let dx = 0;
    if (box.right > viewport - margin) dx = viewport - margin - box.right;
    if (box.left + dx < margin) dx = margin - box.left;
    let dy = 0;
    if (box.top < 76) dy = 76 - box.top; // stay clear of the fixed navigation bar
    bubble.style.translate = `${Math.round(dx)}px ${Math.round(dy)}px`;
  }, [active]);

  // Lean towards the cursor: a small rotation around the bottom edge plus a nudge
  const lean = useMotionValue(0);
  const shift = useMotionValue(0);
  const rotate = useSpring(lean, SPRING);
  const x = useSpring(shift, SPRING);

  useEffect(() => {
    if (reduce || !inView) return;
    // Only devices with a real pointer follow the cursor
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = ref.current?.getBoundingClientRect();
        if (!box) return;
        const dx = (event.clientX - (box.left + box.width / 2)) / window.innerWidth; // about -1..1
        const dy = (event.clientY - (box.top + box.height / 2)) / window.innerHeight;
        const clamp = (v) => Math.max(-1, Math.min(1, v));
        lean.set(clamp(dx * 1.6) * 6 + clamp(dy) * 1.5);
        shift.set(clamp(dx * 1.6) * 8);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduce, inView, lean, shift]);

  useEffect(() => () => clearTimeout(tapTimer.current), []);

  // Touch screens: a tap plays the same greeting for a moment
  const onTap = () => {
    setActive(true);
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setActive(false), 2600);
  };

  return (
    <motion.div
      ref={ref}
      className={`mascot-art ${className}`}
      style={reduce ? undefined : { rotate, x }}
      onHoverStart={() => setActive(true)}
      onHoverEnd={() => setActive(false)}
      onTap={onTap}
    >
      <motion.img
        src={SRC}
        alt=""
        width="1122"
        height="1402"
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`mascot-art-image ${mirrored ? "is-mirrored" : ""} ${imgClassName}`}
        animate={reduce ? undefined : active ? { y: "-7%", scale: 1.04 } : { y: "0%", scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      />
      <AnimatePresence>
        {active && bubble && (
          <motion.span
            ref={bubbleRef}
            aria-hidden="true"
            className={`mascot-bubble mascot-bubble-${bubbleSide}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 4 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
          >
            {bubble}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function PeekingMascots({ children, bubble, className = "", align = "right" }) {
  const reduce = useReducedMotion();
  const hostRef = useRef(null);
  const inView = useInView(hostRef, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <div ref={hostRef} className={`peek-host peek-${align} ${className}`}>
      {/* Decorative: the crew rises from behind the card the first time it scrolls into view */}
      <motion.div
        aria-hidden="true"
        className="peek-crew"
        initial={reduce ? false : { y: "45%" }}
        animate={inView ? { y: "0%" } : undefined}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      >
        <MascotArt bubble={bubble} mirrored={align === "left"} bubbleSide={align === "left" ? "right" : "left"} />
      </motion.div>
      <div className="peek-card">{children}</div>
    </div>
  );
}

export default PeekingMascots;
