/* MABANI PMCS – the one-page A3 weekly / monthly dashboard drawn by the app (App 2.5).
   Layout = the issued Excel dashboard (agreed 14-Dec-2026) in MABANI colours: teal = planned, slate = actual;
   red / amber / green only for status. Page drawn at 1810 × 1280 px (A3 landscape ratio) and scaled for preview or PDF.
   model() builds the page data from the app's records; html() returns the page; pdf() makes the A3 PDF in the browser. */
(function (root) {
  const DAY = 864e5, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = s => Date.parse(s + 'T00:00:00Z') / DAY;
  const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  const eom = (s, k = 0) => { const d = new Date(s + 'T00:00:00Z'); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + k + 1, 0)).toISOString().slice(0, 10); };
  const dmy = s => { if (!s) return '–'; const [y, m, d] = s.slice(0, 10).split('-'); return `${d}-${MON[+m - 1]}-${y.slice(2)}`; };
  const dMY = s => { const [y, m, d] = s.split('-'); return `${d} ${MON[+m - 1].toUpperCase()} ${y}`; };
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pc = (v, d = 1) => v === null || v === undefined ? '–' : (v * 100).toFixed(d) + '%';
  const M2 = v => v === null || v === undefined ? '–' : (v / 1e6).toFixed(2) + 'M';

  // ------------------------------------------------------------ page data from the app's records
  // a: the report data (DashCalc result + issues, lookahead, photos), setup: dashboard_setup, reps: issued snapshots (all types),
  // proj: project row (info), com: commercial (finance summary), opts: { reportType, reportNo, photos: [{title, url, caption, date}], prepared }
  function model(a, setup, reps, proj, com, opts) {
    const dd = a.data_date, info = proj.info || {}, cost = setup.totals.cost || 1;
    const comm = setup.commencement, done = setup.completion;
    const P = (d, col = 1) => root.DashCalc.plannedAt(setup, d, col);
    // month ends from commencement to the completion month
    const months = []; for (let m = eom(comm); m <= eom(done); m = eom(m, 1)) months.push(m);
    const plan = [[comm, 0]].concat(months.map(m => [m > done ? done : m, P(m > done ? done : m)]));
    const pv = [[comm, 0]].concat(months.map(m => [m > done ? done : m, P(m > done ? done : m, 2) / cost]));
    const weekly = reps.filter(r => r.report_type === 'Weekly' && r.data_date < dd && r.data?.actual !== null && r.data?.actual !== undefined).sort((x, y) => x.data_date.localeCompare(y.data_date));
    const act = [[comm, 0]].concat(weekly.map(r => [r.data_date, r.data.actual]), [[dd, a.actual]]);
    const ev = [[comm, 0]].concat(weekly.filter(r => r.data.earned_value !== null && r.data.earned_value !== undefined).map(r => [r.data_date, r.data.earned_value / cost]), [[dd, (a.earned_value || 0) / cost]]);
    // actual per month = actual at the last report on or before the month end − previous month; current month to the data date
    const all = reps.filter(r => r.data_date < dd && r.data?.actual !== null && r.data?.actual !== undefined).map(r => [r.data_date, r.data.actual]).concat([[dd, a.actual]]).sort((x, y) => x[0].localeCompare(y[0]));
    const at = d => { let v = 0; for (const [x, y] of all) if (x <= d) v = y; return v; };
    const actMonth = []; let prev = 0;
    for (const m of months) { if (m < eom(dd)) { const v = at(m); actMonth.push(v - prev); prev = v; } else if (m === eom(dd)) { actMonth.push(a.actual - prev); break; } }
    // manpower: 6 months back … 3 ahead; actual = average of the weekly figures with the cut-off in that month (this report included)
    const mpm = []; for (let k = -5; k <= 3; k++) mpm.push(eom(dd, k));
    const wk = reps.filter(r => r.report_type === 'Weekly' && r.data_date < dd).map(r => [r.data_date, r.data?.manpower?.actual]).concat([[dd, a.manpower?.actual]]);
    const mp = mpm.map(m => {
      const pl = (setup.manpower_plan.find(x => x[0] === m) || [])[1] ?? null;
      const v = wk.filter(([d, x]) => d.slice(0, 7) === m.slice(0, 7) && x !== null && x !== undefined).map(x => x[1]);
      return { label: MON[+m.slice(5, 7) - 1], planned: m < comm ? null : pl, actual: m <= eom(dd) && v.length ? v.reduce((s, x) => s + x, 0) / v.length : null, future: m > eom(dd) };
    });
    const totDays = day(done) - day(comm) + 1, el = Math.max(0, Math.min(1, (day(dd) - day(comm) + 1) / totDays));
    const nextCut = (opts.reportType || 'Weekly') === 'Weekly' ? iso(day(dd) + 7) : eom(dd, 1);
    const c = com || {};
    return {
      label: `${(opts.reportType || 'Weekly') === 'Weekly' ? 'WEEKLY' : 'MONTHLY'} PROGRESS REPORT NO. ${String(opts.reportNo ?? '').padStart(2, '0')}`, cutoff: dMY(dd), dd,
      title: info.title || proj.name, location: info.location || '', contract_no: info.contract_no || '', form: info.form_of_contract || '', sum: setup.contract_sum,
      employer: info.employer || '', consultant: info.consultant || '', contractor: info.contractor || 'Rapid Building General Contracting (Mabani) LLC',
      period: `${dmy(comm)} → ${dmy(done)} (${setup.duration_months || info.duration_months || ''} months)`,
      planned: a.planned, actual: a.actual, pp: a.planned_period, ap: a.actual_period, spi: a.spi, slippage: a.slippage, forecast: a.forecast,
      monthsEl: Math.max(0, Math.round((day(dd) - day(comm) + 1) / 30.4375)), monthsTot: setup.duration_months || info.duration_months, elapsed: el,
      ev: a.earned_value, evPct: (a.earned_value || 0) / cost, pvPct: P(dd, 2) / cost, mp: a.manpower || {},
      curve: { plan, pv, act, ev, actMonth, months, comm, done, dd },
      milestones: a.milestones || [], packages: a.packages || [], manpower: mp, weekly: (opts.reportType || 'Weekly') === 'Weekly',
      com: { sum: c.contract_sum ?? setup.contract_sum, voA: c.vo_approved_value || 0, voAn: c.vo_approved_no || 0, voP: c.vo_pending_value || 0, voPn: c.vo_pending_no || 0, ipc: c.ipc_no || 0,
        cert: c.certified || 0, paid: c.paid || 0, advPct: c.advance_pct ?? null, advRec: c.advance_recovered || 0, retPct: c.retention_pct ?? null, ret: c.retention_held || 0 },
      issues: a.issues || [], lookahead: a.lookahead || [], nextCut: dMY(nextCut), photos: opts.photos || [],
      prepared: opts.prepared || 'Amer, Planning Manager',
    };
  }

  // ------------------------------------------------------------ charts
  function sCurve(m, w, h) {
    const C = m.curve, L = 52, R = 52, T = 22, B = 26, W = w - L - R, H = h - T - B;
    const x0 = day(C.comm) - 9, x1 = day(C.done) + 11, X = d => L + W * (day(d) - x0) / (x1 - x0), Y = v => T + H * (1 - v);
    const incs = []; for (let i = 1; i < C.plan.length; i++) incs.push(C.plan[i][1] - C.plan[i - 1][1]);
    const step = Math.max(1, Math.ceil(Math.max(...incs, ...C.actMonth, 0.01) * 100 / 5)), bmax = step * 5 / 100, YB = v => T + H * (1 - v / bmax);
    let g = '';
    for (let k = 0; k <= 5; k++) g += `<line x1="${L}" x2="${w - R}" y1="${Y(k / 5)}" y2="${Y(k / 5)}" stroke="#E3E7E9"/><text x="${L - 10}" y="${Y(k / 5) + 4}" font-size="12" text-anchor="end" fill="#7A8E9E">${k * step}%</text><text x="${w - R + 10}" y="${Y(k / 5) + 4}" font-size="12" fill="#3C4D57">${k * 20}%</text>`;
    g += `<text x="${L - 10}" y="${T - 9}" font-size="10.5" text-anchor="end" fill="#7A8E9E" font-weight="700">Monthly</text><text x="${w - 4}" y="${T - 9}" font-size="10.5" text-anchor="end" fill="#3C4D57" font-weight="700">Cumulative</text>`;
    for (let i = 1; i < C.plan.length; i++) {
      const inc = incs[i - 1], xm = (X(C.plan[i][0]) + X(C.plan[i - 1][0])) / 2, am = C.actMonth[i - 1], has = am !== undefined;
      g += `<rect x="${has ? xm - 15 : xm - 13}" y="${YB(inc)}" width="${has ? 14 : 26}" height="${Math.max(0, H * inc / bmax)}" fill="#C9DDE1"/>`;
      if (has) { const part = i === C.actMonth.length; g += `<rect x="${xm + 1}" y="${YB(Math.max(0, am))}" width="14" height="${Math.max(0, H * am / bmax)}" fill="${part ? '#8A9BA6' : '#3C4D57'}"/><text x="${xm + 8}" y="${YB(Math.max(0, am)) - 4}" font-size="10" text-anchor="middle" fill="#3C4D57">${(am * 100).toFixed(1)}</text>`; }
    }
    g += `<line x1="${L}" x2="${w - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="#2B3A44"/>`;
    for (let i = 0; i < C.months.length; i += 2) { const mm = C.months[i]; g += `<text x="${X(mm.slice(0, 8) + '15')}" y="${h - 6}" font-size="12" text-anchor="middle" fill="#4A5660">${MON[+mm.slice(5, 7) - 1]}-${mm.slice(2, 4)}</text>`; }
    const pl = arr => arr.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
    g += `<polyline points="${pl(C.pv)}" fill="none" stroke="#90B6BD" stroke-width="1.8" stroke-dasharray="6 4"/>`;
    g += `<polyline points="${pl(C.plan)}" fill="none" stroke="#6F9EA7" stroke-width="2.8"/>`;
    g += `<polyline points="${pl(C.ev)}" fill="none" stroke="#8A9BA6" stroke-width="1.8" stroke-dasharray="6 4"/>`;
    g += `<polyline points="${pl(C.act)}" fill="none" stroke="#3C4D57" stroke-width="2.8"/>` + C.act.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.8" fill="#3C4D57"/>`).join('');
    const xd = X(C.dd);
    g += `<line x1="${xd}" x2="${xd}" y1="${T}" y2="${Y(0)}" stroke="#1F2A33" stroke-dasharray="4 3"/><circle cx="${xd}" cy="${Y(m.planned)}" r="3.5" fill="#6F9EA7"/>`;
    const right = xd > L + W * 0.72, ax = right ? xd - 10 : xd + 10, an = right ? 'end' : 'start';
    g += `<text x="${ax}" y="${T + 4}" font-size="12" font-weight="700" text-anchor="${an}">Data date ${dmy(C.dd)}</text><text x="${ax}" y="${T + 21}" font-size="11.5" text-anchor="${an}"><tspan fill="#5E8C95" font-weight="700">Planned ${pc(m.planned)}</tspan><tspan fill="#3C4D57" font-weight="700" dx="10">Actual ${pc(m.actual)}</tspan></text>`;
    return `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial, Helvetica, sans-serif">${g}</svg>`;
  }
  function mpChart(m, w, h) {
    const L = 34, T = 14, B = 26, W = w - L - 6, H = h - T - B, rows = m.manpower;
    const top = Math.max(35, ...rows.map(r => Math.max(r.planned || 0, r.actual || 0)));
    const st = top <= 35 ? 5 : top <= 70 ? 10 : top <= 140 ? 20 : 50, mx = Math.ceil(top * 1.12 / st) * st, Y = v => T + H * (1 - v / mx), bw = W / rows.length;
    let g = '';
    for (let v = 0; v <= mx; v += st) g += `<line x1="${L}" x2="${w - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? '#E3E7E9' : '#2B3A44'}"/><text x="${L - 10}" y="${Y(v) + 4}" font-size="12" text-anchor="end" fill="#4A5660">${v}</text>`;
    rows.forEach((r, i) => {
      const x = L + bw * i; g += `<text x="${x + bw / 2}" y="${h - 6}" font-size="12" text-anchor="middle" fill="#4A5660">${r.label}</text>`;
      if (r.planned !== null) { const bx = r.future ? x + bw * .25 : x + bw * .12, ww = r.future ? bw * .5 : bw * .36; g += `<rect x="${bx}" y="${Y(r.planned)}" width="${ww}" height="${H * r.planned / mx}" fill="${r.future ? '#D6E6E9' : '#90B6BD'}"/><text x="${bx + ww / 2}" y="${Y(r.planned) - 5}" font-size="12" text-anchor="middle">${Math.round(r.planned)}</text>`; }
      if (r.actual !== null && !r.future) { const inside = r.actual / mx > 0.25 && (r.planned === null || r.actual < r.planned); g += `<rect x="${x + bw * .5}" y="${Y(r.actual)}" width="${bw * .36}" height="${H * r.actual / mx}" fill="#3C4D57"/><text x="${x + bw * .68}" y="${Y(r.actual) + (inside ? 16 : -5)}" font-size="12" text-anchor="middle" fill="${inside ? '#fff' : '#1F2A33'}">${Math.round(r.actual)}</text>`; }
    });
    return `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial, Helvetica, sans-serif">${g}</svg>`;
  }

  const CSS = `
.dp{width:1810px;height:1280px;background:#F3F1EB;padding:22px 56px 14px 64px;display:flex;flex-direction:column;gap:14px;overflow:hidden;font-family:Arial,'Liberation Sans',Helvetica,sans-serif;color:#1F2A33;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;direction:ltr;text-align:left;line-height:normal}
.dp *{box-sizing:border-box}
.dp .dp-box{background:#fff;border:1px solid #CFD6D9;overflow:hidden}
.dp .dp-hd{height:126px;display:grid;grid-template-columns:240px 1fr 500px;align-items:center;border-bottom:2.5px solid #2B3A44;padding:0 6px 8px}
.dp .dp-hd img{width:215px}.dp .dp-rl{font-size:11.5px;font-weight:700;color:#4A5660}.dp .dp-tt{font-size:25px;font-weight:700;margin:5px 0 6px}.dp .dp-sl{font-size:12.5px;color:#5A656D}.dp .dp-sl span{margin:0 6px;color:#9aa3a8}
.dp .dp-pr{display:grid;grid-template-columns:125px 1fr;row-gap:9px;font-size:12px}.dp .dp-pr span:nth-child(odd){color:#6B757C}
.dp .dp-tiles{display:grid;grid-template-columns:repeat(7,1fr);gap:33px}.dp .dp-tile{height:107px;padding:10px 13px}
.dp .dp-tile .dp-l{font-size:10.5px;font-weight:700;color:#2B3A44}.dp .dp-tile .dp-v{font-size:30px;font-weight:700;margin:6px 0}.dp .dp-tile .dp-s{font-size:10px;color:#56626A}
.dp .dp-c-pl{color:#5E8C95}.dp .dp-c-ac{color:#3C4D57}.dp .dp-c-rd{color:#9E2A24}.dp .dp-c-gr{color:#2F7A4A}.dp .dp-c-am{color:#9A5B00}
.dp .dp-mid{display:grid;grid-template-columns:1fr 634px;gap:35px;height:328px}
.dp .dp-bx{padding:12px 14px}.dp h3{margin:0;font-size:16.5px;font-weight:700}.dp .dp-sub{font-size:11.5px;color:#5A656D;margin-top:5px}
.dp .dp-hrow{display:flex;justify-content:space-between;align-items:baseline}
.dp .dp-lg{font-size:10.5px;color:#4A5660;display:flex;gap:12px;align-items:center;white-space:nowrap}.dp .dp-lg i{display:inline-block;width:12px;height:0;border-top:2.5px solid;vertical-align:middle;margin-right:4px}
.dp .dp-ms table{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed;margin-top:8px}.dp .dp-ms th{font-size:10.5px;color:#2B3A44;font-weight:700;text-align:left;padding:4px 6px;border-bottom:2.5px solid #2B3A44}
.dp .dp-ms td{padding:0 6px;height:31.5px;border-bottom:1px solid #D9DFE2;white-space:nowrap;overflow:hidden}.dp .dp-ms .dp-r{text-align:right}.dp .dp-ms .dp-c{text-align:center}
.dp .dp-pill{display:inline-block;width:104px;text-align:center;font-size:10.5px;font-weight:700;padding:4px 0}.dp .dp-p-ach{background:#DCEFE0;color:#2F7A4A}.dp .dp-p-ont{background:#E1EDEF;color:#3C4D57}.dp .dp-p-late{background:#FBE7CC;color:#9A5B00}.dp .dp-p-risk{background:#F7D9D6;color:#9E2A24}
.dp .dp-bot{display:grid;grid-template-columns:387px 421px 387px 1fr;gap:36px;height:323px}
.dp .dp-pk{margin-top:14px}.dp .dp-pk .dp-r{display:grid;grid-template-columns:1fr 52px 52px;font-size:13px;margin-bottom:2px}.dp .dp-pk .dp-r span:nth-child(2){text-align:right}.dp .dp-pk .dp-r span:nth-child(3){text-align:right;color:#56626A}
.dp .dp-pk .dp-b{position:relative;height:9px;background:#E1EDEF;margin:2px 0 11px}.dp .dp-pk .dp-b i{position:absolute;left:0;top:0;bottom:0;background:#3C4D57}.dp .dp-pk .dp-b u{position:absolute;top:-3px;bottom:-3px;width:3px;background:#6F9EA7}
.dp .dp-cm{font-size:12.5px;margin-top:10px}.dp .dp-cm .dp-h{font-size:10.5px;font-weight:700;color:#2B3A44;margin:7px 0 2px}.dp .dp-cm .dp-r{display:flex;justify-content:space-between;line-height:18px}.dp .dp-cm .dp-t{border-top:1.5px solid #2B3A44;font-weight:700}.dp .dp-cm .dp-bad{color:#C0302A;font-weight:700}
.dp .dp-cm .dp-bar{height:9px;background:#E1EDEF;margin:4px 0 8px;position:relative}.dp .dp-cm .dp-bar i{position:absolute;left:0;top:0;bottom:0;background:#3C4D57}
.dp .dp-is .dp-h{font-size:10.5px;font-weight:700;margin:12px 0 4px}.dp .dp-is ul{margin:0;padding:0;list-style:none;font-size:13px}.dp .dp-is li{margin:0 0 11px 0;padding-left:13px;text-indent:-13px}.dp .dp-is li:before{content:'•  '}
.dp .dp-ph{display:grid;grid-template-columns:repeat(6,1fr);gap:36px;height:222px}
.dp .dp-pf{display:grid;grid-template-rows:22px 1fr 22px}.dp .dp-pf .dp-t{font-size:10.5px;font-weight:700;padding:5px 10px 0;text-transform:uppercase;white-space:nowrap;overflow:hidden}.dp .dp-pf .dp-im{background:#E1EDEF;overflow:hidden}.dp .dp-pf img{width:100%;height:100%;object-fit:cover;display:block}
.dp .dp-pf .dp-c{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;padding:5px 10px 0}.dp .dp-pf .dp-c span{white-space:nowrap}.dp .dp-pf .dp-c span:first-child{overflow:hidden;min-width:0;text-overflow:ellipsis}.dp .dp-pf .dp-c span:last-child{flex:none}
.dp .dp-ft{font-size:10.5px;color:#4A5660;padding:0 2px}`;

  function html(m, logo) {
    const pk = s => /late/i.test(s) ? 'dp-p-late' : /achieved/i.test(s) ? 'dp-p-ach' : /risk/i.test(s) ? 'dp-p-risk' : 'dp-p-ont';
    const sign = v => v === null || v === undefined ? '–' : (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%';
    const varc = (m.actual ?? 0) - (m.planned ?? 0);
    const slip = m.slippage, slipC = slip > 0 ? 'dp-c-rd' : slip < 0 ? 'dp-c-gr' : '';
    const c = m.com, adv = c.advPct !== null ? c.sum * c.advPct : null, outst = c.cert - c.paid;
    const msRows = m.milestones.map(x => `<tr><td>${esc(x.name)}</td><td class="dp-r">${dmy(x.baseline)}</td><td class="dp-r">${dmy(x.forecast)}</td><td class="dp-r">${x.slip ?? '–'}</td><td class="dp-c">${x.status ? `<span class="dp-pill ${pk(x.status)}">${esc(x.status)}</span>` : ''}</td></tr>`).join('');
    const photos = (m.photos.length ? m.photos : []).slice(0, 6);
    while (photos.length < 6) photos.push({ title: '', url: null, caption: '', date: '' });
    return `<style>${CSS}</style><div class="dp">
<div class="dp-hd"><img src="${esc(logo || 'img/logo-dark.svg')}" alt="MABANI"><div><div class="dp-rl">${esc(m.label)} &nbsp;·&nbsp; CUT-OFF ${esc(m.cutoff)}</div><div class="dp-tt">${esc(m.title)}</div><div class="dp-sl">${esc(m.location)}<span>·</span>Contract No. ${esc(m.contract_no)}<span>·</span>${esc(m.form)}${m.sum ? `<span>·</span>Lump sum AED ${Math.round(m.sum).toLocaleString('en-US')}` : ''}</div></div>
<div class="dp-pr"><span>Employer</span><span>${esc(m.employer)}</span><span>Consultant</span><span>${esc(m.consultant)}</span><span>Contractor</span><span>${esc(m.contractor)}</span><span>Contract period</span><span>${esc(m.period)}</span></div></div>
<div class="dp-tiles">
<div class="dp-box dp-tile"><div class="dp-l">PLANNED PROGRESS</div><div class="dp-v dp-c-pl">${pc(m.planned)}</div><div class="dp-s">${sign(m.pp)} this ${m.weekly ? 'week' : 'month'}</div></div>
<div class="dp-box dp-tile"><div class="dp-l">ACTUAL PROGRESS</div><div class="dp-v dp-c-ac">${pc(m.actual)}</div><div class="dp-s">${sign(m.ap)} this ${m.weekly ? 'week' : 'month'}</div></div>
<div class="dp-box dp-tile"><div class="dp-l">VARIANCE · SPI</div><div class="dp-v ${varc < 0 ? 'dp-c-rd' : 'dp-c-gr'}">${sign(varc)}</div><div class="dp-s">SPI ${(m.spi || 0).toFixed(2)} · ${m.spi >= 1 ? 'on or ahead of plan' : 'behind plan'}</div></div>
<div class="dp-box dp-tile"><div class="dp-l">SCHEDULE SLIPPAGE</div><div class="dp-v ${slipC}">${slip === null || slip === undefined ? '–' : slip + ' days'}</div><div class="dp-s">${slip > 0 ? 'Late' : slip < 0 ? 'Ahead' : 'On time'} · forecast ${dmy(m.forecast)}</div></div>
<div class="dp-box dp-tile"><div class="dp-l">TIME ELAPSED</div><div class="dp-v">${m.monthsEl} / ${m.monthsTot}</div><div class="dp-s">months · ${Math.round(m.elapsed * 100)}% of period</div></div>
<div class="dp-box dp-tile"><div class="dp-l">EARNED VALUE</div><div class="dp-v">AED ${M2(m.ev)}</div><div class="dp-s">${pc(m.evPct)} earned vs ${pc(m.pvPct)} planned (BOQ)</div></div>
<div class="dp-box dp-tile"><div class="dp-l">MANPOWER ON SITE</div><div class="dp-v">${m.mp.actual === null || m.mp.actual === undefined ? '–' : Math.round(m.mp.actual)}</div><div class="dp-s">avg. daily · planned ${m.mp.planned ?? '–'}</div></div></div>
<div class="dp-mid"><div class="dp-box dp-bx"><h3>Cumulative progress S-curve – Planned % per Baseline Programme</h3>
<div class="dp-hrow"><div class="dp-sub">Bars per month – left axis · lines cumulative – right axis</div><div class="dp-lg"><span><b style="color:#C9DDE1">■</b> Planned / month</span><span><b style="color:#3C4D57">■</b> Actual / month (light: to date)</span><span><i style="border-color:#6F9EA7"></i>Planned %</span><span><i style="border-color:#3C4D57"></i>Actual %</span><span><i style="border-color:#90B6BD;border-top-style:dashed"></i>Planned Value %</span><span><i style="border-color:#8A9BA6;border-top-style:dashed"></i>Earned Value %</span></div></div>${sCurve(m, 1000, 256)}</div>
<div class="dp-box dp-bx dp-ms"><h3>Key milestones</h3><table><colgroup><col style="width:232px"><col style="width:84px"><col style="width:96px"><col style="width:60px"><col style="width:132px"></colgroup><tr><th>MILESTONE</th><th class="dp-r">BASELINE</th><th class="dp-r">ACTUAL / FCST</th><th class="dp-r">SLIP (D)</th><th class="dp-c">STATUS</th></tr>${msRows}</table></div></div>
<div class="dp-bot"><div class="dp-box dp-bx"><div class="dp-hrow"><h3>Work packages</h3><div class="dp-lg"><span><i style="border-color:#3C4D57"></i>Actual</span><span style="color:#6F9EA7;font-weight:700">|</span><span style="margin-left:-10px">Planned</span></div></div><div class="dp-pk">${m.packages.map(p => `<div class="dp-r"><span>${esc(p.name)}</span><span>${Math.round((p.actual || 0) * 100)}%</span><span>/ ${Math.round((p.planned || 0) * 100)}%</span></div><div class="dp-b"><i style="width:${Math.min(100, (p.actual || 0) * 100)}%"></i><u style="left:${Math.min(99.5, (p.planned || 0) * 100)}%"></u></div>`).join('')}</div></div>
<div class="dp-box dp-bx"><div class="dp-hrow"><h3>Manpower</h3><div class="dp-lg"><span><b style="color:#90B6BD">■</b> Planned</span><span><b style="color:#3C4D57">■</b> Actual</span></div></div><div class="dp-sub">Avg. daily headcount · faded = look-ahead</div>${mpChart(m, 392, 262)}</div>
<div class="dp-box dp-bx"><div class="dp-hrow"><h3>Commercial</h3><span style="font-size:12px;color:#4A5660">AED</span></div><div class="dp-cm">
<div class="dp-h">CONTRACT VALUE</div><div class="dp-r"><span>Original contract sum</span><span>${M2(c.sum)}</span></div><div class="dp-r"><span>Approved variations (${c.voAn})</span><span>+${M2(c.voA)}</span></div><div class="dp-r dp-t"><span>Revised contract sum</span><span>${M2((c.sum || 0) + c.voA)}</span></div><div class="dp-r"><span>Pending variations (${c.voPn})</span><span>${M2(c.voP)}</span></div>
<div class="dp-h">PAYMENTS · IPC-${String(c.ipc).padStart(2, '0')}</div><div class="dp-r"><span>Certified to date</span><span>${M2(c.cert)}</span></div><div class="dp-r"><span>Paid to date</span><span>${M2(c.paid)}</span></div><div class="dp-r" style="font-weight:700"><span>Outstanding</span><span class="${outst > 0 ? 'dp-bad' : ''}">${M2(outst)}</span></div>
<div class="dp-h" style="margin-top:14px">ADVANCE PAYMENT${c.advPct !== null ? ` (${Math.round(c.advPct * 100)}%)` : ''} &amp; RETENTION</div><div class="dp-r"><span>Recovered ${M2(c.advRec)} of ${M2(adv)}</span><span>${adv ? (c.advRec / adv * 100).toFixed(1) : '0.0'}%</span></div><div class="dp-bar"><i style="width:${adv ? Math.min(100, c.advRec / adv * 100) : 0}%"></i></div><div class="dp-r"><span>Retention held${c.retPct !== null ? ` (${Math.round(c.retPct * 100)}%)` : ''}</span><span>${M2(c.ret)}</span></div></div></div>
<div class="dp-box dp-bx dp-is"><h3>Issues &amp; look-ahead</h3><div class="dp-h" style="color:#C0302A">KEY ISSUES</div><ul>${m.issues.length ? m.issues.map(x => `<li>${esc(x)}</li>`).join('') : '<li>No key issues this period.</li>'}</ul>
<div class="dp-h" style="color:#5E8C95;margin-top:16px">NEXT CUT-OFF ${esc(m.nextCut)}</div><ul>${m.lookahead.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<div class="dp-ph">${photos.map(p => `<div class="dp-box dp-pf"><div class="dp-t">${esc(p.title)}</div><div class="dp-im">${p.url ? `<img src="${esc(p.url)}" alt="">` : ''}</div><div class="dp-c"><span>${esc(p.caption)}</span><span>${p.date ? dmy(p.date) : ''}</span></div></div>`).join('')}</div>
<div class="dp-ft">Prepared by: ${esc(m.prepared)} · Source: Primavera P6 update, data date ${dmy(m.dd)} · Earned value at BOQ rates for progress monitoring – not an IPC valuation · Issued from MABANI PMCS</div></div>`;
  }

  // an SVG logo as a PNG data URL (the PDF renderer does not draw SVG images)
  async function rasterize(url, width = 860) {
    const img = new Image(); img.src = url; await img.decode();
    const h = Math.round(width * (img.naturalHeight || 1) / (img.naturalWidth || 1)), c = document.createElement('canvas'); c.width = width; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, width, h); return c.toDataURL('image/png');
  }
  // A3 PDF from the page (html2canvas + jsPDF, loaded on demand by the app)
  async function pdf(h2c, jsPDF, el) {
    const canvas = await h2c(el, { scale: 2, backgroundColor: '#F3F1EB', useCORS: true, logging: false, width: 1810, height: 1280, windowWidth: 1810 });
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a3', compress: true });
    doc.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 420, 297);
    return doc.output('blob');
  }

  const api = { model, html, pdf, rasterize, sCurve, mpChart, CSS };
  if (typeof module !== 'undefined') module.exports = api; else root.DashPage = api;
})(this);
