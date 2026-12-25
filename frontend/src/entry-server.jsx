import { StrictMode } from "react";
import { StaticRouter } from "react-router-dom";
import { prerenderToNodeStream } from "react-dom/static";
import { AppErrorBoundary } from "@/components/common/AppErrorBoundary";
import { AppContent } from "@/App";

/** One page as finished HTML, for scripts/build-seo.mjs. Must match what main.jsx renders. */
export async function renderPage(path) {
  const errors = [];
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <AppErrorBoundary>
        <StaticRouter location={path}>
          <AppContent />
        </StaticRouter>
      </AppErrorBoundary>
    </StrictMode>,
    // Keep every section in place: React would otherwise move large ones behind inline scripts, which our
    // Content Security Policy blocks
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER, onError: (error) => { errors.push(error); } }
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  if (errors.length) throw new Error(`Could not pre-render ${path}`, { cause: errors[0] });
  return html;
}
