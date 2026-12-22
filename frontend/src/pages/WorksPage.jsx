import { useRef, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { portfolioCategories } from "@/data/portfolioData";
import { SEO } from "@/components/common/SEO";
import { Footer } from "@/components/sections/Footer";

/* ─────────────────────────────────────────────────────────────────
   Layout switch
   - Desktop (>=1024px): infinite drag / scroll canvas
   - Below 1024px: vertical editorial list (modelled on anakle.com/work)
   ───────────────────────────────────────────────────────────────── */
const DESKTOP_QUERY = "(min-width: 1024px)";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches
  );
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return isDesktop;
}

// Category order used by the mobile list and for interleaving canvas cards
const CATEGORY_ORDER = [
  "web-development",
  "brand-identity",
  "motion-video",
  "3d-visual-fx",
  "ui-ux-design",
  "ai-automations",
];

/* ── Canvas metrics: 6 columns x 4 rows, repeated infinitely ── */
const GRID_COLS = 6;
const GRID_ROWS = 4;
// Slots left empty so the 22 cards spread over the 24-slot grid with breathing room
const EMPTY_SLOTS = new Set([9, 20]);

function getCanvasMetrics() {
  // Pitches are centre-to-centre. The widest card is 400px, so columns keep >=120px clear,
  // and the tallest card (a 9:16 poster, ~410px) keeps ~90px between rows.
  const colPitch = 520;
  const rowPitch = 500;
  const staggerY = 250; // odd columns sit half a row lower: a brick pattern
  const canvasW = GRID_COLS * colPitch; // 3120px
  const canvasH = GRID_ROWS * rowPitch; // 2000px
  // Centre of the first card on screen at load (keeps it near the top left)
  return { colPitch, rowPitch, staggerY, canvasW, canvasH, startX: 300, startY: 230 };
}

// Each card is drawn as a 3x3 block of copies, one canvas apart. Together they tile seamlessly
// in every direction, and copies outside the viewport are hidden. Copy 4 (the centre one) is
// the only copy screen readers and Tab see.
const TILE_OFFSETS = [-1, 0, 1].flatMap((ty) => [-1, 0, 1].map((tx) => [tx, ty]));
const PRIMARY_TILE = 4;

// Card size per category, matched to each category's artwork shape
const CARD_SIZE = {
  "web-development": { w: "w-[400px]", aspect: "aspect-[16/10]" },
  "brand-identity": { w: "w-[380px]", aspect: "aspect-[16/9]" },
  "motion-video": { w: "w-[230px]", aspect: "aspect-[9/16]" },
  "3d-visual-fx": { w: "w-[330px]", aspect: "aspect-[4/3]" },
  "ui-ux-design": { w: "w-[310px]", aspect: "aspect-[9/8]" },
  "ai-automations": { w: "w-[380px]", aspect: "aspect-[3/2]" },
};

// One card per project, so no project hides behind another. Categories with no projects yet
// (UI/UX) get a single card linking to their category page. Projects are spread evenly so
// neighbouring cards come from different categories.
function buildCanvasCards() {
  const items = [];
  CATEGORY_ORDER.forEach((slug, catIndex) => {
    const category = portfolioCategories.find((c) => c.slug === slug);
    if (!category) return;
    const projects = category.caseStudies || [];
    const size = CARD_SIZE[slug] || CARD_SIZE["brand-identity"];
    if (!projects.length) {
      items.push({
        key: slug,
        sort: 0.5,
        catIndex,
        to: `/works/${slug}`,
        image: category.cardImageDesktop || category.image,
        title: category.name,
        subtitle: "See the category",
        top: false,
        ...size,
      });
      return;
    }
    projects.forEach((project, i) => {
      items.push({
        key: `${slug}/${project.id}`,
        sort: (i + 0.5) / projects.length,
        catIndex,
        to: `/works/${slug}/${project.id}`,
        image: project.cardImageDesktop || project.image,
        title: project.title,
        subtitle: category.name,
        top: Boolean(project.cardImageDesktop),
        ...size,
      });
    });
  });
  items.sort((a, b) => a.sort - b.sort || a.catIndex - b.catIndex);

  const cards = [];
  let slot = 0;
  for (const item of items) {
    while (EMPTY_SLOTS.has(slot)) slot += 1;
    // Small fixed nudges so the grid reads as scattered; they stay well inside the gaps
    const jitterX = Math.round(Math.sin(slot * 12.9898) * 40);
    const jitterY = Math.round(Math.cos(slot * 78.233) * 35);
    cards.push({ ...item, col: slot % GRID_COLS, row: Math.floor(slot / GRID_COLS), jitterX, jitterY });
    slot += 1;
  }
  return cards;
}

const cardLayout = buildCanvasCards();

/* ── Modulo wrap helper (always positive result) ─────────── */
function wrap(value, max) {
  return ((value % max) + max) % max;
}

/* ─────────────────────────────────────────────────────────────────
   Desktop: Infinite Canvas
   ───────────────────────────────────────────────────────────────── */
function WorksCanvas() {
  const containerRef = useRef(null);

  // Smooth fluid camera coordinates: target vs current (Lerp)
  const targetOffset = useRef({ x: 0, y: 0 });
  const currentOffset = useRef({ x: 0, y: 0 });
  const dragVelocity = useRef({ x: 0, y: 0 });
  const lastTime = useRef(performance.now());
  const metricsRef = useRef(getCanvasMetrics());

  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const pointerDownPos = useRef({ x: 0, y: 0 });
  const pointerDownTime = useRef(0);
  const dragDist = useRef(0);
  const rafId = useRef(null);
  const cardRefs = useRef([]);

  // Custom cursor
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const smoothCursorX = useSpring(cursorX, { damping: 22, stiffness: 280, mass: 0.5 });
  const smoothCursorY = useSpring(cursorY, { damping: 22, stiffness: 280, mass: 0.5 });
  const [isCursorVisible, setIsCursorVisible] = useState(false);
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Detect touch device and handle resize
  useEffect(() => {
    const handleResize = () => {
      setIsTouchDevice(
        window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window
      );
      metricsRef.current = getCanvasMetrics();
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* ── Render loop: update card positions with seamless center wrap ── */
  const updateCards = useCallback((ox, oy) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const m = metricsRef.current;

    // Viewport center
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const halfW = m.canvasW * 0.5;
    const halfH = m.canvasH * 0.5;

    cardLayout.forEach((layout, i) => {
      const copies = cardRefs.current[i];
      if (!copies) return;

      // Card centre on the canvas
      const isStaggered = layout.col % 2 === 1;
      const baseX = m.startX + layout.col * m.colPitch + layout.jitterX;
      const baseY = m.startY + layout.row * m.rowPitch + (isStaggered ? m.staggerY : 0) + layout.jitterY;

      // Symmetrically centered wrapping
      const dx = wrap(baseX - ox - cx + halfW, m.canvasW) - halfW;
      const dy = wrap(baseY - oy - cy + halfH, m.canvasH) - halfH;

      TILE_OFFSETS.forEach(([tx, ty], t) => {
        const el = copies[t];
        if (!el) return;
        // Card size comes from CSS (fixed width + aspect ratio), so offsetWidth is stable
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const px = cx + dx + tx * m.canvasW - w / 2;
        const py = cy + dy + ty * m.canvasH - h / 2;
        const visible = px < vw && px + w > 0 && py < vh && py + h > 0;
        el.style.visibility = visible ? "visible" : "hidden";
        if (visible) el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      });
    });
  }, []);

  /* ── Animation loop: framerate-independent smooth Lerp physics ──── */
  const tick = useCallback(() => {
    const now = performance.now();
    const dt = Math.min((now - lastTime.current) / 1000, 0.1);
    lastTime.current = now;

    if (isDragging.current) {
      // Direct 1:1 tracking while dragging for instant responsiveness
      currentOffset.current.x = targetOffset.current.x;
      currentOffset.current.y = targetOffset.current.y;
    } else {
      // Apply momentum decay if dragging just released with velocity
      if (Math.abs(dragVelocity.current.x) > 0.05 || Math.abs(dragVelocity.current.y) > 0.05) {
        targetOffset.current.x += dragVelocity.current.x;
        targetOffset.current.y += dragVelocity.current.y;
        dragVelocity.current.x *= 0.92;
        dragVelocity.current.y *= 0.92;
      }

      // Framerate-independent exponential smoothing: works identical on 60Hz, 120Hz, 144Hz
      const lerpSpeed = 9.5;
      const factor = 1 - Math.exp(-lerpSpeed * dt);

      currentOffset.current.x += (targetOffset.current.x - currentOffset.current.x) * factor;
      currentOffset.current.y += (targetOffset.current.y - currentOffset.current.y) * factor;
    }

    updateCards(currentOffset.current.x, currentOffset.current.y);
    rafId.current = requestAnimationFrame(tick);
  }, [updateCards]);

  // Start animation loop
  useEffect(() => {
    targetOffset.current = { x: 0, y: 0 };
    currentOffset.current = { x: 0, y: 0 };
    lastTime.current = performance.now();
    rafId.current = requestAnimationFrame(tick);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [tick]);

  /* ── Pointer events (mouse + touch unified) ────────────── */
  const handlePointerDown = useCallback((e) => {
    if (e.button === 2) return;
    isDragging.current = true;
    dragDist.current = 0;
    pointerDownTime.current = Date.now();
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
    dragVelocity.current = { x: 0, y: 0 };
    lastPointer.current = { x: e.clientX, y: e.clientY };
    setIsGrabbing(true);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      if (!isTouchDevice) {
        cursorX.set(e.clientX);
        cursorY.set(e.clientY);
      }

      if (!isDragging.current) return;

      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      dragDist.current += Math.hypot(dx, dy);

      // Invert: drag right = camera pans right
      targetOffset.current.x -= dx;
      targetOffset.current.y -= dy;
      currentOffset.current.x -= dx;
      currentOffset.current.y -= dy;

      // Track release velocity for inertial glide
      dragVelocity.current = { x: -dx * 0.9, y: -dy * 0.9 };
      lastPointer.current = { x: e.clientX, y: e.clientY };
    },
    [isTouchDevice, cursorX, cursorY]
  );

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
    setIsGrabbing(false);
  }, []);

  /* ── Smooth Mouse Wheel → Vertical & 2D Pan with Target Lerp ────── */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheel = (e) => {
      e.preventDefault();

      let dx = e.deltaX;
      let dy = e.deltaY;

      // Shift + mouse wheel or trackpad horizontal pan moves horizontally; standard wheel scrolls vertically
      if (e.shiftKey && !dx && dy) {
        dx = dy;
        dy = 0;
      }

      // Normalize delta mode
      let factor = 1.0;
      if (e.deltaMode === 1) factor = 28;
      else if (e.deltaMode === 2) factor = window.innerHeight;

      // Push to TARGET offset — the animation loop will smoothly glide to it
      targetOffset.current.x += dx * factor * 0.85;
      targetOffset.current.y += dy * factor * 0.85;
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    return () => container.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden relative bg-[#F8F8F6]">

      {/* ── FIXED "WORKS" Heading — stays centered, cards flow around it ── */}
      <div className="fixed inset-0 z-[1] flex flex-col items-center justify-center pointer-events-none select-none">
        <h1
          className="font-heading font-black tracking-tighter leading-none text-[#885FFF] inline-flex items-center justify-center"
          style={{
            fontSize: "clamp(72px, 18vw, 260px)",
            opacity: 0.14,
          }}
        >
          <span>WORKS</span>
        </h1>
        <p
          className="mt-1 sm:mt-3 text-xs sm:text-sm font-body font-medium tracking-[0.3em] uppercase"
          style={{ color: "rgba(136, 95, 255, 0.25)" }}
        >
          scroll / drag to explore
        </p>
      </div>

      {/* ── Custom Cursor (desktop only) ──────────────────── */}
      {!isTouchDevice && (
        <motion.div
          style={{ left: smoothCursorX, top: smoothCursorY }}
          animate={{
            scale: isCursorVisible ? 1 : 0,
            opacity: isCursorVisible ? 1 : 0,
          }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="fixed -translate-x-1/2 -translate-y-1/2 z-[60] w-14 h-14 sm:w-16 sm:h-16 rounded-full pointer-events-none mix-blend-difference bg-white flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="text-black text-[9px] sm:text-[10px] font-heading font-bold uppercase tracking-widest select-none">
            {isGrabbing ? "•••" : "Drag"}
          </span>
        </motion.div>
      )}

      {/* ── Draggable Canvas Area ─────────────────────────── */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          handlePointerUp();
          setIsCursorVisible(false);
        }}
        onPointerEnter={() => {
          if (!isTouchDevice) setIsCursorVisible(true);
        }}
        className="absolute inset-0 z-[5] select-none"
        style={{
          cursor: isTouchDevice ? "default" : isGrabbing ? "grabbing" : "grab",
          touchAction: "none",
        }}
      >
        {/* ── Cards — positioned via JS in the animation loop ── */}
        {cardLayout.map((layout, idx) => {
          return TILE_OFFSETS.map((_, t) => {
            const isPrimary = t === PRIMARY_TILE;
            return (
            <div
              key={`${layout.key}-${t}`}
              ref={(el) => {
                cardRefs.current[idx] ||= [];
                cardRefs.current[idx][t] = el;
              }}
              aria-hidden={isPrimary ? undefined : true}
              className="absolute top-0 left-0 will-change-transform"
              style={{ transform: `translate3d(-9999px, -9999px, 0)`, visibility: "hidden" }}
            >
              <Link
                to={layout.to}
                tabIndex={isPrimary ? undefined : -1}
                onClick={(e) => {
                  const dist = Math.hypot(
                    e.clientX - pointerDownPos.current.x,
                    e.clientY - pointerDownPos.current.y
                  );
                  const elapsed = Date.now() - pointerDownTime.current;
                  // If user dragged (>25px) or held (>700ms), don't trigger navigation;
                  // otherwise the Link navigates to the category page.
                  if (dist > 25 || elapsed > 700) e.preventDefault();
                }}
                className="block group cursor-pointer"
                draggable={false}
              >
                <div
                  className={`${layout.w} ${layout.aspect} relative overflow-hidden bg-[#EDEDEA]`}
                >
                  {/* Image — sharp, clean rectangle; gentle zoom on hover */}
                  <img
                    src={layout.image}
                    alt={layout.title}
                    className={`absolute inset-0 w-full h-full object-cover ${layout.top ? "object-top" : ""} transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]`}
                    loading="eager"
                    draggable={false}
                  />

                  {/* Legibility scrim — invisible until hover */}
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  {/* Hover-only label: category, with project name as sub text */}
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 z-10 pointer-events-none">
                    <div className="overflow-hidden">
                      <h3 className="translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] text-white text-base sm:text-xl font-heading font-bold tracking-tight leading-tight">
                        {layout.title}
                      </h3>
                    </div>
                    <div className="overflow-hidden mt-1">
                      <p className="translate-y-full group-hover:translate-y-0 transition-transform duration-500 delay-0 group-hover:delay-75 ease-[cubic-bezier(0.16,1,0.3,1)] text-white/80 text-xs sm:text-sm font-body leading-snug line-clamp-2">
                        {layout.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
            );
          });
        })}
      </div>

    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Mobile & Tablet: Vertical List (anakle.com/work pattern)
   One card per project, opening that project directly. The image wipes open
   left to right once the card is ~70px into view.
   ───────────────────────────────────────────────────────────────── */
const WIPE_EASE = [0.44, 0, 0.56, 1];

// Card shape per category on phones and tablets, matched to the artwork
const LIST_ASPECT = {
  "web-development": "aspect-[4/5]",
  "brand-identity": "aspect-[16/9]",
  "motion-video": "aspect-[4/5]",
  "3d-visual-fx": "aspect-[4/3]",
  "ui-ux-design": "aspect-[9/8]",
  "ai-automations": "aspect-[3/2]",
};

function buildListCards() {
  return CATEGORY_ORDER.flatMap((slug) => {
    const category = portfolioCategories.find((c) => c.slug === slug);
    if (!category) return [];
    const aspect = LIST_ASPECT[slug] || "aspect-[4/3]";
    const projects = category.caseStudies || [];
    if (!projects.length) {
      return [{ key: slug, to: `/works/${slug}`, image: category.image, title: category.name, label: "Coming soon", aspect, top: false }];
    }
    return projects.map((project) => ({
      key: `${slug}/${project.id}`,
      to: `/works/${slug}/${project.id}`,
      image: project.listImage || project.cardImage || project.image,
      title: project.title,
      label: category.name,
      aspect,
      top: Boolean(project.cardImage),
    }));
  });
}

const listCards = buildListCards();

function WorksListCard({ card }) {
  const reduceMotion = useReducedMotion();

  return (
    <Link to={card.to} className="block" draggable={false}>
      <motion.div
        className={`relative w-full ${card.aspect} overflow-hidden bg-[#EDEDEA]`}
        initial={reduceMotion ? false : { clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true, margin: "0px 0px -70px 0px" }}
        transition={{ duration: 1.2, ease: WIPE_EASE }}
      >
        <img
          src={card.image}
          alt={card.title}
          className={`absolute inset-0 w-full h-full object-cover ${card.top ? "object-top" : ""}`}
          loading="lazy"
          draggable={false}
        />
      </motion.div>

      <p className="mt-5 text-xs font-body font-semibold uppercase tracking-[0.18em] text-[#4100F5]">{card.label}</p>
      <h2 className="mt-2 text-xl sm:text-2xl font-heading font-bold tracking-tight leading-tight text-[#0A0A0A]">
        {card.title}
      </h2>
    </Link>
  );
}

function WorksList() {
  return (
    <div className="bg-[#F8F8F6] text-[#0A0A0A]">
      <section className="px-5 sm:px-8 pt-28 sm:pt-36 pb-20 sm:pb-28">
        <header className="max-w-[960px] mx-auto">
          <h1 className="font-heading font-black type-page-title">
            Works
          </h1>
          <p className="mt-4 max-w-[320px] sm:max-w-[420px] text-sm sm:text-base font-body leading-relaxed text-[#0A0A0A]/70">
            A look at the work we&apos;ve crafted across web, brand, motion, 3D and automation.
          </p>
        </header>

        <div className="max-w-[960px] mx-auto mt-14 sm:mt-20 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-14 sm:gap-y-16">
          {listCards.map((card) => (
            <WorksListCard key={card.key} card={card} />
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   WorksPage: picks the layout for the current screen size
   ───────────────────────────────────────────────────────────────── */
export function WorksPage() {
  const isDesktop = useIsDesktop();

  return (
    <>
      <SEO
        title="Our Work — Portfolio"
        description="Explore D'Creativs Studio's portfolio of web development, brand design, 3D CGI, motion graphics, UI/UX, and AI automation projects."
      />
      {isDesktop ? <WorksCanvas /> : <WorksList />}
    </>
  );
}

export default WorksPage;
