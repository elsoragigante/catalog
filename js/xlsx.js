/* The Catalog: writes a real .xlsx file with no library and no connection.
   An .xlsx is a zip of small XML files; these are stored without compression. */
(function () {
'use strict';
const App = window.App;
const enc = new TextEncoder();
const T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
/* files: [[path, text or bytes]] */
const zip = App.zip = (files, type) => {
  const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, date = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
  const parts = [], dir = []; let at = 0;
  const head = (sig, size) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sig, true); return v; };
  for (const [name, body] of files) {
    const n = enc.encode(name), b = typeof body === 'string' ? enc.encode(body) : body, c = crc(b), utf8 = n.length > name.length ? 0x0800 : 0;
    const h = head(0x04034b50, 30); h.setUint16(4, 20, true); h.setUint16(6, utf8, true); h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
    const e = head(0x02014b50, 46); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, utf8, true); e.setUint16(12, time, true); e.setUint16(14, date, true); e.setUint32(16, c, true); e.setUint32(20, b.length, true); e.setUint32(24, b.length, true); e.setUint16(28, n.length, true); e.setUint32(42, at, true);
    parts.push(h.buffer, n, b); dir.push(e.buffer, n); at += 30 + n.length + b.length;
  }
  const size = dir.reduce((s, x) => s + x.byteLength, 0), z = head(0x06054b50, 22);
  z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, size, true); z.setUint32(16, at, true);
  return new Blob([...parts, ...dir, z.buffer], { type });
};
const x = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const L = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = NS + 'spreadsheetml/2006/main', O = NS + 'officeDocument/2006/relationships', PK = NS + 'package/2006/';

const cell = (v, c, r, style) => {
  if (v === '' || v == null) return '';
  const s = style ? ` s="${style}"` : typeof v === 'number' ? ' s="3"' : '';
  return typeof v === 'number' && isFinite(v) ? `<c r="${L(c)}${r}"${s}><v>${v}</v></c>` : `<c r="${L(c)}${r}"${s} t="inlineStr"><is><t xml:space="preserve">${x(String(v).slice(0, 32000))}</t></is></c>`;
};
/* sheets: [{name, columns: ['Title', …], rows: [[…], …]}] */
App.xlsx = function (sheets) {
  const used = new Set();
  sheets = sheets.map(s => {
    const base = s.name.replace(/[\\/?*[\]:]/g, ' ').replace(/^'+|'+$/g, '').trim() || 'Sheet'; let name = base.slice(0, 31), n = 2;
    while (used.has(name.toLowerCase())) { const end = ` ${n++}`; name = base.slice(0, 31 - end.length) + end; }
    used.add(name.toLowerCase());
    return Object.assign({}, s, { name });
  });
  const body = s => {
    const end = L(s.columns.length - 1), wide = s.columns.map((c, i) => Math.min(60, Math.max(c.length + 5, ...s.rows.slice(0, 3000).map(r => String(r[i] == null ? '' : r[i]).length + 2))));
    return `${X}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"${s === sheets[0] ? ' tabSelected="1"' : ''}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/>` +
      `<cols>${wide.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>` +
      `<row r="1" ht="22" customHeight="1">${s.columns.map((c, i) => cell(c, i, 1, 1)).join('')}</row>` +
      s.rows.map((r, j) => `<row r="${j + 2}">${r.map((v, i) => cell(v, i, j + 2, i === 0 ? 2 : 0)).join('')}</row>`).join('') +
      `</sheetData><autoFilter ref="A1:${end}${s.rows.length + 1}"/><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`;
  };
  const files = [
    ['[Content_Types].xml', `${X}<Types xmlns="${PK}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${PK}relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${M}" xmlns:r="${O}"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${sheets.map((s, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x(s.name.replace(/'/g, "''"))}'!$A$1:$${L(s.columns.length - 1)}$${s.rows.length + 1}</definedName>`).join('')}</definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${PK}relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet xmlns="${M}"><fonts count="3"><font><sz val="12"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="12"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2C4A78"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, body(s)])
  ];
  return zip(files, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
};
})();
