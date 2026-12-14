/* MABANI PMCS – the app's own dashboard calculation (App 2.3).
   Same method as the P241 Progress Dashboard workbook (Calc_Activities / Calc_Summary):
   – planned % from the fixed baseline plan (Plan_Baseline daily curve, PW weights) – never from the update
   – actual % = Σ(PW weight × activity % complete) ÷ total weight; % complete by the activity's % complete type (as macro 0. Import P6)
   – earned value = Σ(BOQ cost × % complete); SPI = actual ÷ planned; slippage = forecast completion − contract completion (calendar days)
   – packages by WBS keyword; milestones from the Input list (baseline = BL finish, forecast = actual / current finish)
   setupFromWorkbook() reads the fixed set-up from the dashboard workbook; calc() works from a P6 export (XER text). */
(function (root) {
  const DAY = 86400000;
  const isoOf = v => {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return new Date(Math.round((v - 25569) * DAY)).toISOString().slice(0, 10);
    if (v instanceof Date) return new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate())).toISOString().slice(0, 10);
    const s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
  };
  const dnum = iso => Date.parse(iso + 'T00:00:00Z') / DAY;               // days since 1970 (integer for ISO dates)
  const addD = (iso, n) => new Date((dnum(iso) + n) * DAY).toISOString().slice(0, 10);
  const eom = (iso, k = 0) => { const d = new Date(iso + 'T00:00:00Z'); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + k + 1, 0)).toISOString().slice(0, 10); };
  const num = v => (v === null || v === undefined || v === '' || isNaN(+v)) ? null : +v;
  const txt = v => (v === null || v === undefined) ? '' : String(v).trim();

  // ------------------------------------------------------------ set-up (fixed) from the dashboard workbook
  function setupFromWorkbook(XLSX, wb) {
    // rows with absolute column positions (A = 0) and absolute row positions (row 1 = 0), whatever the sheet's used range
    const rows = name => {
      const s = wb.Sheets[name]; if (!s) throw new Error(`The workbook has no "${name}" sheet.`);
      const R = XLSX.utils.decode_range(s['!ref']); const pad = Array(R.s.c).fill(null);
      return Array(R.s.r).fill(null).concat(XLSX.utils.sheet_to_json(s, { header: 1, raw: true, defval: null, blankrows: true }).map(r => pad.concat(r || [])));
    };
    const pb = rows('Plan_Baseline');
    const h = pb.findIndex(r => r && r[0] === 'Activity ID');  // Plan_Baseline starts in column A
    if (h < 0) throw new Error('Plan_Baseline header row ("Activity ID") not found.');
    const H = pb[h]; const c = n => H.indexOf(n);
    const ci = { id: H.indexOf('Activity ID'), name: c('Activity Name'), wbs: c('WBS Code'), pkg: c('Package No.'), bls: c('BL Start'), blf: c('BL Finish'),
      w: H.findIndex(x => typeof x === 'string' && x.startsWith('Weight')), cal: c('Calendar'), cost: H.findIndex(x => typeof x === 'string' && x.startsWith('BL BOQ Cost')),
      date: c('Date'), pl: H.findIndex(x => typeof x === 'string' && x.startsWith('Planned cum %')), pv: H.findIndex(x => typeof x === 'string' && x.startsWith('Planned value cum')) };
    const pkc = H.map((x, i) => (typeof x === 'string' && /^Pkg \d+ %/.test(x)) ? i : -1).filter(i => i >= 0);
    const baseline = [], daily = [];
    for (const r of pb.slice(h + 1)) {
      if (!r) continue;
      if (r[ci.id]) baseline.push({ id: txt(r[ci.id]), name: txt(r[ci.name]), wbs: txt(r[ci.wbs]), pkg: num(r[ci.pkg]), bls: isoOf(r[ci.bls]), blf: isoOf(r[ci.blf]), w: num(r[ci.w]) || 0, cost: num(r[ci.cost]) || 0 });
      const d = isoOf(r[ci.date]);
      if (d) daily.push([d, num(r[ci.pl]) || 0, num(r[ci.pv]) || 0, ...pkc.map(i => num(r[i]) || 0)]);
    }
    const inp = rows('Input');
    const find = label => { for (const x of inp) { const i = x ? x.findIndex(v => txt(v) === label) : -1; if (i >= 0) return x[i + 1]; } return null; };
    const after = (label, n, f) => { const i = inp.findIndex(x => x && x.some(v => txt(v).startsWith(label))); return i < 0 ? [] : inp.slice(i + 1, i + 1 + n).map(f).filter(Boolean); };
    const msStart = inp.findIndex(x => x && x.some(v => txt(v).startsWith('KEY MILESTONES')));
    const milestones = msStart < 0 ? [] : inp.slice(msStart + 2, msStart + 10).map(r => r && txt(r[2]) ? { id: txt(r[2]), name: txt(r[3]) } : null).filter(Boolean);
    const compRow = inp.find(x => x && x.some(v => txt(v).startsWith('Forecast completion = Finish of Activity ID')));
    const completion_id = compRow ? txt(compRow[compRow.findIndex(v => txt(v).startsWith('Forecast completion')) + 1]) : '';
    const packages = after('WORK PACKAGES', 8, r => (r && typeof r[1] === 'number' && txt(r[2])) ? { name: txt(r[2]), kw: txt(r[3]) } : null);   // Input B=#, C=name, D=keyword
    const mpStart = inp.findIndex(x => x && x.some(v => txt(v).startsWith('MONTHLY DATA')));
    const manpower_plan = mpStart < 0 ? [] : inp.slice(mpStart + 2, mpStart + 22).map(r => r && isoOf(r[1]) ? [isoOf(r[1]), num(r[2])] : null).filter(x => x && x[1] !== null);
    return {
      version: 1, source: 'Progress Dashboard – Plan_Baseline + Input',
      title: txt(pb[0] && pb[0][0]),
      totals: { weight: baseline.reduce((s, b) => s + b.w, 0), cost: baseline.reduce((s, b) => s + b.cost, 0) },
      commencement: isoOf(find('Commencement date')), duration_months: num(find('Contract duration (months)')),
      completion: isoOf(find('Revised completion date')) || isoOf(find('Completion date (incl. approved EOT)')),
      contract_sum: num(find('Contract sum (AED, excl. VAT)')),
      packages, milestones, completion_id, manpower_plan, baseline, daily,
    };
  }

  // ------------------------------------------------------------ P6 export → activity progress (macro "0. Import P6 (XER)")
  function progressFromXER(XER, text) {
    const T = XER.parseXER(text);
    const wbs = {}; (T.PROJWBS?.rows || []).forEach(w => wbs[w.wbs_id] = w);
    const wpath = id => { const s = []; while (wbs[id] && wbs[id].proj_node_flag !== 'Y') { s.unshift(wbs[id].wbs_short_name); id = wbs[id].parent_wbs_id; } return s.join('.'); };
    const rAct = {}, rRem = {};
    (T.TASKRSRC?.rows || []).forEach(r => { rAct[r.task_id] = (rAct[r.task_id] || 0) + (+r.act_reg_qty || 0) + (+r.act_ot_qty || 0); rRem[r.task_id] = (rRem[r.task_id] || 0) + (+r.remain_qty || 0); });
    const d10 = s => (s ? s.slice(0, 10) : null);
    const acts = {};
    for (const t of (T.TASK?.rows || [])) {
      let pct;
      if (t.status_code === 'TK_Complete') pct = 1;
      else if (t.status_code === 'TK_NotStart') pct = 0;
      else if (t.complete_pct_type === 'CP_Phys') pct = (+t.phys_complete_pct || 0) / 100;
      else if (t.complete_pct_type === 'CP_Units') { const a = rAct[t.task_id] || 0, r = rRem[t.task_id] || 0; pct = a + r > 0 ? a / (a + r) : 0; }
      else { const od = +t.target_drtn_hr_cnt || 0, rd = +t.remain_drtn_hr_cnt || 0; pct = od > 0 ? (od - rd) / od : 0; }
      pct = Math.max(0, Math.min(1, pct));
      acts[t.task_code] = {
        id: t.task_code, name: t.task_name, wbs: wpath(t.wbs_id), pct, status: t.status_code,
        act_start: d10(t.act_start_date), act_finish: d10(t.act_end_date),
        finish: d10(t.act_end_date || t.early_end_date || t.reend_date), start: d10(t.act_start_date || t.early_start_date || t.restart_date),
      };
    }
    const proj = (T.PROJECT?.rows || [])[0] || {};
    let dataDate = null;
    if (proj.last_recalc_date) { const [d, tm = '00:00'] = proj.last_recalc_date.split(' '); dataDate = tm <= '12:00' ? addD(d.slice(0, 10), -1) : d.slice(0, 10); }
    return { acts, dataDate, count: Object.keys(acts).length };
  }

  // planned value of a daily column at a date (Calc_Summary B5 rule)
  function plannedAt(setup, iso, col = 1) {
    const D = setup.daily; if (!D.length || !iso) return 0;
    if (iso < D[0][0]) return 0;
    if (iso >= D[D.length - 1][0]) return col === 2 ? setup.totals.cost : 1;
    let lo = 0, hi = D.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (D[m][0] <= iso) lo = m; else hi = m - 1; }
    return D[lo][col];
  }

  // ------------------------------------------------------------ the calculation
  // opts: { dataDate, reportType ('Weekly'|'Monthly'), prevActual (actual % saved at the previous period end, or null), manpowerActual }
  function calc(setup, prog, opts = {}) {
    const dd = opts.dataDate || prog.dataDate;
    const B = {}; setup.baseline.forEach(b => B[b.id] = b);
    const W = setup.totals.weight || 1;
    let earned = 0, ev = 0, inPlan = 0;
    const notInPlan = [];
    for (const a of Object.values(prog.acts)) {
      const b = B[a.id];
      if (!b) { notInPlan.push(a.id); continue; }
      inPlan++; earned += b.w * a.pct; ev += b.cost * a.pct;
    }
    const notInP6 = setup.baseline.filter(b => !prog.acts[b.id]).map(b => b.id);
    const planned = plannedAt(setup, dd, 1), actual = earned / W;
    const weekly = (opts.reportType || 'Weekly') === 'Weekly';
    const prev = weekly ? addD(dd, -7) : eom(dd, -1);
    const plannedPrev = prev < (setup.commencement || '0000') ? 0 : plannedAt(setup, prev, 1);
    const prevActual = prev < (setup.commencement || '0000') ? 0 : opts.prevActual;
    const comp = setup.completion_id && prog.acts[setup.completion_id];
    const forecast = comp ? (comp.act_finish || comp.finish || comp.act_start || comp.start) : Object.values(prog.acts).reduce((m, a) => (a.finish && a.finish > m ? a.finish : m), '');
    const slippage = forecast && setup.completion ? dnum(forecast) - dnum(setup.completion) : null;
    const packages = setup.packages.map((p, i) => {
      let w = 0, e = 0;
      for (const a of Object.values(prog.acts)) { const b = B[a.id]; if (!b) continue; if (('.' + a.wbs + '.').includes(p.kw)) { w += b.w; e += b.w * a.pct; } }
      return { name: p.name, planned: plannedAt(setup, dd, 3 + i), actual: w ? e / w : 0 };
    });
    const milestones = setup.milestones.map(m => {
      const b = B[m.id], a = prog.acts[m.id];
      const baseline = b ? b.blf : null;
      const forecastM = a ? (a.act_finish || a.finish || a.act_start || a.start) : null;
      const slip = baseline && forecastM ? dnum(forecastM) - dnum(baseline) : null;
      const done = a ? (a.act_finish || (!a.finish && a.act_start) ? 1 : 0) : 0;
      return { name: m.name || (b && b.name) || m.id, id: m.id, baseline, forecast: forecastM, slip,
        status: slip === null ? '' : done ? (slip > 0 ? 'Achieved late' : 'Achieved') : (slip > 0 ? 'At risk' : 'On track') };
    });
    const mp = setup.manpower_plan.find(x => x[0] === eom(dd));
    const checks = [];
    if (notInPlan.length || notInP6.length) checks.push(`${notInPlan.length + notInP6.length} Activity IDs do not match the baseline plan`);
    const missingMs = setup.milestones.filter(m => !prog.acts[m.id]).map(m => m.id);
    if (missingMs.length) checks.push(`Milestone IDs not in P6: ${missingMs.join(', ')}`);
    return {
      data_date: dd,
      planned, actual, planned_period: planned - plannedPrev, actual_period: prevActual === null || prevActual === undefined ? null : actual - prevActual,
      spi: planned ? actual / planned : 0, slippage, earned_value: ev, planned_value: plannedAt(setup, dd, 2), forecast,
      commencement: setup.commencement, completion: setup.completion,
      manpower: { actual: opts.manpowerActual ?? null, planned: mp ? mp[1] : null },
      packages, milestones, checks, activities: prog.count, matched: inPlan,
    };
  }

  // compare the app's figures with the issued (Excel) snapshot → rows for the check table
  function compare(app, xl) {
    const rows = [];
    const add = (label, a, x, kind, tol) => {
      const ok = a === null || x === null || a === undefined || x === undefined ? (a == x) : kind === 'date' ? a === x : Math.abs(a - x) <= tol;
      rows.push({ label, app: a, excel: x, kind, ok });
    };
    add('Planned cum %', app.planned, xl.planned, 'pct', 5e-6);
    add('Actual cum %', app.actual, xl.actual, 'pct', 5e-6);
    add('Planned this period', app.planned_period, xl.planned_period, 'pct', 5e-6);
    add('Actual this period', app.actual_period, xl.actual_period, 'pct', 5e-6);
    add('SPI', app.spi, xl.spi, 'num2', 5e-4);
    add('Earned value (AED)', app.earned_value, xl.earned_value, 'aed', 1);
    add('Forecast completion', app.forecast, xl.forecast, 'date');
    add('Slippage (days)', app.slippage, xl.slippage, 'int', 0);
    add('Manpower planned', app.manpower.planned, xl.manpower?.planned, 'int', 0);
    add('Manpower actual', app.manpower.actual, xl.manpower?.actual, 'num1', 0.05);
    (app.packages || []).forEach((p, i) => { const q = (xl.packages || []).find(x => x.name === p.name) || (xl.packages || [])[i] || {};
      add(`${p.name} – planned`, p.planned, q.planned ?? null, 'pct', 5e-6); add(`${p.name} – actual`, p.actual, q.actual ?? null, 'pct', 5e-6); });
    (app.milestones || []).forEach((m, i) => { const q = (xl.milestones || []).find(x => x.name === m.name) || (xl.milestones || [])[i] || {};
      add(`${m.name} – forecast`, m.forecast, q.forecast ?? null, 'date'); add(`${m.name} – status`, m.status, q.status ?? null, 'date'); });
    return rows;
  }

  const api = { setupFromWorkbook, progressFromXER, calc, compare, plannedAt, isoOf };
  if (typeof module !== 'undefined') module.exports = api; else root.DashCalc = api;
})(this);
