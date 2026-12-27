/* MABANI PMCS – weekly / monthly PowerPoint reports built by the app (App 2.6).
   model()  : every figure of the report from the app's records (P6 export, baseline set-up, Roma's log, Ahmed's finance, Tareef's Daily)
   draft()  : proposed narrative lines (Highlights, Key Activities) for the planner to approve or decline
   fill*()  : write the model into the last issued deck (DeckFill), keeping its format.
   Rules agreed 14-Dec-2026: manhours = man-days × 8; rejected (D) submittals are not counted in the narrative totals;
   equipment and manpower only from Daily; past S-curve points are kept as issued. */
(function (root) {
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAY = 864e5;
  const dn = s => Date.parse(s + 'T00:00:00Z') / DAY;
  const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  const addD = (s, k) => iso(dn(s) + k);
  const d4 = s => { if (!s) return '–'; const [y, m, d] = s.slice(0, 10).split('-'); return `${d}-${MON[+m - 1]}-${y}`; };          // 13-Dec-2026
  const d2 = s => { if (!s) return '–'; const [y, m, d] = s.slice(0, 10).split('-'); return `${d}-${MON[+m - 1]}-${y.slice(2)}`; };  // 13-Dec-26
  const dsp = s => { const [y, m, d] = s.slice(0, 10).split('-'); return `${+d} ${MON[+m - 1]} ${y}`; };                              // 13 Dec 2026
  const pc = (v, k = 1) => (v * 100).toFixed(k) + '%';
  const sg = (v, k = 1) => { const t = Math.abs(v * 100).toFixed(k); return +t === 0 ? t + '%' : (v >= 0 ? '+' : '-') + t + '%'; };
  const n0 = v => Math.round(v).toLocaleString('en-US');
  const money = v => v === null || v === undefined || v === '' ? '' : (+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const two = n => String(n).padStart(2, '0');

  // working-day share of an activity's baseline at a date (Friday off) – used for the Civil / MEP split
  const wdays = (a, b) => { let n = 0; for (let d = dn(a); d <= dn(b); d++) if (new Date(d * DAY).getUTCDay() !== 5) n++; return n; };
  const planFrac = (b, dd) => !b.bls ? 0 : dd < b.bls ? 0 : dd >= b.blf ? 1 : wdays(b.bls, dd) / Math.max(1, wdays(b.bls, b.blf));
  const isMEP = wbs => /\.CON\.(MSQ|RES)\.MEP\.|\.CON\.EXT\.(ELC|DRN)\./.test('.' + wbs + '.');
  const isCon = wbs => ('.' + wbs + '.').includes('.CON.');
  const AREA = window.PC_AREAS;
  const areaOf = wbs => { const m = /\.CON\.([A-Z0-9]+)\./.exec('.' + wbs + '.'); return m ? AREA[m[1]] || '' : ''; };

  // ---------------------------------------------------------------- the model
  // inp: { DC, setup, prog, T (XER tables), calc, type, no, cutoff, from, reportDate, log, finance, daily: { days:[{day,total}], equipment:[{day,resource_code,qty}] }, res (resources), hse (this period's incidents) }
  function model(inp) {
    const { DC, setup, prog, calc: a } = inp;
    const dd = inp.cutoff, B = {}; setup.baseline.forEach(b => B[b.id] = b);
    const weekly = inp.type === 'Weekly';
    const totalDays = dn(setup.completion) - dn(setup.commencement) + 1, elapsed = dn(dd) - dn(setup.commencement) + 1;
    // construction (packages with .CON.) – planned from the package daily curves, actual from P6
    const con = setup.packages.map((p, i) => ({ ...p, i })).filter(p => /\.CON\./.test(p.kw));
    const pkgW = p => setup.baseline.filter(b => ('.' + b.wbs + '.').includes(p.kw)).reduce((s, b) => s + b.w, 0);
    const conW = con.reduce((s, p) => s + pkgW(p), 0);
    const conPlanAt = d => con.reduce((s, p) => s + pkgW(p) * DC.plannedAt(setup, d, 3 + p.i), 0) / (conW || 1);
    const conAct = setup.baseline.filter(b => isCon(b.wbs)).reduce((s, b) => s + b.w * ((prog.acts[b.id] || {}).pct || 0), 0) / (conW || 1);
    // Civil / MEP
    const split = f => {
      const bs = setup.baseline.filter(b => isCon(b.wbs) && f(b.wbs)); const W = bs.reduce((s, b) => s + b.w, 0) || 1;
      const p = bs.reduce((s, b) => s + b.w * planFrac(b, dd), 0) / W, x = bs.reduce((s, b) => s + b.w * ((prog.acts[b.id] || {}).pct || 0), 0) / W;
      const first = bs.map(b => b.bls).filter(Boolean).sort()[0] || null;
      return { planned: p, actual: x, spi: p ? x / p : null, first };
    };
    const civil = split(w => !isMEP(w)), mep = split(isMEP);
    // weekly S-curve dates: every cut-off (Sunday) from the first week to the completion date
    const cats = []; for (let d = setup.commencement; ; d = addD(d, 1)) if (new Date(d + 'T00:00:00Z').getUTCDay() === 0) { for (let x = d; x <= setup.completion; x = addD(x, 7)) cats.push(x); break; }
    if (cats[cats.length - 1] < setup.completion) cats.push(setup.completion);
    // manpower and equipment from Daily (period)
    const days = (inp.daily?.days || []).filter(x => x.total > 0);
    const manDays = days.reduce((s, x) => s + x.total, 0);
    const avg = days.length ? manDays / days.length : 0;
    const eqDays = {}; (inp.daily?.equipment || []).forEach(r => { if (+r.qty > 0) { (eqDays[r.day] = eqDays[r.day] || {})[r.resource_code] = +r.qty; } });
    const eqNames = {}; (inp.res || []).forEach(r => eqNames[r.code] = r.name);
    const eqByCode = {}; Object.values(eqDays).forEach(o => Object.entries(o).forEach(([c, q]) => { eqByCode[c] = Math.max(eqByCode[c] || 0, q); }));
    const eqRows = Object.entries(eqByCode).map(([c, q]) => ({ name: c.startsWith('X:') ? c.slice(2) : (eqNames[c] || c), qty: q }));
    const eqActual = Object.keys(eqDays).length ? Math.max(...Object.values(eqDays).map(o => Object.values(o).reduce((s, q) => s + q, 0))) : 0;
    // planned equipment = Baseline Rev.01 submission, sheet "Equipment" (maximum units per month), kept in the plan set-up
    const ym = dd.slice(0, 7), EP = setup.equipment_plan;   // saved with the plan set-up, like the planned manpower
    const eqPlanned = EP ? (EP.total?.[ym] ?? EP.items.reduce((t, i) => t + (i.months[ym] || 0), 0)) : null;
    const eqPlanByName = {}; (EP?.items || []).forEach(i => { if (i.months[ym]) eqPlanByName[i.name.toLowerCase()] = i.months[ym]; });
    // submittals (as at the cut-off): one per reference, latest revision
    const log = inp.log;
    const cnt = (name, kind) => {
      const it = (log?.items || []).filter(i => i.log_name === name && i.status && !['NS', 'NR'].includes(i.status));      // "Not required" is not a submittal
      const by = {}; it.forEach(i => { by[i.ref || i.description] = i; });
      const u = Object.values(by), c = k => u.filter(i => i.status === k).length;
      return { total: u.length, A: c('A'), B: c('B'), C: c('C'), D: c('D'), UR: c('UR') };
    };
    const subs = { material: cnt('Material Submittal Log'), shop: cnt('Shop Drawing Log'), docs: cnt('Document Submittal Log'), ms: cnt('Method Statement Log'),
      mir: cnt('MIR Log'), wir: cnt('WIR Log'), pq: cnt('PQ Log'), samples: cnt('Samples & Mock-ups Log') };
    const P = log?.procurement || [];
    const proc = { ordered: P.filter(p => p.actual_po).length, delivered: P.filter(p => p.actual_delivery).length };
    proc.transit = proc.ordered - proc.delivered; proc.total = proc.ordered;
    // critical path (P6 longest path), next four not complete
    let cp = [];
    if (inp.T?.TASK) {
      cp = inp.T.TASK.rows.filter(t => t.driving_path_flag === 'Y' && t.status_code !== 'TK_Complete' && !/LOE|WBS/.test(t.task_type) && /^CON-/.test(t.task_code))      // construction only (Amer 27-Dec-2026)
        .map(t => ({ id: t.task_code, name: t.task_name, wbs: (prog.acts[t.task_code] || {}).wbs || '', es: (t.act_start_date || t.early_start_date || '').slice(0, 10), ef: (t.early_end_date || '').slice(0, 10), as: (t.act_start_date || '').slice(0, 10) }))
        .sort((x, y) => x.es.localeCompare(y.es) || x.ef.localeCompare(y.ef)).slice(0, 4)
        .map(r => { const b = B[r.id] || {}; const ar = areaOf(r.wbs); const late = b.blf && r.ef > b.blf ? Math.round(dn(r.ef) - dn(b.blf)) : 0;
          return { ...r, label: `${r.id} – ${r.name}${ar && !r.name.includes(ar) ? ' – ' + ar : ''}`, bls: b.bls, blf: b.blf, mitigation: late ? `Forecast ${late} days late – recovery to be advised` : 'On Track' }; });
    }
    return {
      type: inp.type, weekly, no: inp.no, cutoff: dd, from: inp.from, reportDate: inp.reportDate,
      commencement: setup.commencement, completion: setup.completion, durationMonths: setup.duration_months, totalDays, elapsed,
      actualStart: inp.actualStart || setup.commencement, forecast: a.forecast, slippage: a.slippage,
      planned: a.planned, actual: a.actual, pp: a.planned_period, ap: a.actual_period, spi: a.spi,
      con: { planned: conPlanAt(dd), actual: conAct, share: conW / (setup.totals.weight || 1), planAt: conPlanAt },
      civil, mep, cats, planAt: d => DC.plannedAt(setup, d, 1),
      manpower: { planned: (setup.manpower_plan.find(x => x[0] === eomOf(dd)) || [])[1] ?? null, avg, days: days.length, manDays, hours: manDays * window.PC_RULES.hours },
      equipment: { planned: eqPlanned, actual: eqActual, rows: eqRows, planByName: eqPlanByName },
      registers: inp.registers || {}, log: inp.log, hist: inp.hist || null,
      subs, proc, cp, finance: inp.finance, hse: inp.hse || {},
    };
  }
  const eomOf = s => { const d = new Date(s + 'T00:00:00Z'); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10); };

  // ---------------------------------------------------------------- narrative proposals
  // returns { highlights:[], eng:[], con:[] } – each line { text, why } for the planner to approve or decline
  function draft(M, inp) {
    const from = M.from, to = M.cutoff, inP = d => d && d >= from && d <= to;
    const CODE = { A: 'approved (A)', B: 'approved as noted (B)', C: 'returned revise & resubmit (C)', D: 'not approved (D)' };
    const short = s => String(s || '').replace(/\s+/g, ' ').trim();
    const returned = [], submitted = [];
    (inp.log?.items || []).forEach(i => (i.revisions || []).forEach((r, k) => {
      const label = `${short(i.description)}${i.log_name === 'PQ Log' ? ' PQ' : ''}`;
      if (inP(r.returned) && r.code) returned.push({ label, code: r.code, date: r.returned, log: i.log_name });
      if (inP(r.submitted)) submitted.push({ label: label + (k ? ` Rev.${two(k)}` : ''), date: r.submitted, log: i.log_name });
    }));
    const hl = [], eng = [], conL = [];
    // construction: activities started / completed / in progress in the period
    const acts = Object.values(inp.prog.acts).filter(a => /^CON-/.test(a.id));
    const group = list => { const by = {}; list.forEach(a => { const k = a.name.replace(/ - (Mosque|Imam.*|Residence.*)$/i, ''); (by[k] = by[k] || new Set()).add(areaOf(a.wbs) || ''); }); return Object.entries(by).map(([n, s]) => `${n} – ${[...s].filter(Boolean).join(' and ')}`); };
    const done = acts.filter(a => inP(a.act_finish)), started = acts.filter(a => inP(a.act_start) && !a.act_finish), going = acts.filter(a => a.status === 'TK_Active' && !inP(a.act_start));
    group(going.concat(started)).forEach(t => hl.push({ text: `${t} in progress.`, why: 'P6 status' }));
    group(done).forEach(t => { hl.push({ text: `${t} completed.`, why: 'P6 actual finish in the period' }); });
    group(started).forEach(t => hl.push({ text: `${t} started.`, why: 'P6 actual start in the period' }));
    group(going.concat(started)).forEach(t => conL.push({ text: `${t} in progress.`, why: 'P6 status' }));
    group(done).forEach(t => conL.push({ text: `${t} completed.`, why: 'P6 actual finish in the period' }));   // so the Construction list is never blank when the period's work has just finished
    returned.sort((x, y) => x.date.localeCompare(y.date)).forEach(r => { const t = `${r.label} ${CODE[r.code]} on ${d4(r.date)}.`; hl.push({ text: t, why: r.log }); eng.push({ text: t, why: r.log }); });
    if (submitted.length) { const t = `Submitted ${submitted.length === 1 ? 'on ' + d4(submitted[0].date) : 'in the period'}: ${submitted.map(s => s.label).join(', ')}.`; hl.push({ text: t, why: 'Submittal log' }); eng.push({ text: t, why: 'Submittal log' }); }
    hl.push({ text: `Overall progress: planned ${pc(M.planned)}, actual ${pc(M.actual)} (SPI ${M.spi.toFixed(2)}); forecast completion ${d4(M.forecast)}.`, why: 'Calculated' });
    // payment status note (slide "Payment Status Summary"): from Ahmed's finance update
    const pay = [], F = inp.finance, fs0 = F?.summary || {};
    if (fs0.contract_sum) pay.push({ text: `Contract Value: AED ${money(fs0.contract_sum)}.`, why: 'Finance update' });
    (F?.register || []).forEach(g => {
      const amt = Object.entries(g).filter(([k, v]) => typeof v === 'number' && !/date|period|no\.?$/i.test(k) && v).map(([k, v]) => `${k} AED ${money(v)}`);
      if (g['Payment Type']) pay.push({ text: `${g['Payment Type']}${g.Date ? ' – ' + d4(String(g.Date).slice(0, 10)) : ''}${amt.length ? ': ' + amt.join('; ') : ''}.`, why: 'Payment Register' });
    });
    if (F) pay.push({ text: `Certified to date AED ${money(fs0.certified || 0)}; paid AED ${money(fs0.paid || 0)} (finance update ${d4(F.as_of)}).`, why: 'Finance update' });
    return { highlights: hl, eng, con: conL, pay };
  }

  // one list of what happened in the period: each fact once, with its place in the report (con, eng, pay, gen). A ticked line goes to the highlights and to its own slide
  function events(M, inp) {
    const from = M.from, to = M.cutoff, inP = d => d && d >= from && d <= to, out = [], add = (sec, text, why) => out.push({ sec, text, why }), A = inp.prog.acts, acts = Object.values(A), area = a => areaOf(a.wbs) || '';
    const by = {}; const put = (k, t, a, d) => { const g = by[k + t] = by[k + t] || { k, t, s: new Set(), d }; if (area(a)) g.s.add(area(a)); if (d && d > (g.d || '')) g.d = d; };
    const base = a => a.name.replace(/ - (Mosque|Imam.*|Residence.*)$/i, '').replace(/ - /g, ' – ');
    acts.filter(a => /^CON-/.test(a.id)).forEach(a => { if (inP(a.act_finish)) {
        // curing takes 7 days: an activity closed earlier (so the next one can start) is not reported as cured
        const cast = /curing/i.test(a.name) && acts.filter(b => b.wbs === a.wbs && /concrete casting|casting/i.test(b.name) && b.act_finish && b.act_finish <= a.act_finish).map(b => b.act_finish).sort().pop();
        if (cast && (Date.parse(a.act_finish) - Date.parse(cast)) / 864e5 < 7) put('cure', base(a).replace(/ – [^–]*curing.*$/i, ''), a, cast); else put('done', base(a), a, a.act_finish); }
      else if (a.act_start && a.status === 'TK_Active') put(inP(a.act_start) ? 'start' : 'go', base(a), a, a.act_start); });
    const L = Object.values(by), where = g => g.s.size ? ', ' + [...g.s].join(' and ') : '';
    const pours = (inp.pours || []).filter(p => inP(p.cast_date)), m3 = Math.round(pours.reduce((s, p) => s + (+p.qty || 0), 0) * 10) / 10, cast1 = L.filter(g => g.k === 'done' && /casting/i.test(g.t)).length === 1;
    L.filter(g => g.k === 'done').forEach(g => { const cu = /casting/i.test(g.t) && L.find(x => x.k === 'cure' && g.t.startsWith(x.t)); if (cu) cu.used = true; add('con', `${g.t}${where(g)}: completed on ${d4(g.d)}${/casting/i.test(g.t) && cast1 && m3 ? ` (${m3} m³)` : ''}${cu ? '; deshuttering done, curing in progress' : ''}.`, 'P6' + (cu ? ' and casting register' : '')); });
    L.filter(g => g.k === 'cure' && !g.used).forEach(g => add('con', `${g.t}${where(g)}: deshuttering done, curing in progress (cast ${d4(g.d)}).`, 'P6'));
    L.filter(g => g.k === 'start').forEach(g => add('con', `${g.t}${where(g)}: started on ${d4(g.d)}.`, 'P6')); L.filter(g => g.k === 'go').forEach(g => add('con', `${g.t}${where(g)}: in progress.`, 'P6'));
    // submittals: only the latest result of each reference, and one line for what went to the consultant and is still there
    const kind = { 'Shop Drawing Log': 'shop drawings', 'Material Submittal Log': 'materials', 'Method Statement Log': 'method statement', 'PQ Log': 'pre-qualification', 'Document Submittal Log': 'documents', 'Samples & Mock-ups Log': 'samples' }, R = {};
    (inp.log?.items || []).filter(i => kind[i.log_name]).forEach(i => { const v = (i.revisions || []).map((r, k) => ({ ...r, k })).filter(r => r.submitted).pop(); if (!v) return; const st = inP(v.returned) && v.code ? (v.code < 'C' ? 'ok' : 'back') : !v.returned && inP(v.submitted) ? 'sub' : null; if (!st) return; const n = String(i.description).replace(/\s+/g, ' ').trim() + (v.k && st !== 'ok' ? ` Rev.${two(v.k)}` : ''); const key = st + (st === 'back' ? v.code : '') + i.log_name; const g = R[key] = R[key] || { st, code: v.code, log: i.log_name, n: [] }; if (!g.n.includes(n)) g.n.push(n); });
    const T = { ok: 'Approved', back: 'Returned', sub: 'Submitted, under review' }; ['ok', 'back', 'sub'].forEach(s => Object.values(R).filter(g => g.st === s).forEach(g => add('eng', `${T[s]}${s === 'back' ? (g.code === 'C' ? ', revise & resubmit (C)' : ', not approved (D)') : ''} – ${kind[g.log]}: ${g.n.join(', ')}.`, g.log)));
    // authorities, bonds and payments
    const AU = {}; (inp.registers?.authority?.items || []).forEach(i => [['drawings', 'drawings'], ['stage', 'inspection'], ['final', 'final inspection']].forEach(([k, n]) => { const s = i[k]; if (!s) return; const st = inP(s.app_act) ? 'approved' : !s.app_act && inP(s.sub_act) ? 'submitted' : null; if (st) { const d = st === 'approved' ? s.app_act : s.sub_act, h = `${i.authority.replace(/\s*-\s*.*$/, '').replace(/^Municipality$/, 'ADM')} ${n} ${st} on ${d4(d)}`; (AU[h] = AU[h] || []).push(i.item); } })); Object.entries(AU).forEach(([h, n]) => { const p = n[0].split(' - ')[0], same = n.length > 1 && n.every(x => x.startsWith(p + ' - ')); add('gen', `${h}: ${same ? p + ' (' + n.map(x => x.slice(p.length + 3)).join('; ') + ')' : n.join('; ')}.`, 'Authority Matrix'); });
    const G = acts.filter(a => /^PRE-MPL-APP/.test(a.id) && inP(a.act_finish)), gd = {}; G.forEach(a => (gd[a.act_finish] = gd[a.act_finish] || []).push(a.name.replace(/ - Approval$/i, ''))); Object.entries(gd).forEach(([d, n]) => add('pay', `${n.join(' and ')} approved on ${d4(d)}.`, 'P6'));
    (inp.finance?.register || []).forEach(r => { const n = r['Payment Type'] === 'Adv. Payment' ? 'Advance payment' : r['Payment Type']; if (inP(r['Paid On'])) add('pay', `${n} received on ${d4(r['Paid On'])}.`, 'Finance update'); else if (inP(r['Certified On'])) add('pay', `${n} certified on ${d4(r['Certified On'])}.`, 'Finance update'); else if (inP(r['Submitted On'])) add('pay', `${n} submitted on ${d4(r['Submitted On'])}.`, 'Finance update'); });
    add('gen', `Overall progress: planned ${pc(M.planned)}, actual ${pc(M.actual)} (SPI ${M.spi.toFixed(2)}); forecast completion ${d4(M.forecast)}.`, 'Calculated');
    if (!M.weekly) draft(M, inp).pay.forEach(x => add('pay', x.text, x.why));
    return out;
  }
  // two lines about the same thing: [text, text]
  const STOPW = new Set(['the', 'and', 'for', 'on', 'of', 'in', 'to', 'a', 'log', 'dec', 'jan', 'mosque', 'residence', 'completed', 'approved', 'progress', 'noted', 'as', 'returned', 'submitted', 'under', 'review', 'rev']);
  const wset = s => new Set(String(s).toLowerCase().replace(/&/g, ' ').split(/[^a-z\u0600-\u06ff]+/).filter(w => w.length > 2 && !STOPW.has(w)));
  function overlaps(lines) { const out = []; for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) { const a = wset(lines[i]), b = wset(lines[j]); if (a.size < 2 || b.size < 2) continue; const n = [...a].filter(x => b.has(x)).length; if (n >= 2 && n / Math.min(a.size, b.size) >= 0.6) out.push([lines[i], lines[j]]); } return out; }

  // the narrative lines of an issued deck (Detailed weekly or Monthly): what was in the last report
  async function readNarrative(deck) {
    const D = DF(), out = { highlights: [], eng: [], con: [], pay: [] };
    for (let n = 1; n <= deck.count; n++) for (const s of D.shapes(await deck.get(n)).filter(q => q.kind === 'sp')) {
      const L = D.paras(s.xml).map(p => D.textOf(p).trim()), at = re => L.findIndex(x => re.test(x));
      const h = at(/Reporting Period Highlights/i); if (h >= 0 && !out.highlights.length) out.highlights = L.slice(h + 1).filter(Boolean);
      const e = at(/^a\)\. Engineering/), m = at(/^b\)\. Material/), c = at(/^d\)\. Construction/); if (e >= 0 && m > e) { out.eng = L.slice(e + 1, m).filter(Boolean); if (c >= 0) out.con = L.slice(c + 1).filter(Boolean); }
      if (/^Contract Value/.test(L[0] || '')) out.pay = L.filter(Boolean);
    }
    return out;
  }

  // ---------------------------------------------------------------- histogram picture (the dashboard's manpower chart, with a legend)
  // rows: [{ label, planned, actual, future }]; returns an SVG string 1600 × 640
  function histSvg(DashPage, rows, title, unit) {
    const W = 800, H = 330, inner = DashPage.mpChart({ manpower: rows }, W - 20, H - 66);
    const lg = `<g font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#2B3A44"><text x="10" y="20" font-size="14" font-weight="700">${title}</text>
      <rect x="${W - 250}" y="10" width="12" height="12" fill="#90B6BD"/><text x="${W - 234}" y="20">Planned (Baseline Rev.01)</text>
      <rect x="${W - 80}" y="10" width="12" height="12" fill="#3C4D57"/><text x="${W - 64}" y="20">Actual</text>
      <text x="10" y="${H - 4}" font-size="10" fill="#5A656D">${unit} · faded = look-ahead</text></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#ffffff"/>${lg}<g transform="translate(10,32)">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`;
  }

  // ---------------------------------------------------------------- write into the decks
  const DF = () => (typeof DeckFill !== 'undefined' ? DeckFill : root.DeckFill);
  // Key Activities text box: a) Engineering, b) Material, c) Shop Drawing, d) Construction
  function keyActivities(sx, M, nar) {
    const D = DF(), ps = D.paras(sx);
    const head = ps.find(p => /a\)\. Engineering/.test(D.textOf(p))) || ps[0];
    const bullet = ps.find(p => /<a:buChar/.test(p)) || ps[1];
    const m = M.subs.material, s = M.subs.shop, q = M.subs.pq;
    const items = [{ tpl: head, text: 'a). Engineering:' }, ...nar.eng.map(t => ({ tpl: bullet, text: t })),
      { tpl: head, text: 'b). Material:' },
      { tpl: bullet, text: `Total submittals: ${m.total - m.D} NOS.` },
      { tpl: bullet, text: `1- Approved (A / B): ${m.A + m.B} NOS.` },
      ...(m.C ? [{ tpl: bullet, text: `2- Revise & resubmit (C): ${m.C} NOS.` }] : []),
      ...(m.UR ? [{ tpl: bullet, text: `${m.C ? 3 : 2}- Under review: ${m.UR} NOS.` }] : []),
      { tpl: bullet, text: `Prequalification’s: ${q.total - q.D} Nos. Submitted and approved${nar.pqNote ? ' / ' + nar.pqNote : ''}.` },
      { tpl: head, text: 'c). Shop Drawing:' },
      { tpl: bullet, text: `Total Submittals: ${s.total - s.D} Nos.` },
      { tpl: bullet, text: `1- Approved: ${s.A + s.B} Nos.` },
      ...(s.C ? [{ tpl: bullet, text: `2- Revise & resubmit: ${s.C} Nos.` }] : []),
      ...(s.UR ? [{ tpl: bullet, text: `${s.C ? 3 : 2}- Under Review: ${s.UR} Nos.` }] : []),
      { tpl: head, text: 'd). Construction:' }, ...nar.con.map(t => ({ tpl: bullet, text: t }))];
    return D.setParas(sx, items);
  }
  const summaryRows = M => ({
    'Date of Commencement': d4(M.commencement),
    'Project Duration': `${M.durationMonths} Months (${M.totalDays} calendar days)`,
    'Date of Completion': d4(M.completion),
    'Report Date': d4(M.reportDate),
    'Actual Start Date': d4(M.actualStart),
    'Forecast Finish Date': d4(M.forecast),
    'Baseline Planned %': pc(M.planned),
    'Actual %': pc(M.actual),
    'Variance Finish Date Cum': M.slippage === 0 ? `On time (${d4(M.forecast)})` : M.slippage < 0 ? `${-M.slippage} days ahead (${d4(M.forecast)} vs ${d4(M.completion)})` : `${M.slippage} days late (${d4(M.forecast)} vs ${d4(M.completion)})`,
    'Variance Progress % Cum': `${sg(M.actual - M.planned)} (SPI ${M.spi.toFixed(2)})`,
    'Variance Net': M.ap === null || M.ap === undefined ? '–' : `${sg(M.ap - M.pp)} this ${M.weekly ? 'week' : 'month'} (planned ${sg(M.pp)}, actual ${sg(M.ap)})`,
  });
  function setSummary(gx, M) {
    const D = DF(), V = summaryRows(M); let out = gx;
    D.tableText(gx).forEach((r, i) => { if (i && V[r[0]] !== undefined) out = D.setTableCell(out, i, 1, V[r[0]]); });
    return out;
  }
  // chart: keep past actual points as issued, add this cut-off; planned from the baseline
  async function sCurve(deck, n, M, planAt, actualNow) {
    const D = DF(); const x = await deck.get(n); void x; void D;
    const old = await readChart(deck, n);
    const cats = M.cats.map(d2);
    const oldAct = {}; old.cats.forEach((c, i) => { const v = old.series[1]?.[i]; if (v !== null && v !== undefined) oldAct[c] = v; });
    const act = M.cats.map(d => { const k = d2(d); return d === M.cutoff ? actualNow : d < M.cutoff ? (oldAct[k] ?? null) : null; });
    const plan = M.cats.map(d => planAt(d));
    await deck.chart(n, cats, [plan, act], { labelIdx: M.cats.indexOf(M.cutoff) });
  }
  async function readChart(deck, n) {
    const x = await deck.get(n), rel = await deck.rels(n);
    const rid = (/<c:chart [^>]*r:id="([^"]+)"/.exec(x) || [])[1]; if (!rid) return { cats: [], series: [] };
    const cp = 'ppt/' + /Target="\.\.\/([^"]+)"/.exec(new RegExp(`<Relationship [^>]*Id="${rid}"[^>]*>`).exec(rel)[0])[1];
    const cx = await deck.zip.file(cp).async('string');
    const sers = cx.match(/<c:ser>[\s\S]*?<\/c:ser>/g) || [];
    const pts = (blk, n2) => { const a = Array(n2).fill(null); (blk.match(/<c:pt idx="(\d+)"><c:v>([^<]*)<\/c:v><\/c:pt>/g) || []).forEach(p => { const m = /idx="(\d+)"><c:v>([^<]*)</.exec(p); a[+m[1]] = m[2]; }); return a; };
    const cat = sers[0] ? /<c:cat>[\s\S]*?<\/c:cat>/.exec(sers[0])[0] : ''; const nc = +((/<c:ptCount val="(\d+)"/.exec(cat) || [0, 0])[1]);
    return { cats: pts(cat, nc), series: sers.map(s => pts(/<c:val>[\s\S]*?<\/c:val>/.exec(s)[0], nc).map(v => v === null ? null : +v)) };
  }
  // photo slides: pairs of (picture, caption) in order
  async function photos(deck, slides, list) {
    const D = DF(); let k = 0; const unused = [];
    for (const n of slides) {
      const x = await deck.get(n), sh = D.shapes(x);
      const pics = sh.filter(s => s.kind === 'pic' && /r:embed/.test(s.xml) && !/Picture \d+$/.test(s.name) || (s.kind === 'pic' && /Placeholder|Mosque|Imam|Parking|Photo/i.test(s.name)));
      const caps = sh.filter(s => s.kind === 'sp' && /^Photo \d+:/.test(D.textOf(s.xml)));
      if (k >= list.length) { unused.push(n); continue; }
      for (let j = 0; j < Math.min(pics.length, caps.length); j++) {
        const p = list[k++]; if (!p) continue;
        const text = `Photo ${two(k)}: ${p.caption}${p.date ? ` (${dsp(p.date)})` : ''}`;
        await deck.shape(n, caps[j].id, sx => D.setPara(sx, 0, text));
        await deck.picture(n, pics[j].id, p.bytes, p.w, p.h, text);
      }
    }
    for (const n of unused.reverse()) await deck.remove(n);
  }
  const slideOf = async (deck, re) => { for (let n = 1; n <= deck.count; n++) { const t = (await deck.text(n)).map(s => s.text).join('\n'); if (re.test(t)) return n; } return 0; };
  const slidesOf = async (deck, re) => { const out = []; for (let n = 1; n <= deck.count; n++) { const t = (await deck.text(n)).map(s => s.text).join('\n'); if (re.test(t)) out.push(n); } return out; };

  async function fillDetailed(deck, M, nar, ph) {
    const D = DF(), wk = M.weekly;
    const period = `${d4(M.from)} to ${d4(M.cutoff)}`;
    // 1 cover
    await deck.shape(1, s => /Report No/.test(D.textOf(s.xml)), sx => {
      const t = D.textOf(sx);
      const no = (/Report No :\s*([^\n]*)/.exec(t) || [])[1], co = (/Cut-off Date :\s*([^\n]*)/.exec(t) || [])[1], rp = (/Reporting Period :\s*([^\n]*)/.exec(t) || [])[1];
      let o = sx; if (no) D.paras(o).filter(p => /Report No/.test(D.textOf(p))).forEach(p => { o = o.replace(p, () => D.replaceInRuns(p, no.trim(), two(M.no))); }); if (co) o = D.replaceInRuns(o, co.trim(), d2(M.cutoff)); if (rp) o = D.replaceInRuns(o, rp.trim(), period); return o;
    });
    // 2 overview – highlights
    const s2 = await slideOf(deck, /Project Overview/);
    await deck.shape(s2, s => /Reporting Period Highlights/.test(D.textOf(s.xml)), sx => {
      const ps = D.paras(sx), i = ps.findIndex(p => /Reporting Period Highlights/.test(D.textOf(p)));
      const bullet = ps[i + 1] || ps[ps.length - 1];
      const head = D.para(ps[i], ''), keep = ps.slice(0, i);
      // header line keeps its runs: replace the period inside it
      const h = D.replaceInRuns(ps[i], (/\(([^)]*)\)/.exec(D.textOf(ps[i])) || [0, ''])[1], period); void head;
      const body = /<p:txBody>([\s\S]*?)<\/p:txBody>/.exec(sx);
      const pre = body[1].slice(0, body[1].indexOf(ps[0]));
      return sx.replace(body[0], `<p:txBody>${pre}${keep.join('')}${h}${nar.highlights.map(t => D.para(bullet, t)).join('')}</p:txBody>`);
    });
    // 3 summary
    const s3 = await slideOf(deck, /Project Summary Status/);
    await deck.shape(s3, s => s.kind === 'graphicFrame', gx => setSummary(gx, M));
    await deck.shape(s3, s => /Time elapsed as at cut-off/.test(D.textOf(s.xml)), sx => { const t = D.textOf(sx); const m = /Time elapsed as at cut-off: [^)]*\)\./.exec(t); return m ? D.replaceInRuns(sx, m[0], `Time elapsed as at cut-off: ${M.elapsed} of ${M.totalDays} calendar days (${(M.elapsed / M.totalDays * 100).toFixed(1)}%).`) : sx; }).catch(() => {});
    // 4 payments
    const s4 = await slideOf(deck, /Payment Status Summary/);
    if (s4 && M.finance?.register) {
      await deck.shape(s4, s => s.kind === 'graphicFrame', gx => {
        const t = D.tableText(gx); let o = gx;
        const reg = M.finance.register; const H = t[1] || [];
        const col = name => H.findIndex(h => h.replace(/\s+/g, ' ').trim().toLowerCase().startsWith(name.toLowerCase()));
        const map = { 'Date': 'Date', 'Period': 'Period To', 'Value of Workdone': 'Value of Workdone', 'Advance Payment': 'Advance Payment', 'MOS': 'MOS', 'Variation': 'Variation', 'Advance Re-Payment': 'Advance Re-Payment', 'Retention': 'Retention', 'Previously Certified': 'Previously Certified', 'Net Monthly': 'Net Monthly', 'Cumulative': 'Cumulative' };
        t.forEach((r, i) => { const pt = (r[1] || '').trim(); const g = reg.find(x => x['Payment Type'] === pt); if (!g) return;
          for (const [h, k] of Object.entries(map)) { const c = col(h); if (c < 0) continue; const v = g[k] ?? g[Object.keys(g).find(z => z.toLowerCase().startsWith(k.toLowerCase())) || '']; if (v === undefined) continue; o = D.setTableCell(o, i, c, /Date|Period/.test(h) ? (v ? d4(v) : '') : (typeof v === 'number' ? money(v) : (v ?? ''))); } });
        // title row date
        o = o.replace(/Date: \d{2}-[A-Za-z]{3}-\d{4}/, `Date: ${d4(M.cutoff)}`);
        return o;
      });
    }
    if (s4) {
      await deck.shape(s4, s => s.kind === 'graphicFrame', gx => gx.replace(/Date: \d{2}-[A-Za-z]{3}-\d{4}/, `Date: ${d4(M.cutoff)}`));
      if (nar.pay && nar.pay.length) await deck.shape(s4, s => s.kind === 'sp' && /^Contract Value|^Certified to date|^Performance bond|bond in process/i.test(D.textOf(s.xml)), sx => { const ps = D.paras(sx); return D.setParas(sx, nar.pay.map((t, i) => ({ tpl: ps[Math.min(i, ps.length - 1)], text: t }))); }).catch(() => {});
    }
    // 5 submittals
    const s5 = await slideOf(deck, /Status of Submittals/);
    if (s5) {
      const x = await deck.get(s5); const frames = D.shapes(x).filter(s => s.kind === 'graphicFrame');
      for (const f of frames) {
        const t = D.tableText(f.xml).map(r => r.map(c => c.replace(/\s+/g, ' ').trim()));
        if (t[0][0] === 'Category' && t[0][2] === 'A') await deck.shape(s5, f.id, gx => { let o = gx; const S = M.subs; const map = { 'Material': S.material, 'Shop Drawing': S.shop, 'Document Transmittals': S.docs, 'MIR': S.mir, 'WIR': S.wir, 'Prequalification': S.pq };
          t.forEach((r, i) => { const v = map[r[0]]; if (!v || !i) return; [v.total, v.A, v.B, v.C, v.D, v.UR].forEach((n, k) => { o = D.setTableCell(o, i, k + 1, String(n)); }); }); return o; });
        if (t[0][0] === 'Category' && /Material\s+Order/.test(t[0][2] || '')) await deck.shape(s5, f.id, gx => { let o = gx; [M.proc.total, M.proc.ordered, M.proc.transit, M.proc.delivered].forEach((n, k) => { o = D.setTableCell(o, 1, k + 1, String(n)); }); return o; });
      }
      await deck.shape(s5, s => /Source: \S+ Submittal Log dated/.test(D.textOf(s.xml)), sx => { const m = /Submittal Log dated ([0-9A-Za-z-]+)/.exec(D.textOf(sx)); return m ? D.replaceInRuns(sx, m[1], d4(M.cutoff)) : sx; }).catch(() => {});
    }
    // 6 HSE: previous period = the template's cumulative, this period from Daily
    const s6 = await slideOf(deck, /HSE Statistic/);
    if (s6) await deck.shape(s6, s => s.kind === 'graphicFrame', gx => {
      const t = D.tableText(gx); let o = gx; const num = v => +String(v || '0').replace(/,/g, '') || 0;
      const H = M.hse || {};
      const week = { 'Total Manhours': M.manpower.hours, 'Lost Time Injury (LTI)': H.lti || 0, 'Restricted Work Case': H.rwc || 0, 'Medical Treatment': H.mtc || 0, 'First Aid Case': H.fac || 0, 'Near Miss': H.nm || 0, 'Property Damage': H.pd || 0, 'Environment Minor': H.envMinor || 0, 'Environment Major': H.envMajor || 0 };
      const rows = {}; t.forEach((r, i) => { if (i) rows[r[0].replace(/\s+/g, ' ').trim()] = { i, prev: num(r[3]) }; });
      const lti = (rows['Lost Time Injury (LTI)']?.prev || 0) + week['Lost Time Injury (LTI)'];
      for (const [k, r] of Object.entries(rows)) {
        let p = r.prev, w = week[k], c;
        if (k === 'LTI Free Manhours') { w = week['Lost Time Injury (LTI)'] ? 0 : M.manpower.hours; p = rows[k].prev; c = week['Lost Time Injury (LTI)'] ? 0 : p + w; }
        else if (k === 'LTIFR') { const mhP = rows['Total Manhours'].prev, mhC = mhP + M.manpower.hours; const f = (l, h) => (h ? (l * 200000 / h) : 0).toFixed(2);
          o = D.setTableCell(o, r.i, 1, f(rows['Lost Time Injury (LTI)'].prev, mhP)); o = D.setTableCell(o, r.i, 2, f(week['Lost Time Injury (LTI)'], M.manpower.hours)); o = D.setTableCell(o, r.i, 3, f(lti, mhC)); continue; }
        else c = p + (w || 0);
        o = D.setTableCell(o, r.i, 1, n0(p)); o = D.setTableCell(o, r.i, 2, n0(w || 0)); o = D.setTableCell(o, r.i, 3, n0(c));
      }
      return o;
    });
    if (s6) await deck.shape(s6, s => s.kind === 'sp' && /^Notes:/.test(D.textOf(s.xml)), sx => { const ps = D.paras(sx);
      return D.setParas(sx, [{ tpl: ps[0], text: 'Notes:' }, { tpl: ps[1] || ps[0], text: `Total manhours = ${n0(M.manpower.manDays)} man-days from the Daily records × ${window.PC_RULES.hours} hrs/day (${M.manpower.days} working days, ${period}) = ${n0(M.manpower.hours)}.` },
        { tpl: ps[1] || ps[0], text: 'LTIFR = (No. of LTI × 200,000) ÷ Total Manhours.' }]); }).catch(() => {});
    // 7 NOC / permit tracker (Authority Matrix Rev.01, updated weekly)
    const s7 = await slideOf(deck, /NOC\/? ?Permit Tracker/);
    if (s7 && M.registers.authority) {
      const RG = root.Registers || (typeof Registers !== 'undefined' ? Registers : null);
      const rows = RG.nocRows(M.registers.authority, M.from, M.cutoff).slice(0, 10);
      await deck.shape(s7, s => s.kind === 'graphicFrame', gx => rows.length
        ? D.setTable(gx, rows.map((r, i) => [String(i + 1), r.item, r.authority.replace(/\s*-\s*.*$/, '').replace(/^Municipality$/, 'ADM'), r.required.split(/[.;]/)[0].replace(/^(Drawings|Final)\s*→\s*/, '').replace(/^./, c => c.toUpperCase()), r.status, r.approved ? '' : r.overdue ? `Overdue – planned ${d4(r.plan)}` : `Planned ${d4(r.plan)}`].map((x, k) => k === 4 ? x.replace(/\d{4}-\d{2}-\d{2}/g, d => d4(d)) : x)), { from: 1, sz: 1000 })
        : D.setTable(gx, [['–', 'No NOC / permit applications during the reporting period', '', '', '', '']], { from: 1 }));
    }
    // risks (register kept in the app; proposals approved by the planner)
    const sR = await slideOf(deck, /Major Risk Status/);
    if (sR && M.registers.risks?.rows) {
      const x = await deck.get(sR); const f = D.shapes(x).filter(s => s.kind === 'graphicFrame').find(s => /Risk Description/.test(D.textOf(s.xml)));
      const rr = M.registers.risks.rows.filter(r => r.status !== 'Closed' || (r.closed_on && r.closed_on >= M.from));
      if (f) await deck.shape(sR, f.id, gx => D.setTable(gx, rr.map((r, i) => [String(i + 1), r.description, String(r.prob), String(r.impact), String(r.prob * r.impact), r.mitigation, r.status]), { from: 1 }));
    }
    // PS / PC (PC & PS Items Log Rev.01 + Roma's log)
    const sP = await slideOf(deck, /PS\/PC Items/);
    if (sP && M.registers.pcps) {
      const RG = root.Registers || (typeof Registers !== 'undefined' ? Registers : null);
      const st = RG.pcpsStatus(M.registers.pcps, M.log);
      const money0 = v => (+v).toLocaleString('en-US');
      const rows = [];
      if (M.registers.pcps.nil_ps) rows.push(['–', 'Provisional Sums – Nil (no PS items in the Contract BOQ)', '–', '–', '–']);
      st.forEach((r, i) => rows.push([String(i + 1), `PC – ${r.material} (${r.boq.join(', ')}; AED ${money0(r.amount)})`, r.descriptions.map(x => x.replace(/^Type [A-Z0-9-]+ - /, '')).join('; '), r.quotation, d4(r.target)]));
      await deck.shape(sP, s => s.kind === 'graphicFrame', gx => D.setTable(gx, rows, { from: 1 }));
    }
    // 8 key activities
    const s8 = await slideOf(deck, /Key Activities In Progress/);
    await deck.shape(s8, s => /a\)\. Engineering/.test(D.textOf(s.xml)), sx => keyActivities(sx, M, nar));
    // 9 / 10 S-curves
    const s9 = await slideOf(deck, /Progress S-Curve Overall/), s10 = await slideOf(deck, /Progress S-Curve Construction/);
    if (s9) {
      await sCurve(deck, s9, M, M.planAt, M.actual);
      await deck.shape(s9, s => /^Cut-off /.test(D.textOf(s.xml)), sx => D.setPara(sx, 0, `Cut-off ${d4(M.cutoff)}: planned ${pc(M.planned)}, actual ${pc(M.actual)}, variance ${sg(M.actual - M.planned)}, SPI ${M.spi.toFixed(2)}. Planned curve per Baseline Programme Rev.01 (physical weightage, early dates).`)).catch(() => {});
    }
    if (s10) {
      await sCurve(deck, s10, M, M.con.planAt, M.con.actual);
      await deck.shape(s10, s => /^Cut-off /.test(D.textOf(s.xml)), sx => D.setPara(sx, 0, `Cut-off ${d4(M.cutoff)}: planned ${pc(M.con.planned)}, actual ${pc(M.con.actual)}, variance ${sg(M.con.actual - M.con.planned)}, SPI ${(M.con.actual / (M.con.planned || 1)).toFixed(2)}.`)).catch(() => {});
    }
    // 11 KPI
    const s11 = await slideOf(deck, /^10\. KPI|KPI:/);
    if (s11) {
      const x = await deck.get(s11); const fr = D.shapes(x).filter(s => s.kind === 'graphicFrame').sort((p, q) => (+(/<a:off x="(\d+)"/.exec(p.xml) || [0, 0])[1]) - (+(/<a:off x="(\d+)"/.exec(q.xml) || [0, 0])[1]));
      const kp = (k, first, label) => [pc(k.planned), pc(k.actual), sg(k.actual - k.planned), k.planned ? k.spi.toFixed(2) : 'N/A',
        !k.planned && !k.actual ? `Not started – first ${label} site activity per baseline: ${d4(first)}` : k.actual >= k.planned ? 'Ahead of plan' : k.spi >= 0.95 ? 'Slightly behind plan' : 'Behind plan'];
      const vals = [kp(M.civil, M.civil.first, 'Civil'), kp(M.mep, M.mep.first, 'MEP')];
      for (const [j, f] of fr.entries()) await deck.shape(s11, f.id, gx => { let o = gx; vals[j].forEach((v, i) => { o = D.setTableCell(o, i + 1, 1, v); }); return o; });
    }
    // 12 manpower, 13 equipment
    const s12 = await slideOf(deck, /Manpower Histogram/);
    if (s12) await deck.shape(s12, s => s.kind === 'graphicFrame', gx => { let o = gx; [M.manpower.planned ?? '–', Math.round(M.manpower.avg), M.manpower.days, n0(M.manpower.manDays), n0(M.manpower.hours)].forEach((v, i) => { o = D.setTableCell(o, 1, i + 1, String(v)); }); return o; });
    const s13 = await slideOf(deck, /Equipment Histogram/);
    if (s13) await deck.shape(s13, s => s.kind === 'graphicFrame', gx => {
      const t = D.tableText(gx); const E = M.equipment, names = [...new Set([...Object.keys(E.planByName), ...E.rows.map(r => r.name.toLowerCase())])];
      const cap = s => (E.rows.find(r => r.name.toLowerCase() === s) || {}).name || s.replace(/\b\w/g, c => c.toUpperCase());
      const data = names.map(k => { const pl = E.planByName[k] || 0, ac = (E.rows.find(r => r.name.toLowerCase() === k) || {}).qty || 0; return [cap(k), String(pl), String(ac), ac > pl ? 'Above plan' : ac < pl ? 'Below plan' : '']; })
        .concat([['Total', String(E.planned ?? '–'), String(E.actual), '']]);
      return D.setTable(gx, data, { from: 1, like: t.length - 1, sz: 1100 });
    });
    // 14 critical path
    const s14 = await slideOf(deck, /Critical Path/);
    if (s14 && M.cp.length) await deck.shape(s14, s => s.kind === 'graphicFrame', gx => D.setTable(gx, M.cp.map((r, i) => [String(i + 1), r.label, d4(r.bls), d4(r.blf), r.as ? d4(r.as) : '–', '–', r.mitigation]), { from: 1 }));
    // histograms (same style as the dashboard): pictures placed under the tables
    for (const [re, key] of [[/Manpower Histogram/, 'manpower'], [/Equipment Histogram/, 'equipment']]) {
      const im = M.hist && M.hist[key]; if (!im) continue;
      const n = await slideOf(deck, re); if (!n) continue;
      let x = await deck.get(n); const all = D.shapes(x);
      const ch = all.find(s => s.kind === 'graphicFrame' && /<c:chart /.test(s.xml)), t = all.find(s => s.kind === 'graphicFrame' && /<a:tbl>/.test(s.xml));
      const box = re0 => /<a:off x="(\d+)" y="(\d+)"\/>\s*<a:ext cx="(\d+)" cy="(\d+)"/.exec(re0.xml).slice(1).map(Number);
      let left, top, w, hmax;
      if (ch) { [left, top, w, hmax] = box(ch); x = x.slice(0, ch.start) + x.slice(ch.end); deck.set(n, x); if (t) { const b = box(t), tb = b[1] + b[3] + 150000; if (tb > top) { hmax -= tb - top; top = tb; } } }   // the template's own daily chart is replaced by the dashboard-style histogram
      else { const b = box(t); left = b[0]; top = b[1] + b[3] + 250000; w = Math.min(10360000, 12192000 - left - 900000); hmax = 6858000 - top - 750000; }
      const h = Math.min(hmax, w * im.h / im.w);
      await deck.addPicture(n, im.bytes, im.ext || 'png', left + (w - h * im.w / im.h) / 2, top, h * im.w / im.h, h, key === 'manpower' ? 'App manpower histogram' : 'App equipment histogram');
    }
    // photos
    const ps = await slidesOf(deck, /Project Site Photos/);
    await photos(deck, ps, ph);
  }

  async function fillHM(deck, M, nar, ph) {
    const D = DF();
    await deck.shape(1, s => /Report No/.test(D.textOf(s.xml)), sx => {
      const t = D.textOf(sx); const no = (/Report No :\s*([^\n]*)/.exec(t) || [])[1], co = (/Cut-off Date :\s*([^\n]*)/.exec(t) || [])[1];
      let o = sx; if (no) D.paras(o).filter(p => /Report No/.test(D.textOf(p))).forEach(p => { o = o.replace(p, () => D.replaceInRuns(p, no.trim(), two(M.no))); }); if (co) o = D.replaceInRuns(o, co.trim(), d2(M.cutoff)); return o;
    });
    const s3 = await slideOf(deck, /Project Summary Status/);
    await deck.shape(s3, s => s.kind === 'graphicFrame', gx => setSummary(gx, M));
    const s4 = await slideOf(deck, /Key Activities In Progress/);
    await deck.shape(s4, s => /a\)\. Engineering/.test(D.textOf(s.xml)), sx => keyActivities(sx, M, nar));
    const ps = await slidesOf(deck, /Project Site Photos/);
    await photos(deck, ps, ph);
  }

  const api = { readNarrative, model, draft, events, overlaps, fillDetailed, fillHM, readChart, histSvg, d4, d2 };
  if (typeof module !== 'undefined') module.exports = api; else root.DeckReports = api;
})(this);
