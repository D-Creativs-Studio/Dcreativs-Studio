import { useParams, Link } from "react-router-dom";
import { getServiceBySlug, servicesData } from "@/data/servicesData";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Layers, Send } from "lucide-react";
import { portfolioCategories } from "@/data/portfolioData";
import { ToolsStackMarquee } from "@/components/ui/tools-stack-marquee";
import { SEO } from "@/components/common/SEO";

// Services without their own case studies borrow the closest real project
const RELATED_WORK_FALLBACK = {
  "social-marketing": { category: "motion-video", project: "awdec-recap" },
  "ui-ux-design": { category: "web-development", project: "rukus" },
};

function getRelatedProject(serviceSlug) {
  const own = portfolioCategories.find((c) => c.serviceSlug === serviceSlug && c.caseStudies.length > 0);
  const fallback = RELATED_WORK_FALLBACK[serviceSlug];
  const category = own || portfolioCategories.find((c) => c.slug === fallback?.category);
  if (!category?.caseStudies.length) return null;
  const project = category.caseStudies.find((p) => p.id === fallback?.project) || category.caseStudies[0];
  return { category, project };
}

// Frame shape per category, matched to the artwork so nothing is cropped or stretched as screens widen
const RELATED_ASPECT = {
  "web-development": "aspect-[16/10]",
  "brand-identity": "aspect-[16/9]",
  "motion-video": "aspect-[16/9]",
  "3d-visual-fx": "aspect-[4/3]",
  "ai-automations": "aspect-[3/2]",
  "ui-ux-design": "aspect-[16/10]",
};

function RelatedProject({ serviceSlug }) {
  const related = getRelatedProject(serviceSlug);
  if (!related) return null;
  const { category, project } = related;
  const image = project.cardImageDesktop || project.image;
  const portrait = project.videoOrientation === "portrait";
  const contain = portrait || project.imageFit === "contain";
  return (
    <section aria-labelledby="related-work-heading" className="mb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-heading font-semibold tracking-widest text-[#4100F5] uppercase">See it in our work</span>
          <h2 id="related-work-heading" className="type-section-title font-heading font-extrabold mt-2 text-[#030412]">A similar project</h2>
        </div>
        <Link to={`/works/${category.slug}`} className="inline-flex min-h-11 items-center gap-1.5 font-heading text-sm font-semibold text-[#4100F5] hover:underline underline-offset-4">
          All {category.name} work <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <Link
        to={`/works/${category.slug}/${project.id}`}
        className="group grid overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-300 hover:border-[#4100F5]/40 hover:shadow-[0_15px_40px_rgba(65,0,245,0.08)] md:grid-cols-2"
      >
        <div className={`relative w-full self-stretch overflow-hidden bg-[#0b0b14] ${RELATED_ASPECT[category.slug] || "aspect-[16/10]"}`}>
          {/* Vertical posters are shown whole, over a blurred copy of themselves */}
          {portrait && <img src={image} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />}
          <img
            src={image}
            alt={project.imageAlt || project.title}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full ${contain && !project.cardImageDesktop ? "object-contain" : "object-cover object-top"} transition-transform duration-700 group-hover:scale-[1.04]`}
          />
        </div>
        <div className="flex flex-col justify-center gap-3 p-6 sm:p-8">
          <span className="text-xs font-heading font-semibold uppercase tracking-widest text-[#4100F5]">{project.type}{project.tag ? ` · ${project.tag}` : ""}</span>
          <h3 className="type-block-title font-heading font-bold text-[#030412] group-hover:text-[#4100F5] transition-colors">{project.title}</h3>
          <p className="font-body text-sm sm:text-base leading-relaxed text-slate-600 line-clamp-3">{project.description}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-[#4100F5]">
            View the project <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </section>
  );
}

export function ServiceDetailPage() {
  const { serviceId } = useParams();

  const service = getServiceBySlug(serviceId);

  // Fallback if slug not found
  if (!service) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] text-[#030412] flex flex-col items-center justify-center p-6 text-center">
        <SEO title="Service Not Found" description="The requested service could not be found." noindex />
        <h1 className="type-page-title font-heading font-extrabold mb-4 text-[#4100F5]">Service Not Found</h1>
        <p className="text-slate-600 mb-8 max-w-md font-light">
          The service you are looking for does not exist or has been relocated.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#4100F5] hover:bg-[#5212FF] text-white font-heading font-semibold px-6 py-3 rounded-full transition-all duration-300 shadow-[0_4px_20px_rgba(65,0,245,0.25)]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Services
        </Link>
      </div>
    );
  }

  // Find next and previous service for seamless navigation
  const currentIndex = servicesData.findIndex((s) => s.slug === service.slug);
  const prevService = servicesData[(currentIndex - 1 + servicesData.length) % servicesData.length];
  const nextService = servicesData[(currentIndex + 1) % servicesData.length];

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#030412] pt-24 pb-20 px-4 sm:px-6 lg:px-12 relative overflow-hidden">
      <SEO
        title={`${service.text} — Service`}
        description={service.subtitle || service.overview}
        image={service.src}
      />
      {/* Background Ambient Glows */}
      <div className="absolute top-20 left-10 w-[600px] h-[600px] bg-[#4100F5]/[0.06] rounded-full blur-[180px] pointer-events-none z-0" />
      <div className="absolute top-1/2 right-10 w-[500px] h-[500px] bg-[#885FFF]/[0.05] rounded-full blur-[160px] pointer-events-none z-0" />

      <div className="site-container mx-auto relative z-10">

        {/* Back to the home page — on every screen size */}
        <div className="mb-8 sm:mb-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 sm:gap-2 min-h-11 text-xs sm:text-sm font-heading font-semibold text-white bg-[#4100F5] hover:bg-[#5212FF] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full transition-colors duration-300 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:-translate-x-1" />
            Back to Home
          </Link>
        </div>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-heading text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase text-[#4100F5]">
              Capabilities &amp; Solutions
            </p>

            <h1 className="type-page-title font-heading font-black text-[#030412]">
              {service.text}
            </h1>

            <p className="text-lg sm:text-xl font-heading font-medium bg-gradient-to-r from-[#4100F5] to-[#885FFF] bg-clip-text text-transparent">
              {service.heroTitle}
            </p>

            <p className="text-slate-600 font-body text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
              {service.overview}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {service.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-heading font-medium bg-white text-slate-700 border border-black/10 shadow-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="pt-4 flex flex-wrap gap-4">
              <a
                href="#inquiry"
                className="inline-flex items-center gap-2 bg-[#4100F5] hover:bg-[#5212FF] text-white font-heading font-semibold px-7 py-3.5 rounded-full shadow-[0_8px_25px_rgba(65,0,245,0.25)] transition-colors duration-300"
              >
                <Send className="w-4 h-4" /> Start a Project
              </a>
            </div>
          </div>

          {/* Hero Banner Image */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border border-black/10 shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-white group">
              <img
                src={service.src}
                alt={service.text}
                className="w-full h-[380px] sm:h-[440px] object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-6 left-6 right-6 backdrop-blur-xl bg-white/90 p-4 rounded-2xl border border-black/10 shadow-lg">
                <span className="text-xs font-heading font-bold text-[#4100F5] block mb-1">D’Creativs Guarantee</span>
                <p className="text-xs text-slate-700 font-normal">Production-grade deliverables backed by dedicated strategic support.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Deliverables Section */}
        <div className="mb-20">
          <div className="mb-10 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-heading font-semibold tracking-widest text-[#4100F5] uppercase mb-2">
              <Layers className="w-4 h-4" /> Key Deliverables
            </div>
            <h2 className="type-section-title font-heading font-extrabold text-[#030412]">
              What You Receive
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 min-[390px]:gap-4 sm:gap-6">
            {service.deliverables.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 min-[390px]:p-4 sm:p-7 md:p-8 rounded-xl sm:rounded-2xl bg-white border border-black/[0.08] hover:border-[#4100F5]/40 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_15px_40px_rgba(65,0,245,0.08)] hover:-translate-y-1 group flex flex-col justify-between"
              >
                <div>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#4100F5]/10 border border-[#4100F5]/20 flex items-center justify-center text-[#4100F5] mb-2.5 sm:mb-4 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <h3 className="text-sm min-[390px]:text-base sm:text-xl font-heading font-bold mb-1 sm:mb-2 text-[#030412] group-hover:text-[#4100F5] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] min-[390px]:text-xs sm:text-sm font-body text-slate-600 leading-snug sm:leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Awwwards-Level Tools & Tech Stack Marquee */}
        {service.tools && (
          <ToolsStackMarquee tools={service.tools} serviceName={service.text} />
        )}

        {/* Workflow & Process */}
        <div className="mb-20">
          <div className="mb-10 text-center">
            <span className="text-xs font-heading font-semibold tracking-widest text-[#4100F5] uppercase">
              Proven Execution
            </span>
            <h2 className="type-section-title font-heading font-extrabold mt-2 text-[#030412]">
              Our 4-Step Process
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 min-[390px]:gap-3.5 sm:gap-6">
            {service.process.map((step, idx) => (
              <div
                key={idx}
                className="relative p-3.5 min-[390px]:p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-white border border-black/[0.08] hover:border-[#4100F5]/40 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  <span className="text-2xl min-[390px]:text-3xl sm:text-4xl font-heading font-black text-[#4100F5]/25 block mb-1.5 sm:mb-3">
                    {step.step}
                  </span>
                  <h4 className="text-sm min-[390px]:text-base sm:text-lg font-heading font-bold mb-1 sm:mb-2 text-[#030412]">
                    {step.title}
                  </h4>
                </div>
                <p className="text-[11px] min-[390px]:text-xs sm:text-xs font-body text-slate-600 leading-snug sm:leading-relaxed font-normal">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Contact / Inquiry CTA Banner */}
        <div id="inquiry" className="p-8 sm:p-12 rounded-3xl bg-[#F8F8F6] bg-gradient-to-r from-[#4100F5]/10 via-[#885FFF]/10 to-[#F8F8F6] border border-[#885FFF]/30 shadow-lg text-center relative overflow-hidden mb-16">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h3 className="type-section-title font-heading font-black text-[#030412]">Ready to elevate with {service.text}?</h3>
            <p className="text-slate-600 font-body text-sm sm:text-base font-normal">
              Tell us what you want to achieve with {service.text.toLowerCase()}.
              We’ll discuss the deliverables, timing, and budget before you decide to proceed.
            </p>
            <div className="pt-4 flex justify-center">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 bg-[#4100F5] hover:bg-[#5212FF] text-white font-heading font-extrabold px-8 py-4 rounded-full transition-all duration-300 shadow-[0_8px_25px_rgba(65,0,245,0.25)]"
              >
                <Send className="w-4 h-4" /> Discuss Your Project
              </Link>
            </div>
          </div>
        </div>

        {/* A matching project from the portfolio */}
        <RelatedProject serviceSlug={service.slug} />

        {/* Next / Previous Service Footer Navigation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-black/[0.08]">
          <Link
            to={`/services/${prevService.slug}`}
            className="flex items-center gap-4 p-4 rounded-2xl bg-[#4100F5]/[0.06] hover:bg-[#4100F5]/[0.12] border border-[#4100F5]/20 transition-all duration-300 group shadow-sm"
          >
            <ArrowLeft className="w-5 h-5 text-[#4100F5] group-hover:-translate-x-1 transition-transform" />
            <div>
              <span className="text-[10px] font-heading font-semibold text-[#4100F5] uppercase tracking-wider block">Previous Service</span>
              <span className="text-sm font-heading font-bold text-[#030412] group-hover:text-[#4100F5] transition-colors">{prevService.text}</span>
            </div>
          </Link>

          <Link
            to={`/services/${nextService.slug}`}
            className="flex items-center justify-end gap-4 p-4 rounded-2xl bg-[#4100F5]/[0.06] hover:bg-[#4100F5]/[0.12] border border-[#4100F5]/20 transition-all duration-300 group text-right shadow-sm"
          >
            <div>
              <span className="text-[10px] font-heading font-semibold text-[#4100F5] uppercase tracking-wider block">Next Service</span>
              <span className="text-sm font-heading font-bold text-[#030412] group-hover:text-[#4100F5] transition-colors">{nextService.text}</span>
            </div>
            <ArrowRight className="w-5 h-5 text-[#4100F5] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
