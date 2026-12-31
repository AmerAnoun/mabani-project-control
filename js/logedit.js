/* MABANI PMCS – entries made in the app written into the project's own Excel files (App 2.48.0, Amer 27-Dec-2026).
   Submittal log (Document Control), Authority Matrix (coordination) and Finance Update (finance). Layout, colours, formulas and all other sheets stay as they were made;
   only the changed cells are written. The saved results of the formulas are brought up to date, and Excel calculates everything again on opening. */
(function (root) {
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const xml = s => new DOMParser().parseFromString(s, 'application/xml'), kids = (e, n) => e ? [...e.children].filter(c => c.localName === n) : [], kid = (e, n) => kids(e, n)[0] || null;
  const colN = s => { let n = 0; for (const c of s) n = n * 26 + c.charCodeAt(0) - 64; return n; }, serial = iso => iso ? Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5) + 25569 : null;
  const sq = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim(), XH = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  // ---- cell references inside formulas. One new row at `at` on sheet `target`: every reference to that row or below moves down by one, as Excel does
  const RX = /"(?:[^"]|"")*"|((?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?(\$?[A-Z]{1,3})(\$?)(\d+)(?::(\$?[A-Z]{1,3})(\$?)(\d+))?(?![\w(])/g, MAXR = 1048576;
  const refs = (f, fn) => f.replace(RX, (m, sh, c1, d1, r1, c2, d2, r2, off, all) => m[0] === '"' || (!sh && /[\w.$]/.test(all[off - 1] || '')) ? m : fn({ sh: sh || '', c1, d1, r1: +r1, c2, d2, r2: r2 ? +r2 : 0 }, m));
  const unq = sh => sh.slice(0, -1).replace(/^'|'$/g, '').replace(/''/g, "'").trim(), dn = (r, at) => r >= at && r < MAXR ? r + 1 : r;
  const shiftF = (f, own, target, at) => refs(f, (x, m) => (x.sh ? unq(x.sh) === target : own) ? x.sh + x.c1 + x.d1 + dn(x.r1, at) + (x.r2 ? ':' + x.c2 + x.d2 + dn(x.r2, at) : '') : m);
  const shiftA = (a, at) => a.split(/\s+/).map(q => q.replace(/(\$?[A-Z]+\$?)(\d+)/g, (m, c, r) => c + dn(+r, at))).join(' ');
  // one row less: a reference to a row below moves up, a range that holds the row gets shorter; `hit` tells when a formula points to that row alone
  const upF = (f, own, target, at, hit) => refs(f, (x, m) => { if (!(x.sh ? unq(x.sh) === target : own)) return m; if (!x.r2) { if (x.r1 === at) hit && hit(); return x.sh + x.c1 + x.d1 + (x.r1 > at && x.r1 < MAXR ? x.r1 - 1 : x.r1); } if (x.r1 === at && x.r2 === at) hit && hit(); return x.sh + x.c1 + x.d1 + (x.r1 > at ? x.r1 - 1 : x.r1) + ':' + x.c2 + x.d2 + (x.r2 >= at && x.r2 < MAXR ? x.r2 - 1 : x.r2); });
  const upA = (a, at) => a.split(/\s+/).map(q => { const [p, z] = q.split(':'), n = s => +s.replace(/\D+/g, ''), c = s => s.replace(/\d+/g, ''); if (z === undefined) return n(p) === at ? '' : c(p) + (n(p) > at ? n(p) - 1 : n(p)); if (n(p) === at && n(z) === at) return ''; return c(p) + (n(p) > at ? n(p) - 1 : n(p)) + ':' + c(z) + (n(z) >= at && n(z) < MAXR ? n(z) - 1 : n(z)); }).filter(Boolean).join(' ');
  const colS = n => { let t = ''; while (n > 0) { t = String.fromCharCode(65 + (n - 1) % 26) + t; n = Math.floor((n - 1) / 26); } return t; }, mvC = (c, dc) => c[0] === '$' ? c : colS(colN(c) + dc);
  const moveF = (f, dr, dc) => refs(f, x => x.sh + mvC(x.c1, dc) + x.d1 + (x.d1 ? x.r1 : x.r1 + dr) + (x.r2 ? ':' + mvC(x.c2, dc) + x.d2 + (x.d2 ? x.r2 : x.r2 + dr) : ''));
  // a workbook opened for changes: only the cells that are set are touched
  async function book(JSZip, buf) {
    const zip = await JSZip.loadAsync(buf), txt = p => zip.file(p).async('string'), wbx = xml(await txt('xl/workbook.xml')), rel = xml(await txt('xl/_rels/workbook.xml.rels')), RL = {}, open = {};
    [...rel.documentElement.children].forEach(r => RL[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/'));
    const paths = {}; [...wbx.getElementsByTagNameNS(NS, 'sheet')].forEach(s => paths[s.getAttribute('name').trim()] = RL[s.getAttributeNS(RN, 'id')]);
    const ssp = Object.keys(zip.files).find(k => /^xl\/sharedStrings\.xml$/i.test(k)), SS = !ssp ? [] : kids(xml(await txt(ssp)).documentElement, 'si').map(si => kids(si, 't').concat(kids(si, 'r').flatMap(r => kids(r, 't'))).map(t => t.textContent).join(''));
    async function sheet(name) {
      if (open[name]) return open[name]; if (!paths[name]) return null; const d = xml(await txt(paths[name])), data = kid(d.documentElement, 'sheetData'), R = {}; kids(data, 'row').forEach(r => { R[+r.getAttribute('r')] = r; });
      const S = open[name] = { d, R, dirty: false, path: paths[name], rows: Object.keys(R).map(Number).sort((a, b) => a - b) };
      S.cell = (c, r, make) => { const row = R[r]; if (!row) return null; let x = kids(row, 'c').find(q => q.getAttribute('r') === c + r); if (!x && make) { x = d.createElementNS(NS, 'c'); x.setAttribute('r', c + r); row.insertBefore(x, kids(row, 'c').find(q => colN(q.getAttribute('r').replace(/\d+/, '')) > colN(c)) || null); } return x; };
      S.cells = r => kids(R[r], 'c');
      S.get = (c, r) => { const x = typeof c === 'string' ? S.cell(c, r) : c; if (!x) return null; const ty = x.getAttribute('t'), v = kid(x, 'v'); if (ty === 's') return SS[+v.textContent]; if (ty === 'inlineStr') return [...x.getElementsByTagNameNS(NS, 't')].map(t => t.textContent).join(''); return !v || v.textContent === '' ? null : ty === 'str' || ty === 'e' ? v.textContent : +v.textContent; };
      S.formula = (c, r) => { const x = S.cell(c, r), f = x && kid(x, 'f'); return f ? f.textContent || 'shared' : null; };
      // a cell with a formula keeps it: only its saved result is changed
      S.set = (c, r, v) => { const x = S.cell(c, r, true); if (!x) return false; const f = kid(x, 'f'); [...x.children].forEach(k => { if (k !== f) x.removeChild(k); }); x.removeAttribute('t'); S.dirty = true; if (v === null || v === undefined || (v === '' && !f)) return true;
        const mk = (n, t) => { const e = d.createElementNS(NS, n); if (t !== undefined) e.textContent = t; return e; };
        if (typeof v === 'number') x.appendChild(mk('v', String(v))); else if (f) { x.setAttribute('t', 'str'); x.appendChild(mk('v', v)); } else { x.setAttribute('t', 'inlineStr'); const is = mk('is'), t = mk('t', v); t.setAttribute('xml:space', 'preserve'); is.appendChild(t); x.appendChild(is); } return true; };
      return S;
    }
    // a new row at `at`, a copy of row `like` (look and formulas, no entries); everything below moves down, in this sheet and in all formulas that point to it
    async function insertRow(name, at, like) {
      for (const n of Object.keys(paths)) { const S = await sheet(n), own = n === name; if (!S) continue; const F = [...S.d.getElementsByTagNameNS(NS, 'f')], sh = {};
        if (!own && !F.some(f => f.textContent.includes(name))) continue;
        F.forEach(f => { if (f.getAttribute('t') === 'shared' && f.textContent) sh[f.getAttribute('si')] = { t: f.textContent, a: f.parentNode.getAttribute('r') }; });      // shared formulas are written out in full first
        F.forEach(f => { if (f.getAttribute('t') !== 'shared') return; const m = sh[f.getAttribute('si')], a = f.parentNode.getAttribute('r'), c = x => colN(x.replace(/\d+/, '')), w = x => +x.replace(/\D+/, ''); if (!m) throw new Error('A formula in ' + n + ' could not be read.'); if (!f.textContent) f.textContent = moveF(m.t, w(a) - w(m.a), c(a) - c(m.a)); ['t', 'si', 'ref'].forEach(k => f.removeAttribute(k)); });
        F.forEach(f => { f.textContent = shiftF(f.textContent, own, name, at); }); S.dirty = true; }
      const S = await sheet(name), D = S.d.documentElement, tag = n => [...D.getElementsByTagNameNS(NS, n)], num = (row, r) => { row.setAttribute('r', r); kids(row, 'c').forEach(x => x.setAttribute('r', x.getAttribute('r').replace(/\d+/, r))); };
      const nr = S.R[like].cloneNode(true), after = S.rows.filter(r => r >= at).sort((a, b) => b - a), next = S.R[Math.min(...after)] || null; after.forEach(r => { num(S.R[r], r + 1); S.R[r + 1] = S.R[r]; delete S.R[r]; });
      num(nr, at); kid(D, 'sheetData').insertBefore(nr, after.length ? next : null); S.R[at] = nr; S.rows = Object.keys(S.R).map(Number).sort((a, b) => a - b); const src = like >= at ? like + 1 : like;
      kids(nr, 'c').forEach(x => { const f = kid(x, 'f'); [...x.children].forEach(k => { if (k !== f) x.removeChild(k); }); x.removeAttribute('t'); if (f) f.textContent = moveF(f.textContent, at - src, 0); });
      ['mergeCell', 'autoFilter', 'hyperlink', 'dimension'].forEach(n => tag(n).forEach(e => e.setAttribute('ref', shiftA(e.getAttribute('ref'), at)))); ['conditionalFormatting', 'dataValidation'].forEach(n => tag(n).forEach(e => e.setAttribute('sqref', shiftA(e.getAttribute('sqref'), at))));
      ['formula', 'formula1', 'formula2'].forEach(n => tag(n).forEach(e => { e.textContent = shiftF(e.textContent, true, name, at); })); const rb = kid(D, 'rowBreaks'); kids(rb, 'brk').forEach(b => { if (+b.getAttribute('id') >= at) b.setAttribute('id', +b.getAttribute('id') + 1); });
      [...wbx.getElementsByTagNameNS(NS, 'definedName')].forEach(e => { e.textContent = shiftF(e.textContent, false, name, at); });
      await dropCalc();
    }
    async function dropCalc() {
      const cc = Object.keys(zip.files).find(k => /calcChain\.xml$/i.test(k)); if (cc) { zip.remove(cc);      // Excel makes its calculation order again
        for (const [p, k] of [['[Content_Types].xml', 'PartName'], ['xl/_rels/workbook.xml.rels', 'Target']]) { const d = xml(await txt(p)); [...d.documentElement.children].forEach(e => { if (/calcChain/i.test(e.getAttribute(k) || '')) e.remove(); }); zip.file(p, XH + new XMLSerializer().serializeToString(d.documentElement)); } }
    }
    // takes row `at` out. Returns the name of the sheet that still points to this row alone (then nothing is changed), or null when done
    async function deleteRow(name, at) {
      const use = []; for (const n of Object.keys(paths)) { const S = await sheet(n), own = n === name; if (!S) continue; const F = [...S.d.getElementsByTagNameNS(NS, 'f')], sh = {}; if (!own && !F.some(f => f.textContent.includes(name))) continue;
        F.forEach(f => { if (f.getAttribute('t') === 'shared' && f.textContent) sh[f.getAttribute('si')] = { t: f.textContent, a: f.parentNode.getAttribute('r') }; });
        const full = f => { if (f.getAttribute('t') !== 'shared' || f.textContent) return f.textContent; const m = sh[f.getAttribute('si')], a = f.parentNode.getAttribute('r'), c = x => colN(x.replace(/\d+/, '')), w = x => +x.replace(/\D+/, ''); if (!m) throw new Error('A formula in ' + n + ' could not be read.'); return moveF(m.t, w(a) - w(m.a), c(a) - c(m.a)); };
        for (const f of F) { if (own && +f.parentNode.getAttribute('r').replace(/\D+/, '') === at) continue; let hit = false; const t = upF(full(f), own, name, at, () => { hit = true; }); if (hit) return n; use.push([S, f, t]); } }
      use.forEach(([S, f, t]) => { f.textContent = t; if (f.getAttribute('t') === 'shared') ['t', 'si', 'ref'].forEach(k => f.removeAttribute(k)); else if (f.getAttribute('ref') && S === open[name]) f.setAttribute('ref', upA(f.getAttribute('ref'), at)); S.dirty = true; });
      const S = await sheet(name), D = S.d.documentElement, tag = n => [...D.getElementsByTagNameNS(NS, n)]; S.R[at].remove(); delete S.R[at]; S.rows.filter(r => r > at).forEach(r => { const w = S.R[r]; w.setAttribute('r', r - 1); kids(w, 'c').forEach(x => x.setAttribute('r', x.getAttribute('r').replace(/\d+/, r - 1))); S.R[r - 1] = w; delete S.R[r]; }); S.rows = Object.keys(S.R).map(Number).sort((a, b) => a - b); S.dirty = true;
      [['mergeCell', 'ref'], ['autoFilter', 'ref'], ['hyperlink', 'ref'], ['dimension', 'ref'], ['conditionalFormatting', 'sqref'], ['dataValidation', 'sqref']].forEach(([n, k]) => tag(n).forEach(e => { const v = upA(e.getAttribute(k), at); if (v) e.setAttribute(k, v); else e.remove(); })); [['mergeCells', 'mergeCell'], ['dataValidations', 'dataValidation'], ['hyperlinks', 'hyperlink']].forEach(([p, c]) => { const e = kid(D, p); if (!e) return; const n = kids(e, c).length; if (!n) e.remove(); else if (e.hasAttribute('count')) e.setAttribute('count', n); });
      ['formula', 'formula1', 'formula2'].forEach(n => tag(n).forEach(e => { e.textContent = upF(e.textContent, true, name, at); })); kids(kid(D, 'rowBreaks'), 'brk').forEach(b => { if (+b.getAttribute('id') >= at) b.setAttribute('id', +b.getAttribute('id') - 1); });
      [...wbx.getElementsByTagNameNS(NS, 'definedName')].forEach(e => { e.textContent = upF(e.textContent, false, name, at); }); await dropCalc(); return null;
    }
    async function save() {
      for (const S of Object.values(open)) if (S.dirty) zip.file(S.path, XH + new XMLSerializer().serializeToString(S.d.documentElement));
      let cp = kid(wbx.documentElement, 'calcPr'); if (!cp) { cp = wbx.createElementNS(NS, 'calcPr'); wbx.documentElement.insertBefore(cp, kid(wbx.documentElement, 'extLst')); } cp.setAttribute('fullCalcOnLoad', '1');
      zip.file('xl/workbook.xml', XH + new XMLSerializer().serializeToString(wbx.documentElement));
      return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
    return { sheet, save, insertRow, deleteRow, names: Object.keys(paths) };
  }

  // ---------------------------------------------------------------- submittal log (Roma)
  const TXT = { A: 'A - Approved', B: 'B - Approved as Noted', C: 'C - Revise & Resubmit', D: 'D - Rejected', UR: 'UR - Under Review' }, REV = [['L', 'M', 'N'], ['O', 'P', 'Q'], ['R', 'S', 'T']];
  const LOGS = ['Document Submittal Log', 'Method Statement Log', 'PQ Log', 'Material Submittal Log', 'Shop Drawing Log', 'Samples & Mock-ups Log', 'MIR Log', 'WIR Log'];
  const QA = ['NCR Log', 'SOR Log'], isSn = v => typeof v === 'number' || /^\d+$/.test(sq(v));
  // the next reference of a log: the number that counts up in the latest references of the same kind, plus one (…MAT-022 → …MAT-023, WIR9-P241-026 → WIR10-P241-026). None yet: null, never guessed
  function nextRef(list) {
    const G = {}; [...new Set((list || []).map(sq).filter(r => /\d/.test(r)))].forEach(r => { const p = r.split(/(\d+)/), k = p.filter((_, i) => !(i % 2)).join('#').toUpperCase(); (G[k] = G[k] || []).push(p); });
    const L = Object.values(G).sort((a, b) => b.length - a.length)[0]; if (!L) return null; const at = []; for (let i = 1; i < L[0].length; i += 2) at.push([i, new Set(L.map(p => p[i])).size]);
    const i = at.reduce((b, x) => x[1] >= b[1] ? x : b)[0], top = L.reduce((b, p) => +p[i] > +b[i] ? p : b), q = top.slice(); q[i] = String(+top[i] + 1).padStart(top[i].length, '0'); return q.join('');
  }
  // 2.58.0: a section the log does not have yet. It is written as a new heading at the end of the log when its first item is added
  const MORE = { 'PQ Log': ['FIRE FIGHTING, FIRE ALARM & EMERGENCY LIGHTING'] }, sections = (log, have) => [...have, ...(have.length ? MORE[log] || [] : []).filter(x => !have.some(h => sq(h) === x || /\bfire\b|^FF\b/i.test(h)))];
  async function newHead(B, S, e, all, heads, num) {
    const like = heads[heads.length - 1], at = Math.max(...all.filter(num), like) + 1; await B.insertRow(e.log, at, like); S.set('A', at, e.section);
    const m = kid(S.d.documentElement, 'mergeCells'); if (m) kids(m, 'mergeCell').filter(x => new RegExp('^[A-Z]+' + like + ':[A-Z]+' + like + '$').test(x.getAttribute('ref'))).forEach(x => { const n = x.cloneNode(false); n.setAttribute('ref', x.getAttribute('ref').replace(/\d+/g, at)); m.appendChild(n); m.setAttribute('count', kids(m, 'mergeCell').length); }); return at;
  }
  // the row for a new item: the next empty numbered row of its section, or a new row at the end of the section
  async function newRow(B, S, e, first) {
    const head = r => sq(S.get('A', r)) && !isSn(S.get('A', r)) && !sq(S.get('C', r)) && !/^note/i.test(sq(S.get('A', r))), qa = QA.includes(e.log), num = r => isSn(S.get('A', r)) || (qa && !!S.formula('A', r)), fill = r => !!sq(S.get('C', r)) || !!sq(S.get('B', r)) && num(r);
    let all = S.rows.filter(r => r >= first), heads = all.filter(head); let from = first, to = Infinity, hd = null; if (e.section) { hd = heads.find(r => sq(S.get('A', r)) === sq(e.section)); if (!hd && heads.length && (MORE[e.log] || []).includes(sq(e.section))) { hd = await newHead(B, S, e, all, heads, num); all = S.rows.filter(r => r >= first); heads = all.filter(head); e.disc = 'MEP'; } if (!hd) return null; from = hd + 1; to = heads.find(r => r > hd) || Infinity; }
    const mine = all.filter(r => r >= from && r < to && num(r)), done = mine.filter(fill), model = done[done.length - 1] || all.filter(r => num(r) && fill(r)).pop() || mine[0]; if (!model) return null;
    const after = done[done.length - 1] || from - 1, blank = mine.find(r => r > after && !fill(r)), sns = all.filter(num).map(r => +S.get('A', r) || 0);
    if (blank) { if (S.R[model] !== S.R[blank] && fill(model)) S.cells(model).forEach(x => { const c = x.getAttribute('r').replace(/\d+/, ''), y = S.cell(c, blank, true), st = x.getAttribute('s'); if (st !== null) y.setAttribute('s', st); }); return { r: blank, sn: qa ? blank - first + 1 : +S.get('A', blank), model }; }
    const at = Math.max(after, hd || 0, first - 1) + 1; await B.insertRow(e.log, at, model); return { r: at, sn: qa ? at - first + 1 : Math.max(0, ...sns) + 1, model: model >= at ? model + 1 : model };
  }
  // edits: [{ log, sn, description, rev, submitted, returned, code, ref, remark }], a new item { add, log, section, description, ref, d, e, f, submitted, inspect, remark }, a correction { fix: { description, ref, d, e, f, remark, revs } }, NCR / SOR { closed }   -> { blob, done, missing }
  async function apply(JSZip, buf, edits, asAt) {
    const B = await book(JSZip, buf), day = serial(asAt), missing = [], kept = []; let done = 0;
    for (const name of QA) { const mine = edits.filter(e => e.log === name); if (!mine.length) continue; const S = await B.sheet(name); if (!S) { missing.push(...mine); continue; } const h = S.rows.find(r => /^s\s*\/?\s*n$/i.test(sq(S.get('A', r)))), first = S.rows.find(r => r > h && (isSn(S.get('A', r)) || S.formula('A', r)));
      for (const e of mine) { if (e.add) { const n = await newRow(B, S, e, first); if (!n) { missing.push(e); continue; } e.sn = n.sn; [['A', n.sn], ['B', e.ref], ['C', e.description], ['D', serial(e.submitted)], ['E', serial(e.target)], ['F', 'Open'], ['H', e.remark || null]].forEach(([c, v]) => S.set(c, n.r, v)); done++; continue; }
        const r = S.rows.find(q => q >= first && +S.get('A', q) === +e.sn && sq(S.get('C', q)) === sq(e.description)); if (!r) { missing.push(e); continue; } S.set('F', r, 'Closed'); S.set('G', r, serial(e.closed)); if (e.remark) S.set('H', r, e.remark); done++; }
      const rows = S.rows.filter(r => r >= first), c = v => rows.filter(r => sq(S.get('F', r)) === v).length; if (/OPEN: /.test(S.formula('A', 8) || '')) S.set('A', 8, `OPEN: ${c('Open')}    |    CLOSED: ${c('Closed')}    |    TOTAL ${name.slice(0, 3)}: ${rows.filter(r => sq(S.get('B', r))).length}`); }
    for (const name of [...LOGS, 'Engineering Dashboard']) { const S = await B.sheet(name), mine = edits.filter(e => e.log === name); if (!S) { missing.push(...mine); continue; }
      for (let r = 1; r <= 8; r++) if (S.R[r]) S.cells(r).forEach(x => { const c = x.getAttribute('r').replace(/\d+/, ''); if (/TODAY\(\)/i.test(S.formula(c, r) || '')) S.set(c, r, day); });      // "status as at": the formula stays, its saved result is the date of this log
      if (!mine.length) continue;
      const h = S.rows.find(r => /^s\s*\/?\s*n$/i.test(sq(S.get('A', r)))), first = h + 2;
      const state = r => { let st = 'NS - Not Submitted'; for (let k = 2; k >= 0; k--) { const s = S.get(REV[k][0], r), c = sq(S.get(REV[k][2], r)).toUpperCase(); if ((s !== null && s !== '') || c) { st = c ? TXT[c] || TXT.UR : TXT.UR; break; } } S.set('U', r, st); };
      const days = r => { const g = S.get('G', r), i = S.get('I', r); if (S.formula('H', r)) S.set('H', r, typeof g === 'number' && typeof i === 'number' ? i - g : ''); }, insp = /^(MIR|WIR) Log$/.test(name);
      const find = e => S.rows.find(q => q >= first && +S.get('A', q) === +e.sn && sq(S.get('C', q)) === sq(e.description));
      for (const e of [...mine].sort((a, b) => (!!a.fix - !!b.fix) || (!!a.remove - !!b.remove))) {
        if (e.add) { const n = await newRow(B, S, e, first); if (!n) { missing.push(e); continue; } const r = n.r, m = n.model, M = m === r ? {} : { D: S.get('D', m), F: S.get('F', m), K: S.get('K', m), W: S.get('W', m) }; e.sn = n.sn;
          [['A', n.sn], ['B', e.ref], ['C', e.description], ['D', e.d], ['E', e.e], ['F', e.f], ['V', e.remark], ['L', serial(e.submitted)], ['N', e.submitted ? 'UR' : null]].forEach(([c, v]) => S.set(c, r, v === undefined || v === '' ? null : v));
          if (insp) { S.set('G', r, serial(e.submitted)); S.set('I', r, serial(e.inspect)); if (M.K) S.set('K', r, M.K); } else if (/^discipline$/i.test(sq(S.get('W', h))) && M.W && e.section) S.set('W', r, e.disc || ((MORE[name] || []).includes(sq(e.section)) ? 'MEP' : M.W));
          days(r); state(r); done++; continue; }
        const r = find(e); if (!r) { missing.push(e); continue; }
        // a row leaves the log only when nothing depends on it: a planned item (P6 activity) or an item used by the Procurement Log stays and is marked Not Required
        if (e.remove) { const p6 = !insp && ['W', 'X', 'Y'].map(c => sq(S.get(c, r))).find(v => /^[A-Z]{2,4}-[\w-]+\d$/.test(v)), by = p6 ? null : await B.deleteRow(name, r); if (p6 || by) { kept.push({ ...e, why: p6 ? 'P6' : by }); continue; } done++; continue; }
        if (e.notRequired) { if (!sq(S.get('B', r))) S.set('B', r, 'Not Required'); else S.set('V', r, [sq(S.get('V', r)), 'Not Required.'].filter(Boolean).join(' ')); state(r); done++; continue; }
        if (e.fix) { const x = e.fix, put = (c, v) => { if (v !== undefined) S.set(c, r, v === '' ? null : v); }; put('B', x.ref); put('D', x.d); put('E', x.e); put('F', x.f); put('V', x.remark); if (x.inspect !== undefined) put('I', serial(x.inspect));
          (x.revs || []).forEach((v, k) => { if (!v) return; put(REV[k][0], serial(v.submitted)); put(REV[k][1], serial(v.returned)); put(REV[k][2], v.code || (v.submitted ? 'UR' : null)); if (!k && insp) put('G', serial(v.submitted)); }); if (x.description) put('C', x.description); days(r); state(r); done++; continue; }
        const C = REV[e.rev]; if (!C) { missing.push(e); continue; }
        if (e.submitted !== undefined) { S.set(C[0], r, serial(e.submitted)); if (e.code === undefined && !sq(S.get(C[2], r))) S.set(C[2], r, 'UR'); if (insp && !e.rev) { S.set('G', r, serial(e.submitted)); days(r); } } if (e.returned !== undefined) S.set(C[1], r, serial(e.returned)); if (e.code !== undefined) S.set(C[2], r, e.code || null);
        if (e.ref) S.set('B', r, e.ref); if (e.remark !== undefined) S.set('V', r, e.remark || null); state(r); done++; }
      // the count table at the top: one per reference, as in the sheet's own formulas
      const data = S.rows.filter(q => q >= first).map(q => [sq(S.get('B', q)).toLowerCase(), sq(S.get('U', q))]), n = {}; data.forEach(([b]) => { if (b) n[b] = (n[b] || 0) + 1; }); let tot = 0;
      [[2, TXT.A], [3, TXT.B], [4, TXT.C], [5, TXT.D], [6, TXT.UR], [7, 'NS - Not Submitted']].forEach(([r, s]) => { const v = Math.round(data.reduce((x, [b, u]) => x + (u === s ? (b && r !== 7 ? 1 / n[b] : 1) : 0), 0) * 100) / 100; tot += v; if (S.formula('T', r)) S.set('T', r, v); });
      if (S.formula('T', 8)) S.set('T', 8, Math.round(tot * 100) / 100); }
    return { blob: await B.save(), done, missing, kept };
  }

  // ---------------------------------------------------------------- authority matrix (Dunia): plan dates are never touched
  const AUT = { drawings: ['D', 'F', 'G'], stage: ['I', 'K', 'L'], final: ['N', 'P', 'Q'] };
  // edits: { ref, validity, stages: { drawings|stage|final: { sub_act, app_act, status } } }
  async function authority(JSZip, buf, ed) {
    const B = await book(JSZip, buf), S = await B.sheet('Authority Matrix') || await B.sheet(B.names[0]), r = S.rows.find(q => sq(S.get('A', q)) === ed.ref); if (!r) throw new Error('Item ' + ed.ref + ' not found in the matrix.');
    Object.entries(ed.stages || {}).forEach(([k, s]) => { const [a, b, c] = AUT[k]; if ('sub_act' in s) S.set(a, r, serial(s.sub_act)); if ('app_act' in s) S.set(b, r, serial(s.app_act)); S.set(c, r, s.status); }); if (ed.validity !== undefined) S.set('R', r, ed.validity || null);
    // remarks: in column T under the gate; the row grows so that the text can be read
    if (ed.remarks !== undefined) { const g = root.Registers.splitGate(S.get('T', r)).gate, v = [g, ed.remarks].filter(Boolean).join('\n'), n = v.split('\n').reduce((k, l) => k + Math.max(1, Math.ceil(l.length / 46)), 0), w = S.R[r]; S.set('T', r, v || null); if (+(w.getAttribute('ht') || 15) < n * 12.5 + 4) { w.setAttribute('ht', Math.min(400, n * 12.5 + 4)); w.setAttribute('customHeight', '1'); } }
    return B.save();
  }

  // ---------------------------------------------------------------- finance update (Ahmed): he types what he types today in the yellow cells; the rest is worked out as in the workbook
  const N = v => typeof v === 'number' && !isNaN(v) ? v : 0, r2 = v => Math.round(v * 100) / 100;
  async function financeOpen(JSZip, buf) {
    const B = await book(JSZip, buf), P = await B.sheet('Payment Register'), V = await B.sheet('Variations'), Y = await B.sheet('Summary'); if (!P || !Y) throw new Error('This is not the Finance Update file.');
    const d = v => typeof v === 'number' ? new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10) : v || null, terms = { sum: N(Y.get('B', 6)), adv: N(Y.get('B', 14)), ret: N(Y.get('B', 16)), rec: N(Y.get('B', 21)) || 0.25 };
    const pays = P.rows.filter(r => r >= 5 && /^(Adv\. Payment|IPA \d+)$/.test(sq(P.get('B', r)))).map(r => ({ r, type: sq(P.get('B', r)), date: d(P.get('C', r)), from: d(P.get('D', r)), to: d(P.get('E', r)), work: P.get('F', r), submitted: d(P.get('M', r)), certified: d(P.get('N', r)), paid: d(P.get('P', r)), amount: P.get('Q', r), remarks: P.get('S', r) }));
    const vos = V ? V.rows.filter(r => r >= 4 && r <= 53).map(r => ({ r, no: V.get('A', r), description: V.get('B', r), submitted: d(V.get('C', r)), value: V.get('D', r), status: V.get('E', r), approved: d(V.get('F', r)), approvedValue: V.get('G', r), remarks: V.get('H', r) })) : [];
    return { B, P, V, Y, terms, pays, vos };
  }
  function financeCalc(F) {
    const A = r2(F.terms.sum * F.terms.adv); let rec = 0, cum = 0;
    F.pays.forEach(p => { const adv = p.type === 'Adv. Payment', w = typeof p.work === 'number' ? p.work : null; p.on = adv || w !== null; p.advance = adv ? A : null; p.recovery = adv ? 0 : w === null ? null : r2(Math.min(F.terms.rec * w, Math.max(A - rec, 0))); p.retention = adv ? 0 : w === null ? null : r2(F.terms.ret * w); rec += N(p.recovery); p.prev = cum; p.net = adv ? A : w === null ? null : r2(w - p.recovery - p.retention); if (p.net !== null) cum = r2(cum + p.net); p.cum = p.net === null ? null : cum; p.certAmount = p.certified && p.net !== null ? p.net : null; p.status = p.paid ? 'Paid' : p.certified ? 'Certified' : p.submitted ? 'Submitted' : ''; });
    const C = F.pays.filter(p => p.certified && p.type !== 'Adv. Payment'), ap = F.vos.filter(v => v.status === 'Approved'), pe = F.vos.filter(v => v.status === 'Pending'), s = (L, k) => r2(L.reduce((a, x) => a + N(x[k]), 0));
    return { 7: ap.length, 8: s(ap, 'approvedValue'), 9: pe.length, 10: s(pe, 'value'), 11: Math.max(0, ...C.map(p => +p.type.replace(/\D/g, ''))), 12: s(F.pays, 'certAmount'), 13: s(F.pays, 'amount'), 15: s(C, 'recovery'), 17: s(C, 'retention'), 18: A, 19: Math.max(A - s(C, 'recovery'), 0), 20: r2(F.terms.sum + s(ap, 'approvedValue')) };
  }
  async function financeSave(F, asOf) {
    const Q = financeCalc(F), { P, V, Y } = F, b = v => v === null || v === undefined ? '' : v;
    F.pays.forEach(p => { const r = p.r, adv = p.type === 'Adv. Payment'; [['C', serial(p.date)], ['D', serial(p.from)], ['E', serial(p.to)], ['M', serial(p.submitted)], ['N', serial(p.certified)], ['P', serial(p.paid)], ['Q', typeof p.amount === 'number' ? p.amount : null], ['S', p.remarks || null]].forEach(([c, v]) => P.set(c, r, v)); if (!adv) P.set('F', r, typeof p.work === 'number' ? p.work : null);
      [['G', p.advance], ['H', p.recovery], ['I', p.retention], ['J', p.prev], ['K', p.net], ['L', p.cum], ['O', p.certAmount], ['R', p.status]].forEach(([c, v]) => { if (P.formula(c, r)) P.set(c, r, b(v)); }); });
    if (V) F.vos.forEach(v => [['A', v.no], ['B', v.description], ['C', serial(v.submitted)], ['D', v.value], ['E', v.status], ['F', serial(v.approved)], ['G', v.approvedValue], ['H', v.remarks]].forEach(([c, x]) => V.set(c, v.r, x === undefined || x === '' ? null : x)));
    Y.set('B', 5, serial(asOf)); Object.entries(Q).forEach(([r, v]) => { if (Y.formula('B', +r)) Y.set('B', +r, v); });
    return F.B.save();
  }

  // what looks wrong in a log before it is uploaded (idea 3: check before saving)
  function check(parsed, asAt) {
    const out = [], add = (it, m, v) => out.push({ log: it.log_name || 'Procurement Log', sn: it.sn, d: it.description || it.material, m, v }), seen = {};
    for (const it of parsed.items) { const k = it.log_name + '|' + it.sn; if (seen[k] && seen[k] !== it.description) add(it, 'S/N {v} is used twice', it.sn); seen[k] = it.description;
      (it.revisions || []).forEach((r, i) => { const v = 'Rev.0' + i; if (r.submitted && r.returned && r.returned < r.submitted) add(it, '{v}: returned before it was submitted', v); if (r.code && !r.returned) add(it, '{v}: has a code but no returned date', v); if (r.returned && !r.code) add(it, '{v}: returned but no code', v); if ([r.submitted, r.returned].some(d => d && d > asAt)) add(it, '{v}: date in the future', v); });
      if (it.revisions?.some(r => r.submitted) && !it.ref) add(it, 'submitted but no reference number'); }
    const T = {}; parsed.items.forEach(i => { if (i.ref && i.kind !== 'inspection') (T[i.log_name + '|' + i.ref] = T[i.log_name + '|' + i.ref] || []).push(i); });
    Object.values(T).forEach(L => { if (L.length > 1 && new Set(L.map(i => i.status)).size > 1) add(L.find(i => i.status !== L[0].status), '{v}: rows with the same reference have different status', L[0].ref); });
    [...parsed.items, ...parsed.procurement].forEach(i => { const r = i.remarks || i.extra?.remarks || ''; if (/\bAED\b\s*[\d.,]+|[\d.,]+\s*AED\b/i.test(r)) add(i, 'the remark shows a price'); });
    return out;
  }
  const api = { apply, check, nextRef, sections, LOGS, QA, TXT, authority, financeOpen, financeCalc, financeSave }; if (typeof module !== 'undefined') module.exports = api; else root.LogEdit = api;
})(this);
