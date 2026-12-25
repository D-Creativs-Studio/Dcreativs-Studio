import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/* Extra parts of a project page: image sets, a screen-by-screen walkthrough and a clickable prototype. */

const frame = "overflow-hidden rounded-2xl sm:rounded-3xl border border-black/10 bg-white";
const isPhoneShot = (shot) => shot.width < shot.height;

// Opens the picture at full size, so small text in it can be read on a phone
function FullSizeImage({ image, className = "" }) {
  return (
    <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`${image.alt} (opens full size in a new tab)`} className={`block ${className}`}>
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" className="block h-auto w-full" />
    </a>
  );
}

/* Wide pictures run one under another; a set of upright ones sits side by side */
export function ImageSet({ images }) {
  const upright = images.length > 1 && images.every(isPhoneShot);
  return (
    <div className={upright ? "grid gap-5 sm:grid-cols-3 sm:gap-6" : "space-y-5 sm:space-y-8"}>
      {images.map((image) => <FullSizeImage key={image.src} image={image} className={frame} />)}
    </div>
  );
}

const caption = "mt-3 font-body text-sm text-slate-600";

/* Phone apps: a row to swipe through. Desktop apps: a grid, with any phone screen in its own scrolling frame. */
export function ScreenWalkthrough({ screens, title }) {
  if (screens.every(isPhoneShot)) {
    return (
      <ol
        tabIndex={0}
        aria-label={`${title} screens, in order. Scroll sideways to see them all.`}
        className="-mx-4 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] sm:mx-0 sm:scroll-px-0 sm:gap-7 sm:px-0"
      >
        {screens.map((shot, i) => (
          <li key={shot.src} className="w-[15rem] shrink-0 snap-start sm:w-[17rem]">
            <FullSizeImage image={shot} className="overflow-hidden rounded-[1.75rem] border border-black/10 bg-white" />
            <p className={caption}>{i + 1}. {shot.caption}</p>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol className="grid gap-x-6 gap-y-9 lg:grid-cols-2 lg:gap-x-8">
      {screens.map((shot, i) => (
        <li key={shot.src} className="min-w-0">
          {isPhoneShot(shot) ? (
            <div tabIndex={0} aria-label={`${shot.caption}. Scroll inside to see the whole screen.`} className={`${frame} h-[34rem] overflow-y-auto bg-[#EDEDEA] px-6 py-6 [scrollbar-width:thin] lg:aspect-[16/10] lg:h-auto`}>
              <FullSizeImage image={shot} className="mx-auto max-w-[17rem] overflow-hidden rounded-2xl" />
            </div>
          ) : (
            <FullSizeImage image={shot} className={frame} />
          )}
          <p className={caption}>{i + 1}. {shot.caption}</p>
        </li>
      ))}
    </ol>
  );
}

/* Other versions of a film, each at its own shape */
export function FilmCuts({ cuts, title }) {
  return cuts.map((cut) => (
    <figure key={cut.src} className={cut.width > cut.height ? "max-w-3xl" : "max-w-[30rem]"}>
      <video
        src={cut.src}
        poster={cut.poster}
        width={cut.width}
        height={cut.height}
        controls
        playsInline
        loop={cut.loop}
        preload="none"
        aria-label={`${title}, ${cut.label}`}
        className="block h-auto w-full rounded-2xl border border-black/10 bg-black sm:rounded-3xl"
      />
      <figcaption className={caption}>{cut.label}</figcaption>
    </figure>
  ));
}

const button = "inline-flex items-center gap-2 rounded-full bg-[#4100F5] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5212FF]";

/* Runs inside the page on tablets and desktops; on phones it opens in its own tab.
   The sandbox (and the matching rule in vercel.json) keeps it apart from the rest of the site. */
export function PrototypeViewer({ prototype }) {
  return (
    <>
      <div className={`${frame} hidden md:block`}>
        <iframe
          src={prototype.src}
          title={prototype.title}
          loading="lazy"
          sandbox="allow-scripts allow-forms"
          className="block w-full"
          style={{ height: prototype.height }}
        />
      </div>
      <a href={prototype.src} target="_blank" rel="noopener noreferrer" className={`${button} md:mt-5`}>
        <span className="md:hidden">Try the prototype</span>
        <span className="hidden md:inline">Open the prototype in a new tab</span>
        <ArrowUpRight className="h-4 w-4" />
      </a>
    </>
  );
}

export function RelatedProjects({ related }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {related.map(({ category, project }) => (
        <Link
          key={project.id}
          to={`/works/${category.slug}/${project.id}`}
          className="group grid overflow-hidden rounded-3xl border border-black/10 bg-white transition-colors duration-300 hover:border-[#4100F5]/40 sm:grid-cols-2"
        >
          <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" className="aspect-video h-full w-full object-cover" />
          <div className="flex flex-col justify-center gap-2 p-6">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-[#4100F5]">{project.type} · {project.tag}</p>
            <h3 className="flex items-center gap-2 font-heading text-xl font-bold text-[#030412] group-hover:text-[#4100F5]">
              {project.title}<ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}
