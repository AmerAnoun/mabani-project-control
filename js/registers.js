/* MABANI PMCS – project registers from the Baseline Rev.01 submission (App 2.6)
   authority()     : P241 - Authority Matrix Rev.01.xlsx   → NOC / permit items, three stages each (drawings / stage inspection / final inspection)
   pcps()          : P241 - PC & PS Items Log Rev.01.xlsx  → PC supply-rate items and PS items
   equipmentPlan() : P241 - Baseline Supporting Data Rev.01.xlsx, sheet "Equipment" → maximum units per item per month
   pcpsStatus()    : each PC material's status from Roma's submittal log (sample, material approval, latest PO)
   nocRows()       : the NOC / permit tracker rows for a report period
   p6Feed()        : actual dates in the uploaded matrix that the linked P6 activities do not show yet (for the planner's next P6 update) */
(function (root) {
  const txt = v => v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
  const iso = v => {
    if (v === null || v === undefined || v === '' || v === '–' || v === '-') return null;
    if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5).toISOString().slice(0, 10);
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); return m ? m[0] : null;
  };
  const na = v => /^[–-]$/.test(txt(v));
  const rowsOf = (XLSX, ws) => XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });

  // column T "Remarks / Gate": the gate (from the programme) first, the remarks after it, on a new line or after the first full stop
  const splitGate = v => { const s = v === null || v === undefined ? '' : String(v).replace(/\r\n?/g, '\n').trim(); if (!/^Gate:/i.test(s)) return { gate: null, remarks: s || null }; const m = /^(.*?)(?:\n|\. +| (?=Consultant approval))([\s\S]+)$/.exec(s); return m ? { gate: txt(m[1]), remarks: m[2].trim() || null } : { gate: txt(s).replace(/\.$/, ''), remarks: null }; };

  // does the status agree with the dates? fix = the status that the dates give; why = what does not agree. Without a clear answer there is no fix, only the note
  function stageCheck(s, now) {
    if (!s) return null; const st = s.status || 'Not Started', ap = /^approved/i.test(st), W = (why, fix) => ({ why, fix: fix || null, st });
    if ((s.sub_act && s.sub_act > now) || (s.app_act && s.app_act > now)) return W('has a date in the future');
    if (s.sub_act && s.app_act && s.app_act < s.sub_act) return W('approved before it was submitted');
    if (s.app_act) return ap || /^expired/i.test(st) ? null : W('has an approval date, but the status is {s}', /^(rejected|n\/?a)$/i.test(st) ? null : 'Approved');
    if (ap) return W('approved, but no approval date');
    if (s.sub_act) return /^not started$/i.test(st) ? W('has a submission date, but the status is {s}', 'Submitted') : /^n\/?a$/i.test(st) ? W('has a submission date, but the status is {s}') : null;
    return /^submitted$/i.test(st) ? W('submitted, but no submission date') : null;
  }
  const authorityCheck = (items, now) => (items || []).flatMap(it => ['drawings', 'stage', 'final'].map(k => { const c = stageCheck(it[k], now); return c && { ref: it.ref, item: it.item, k, ...c }; }).filter(Boolean));

  function authority(XLSX, wb) {
    const ws = wb.Sheets['Authority Matrix'] || wb.Sheets[wb.SheetNames[0]];
    const R = rowsOf(XLSX, ws);
    const h = R.findIndex(r => r && txt(r[0]) === 'Ref. No.');
    if (h < 0) throw new Error('This is not the Authority Matrix: the "Ref. No." header row was not found.');
    const items = []; let group = '';
    const stage = (r, i) => na(r[i]) && na(r[i + 2]) ? null : { sub_plan: iso(r[i]), sub_act: iso(r[i + 1]), app_plan: iso(r[i + 2]), app_act: iso(r[i + 3]), status: txt(r[i + 4]) || 'Not Started' };
    for (const r of R.slice(h + 2)) {
      if (!r || r.every(v => v === null || v === '')) continue;
      const a = txt(r[0]);
      if (/^Notes:?$/i.test(a)) break;
      if (!/^P\d+-AUT-\d+/.test(a)) { if (a) group = a; continue; }
      items.push({ ref: a, authority: group, item: txt(r[1]), drawings: stage(r, 2), stage: stage(r, 7), final: stage(r, 12), validity: txt(r[17]) || null, responsible: txt(r[18]) || null, ...splitGate(r[19]) });
    }
    if (!items.length) throw new Error('No authority items found (Ref. No. like ' + window.PC_CODE + '-AUT-01).');
    return { title: txt(R[0] && R[0].find(v => v)) || 'Authority Matrix', items };
  }

  function pcps(XLSX, wb) {
    const ws = wb.Sheets['PC & PS Items Log'] || wb.Sheets[wb.SheetNames[0]];
    const R = rowsOf(XLSX, ws);
    const ps = [], pc = [];
    let mode = '', H = null;
    for (const r of R) {
      if (!r) continue; const a = txt(r[0]);
      if (/^A\. Provisional Sum/i.test(a)) { mode = 'ps'; H = null; continue; }
      if (/^B\. Prime Cost/i.test(a)) { mode = 'pc'; H = null; continue; }
      if (a === 'No.') { H = r.map(txt); continue; }
      if (!H || !mode) continue;
      const c = n => H.indexOf(n), g = n => r[c(n)];
      if (mode === 'ps') { if (txt(g('Description'))) ps.push({ no: a, boq: txt(g('BOQ Item')), description: txt(g('Description')), amount: typeof g('Amount (AED)') === 'number' ? g('Amount (AED)') : null, activity: txt(g('Programme Activity')) || null }); continue; }
      if (!/^\d+$/.test(a)) continue;
      pc.push({ no: +a, boq: txt(g('BOQ Item')), description: txt(g('Description')), qty: g('Qty'), unit: txt(g('Unit')), amount: g('BOQ Amount (AED)'), rate: g('PC Supply Rate (AED/m2)'),
        material: txt(g('Material')), sample: txt(g('Sample Activity')), sample_finish: iso(g('Sample - Planned Finish')), approval_plan: iso(g('Material Approval - Planned')), latest_po: iso(g('Latest PO')), install_start: iso(g('Installation Start')) });
    }
    if (!pc.length && !ps.length) throw new Error('No PC / PS items found in this file.');
    return { ps, pc, nil_ps: ps.length === 1 && /^nil/i.test(ps[0].description) };
  }

  function equipmentPlan(XLSX, wb) {
    const ws = wb.Sheets['Equipment']; if (!ws) throw new Error('The Baseline Supporting Data file has no "Equipment" sheet.');
    const R = rowsOf(XLSX, ws);
    const h = R.findIndex(r => r && txt(r[0]) === 'Description'); if (h < 0) throw new Error('Equipment sheet: "Description" header not found.');
    const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
    const months = R[h].slice(1).map(v => { const m = /^([A-Za-z]{3})-(\d{2})$/.exec(txt(v)); return m ? `20${m[2]}-${String(MON[m[1]]).padStart(2, '0')}` : null; });
    const items = [], total = {};
    for (const r of R.slice(h + 1)) {
      if (!r || !txt(r[0])) continue; const name = txt(r[0]);
      if (/^Site working days/i.test(name) || /^Total equipment-days/i.test(name)) continue;
      const vals = {}; months.forEach((m, i) => { if (m) { const v = r[i + 1]; vals[m] = typeof v === 'number' ? v : 0; } });
      if (/^Total units/i.test(name)) Object.assign(total, vals); else items.push({ name, months: vals });
    }
    return { items, total, months: months.filter(Boolean) };
  }

  // PC items grouped by material, with the status from Roma's log (as at the cut-off)
  function pcpsStatus(reg, log) {
    const norm = s => txt(s).toLowerCase();
    const byMat = {};
    (reg?.pc || []).forEach(p => { (byMat[p.material] = byMat[p.material] || []).push(p); });
    const items = log?.items || [], proc = log?.procurement || [];
    const latest = (logName, desc) => { const m = items.filter(i => i.log_name === logName && norm(i.description) === norm(desc)); return m[m.length - 1] || null; };
    return Object.entries(byMat).map(([mat, list]) => {
      const mt = latest('Material Submittal Log', mat), sm = latest('Samples & Mock-ups Log', list[0].sample);
      const pr = proc.find(p => norm(p.material) === norm(mat));
      const submitted = !!(mt && mt.status && mt.status !== 'NS');
      const codes = list.map(p => (/Type ([A-Z0-9-]+)/.exec(p.description) || [])[1]).filter(Boolean);
      return {
        material: mat, boq: list.map(p => p.boq), amount: list.reduce((s, p) => s + (+p.amount || 0), 0), codes, descriptions: list.map(p => p.description),
        quotation: submitted ? 'Yes' : 'No', material_status: mt ? mt.status : 'NS', sample_status: sm ? sm.status : 'NS',
        target: (pr && (pr.actual_po || pr.po_latest)) || list.map(p => p.latest_po).filter(Boolean).sort()[0] || null, po_actual: pr ? pr.actual_po : null,
      };
    }).sort((a, b) => (a.target || '9').localeCompare(b.target || '9'));
  }

  // NOC / permit rows for the period: anything submitted, due, overdue or approved in the window
  function nocRows(reg, from, to, ahead = 28) {
    const until = new Date(Date.parse(to + 'T00:00:00Z') + ahead * 864e5).toISOString().slice(0, 10);
    const NAMES = { drawings: 'Drawing approval / permit', stage: 'Stage inspection', final: 'Final inspection' };
    const out = [];
    for (const it of reg?.items || []) for (const k of ['drawings', 'stage', 'final']) {
      const s = it[k]; if (!s) continue;
      const approved = /approved/i.test(s.status) || !!s.app_act;
      const inPeriod = d => d && d >= from && d <= to;
      const due = d => d && d > to && d <= until;
      const overdue = !approved && ((s.app_plan && s.app_plan <= to) || (!s.sub_act && s.sub_plan && s.sub_plan <= to));
      const active = inPeriod(s.sub_act) || inPeriod(s.app_act) || (s.sub_act && !approved) || overdue || (!approved && (due(s.sub_plan) || due(s.app_plan)));
      if (!active) continue;
      const status = approved ? `Approved${s.app_act ? ' ' + s.app_act : ''}` : s.sub_act ? `Submitted ${s.sub_act} – under review` : overdue ? 'Overdue' : 'Not started';
      out.push({ ref: it.ref, item: `${it.item} – ${NAMES[k]}`, authority: it.authority, required: (splitGate(it.gate).gate || it.gate || '').replace(/^Gate:\s*/, ''), status, plan: s.app_plan || s.sub_plan, overdue, approved, sub_plan: s.sub_plan, app_plan: s.app_plan });
    }
    return out.sort((a, b) => (a.plan || '').localeCompare(b.plan || ''));
  }

  // link each authority stage to its P6 activities (Baseline Rev.01): same plan dates, authority code in the activity ID
  const CODE = [[/Civil Defence/i, 'CD'], [/TAQA Distribution|Electric/i, 'EL'], [/DMT|IDAS|Roads/i, 'RD'], [/Sewerage/i, 'SWD'], [/Water/i, 'WTR'], [/Etisalat|Telecom/i, 'TEL'], [/ADMCC|Monitoring/i, 'MCC'], [/ITC|Transport/i, 'ITC'], [/Awqaf/i, 'AWQ'], [/Police/i, 'POL'], [/Municipality|ADM/i, 'ADM']];
  function linkAuthority(reg, baseline) {
    const B = baseline, words = s => txt(s).toLowerCase().split(/[^a-z]+/).filter(w => w.length > 2 && !['and', 'the', 'plan', 'for'].includes(w));
    const best = (list, item) => { if (list.length < 2) return list[0] || null; const w = words(item); return list.map(b => ({ b, n: words(b.name).filter(x => w.includes(x)).length })).sort((x, y) => y.n - x.n)[0].b; };
    for (const it of reg.items) {
      const code = (CODE.find(([re]) => re.test(it.authority + ' ' + it.item)) || [])[1];
      const L = it.links = {};
      if (it.drawings) {
        const d = it.drawings, pre = code && code !== 'ADM' ? `PRE-ADA-${code}-` : 'PRE-ADA-ADM-';
        const sub = B.filter(b => (b.id.startsWith(pre + 'SUB') || b.id.startsWith('PRE-MPL-SUB')) && b.blf === d.sub_plan), app = B.filter(b => (b.id.startsWith(pre + 'APP') || b.id.startsWith('PRE-MPL-APP')) && b.blf === d.app_plan);
        L.drawings = { sub: best(sub, it.item)?.id || null, app: best(app, it.item)?.id || null };
      }
      if (it.stage) { const a = best(B.filter(b => b.id.startsWith('PRE-PGI-ADM') && b.blf === it.stage.app_plan), it.item); L.stage = { sub: a?.id || null, app: a?.id || null, single: true }; }
      if (it.final) {
        const f = it.final;
        if (code && code !== 'ADM' && B.some(b => b.id.startsWith(`HO-AUT-${code}-`))) L.final = { sub: `HO-AUT-${code}-INS-1000`, app: `HO-AUT-${code}-APR-1000` };
        else {
          const sub = B.filter(b => /^HO-(ADM|GIS|BCC|PWR)/.test(b.id) && b.bls === f.sub_plan), app = B.filter(b => /^HO-(ADM|GIS|BCC|PWR|AUT-[A-Z]+-APR)/.test(b.id) && b.blf === f.app_plan);
          L.final = { sub: best(sub, it.item)?.id || null, app: best(app, it.item)?.id || null };
        }
      }
    }
    return reg;
  }
  // actual dates from the P6 update for every linked stage (entries typed in the app are kept)
  function syncAuthority(reg, acts) {
    let n = 0;
    for (const it of reg.items) for (const k of ['drawings', 'stage', 'final']) {
      const s = it[k], l = it.links && it.links[k]; if (!s || !l) continue;
      const sa = l.sub && acts[l.sub], aa = l.app && acts[l.app];
      const subAct = l.single ? sa?.act_start : sa?.act_finish, appAct = aa?.act_finish;
      if (!s.sub_act && subAct && s.sub_src !== 'app') { s.sub_act = subAct; s.sub_src = 'P6'; n++; }
      if (!s.app_act && appAct && s.app_src !== 'app') { s.app_act = appAct; s.app_src = 'P6'; n++; }
      if (s.app_act && !/approved/i.test(s.status)) s.status = 'Approved';
      else if (!s.app_act && s.sub_act && /not started/i.test(s.status)) s.status = 'Submitted';
    }
    return n;
  }

  // the uploaded matrix feeds the P6 update: actual dates in the matrix that the linked P6 activity does not have (or has differently)
  function p6Feed(reg, acts) {
    const NAMES = { drawings: 'Drawing approval / permit', stage: 'Stage inspection', final: 'Final inspection' };
    const out = [];
    for (const it of reg?.items || []) for (const k of ['drawings', 'stage', 'final']) {
      const s = it[k], l = (it.links && it.links[k]) || {}; if (!s) continue;
      const add = (date, id, field) => {
        if (!date) return; const a = id && acts[id]; const p6 = a ? (field === 'Actual start' ? a.act_start : a.act_finish) : null;
        if (p6 === date) return;
        out.push({ ref: it.ref, item: `${it.item} – ${NAMES[k]}`, act: id || null, name: a ? a.name : null, field, date, p6: p6 || null });
      };
      if (l.single) { add(s.sub_act, l.sub, 'Actual start'); add(s.app_act, l.app, 'Actual finish'); }
      else { add(s.sub_act, l.sub, 'Actual finish'); add(s.app_act, l.app, 'Actual finish'); }
    }
    return out;
  }

  // risks the app proposes from the period's data; each has a stable key so a declined proposal is not offered again
  // inp: { calc, prog, cutoff, log, entries (progress entries), issues, finance, rows (current register) }
  function proposeRisks(inp) {
    const out = [], dd = inp.cutoff, a = inp.calc || {};
    const add = (key, description, prob, impact, mitigation, why) => out.push({ key, description, prob, impact, mitigation, why });
    const d4 = s => { if (!s) return '–'; const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; const [y, m, d] = s.split('-'); return `${d}-${M[+m - 1]}-${y}`; };
    if (a.slippage > 0) add('slippage', `Forecast completion ${a.slippage} days beyond the contract completion`, 3, 4, 'Recovery programme for the critical path; additional resources for the delayed activities', `P6 forecast ${d4(a.forecast)}`);
    if (a.spi && a.spi < 0.95) add('spi', `Progress behind plan (SPI ${a.spi.toFixed(2)})`, 3, 3, 'Catch-up plan for the activities behind schedule; weekly monitoring with the site team', 'Dashboard calculation');
    (a.milestones || []).filter(m => /risk/i.test(m.status)).forEach(m => add('ms:' + m.id, `Milestone at risk: ${m.name} (forecast ${m.slip} days late)`, 3, 4, 'Recover the driving activities of the milestone', `Milestone ${m.id}`));
    const proc = inp.log?.procurement || [];
    proc.filter(p => !p.actual_po && p.po_latest && p.po_latest <= dd).forEach(p => add('po:' + p.material, `PO overdue: ${p.material} (latest PO date ${d4(p.po_latest)})`, /long/i.test(p.lead_class || '') ? 3 : 2, /long/i.test(p.lead_class || '') ? 4 : 3, 'Issue the PO; confirm delivery dates with the supplier', 'Procurement Log'));
    proc.filter(p => p.actual_po && !p.actual_delivery && p.delivery_latest && p.delivery_latest < dd).forEach(p => add('del:' + p.material, `Delivery late: ${p.material} (planned ${d4(p.delivery_latest)})`, 2, 3, 'Expedite the delivery with the supplier', 'Procurement Log'));
    const longLead = new Set(proc.filter(p => /long/i.test(p.lead_class || '')).map(p => p.material.toLowerCase()));
    const latest = {}; (inp.log?.items || []).forEach(i => { latest[i.log_name + '|' + (i.ref || i.description)] = i; });
    Object.values(latest).filter(i => ['C', 'D'].includes(i.status) && (longLead.has(String(i.description).toLowerCase()) || /Shop Drawing/.test(i.log_name))).forEach(i =>
      add('sub:' + (i.ref || i.description), `${i.description} returned Code ${i.status} (${i.log_name.replace(' Log', '')})`, 2, 3, 'Revise and resubmit with priority; follow up the Consultant review', i.ref || i.log_name));
    // Tareef's remarks on activities that are overdue against plan (latest remark per activity)
    const acts = inp.prog?.acts || {}, lastRm = {};
    (inp.entries || []).filter(e => e.remark).forEach(e => { lastRm[e.activity_id] = e; });
    Object.values(lastRm).forEach(e => { const x = acts[e.activity_id]; if (!x || x.status === 'TK_Complete') return; const late = (x.finish && x.finish < dd) || (x.status === 'TK_NotStart' && x.start && x.start < dd); if (!late) return;
      add('rm:' + e.activity_id, `${x.name}${x.wbs && /MSQ/.test(x.wbs) ? ' – Mosque' : x.wbs && /RES/.test(x.wbs) ? ' – Residence' : ''}: ${e.remark}`, 2, 3, '', `Site remark ${d4(String(e.entered_at).slice(0, 10))} (${e.activity_id})`); });
    (inp.issues || []).filter(i => i.status === 'active').forEach(i => add('iss:' + i.id, i.text, 2, 3, '', 'Key issue'));
    const f = inp.finance?.summary; if (f && (f.certified || 0) - (f.paid || 0) > 0) add('pay', `Outstanding payment AED ${Math.round(f.certified - f.paid).toLocaleString('en-US')} (IPC-${String(f.ipc_no || 0).padStart(2, '0')})`, 2, 3, 'Follow up the payment with the Client', 'Finance update');
    const known = new Set([...(inp.rows || []).map(r => r.key).filter(Boolean), ...(inp.declined || [])]);
    return out.filter(p => !known.has(p.key));
  }

  const api = { splitGate, stageCheck, authorityCheck, authority, pcps, equipmentPlan, pcpsStatus, nocRows, linkAuthority, syncAuthority, p6Feed, proposeRisks };
  if (typeof module !== 'undefined') module.exports = api; else root.Registers = api;
})(this);
