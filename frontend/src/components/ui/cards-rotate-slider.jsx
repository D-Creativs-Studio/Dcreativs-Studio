"use client";

import { forwardRef, useEffect, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

const REDUCED_PERSPECTIVE = "4800px";

const MOBILE_BREAKPOINT = 640;
const STEADY_GLOW_BREAKPOINT = 768; // Tailwind's md, matching the max-md glow classes on the card
const TABLET_BREAKPOINT = 1025;

const MOBILE_STEP = 1.2;
const TABLET_STEP = 4;
const DESKTOP_STEP = 10;

const MOBILE_ROTATE_IN = -45;
const TABLET_ROTATE_IN = -55;
const DESKTOP_ROTATE_IN = -95;

const MOBILE_ROTATE_OUT = 38;
const TABLET_ROTATE_OUT = 45;
const DESKTOP_ROTATE_OUT = 75;

const ROTATE_X_NEGATIVE = 5;
const ROTATE_X_POSITIVE = -5;

const ROTATION_REDUCTION_FACTOR = 0.15;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const DEFAULT_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&w=1200&q=80",
    text: "Brand & Design",
    subtitle: "We don't just make logos. We build brand systems — identity, guidelines, visuals that hold up.",
    tags: ["Logo Design", "Brand Guidelines", "Visual Identity", "Print & Packaging"],
    slug: "brand-design",
  },
  {
    src: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    text: "Web & App Development",
    subtitle: "From landing pages to full platforms — built fast, built to scale.",
    tags: ["Websites", "Web Apps", "E-commerce", "Dashboards"],
    slug: "web-app-development",
  },
  {
    src: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    text: "Motion & Video",
    subtitle: "Content that moves. Reels, ads, product videos, motion graphics.",
    tags: ["Video Editing", "Motion Graphics", "Reels/Ads", "Product Videos"],
    slug: "motion-video",
  },
  {
    src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    text: "3D & Visual FX",
    subtitle: "When flat isn't enough.",
    tags: ["3D Modeling", "Product Renders", "FX"],
    slug: "3d-visual-fx",
  },
  {
    src: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
    text: "Social & Marketing",
    subtitle: "Built to be seen, not just posted.",
    tags: ["Content Strategy", "Social Management", "Ad Campaigns"],
    slug: "social-marketing",
  },
  {
    src: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?auto=format&fit=crop&w=1200&q=80",
    text: "AI & Automations",
    subtitle: "Smarter workflows. Less manual work. More scale.",
    tags: ["AI Integration", "Workflow Automation", "Chatbots", "Custom AI Tools"],
    slug: "ai-automations",
  },
];

export default function CardsRotateSlider({
  images = DEFAULT_IMAGES,
  rotationAmount = 1,
  verticalDrift = 1,
  scrollSmoothing = 0.2,
  perspective = 1200,
  showCaptions = true,
  textColor = "#ffffff",
}) {
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const cardsRef = useRef([]);
  const wrappersRef = useRef([]);
  const scrollTriggerRef = useRef(null);
  const gestureRef = useRef(null);
  const suppressClickRef = useRef(false);
  const momentumRef = useRef(null);
  const reducedMotion = prefersReducedMotion();

  const handlePointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;

    momentumRef.current?.kill();
    suppressClickRef.current = false;
    gestureRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scrollY: window.scrollY,
      axis: null,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
  };

  const handlePointerMove = (event) => {
    const gesture = gestureRef.current;
    const trigger = scrollTriggerRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId || !trigger) return;

    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;

    // Lock the gesture direction so vertical scrolling stays native.
    if (!gesture.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      gesture.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      suppressClickRef.current = true;
      if (gesture.axis === "x") {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    if (gesture.axis !== "x") return;

    event.preventDefault();
    const elapsed = event.timeStamp - gesture.lastTime;
    if (elapsed > 0) {
      const velocity = (gesture.lastX - event.clientX) / elapsed;
      gesture.velocity = elapsed > 100 ? velocity : gesture.velocity * 0.3 + velocity * 0.7;
      gesture.lastX = event.clientX;
      gesture.lastTime = event.timeStamp;
    }
    // Drive the existing scroll animation, keeping both input methods in sync.
    const origin = gsap.utils.clamp(trigger.start, trigger.end, gesture.scrollY);
    const top = gsap.utils.clamp(trigger.start, trigger.end, origin - dx);
    window.scrollTo({ top, behavior: "instant" });
    ScrollTrigger.update();
  };

  const handlePointerEnd = (event) => {
    const gesture = gestureRef.current;
    if (gesture?.pointerId !== event.pointerId) return;
    gestureRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const trigger = scrollTriggerRef.current;
    if (
      event.type !== "pointerup" || gesture.axis !== "x" || !trigger ||
      reducedMotion || event.timeStamp - gesture.lastTime > 100
    ) return;

    // Project the release velocity into a bounded, gradually slowing glide.
    const distance = gsap.utils.clamp(-window.innerWidth, window.innerWidth, gesture.velocity * 240);
    const destination = gsap.utils.clamp(trigger.start, trigger.end, window.scrollY + distance);
    if (Math.abs(destination - window.scrollY) < 2) return;

    const position = { y: window.scrollY };
    momentumRef.current = gsap.to(position, {
      y: destination,
      duration: 0.65,
      ease: "power3.out",
      onUpdate: () => {
        window.scrollTo({ top: position.y, behavior: "instant" });
        ScrollTrigger.update();
      },
    });
  };

  const handleClickCapture = (event) => {
    if (suppressClickRef.current && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;

    if (!outer || !track) return;

    let resizeTimer;
    const updateHeight = () => {
      if (!track || !outer) return;
      const travel = track.scrollWidth - window.innerWidth;
      outer.style.height = `${Math.max(travel + window.innerHeight, window.innerHeight)}px`;
    };

    updateHeight();
    const rafId = requestAnimationFrame(updateHeight);

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        updateHeight();
        ScrollTrigger.refresh();
      }, 80);
    };

    window.addEventListener("resize", onResize);
    const stopMomentum = () => momentumRef.current?.kill();
    window.addEventListener("wheel", stopMomentum, { passive: true });
    window.addEventListener("pointerdown", stopMomentum, { passive: true });
    window.addEventListener("keydown", stopMomentum);

    return () => {
      stopMomentum();
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", stopMomentum);
      window.removeEventListener("pointerdown", stopMomentum);
      window.removeEventListener("keydown", stopMomentum);
    };
  }, [images]);

  useIsomorphicLayoutEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;

    if (!outer || !track) return;

    const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    const isTablet = window.innerWidth >= MOBILE_BREAKPOINT && window.innerWidth < TABLET_BREAKPOINT;

    // On phones the cards keep full brightness, so their glow never fades while scrolling
    const sideOpacity = window.innerWidth < STEADY_GLOW_BREAKPOINT ? 1 : 0.75;

    const context = gsap.context(() => {
      const getTravel = () => track.scrollWidth - window.innerWidth;

      const horizontalTween = gsap.to(track, {
        x: () => -getTravel(),
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: outer,
          start: "top top",
          end: () => `+=${getTravel()}`,
          scrub: reducedMotion ? true : scrollSmoothing,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      scrollTriggerRef.current = horizontalTween.scrollTrigger;

      cardsRef.current.forEach((card, index) => {
        const wrapper = wrappersRef.current[index];

        if (!card || !wrapper) return;

        const total = images.length;
        const mid = Math.floor(total / 2);

        const step = (isMobile ? MOBILE_STEP : isTablet ? TABLET_STEP : DESKTOP_STEP) * verticalDrift;

        let offset;

        if (index < mid) {
          offset = -((mid - index) * step);
        } else {
          offset = (index - mid + 1) * step;
        }

        const rotationScale = reducedMotion ? ROTATION_REDUCTION_FACTOR : 1;

        const rotateXValue = (offset < 0 ? ROTATE_X_NEGATIVE : ROTATE_X_POSITIVE) * rotationScale;

        const rotateInValue =
          (isMobile ? MOBILE_ROTATE_IN : isTablet ? TABLET_ROTATE_IN : DESKTOP_ROTATE_IN) * rotationScale * rotationAmount;

        const rotateOutValue =
          (isMobile ? MOBILE_ROTATE_OUT : isTablet ? TABLET_ROTATE_OUT : DESKTOP_ROTATE_OUT) * rotationScale * rotationAmount;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            containerAnimation: horizontalTween,
            start: "left 100%",
            end: "right 0%",
            scrub: true,
          },
        });

        tl.fromTo(
          card,
          {
            rotateY: rotateInValue,
            rotateX: rotateXValue,
            opacity: sideOpacity,
            y: `${offset}vh`,
            force3D: true,
          },
          {
            rotateY: 0,
            rotateX: 0,
            opacity: 1,
            y: 0,
            ease: "none",
            force3D: true,
          },
        ).to(card, {
          rotateY: rotateOutValue,
          opacity: sideOpacity,
          y: `${-offset}vh`,
          ease: "none",
          force3D: true,
        });
      });

      ScrollTrigger.refresh();
    });

    return () => {
      gestureRef.current = null;
      scrollTriggerRef.current = null;
      context.revert();
    };
  }, [images, rotationAmount, verticalDrift, scrollSmoothing]);

  return (
    <div ref={outerRef} className="relative bg-transparent" style={{ overflowX: "clip" }}>
      <div
        className="sticky top-0 flex h-screen items-center overflow-hidden"
        style={{
          perspective: reducedMotion ? REDUCED_PERSPECTIVE : `${perspective}px`,
          touchAction: "pan-y pinch-zoom",
          userSelect: "none",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onClickCapture={handleClickCapture}
      >
        <div
          ref={trackRef}
          className="pointer-events-none relative z-10 flex h-full items-center will-change-transform gap-[5vw] max-[1025px]:gap-[6vw] max-md:gap-[8vw] pl-[30vw] pr-[30vw] max-[1025px]:pl-[20vw] max-[1025px]:pr-[20vw] max-md:pl-[7vw] max-md:pr-[7vw]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {images.map((img, index) => (
            <div
              key={index}
              ref={(element) => {
                wrappersRef.current[index] = element;
              }}
              className="pointer-events-none relative flex h-[50vh] w-[40vw] shrink-0 items-center justify-center max-[1025px]:h-[46vh] max-[1025px]:w-[58vw] max-md:h-[60vh] max-md:w-[86vw] [@media(max-height:500px)]:h-[66vh]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <RotationCard
                ref={(element) => {
                  cardsRef.current[index] = element;
                }}
                src={img.src}
                text={img.text}
                subtitle={img.subtitle}
                tags={img.tags}
                slug={img.slug}
                index={index}
                total={images.length}
                showCaptions={showCaptions}
                textColor={textColor}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const RotationCard = forwardRef(({ src, index, total, text, subtitle, tags, slug, showCaptions, textColor }, ref) => {
  return (
    <Link
      ref={ref}
      to={slug ? `/services/${slug}` : "#services"}
      draggable={false}
      className="pointer-events-auto absolute inset-0 h-full w-full origin-right overflow-hidden rounded-3xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] group bg-[#0A0C22] cursor-pointer hover:border-[#885FFF]/70 hover:shadow-[0_20px_50px_rgba(136,95,255,0.3)] max-md:border-[#885FFF]/70 max-md:shadow-[0_20px_50px_rgba(136,95,255,0.3)] will-change-transform transform-gpu"
      style={{
        // Flatten decorative layers onto the link so its painted and clickable surfaces match.
        transformStyle: "flat",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        zIndex: total - index,
        transition: "border-color 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      <div className="pointer-events-none relative h-full w-full">
        <img
          src={src}
          alt={text || "slide"}
          draggable={false}
          loading={index < 2 ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-40 group-hover:opacity-60"
          style={{ transition: "opacity 0.4s ease" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030412] via-[#030412]/75 to-transparent" />
      </div>

      {showCaptions && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end p-4 sm:p-6 md:p-8 [@media(max-height:500px)]:p-4">
          <div className="mb-2 flex items-center justify-end">
            <span className="rounded-full bg-[#4100F5]/30 group-hover:bg-[#4100F5] border border-[#4100F5]/60 group-hover:border-white px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-heading text-white transition-all duration-300 flex items-center gap-1">
              View Service →
            </span>
          </div>

          {text && (
            <h3
              className="font-heading font-extrabold text-xl sm:text-2xl md:text-3xl lg:text-4xl [@media(max-height:500px)]:text-2xl text-white mb-1.5 sm:mb-2 group-hover:text-[#C4B5FD] transition-colors duration-300"
              style={{
                color: textColor,
                textShadow: "0 0.15vw 0.35vw rgba(0,0,0,0.5)",
              }}
            >
              {text}
            </h3>
          )}

          {subtitle && (
            <p className="font-body text-[11px] sm:text-xs md:text-sm text-slate-300 leading-snug sm:leading-relaxed mb-3 sm:mb-4 max-w-lg line-clamp-3 [@media(max-height:500px)]:line-clamp-2">
              {subtitle}
            </p>
          )}

          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1 sm:gap-2 pt-2 border-t border-white/15">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-heading font-medium bg-[#4100F5]/25 text-[#C4B5FD] border border-[#4100F5]/40"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </Link>
  );
});

RotationCard.displayName = "RotationCard";
