/* MABANI PMCS – submittal logs as PDF (App 2.46.0, Amer 27-Dec-2026).
   Makes one A3 landscape PDF per log sheet straight from the uploaded Excel workbook: same columns, colours, logos and status colours as the log.
   Rows, columns and pages are those of the log in Excel (Amer 27-Dec: as Roma's PDFs); a long remark is printed smaller to fit its row and ends with … if it still does not fit. Nothing in the workbook is changed. Needs JSZip and jsPDF. */
(function (root) {
  const LOGS = [['Document Submittal Log', 'Document_Submittal_Log'], ['Shop Drawing Log', 'Shop_Drawing_Log'], ['Material Submittal Log', 'Material_Submittal_Log'], ['PQ Log', 'PQ_Log'], ['Procurement Log', 'Procurement_Log']];
  const xml = s => new DOMParser().parseFromString(s, 'application/xml'), kids = (e, n) => e ? [...e.children].filter(c => c.localName === n) : [], kid = (e, n) => kids(e, n)[0] || null, all = (e, n) => [...e.getElementsByTagNameNS('*', n)], at = (e, n) => e ? e.getAttribute(n) : null;
  const colN = s => { let n = 0; for (const c of s) n = n * 26 + c.charCodeAt(0) - 64; return n; }, ref = r => { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(r); return [colN(m[1]), +m[2]]; }, rng = r => { const [a, b] = r.split(':'); const p = ref(a), q = b ? ref(b) : p; return [p[0], p[1], q[0], q[1]]; };
  const PAL = '000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333'.split(' ');
  const tint = (hex, t) => { if (!t) return hex; const c = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(...c), mn = Math.min(...c); let h = 0, s = 0, l = (mx + mn) / 2; const d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === c[0] ? (c[1] - c[2]) / d + (c[1] < c[2] ? 6 : 0) : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h /= 6; }
    l = t < 0 ? l * (1 + t) : l * (1 - t) + t; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = x => { x = (x + 1) % 1; return x < 1 / 6 ? p + (q - p) * 6 * x : x < 1 / 2 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p; };
    return (s ? [f(h + 1 / 3), f(h), f(h - 1 / 3)] : [l, l, l]).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], two = n => String(n).padStart(2, '0');
  const dOf = v => new Date(Math.round((v - 25569) * 864e5)), dTxt = (v, f) => { const d = dOf(v), y = d.getUTCFullYear(); return f.replace(/yyyy|yy|mmmm|mmm|mm|m|dd|d/g, k => ({ yyyy: y, yy: two(y % 100), mmmm: MON[d.getUTCMonth()], mmm: MON[d.getUTCMonth()], mm: two(d.getUTCMonth() + 1), m: d.getUTCMonth() + 1, dd: two(d.getUTCDate()), d: d.getUTCDate() })[k]); };
  const BUILT = { 14: 'd-mmm-yy', 15: 'd-mmm-yy', 16: 'd-mmm', 17: 'mmm-yy', 9: '0%', 10: '0.00%' };
  const numTxt = (v, f) => { f = (f || '').split(';')[0].replace(/\[[^\]]*\]/g, '').replace(/\\/g, '').replace(/"/g, ''); if (/[dy]/i.test(f) && /[mdy]/i.test(f)) return dTxt(v, f.toLowerCase()); if (/%/.test(f)) return (v * 100).toFixed((/\.(0+)/.exec(f) || [0, ''])[1].length) + '%';
    const dp = /\.(0+)/.exec(f); if (dp) return v.toLocaleString('en-US', { minimumFractionDigits: dp[1].length, maximumFractionDigits: dp[1].length, useGrouping: /,/.test(f) }); return String(+(+v).toFixed(4)); };
  // jsPDF's built-in fonts carry the Windows (CP1252) characters only
  const safe = s => String(s).replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/[\u2010\u2011\u2012\u2212]/g, '-').replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/→/g, '->').replace(/[✓✔]/g, 'Yes').replace(/[\u200b-\u200f\u2066-\u2069]/g, '').replace(/[^\x09\x0a\x20-\x7e\u00a1-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac\u2122]/g, '?');

  async function open(JSZip, buf) {
    const zip = await JSZip.loadAsync(buf), txt = async p => zip.file(p) ? zip.file(p).async('string') : null, norm = (b, t) => { if (t[0] === '/') return t.slice(1); const a = b.split('/').slice(0, -1); t.split('/').forEach(x => x === '..' ? a.pop() : x !== '.' && a.push(x)); return a.join('/'); };
    const rels = async p => { const i = p.lastIndexOf('/'), s = await txt(p.slice(0, i) + '/_rels' + p.slice(i) + '.rels'); return Object.fromEntries((s ? all(xml(s), 'Relationship') : []).map(r => [at(r, 'Id'), norm(p, at(r, 'Target'))])); };
    const wbx = xml(await txt('xl/workbook.xml')), wr = await rels('xl/workbook.xml'), sheets = all(wbx, 'sheet').map(s => ({ name: at(s, 'name'), path: wr[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')] })), names = all(wbx, 'definedName').map(d => ({ n: at(d, 'name'), s: +at(d, 'localSheetId'), v: d.textContent }));
    const ss = await txt('xl/sharedStrings.xml'), SS = ss ? kids(xml(ss).documentElement, 'si').map(si => kids(si, 't').map(t => t.textContent).join('') + kids(si, 'r').map(r => (kid(r, 't') || {}).textContent || '').join('')) : [];
    const th = xml(await txt('xl/theme/theme1.xml')), cs = [...all(th, 'clrScheme')[0].children].map(c => { const v = c.children[0]; return at(v, 'lastClr') || at(v, 'val'); }), TH = [cs[1], cs[0], cs[3], cs[2], ...cs.slice(4)];
    const col = (e, auto) => { if (!e) return null; if (at(e, 'rgb')) return at(e, 'rgb').slice(-6); if (at(e, 'theme') != null) return tint(TH[+at(e, 'theme')], +at(e, 'tint') || 0); if (at(e, 'indexed') != null) return PAL[+at(e, 'indexed')] || auto || '000000'; return auto || null; };
    const st = xml(await txt('xl/styles.xml')).documentElement, font = f => f ? { sz: +at(kid(f, 'sz'), 'val') || null, b: kid(f, 'b') ? at(kid(f, 'b'), 'val') !== '0' : null, i: kid(f, 'i') ? at(kid(f, 'i'), 'val') !== '0' : null, c: col(kid(f, 'color'), '000000') } : {};
    const fillOf = (f, dxf) => { const p = f && kid(f, 'patternFill'); if (!p) return null; const ty = at(p, 'patternType'); if (dxf) return col(kid(p, 'bgColor')) || col(kid(p, 'fgColor')); return !ty || ty === 'none' ? null : col(kid(p, 'fgColor')); };
    const W = { hair: .4, thin: .6, medium: 1.3, thick: 2, double: 1.3 }, bord = b => Object.fromEntries(['left', 'right', 'top', 'bottom'].map(k => { const e = kid(b, k), s = e && at(e, 'style'); return [k, s && s !== 'none' ? { w: W[s] || .6, c: col(kid(e, 'color'), '000000') || '000000' } : null]; }));
    const fonts = kids(kid(st, 'fonts'), 'font').map(font), fills = kids(kid(st, 'fills'), 'fill').map(f => fillOf(f)), bords = kids(kid(st, 'borders'), 'border').map(bord), nf = Object.fromEntries(all(st, 'numFmt').map(n => [at(n, 'numFmtId'), at(n, 'formatCode')]));
    const XF = kids(kid(st, 'cellXfs'), 'xf').map(x => { const a = kid(x, 'alignment'), id = at(x, 'numFmtId'); return { f: fonts[+at(x, 'fontId')] || {}, fill: fills[+at(x, 'fillId')], b: bords[+at(x, 'borderId')] || {}, nf: nf[id] || BUILT[id] || '', h: at(a, 'horizontal'), v: at(a, 'vertical') || 'bottom', wrap: at(a, 'wrapText') === '1' }; });
    const DX = kids(kid(st, 'dxfs'), 'dxf').map(d => ({ fill: fillOf(kid(d, 'fill'), true), f: font(kid(d, 'font')) }));
    return { zip, txt, rels, sheets, names, SS, XF, DX };
  }

  async function readSheet(B, name) {
    const si = B.sheets.findIndex(s => s.name.trim().toLowerCase() === name.toLowerCase()); if (si < 0) return null; const path = B.sheets[si].path, d = xml(await B.txt(path)).documentElement;
    const C = {}, R = {}, dh = +at(kid(d, 'sheetFormatPr'), 'defaultRowHeight') || 15, dw = +at(kid(d, 'sheetFormatPr'), 'defaultColWidth') || 9.14, cols = [];
    kids(kid(d, 'cols'), 'col').forEach(c => { for (let i = +at(c, 'min'); i <= Math.min(+at(c, 'max'), 60); i++) cols[i] = at(c, 'hidden') === '1' ? 0 : +at(c, 'width'); });
    const cw = i => { const w = cols[i] === undefined ? dw : cols[i]; return w ? Math.trunc((256 * w + Math.trunc(128 / 7)) / 256 * 7) * .75 : 0; };
    kids(kid(d, 'sheetData'), 'row').forEach(r => { const n = +at(r, 'r'); R[n] = { h: at(r, 'hidden') === '1' ? 0 : +at(r, 'ht') || dh };
      kids(r, 'c').forEach(c => { const [x, y] = ref(at(c, 'r')), ty = at(c, 't'), v = kid(c, 'v'); let val = null; if (ty === 's') val = B.SS[+v.textContent]; else if (ty === 'inlineStr') val = all(c, 't').map(t => t.textContent).join(''); else if (v) val = ty === 'str' || ty === 'e' ? v.textContent : ty === 'b' ? (v.textContent === '1' ? 'TRUE' : 'FALSE') : +v.textContent;
        if (val === '') val = null; C[x + ',' + y] = { v: val, s: B.XF[+at(c, 's') || 0] || B.XF[0] }; }); });
    const M = kids(kid(d, 'mergeCells'), 'mergeCell').map(m => rng(at(m, 'ref'))), CF = kids(d, 'conditionalFormatting').flatMap(c => kids(c, 'cfRule').map(r => ({ rg: at(c, 'sqref').split(' ').map(rng), ty: at(r, 'type'), text: at(r, 'text'), p: +at(r, 'priority'), dx: B.DX[+at(r, 'dxfId')], fx: (kid(r, 'formula') || {}).textContent || '' }))).sort((a, b) => a.p - b.p);
    const nm = n => (B.names.find(x => x.n === '_xlnm.' + n && x.s === si) || {}).v, pa = nm('Print_Area'), pt = /\$(\d+):\$(\d+)$/.exec(nm('Print_Titles') || ''), mg = kid(d, 'pageMargins'), imgs = [];
    const dr = kid(d, 'drawing'); if (dr) { const rl = await B.rels(path), dp = rl[dr.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')], dx = await B.txt(dp), dl = await B.rels(dp);
      if (dx) [...xml(dx).documentElement.children].forEach(a => { const pic = kid(a, 'pic'), bl = pic && all(pic, 'blip')[0]; if (!bl) return; const p = e => e ? [+kid(e, 'col').textContent + 1, +kid(e, 'colOff').textContent / 12700, +kid(e, 'row').textContent + 1, +kid(e, 'rowOff').textContent / 12700] : null, ext = kid(a, 'ext'), sr = all(pic, 'srcRect')[0];
        imgs.push({ from: p(kid(a, 'from')), to: p(kid(a, 'to')), ext: ext ? [+at(ext, 'cx') / 12700, +at(ext, 'cy') / 12700] : null, crop: sr ? ['l', 't', 'r', 'b'].map(k => (+at(sr, k) || 0) / 1e5) : null, path: dl[bl.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed')] }); }); }
    return { name: B.sheets[si].name, C, R, M, CF, cw, dh, pa: pa ? rng(pa.split('!').pop().replace(/\$/g, '')) : null, titles: pt ? [+pt[1], +pt[2]] : null, m: ['left', 'right', 'top', 'bottom'].map(k => (mg ? +at(mg, k) : .4) * 72), imgs };
  }
  // conditional formatting: the "contains text" rules and the simple formulas of the logs (=, <TODAY(), ISNUMBER, joined with AND)
  function cond(S, x, y, v, now) {
    const out = {}; for (const r of S.CF) { const g = r.rg.find(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]); if (!g || !r.dx) continue; let ok = false;
      if (r.ty === 'containsText') ok = v != null && String(v).toLowerCase().includes((r.text || '').toLowerCase());
      else if (r.ty === 'expression') { const o = r.rg[0], cell = a => { const m = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(a), c = S.C[(m[1] ? colN(m[2]) : colN(m[2]) + x - o[0]) + ',' + (m[3] ? +m[4] : +m[4] + y - o[1])]; return c ? c.v : null; };
        const parts = (/^AND\((.*)\)$/.exec(r.fx.trim()) || [0, r.fx.trim()])[1].split(/,(?![^(]*\))/); ok = parts.every(q => { let m = /^ISNUMBER\((\$?[A-Z]+\$?\d+)\)$/.exec(q); if (m) return typeof cell(m[1]) === 'number'; m = /^(\$?[A-Z]+\$?\d+)<TODAY\(\)$/.exec(q); if (m) return typeof cell(m[1]) === 'number' && cell(m[1]) < now; m = /^(\$?[A-Z]+\$?\d+)="([^"]*)"$/.exec(q); return m ? String(cell(m[1]) ?? '').toLowerCase() === m[2].toLowerCase() : false; }); }
      if (!ok) continue; if (out.fill === undefined && r.dx.fill) out.fill = r.dx.fill; const f = r.dx.f || {}; if (out.c === undefined && f.c) out.c = f.c; if (out.b === undefined && f.b != null) out.b = f.b; }
    return out;
  }
  async function picture(B, im) {   // the logo as placed in Excel (cropped if it is cropped there)
    const f = B.zip.file(im.path); if (!f) return null; const png = /\.png$/i.test(im.path), blob = new Blob([await f.async('uint8array')], { type: png ? 'image/png' : 'image/jpeg' }), bm = await createImageBitmap(blob), c = im.crop || [0, 0, 0, 0], sx = c[0] * bm.width, sy = c[1] * bm.height, sw = bm.width * (1 - c[0] - c[2]), sh = bm.height * (1 - c[1] - c[3]), k = Math.min(1, 700 / sw);
    const cv = document.createElement('canvas'); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bm, sx, sy, sw, sh, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', .88);
  }

  async function draw(jsPDF, B, S, asAt, now) {
    const PW = 1190.55, PH = 841.89, has = c => c && c.v != null, keys = Object.keys(S.C).filter(k => has(S.C[k])).map(k => k.split(',').map(Number)), t2 = S.titles ? S.titles[1] : 10;
    const x1 = S.pa ? S.pa[0] : 1, x2 = S.pa ? S.pa[2] : Math.max(...keys.map(k => k[0])); let y2 = Math.max(...keys.filter(k => k[0] >= x1 && k[0] <= x2).map(k => k[1])); if (S.pa) y2 = Math.min(y2, S.pa[3]);
    const X = [], W = i => S.cw(i); let tw = 0; for (let i = x1; i <= x2 + 1; i++) { X[i] = tw; if (i <= x2) tw += W(i); }
    const k = Math.min(1, (PW - S.m[0] - S.m[1]) / tw), ox = (PW - tw * k) / 2, bot = PH - Math.max(S.m[3], 24), top = S.m[2];
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [PW, PH], compress: true }), mAt = {}; S.M.forEach(m => { for (let y = m[1]; y <= Math.min(m[3], y2); y++) for (let x = m[0]; x <= m[2]; x++) mAt[x + ',' + y] = m; });
    const setF = (f, sz, b) => { doc.setFont('helvetica', b && f.i ? 'bolditalic' : b ? 'bold' : f.i ? 'italic' : 'normal'); doc.setFontSize(sz); }, tw0 = s => doc.getTextWidth(s);
    const wrapT = (s, w) => { const out = []; for (const para of s.split(/\r?\n/)) { let line = ''; for (const tk of para.match(/[^\s-]+-?|-|\s+/g) || ['']) { if (line && tw0((line + tk).trimEnd()) > w) { out.push(line.trimEnd()); line = tk.trimStart(); } else line += tk; while (tw0(line) > w && line.length > 1) { let n = line.length - 1; while (n > 1 && tw0(line.slice(0, n)) > w) n--; if (/^\s*$/.test(line.slice(n))) break; out.push(line.slice(0, n)); line = line.slice(n); } } out.push(line.trimEnd()); } return out; };
    // text layout of each cell (the Remarks column is printed empty)
    const T = {}, H = {}; const skip = new Set();
    for (let y = 1; y <= y2; y++) { H[y] = S.R[y] ? S.R[y].h : S.dh;
      for (let x = x1; x <= x2; x++) { const c = S.C[x + ',' + y], m = mAt[x + ',' + y]; if (!c || (m && (m[0] !== x || m[1] !== y))) continue; const cf = cond(S, x, y, c.v, now); c.cf = cf; if (c.v == null || (y > t2 && S.noText.has(x)) || skip.has(y)) continue;
        const isN = typeof c.v === 'number', s = safe(isN ? numTxt(c.v, c.s.nf) : c.v).trim(); if (!s) continue; let sz = c.s.f.sz || 10; const b = cf.b != null ? cf.b || c.s.f.b : c.s.f.b, w = (m ? X[Math.min(m[2], x2) + 1] : X[x + 1]) - X[x] - 4; setF(c.s.f, sz, b); let lines, over = 0;
        if (/^\S+$/.test(s) && tw0(s) > w && tw0(s) * .72 <= w) { sz = Math.floor(sz * w / tw0(s) * 20) / 20; setF(c.s.f, sz, b); lines = [s]; }        // a reference number stays on one line, slightly smaller
        else if (c.s.wrap || (tw0(s) > w && y > t2 && has(S.C[(x + 1) + ',' + y]))) lines = wrapT(s, w); else { lines = s.split('\n'); if (!isN && tw0(s) > w && !m) { let e = x + 1; while (e <= x2 && !has(S.C[e + ',' + y])) e++; over = X[e] - X[x] - 4; } }
        if (c.s.wrap || lines.length > 1) { const hh = m ? [...Array(m[3] - m[1] + 1)].reduce((q, _, i) => q + (S.R[m[1] + i] ? S.R[m[1] + i].h : S.dh), 0) : H[y]; const mn = y > t2 ? 5.5 : 6; while (lines.length * sz * 1.17 > hh && sz > mn) { sz -= .5; setF(c.s.f, sz, b); lines = wrapT(s, w); }
          const mx = Math.max(1, Math.floor(hh / (sz * 1.17) + .08)); if (y > t2 && lines.length > mx) { lines = lines.slice(0, mx); let q = lines[mx - 1]; while (q && tw0(q + ' …') > w) q = q.slice(0, -1); lines[mx - 1] = q.trimEnd() + ' …'; } }   // a heading fits its box
        T[x + ',' + y] = { lines, sz, b, f: c.s.f, col: cf.c || c.s.f.c || '000000', h: c.s.h || (isN ? 'right' : 'left'), v: c.s.v, over }; } }
    const hsum = (a, b) => { let s = 0; for (let y = a; y <= b; y++) s += H[y] || 0; return s; }, P = []; let cur = [], used = 0; const cap = (bot - top) / k, th = S.titles ? hsum(S.titles[0], S.titles[1]) : 0;
    const lone = y => { const q = keys.filter(z => z[1] === y); return y > t2 && q.length === 1 && q[0][0] === 1; };   // a section heading
    for (let y = 1; y <= y2; y++) { if (!H[y]) continue; let need = H[y]; for (let z = y; lone(z) && z < y2; z++) need += H[z + 1]; if (used + need > cap && cur.length) { P.push(cur); cur = []; used = th; } cur.push(y); used += H[y]; } if (cur.length) P.push(cur);
    const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    const pics = []; for (const im of S.imgs) { const d = await picture(B, im); if (d && im.from) pics.push([im, d]); }
    P.forEach((rows, pi) => { if (pi) { doc.addPage([PW, PH], 'landscape'); if (S.titles) { const t = []; for (let y = S.titles[0]; y <= S.titles[1]; y++) t.push(y); rows = t.concat(rows); } }
      const Y = {}; let yy = 0; rows.forEach(y => { Y[y] = yy; yy += H[y]; }); const px = v => ox + v * k, py = v => top + v * k, on = new Set(rows);
      const box = (x, y) => { const m = mAt[x + ',' + y]; if (!m) return [X[x], Y[y], X[x + 1] - X[x], H[y]]; let h = 0; for (let q = Math.max(m[1], y); q <= m[3]; q++) if (on.has(q)) h += H[q]; return [X[x], Y[y], X[Math.min(m[2], x2) + 1] - X[x], h]; };
      const each = fn => rows.forEach(y => { for (let x = x1; x <= x2; x++) { const m = mAt[x + ',' + y]; if (m && (m[0] !== x || (m[1] !== y && !(on.has(y) && !on.has(y - 1))))) continue; const a = m ? S.C[m[0] + ',' + m[1]] : S.C[x + ',' + y]; if (a && X[x + 1] > X[x]) fn(a, x, y, box(x, y), m); } });
      each((c, x, y, b) => { const f = (c.cf && c.cf.fill) || c.s.fill; if (!f || /^ffffff$/i.test(f)) return; doc.setFillColor(...rgb(f)); doc.rect(px(b[0]), py(b[1]), b[2] * k, b[3] * k, 'F'); });
      rows.forEach(y => { for (let x = x1; x <= x2; x++) { const c = S.C[x + ',' + y]; if (!c) continue; const m = mAt[x + ',' + y], l = px(X[x]), r = px(X[x + 1]), t = py(Y[y]), q = py(Y[y] + H[y]); const ln = (e, a) => { if (!e) return; doc.setDrawColor(...rgb(e.c)); doc.setLineWidth(e.w * k); doc.line(...a); }, br = c.s.b;
        if (!m || x === m[0]) ln(br.left, [l, t, l, q]); if (!m || x === Math.min(m[2], x2)) ln(br.right, [r, t, r, q]); if (!m || y === m[1]) ln(br.top, [l, t, r, t]); if (!m || y === m[3] || !on.has(y + 1)) ln(br.bottom, [l, q, r, q]); } });
      if (!pi) pics.forEach(([im, d]) => { const f = im.from, yOf = r => { let s = 0; for (let y = 1; y < r; y++) s += H[y] || 0; return s; }, a = X[f[0]] + f[1], b = yOf(f[2]) + f[3], w = im.to ? X[im.to[0]] + im.to[1] - a : im.ext[0], h = im.to ? yOf(im.to[2]) + im.to[3] - b : im.ext[1]; if (w > 0 && h > 0 && X[f[0]] !== undefined) doc.addImage(d, 'JPEG', px(a), py(b), w * k, h * k); });
      each((c, x, y, b, m) => { const q = T[m ? m[0] + ',' + m[1] : x + ',' + y]; if (!q) return; setF(q.f, q.sz * k, q.b); doc.setTextColor(...rgb(q.col)); const lh = q.sz * 1.17, th2 = q.lines.length * lh, clip = th2 > b[3] + 2 || (!q.over && q.lines.some(s => tw0(s) > b[2] * k)); if (clip) { doc.saveGraphicsState(); doc.rect(px(b[0]), py(b[1]), b[2] * k, b[3] * k, null); doc.clip(); doc.discardPath(); }
        const y0 = b[1] + (q.v === 'top' ? 2 : q.v === 'center' ? Math.max(1, (b[3] - th2) / 2) : Math.max(1, b[3] - th2 - 2)), ha = q.h === 'center' || q.h === 'centerContinuous' ? 'center' : q.h === 'right' ? 'right' : 'left', tx = ha === 'center' ? b[0] + b[2] / 2 : ha === 'right' ? b[0] + b[2] - 2 : b[0] + 2;
        q.lines.forEach((s, i) => { if (s) doc.text(s, px(tx), py(y0 + i * lh + q.sz * .92), { align: ha }); }); if (clip) doc.restoreGraphicsState(); });
      setF({}, 7, false); doc.setTextColor(110, 110, 110); doc.text(`${S.name} · status as at ${dTxt(asAt, 'dd-mmm-yyyy')}`, S.m[0], PH - 12); doc.text(`Page ${pi + 1} of ${P.length}`, PW - S.m[1], PH - 12, { align: 'right' }); });
    doc.setProperties({ title: S.name, creator: 'MABANI PMCS' });
    return { bytes: new Uint8Array(doc.output('arraybuffer')), pages: P.length };
  }
  // -> [{ name, title, mime, bytes, pages }] and the remarks a planner should see before the logs leave the company
  async function make(JSZip, jsPDF, buf, code, isoDate) {
    const B = await open(JSZip, buf), n = Math.round(Date.parse(isoDate + 'T00:00:00Z') / 864e5) + 25569, d = dTxt(n, 'dd-mmm-yy'), files = [], look = [];
    for (const [sheet, fn] of LOGS) { const S = await readSheet(B, sheet); if (!S) throw new Error(sheet + ' not found in the log');
      S.noText = new Set(Object.entries(S.C).filter(([k, c]) => +k.split(',')[1] <= (S.titles ? S.titles[1] : 10) && typeof c.v === 'string' && /^remarks?$/i.test(c.v.trim())).map(([k]) => +k.split(',')[0]));   /* Amer 27-Dec: remarks are internal, not sent */ const r = await draw(jsPDF, B, S, n, n); files.push({ name: `${code}-${fn}-${d}.pdf`, title: sheet, mime: 'application/pdf', ...r });
      for (const [k, c] of Object.entries(S.C)) if (typeof c.v === 'string') { const [x, y] = k.split(',').map(Number), sn = (S.C['1,' + y] || {}).v; if (y > 10 && !S.noText.has(x) && (/\bAED\b\s*[\d.,]+|[\d.,]+\s*AED\b/i.test(c.v) || /\bconfirm\b[^.]*\breason\b|\binternal\b(?! drainage)/i.test(c.v))) look.push({ log: sheet, sn, price: /\bAED\b/i.test(c.v), text: c.v.replace(/\s+/g, ' ').slice(0, 260) }); } }
    return { files, look, date: isoDate };
  }
  const api = { make, LOGS }; if (typeof module !== 'undefined') module.exports = api; else root.LogPdf = api;
})(this);
