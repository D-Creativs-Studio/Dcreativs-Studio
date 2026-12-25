import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AppErrorBoundary } from './components/common/AppErrorBoundary.jsx'

// A tab left open across a deploy may ask for a page file that no longer exists: reload once to
// pick up the new version (at most once a minute, so a real failure still shows the error screen).
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('dc_chunk_reload') || 0)
  if (Date.now() - last < 60000) return
  sessionStorage.setItem('dc_chunk_reload', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

// ScrollToTop decides where each page starts. Otherwise a refresh could bring back the old scroll position
// after the page had already gone to the top, opening Home with About halfway over the hero.
window.history.scrollRestoration = 'manual'

const app = (
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>
)

// Public pages arrive as finished HTML: React attaches to it, so nothing is wiped or redrawn.
// Unknown addresses and local development start from an empty page.
const root = document.getElementById('root')
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
