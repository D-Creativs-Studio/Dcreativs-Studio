import { Link } from "react-router-dom";
import { SEO } from "@/components/common/SEO";

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 pb-24 pt-36 text-center">
      <SEO title="Page Not Found" description="This page could not be found. Explore D'Creativs Studio's services and portfolio." noindex />
      <p className="mb-4 font-heading text-sm text-[#C4B5FD]">404</p>
      <h1 className="type-page-title mb-6 font-heading font-bold">Page not found</h1>
      <p className="mb-8 text-slate-400">This link may be incorrect or the page may have moved.</p>
      <Link to="/" className="inline-flex min-h-11 items-center rounded-full bg-[#4100F5] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#5212FF]">Back to home</Link>
    </section>
  );
}
