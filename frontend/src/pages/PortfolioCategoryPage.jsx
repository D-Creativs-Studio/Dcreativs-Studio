import { lazy, Suspense } from "react";
import { useParams, Link } from "react-router-dom";
import { portfolioCategories, getPortfolioByCategory } from "@/data/portfolioData";
import { motion } from "framer-motion";
import { SEO } from "@/components/common/SEO";
import { 
  ArrowLeft, 
  ArrowUpRight, 
  ArrowRight, 
  CheckCircle2,
  Layers,
  Play,
  Send, 
  RefreshCw
} from "lucide-react";

const MotionLink = motion.create(Link);

const Babylon3DCardGrid = lazy(() => import("@/components/ui/Babylon3DCardGrid"));

export function PortfolioCategoryPage() {
  const { categoryId } = useParams();
  const category = getPortfolioByCategory(categoryId);

  // Fallback if category not found
  if (!category) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] text-[#030412] flex flex-col items-center justify-center p-6 text-center">
        <SEO title="Portfolio Category Not Found" description="The requested portfolio category could not be found." noindex />
        <h1 className="type-page-title font-heading font-extrabold mb-4 text-[#4100F5]">Portfolio Category Not Found</h1>
        <p className="text-slate-600 mb-8 max-w-md font-light">
          The requested portfolio category does not exist or has been relocated.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#4100F5] hover:bg-[#5212FF] text-white font-heading font-semibold px-6 py-3 rounded-full transition-all duration-300 shadow-[0_4px_20px_rgba(65,0,245,0.25)]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    );
  }

  // Next and Previous Categories
  const currentIndex = portfolioCategories.findIndex((c) => c.slug === category.slug);
  const prevCategory = portfolioCategories[(currentIndex - 1 + portfolioCategories.length) % portfolioCategories.length];
  const nextCategory = portfolioCategories[(currentIndex + 1) % portfolioCategories.length];

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#030412] pt-24 pb-24 px-4 sm:px-6 lg:px-12 relative overflow-hidden">
      <SEO
        title={`${category.name} — Portfolio`}
        description={category.shortDescription || category.heroSubtitle}
        image={category.image.startsWith("http") ? category.image : `https://dcreativs.com${category.image}`}
      />
      {/* ── Background Subtle Ambient Glows ─────────────────────── */}
      <div className="absolute top-10 left-1/4 w-[600px] h-[600px] rounded-full blur-[180px] bg-[#4100F5]/[0.06] pointer-events-none z-0" />
      <div className="absolute top-1/2 right-10 w-[500px] h-[500px] bg-[#885FFF]/[0.05] rounded-full blur-[160px] pointer-events-none z-0" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-[#4100F5]/[0.04] rounded-full blur-[140px] pointer-events-none z-0" />

      <div className="site-container mx-auto relative z-20">
        {/* ── Top Navigation Bar ────────────────────────────────── */}
        <div className="mb-6 sm:mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.08] pb-4 sm:pb-6">
          <Link
            to="/works"
            className="inline-flex items-center gap-1.5 sm:gap-2 min-h-11 text-xs sm:text-sm font-heading font-semibold text-white bg-[#4100F5] hover:bg-[#5212FF] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full transition-colors duration-300 group"
          >
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 transition-transform group-hover:-translate-x-1" />
            Back to All Work
          </Link>

        </div>

        {/* ── Hero Section ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-20">
          <div className="lg:col-span-7 space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="font-heading text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase text-[#4100F5]"
            >
              {category.category}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="type-page-title font-heading font-extrabold tracking-tight leading-[1.1] text-[#030412]"
            >
              {category.name.split("&")[0]}
              {category.name.includes("&") && (
                <span className="bg-gradient-to-r from-[#4100F5] to-[#885FFF] bg-clip-text text-transparent">
                  & {category.name.split("&")[1]}
                </span>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-slate-600 font-body text-base sm:text-xl leading-relaxed max-w-2xl font-normal"
            >
              {category.heroSubtitle}
            </motion.p>

            {/* Stats Row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-3 gap-4 sm:gap-6 lg:gap-8 pt-5 border-t border-black/[0.08] max-w-xl"
            >
              {category.stats.map((stat, i) => (
                <div key={i} className="min-w-0 space-y-1">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-heading font-extrabold text-[#030412] tracking-tight leading-tight break-words">
                    {stat.value}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#4100F5] font-medium leading-relaxed">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Quick Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="pt-2 flex flex-wrap items-center gap-4"
            >
              <a
                href="#case-studies"
                className="inline-flex items-center gap-2 font-heading font-semibold text-sm px-6 py-3.5 rounded-full bg-[#4100F5] hover:bg-[#5212FF] text-white shadow-[0_8px_25px_rgba(65,0,245,0.25)] hover:shadow-[0_12px_30px_rgba(65,0,245,0.35)] transition-all duration-300"
              >
                <span>{category.slug === "3d-visual-fx" ? "Explore 3D Assets" : "Explore Case Studies"}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              {category.serviceSlug && (
                <Link
                  to={`/services/${category.serviceSlug}`}
                  className="inline-flex items-center gap-2 font-heading font-semibold text-sm px-6 py-3.5 rounded-full bg-[#4100F5] text-white hover:bg-[#5212FF] border border-[#4100F5] shadow-[0_8px_25px_rgba(65,0,245,0.22)] transition-all duration-300 hover:scale-105"
                >
                  <span>Service Capabilities</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
            </motion.div>
          </div>

          {/* Hero Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-3xl overflow-hidden border border-black/10 shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-white group">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-[16/11]">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                <div className="absolute bottom-6 left-6 right-6 backdrop-blur-xl bg-white/90 p-4 rounded-2xl border border-black/10 shadow-lg">
                  <span className="text-xs font-heading font-bold text-[#4100F5] block mb-1">
                    {category.discipline}
                  </span>
                  <p className="text-xs text-slate-700 font-normal">
                    {category.shortDescription}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Case Studies / Babylon.js 3D Asset Cards Grid ─────────────────────────── */}
        <div id="case-studies" className="mb-24 pt-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-heading font-semibold tracking-widest uppercase mb-2 text-[#4100F5]">
                <Layers className="w-4 h-4" />
                {category.slug === "3d-visual-fx" ? "Interactive 3D Production Portfolio" : "Selected Production Work"}
              </div>
              <h2 className="type-section-title font-heading font-extrabold tracking-tight text-[#030412]">
                {category.slug === "3d-visual-fx" ? "Interactive 3D Showroom" : "Featured Case Studies"}
              </h2>
            </div>
            {category.slug !== "3d-visual-fx" && (
              <p className="text-slate-600 text-sm sm:text-base max-w-md font-normal">
                {category.slug === "brand-identity" ? "Explore each identity through its logo, colour palette, typography and applications, slide by slide." : "Click any project to inspect the architecture, metrics, and deliverable breakdown."}
              </p>
            )}
          </div>

          {category.slug === "3d-visual-fx" ? (
            <Suspense
              fallback={
                <div className="w-full py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
                  <RefreshCw className="w-6 h-6 animate-spin text-[#4100F5]" />
                  <span className="text-xs font-heading tracking-widest uppercase">Loading 3D Showroom...</span>
                </div>
              }
            >
              <Babylon3DCardGrid />
            </Suspense>
          ) : category.caseStudies.length === 0 ? (
            <div className="rounded-3xl border border-[#4100F5]/15 bg-white px-6 py-14 text-center sm:px-12 sm:py-20">
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-[#4100F5]">Case studies coming soon</p>
              <h3 className="mx-auto mt-4 max-w-xl font-heading text-2xl font-extrabold tracking-tight text-[#030412] sm:text-4xl">
                We’re preparing our {category.name} work for showcase.
              </h3>
              <p className="mx-auto mt-4 max-w-lg font-body text-base leading-relaxed text-[#030412]/75">
                In the meantime, see how we approach this work or tell us about your project.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {category.serviceSlug && (
                  <Link
                    to={`/services/${category.serviceSlug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#4100F5] hover:bg-[#5212FF] px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-[0_8px_25px_rgba(65,0,245,0.25)] transition-all duration-300"
                  >
                    View the service <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#4100F5] bg-[#4100F5] px-6 py-3.5 font-heading text-sm font-semibold text-white hover:bg-[#5212FF] transition-all duration-300 hover:scale-105"
                >
                  Start a project <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className={`grid grid-cols-1 md:grid-cols-2 ${category.slug === "web-development" ? "lg:grid-cols-2 lg:gap-8" : category.caseStudies.length > 2 ? "lg:grid-cols-3" : ""} gap-6`}>
              {category.caseStudies.map((study, idx) => study.cardImage ? (
                /* Clean card: sharp mobile hero screenshot, label revealed on hover */
                <MotionLink
                  key={study.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  to={`/works/${category.slug}/${study.id}`}
                  aria-label={`View project: ${study.title}`}
                  className="group block rounded-3xl"
                >
                  {/* Phone frame below 1024px, desktop-screen frame from 1024px up */}
                  <div className={`relative aspect-[390/844] ${study.cardImageDesktop ? "lg:aspect-[16/10]" : ""} w-full overflow-hidden rounded-3xl bg-[#EDEDEA]`}>
                    <picture>
                      {study.cardImageDesktop && <source media="(min-width: 1024px)" srcSet={study.cardImageDesktop} />}
                      <img
                        src={study.cardImage}
                        alt={`${study.title} homepage`}
                        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                        loading="lazy"
                      />
                    </picture>

                    {/* Hover-only label (pointer devices) */}
                    <div className="[@media(hover:none)]:hidden">
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      <div className="absolute inset-x-0 bottom-0 p-5 pointer-events-none">
                        <div className="overflow-hidden">
                          <h3 className="translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] text-white text-lg font-heading font-bold tracking-tight leading-tight">
                            {study.type}{study.tag ? ` · ${study.tag}` : ""}
                          </h3>
                        </div>
                        <div className="overflow-hidden mt-1">
                          <p className="translate-y-full group-hover:translate-y-0 transition-transform duration-500 group-hover:delay-75 ease-[cubic-bezier(0.16,1,0.3,1)] text-white/80 text-sm font-body leading-snug">
                            {study.title}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Touch devices can't hover: show the same label quietly beneath */}
                  <div className="hidden [@media(hover:none)]:block mt-4">
                    <h3 className="text-[#030412] text-lg font-heading font-bold tracking-tight leading-tight">{study.type}{study.tag ? ` · ${study.tag}` : ""}</h3>
                    <p className="mt-1 text-slate-600 text-sm font-body">{study.title}</p>
                  </div>
                </MotionLink>
              ) : (
                <MotionLink
                  key={study.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  to={`/works/${category.slug}/${study.id}`}
                  aria-label={`View project: ${study.title}`}
                  className="group relative flex flex-col rounded-3xl bg-white border border-black/[0.08] hover:border-[#4100F5]/40 overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)]"
                >
                  {/* Image Showcase */}
                  <div className={`relative ${category.slug === "motion-video" ? "aspect-video" : "aspect-[16/10]"} w-full overflow-hidden bg-slate-900`}>
                    <img
                      src={study.image}
                      alt={study.imageAlt || study.title}
                      className={`w-full h-full ${study.imageFit === "contain" ? "object-contain" : "object-cover"} ${study.videoOrientation === "portrait" && !study.cardIsLandscape ? "object-[50%_30%]" : ""} group-hover:scale-105 transition-transform duration-700`}
                      loading="lazy"
                    />
                    {study.imageFit !== "contain" && <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />}

                    {/* Play button for video projects */}
                    {study.video && (
                      <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#4100F5] shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:scale-110">
                        <Play className="ml-1 h-6 w-6 fill-current" />
                      </span>
                    )}

                    {/* Top Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                      {/* Tagged projects have words on their covers, so their tag sits above the title instead */}
                      {!study.tag && <span className="px-3 py-1 rounded-full text-[11px] font-heading font-semibold uppercase tracking-wider bg-black/60 text-white backdrop-blur-md border border-white/10">
                        {study.type.split(" ")[0]}
                      </span>}
                      {study.year && <span className="text-xs font-heading text-white/90 bg-black/50 px-2.5 py-1 rounded-full backdrop-blur-sm border border-white/10">
                        {study.year}
                      </span>}
                    </div>

                    {/* Corner Expand Button */}
                    <div className="absolute bottom-4 right-4 w-9 h-9 rounded-full bg-white/90 group-hover:bg-[#4100F5] text-[#030412] group-hover:text-white flex items-center justify-center backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:rotate-45 shadow-md">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-heading font-bold tracking-wider uppercase text-[#4100F5] block mb-1">
                        {study.audience || study.client}{study.tag ? ` · ${study.tag}` : ""}
                      </span>
                      <h3 className="font-heading text-xl font-bold text-[#030412] group-hover:text-[#4100F5] transition-colors mb-3">
                        {study.title}
                      </h3>
                      <p className="font-body text-slate-600 text-sm leading-relaxed mb-6 font-normal line-clamp-3">
                        {study.description}
                      </p>
                    </div>

                    {/* Metrics & Tags */}
                    {study.metrics && <div className="pt-4 border-t border-black/[0.08] space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#030412]">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4100F5]" />
                        <span className="truncate">{study.metrics}</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {study.tags.slice(0, 3).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200/80 text-[11px] text-slate-700 font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                        {study.tags.length > 3 && (
                          <span className="px-2 py-1 text-[11px] text-slate-500 font-heading">
                            +{study.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>}
                  </div>
                </MotionLink>
              ))}
            </div>
          )}
        </div>

        {/* ── Technologies & Stack Bar ──────────────────────────── */}
        <div className="mb-24 p-8 sm:p-10 rounded-3xl bg-white border border-black/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-heading font-semibold uppercase tracking-widest text-slate-600 block mb-1">
                Engineering & Creative Arsenal
              </span>
              <h4 className="font-heading text-xl sm:text-2xl font-bold text-[#030412]">
                {category.technologiesTitle || `Technologies & Tools We Deploy for ${category.name}`}
              </h4>
            </div>

            <div className="flex flex-wrap gap-2 max-w-xl">
              {category.technologies.map((tech, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-xl bg-[#F8F8F6] border border-black/[0.08] text-xs sm:text-sm text-[#030412] font-medium hover:border-[#4100F5]/40 hover:text-[#4100F5] transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Category Switcher Footer ──────────────────────────── */}
        <div className="pt-10 border-t border-black/[0.08] flex flex-col sm:flex-row items-center justify-between gap-6">
          <Link
            to={`/works/${prevCategory.slug}`}
            className="flex items-center gap-3 text-slate-600 hover:text-[#4100F5] transition-colors group"
          >
            <div className="w-11 h-11 rounded-full border border-black/15 flex items-center justify-center group-hover:border-[#4100F5] transition-colors text-[#030412] group-hover:text-[#4100F5]">
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            </div>
            <div className="text-left">
              <span className="text-[11px] font-heading font-semibold tracking-widest text-[#4100F5] block">PREVIOUS DISCIPLINE</span>
              <span className="font-heading text-sm font-bold text-[#030412] group-hover:text-[#4100F5] transition-colors">{prevCategory.name}</span>
            </div>
          </Link>

          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#4100F5] hover:bg-[#5212FF] text-white font-heading font-semibold text-sm transition-colors duration-300 shadow-[0_8px_25px_rgba(65,0,245,0.25)]"
          >
            <Send className="w-4 h-4" />
            <span>Commission a Project</span>
          </Link>

          <Link
            to={`/works/${nextCategory.slug}`}
            className="flex items-center gap-3 text-slate-600 hover:text-[#4100F5] transition-colors group text-right"
          >
            <div>
              <span className="text-[11px] font-heading font-semibold tracking-widest text-[#4100F5] block">NEXT DISCIPLINE</span>
              <span className="font-heading text-sm font-bold text-[#030412] group-hover:text-[#4100F5] transition-colors">{nextCategory.name}</span>
            </div>
            <div className="w-11 h-11 rounded-full border border-black/15 flex items-center justify-center group-hover:border-[#4100F5] transition-colors text-[#030412] group-hover:text-[#4100F5]">
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </div>

    </div>
  );
}

export default PortfolioCategoryPage;
