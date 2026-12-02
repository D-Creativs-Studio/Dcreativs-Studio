# Launch & handoff

Everything needed to take the D'Creativs website live, plus a record of the security
review done before launch (December 2026).

## How the site runs

| Part | Where | What it does |
| --- | --- | --- |
| Website | `frontend/` on Vercel (project root: `frontend`) | React + Vite static site |
| Contact API | `frontend/api/contact.js` (Vercel serverless function) | Validates enquiries, saves them to Google Sheets, emails the team and the client |
| Lead sheet | Google Apps Script, `docs/google-sheets-leads/Code.gs` | Appends each enquiry to the "Leads" sheet |
| Django | `Backend/` | Empty scaffold (admin only). **Not used by the website.** Not needed for launch |

The root `api/contact.js` and root `vercel.json` are copies kept identical to the ones in
`frontend/`, in case the Vercel project root is ever set to the repository root.

## Launch steps

1. **Google Sheet**: follow `docs/google-sheets-leads/README.md` (about 5 minutes). Set
   `SHARED_SECRET` in the script.
2. **Vercel > Settings > Environment Variables (Production)**:

   | Name | Value |
   | --- | --- |
   | `LEADS_SHEET_URL` | Apps Script web app URL (ends in `/exec`) |
   | `LEADS_SHEET_TOKEN` | Same value as `SHARED_SECRET` in the script |
   | `RESEND_API_KEY` | From resend.com (optional but recommended: sends emails) |
   | `FROM_EMAIL` | A sender on a domain verified in Resend, e.g. `D'Creativs Studio <hello@dcreativs.com>` |
   | `STUDIO_INBOX_EMAIL` | `dcreativs.studio@gmail.com` |
   | `ALLOWED_ORIGINS` | `https://dcreativs.com,https://www.dcreativs.com` |

   At least one of `LEADS_SHEET_URL` or `RESEND_API_KEY` must be set. Without either, the
   live form shows an error and asks visitors to email you; it never pretends to send.
3. **Vercel Firewall** (recommended): add a rate-limit rule for `/api/contact`, e.g. 10
   requests per 10 minutes per IP. The function has its own limit (5 per 10 minutes per IP),
   but that one is per server instance.
4. **Open the site**: in `frontend/src/App.jsx` set `COMING_SOON_ACTIVE = false`, commit,
   and deploy.
5. **Smoke test on the live domain**: send one enquiry from `/contact`, then check the
   Leads sheet and both inboxes.

## Security review

| # | Step | Status |
| --- | --- | --- |
| 1 | Remove `X-Powered-By`, hide server version | Static site and function send no `X-Powered-By`. Vercel always adds `Server: Vercel` (no version; cannot be removed). Django strips `Server`/`X-Powered-By` from its responses (`core/middleware.py`). If Django is ever deployed, the WSGI server (e.g. gunicorn) adds its own `Server` header after Django; put it behind a proxy that hides it (nginx: `server_tokens off;` and `proxy_hide_header Server;`) |
| 2 | Hide API keys | All keys are server-side env vars read only by the function. Nothing uses a `VITE_` prefix, and the built JavaScript contains no secrets. The Sheets URL never reaches the browser |
| 3 | Check environment variables | `.env*` files are git-ignored; only `.env.example` templates are committed, with empty placeholders. Django refuses to start in production without `DJANGO_SECRET_KEY` |
| 4 | Protect admin routes | The website has no admin. Django admin is only mounted at a private `DJANGO_ADMIN_PATH` (404 at `/admin/`), requires a staff login, and is HTTPS-only |
| 5 | Proper authentication | Django session auth with secure, HttpOnly, SameSite cookies, 8-hour sessions, CSRF protection, 12+ character passwords. The "coming soon" passcode is a soft gate only: it compares a SHA-256 hash in the browser, so treat it as a curtain, not access control |
| 6 | Least privilege | The API exposes one action (send an enquiry) and returns no data. The Apps Script only appends rows (no read endpoint) and checks a shared secret. Django admin checks per-model permissions; give staff accounts only what they need |
| 7 | Sanitise forms / XSS | Server-side: every field reduced to capped plain text (control characters removed, strict email pattern, max lengths). Emails HTML-escape all values. Sheet cells are stored as text (formula injection blocked). React escapes all output and there is no `dangerouslySetInnerHTML`. CSP blocks inline and third-party scripts |
| 8 | Rate limiting | 5 enquiries per IP per 10 minutes (`429` + `Retry-After`), bounded memory, real client IP from Vercel. Add the Firewall rule in launch step 3 for a global limit |
| 9 | Secure API endpoints & CORS | POST only, JSON only (`415` otherwise), same-origin or `ALLOWED_ORIGINS` only (`403`), no CORS headers (browsers block cross-site reads), `no-store` caching, generic error messages (details only in logs) |
| 10 | Security headers | Content-Security-Policy, HSTS (1 year, subdomains), `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP. The CSP was tested on all pages, the 3D viewer, video and Analytics with zero violations |
| 11 | Debug mode off | Django `DEBUG` defaults to off; production builds have no source maps; dev-only previews are gated by `import.meta.env.DEV` |
| 12 | Update dependencies | `npm update` within safe ranges; `npm audit`: **0 vulnerabilities** (was 1 critical, 2 high, 3 moderate). Python: `pip-audit` clean |
| 13 | Remove unused packages | Removed `@gsap/react`, `@tsparticles/react`, `@tsparticles/slim`, `dotted-map`, `eslint-plugin-prettier`, `djangorestframework` |
| 14 | Exposed files | Removed 54 unused original images (about 25 MB) from `public/`. No `.env`, source maps, backups or database files are deployed. `/api/*` is `noindex` |
| 15 | Secure the database | SQLite is local-only (git-ignored). Production Postgres settings require TLS (`sslmode=require`) and credentials from env. Lead data lives in the Google Sheet: keep it shared only with the team |
| 16 | Hash passwords properly | Argon2id first (OWASP recommendation), with PBKDF2 kept so older hashes still verify and upgrade on next login |
| 17 | Git history for leaked secrets | Scanned all commits. Only finding: Django's original `SECRET_KEY` (an auto-generated dev key). It is no longer used (rotated to an env var), so it grants nothing. No API keys, tokens or private keys were ever committed |
| 18 | Full audit | `npm audit`, `pip-audit`, `manage.py check --deploy` (only note: HSTS preload, deliberately off because the preload list is hard to leave), ESLint (0 errors), API test suite (11 cases), CSP crawl of all pages |

### Still to decide

- **HSTS preload**: only add `preload` (and `SECURE_HSTS_PRELOAD`) once every subdomain of
  dcreativs.com is permanently HTTPS.
- **Kingsley Okoji's photo** is in `public/team/` but not shown on the site (`image: null`).
  Either use it or delete it.
