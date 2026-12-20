/**
 * House Hunt — Google Sheets backend
 *
 * Setup: open the Sheet you want to use → Extensions → Apps Script → paste this file.
 * Change SECRET below, then Deploy → New deployment → type "Web app"
 *   Execute as: Me      Who has access: Anyone
 * Copy the Web app URL into the app's Settings tab together with the same secret.
 */
const SECRET = 'change-me-to-something-private';
const SHEET_NAME = 'Houses';
const RKEYS = ['first', 'daylight', 'ventilation', 'rent', 'distance', 'ambience', 'locality', 'amenities', 'water', 'gas', 'power', 'ather'];
const COLS = ['id', 'name', 'location', 'distance', 'rent', 'maintenance', 'type', 'contactName', 'phone', 'mapLink',
  'visitDate', 'notes', 'status', 'icon', 'color'].concat(RKEYS.map(k => 'r_' + k), ['createdAt', 'updatedAt', 'deleted']);

function doGet() {
  return json_({ ok: true, message: 'House Hunt API is running' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) return json_({ error: 'Wrong secret' });

    const sh = sheet_();
    const map = {};
    readAll_(sh).forEach(h => { map[h.id] = h; });
    (body.houses || []).forEach(h => {
      const cur = map[h.id];
      if (!cur || Number(h.updatedAt) > Number(cur.updatedAt)) map[h.id] = h;   // latest edit wins
    });
    const merged = Object.keys(map).map(k => map[k]);
    writeAll_(sh, merged);
    return json_({ houses: merged });
  } catch (err) {
    return json_({ error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readAll_(sh) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues();
  return rows.filter(r => r[0] !== '').map(r => {
    const o = {};
    COLS.forEach((c, i) => { o[c] = r[i]; });
    if (o.visitDate instanceof Date) o.visitDate = Utilities.formatDate(o.visitDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const ratings = {};
    RKEYS.forEach(k => { ratings[k] = Number(o['r_' + k]) || 0; delete o['r_' + k]; });
    o.ratings = ratings;
    o.createdAt = Number(o.createdAt) || 0;
    o.updatedAt = Number(o.updatedAt) || 0;
    o.deleted = String(o.deleted).toUpperCase() === 'TRUE';
    ['id', 'phone', 'visitDate'].forEach(k => { o[k] = String(o[k]); });
    return o;
  });
}

function writeAll_(sh, houses) {
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, COLS.length).clearContent();
  if (!houses.length) return;
  const values = houses.map(h => COLS.map(c => {
    if (c.indexOf('r_') === 0) return (h.ratings && h.ratings[c.slice(2)]) || 0;
    if (c === 'deleted') return h.deleted ? 'TRUE' : '';
    const v = h[c];
    return v == null ? '' : v;
  }));
  const range = sh.getRange(2, 1, values.length, COLS.length);
  range.setNumberFormat('@');          // keep dates / phone numbers as plain text
  range.setValues(values);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
