// D'Creativs lead capture. Paste into Google Sheets > Extensions > Apps Script.
const NOTIFY_EMAIL = "";   // team email that should get an alert for each new lead
const SHEET_NAME = "Leads";
// Optional: a long random string. When set, only requests carrying the same value
// (the website's LEADS_SHEET_TOKEN) are saved, so a leaked URL can't be used to spam the sheet.
const SHARED_SECRET = "";
const FIELDS = ["reference", "type", "name", "email", "phone", "business", "service",
                "scope", "budget", "timeline", "date", "time", "method", "consent"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return reply(false);           // spam trap was filled in
  if (SHARED_SECRET && p.token !== SHARED_SECRET) return reply(false);

  const required = ["reference", "type", "name", "email", "phone", "service", "scope", "consent"];
  if (p.type === "Consultation") required.push("date", "time", "method");
  if (required.some(function (k) { return !String(p[k] || "").trim(); })) return reply(false);
  if (["Inquiry", "Consultation"].indexOf(p.type) === -1) return reply(false);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) return reply(false);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet();
    const last = sheet.getLastRow();
    if (last > 1) {
      const refs = sheet.getRange(2, 2, last - 1, 1).getValues();
      if (refs.some(function (r) { return r[0] === p.reference; })) return reply(true);
    }
    const row = [new Date()].concat(FIELDS.map(function (k) { return safe(p[k]); }));
    row.push(p.type === "Consultation" ? "Awaiting confirmation" : "New");
    sheet.appendRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  // The lead is already saved, so a failed email must not fail the request
  if (NOTIFY_EMAIL) {
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, "New " + p.type + " " + String(p.reference).slice(0, 40),
        "A new lead was added to the Leads sheet:\n" + SpreadsheetApp.getActiveSpreadsheet().getUrl());
    } catch (err) {
      console.error(err);
    }
  }
  return reply(true);
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(["received"].concat(FIELDS, ["status"]));
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Limits length and stores everything as plain text, which blocks spreadsheet
// formulas and keeps the leading zero in phone numbers
function safe(value) {
  const text = String(value || "").slice(0, 2000);
  return text ? "'" + text : "";
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
