/**
 * Serverless Contact API Handler for D'Creativs Studio
 * Vercel Serverless Function & Vite dev middleware compatible (pure Node.js / zero backend hosting).
 *
 * Dispatches:
 * 1. Studio Notification -> dcreativs.studio@gmail.com (with reply-to set to client's email)
 * 2. Client Confirmation -> client's email (designed dark-mode editorial confirmation)
 *
 * Strict Project Rules:
 * - ZERO emojis
 * - NO generic pill badges with status dots
 */

// In-memory rate limiter, per client IP (per server instance; resets on cold start).
// For a hard, global limit also add a Vercel Firewall rate-limit rule for /api/contact.
const ipRateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_TRACKED_CLIENTS = 5000;

function isRateLimited(ip) {
  const now = Date.now();
  // Drop expired entries so the map can't grow without bound
  if (ipRateLimitMap.size > MAX_TRACKED_CLIENTS) {
    for (const [key, record] of ipRateLimitMap) {
      if (now - record.firstRequest > RATE_LIMIT_WINDOW_MS) ipRateLimitMap.delete(key);
    }
    if (ipRateLimitMap.size > MAX_TRACKED_CLIENTS) ipRateLimitMap.clear();
  }
  const record = ipRateLimitMap.get(ip);
  if (!record || now - record.firstRequest > RATE_LIMIT_WINDOW_MS) {
    ipRateLimitMap.set(ip, { count: 1, firstRequest: now });
    return false;
  }
  if (record.count >= MAX_REQUESTS_PER_WINDOW) return true;
  record.count += 1;
  return false;
}

// The real client IP. On Vercel, x-real-ip / x-forwarded-for are set by the platform.
function getClientIp(req) {
  const real = req.headers['x-real-ip'];
  if (typeof real === 'string' && real) return real.trim();
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'local';
}

// Only accept submissions from this site (same host) or an explicitly allowed origin.
// Requests without an Origin header (server-to-server, curl) are still rate limited and validated.
function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  let originHost;
  try { originHost = new URL(origin).host; } catch { return false; }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (host && originHost === host) return true;
  const allowed = String(process.env.ALLOWED_ORIGINS || 'https://dcreativs.com,https://www.dcreativs.com')
    .split(',').map((o) => o.trim()).filter(Boolean);
  return allowed.includes(origin);
}

// Plain text only: strings are trimmed, control characters removed (except new lines and tabs
// in long text), and length capped. Anything that is not a string becomes ''.
function cleanText(value, maxLength, { multiline = false } = {}) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex -- removing control characters is the point
  const pattern = multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, ' ').trim().slice(0, maxLength);
}

const EMAIL_PATTERN = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

// Basic HTML escaping to prevent injection in generated email templates
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Builds the designed confirmation email HTML for the client
 * Adheres strictly to: NO emojis, NO pill badges with status dots.
 */
function buildClientConfirmationHtml({ name, company, services, budget, timeline }) {
  const safeName = escapeHtml(name);
  const safeCompany = escapeHtml(company || 'Independent');
  const safeServices = escapeHtml(Array.isArray(services) ? services.join(', ') : services);
  const safeBudget = escapeHtml(budget);
  const safeTimeline = escapeHtml(timeline);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Brief Transmitted - D'Creativs Studio</title>
</head>
<body style="margin: 0; padding: 0; background-color: #000422; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #000422; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #080C2C; border: 1px solid rgba(136, 95, 255, 0.25); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 50px rgba(0, 4, 34, 0.9);">
          
          <!-- Header Banner -->
          <tr>
            <td style="padding: 36px 40px 24px 40px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: linear-gradient(180deg, rgba(65, 0, 245, 0.15) 0%, rgba(8, 12, 44, 0) 100%);">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <p style="margin: 0 0 6px 0; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #885FFF; font-weight: 700; font-family: monospace;">
                      D'CREATIVS STUDIO
                    </p>
                    <h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; color: #FFFFFF; line-height: 1.2;">
                      Brief Transmitted
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 40px 28px 40px;">
              <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #CBD5E1;">
                Hello <strong style="color: #FFFFFF;">${safeName}</strong>,
              </p>
              <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.6; color: #94A3B8;">
                Thank you for reaching out to D'Creativs Studio. We have received your enquiry and will follow up to discuss your goals, the scope, and next steps. Sending an enquiry does not commit you to a project.
              </p>

              <!-- Brief Snapshot Card -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 14px; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 16px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #885FFF; font-weight: 700; font-family: monospace;">
                      Transmitted Scope
                    </p>

                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #94A3B8; border-bottom: 1px solid rgba(255, 255, 255, 0.06); width: 38%;">Client</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #FFFFFF; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.06); text-align: right;">${safeName} ${company ? `(${safeCompany})` : ''}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #94A3B8; border-bottom: 1px solid rgba(255, 255, 255, 0.06);">Disciplines</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #FFFFFF; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.06); text-align: right;">${safeServices}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #94A3B8; border-bottom: 1px solid rgba(255, 255, 255, 0.06);">Budget Range</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #C4B5FD; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.06); text-align: right;">${safeBudget}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #94A3B8; border-bottom: 1px solid rgba(255, 255, 255, 0.06);">Target Timeline</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #FFFFFF; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.06); text-align: right;">${safeTimeline}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; font-size: 13px; color: #94A3B8;">Turnaround SLA</td>
                        <td style="padding: 8px 0; font-size: 13px; color: #34D399; font-weight: 600; text-align: right;">Guaranteed Reply &lt; 24 hrs</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Note -->
              <p style="margin: 0 0 24px 0; font-size: 13px; line-height: 1.6; color: #94A3B8;">
                If you have additional attachments, architecture diagrams, or NDA documents to share prior to our call, simply reply directly to this email.
              </p>

              <!-- CTA Button -->
              <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius: 9999px; background: linear-gradient(135deg, #4100F5 0%, #885FFF 100%);">
                    <a href="https://dcreativs.com" target="_blank" style="display: inline-block; padding: 12px 28px; font-size: 13px; font-weight: 700; color: #FFFFFF; text-decoration: none; border-radius: 9999px; letter-spacing: 0.02em;">
                      Visit D'Creativs Studio
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #04071E; border-top: 1px solid rgba(255, 255, 255, 0.06); text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 12px; color: #64748B;">
                D'Creativs Studio — Built to be noticed
              </p>
              <p style="margin: 0; font-size: 11px; color: #475569;">
                Confidential project inquiry confirmation. dcreativs.studio@gmail.com
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Builds the notification email HTML for the D'Creativs internal team
 */
function buildStudioNotificationHtml({ name, company, email, phone, services, budget, timeline, message, ip }) {
  const safeName = escapeHtml(name);
  const safeCompany = escapeHtml(company || 'Not specified');
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone || 'Not specified');
  const safeServices = escapeHtml(Array.isArray(services) ? services.join(', ') : services);
  const safeBudget = escapeHtml(budget);
  const safeTimeline = escapeHtml(timeline);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>New Project Inquiry - ${safeName}</title>
</head>
<body style="margin: 0; padding: 24px; background-color: #0b0e2b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #FFFFFF;">
  <div style="max-width: 650px; margin: 0 auto; background-color: #12173d; border: 1px solid rgba(136, 95, 255, 0.3); border-radius: 16px; padding: 32px;">
    
    <div style="border-bottom: 1px solid rgba(255, 255, 255, 0.1); padding-bottom: 16px; margin-bottom: 24px;">
      <p style="margin: 0 0 4px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: #885FFF; font-family: monospace; font-weight: 700;">
        NEW INCOMING BRIEF
      </p>
      <h2 style="margin: 0; font-size: 24px; color: #FFFFFF;">${safeName} — ${safeCompany}</h2>
      <p style="margin: 6px 0 0 0; font-size: 14px; color: #94A3B8;">Budget: <strong style="color: #C4B5FD;">${safeBudget}</strong> | Timeline: <strong style="color: #FFFFFF;">${safeTimeline}</strong></p>
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;">
      <tr>
        <td style="padding: 8px 0; color: #94A3B8; width: 30%;">Contact Email:</td>
        <td style="padding: 8px 0; color: #FFFFFF;"><a href="mailto:${safeEmail}" style="color: #C4B5FD; text-decoration: none;">${safeEmail}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #94A3B8;">Phone / WhatsApp:</td>
        <td style="padding: 8px 0; color: #FFFFFF;">${safePhone}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #94A3B8;">Company:</td>
        <td style="padding: 8px 0; color: #FFFFFF;">${safeCompany}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #94A3B8;">Disciplines:</td>
        <td style="padding: 8px 0; color: #FFFFFF;">${safeServices}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #94A3B8;">Sender IP:</td>
        <td style="padding: 8px 0; color: #64748B; font-family: monospace; font-size: 12px;">${escapeHtml(ip || 'Unknown')}</td>
      </tr>
    </table>

    <div style="background-color: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <p style="margin: 0 0 8px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #885FFF; font-weight: 700; font-family: monospace;">
        Project Vision & Brief
      </p>
      <div style="font-size: 14px; line-height: 1.6; color: #E2E8F0;">
        ${safeMessage}
      </div>
    </div>

    <div style="text-align: left;">
      <a href="mailto:${safeEmail}?subject=Re: Your Project Inquiry with D'Creativs Studio" style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #4100F5 0%, #885FFF 100%); color: #FFFFFF; font-size: 13px; font-weight: 700; text-decoration: none; border-radius: 9999px;">
        Reply Directly to ${safeName}
      </a>
    </div>

  </div>
</body>
</html>`;
}

/**
 * Sends an email via Resend API (HTTP fetch, no heavy dependencies)
 */
async function sendViaResend({ apiKey, from, to, subject, html, reply_to }) {
  const payload = {
    from,
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
  };

  if (reply_to) {
    payload.reply_to = reply_to;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Resend error: HTTP ${response.status}`);
  }
  return data;
}

/**
 * Google Sheets lead capture.
 * Forwards each enquiry to the team's Apps Script web app (docs/google-sheets-leads/Code.gs),
 * which appends a row to the "Leads" sheet. Sent server-to-server as form fields, because the
 * script reads e.parameter; this also avoids Google's redirect/CORS handling in the browser.
 * Returns true only when the script confirms the row was saved ({ ok: true }).
 */
async function saveLeadToSheet(url, lead) {
  const form = new URLSearchParams({
    reference: lead.reference,
    type: 'Inquiry',
    name: lead.name,
    email: lead.email,
    // The sheet requires a phone and consent; the website form keeps phone optional
    phone: lead.phone || 'Not provided',
    business: lead.company,
    service: lead.services.join(', '),
    scope: lead.message,
    budget: lead.budget,
    timeline: lead.timeline,
    consent: 'Submitted the website enquiry form to be contacted about this project',
  });
  // Optional shared secret, matched by SHARED_SECRET in the Apps Script
  if (process.env.LEADS_SHEET_TOKEN) form.set('token', process.env.LEADS_SHEET_TOKEN);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'follow', // Apps Script answers via a redirect to script.googleusercontent.com
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok !== true) {
    throw new Error(`Leads sheet did not accept the enquiry (HTTP ${response.status})`);
  }
  return true;
}

// Short, unique reference for each enquiry (also lets the sheet ignore duplicate submissions)
function makeReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DC-${stamp}-${random}`;
}

/**
 * Main Request Handler
 */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Allow only POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // JSON only (also stops plain cross-site HTML form posts)
  const contentType = String(req.headers['content-type'] || '');
  if (!contentType.toLowerCase().includes('application/json')) {
    return res.status(415).json({ error: 'Unsupported content type.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      if (body.length > 20000) return res.status(413).json({ error: 'Your message is too long.' });
      try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'Invalid request.' }); }
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Invalid request.' });
    }

    // Honeypot spam trap check: silently acknowledge if a bot filled the hidden input
    if (body.website_trap) {
      return res.status(200).json({ success: true, message: 'Transmitted successfully' });
    }

    // IP Rate Limiting
    const clientIp = getClientIp(req);
    if (isRateLimited(clientIp)) {
      res.setHeader('Retry-After', String(RATE_LIMIT_WINDOW_MS / 1000));
      return res.status(429).json({
        error: 'Too many submissions from this connection. Please wait 10 minutes before submitting again.',
      });
    }

    // Validation and sanitising: every field is reduced to capped plain text
    const name = cleanText(body.name, 120);
    const email = cleanText(body.email, 254);
    const message = cleanText(body.message, 5000, { multiline: true });
    if (!name) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!message) {
      return res.status(400).json({ error: 'Please provide a brief description of your project.' });
    }

    // Older forms send `services` instead of `selectedServices`
    const requestedServices = Array.isArray(body.selectedServices) && body.selectedServices.length > 0
      ? body.selectedServices
      : body.services;
    const services = (Array.isArray(requestedServices) ? requestedServices : [])
      .map((item) => cleanText(item, 100))
      .filter(Boolean)
      .slice(0, 10);

    const inquiryData = {
      name,
      company: cleanText(body.company, 200),
      email,
      phone: cleanText(body.phone, 50),
      services: services.length ? services : ['General Inquiry'],
      budget: cleanText(body.budget, 200) || 'Not specified',
      timeline: cleanText(body.timeline, 200) || 'Flexible',
      message,
      ip: clientIp,
      reference: makeReference(),
    };

    // 1. Save the lead to Google Sheets (when LEADS_SHEET_URL is set). A failure here is
    //    logged but never blocks the email notifications below.
    const sheetUrl = process.env.LEADS_SHEET_URL;
    let leadSaved = false;
    if (sheetUrl) {
      try {
        leadSaved = await saveLeadToSheet(sheetUrl, inquiryData);
      } catch (err) {
        console.error('Failed to save lead to Google Sheets:', err.message);
      }
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const studioEmail = process.env.STUDIO_INBOX_EMAIL || 'dcreativs.studio@gmail.com';
    const fromEmail = process.env.FROM_EMAIL || "D'Creativs Studio <onboarding@resend.dev>";
    const deployed = Boolean(process.env.VERCEL_ENV) || process.env.NODE_ENV === 'production';

    if (resendApiKey) {
      let studioSuccess = false;
      let clientSuccess = false;

      // 2. Internal studio notification (reply-to set to the client)
      try {
        await sendViaResend({
          apiKey: resendApiKey,
          from: fromEmail,
          to: studioEmail,
          subject: `New Project Inquiry: ${inquiryData.name} (${inquiryData.company || 'Independent'})`,
          html: buildStudioNotificationHtml(inquiryData),
          reply_to: inquiryData.email,
        });
        studioSuccess = true;
      } catch (err) {
        console.error('Failed to send studio notification email:', err.message);
      }

      // 3. Client confirmation email
      try {
        await sendViaResend({
          apiKey: resendApiKey,
          from: fromEmail,
          to: inquiryData.email,
          subject: "Brief Transmitted — D'Creativs Studio",
          html: buildClientConfirmationHtml(inquiryData),
          reply_to: studioEmail,
        });
        clientSuccess = true;
      } catch (err) {
        console.warn('Failed to send client confirmation email:', err.message);
      }

      // Success when the team has been told about the lead, by email or in the sheet
      if (studioSuccess || leadSaved) {
        return res.status(200).json({
          success: true,
          message: 'Project brief securely transmitted.',
          clientConfirmation: clientSuccess ? 'sent' : 'skipped',
        });
      }
      return res.status(502).json({ error: 'We couldn’t send your enquiry just now. Please try again or email dcreativs.studio@gmail.com.' });
    }

    if (leadSaved) {
      // Sheet only (no email service configured yet)
      return res.status(200).json({ success: true, message: 'Project brief received.' });
    }

    if (sheetUrl || deployed) {
      // On a live deployment an enquiry must never be "accepted" without being stored or sent
      if (!sheetUrl) console.error('Contact API: neither RESEND_API_KEY nor LEADS_SHEET_URL is configured.');
      return res.status(503).json({ error: 'We couldn’t send your enquiry just now. Please try again or email dcreativs.studio@gmail.com.' });
    }

    // Local development only: nothing is configured, so log instead of sending
    console.log('[contact] Local dev enquiry (not sent):', inquiryData.reference, inquiryData.services.join(', '));
    return res.status(200).json({
      success: true,
      mode: 'dev_simulated',
      message: 'Brief transmitted successfully (dev simulation: nothing was sent).',
    });
  } catch (error) {
    console.error('Contact form submission error:', error);
    return res.status(500).json({ error: 'An error occurred while sending your enquiry. Please try again or email dcreativs.studio@gmail.com.' });
  }
}
