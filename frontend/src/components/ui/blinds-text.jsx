import { useEffect, useRef } from "react";
import { animate } from "framer-motion";

const SLATS = 16;
const STAGGER = 0.5; // share of the animation spent moving from the first slat to the last
const DURATION = 1.4;

const clamp = (value) => Math.min(Math.max(value, 0), 1);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/* Clip shape for a given progress: one polygon running along the top edge and dropping down once
   per slat. Each slat slides shut in the first half of its turn and open again in the second. */
function blindsClip(progress, reverse) {
  const points = [];
  for (let i = 0; i < SLATS; i++) {
    const order = reverse ? SLATS - 1 - i : i;
    const turn = clamp((progress - (order / (SLATS - 1)) * STAGGER) / (1 - STAGGER));
    let from = turn < 0.5 ? ease(turn * 2) : 0;
    let to = turn < 0.5 ? 1 : ease(turn * 2 - 1);
    if (reverse) [from, to] = [1 - to, 1 - from];
    const left = ((i + from) / SLATS) * 100;
    // A fully open slat overlaps the next one slightly, so no hairline shows between them
    const right = ((i + to) / SLATS) * 100 + (from === 0 && to === 1 ? 0.1 : 0);
    points.push(`${left}% -20%`, `${left}% 120%`, `${right}% 120%`, `${right}% -20%`);
  }
  return `polygon(${points.join(",")})`;
}

/* Static text that plays a window-blind sweep when the mouse enters it, starting from the side
   the mouse came in on. */
export function BlindsText({ children, className = "" }) {
  const textRef = useRef(null);
  const animation = useRef(null);

  useEffect(() => () => animation.current?.stop(), []);

  const play = (e) => {
    if (e.pointerType !== "mouse" || animation.current) return; // let a running sweep finish
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const reverse = e.clientX > left + width / 2;
    const text = textRef.current;
    animation.current = animate(0, 1, {
      duration: DURATION,
      ease: "linear",
      onUpdate: (value) => {
        text.style.clipPath = blindsClip(value, reverse);
      },
      onComplete: () => {
        text.style.clipPath = "";
        animation.current = null;
      },
    });
  };

  // The outer element stays whole, so the closing slats never affect where the mouse is detected
  return (
    <span onPointerEnter={play} className={`inline-block ${className}`}>
      <span ref={textRef} className="inline-block">
        {children}
      </span>
    </span>
  );
}
