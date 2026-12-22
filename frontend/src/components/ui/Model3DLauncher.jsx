import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Rotate3d } from "lucide-react";

// The Babylon.js viewer is heavy, so it only loads when a visitor opens it
const Babylon3DViewer = lazy(() => import("@/components/ui/Babylon3DViewer"));

/**
 * One 3D model on its own project page: a large preview with a button that opens
 * the full-screen interactive viewer for this model only.
 */
export function Model3DLauncher({ model }) {
  const [open, setOpen] = useState(false);

  // Lock page scroll and close on Escape while the viewer is open
  useEffect(() => {
    if (!open) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <figure className="mb-12 sm:mb-16">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-black/10 bg-[#1a1b22] aspect-[4/3] sm:aspect-[16/9]"
        aria-label={`Open ${model.name} in the interactive 3D viewer`}
      >
        <img
          src={model.image}
          alt={`${model.name} 3D render`}
          className="absolute inset-0 h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/60 to-transparent p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#4100F5] px-6 py-3 font-heading text-sm font-semibold text-white shadow-lg transition-colors group-hover:bg-[#5212FF]">
            <Rotate3d className="h-4 w-4" />
            Explore in 3D
          </span>
        </span>
      </button>
      <figcaption className="mt-3 text-sm text-slate-500">
        Rotate, zoom and inspect the model, its materials and wireframe in the interactive viewer.
      </figcaption>

      {open &&
        createPortal(
          <div style={{ zIndex: 2147483000 }} className="fixed inset-0 h-[100dvh] w-screen overflow-hidden overscroll-none bg-[#191A1E]">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center font-heading text-xs uppercase tracking-widest text-white/60">
                  Loading 3D viewer…
                </div>
              }
            >
              <Babylon3DViewer
                modelUrl={model.file}
                modelName={model.name}
                framingExcludeMeshNames={model.framingExcludeMeshNames}
                environmentUrl={model.environment}
                category={model.category}
                polyCount={model.polyCount}
                description={model.description}
                specs={model.specs}
                tags={model.tags}
                className="h-full w-full"
                onClose={() => setOpen(false)}
              />
            </Suspense>
          </div>,
          document.body
        )}
    </figure>
  );
}

export default Model3DLauncher;
