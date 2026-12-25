import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { startAnchorScroll } from "@/components/utils/anchorScroll";
import { testimonials } from "@/data/testimonialsData";

export function Navbar() {
  const location = useLocation();
  const isSubPage = location.pathname !== "/";
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  const hasTestimonials = import.meta.env.DEV || testimonials.length > 0;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const [activeTab, setActiveTab] = useState(() => {
    if (location.pathname.startsWith("/portfolio") || location.pathname.startsWith("/works")) return "Portfolio";
    if (location.pathname.startsWith("/services")) return "Services";
    if (location.pathname.startsWith("/about")) return "About";
    if (location.pathname.startsWith("/contact")) return "Contact";
    return "Home";
  });
  const [isLightSection, setIsLightSection] = useState(
    () => location.pathname.startsWith("/portfolio") || location.pathname.startsWith("/works") || location.pathname.startsWith("/services") || location.pathname.startsWith("/about")
  );
  const navigate = useNavigate();
  const navRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const reducedMotion = useReducedMotion();
  // Resolve subpage selection during render, before scroll effects can run.
  // The legal pages are light and belong to no menu item
  const isLegalPage = ["/privacy", "/terms"].includes(location.pathname.replace(/\/+$/, ""));
  const routeTab = isLegalPage ? null : location.pathname.startsWith("/works") || location.pathname.startsWith("/portfolio")
    ? "Portfolio"
    : location.pathname.startsWith("/services") ? "Services"
    : location.pathname.startsWith("/about") || location.pathname.startsWith("/team") ? "About"
    : location.pathname.startsWith("/contact") ? "Contact" : "Home";
  const currentTab = isSubPage ? routeTab : activeTab;
  const selectedTab = !isDesktop && ["Team", "Testimonials", "FAQ"].includes(currentTab)
    ? (currentTab === "FAQ" ? "Contact" : "Portfolio")
    : currentTab;
  const lightNav = isSubPage ? isLegalPage || ["Portfolio", "Services", "About"].includes(routeTab) : isLightSection;

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const link = nav.querySelector('[aria-current]');
      if (!link) return;
      // Parent-relative offsets never include the document's scroll position.
      const next = { x: link.offsetLeft, top: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight };
      setIndicator(previous => previous && Object.keys(next).every(key => previous[key] === next[key]) ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    nav.querySelectorAll('a').forEach(link => observer.observe(link));
    return () => observer.disconnect();
  }, [selectedTab]);

  // Lock to prevent scroll-spy from interrupting programmatic smooth scroll
  const isManualClickRef = useRef(false);
  const clickTimeoutRef = useRef(null);
  const cancelAnchorScrollRef = useRef(null);

  const navItems = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Portfolio", href: "#portfolio" },
    { name: "Team", href: "#team", desktopOnly: true },
    ...(hasTestimonials ? [{ name: "Testimonials", href: "#testimonials", desktopOnly: true }] : []),
    { name: "FAQ", href: "#faq", desktopOnly: true },
    { name: "Contact", href: "#contact" },
  ];

  const scrollToTarget = (sectionId) => {
    cancelAnchorScrollRef.current?.();
    if (sectionId === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    cancelAnchorScrollRef.current = startAnchorScroll(`#${sectionId}`);
  };

  const handleNavClick = (e, item) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const sectionId = item.href.replace("#", "");

    // Lock scroll-spy during navigation so the pill slides cleanly to target
    isManualClickRef.current = true;
    setActiveTab(item.name);

    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }
    // Release lock once programmatic scroll settles
    clickTimeoutRef.current = setTimeout(() => {
      isManualClickRef.current = false;
    }, 1100);

    const targetHash = sectionId === "home" ? "" : item.href;
    if (isSubPage || location.hash !== targetHash) {
      navigate(`/${targetHash}`);
    } else {
      scrollToTarget(sectionId);
    }
  };

  useEffect(() => {
    // User manual wheel/touch immediately releases click lock
    const handleUserInteraction = () => {
      isManualClickRef.current = false;
    };

    const handleScroll = () => {
      // Check if user is scrolled near the bottom of the page
      const scrollPosition = window.scrollY + window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const isNearBottom = scrollPosition >= documentHeight - 120;

      // When on portfolio/works sub-pages, retain Portfolio active tab and light mode
      if (location.pathname.startsWith("/portfolio") || location.pathname.startsWith("/works")) {
        setIsLightSection(true);
        if (!isManualClickRef.current) {
          setActiveTab("Portfolio");
        }
        return;
      }

      // When on service sub-pages, retain Services active tab and light mode
      if (location.pathname.startsWith("/services")) {
        setIsLightSection(true);
        if (!isManualClickRef.current) {
          setActiveTab("Services");
        }
        return;
      }

      // When on about page, retain About active tab and light mode
      if (location.pathname.startsWith("/about")) {
        setIsLightSection(true);
        if (!isManualClickRef.current) {
          setActiveTab("About");
        }
        return;
      }

      // When on contact page, retain Contact active tab and dark mode
      if (location.pathname.startsWith("/contact")) {
        setIsLightSection(false);
        if (!isManualClickRef.current) {
          setActiveTab("Contact");
        }
        return;
      }

      // Homepage sections in document order (from bottom to top)
      const pageSections = [
        { id: "footer", tab: "Contact" },
        { id: "contact", tab: "Contact" },
        { id: "faq", tab: isDesktop ? "FAQ" : "Contact" },
        { id: "testimonials", tab: isDesktop ? "Testimonials" : "Portfolio" },
        { id: "team", tab: isDesktop ? "Team" : "Portfolio" },
        { id: "portfolio", tab: "Portfolio" },
        { id: "services", tab: "Services" },
        { id: "about", tab: "About" },
      ];

      const triggerPoint = 200; // distance from top of viewport
      let detectedTab = "Home";

      // If user is scrolled down, find the active section from bottom to top
      if (window.scrollY > 80) {
        // If the cosmic footer, contact section, or document bottom is reached, stay on Contact
        const footerEl = document.getElementById("footer");
        const contactEl = document.getElementById("contact");
        const footerReached = footerEl && footerEl.getBoundingClientRect().top <= triggerPoint;
        const contactReached = contactEl && contactEl.getBoundingClientRect().top <= triggerPoint;

        if (footerReached || contactReached || isNearBottom) {
          detectedTab = "Contact";
        } else {
          // Check preceding sections
          for (const section of pageSections) {
            const el = document.getElementById(section.id);
            if (el) {
              const rect = el.getBoundingClientRect();
              if (rect.top <= triggerPoint) {
                detectedTab = section.tab;
                break;
              }
            }
          }
        }
      }

      // Check light section overlap with fixed navbar (top ~24px)
      let lightDetected = false;
      const lightSectionIds = ["about", "portfolio"];
      for (const id of lightSectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 80 && rect.bottom >= 35) {
            lightDetected = true;
            break;
          }
        }
      }

      setIsLightSection(lightDetected);

      if (!isManualClickRef.current) {
        setActiveTab(detectedTab);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleUserInteraction, { passive: true });
    window.addEventListener("touchmove", handleUserInteraction, { passive: true });

    handleScroll(); // Initial check

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleUserInteraction);
      window.removeEventListener("touchmove", handleUserInteraction);
    };
  }, [location.pathname, isDesktop]);

  useEffect(() => () => {
    cancelAnchorScrollRef.current?.();
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
  }, []);

  return (
    <header className="fixed top-3.5 sm:top-6 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-16px)] pointer-events-auto">
      <nav
        ref={navRef}
        aria-label="Main Navigation"
        className={`relative flex items-center justify-center gap-0.5 min-[390px]:gap-1 p-1 sm:p-1.5 rounded-full transition-all duration-500 ${
          lightNav
            ? "bg-white/85 backdrop-blur-3xl backdrop-saturate-200 border border-[#030412]/15 shadow-[0_12px_40px_rgba(0,0,0,0.12),inset_0_1px_0_0_rgba(255,255,255,0.9)]"
            : "bg-[#000422]/80 backdrop-blur-3xl backdrop-saturate-200 border border-white/20 shadow-[0_15px_40px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.4)]"
        }`}
      >
        {indicator && (
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ x: indicator.x, width: indicator.width }}
            style={{ left: 0, top: indicator.top, height: indicator.height }}
            className="absolute z-0 rounded-full overflow-hidden pointer-events-none"
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32, mass: 0.5 }}
          >
            {lightNav ? (
              <div className="absolute inset-0 bg-[#4100F5] rounded-full shadow-[0_2px_10px_rgba(65,0,245,0.35)]" />
            ) : (
              <>
                <div className="absolute inset-0 bg-white/[0.16] backdrop-blur-xl rounded-full border border-white/40 shadow-[inset_0_1.5px_3px_0_rgba(255,255,255,0.8),inset_0_-1.5px_3px_0_rgba(0,0,0,0.3)]" />
                <div className="absolute inset-x-2 sm:inset-x-3 top-[1px] h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent rounded-full opacity-90" />
                <div className="absolute inset-x-2.5 sm:inset-x-4 bottom-[1px] h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent rounded-full opacity-70" />
              </>
            )}
          </motion.div>
        )}
        {navItems.map((item) => {
          const isActive = selectedTab === item.name;
          return (
            <a
              key={item.name}
              href={item.name === "Home" ? "/" : `/${item.href}`}
              onClick={(e) => handleNavClick(e, item)}
              aria-current={isActive ? (isSubPage ? "page" : "location") : undefined}
              className={`${item.desktopOnly ? "hidden lg:flex" : "flex"} relative z-10 items-center justify-center before:absolute before:-inset-y-2.5 before:-inset-x-0.5 before:content-[''] px-[clamp(0.375rem,2vw,1.25rem)] py-1.5 sm:py-2 text-[clamp(0.65625rem,1.2vw,0.875rem)] font-semibold font-heading leading-none rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer select-none ${
                lightNav
                  ? isActive
                    ? "text-white"
                    : "text-slate-700 hover:text-[#030412] hover:bg-[#030412]/[0.05]"
                  : isActive
                  ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                  : "text-slate-300/80 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              <span className="relative z-10">{item.name}</span>
            </a>
          );
        })}
      </nav>
    </header>
  );
}

export default Navbar;
