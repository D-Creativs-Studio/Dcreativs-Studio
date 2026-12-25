import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CodeXml,
  Cpu,
  Clapperboard,
  FileText,
  Images,
  Gem,
  LayoutDashboard,
  Info,
  Lightbulb,
  Link2,
  MousePointerClick,
  Navigation,
  Package,
  Palette,
  PenTool,
  Scissors,
  Shapes,
  Shirt,
  ShoppingBag,
  Smile,
  Smartphone,
  TrendingUp,
  Workflow,
} from "lucide-react";
import { getNextProject, getPortfolioByCategory, getRelatedProjects } from "@/data/portfolioData";
import { models3dCatalog } from "@/data/models3dData";
import { Model3DLauncher } from "@/components/ui/Model3DLauncher";
import { siteWalkthroughs } from "@/data/siteWalkthroughs";
import { SiteWalkthrough } from "@/components/ui/SiteWalkthrough";
import { FilmCuts, ImageSet, PrototypeViewer, RelatedProjects, ScreenWalkthrough } from "@/components/ui/ProjectShowcase";
import { SEO } from "@/components/common/SEO";

// Icon for each project section heading (matched case-insensitively by title)
const sectionIcons = {
  "the problem": CircleAlert,
  "the solution": Lightbulb,
  "design approach": PenTool,
  "interface features": LayoutDashboard,
  "our philosophy": Gem,
  "the collections": ShoppingBag,
  "the digital atelier": Scissors,
  "technical specification": Cpu,
  "a directional identity": Navigation,
  "colour & typography": Palette,
  "brand applications": Package,
  "a character-led brand": Smile,
  "from pattern to apparel": Shirt,
  "brand introduction": Lightbulb,
  "vision & personality": Gem,
  "logo design": PenTool,
  "the meaning behind the mark": Shapes,
  "how it works": Workflow,
  "design and development": CodeXml,
  "business value": TrendingUp,
  "film details": Clapperboard,
};
const iconFor = (title) => sectionIcons[title.trim().toLowerCase()] || FileText;

// Client artwork: no right-click "save image" menu on the presentation images
const blockMenu = (event) => event.preventDefault();

// Brand-purple icon chip used beside section headings
function IconChip({ icon: Icon, size = "md" }) {
  const box = size === "sm" ? "h-7 w-7 rounded-lg" : "h-10 w-10 sm:h-11 sm:w-11 rounded-xl";
  const glyph = size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5";
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center bg-[#4100F5]/10 text-[#4100F5] ${box}`}>
      <Icon className={glyph} strokeWidth={1.9} />
    </span>
  );
}

// Body text: blank lines start a new paragraph, and lines starting with "- " make a bullet list
function BodyText({ children }) {
  const text = "text-slate-700 text-base sm:text-lg leading-relaxed";
  return children.split("\n\n").map((block) =>
    block.startsWith("- ") ? (
      <ul key={block} className={`list-disc pl-6 space-y-3 ${text}`}>
        {block.split("\n").map((line) => <li key={line} className="pl-2">{line.slice(2)}</li>)}
      </ul>
    ) : (
      <p key={block} className={`${text} not-first-of-type:mt-4`}>{block}</p>
    )
  );
}

function TextSection({ section }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 sm:gap-4 font-heading type-block-title font-bold">
        <IconChip icon={iconFor(section.title)} />
        {section.title}
      </h2>
      {section.body && <BodyText>{section.body}</BodyText>}
      {section.steps && (
        <ol className="list-decimal pl-6 space-y-4 text-slate-700 text-base sm:text-lg leading-relaxed">
          {section.steps.map((step) => <li key={step} className="pl-2">{step}</li>)}
        </ol>
      )}
    </section>
  );
}

// A full-width part of the page under its own heading
function WideSection({ id, icon, title, children }) {
  return (
    <section id={id} className="mt-14 scroll-mt-24 sm:mt-20">
      <h2 className="mb-6 flex items-center gap-3 sm:gap-4 font-heading type-block-title font-bold">
        <IconChip icon={icon} />
        {title}
      </h2>
      {children}
    </section>
  );
}

export function ProjectDetailPage() {
  const { categoryId, projectId } = useParams();
  const category = getPortfolioByCategory(categoryId);
  const projectIndex = category?.caseStudies.findIndex((study) => study.id === projectId) ?? -1;
  const project = projectIndex >= 0 ? category.caseStudies[projectIndex] : undefined;
  // Next project in the same category (none after the last one)
  // Next project across the whole portfolio, so every project page leads straight to another one
  const next = project ? getNextProject(category.slug, project.id) : null;
  const related = getRelatedProjects(project?.relatedIds);
  const nextProject = next?.project;
  const nextCategory = next?.category;
  const model = project?.modelId ? models3dCatalog.find((m) => m.id === project.modelId) : undefined;
  // Client websites are shown as a guided walkthrough instead of a link to the live site
  const walkthrough = project && category.slug === "web-development" ? siteWalkthroughs[project.id] : undefined;
  // Full brand deck stays closed until the visitor asks for it (reset per project)
  const [deckOpenFor, setDeckOpenFor] = useState(null);
  const deckOpen = deckOpenFor === `${categoryId}/${projectId}`;
  const setDeckOpen = (toggle) => setDeckOpenFor(toggle(deckOpen) ? `${categoryId}/${projectId}` : null);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] text-[#030412] px-6 pt-36 pb-24">
        <SEO title="Project not found" description="This portfolio project could not be found." />
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading type-page-title font-bold mb-6">Project not found</h1>
          <p className="text-slate-600 mb-8">This project link may be incorrect or no longer available.</p>
          <Link to={category ? `/works/${category.slug}` : "/works"} className="inline-flex items-center gap-2 text-[#4100F5] font-semibold">
            <ArrowLeft className="w-4 h-4" />Back to {category ? category.name : "All Work"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-[#F8F8F6] text-[#030412] px-4 sm:px-6 lg:px-12 pt-28 sm:pt-32 pb-24">
      <SEO
        title={`${project.title} — Project`}
        description={project.description}
        image={project.image.startsWith("http") ? project.image : `https://dcreativs.com${project.image}`}
      />
      <div className="site-container mx-auto">
        <Link to="/works" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#4100F5] mb-10">
          <ArrowLeft className="w-4 h-4" />Back to all work
        </Link>

        <header className="max-w-4xl mb-10 sm:mb-14">
          <p className="text-xs sm:text-sm uppercase tracking-widest font-semibold text-[#4100F5] mb-4">
            {project.type}{project.tag ? ` · ${project.tag}` : ""}{project.year ? ` · ${project.year}` : ""}
          </p>
          <h1 className="font-heading type-page-title font-extrabold mb-6">{project.title}</h1>
          <p className="text-slate-600 text-base sm:text-xl leading-relaxed max-w-3xl">{project.description}</p>
          <div className="flex flex-wrap gap-3 mt-8">
            {project.previewUrl && (
              <a href={project.previewUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.previewLabel || "Live Preview"}: ${project.title} (opens in a new tab)`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4100F5] hover:bg-[#5212FF] text-white text-sm font-semibold transition-colors">
                {project.previewLabel || "Live Preview"}<ArrowUpRight className="w-4 h-4" />
              </a>
            )}
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4100F5] hover:bg-[#5212FF] text-white text-sm font-semibold transition-colors">
              {project.ctaLabel || "Inquire Similar"}<ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {model && <Model3DLauncher key={model.id} model={model} />}

        {walkthrough?.length > 0 && <SiteWalkthrough key={project.id} title={project.client || project.title} pages={walkthrough} />}

        {/* Brand projects: the one-page snapshot, open straight away */}
        {project.miniBrief && (
          <section className="mb-14 sm:mb-20" aria-labelledby="snapshot-heading">
            <h2 id="snapshot-heading" className="mb-6 flex items-center gap-3 sm:gap-4 font-heading type-block-title font-bold">
              <IconChip icon={Palette} />
              The Brand At A Glance
            </h2>
            <figure className="protected-media mx-auto max-w-[760px] overflow-hidden rounded-2xl sm:rounded-3xl border border-black/10 bg-[#0b0b14] shadow-[0_30px_60px_-30px_rgba(3,4,18,0.35)]" onContextMenu={blockMenu}>
              <img
                src={project.miniBrief.src}
                alt={project.miniBrief.alt}
                width={project.miniBrief.width}
                height={project.miniBrief.height}
                decoding="async"
                draggable={false}
                className="block w-full h-auto"
              />
            </figure>
          </section>
        )}

        {/* Mobile & tablet: a second page of the live site, captured at phone size */}
        {project.introImage && !walkthrough && (
          <figure className="mb-12 sm:mb-16 lg:hidden">
            <div className="relative w-full max-w-[420px] mx-auto aspect-[390/844] overflow-hidden rounded-3xl bg-[#EDEDEA] border border-black/10">
              <img
                src={project.introImage}
                alt={project.introImageAlt || project.title}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>
            {project.introImageCaption && (
              <figcaption className="mt-3 max-w-[420px] mx-auto text-sm text-slate-600">{project.introImageCaption}</figcaption>
            )}
          </figure>
        )}

        {/* Desktop: a second page of the live site, captured at desktop size */}
        {project.introImageDesktop && !walkthrough && (
          <figure className="mb-16 hidden lg:block">
            <div className="relative w-full aspect-[16/10] overflow-hidden rounded-3xl bg-[#EDEDEA] border border-black/10">
              <img
                src={project.introImageDesktop}
                alt={project.introImageAlt?.replace("on mobile", "on desktop") || project.title}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>
            {project.introImageCaption && (
              <figcaption className="mt-3 text-sm text-slate-600">{project.introImageCaption.replace("mobile view", "desktop view")}</figcaption>
            )}
          </figure>
        )}

        {/* A vertical film sits to the right of the text on wide screens; everything else runs down the page */}
        <div className={project.videoBesideText ? "lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-14 xl:gap-20" : ""}>
        {/* Video projects: playable film at its true proportions (landscape or vertical reel) */}
        {project.video && (
          <figure className={`mb-12 sm:mb-16 ${project.videoBesideText ? "lg:order-2 lg:sticky lg:top-28 lg:mb-0" : ""}`}>
            <div
              className={`relative mx-auto overflow-hidden rounded-2xl sm:rounded-3xl border border-black/10 bg-black ${
                project.videoBesideText ? "w-full aspect-[9/16] md:max-w-[400px]" : project.videoOrientation === "portrait" ? "w-full max-w-[420px] aspect-[9/16]" : "w-full aspect-video"
              }`}
            >
              <video
                src={project.video}
                poster={project.poster || project.image}
                controls
                controlsList="nodownload"
                playsInline
                loop={project.loop}
                preload={project.poster ? "none" : "metadata"}
                className="absolute inset-0 h-full w-full object-contain"
                aria-label={`${project.title} video`}
              >
                {project.captions && <track kind="captions" src={project.captions} srcLang="en" label="English" />}
              </video>
            </div>
          </figure>
        )}

        <figure className={`mb-12 sm:mb-16 ${project.video || project.introImageDesktop || project.miniBrief || walkthrough || model ? "hidden" : project.introImage ? "hidden lg:block" : ""}`}>
          <img src={project.image} width={project.imageSize?.[0]} height={project.imageSize?.[1]} alt={project.imageAlt || project.title} loading="lazy" decoding="async" className={`block w-full h-auto rounded-2xl sm:rounded-3xl border border-black/10 ${project.imageCaption ? "max-h-[680px] object-contain bg-white" : ""}`} />
          {project.imageCaption && <figcaption className="mt-3 text-sm text-slate-600">{project.imageCaption}</figcaption>}
        </figure>

        <div className={project.videoBesideText ? "min-w-0" : "max-w-4xl"}>
          <div className="min-w-0 space-y-10">
            {project.sections?.map((section) => <TextSection key={section.title} section={section} />)}
            {project.featuresSection && project.video && <TextSection section={project.featuresSection} />}
            {project.highlight && (
              <div className="flex items-start gap-3 p-6 rounded-2xl bg-white border border-black/10">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#4100F5] mt-0.5" />
                <p className="font-semibold leading-relaxed">{project.highlight}</p>
              </div>
            )}
            {project.secondaryCtaLabel && (
              <Link to="/contact" className="inline-flex items-center gap-2 text-[#4100F5] font-semibold underline underline-offset-4">
                {project.secondaryCtaLabel}<ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
        </div>

        {project.process?.length > 0 && <WideSection icon={PenTool} title="Design Process"><ImageSet images={project.process} /></WideSection>}
        {project.screens?.length > 0 && <WideSection icon={Smartphone} title="Screen By Screen">{project.prototype && <p className="-mt-2 mb-6 text-base text-slate-700 md:hidden">These are pictures. <a href="#prototype" className="font-semibold text-[#4100F5] underline underline-offset-4">Try the working prototype</a> to tap the buttons.</p>}<ScreenWalkthrough screens={project.screens} title={project.title} /></WideSection>}
        {project.featuresSection && !project.video && <div className="mt-14 max-w-4xl sm:mt-20"><TextSection section={project.featuresSection} /></div>}
        {project.prototype && <WideSection id="prototype" icon={MousePointerClick} title="Try The Prototype"><PrototypeViewer prototype={project.prototype} /></WideSection>}
        {project.cuts?.length > 0 && <WideSection icon={Clapperboard} title="Another Cut"><FilmCuts cuts={project.cuts} title={project.title} /></WideSection>}
        {project.gallery?.length > 0 && <WideSection icon={Images} title="Gallery"><ImageSet images={project.gallery} /></WideSection>}
        {project.pageNote && (
          <div className="mt-14 flex max-w-4xl items-start gap-3 rounded-2xl border border-black/10 bg-white p-6 sm:mt-20">
            <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#4100F5]" />
            <p className="leading-relaxed text-slate-700">{project.pageNote}</p>
          </div>
        )}
        {related.length > 0 && <WideSection icon={Link2} title="Related Project"><RelatedProjects related={related} /></WideSection>}

        {/* Brand guideline decks: every slide after the cover, in presentation order */}
        {project.slides?.length > 1 && (
          <section className="mt-14 sm:mt-20" aria-labelledby="deck-heading">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl sm:rounded-3xl border border-[#4100F5]/15 bg-white p-6 sm:p-8">
              <div className="min-w-0">
                <h2 id="deck-heading" className="flex items-center gap-3 sm:gap-4 font-heading type-block-title font-bold">
                  <IconChip icon={Shapes} />
                  The Full Brand Presentation
                </h2>
                <p className="mt-2 text-slate-600 text-sm sm:text-base">
                  All {project.slides.length - 1} slides of the {project.client} brand guidelines, from the meaning behind the mark to every application.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeckOpen((open) => !open)}
                aria-expanded={deckOpen}
                aria-controls="deck-slides"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4100F5] hover:bg-[#5212FF] text-white text-sm font-semibold"
              >
                {deckOpen ? "Hide full presentation" : "View full presentation"}
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${deckOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
            {deckOpen && (
            <ol id="deck-slides" className="protected-media mt-6 space-y-4 sm:space-y-6" onContextMenu={blockMenu}>
              {project.slides.slice(1).map((slide) => (
                <li key={slide.src} className="overflow-hidden rounded-xl sm:rounded-2xl border border-black/10 bg-[#EDEDEA] aspect-video">
                  <img
                    src={slide.src}
                    srcSet={`${slide.srcSmall} 800w, ${slide.src} 1600w`}
                    sizes="(min-width: 1536px) 1400px, 100vw"
                    alt={slide.alt}
                    width="1600"
                    height="900"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="block w-full h-full object-cover"
                  />
                </li>
              ))}
            </ol>
            )}
          </section>
        )}

        {project.boardImage && (
          <section className="mt-14 sm:mt-20" aria-label={`${project.client} brand presentation`}>
            <h2 className="mb-6 flex items-center gap-3 sm:gap-4 font-heading type-block-title font-bold">
              <IconChip icon={Shapes} />
              The Identity in Detail
            </h2>
            <figure>
              <img src={project.boardImage} alt={project.boardAlt} loading="lazy" decoding="async" className="block w-full h-auto rounded-2xl border border-black/10" />
              {project.credit && <figcaption className="mt-4 text-sm text-slate-600">{project.credit}</figcaption>}
            </figure>
          </section>
        )}

        {nextProject && (
          <nav aria-label="Next project" className="mt-20 sm:mt-28 pt-10 sm:pt-12 border-t border-black/10">
            <Link
              to={`/works/${nextCategory.slug}/${nextProject.id}`}
              className="group grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_480px] gap-6 lg:gap-12 items-end"
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm uppercase tracking-widest font-semibold text-[#4100F5]">
                  Next project{nextCategory.slug !== category.slug ? ` · ${nextCategory.name}` : ""}
                </p>
                <h2 className="mt-3 flex items-center gap-3 sm:gap-5 font-heading type-section-title font-extrabold text-[#030412] group-hover:text-[#4100F5] transition-colors duration-300">
                  <span className="min-w-0">{nextProject.title}</span>
                  <ArrowRight className="w-8 h-8 sm:w-12 sm:h-12 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2" />
                </h2>
                {nextProject.type && <p className="mt-3 text-slate-600 text-base sm:text-lg">{nextProject.type}{nextProject.tag ? ` · ${nextProject.tag}` : ""}</p>}
              </div>

              <div className={`relative w-full overflow-hidden rounded-3xl bg-[#EDEDEA] border border-black/10 ${nextProject.cardImage ? "aspect-[4/5] sm:aspect-[3/2] lg:aspect-[16/10]" : nextProject.video && nextProject.cardIsLandscape ? "aspect-video" : "aspect-[16/10]"}`}>
                <picture>
                  {nextProject.cardImageDesktop && <source media="(min-width: 1024px)" srcSet={nextProject.cardImageDesktop} />}
                  <img
                    src={nextProject.cardImage || nextProject.image}
                    alt={nextProject.imageAlt || nextProject.title}
                    loading="lazy"
                    className={`absolute inset-0 w-full h-full ${nextProject.imageFit === "contain" && !nextProject.cardImage ? "object-contain" : "object-cover"} object-top transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]`}
                  />
                </picture>
              </div>
            </Link>
          </nav>
        )}
      </div>
    </article>
  );
}
