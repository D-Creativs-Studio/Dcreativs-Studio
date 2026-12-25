import { Link } from "react-router-dom";
import { SEO } from "@/components/common/SEO";
import { getLegalPage, LEGAL_EMAIL } from "@/data/legalData";

const purpleLink = "font-semibold text-[#4100F5] underline underline-offset-4 hover:text-[#5212FF]";

/* Privacy Policy and Terms of Service: the words live in legalData.js */
export function LegalPage({ path }) {
  const page = getLegalPage(path);
  const other = getLegalPage(path === "/privacy" ? "/terms" : "/privacy");

  return (
    <article className="min-h-screen bg-[#F8F8F6] px-4 pb-24 pt-28 text-[#030412] sm:px-6 sm:pt-36 lg:px-12">
      <SEO title={page.title} description={page.description} />
      <div className="site-container mx-auto">
        <header className="max-w-3xl">
          <h1 className="type-page-title font-heading font-extrabold text-[#4100F5]">{page.title}</h1>
          <p className="mt-4 text-sm text-slate-600">Last updated: {page.updated}</p>
          <p className="mt-6 text-base leading-relaxed text-slate-700 sm:text-xl">{page.intro}</p>
        </header>

        <div className="mt-12 grid gap-12 sm:mt-16 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
          <nav aria-label="On this page" className="self-start rounded-3xl border border-[#4100F5]/15 bg-white p-6 lg:sticky lg:top-28">
            <h2 className="font-heading text-sm font-bold text-[#4100F5]">On this page</h2>
            <ul className="mt-3">
              {page.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="block py-2 text-sm text-slate-700 transition-colors hover:text-[#4100F5] lg:py-1.5">{section.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 max-w-3xl space-y-12">
            {page.sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-28">
                <h2 id={`${section.id}-heading`} className="type-block-title font-heading font-bold text-[#4100F5]">{section.title}</h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700 sm:text-lg">
                  {section.body.map((block) => Array.isArray(block) ? (
                    <ul key={block[0]} className="list-disc space-y-3 pl-6">
                      {block.map((item) => <li key={item} className="pl-2">{item}</li>)}
                    </ul>
                  ) : <p key={block}>{block}</p>)}
                </div>
              </section>
            ))}

            <section id="contact-us" aria-labelledby="contact-us-heading" className="scroll-mt-28 rounded-3xl border border-[#4100F5]/15 bg-white p-6 sm:p-8">
              <h2 id="contact-us-heading" className="type-block-title font-heading font-bold text-[#4100F5]">Contact us</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
                Questions about this page? Email <a href={`mailto:${LEGAL_EMAIL}`} className={`${purpleLink} [overflow-wrap:anywhere]`}>{LEGAL_EMAIL}</a>. You can also read our <Link to={other.path} className={purpleLink}>{other.title}</Link>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
