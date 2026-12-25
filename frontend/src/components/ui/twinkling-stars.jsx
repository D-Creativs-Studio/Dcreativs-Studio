import { pauseOffscreen } from "@/components/utils/pauseOffscreen";

const GROUPS = 4;

/* Small twinkling stars behind a section. The stars twinkle in a few groups rather than one by one:
   each animation is its own graphics layer, and dozens of them slow scrolling down on phones. */
export function TwinklingStars({ count, top = 17.3, left = 23.4 }) {
  const stars = Array.from({ length: count }, (_, i) => i);
  return (
    <div ref={pauseOffscreen} aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {Array.from({ length: GROUPS }, (_, group) => (
        <div
          key={group}
          className="absolute inset-0 animate-pulse"
          style={{ animationDuration: `${group + 3}s`, animationDelay: `${group * 0.4}s` }}
        >
          {stars.filter((i) => i % GROUPS === group).map((i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                top: `${(i * top) % 100}%`,
                left: `${(i * left) % 100}%`,
                width: `${(i % 3) + 1}px`,
                height: `${(i % 3) + 1}px`,
                opacity: ((i % 5) + 3) / 10,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
