/* Reads Roma's submittal log workbook (P241-SUBMITTAL LOG <date>.xlsx): every document log, the Procurement Log and Long Lead Items. */
(function (root) {
  const LOGS = ['Document Submittal Log', 'Method Statement Log', 'PQ Log', 'Material Submittal Log', 'Shop Drawing Log', 'Samples & Mock-ups Log', 'MIR Log', 'WIR Log'];
  const iso = v => {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5).toISOString().slice(0, 10);
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); return m ? m[0] : null;
  };
  const txt = v => v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
  const norm = s => txt(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const code = v => { const m = /^\s*(A|B|C|D)\b/i.exec(txt(v)); return m ? m[1].toUpperCase() : null; };

  function readLog(XLSX, ws, name) {
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    const hi = rows.findIndex(r => r && /^s\s*\/?\s*n$/i.test(txt(r[0])));
    if (hi < 0) return null;
    const H = rows[hi].map(txt), find = re => H.findIndex(h => re.test(h));
    const iRev0 = find(/^Rev\.?\s*0?0$/i), iRem = find(/^Remarks/i);
    const iSubId = find(/^Submission Activity ID/i), iAppId = find(/^Approval Activity ID/i);   // P6 IDs kept by Document Control (added 14-Dec-2026)
    // "N/A" = deliberately not in the baseline (e.g. an extra material); blank = not linked yet
    const id = (r, i) => { if (i < 0) return undefined; const v = txt(r[i]).toUpperCase(); return !v ? null : /^(N\/?A|NONE|NIL|-+|NOT IN (BASELINE|P6)|NO P6.*)$/.test(v) ? 'N/A' : v; };
    let iStatus = -1; H.forEach((h, i) => { if (/^Status$/i.test(h) && i > iRev0 + 6) iStatus = i; });
    const col = { ref: find(/Ref\.?\s*No/i), desc: find(/Description/i), cat: 3, extra: 4, supplier: 5, plannedSub: 6, review: 7, plannedApp: 8, requiredFor: 9, requiredBy: 10 };
    let section = '';
    const items = [];
    for (const r of rows.slice(hi + 2)) {
      if (!r) continue;
      const sn = r[0];
      if ((sn === null || sn === '') && txt(r[col.desc]) === '') continue;
      if ((typeof sn === 'number' || /^\d+$/.test(txt(sn))) && !txt(r[col.desc])) continue;   // empty template row
      if (typeof sn !== 'number' && !/^\d+$/.test(txt(sn))) { if (txt(sn) && !txt(r[col.desc])) section = txt(sn); continue; }
      const revs = [];
      if (iRev0 >= 0) for (let k = 0; k < 3; k++) { const s = iso(r[iRev0 + 3 * k]), ret = iso(r[iRev0 + 3 * k + 1]), c = code(r[iRev0 + 3 * k + 2]); if (s || ret || c) revs.push({ submitted: s, returned: ret, code: c }); }
      const last = revs[revs.length - 1];
      const st = txt(iStatus >= 0 ? r[iStatus] : '');
      let state = 'NS';
      const finalCode = code(st) || (last && last.returned ? last.code : null);
      if (finalCode === 'A' || finalCode === 'B') state = finalCode;
      else if (finalCode === 'C' || finalCode === 'D') state = finalCode;
      else if (last && last.submitted) state = 'UR';
      else if (/under review/i.test(st)) state = 'UR';
      items.push({ log_name: name, kind: /^(MIR|WIR) Log$/.test(name) ? 'inspection' : 'submittal', log_sub_id: id(r, iSubId), log_app_id: id(r, iAppId), sn: +sn, ref: txt(r[col.ref]) || null, description: txt(r[col.desc]), status: state, status_text: st || null, revisions: revs,
        extra: { section, category: txt(r[col.cat]) || null, detail: txt(r[col.extra]) || null, supplier: txt(r[col.supplier]) || null,
          planned_submission: iso(r[col.plannedSub]), review_days: typeof r[col.review] === 'number' ? r[col.review] : null, planned_approval: iso(r[col.plannedApp]),
          required_for: txt(r[col.requiredFor]) || null, required_by: iso(r[col.requiredBy]), remarks: iRem >= 0 ? txt(r[iRem]) || null : null } });
      { const it = items[items.length - 1];   // marked "Not Required" in the log: closed – counted as approved, never overdue (Amer, 15-Dec)
        if (it.kind !== 'inspection' && it.status === 'NS' && [it.ref, it.status_text, it.extra && it.extra.remarks].some(v => /not\s*required/i.test(v || ''))) { it.status = 'NR'; it.extra = { ...(it.extra || {}), not_required: true }; } }
    }
    return items;
  }
  function readProc(XLSX, ws) {
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    const hi = rows.findIndex(r => r && /^s\s*\/?\s*n$/i.test(txt(r[0])));
    if (hi < 0) return [];
    const H = rows[hi].map(txt), f = re => H.findIndex(h => re.test(h));
    const c = { disc: f(/^Discipline/i), mat: f(/^Material$/i), lead: f(/^Lead Class/i), leadDays: f(/^Lead Time/i), appr: f(/^Material Approval/i), po: f(/^Latest PO/i), fabS: f(/Fabrication Start/i), fabF: f(/Fabrication Fin/i), del: f(/^Latest Delivery/i), req: f(/^Required on Site/i), inst: f(/^Installation Start/i), works: f(/^Installation Works/i), supp: f(/^Supplier/i), apo: f(/^Actual PO/i), adel: f(/^Actual Delivery/i), mir: f(/^MIR Status/i), rem: f(/^Remarks/i), poId: f(/^PO Activity ID/i), fabId: f(/^Fabrication Activity ID/i), delId: f(/^Delivery Activity ID/i) };
    const out = [];
    for (const r of rows.slice(hi + 1)) {
      if (!r || !(typeof r[0] === 'number' || /^\d+$/.test(txt(r[0])))) continue;
      const g = k => c[k] >= 0 ? r[c[k]] : null;
      out.push({ sn: +r[0], discipline: txt(g('disc')), material: txt(g('mat')), lead_class: txt(g('lead')) || null, lead_days: typeof g('leadDays') === 'number' ? g('leadDays') : null,
        approval_planned: iso(g('appr')), po_latest: iso(g('po')), fab_start: iso(g('fabS')), fab_finish: iso(g('fabF')), delivery_latest: iso(g('del')), required_on_site: iso(g('req')),
        installation_start: iso(g('inst')), installation: txt(g('works')) || null, supplier: txt(g('supp')) || null, actual_po: iso(g('apo')), actual_delivery: iso(g('adel')), mir: txt(g('mir')) || null, remarks: txt(g('rem')) || null,
        po_activity_id: txt(g('poId')).toUpperCase() || null, fab_activity_id: txt(g('fabId')).toUpperCase() || null, del_activity_id: txt(g('delId')).toUpperCase() || null });
    }
    return out;
  }
  // QA/QC registers (NCR / SOR) – read when Roma's workbook has such sheets; columns found by their headers
  function readReg(XLSX, ws) {
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    const hi = rows.findIndex(r => r && r.some(v => /^s\s*\/?\s*n\.?$/i.test(txt(v))));
    if (hi < 0) return [];
    const H = rows[hi].map(txt), f = re => H.findIndex(h => re.test(h)), fl = re => { let k = -1; H.forEach((h, i) => { if (re.test(h)) k = i; }); return k; };
    const iSn = H.findIndex(h => /^s\s*\/?\s*n\.?$/i.test(h));
    const c = { ref: f(/Ref/i), desc: f(/Description|Subject|Observation|Non.?Conform|Details/i), issued: f(/(Date\s*(of\s*)?(Issue|Issued|Raised|Received))|(Issue[d]?\s*Date)|^Date$/i),
      target: f(/Target|Due|Close.?out\s*by|Required/i), closed: f(/(Date\s*Closed)|(Clos(ed|ure|e.?out)\s*Date)/i), status: fl(/^Status/i), disc: f(/Discipline|Trade/i),
      loc: f(/Location|Area/i), by: f(/Issued\s*By|Raised\s*By|Originator/i), rem: f(/Remarks|Corrective|Action/i) };
    const out = [];
    for (const r of rows.slice(hi + 1)) {
      if (!r) continue;
      const sn = r[iSn], g = k => c[k] >= 0 ? r[c[k]] : null;
      if (!(typeof sn === 'number' || /^\d+$/.test(txt(sn)))) continue;
      if (!txt(g('desc')) && !txt(g('ref'))) continue;   // empty template row
      const st = txt(g('status')), closed = iso(g('closed'));
      out.push({ sn: +sn, ref: txt(g('ref')) || null, description: txt(g('desc')), issued: iso(g('issued')), target: iso(g('target')), closed_on: closed,
        open: !(closed || /clos/i.test(st)), status_text: st || null, discipline: txt(g('disc')) || null, location: txt(g('loc')) || null, by: txt(g('by')) || null, remarks: txt(g('rem')) || null });
    }
    return out;
  }
  function fromWorkbook(XLSX, wb) {
    const items = [], logs = {};
    for (const n of LOGS) { const ws = wb.Sheets[n]; if (!ws) continue; const it = readLog(XLSX, ws, n); if (it) { items.push(...it); logs[n] = it.length; } }
    if (!items.length) throw new Error('No submittal logs found in this file (expected sheets like "Material Submittal Log").');
    let asAt = null;
    const dash = wb.Sheets['Engineering Dashboard'];
    if (dash) { const rows = XLSX.utils.sheet_to_json(dash, { header: 1, raw: true, defval: null }); for (const r of rows) { const i = (r || []).findIndex(v => /status as at/i.test(txt(v))); if (i >= 0) { asAt = iso(r.slice(i + 1).find(v => v !== null && v !== '')); break; } } }
    if (!asAt) { const ws = wb.Sheets['Material Submittal Log']; if (ws) { const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null }); for (const r of rows.slice(0, 8)) for (const v of r || []) { const d = iso(v); if (d) { asAt = d; break; } } } }
    const proc = wb.Sheets['Procurement Log'] ? readProc(XLSX, wb.Sheets['Procurement Log']) : [];
    const longLead = wb.Sheets['Long Lead Items'] ? readProc(XLSX, wb.Sheets['Long Lead Items']) : [];
    const regSheet = re => wb.SheetNames.find(n => re.test(n));
    const nN = regSheet(/\bNCR|Non.?Conformance/i), sN = regSheet(/\bSOR\b|Site\s*Observation/i);
    const qa = { ncr: nN ? readReg(XLSX, wb.Sheets[nN]) : null, sor: sN ? readReg(XLSX, wb.Sheets[sN]) : null, sheets: { ncr: nN || null, sor: sN || null } };
    return { as_at: asAt, logs, items, procurement: proc, long_lead: longLead, qa };
  }
  // links submittal rows to P6 by log + S/N (description must agree), otherwise by description
  function link(items, links) {
    const by = {}; links.forEach(l => (by[l.log_name] = by[l.log_name] || []).push(l));
    let linked = 0, fromLog = 0, notInP6 = 0; const unmatched = [];
    for (const it of items) {
      // 1. the log's own Submission / Approval Activity ID columns
      if (it.log_sub_id === 'N/A' && (!it.log_app_id || it.log_app_id === 'N/A')) { it.sub_activity_id = it.app_activity_id = null; it.no_p6 = true; notInP6++; continue; }
      if (it.log_sub_id || it.log_app_id) { it.sub_activity_id = it.log_sub_id === 'N/A' ? null : it.log_sub_id || null; it.app_activity_id = it.log_app_id === 'N/A' ? null : it.log_app_id || null; linked++; fromLog++; continue; }
      // 2. otherwise the planner's link list
      const L = by[it.log_name]; if (!L) { if (it.kind !== 'inspection' && it.log_sub_id === null) unmatched.push(it); continue; }
      const l = L.find(x => x.sn === it.sn && norm(x.description) === norm(it.description)) || L.find(x => x.ref && it.ref && x.ref === it.ref) || L.find(x => norm(x.description) === norm(it.description))
        // same row number in the same log, and the row got its reference since the P6 list was made (description often reworded then)
        || L.find(x => x.sn === it.sn && !x.ref && it.ref && !items.some(o => o !== it && o.log_name === it.log_name && o.sn === it.sn));
      if (l) { it.sub_activity_id = l.sub_activity_id; it.app_activity_id = l.app_activity_id; if (l.sub_activity_id || l.app_activity_id) linked++; else it.no_p6 = true; }
      else unmatched.push(it);
    }
    return { linked, fromLog, notInP6, unmatched };
  }
  // KPIs as on Roma's Engineering Dashboard: submittal logs only (not MIR/WIR), one count per reference
  function summary(items, asAt) {
    const sub = items.filter(i => i.kind !== 'inspection');
    const uniq = {}; for (const i of sub) { const k = i.log_name + '|' + (i.ref || '#' + i.sn); if (!uniq[k]) uniq[k] = i; }
    const u = Object.values(uniq), c = s => u.filter(i => i.status === s).length;
    // same definitions as Roma's dashboard, but against the log's status date (her sheet uses TODAY())
    const overdueSub = u.filter(i => i.status === 'NS' && i.extra.planned_submission && i.extra.planned_submission < asAt);
    const overdueApp = u.filter(i => !['A', 'B', 'NR', 'NS'].includes(i.status) && i.extra.planned_approval && i.extra.planned_approval < asAt);   // submitted only – a not-submitted item is already counted once above
    return { total: u.length, approved: c('A') + c('B') + c('NR'), A: c('A'), B: c('B'), NR: c('NR'), review: c('UR'), C: c('C'), D: c('D'), NS: c('NS'), submitted: u.length - c('NS'),
      overdue_submission: overdueSub.length, overdue_approval: overdueApp.length,
      inspections: { total: items.length - sub.length, approved: items.filter(i => i.kind === 'inspection' && ['A', 'B'].includes(i.status)).length } };
  }
  const isOverdue = (i, asAt) => i.kind !== 'inspection' && ((i.status === 'NS' && i.extra.planned_submission && i.extra.planned_submission < asAt) || (!['A', 'B', 'NR'].includes(i.status) && i.extra.planned_approval && i.extra.planned_approval < asAt));
  const api = { fromWorkbook, link, summary, isOverdue, LOGS, norm };
  if (typeof module !== 'undefined') module.exports = api; else root.SubLog = api;
})(this);
