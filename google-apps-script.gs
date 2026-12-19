const SHEET_NAME = 'Leads';
const HEADERS = [
  'Submitted At',
  'Full Name',
  'Mobile Number',
  'Treatment / Concern',
  'Preferred Visit Time',
  'Notes',
  'Source Page'
];

function doPost(e) {
  let requestId = '';

  try {
    const rawPayload = e && e.parameter && e.parameter.payload;
    const payload = JSON.parse(rawPayload || '{}');
    requestId = typeof payload.requestId === 'string' ? payload.requestId : '';

    const name = cleanText_(payload.fullName, 120);
    const mobile = cleanText_(payload.mobileNumber, 25);
    const treatment = cleanText_(payload.treatment, 160);
    const preferredTime = cleanText_(payload.preferredTime, 100);
    const notes = cleanText_(payload.notes, 1000);
    const sourcePage = cleanText_(payload.sourcePage, 300);
    const phoneDigits = mobile.replace(/\D/g, '');
    const normalizedPhone = phoneDigits.length === 12 && phoneDigits.indexOf('91') === 0
      ? phoneDigits.slice(2)
      : phoneDigits;

    if (!name || !/^[6-9]\d{9}$/.test(normalizedPhone) || !treatment || !preferredTime) {
      return response_(requestId, false);
    }

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) throw new Error('This Apps Script must be bound to the destination spreadsheet.');

    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      new Date(),
      name,
      mobile,
      treatment,
      preferredTime,
      notes,
      sourcePage
    ]);

    return response_(requestId, true);
  } catch (error) {
    Logger.log(error && error.stack ? error.stack : error);
    return response_(requestId, false);
  }
}

function cleanText_(value, maxLength) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function response_(requestId, ok) {
  const message = JSON.stringify({
    type: 'dtanique-sheet-submit',
    requestId: requestId,
    ok: ok
  }).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><body><script>window.top.postMessage('
    + message
    + ', "*");</script></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
