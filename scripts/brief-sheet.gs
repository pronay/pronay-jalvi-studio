/**
 * Google Apps Script for the site's brief form.
 * Paste this into Extensions → Apps Script of the Google Sheet that should receive briefs.
 *
 * 1. Replace PASTE_YOUR_SECRET below with a long random phrase (30+ characters).
 * 2. Deploy → New deployment → type "Web app" → Execute as "Me" → Who has access "Anyone".
 * 3. Copy the web app URL.
 * 4. In Vercel → Project → Settings → Environment Variables add:
 *      BRIEF_SHEET_URL    = the web app URL
 *      BRIEF_SHEET_SECRET = the same phrase as below
 *    then redeploy.
 * Optional: Tools → Notification settings → "Any changes are made" for a private alert.
 */
const SECRET = 'PASTE_YOUR_SECRET';
const TAB = 'Briefs';
const HEADERS = ['Received', 'Reference', 'Name', 'Email', 'Brand / link', 'Needs', 'Budget', 'Message', 'Calculator results', 'Page'];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!SECRET || SECRET === 'PASTE_YOUR_SECRET' || data.secret !== SECRET) return out({ ok: false, error: 'unauthorised' });
    if (!data.ref) return out({ ok: false, error: 'missing reference' });

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const book = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = book.getSheetByName(TAB) || book.insertSheet(TAB);
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(HEADERS);
        sheet.setFrozenRows(1);
      }
      // Same reference twice (a retry) never makes a second row.
      const last = sheet.getLastRow();
      const refs = last > 1 ? sheet.getRange(2, 2, last - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
      if (refs.indexOf(data.ref) === -1) {
        sheet.appendRow([new Date(), data.ref, data.name, data.email, data.brand, data.needs, data.budget, data.message, data.calc, data.page]);
      }
    } finally {
      lock.releaseLock();
    }
    return out({ ok: true, ref: data.ref });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function doGet() {
  return out({ ok: true, ready: true });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
