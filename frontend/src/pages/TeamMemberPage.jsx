import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, Sparkles, Users } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { teamMembers } from "@/data/teamData";
import { servicesData } from "@/data/servicesData";
import { portfolioCategories } from "@/data/portfolioData";
import { getFocusServices, getMemberBySlug, getProfileLinks, getStudioWork, isCoFounder, MEMBER_WORK, memberPath } from "@/data/teamProfiles";

/* ─────────────────────────────────────────────────────────────────
   Team member profile: an editorial page about one person and their
   place at D’Creativs. Deliberately different from the homepage Team
   accordion: dark hero, quote band, "at the studio" facts, the services
   they work across, studio work in those areas, and the rest of the team.
   ───────────────────────────────────────────────────────────────── */

const EASE_OUT = [0.16, 1, 0.3, 1];
const gutter = "px-[clamp(1rem,4vw,5rem)]";
const purpleBtn =
  "inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-full border border-[#4100F5] bg-[#4100F5] px-6 py-3 font-heading text-sm font-semibold text-white shadow-[0_8px_25px_rgba(65,0,245,0.25)] transition-all duration-300 hover:bg-[#5212FF] hover:scale-105";
const eyebrow = "font-heading text-xs font-semibold uppercase tracking-[0.22em]";

/* Brand marks for the social buttons (lucide has no brand icons) */
const icons = {
  linkedin: (
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  ),
  twitter: <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z" />,
  github: (
    <path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.6-4.04-1.6-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .3" />
  ),
  instagram: (
    <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
  ),
};

function SocialIcon({ name }) {
  if (name === "email") return <Mail className="h-4 w-4" aria-hidden="true" />;
  const path = icons[name];
  if (!path) return <ArrowUpRight className="h-4 w-4" aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      {path}
    </svg>
  );
}

function Reveal({ children, delay = 0, className = "", onView = true, as = "div" }) {
  const Tag = motion[as];
  const reduce = useReducedMotion();
  const motionProps = onView
    ? { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "0px 0px -60px 0px" } }
    : { animate: { opacity: 1, y: 0 } };
  return (
    <Tag className={className} initial={reduce ? false : { opacity: 0, y: 26 }} {...motionProps} transition={{ duration: 0.75, delay, ease: EASE_OUT }}>
      {children}
    </Tag>
  );
}

function Portrait({ member, className = "" }) {
  return (
    <div className={`relative overflow-hidden bg-[#1a0f3d] ${className}`}>
      {member.image ? (
        <img
          src={member.image}
          alt={member.name}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover [object-position:var(--focus)] lg:[object-position:var(--focus-wide)]"
          style={{ "--focus": member.imagePosition || "center top", "--focus-wide": member.imagePositionWide || member.imagePosition || "center top" }}
        />
      ) : (
        <div role="img" aria-label={`${member.name} (photo coming soon)`} className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#4100F5] via-[#2a0f8f] to-[#0a0624]">
          <span className="font-heading text-6xl font-extrabold text-white/90">{member.initials}</span>
        </div>
      )}
    </div>
  );
}

export function TeamMemberPage() {
  const { memberSlug } = useParams();
  const member = getMemberBySlug(memberSlug);

  if (!member) {
    return (
      <section className={`${gutter} min-h-screen bg-[#F8F8F6] pt-36 pb-24 text-[#030412]`}>
        <SEO title="Team member not found" description="This team profile could not be found." noindex />
        <div className="site-container mx-auto max-w-3xl">
          <h1 className="type-page-title mb-6 font-heading font-extrabold text-[#4100F5]">Team Member Not Found</h1>
          <p className="mb-8 text-slate-600">This profile link may be incorrect or no longer available.</p>
          <Link to={{ pathname: "/about", hash: "#team" }} className={purpleBtn}>
            <ArrowLeft className="h-4 w-4" /> Meet the team
          </Link>
        </div>
      </section>
    );
  }

  const first = member.firstName;
  const firstPoss = /s$/i.test(first) ? `${first}’` : `${first}’s`; // Martins’, Pleasant’s
  const founder = isCoFounder(member);
  const services = getFocusServices(member, servicesData);
  const work = getStudioWork(member, portfolioCategories);
  // Very long single words (e.g. Chimnaemeiheukwu) get a smaller size so they fit a phone screen
  const longName = Math.max(...member.name.split(/\s+/).map((w) => w.length)) > 12;
  const hasOwnWork = (MEMBER_WORK[member.id] || []).length > 0;
  const links = getProfileLinks(member);
  const [linkedIn, ...otherLinks] = links;
  const others = teamMembers.filter((m) => m.id !== member.id);
  const facts = [
    { label: "Role", value: member.role },
    { label: "Team", value: member.discipline },
    { label: "Position", value: founder ? "Co-founder" : "Core team member" },
    services.length ? { label: "Works across", value: services.map((s) => s.text).join(" · ") } : null,
  ].filter((fact) => fact?.value);

  return (
    <article className="min-h-screen bg-[#F8F8F6] text-[#030412]">
      <SEO
        title={`${member.name}, ${member.role}`}
        description={member.bio || `${member.name} is ${member.role} at D'Creativs Studio.`}
        image={member.image ? `https://dcreativs.com${member.image}` : undefined}
      />

      {/* ── 1. Dark hero: name, role and portrait ───────────────── */}
      <header className={`${gutter} relative overflow-clip bg-[#000422] pt-28 pb-16 text-white sm:pt-36 sm:pb-24 lg:pt-28 lg:pb-20`}>
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-[#4100F5]/30 blur-[140px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-[#885FFF]/15 blur-[130px]" />
        <div className="site-container relative mx-auto">
          <Link
            to={{ pathname: "/about", hash: "#team" }}
            className={`mb-10 lg:mb-8 ${purpleBtn}`}
          >
            <ArrowLeft className="h-4 w-4" /> Back to the team
          </Link>

          {/* Desktop: the portrait stretches to the text column, so its top lines up with the badge
              and its bottom with the buttons, on the same grid columns as the card below */}
          <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-16">
            <Reveal onView={false} className="order-2 min-w-0 lg:order-1 lg:col-span-7 lg:flex lg:flex-col lg:items-start">
              <p className={`${eyebrow} mb-5 inline-flex items-center gap-2 rounded-full bg-[#4100F5]/25 px-4 py-2 text-[#C4B5FD]`}>
                {founder ? <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> : <Users className="h-3.5 w-3.5" aria-hidden="true" />}
                {founder ? "Co-founder of D’Creativs" : "D’Creativs core team"}
              </p>
              <h1 className={`font-heading font-extrabold leading-[1.02] tracking-tight [overflow-wrap:anywhere] ${longName ? "text-[clamp(1.875rem,6.5vw,5.5rem)] lg:text-[clamp(3rem,4.6vw,5rem)]" : "text-[clamp(2.25rem,7vw,6rem)]"} text-white`}>{member.name}</h1>
              <p className="mt-5 font-heading text-xl font-semibold text-[#885FFF] sm:text-2xl">{member.role}</p>
              {member.discipline && <p className="mt-2 font-body text-base text-white/70">{member.discipline}</p>}
              <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
                <a href={linkedIn.href} target="_blank" rel="noopener noreferrer" className={purpleBtn}>
                  <SocialIcon name="linkedin" /> {linkedIn.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <Link to="/contact" className={purpleBtn}>
                  Work with {first} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
            <Reveal onView={false} delay={0.1} className="order-1 lg:order-2 lg:col-span-5 lg:h-full">
              <Portrait member={member} className="mx-auto aspect-[4/5] w-full max-w-sm rounded-[2rem] shadow-[0_40px_80px_-30px_rgba(65,0,245,0.6)] ring-1 ring-white/10 lg:aspect-auto lg:h-full lg:min-h-[24rem] 2xl:min-h-[28rem] lg:max-w-none" />
            </Reveal>
          </div>
        </div>
      </header>

      {/* ── 2. In their words ───────────────────────────────────── */}
      {member.quote && (
        <section aria-label={`${first} in their own words`} className={`${gutter} bg-[#4100F5] py-16 text-white sm:py-24`}>
          <div className="site-container mx-auto">
            <Reveal>
              <p className={`${eyebrow} mb-6 text-[#C4B5FD]`}>In {firstPoss} words</p>
              <blockquote className="max-w-5xl font-heading text-3xl font-bold leading-[1.2] tracking-tight sm:text-5xl">{member.quote}</blockquote>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── 3. Story + at-the-studio facts ──────────────────────── */}
      <section aria-labelledby="story-heading" className={`${gutter} py-20 sm:py-28`}>
        <div className="site-container mx-auto grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <h2 id="story-heading" className="type-section-title font-heading font-extrabold text-[#4100F5]">Meet {first}</h2>
            <p className="mt-6 font-body text-lg leading-relaxed text-[#030412]/80 sm:text-xl">{member.bio}</p>
            {founder && (
              <p className="mt-5 font-body text-base leading-relaxed text-[#030412]/70">
                As a co-founder, {first} helped shape D’Creativs from its beginnings in TechRise Cohort 2, where the founding team brought design, development and marketing together under one studio.
              </p>
            )}
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-3xl border border-[#4100F5]/15 bg-white p-6 shadow-[0_10px_40px_-20px_rgba(65,0,245,0.25)] sm:p-8">
              <h2 className="font-heading text-lg font-bold text-[#4100F5]">At D’Creativs</h2>
              <dl className="mt-5 divide-y divide-[#4100F5]/10">
                {facts.map((fact) => (
                  <div key={fact.label} className="grid grid-cols-[7rem_1fr] gap-3 py-3.5">
                    <dt className="font-heading text-xs font-semibold uppercase tracking-widest text-[#4100F5]">{fact.label}</dt>
                    <dd className="font-body text-sm leading-relaxed text-[#030412]">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 4. What they bring ──────────────────────────────────── */}
      {member.skills?.length > 0 && (
        <section aria-labelledby="skills-heading" className={`${gutter} pb-20 sm:pb-28`}>
          <div className="site-container mx-auto">
            <Reveal>
              <h2 id="skills-heading" className="type-section-title font-heading font-extrabold text-[#4100F5]">What {first} Brings</h2>
            </Reveal>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {member.skills.map((skill, i) => (
                <Reveal key={skill} as="li" delay={i * 0.06}>
                  <div className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-[#4100F5]/15 bg-white p-6 transition-colors hover:border-[#4100F5]/40">
                    <span className="font-heading text-3xl font-extrabold text-[#4100F5]/25">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-heading text-lg font-bold leading-snug text-[#030412]">{skill}</span>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ── 5. Where they fit in the studio ─────────────────────── */}
      {services.length > 0 && (
        <section aria-labelledby="areas-heading" className={`${gutter} bg-[#000422] py-20 text-white sm:py-28`}>
          <div className="site-container mx-auto">
            <Reveal>
              <p className={`${eyebrow} mb-4 text-[#C4B5FD]`}>Where {first} fits in</p>
              <h2 id="areas-heading" className="type-section-title font-heading font-extrabold text-[#885FFF]">{firstPoss} Areas At D’Creativs</h2>
            </Reveal>
            <div className={`mt-10 grid gap-5 ${services.length > 2 ? "lg:grid-cols-3" : ""} sm:grid-cols-2`}>
              {services.map((service, i) => (
                <Reveal key={service.slug} delay={i * 0.08}>
                  <Link to={`/services/${service.slug}`} className="group block h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] transition-colors hover:border-[#885FFF]/60">
                    <div className="aspect-[16/9] overflow-hidden bg-[#1a0f3d]">
                      <img src={service.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                    <div className="p-6">
                      <h3 className="flex items-center justify-between gap-3 font-heading text-xl font-bold text-white group-hover:text-[#C4B5FD]">
                        {service.text}
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-[#885FFF] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                      </h3>
                      {service.tags?.length > 0 && <p className="mt-2 font-body text-sm text-white/65">{service.tags.slice(0, 3).join(" · ")}</p>}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 6. Studio work in their areas ───────────────────────── */}
      {work.length > 0 && (
        <section aria-labelledby="work-heading" className={`${gutter} py-20 sm:py-28`}>
          <div className="site-container mx-auto">
            <Reveal>
              <h2 id="work-heading" className="type-section-title font-heading font-extrabold text-[#4100F5]">{hasOwnWork ? `${firstPoss} Work` : `Studio Work In ${firstPoss} Areas`}</h2>
              <p className="mt-4 max-w-2xl font-body text-base leading-relaxed text-[#030412]/70">{hasOwnWork ? `Projects ${first} worked on at D’Creativs, plus selected studio work from the same disciplines.` : `Selected D’Creativs projects from the disciplines ${first} works across.`}</p>
            </Reveal>
            <div className={`mt-10 grid gap-6 sm:grid-cols-2 ${work.length > 2 ? "lg:grid-cols-3" : ""}`}>
              {work.map(({ category, project }, i) => (
                <Reveal key={`${category.slug}-${project.id}`} delay={i * 0.08}>
                  <Link to={`/works/${category.slug}/${project.id}`} className="group block h-full overflow-hidden rounded-3xl border border-black/[0.08] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#4100F5]/40 hover:shadow-[0_20px_45px_rgba(65,0,245,0.1)]">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0b0b14]">
                      <img
                        src={project.cardImageDesktop || project.image}
                        alt={project.imageAlt || project.title}
                        loading="lazy"
                        decoding="async"
                        className={`absolute inset-0 h-full w-full ${project.imageFit === "contain" ? "object-contain" : "object-cover object-top"} transition-transform duration-700 group-hover:scale-105`}
                      />
                    </div>
                    <div className="p-6">
                      <p className="font-heading text-xs font-semibold uppercase tracking-widest text-[#4100F5]">{category.name}</p>
                      <h3 className="mt-2 font-heading text-lg font-bold text-[#030412] group-hover:text-[#4100F5]">{project.title}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 7. Connect ──────────────────────────────────────────── */}
      <section aria-labelledby="connect-heading" className={`${gutter} pb-20 sm:pb-28`}>
        <div className="site-container mx-auto">
          <Reveal>
            <div className="relative overflow-clip rounded-[2rem] bg-[#000422] p-8 text-white sm:p-12">
              <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#4100F5]/45 blur-[90px]" />
              <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <h2 id="connect-heading" className="type-section-title font-heading font-extrabold text-white">Connect With {first}</h2>
                  <p className="mt-3 max-w-xl font-body text-base text-white/80">
                    Follow {firstPoss} work, or start a project with {first} and the D’Creativs team.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {[linkedIn, ...otherLinks].map((link) => (
                    <a
                      key={link.key}
                      href={link.href}
                      {...(link.key === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      className={purpleBtn}
                    >
                      <SocialIcon name={link.key} /> {link.label}
                    </a>
                  ))}
                  <Link to="/contact" className={purpleBtn}>
                    Start a project <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 8. The rest of the team ─────────────────────────────── */}
      <section aria-labelledby="others-heading" className={`${gutter} border-t border-[#4100F5]/10 py-20 sm:py-24`}>
        <div className="site-container mx-auto">
          <h2 id="others-heading" className="type-block-title font-heading font-bold text-[#4100F5]">Meet The Rest Of The Team</h2>
          <ul className="-mx-[clamp(1rem,4vw,5rem)] mt-8 flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,5rem)] gap-4 overflow-x-auto px-[clamp(1rem,4vw,5rem)] pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
            {others.map((other) => (
              <li key={other.id} className="w-36 shrink-0 snap-start lg:w-auto">
                <Link to={memberPath(other)} className="group block">
                  <Portrait member={other} className="aspect-[3/4] rounded-2xl transition-transform duration-500 group-hover:-translate-y-1" />
                  <p className="mt-3 font-heading text-sm font-bold leading-snug text-[#030412] group-hover:text-[#4100F5]">{other.name.split(" ").slice(0, 2).join(" ")}</p>
                  <p className="mt-0.5 font-body text-xs leading-snug text-[#4100F5]">{other.role}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}

export default TeamMemberPage;
