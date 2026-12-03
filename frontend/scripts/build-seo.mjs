import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seoPages, SITE_NAME, DEFAULT_IMAGE, absoluteUrl, getStructuredData, TEAM_PAGES } from "../src/data/seoData.js";
import { teamMembers } from "../src/data/teamData.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(root, "dist");
const html = await readFile(resolve(output, "index.html"), "utf8");
const escape = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

// Replace the shared app-shell metadata with the actual requested page's metadata.
const shell = html
  .replace(/<title>[\s\S]*?<\/title>/gi, "")
  .replace(/<meta\b[^>]*(?:name=["'](?:title|description|keywords|robots|twitter:[^"']+)["']|property=["']og:[^"']+["'])[^>]*>/gi, "")
  .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, "")
  .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");

// Team names, roles and bios written straight into the HTML, so crawlers see them without running
// JavaScript. React's createRoot replaces this markup with the full page as soon as the app loads.
const teamMarkup = `<section aria-labelledby="prerender-team-heading" style="max-width:72rem;margin:0 auto;padding:4rem 1.5rem;color:rgba(255,255,255,.75);font-family:system-ui,sans-serif">
      <h2 id="prerender-team-heading">The ${escape(SITE_NAME)} team</h2>
      <ul style="list-style:none;padding:0">
${teamMembers.map(member => `        <li><h3>${escape(member.name)}</h3><p>${escape(member.role)}, ${escape(SITE_NAME)}</p>${member.bio ? `<p>${escape(member.bio)}</p>` : ""}</li>`).join("\n")}
      </ul>
    </section>`;

for (const page of seoPages) {
  const title = `${page.title} | ${SITE_NAME}`;
  const url = absoluteUrl(page.path);
  const image = page.image || DEFAULT_IMAGE;
  const metadata = `
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(page.description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${escape(url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escape(SITE_NAME)}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(page.description)}" />
    <meta property="og:url" content="${escape(url)}" />
    <meta property="og:image" content="${escape(image)}" />
    <meta property="og:image:alt" content="${escape(page.name)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${escape(page.description)}" />
    <meta name="twitter:image" content="${escape(image)}" />
    <script id="page-structured-data" type="application/ld+json">${JSON.stringify(getStructuredData(page)).replace(/</g, "\\u003c")}</script>
  `;
  const destination = resolve(output, `.${page.path}`, "index.html");
  await mkdir(dirname(destination), { recursive: true });
  let pageHtml = shell.replace("</head>", `${metadata}</head>`);
  if (TEAM_PAGES.has(page.path)) {
    if (!pageHtml.includes('<div id="root"></div>')) throw new Error('build-seo: <div id="root"></div> not found in dist/index.html');
    pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${teamMarkup}</div>`);
  }
  await writeFile(destination, pageHtml);
}

// Include every valid service, portfolio category, and project; omit invented modification dates.
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${seoPages.map(page => `  <url><loc>${escape(absoluteUrl(page.path))}</loc></url>`).join("\n")}\n</urlset>\n`;
await writeFile(resolve(output, "sitemap.xml"), sitemap);
console.log(`Generated metadata, structured data, and sitemap for ${seoPages.length} pages.`);
