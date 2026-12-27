/* Status rules engine – proposes the P6 update for one cut-off (agreed rules, P241 workflow review 10–11 Dec-2026).
   Inputs are what the app already holds; output is one proposal per activity whose status / dates / remaining change.
   Rules: documents (submission / approval), procurement (PO / fabrication / delivery), construction (site entries).
   Existing actual dates are never overwritten; completed activities are never touched. */
(function (root) {
  const DAY = 864e5;
  const D = s => new Date(s + 'T00:00:00Z');
  const S = d => d.toISOString().slice(0, 10);
  const add = (s, n) => S(new Date(D(s).getTime() + n * DAY));
  const min = a => a.filter(Boolean).sort()[0] || null;
  const max = a => a.filter(Boolean).sort().slice(-1)[0] || null;

  function Cal(c) {
    const wd = new Set((c && c.workdays) || [1, 2, 3, 4, 6, 7]), hol = new Set((c && c.holidays) || []);
    const isoDow = s => { const d = D(s).getUTCDay(); return d === 0 ? 7 : d; };
    const work = s => wd.has(isoDow(s)) && !hol.has(s);
    return {
      work,
      next: (s, n = 1) => { let x = s; while (n > 0) { x = add(x, 1); if (work(x)) n--; } return x; },       // n working days after s
      onOrAfter: s => { let x = s; while (!work(x)) x = add(x, 1); return x; },
      elapsed: (a, b) => { if (!a || a > b) return 0; let n = 0; for (let x = a; x <= b; x = add(x, 1)) n += work(x) ? 1 : 0; return n; },   // a..b inclusive
      finishAfter(start, dur) { let x = this.onOrAfter(start), n = 1; while (n < dur) { x = add(x, 1); if (work(x)) n++; } return x; },
    };
  }

  function run(I) {
    const cutoff = I.cutoff, pstart = I.projectStart || null;
    const clamp = s => (s && pstart && s < pstart ? pstart : s);
    const A = {}; I.activities.forEach(a => A[a.activity_id] = a);
    const cals = {}; (I.calendars || []).forEach(c => cals[c.id] = Cal(c));
    const calOf = a => cals[a.calendar_id] || Cal(null);
    const preds = {}; (I.links || []).forEach(l => (preds[l.activity_id] = preds[l.activity_id] || []).push(l.pred_id));
    const out = {};      // activity_id -> proposal
    const R = (id, to, rule, source, group, extra = {}) => {
      const a = A[id]; if (!a) return;
      const from = { status: a.status, start: a.act_start, finish: a.act_finish, rem: a.rem_dur };
      // existing actuals are never overwritten
      if (a.status === 'Complete') return;
      const notes = [];
      if (a.act_start && to.start !== a.act_start && to.status !== 'Not Started') { if (to.start) notes.push(`rule start ${to.start} → kept existing actual start ${a.act_start}`); to.start = a.act_start; }
      if (a.act_start && to.status === 'Not Started') { to = { status: 'In Progress', start: a.act_start, finish: null, rem: from.rem }; notes.push('already started in P6 – kept in progress'); }
      if (to.status === 'In Progress' && to.rem_by_elapsed) {
        const prevRem = (I.prevApproved || {})[id];
        if (I.prevCutoff && a.status === 'In Progress' && to.start === a.act_start && prevRem !== undefined && prevRem !== null && a.rem_dur !== null && Number(prevRem) !== Number(a.rem_dur)) {
          // the planner changed the remaining duration in P6 after the last approval: continue from his value (decision 14-Dec-2026, FAB-1000)
          to.rem = Math.max(to.hold !== false ? 1 : 0, Number(a.rem_dur) - calOf(a).elapsed(add(I.prevCutoff, 1), cutoff));
          notes.push(`continued from your P6 value ${Number(a.rem_dur)} d (app had approved ${Number(prevRem)} d)`);
        } else to.rem = elapsedRem(a, to.start, to.hold !== false);
      }
      delete to.rem_by_elapsed; delete to.hold;
      if (to.status === 'Complete') to.rem = 0;
      if (to.status === 'Not Started') { to.start = null; to.finish = null; to.rem = a.orig_dur; }
      const changed = to.status !== from.status || (to.start || null) !== (from.start || null) || (to.finish || null) !== (from.finish || null) || Number(to.rem) !== Number(from.rem);
      out[id] = { activity_id: id, name: a.name, kind: a.kind, group, rule, source, from, to, changed, notes: notes.concat(extra.notes || []), entry: extra.entry || null };
    };
    const elapsedRem = (a, start, hold) => { const r = (+a.orig_dur || 0) - calOf(a).elapsed(start, cutoff); return Math.max(hold ? 1 : 0, r); };
    const doneDate = id => { const p = out[id]; if (p && p.to.status === 'Complete') return p.to.finish; const a = A[id]; return a && a.status === 'Complete' ? a.act_finish : null; };

    // ---------------------------------------------------------------- documents
    const ok = c => c === 'A' || c === 'B';
    const firstOk = revs => { for (const r of revs || []) if (r.returned && r.returned <= cutoff && ok(r.code)) return r.returned; return null; };
    const subDate = it => { const s = ((it.revisions || [])[0] || {}).submitted; return s && s <= cutoff ? s : null; };
    const bySub = {}, byApp = {};
    for (const it of I.subItems || []) {
      if (it.kind === 'inspection' || (it.extra && it.extra.kind === 'inspection')) continue;
      if (it.status === 'D') continue;                       // finally rejected alternative – not counted
      if (it.sub_activity_id) (bySub[it.sub_activity_id] = bySub[it.sub_activity_id] || []).push(it);
      if (it.app_activity_id) (byApp[it.app_activity_id] = byApp[it.app_activity_id] || []).push(it);
    }
    const src = its => its.map(i => `${i.log_name.replace(/ Log$/, '')} #${i.sn}`).join(' + ');
    const facts = its => { const subs = its.map(subDate), apprs = its.map(i => firstOk(i.revisions));
      return { first: min(subs), all: subs.every(Boolean) ? max(subs) : null, appr: apprs.every(Boolean) ? max(apprs) : null, n: its.length }; };

    // "Not Required" in the log (Amer, 15-Dec): closed as complete at the baseline dates (not later than the cut-off); other log items on the same activity decide if any
    const nr = its => its.length && its.every(i => i.status === 'NR');
    const closeNR = (id, its) => { const a = A[id]; const s0 = a.bl_start && a.bl_start <= cutoff ? a.bl_start : cutoff, f0 = a.bl_finish && a.bl_finish <= cutoff ? a.bl_finish : cutoff;
      R(id, { status: 'Complete', start: clamp(s0), finish: clamp(f0 < s0 ? s0 : f0) }, 'Not required in the log: closed at baseline dates (cut-off if later)', src(its), 'documents'); };
    for (const k of Object.keys(bySub)) if (!nr(bySub[k])) bySub[k] = bySub[k].filter(i => i.status !== 'NR');
    for (const k of Object.keys(byApp)) if (!nr(byApp[k])) byApp[k] = byApp[k].filter(i => i.status !== 'NR');
    for (const [id, its] of Object.entries(bySub)) {
      const a = A[id]; if (!a) continue;
      if (nr(its)) { closeNR(id, its); continue; }
      const f = facts(its), bs = a.bl_start, single = !its.some(i => i.app_activity_id);   // samples / mock-ups: one activity covers submission and approval
      if (single) {
        const start = f.first ? (bs && bs < f.first ? bs : f.first) : (bs && bs <= cutoff ? bs : null);
        if (f.appr) R(id, { status: 'Complete', start: clamp(start || f.appr), finish: clamp(f.appr) }, 'Returned Code A/B', src(its), 'documents');
        else if (start) R(id, { status: 'In Progress', start: clamp(start), finish: null, rem_by_elapsed: true }, f.first ? 'Submitted, under review: by elapsed, held at 1 day' : 'Not submitted, baseline start passed: by elapsed, held at 1 day', src(its), 'documents');
        else R(id, { status: 'Not Started' }, 'Not submitted, baseline start not reached', src(its), 'documents');
        continue;
      }
      if (f.all) R(id, { status: 'Complete', start: clamp(bs && f.all > bs ? bs : f.all), finish: clamp(f.all) }, bs && f.all > bs ? 'Submitted after baseline start: AS = baseline start, AF = submission' : 'Submitted on/before baseline start: AS = AF = submission' + (f.n > 1 ? ` (all ${f.n} log items)` : ''), src(its), 'documents');
      else if (f.first) R(id, { status: 'In Progress', start: clamp(min([f.first, bs])), finish: null, rem_by_elapsed: true }, `Partly submitted (${f.n} log items): by elapsed, held at 1 day`, src(its), 'documents');
      else if (bs && bs <= cutoff) R(id, { status: 'In Progress', start: clamp(bs), finish: null, rem_by_elapsed: true }, 'Not submitted, baseline start passed: by elapsed, held at 1 day', src(its), 'documents');
      else R(id, { status: 'Not Started' }, 'Not submitted, baseline start not reached', src(its), 'documents');
    }
    for (const [id, its] of Object.entries(byApp)) {
      const a = A[id]; if (!a) continue;
      if (nr(its)) { closeNR(id, its); continue; }
      const f = facts(its);
      if (!f.first) { R(id, { status: 'Not Started' }, 'Not yet submitted', src(its), 'documents'); continue; }
      let start = calOf(a).next(f.first);
      if (!f.appr && start > cutoff) { R(id, { status: 'Not Started' }, 'Submitted on the cut-off day – review starts next working day', src(its), 'documents'); continue; }
      if (f.appr) { if (f.appr < start) start = f.appr; R(id, { status: 'Complete', start: clamp(start), finish: clamp(f.appr) }, 'Returned Code A/B' + (f.n > 1 ? ` (all ${f.n} log items)` : ''), src(its), 'documents'); }
      else R(id, { status: 'In Progress', start: clamp(start), finish: null, rem_by_elapsed: true }, 'Under review / Code C–D: by elapsed, held at 1 day', src(its), 'documents');
    }

    // ---------------------------------------------------------------- procurement
    // per activity: earliest PO date and earliest first delivery over the procurement items that use it
    const poDate = {}, dlvDate = {}, rowsOf = {};
    const firstDn = {}; (I.dns || []).forEach(d => { if (d.procurement_item_id && d.received_date && (!firstDn[d.procurement_item_id] || d.received_date < firstDn[d.procurement_item_id])) firstDn[d.procurement_item_id] = d.received_date; });
    for (const p of I.procItems || []) {
      const po = p.po_date || (p.log && p.log.actual_po) || null, dl = firstDn[p.id] || p.sub_delivery || (p.log && p.log.actual_delivery) || null;   // subcontractor's reported delivery (2.7.3)
      const srcp = `Procurement #${p.sn}`;
      for (const k of ['po_activity_id', 'fab_activity_id', 'del_activity_id']) { const id = p[k]; if (!id) continue;
        (rowsOf[id] = rowsOf[id] || []).push(srcp);
        if (po && po <= cutoff) poDate[id] = min([poDate[id], po]);
        if (dl && dl <= cutoff) dlvDate[id] = min([dlvDate[id], dl]); }
    }
    const partner = (id, want) => { for (const p of I.procItems || []) if ([p.po_activity_id, p.fab_activity_id, p.del_activity_id].includes(id) && p[want]) return p[want]; return null; };
    const ofKind = k => Object.keys(rowsOf).filter(id => A[id] && A[id].kind === k);
    for (const id of ofKind('Purchase Order')) {
      const a = A[id], cal = calOf(a), apprs = (preds[id] || []).filter(p => A[p] && A[p].kind === 'Material Approval'), ad = apprs.map(doneDate), po = poDate[id], s = rowsOf[id].join(' + ');
      if (apprs.length && ad.every(Boolean)) {
        let start = cal.next(max(ad)); if (po && po < start) start = po;
        if (po) R(id, { status: 'Complete', start: clamp(start), finish: clamp(po) }, 'PO issued: AS = approval + 1, AF = PO date', s, 'procurement');
        else R(id, { status: 'In Progress', start: clamp(start), finish: null, rem_by_elapsed: true }, 'Approved, PO pending: by elapsed, held at 1 day', s, 'procurement');
      } else if (po) R(id, { status: 'Complete', start: clamp(po), finish: clamp(po) }, 'PO before approval: AS = AF = PO date', s, 'procurement');
      else R(id, { status: 'Not Started' }, 'Material approval not complete', s, 'procurement');
    }
    for (const id of ofKind('Fabrication')) {
      const a = A[id], cal = calOf(a), s = rowsOf[id].join(' + '), po = partner(id, 'po_activity_id'), pod = po && doneDate(po);
      if (!pod) { R(id, { status: 'Not Started' }, 'PO not issued', s, 'procurement'); continue; }
      const start = cal.next(pod), auto = cal.finishAfter(start, Math.max(1, Math.round(+a.orig_dur || 1))), dl = dlvDate[id];
      let fin = null;
      if (dl && add(dl, -1) < auto) fin = add(dl, -1) < start ? start : add(dl, -1);
      else if (auto <= cutoff) fin = auto;
      if (fin) R(id, { status: 'Complete', start, finish: fin }, dl && fin < auto ? 'Closed at first delivery − 1' : 'Closed automatically: planned duration elapsed', s, 'procurement');
      else if (start > cutoff) R(id, { status: 'Not Started' }, 'Starts after cut-off (PO + 1)', s, 'procurement');
      else R(id, { status: 'In Progress', start, finish: null, rem_by_elapsed: true, hold: false }, 'By elapsed, closes automatically', s, 'procurement');
    }
    for (const id of ofKind('Delivery')) {
      const a = A[id], cal = calOf(a), s = rowsOf[id].join(' + ');
      const fab = partner(id, 'fab_activity_id'), po = partner(id, 'po_activity_id'), base = fab ? doneDate(fab) : po ? doneDate(po) : null, dl = dlvDate[id];
      if (!base) { R(id, { status: 'Not Started' }, fab ? 'Fabrication not complete' : 'PO not issued', s, 'procurement'); continue; }
      let start = cal.next(base);
      if (dl) { if (dl < start) start = dl; R(id, { status: 'Complete', start, finish: dl }, 'First delivery received on site', s, 'procurement'); }
      else if (start > cutoff) R(id, { status: 'Not Started' }, 'Starts after cut-off', s, 'procurement');
      else R(id, { status: 'In Progress', start, finish: null, rem_by_elapsed: true }, 'Awaiting first delivery: by elapsed, held at 1 day', s, 'procurement');
    }

    // ---------------------------------------------------------------- construction (site engineer's entries)
    const latest = {}; (I.entries || []).forEach(e => { if (!latest[e.activity_id] || e.entered_at > latest[e.activity_id].entered_at) latest[e.activity_id] = e; });
    for (const e of Object.values(latest)) {
      const a = A[e.activity_id]; if (!a) continue;
      const pct = +e.pct || 0, orig = +a.orig_dur || 0;
      let to;
      if (pct >= 100) to = { status: 'Complete', start: e.act_start, finish: e.act_finish };
      else if (pct > 0 || e.act_start) to = { status: 'In Progress', start: e.act_start, finish: null, rem: Math.max(1, Math.round(orig * (1 - pct / 100) * 10) / 10) };
      else to = { status: 'Not Started' };
      const notes = []; if (e.remark) notes.push('Site remark: ' + e.remark);
      if (a.status === 'Complete') notes.push('already complete in P6 – entry ignored');
      R(a.activity_id, to, pct >= 100 ? 'Site entry: 100%, actual finish' : `Site entry: ${pct}% → remaining = ${orig} × (1 − ${pct}%)`, 'Site entry', 'construction', { notes, entry: e });
    }

    // ---------------------------------------------------------------- authorities (Dunia's matrix) and advance payment (Finance) – Amer 27-Dec-2026 21:27
    // every matrix item that uses the activity must be done before the activity closes (e.g. three road items share one inspection)
    const AU = {}; const au = (id, role, s) => { if (id && A[id] && !out[id]) (AU[id] = AU[id] || { role, L: [] }).L.push(s); };
    for (const it of I.authority || []) for (const k of ['drawings', 'stage', 'final']) { const s = it[k], l = (it.links && it.links[k]) || {}; if (!s) continue; const x = { ref: it.ref, sub: s.sub_act && s.sub_act <= cutoff ? s.sub_act : null, app: s.app_act && s.app_act <= cutoff ? s.app_act : null };
      if (l.sub && l.sub === l.app) au(l.sub, 'single', x); else { au(l.sub, 'sub', x); au(l.app, 'app', x); } }
    for (const [id, { role, L }] of Object.entries(AU)) { const a = A[id], cal = calOf(a), s = 'Authority Matrix ' + [...new Set(L.map(x => x.ref.replace(/^P\d+-/, '')))].join(', '), end = role === 'sub' ? 'sub' : 'app', all = L.every(x => x[end]), fin = all ? max(L.map(x => x[end])) : null, first = min(L.map(x => x.sub)), bs = a.bl_start || null;
      if (role === 'sub') { if (all) R(id, { status: 'Complete', start: clamp(bs && bs < fin ? bs : fin), finish: clamp(fin) }, bs && bs < fin ? 'Submitted after baseline start: AS = baseline start, AF = submission' : 'Submitted on/before baseline start: AS = AF = submission', s, 'authority'); continue; }
      let start = role === 'single' ? first || fin : first ? cal.next(first) : fin; if (fin && start > fin) start = fin;
      if (all) R(id, { status: 'Complete', start: clamp(start), finish: clamp(fin) }, role === 'single' ? 'Inspection approved: dates of the matrix' : 'Approved by the authority', s, 'authority');
      else if (start && start <= cutoff && first) R(id, { status: 'In Progress', start: clamp(start), finish: null, rem_by_elapsed: true }, 'With the authority: by elapsed, held at 1 day', s, 'authority'); }
    const paid = ((I.finance || []).find(r => r['Payment Type'] === 'Adv. Payment') || {})['Paid On'];
    if (paid && paid <= cutoff) I.activities.filter(a => /advance payment/i.test(a.name) && /receipt|received/i.test(a.name)).forEach(a => R(a.activity_id, { status: 'Complete', start: clamp(a.bl_start && a.bl_start < paid ? a.bl_start : paid), finish: clamp(paid) }, 'Advance payment received', 'Finance update', 'authority'));
    // nothing in the app reports these: planned to be finished (or started) by the cut-off, still open, and no source. Shown so they are never missed again; the planner enters the dates
    I.activities.filter(a => !out[a.activity_id] && a.kind !== 'Construction' && a.status !== 'Complete' && ((a.bl_finish && a.bl_finish <= cutoff) || (a.status === 'Not Started' && a.bl_start && a.bl_start <= cutoff))).forEach(a => { const f = { status: a.status, start: a.act_start, finish: a.act_finish, rem: a.rem_dur };
      out[a.activity_id] = { activity_id: a.activity_id, name: a.name, kind: a.kind, group: 'authority', open: true, rule: 'No date in the app for this activity', source: 'Planner', from: f, to: { ...f }, changed: false, notes: [], entry: null }; });

    // late construction not reported (flag only – no automatic progress)
    const late = I.activities.filter(a => a.kind === 'Construction' && a.status === 'Not Started' && a.bl_start && a.bl_start <= cutoff && !latest[a.activity_id])
      .map(a => ({ activity_id: a.activity_id, name: a.name, bl_start: a.bl_start }));
    return { proposals: Object.values(out), late };
  }

  const api = { run, Cal };
  if (typeof module !== 'undefined') module.exports = api; else root.Rules = api;
})(typeof window !== 'undefined' ? window : globalThis);
