// Chore Quest: Google Sheets bridge.
// Paste this into a new project at script.google.com (or the sheet's
// Extensions > Apps Script), then
// Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Copy the web app URL into SHEET_API_URL in index.html.

const SHEET_ID = '1LfPy9cabB2siWF5y__NIX1RXRXRlxBmqvuF9aB3GAME'; // Chore Quest Data
const COLLECTIONS = ['days', 'quests', 'spent', 'settings'];

function sheetFor_(name) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, 3).setValues([['id', 'updated', 'data']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// GET: every collection as {collection: {id: data}}
function doGet() {
  const out = {};
  COLLECTIONS.forEach(function (name) {
    const sh = sheetFor_(name);
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];
    out[name] = {};
    rows.forEach(function (r) {
      if (!r[0]) return;
      try { out[name][String(r[0])] = JSON.parse(r[2]); } catch (e) {}
    });
  });
  return json_({ ok: true, data: out, at: new Date().toISOString() });
}

// POST body (sent as text/plain): {op: "set" | "delete", col, id, data}
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const req = JSON.parse(e.postData.contents);
    if (COLLECTIONS.indexOf(req.col) < 0) return json_({ ok: false, error: 'bad collection' });
    const id = String(req.id || '');
    if (!/^[A-Za-z0-9_\-]{1,64}$/.test(id)) return json_({ ok: false, error: 'bad id' });
    const sh = sheetFor_(req.col);
    sh.getRange(1, 1, sh.getMaxRows(), 1).setNumberFormat('@');
    const last = sh.getLastRow();
    const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(function (r) { return r[0]; }) : [];
    const idx = ids.indexOf(id);
    if (req.op === 'set') {
      const body = JSON.stringify(req.data || {});
      if (body.length > 45000) return json_({ ok: false, error: 'too large' });
      const row = [id, new Date(), body];
      if (idx >= 0) sh.getRange(idx + 2, 1, 1, 3).setValues([row]);
      else sh.getRange(last + 1, 1, 1, 3).setValues([row]);
    } else if (req.op === 'delete') {
      if (idx >= 0) sh.deleteRow(idx + 2);
    } else {
      return json_({ ok: false, error: 'bad op' });
    }
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
