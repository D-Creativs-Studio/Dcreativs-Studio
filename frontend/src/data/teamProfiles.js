import { teamMembers } from "./teamData.js";

// Studio LinkedIn page, shown on a profile until that member's own LinkedIn URL is added
export const STUDIO_LINKEDIN = "https://www.linkedin.com/company/dcreativs";

export const slugify = (value) =>
  value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Each member's profile lives at /team/<slug>, e.g. /team/pleasant-johnson
export const memberSlug = (member) => member.slug || slugify(member.name);
export const memberPath = (member) => `/team/${memberSlug(member)}`;
export const getMemberBySlug = (slug) => teamMembers.find((member) => memberSlug(member) === slug);

// A real profile URL has a path (https://linkedin.com/in/name); bare placeholders such as
// "https://linkedin.com" are ignored.
export const isRealProfileUrl = (link) => {
  try {
    const { protocol, pathname } = new URL(link);
    return protocol === "https:" && pathname.replace(/\/+$/, "").length > 0;
  } catch {
    return false;
  }
};

const LABELS = { linkedin: "LinkedIn", twitter: "X", github: "GitHub", instagram: "Instagram", dribbble: "Dribbble", behance: "Behance", website: "Website", email: "Email" };

/**
 * Social links for a profile page, LinkedIn always first and always present.
 * When the member has no personal LinkedIn yet, the studio's LinkedIn stands in (and says so).
 */
export function getProfileLinks(member) {
  const socials = member.socials || {};
  const personalLinkedIn = isRealProfileUrl(socials.linkedin) ? socials.linkedin : null;
  const links = [
    personalLinkedIn
      ? { key: "linkedin", label: "Connect on LinkedIn", href: personalLinkedIn, personal: true }
      : { key: "linkedin", label: "D’Creativs on LinkedIn", href: STUDIO_LINKEDIN, personal: false },
  ];
  for (const [key, href] of Object.entries(socials)) {
    if (key === "linkedin" || typeof href !== "string") continue;
    if (key === "email" ? /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(href) : isRealProfileUrl(href)) {
      links.push({ key, label: LABELS[key] || key, href, personal: true });
    }
  }
  return links;
}

// Members still missing a personal LinkedIn URL (shown as a reminder in development)
export const membersMissingLinkedIn = () =>
  teamMembers.filter((member) => !isRealProfileUrl(member.socials?.linkedin)).map((member) => member.name);


/**
 * The studio services each member works across, taken from their role and discipline.
 * Keyed by member id so teamData stays simple. Update when someone's role changes.
 */
export const MEMBER_FOCUS = {
  "01": ["web-app-development", "brand-design", "ui-ux-design"], // Co-founder & CEO: full-stack + creative direction
  "02": ["ai-automations", "web-app-development"], //               Co-founder & COO
  "03": ["brand-design", "ui-ux-design", "web-app-development"], // Co-founder & CPO: product, brand identity
  "04": ["social-marketing", "motion-video"], //                    Content Team Lead
  "05": ["web-app-development", "ui-ux-design"], //                 Full-stack developer & UI/UX designer
  "06": ["motion-video", "social-marketing"], //                    Growth & Marketing Lead, video editor
  "07": ["social-marketing"], //                                    Social Media Manager
  "08": ["social-marketing", "ai-automations"], //                  Content Strategist (content + AI workflows)
};

export const isCoFounder = (member) => /co-?founder/i.test(member.role || "");

// Services the member works across, as full service records
export function getFocusServices(member, services) {
  const slugs = MEMBER_FOCUS[member.id] || [];
  return slugs.map((slug) => services.find((service) => service.slug === slug)).filter(Boolean);
}

// Areas without case studies of their own borrow the closest real work (same as the service pages)
const WORK_FALLBACK = {
  "social-marketing": { category: "motion-video", project: "awdec-recap" },
  "ui-ux-design": { category: "web-development", project: "rukus" },
};

/**
 * Projects a member personally worked on, as "category/projectId". These are shown first on
 * their profile, and are never shown as general area work on anyone else's profile.
 */
export const MEMBER_WORK = {
  "01": ["web-development/ikarisshoes", "web-development/the-haven-place"], // Pleasant
  "02": ["web-development/rukus", "web-development/marvel-driving-school"], // Morgan
  "03": ["brand-identity/rukus", "brand-identity/prince-food-foundation", "brand-identity/duk-global-resources"], // Kingsley
};

const ASSIGNED_WORK = new Set(Object.values(MEMBER_WORK).flat());

// One project per member: their own first, otherwise a studio project from their focus areas.
// Projects marked showOnProfiles: false are never used.
export function getStudioWork(member, categories, limit = 1) {
  const slugs = MEMBER_FOCUS[member.id] || [];
  const own = MEMBER_WORK[member.id] || [];
  const picks = [];
  const shown = (category) => (category?.caseStudies || []).filter((p) => p.showOnProfiles !== false);
  const add = (category, project, mine = false) => {
    if (!category || !project) return;
    const key = `${category.slug}/${project.id}`;
    if (!mine && ASSIGNED_WORK.has(key)) return; // someone else's project
    if (!picks.some((p) => p.category.slug === category.slug && p.project.id === project.id)) picks.push({ category, project });
  };
  for (const key of own) {
    const [categorySlug, projectId] = key.split("/");
    const category = categories.find((c) => c.slug === categorySlug);
    add(category, category?.caseStudies.find((p) => p.id === projectId), true);
  }
  for (const pass of [0, 1, 2, 3]) {
    for (const slug of slugs) {
      const own = categories.find((c) => c.serviceSlug === slug && shown(c).length > pass);
      if (own) add(own, shown(own)[pass]);
      else if (pass === 0 && WORK_FALLBACK[slug]) {
        const fb = categories.find((c) => c.slug === WORK_FALLBACK[slug].category);
        add(fb, fb?.caseStudies.find((p) => p.id === WORK_FALLBACK[slug].project));
      }
    }
  }
  return picks.slice(0, limit);
}
