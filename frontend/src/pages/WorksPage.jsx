import { useRef, useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { useIsHydrating, useMediaQuery } from "@/components/utils/hydration";
import { BelowFold } from "@/components/common/FirstLoad";
import { portfolioCategories } from "@/data/portfolioData";
import { SEO } from "@/components/common/SEO";
import { Footer } from "@/components/sections/Footer";

/* ─────────────────────────────────────────────────────────────────
   Layout switch
   - Desktop (>=1024px): infinite drag / scroll canvas
   - Below 1024px: vertical editorial list (modelled on anakle.com/work)
   ───────────────────────────────────────────────────────────────── */
const DESKTOP_QUERY = "(min-width: 1024px)";

/* ── Category filters, kept in the address (/works?category=motion-video) so a view can be shared ── */
const FILTERS = [
  { slug: "all", label: "All" },
  { slug: "web-development", label: "Web" },
  { slug: "brand-identity", label: "Branding" },
  { slug: "motion-video", label: "Motion" },
  { slug: "3d-visual-fx", label: "3D" },
  { slug: "ui-ux-design", label: "UI/UX" },
  { slug: "ai-automations", label: "AI" },
];

function FilterBar({ active, onChange, className = "" }) {
  return (
    <div role="group" aria-label="Filter projects by category" className={className}>
      {FILTERS.map(({ slug, label }) => (
        <button
          key={slug}
          type="button"
          aria-pressed={active === slug}
          onClick={() => onChange(slug)}
          className={`min-h-11 rounded-full border px-4 font-heading text-sm font-semibold transition-colors lg:min-h-9 ${
            active === slug
              ? "border-[#4100F5] bg-[#4100F5] text-white"
              : "border-[#4100F5]/20 bg-white text-[#030412] hover:border-[#4100F5] hover:text-[#4100F5]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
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

/* ── Canvas metrics: cards are packed into columns, then the whole block repeats infinitely ── */
const GRID_COLS = 5;
const CARD_GAP = 36; // clear space between columns, and the smallest space between stacked cards
const COLUMN_W = 400; // the widest card

// Each card is drawn as a 3x3 block of copies, one canvas apart. Together they tile seamlessly
// in every direction, and copies outside the viewport are hidden. Copy 4 (the centre one) is
// the only copy screen readers and Tab see.
const TILE_OFFSETS = [-1, 0, 1].flatMap((ty) => [-1, 0, 1].map((tx) => [tx, ty]));
const PRIMARY_TILE = 4;

// Card size per category, matched to each category's artwork shape
const CARD_SIZE = {
  "web-development": { w: 400, h: 250 }, // 16:10
  "brand-identity": { w: 400, h: 225 }, // 16:9
  "motion-video": { w: 230, h: 409 }, // 9:16
  "3d-visual-fx": { w: 360, h: 270 }, // 4:3
  "ui-ux-design": { w: 400, h: 250 }, // 16:10
  "ai-automations": { w: 390, h: 260 }, // 3:2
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
        subtitle: project.tag ? `${project.type} · ${project.tag}` : category.name,
        top: Boolean(project.cardImageDesktop),
        ...(slug === "motion-video" && (project.cardIsLandscape || project.videoOrientation === "landscape") ? { w: 400, h: 225 } : size),
      });
    });
  });
  items.sort((a, b) => a.sort - b.sort || a.catIndex - b.catIndex);

  // Each project goes into whichever column is shortest so far, so the columns end up close in height
  const columns = Array.from({ length: GRID_COLS }, () => ({ height: 0, cards: [] }));
  for (const item of items) {
    const column = columns.reduce((shortest, c) => (c.height < shortest.height ? c : shortest));
    column.cards.push(item);
    column.height += item.h + CARD_GAP;
  }
  const canvasH = Math.max(...columns.map((c) => c.height));
  const pitch = COLUMN_W + CARD_GAP;

  const cards = columns.flatMap((column, col) => {
    // Shorter columns share their spare height evenly, so every column repeats without a hole
    const gap = CARD_GAP + (canvasH - column.height) / column.cards.length;
    // Alternate columns start lower, and narrow cards sit off-centre, so the block reads as scattered
    let y = 105 + (col % 2 === 1 ? 140 : 0);
    return column.cards.map((item, row) => {
      const slack = (COLUMN_W - item.w) / 2;
      const card = { ...item, x: 240 + col * pitch + Math.sin((col * 4 + row) * 12.9898) * slack * 0.8, y: y + item.h / 2 };
      y += item.h + gap;
      return card;
    });
  });
  return { cards, canvasW: GRID_COLS * pitch, canvasH };
}

const { cards: cardLayout, canvasW: CANVAS_W, canvasH: CANVAS_H } = buildCanvasCards();

/* ── Modulo wrap helper (always positive result) ─────────── */
function wrap(value, max) {
  return ((value % max) + max) % max;
}

/* ─────────────────────────────────────────────────────────────────
   Desktop: Infinite Canvas
   ───────────────────────────────────────────────────────────────── */
function WorksCanvas() {
  const hydrating = useIsHydrating();
  const Heading = hydrating ? "div" : "h1"; // the list already gives the ready-made HTML its one h1
  const containerRef = useRef(null);

  // Smooth fluid camera coordinates: target vs current (Lerp)
  const targetOffset = useRef({ x: 0, y: 0 });
  const currentOffset = useRef({ x: 0, y: 0 });
  const dragVelocity = useRef({ x: 0, y: 0 });
  const lastTime = useRef(performance.now());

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
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* ── Render loop: update card positions with seamless center wrap ── */
  const updateCards = useCallback((ox, oy) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Viewport center
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const halfW = CANVAS_W * 0.5;
    const halfH = CANVAS_H * 0.5;

    cardLayout.forEach((layout, i) => {
      const copies = cardRefs.current[i];
      if (!copies) return;

      // Symmetrically centered wrapping
      const dx = wrap(layout.x - ox - cx + halfW, CANVAS_W) - halfW;
      const dy = wrap(layout.y - oy - cy + halfH, CANVAS_H) - halfH;

      TILE_OFFSETS.forEach(([tx, ty], t) => {
        const el = copies[t];
        if (!el) return;
        const { w, h } = layout;
        const px = cx + dx + tx * CANVAS_W - w / 2;
        const py = cy + dy + ty * CANVAS_H - h / 2;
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
        <Heading
          className="font-heading font-black tracking-tighter leading-none text-[#885FFF] inline-flex items-center justify-center"
          style={{
            fontSize: "clamp(72px, 18vw, 260px)",
            opacity: 0.14,
          }}
        >
          <span>WORKS</span>
        </Heading>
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
            // The ready-made HTML holds one copy of each card, already in its opening position
            if (hydrating && !isPrimary) return null;
            return (
            <div
              key={`${layout.key}-${t}`}
              ref={(el) => {
                cardRefs.current[idx] ||= [];
                cardRefs.current[idx][t] = el;
              }}
              aria-hidden={isPrimary ? undefined : true}
              className="absolute top-0 left-0 will-change-transform"
              style={isPrimary
                ? { transform: `translate3d(${(layout.x - layout.w / 2).toFixed(1)}px, ${(layout.y - layout.h / 2).toFixed(1)}px, 0)` }
                : { transform: "translate3d(-9999px, -9999px, 0)", visibility: "hidden" }}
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
                className="block group cursor-pointer rounded-3xl"
                draggable={false}
              >
                <div
                  className="relative overflow-hidden rounded-3xl bg-[#EDEDEA]"
                  style={{ width: layout.w, height: layout.h }}
                >
                  {/* Image — gentle zoom on hover */}
                  <img
                    src={layout.image}
                    alt={layout.title}
                    className={`absolute inset-0 w-full h-full object-cover ${layout.top ? "object-top" : ""} transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]`}
                    loading={hydrating ? "lazy" : "eager"}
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
  "ui-ux-design": "aspect-[16/10]",
  "ai-automations": "aspect-[3/2]",
};

// The order projects appear in on phones and tablets. Anything not named here follows, in category order.
const LIST_ORDER = [
  "web-development/rukus",
  "web-development/ikarisshoes",
  "ui-ux-design/kwado",
  "motion-video/kwado-explainer",
  "brand-identity/rukus",
  "motion-video/awdec-recap",
  "motion-video/built-to-be-noticed",
  "3d-visual-fx/dream-room-interior",
  "3d-visual-fx/m4-rifle",
  "motion-video/dcreativs-brand-intro",
  "motion-video/rukus-drop-02",
  "3d-visual-fx/pringles-coca-cola",
  "ui-ux-design/radia",
  "3d-visual-fx/chess-set-board",
  "brand-identity/prince-food-foundation",
  "brand-identity/duk-global-resources",
  "web-development/marvel-driving-school",
  "web-development/the-haven-place",
];
const listRank = ({ key }) => (LIST_ORDER.includes(key) ? LIST_ORDER.indexOf(key) : LIST_ORDER.length);

function buildListCards() {
  const cards = CATEGORY_ORDER.flatMap((slug) => {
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
      label: project.tag ? `${project.type} · ${project.tag}` : category.name,
      aspect: slug === "motion-video" && project.cardIsLandscape ? "aspect-video" : aspect,
      top: Boolean(project.cardImage),
    }));
  });
  return cards.sort((a, b) => listRank(a) - listRank(b));
}

const listCards = buildListCards();

function WorksListCard({ card }) {
  const reduceMotion = useReducedMotion();

  return (
    <Link to={card.to} className="block" draggable={false}>
      <motion.div
        className={`relative w-full ${card.aspect} overflow-hidden rounded-3xl bg-[#EDEDEA]`}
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

function WorksList({ filter, onFilter }) {
  const cards = filter === "all" ? listCards : listCards.filter((card) => card.key.startsWith(`${filter}/`));
  const filtered = filter !== "all";
  return (
    <div className="bg-[#F8F8F6] text-[#0A0A0A]">
      <section className="px-5 sm:px-8 pt-28 sm:pt-36 lg:pt-44 pb-20 sm:pb-28">
        <header className={`mx-auto max-w-[960px] ${filtered ? "lg:max-w-[1280px]" : ""}`}>
          <h1 className="font-heading font-black type-page-title">
            Works
          </h1>
          <p className="mt-4 max-w-[320px] sm:max-w-[420px] text-sm sm:text-base font-body leading-relaxed text-[#0A0A0A]/70">
            A look at the work we&apos;ve crafted across web, brand, motion, 3D and automation.
          </p>
          <FilterBar active={filter} onChange={onFilter} className="mt-8 flex flex-wrap gap-2 lg:hidden" />
          <p role="status" className="sr-only">{filtered ? `${cards.length} projects shown` : ""}</p>
        </header>

        <div className={`mx-auto mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:mt-14 sm:grid-cols-2 sm:gap-y-16 ${filtered ? "max-w-[960px] lg:max-w-[1280px] lg:grid-cols-3 lg:gap-x-8" : "max-w-[960px]"}`}>
          {cards.map((card, i) => i < 2 ? (
            <WorksListCard key={card.key} card={card} />
          ) : (
            <BelowFold key={card.key}><WorksListCard card={card} /></BelowFold>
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
  const hydrating = useIsHydrating();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [params, setParams] = useSearchParams();
  // The ready-made HTML always shows every project; a filter in the address applies straight after
  const wanted = params.get("category");
  const filter = !hydrating && FILTERS.some((item) => item.slug === wanted) ? wanted : "all";
  const setFilter = (slug) =>
    setParams(slug === "all" ? {} : { category: slug }, { replace: true, state: { keepScroll: !isDesktop } });
  const showCanvas = hydrating || (isDesktop && filter === "all");
  const showList = hydrating || !isDesktop || filter !== "all";

  return (
    <>
      <SEO
        title="Our Work — Portfolio"
        description="Explore D'Creativs Studio's portfolio of web development, brand design, 3D CGI, motion graphics, UI/UX, and AI automation projects."
      />
      <FilterBar
        active={filter}
        onChange={setFilter}
        className="fixed left-1/2 top-24 z-40 hidden w-max -translate-x-1/2 gap-1.5 rounded-full border border-black/10 bg-[#F8F8F6] p-1.5 shadow-[0_10px_30px_-10px_rgba(3,4,18,0.25)] lg:flex"
      />
      {/* While loading, both layouts are in the HTML and CSS shows the one that fits the screen */}
      {showCanvas && <div className={hydrating ? "hidden lg:block" : ""}><WorksCanvas /></div>}
      {showList && <div className={hydrating ? "lg:hidden" : ""}><WorksList filter={filter} onFilter={setFilter} /></div>}
    </>
  );
}

export default WorksPage;
