import { servicesData } from "./servicesData.js";
import { portfolioCategories } from "./portfolioData.js";
import { teamMembers } from "./teamData.js";
import { memberPath } from "./teamProfiles.js";
import { legalPages } from "./legalData.js";

export const SITE_URL = "https://dcreativs.com";
export const SITE_NAME = "D'Creativs Studio";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
export const absoluteUrl = (value) => new URL(value, `${SITE_URL}/`).href;
export const normalizePath = (value) => value.replace(/\/+$/, "") || "/";

const serviceCopy = {
  "brand-design": ["Brand Identity & Logo Design", "Build a consistent brand with logo design, visual identity, brand guidelines, print design, and packaging from D'Creativs Studio."],
  "web-app-development": ["Website & Web App Development", "Custom business websites, e-commerce stores, web applications, and dashboards. Explore web design and development services from D'Creativs Studio."],
  "ui-ux-design": ["UI/UX Design, Wireframes & Prototyping", "User research, wireframes, interactive prototypes, and design systems for websites and apps. Explore UI/UX design services from D'Creativs Studio."],
  "motion-video": ["Motion Graphics & Video Editing", "Bring your brand to life with motion graphics, video editing, animated logos, social media ads, and product videos from D'Creativs Studio."],
  "3d-visual-fx": ["3D Modeling, Product Renders & Visual Effects", "Explore 3D modeling, product visualization, environment design, and visual effects for marketing and interactive websites from D'Creativs Studio."],
  "social-marketing": ["Social Media & Digital Marketing", "Connect with your audience through content strategy, social media management, and ad creatives. Explore D'Creativs Studio's digital marketing services."],
  "ai-automations": ["AI Integration & Workflow Automation", "Reduce repetitive work with custom AI assistants, chatbots, API integrations, and workflow automation built for your business by D'Creativs Studio."],
};

export const seoPages = [
  { path: "/", title: "Web Development, Branding & Creative Design", description: "D'Creativs Studio is a creative tech agency in Nigeria offering web development, brand identity, UI/UX design, 3D visuals, and AI automation.", name: "Home" },
  { path: "/about", title: "About Our Creative Technology Studio & Team", description: "Meet the D'Creativs Studio team, including co-founders Pleasant Johnson, Morgan Ugonna and Kingsley Okoji, and see how we approach scope, feedback, and handover.", name: "About" },
  { path: "/works", title: "Web Design, Branding & 3D Portfolio", description: "Explore D'Creativs Studio's selected website, branding, UI/UX, motion graphics, 3D, and automation projects. Find inspiration for your next project.", name: "Portfolio" },
  { path: "/contact", title: "Discuss Your Website, Brand or Automation Project", description: "Send a short enquiry to D'Creativs Studio about your website, brand, or automation goals. Budget and timing are optional. Discuss the next steps before committing.", name: "Contact" },
  ...servicesData.map(service => ({
    path: `/services/${service.slug}`,
    // Fall back to the service's own copy so a new service can never crash the site
    title: serviceCopy[service.slug]?.[0] || service.text,
    description: serviceCopy[service.slug]?.[1] || service.subtitle,
    name: service.text,
    image: service.src,
    service: true,
  })),
  ...portfolioCategories.flatMap(category => [
    { path: `/works/${category.slug}`, title: `${category.name} Portfolio`, description: category.shortDescription || category.heroSubtitle, image: absoluteUrl(category.image), name: category.name, parent: "/works" },
    ...(category.caseStudies || []).map(project => ({
      path: `/works/${category.slug}/${project.id}`,
      title: project.seoTitle || `${project.title} | ${category.name}`,
      description: project.metaDescription || project.description,
      image: absoluteUrl(project.image),
      name: project.title,
      parent: `/works/${category.slug}`,
    })),
  ]),
  // One profile page per team member, e.g. /team/pleasant-johnson
  ...teamMembers.map(member => ({
    path: memberPath(member),
    title: `${member.name}, ${member.role}`,
    description: member.bio && member.bio.length > 60 ? member.bio : `${member.name} is ${member.role} at D'Creativs Studio, a creative technology studio for brands, websites, 3D, motion and AI.`,
    ...(member.image ? { image: absoluteUrl(member.image) } : {}),
    name: member.name,
    parent: "/about",
    person: member,
  })),
  ...legalPages.map(({ path, title, description }) => ({ path, title, description, name: title })),
];

const pageMap = new Map(seoPages.map(page => [page.path, page]));
export const getSeoPage = (path) => pageMap.get(normalizePath(path));

// Pages that show the team, so search engines can connect each person's name to the studio.
export const TEAM_PAGES = new Set(["/", "/about"]);
const slugify = (value) => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const personId = (member) => `${SITE_URL}/about#${slugify(member.name)}`;

// Only real profile URLs: bare placeholders like "https://linkedin.com" and email links are left out.
const profileLinks = (socials = {}) =>
  Object.values(socials).filter(link => {
    try {
      const { protocol, pathname } = new URL(link);
      return protocol === "https:" && pathname.replace(/\/+$/, "").length > 0;
    } catch {
      return false;
    }
  });

export function getPersonData(member, organizationId) {
  const sameAs = profileLinks(member.socials);
  return {
    "@type": "Person",
    "@id": personId(member),
    name: member.name,
    ...(member.firstName ? { givenName: member.firstName } : {}),
    jobTitle: member.role,
    description: member.bio,
    ...(member.image ? { image: absoluteUrl(member.image) } : {}),
    ...(member.skills?.length ? { knowsAbout: member.skills } : {}),
    worksFor: { "@id": organizationId },
    url: absoluteUrl(memberPath(member)),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function getStructuredData(page) {
  const url = absoluteUrl(page.path);
  const organization = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/android-chrome-512x512.png`, email: "dcreativs.studio@gmail.com" };
  const graph = [organization,
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, publisher: { "@id": organization["@id"] } },
    { "@type": page.person ? "ProfilePage" : page.path === "/contact" ? "ContactPage" : page.path === "/about" ? "AboutPage" : "WebPage", "@id": `${url}#webpage`, url, name: page.title, description: page.description, isPartOf: { "@id": `${SITE_URL}/#website` }, about: { "@id": organization["@id"] }, ...(page.person ? { mainEntity: { "@id": personId(page.person) } } : {}) },
  ];
  if (TEAM_PAGES.has(page.path)) {
    const founders = teamMembers.filter(member => /co-?founder/i.test(member.role));
    organization.founder = founders.map(member => ({ "@id": personId(member) }));
    organization.employee = teamMembers.map(member => ({ "@id": personId(member) }));
    graph.push(...teamMembers.map(member => getPersonData(member, organization["@id"])));
  }
  if (page.person && !TEAM_PAGES.has(page.path)) graph.push(getPersonData(page.person, organization["@id"]));
  if (page.service) graph.push({ "@type": "Service", "@id": `${url}#service`, name: page.name, description: page.description, url, provider: { "@id": organization["@id"] } });
  if (page.path !== "/") {
    const ancestors = [];
    let parent = page.parent;
    while (parent) { const ancestor = getSeoPage(parent); ancestors.unshift(ancestor); parent = ancestor.parent; }
    const crumbs = [getSeoPage("/"), ...ancestors, page];
    graph.push({ "@type": "BreadcrumbList", itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: absoluteUrl(crumb.path) })) });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
