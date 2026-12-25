/* Primavera P6 XER reader – runs in the browser (planner's project setup). */
(function () {
  function parseXER(text) {
    const T = {}; let cur = null;
    for (const raw of text.split(/\r?\n/)) {
      const f = raw.split('\t');
      if (f[0] === '%T') { cur = f[1]; T[cur] = { fields: [], rows: [] }; }
      else if (f[0] === '%F' && cur) T[cur].fields = f.slice(1);
      else if (f[0] === '%R' && cur) {
        const o = {}; T[cur].fields.forEach((k, i) => o[k] = f[i + 1] ?? ''); T[cur].rows.push(o);
      }
    }
    return T;
  }

  // P6 calendar text -> ISO weekdays (1=Mon..7=Sun) + holiday dates
  function parseCalendar(c) {
    const data = c.clndr_data || '';
    const [weekPart, excPart = ''] = data.split('Exceptions');
    const workdays = [];
    const re = /\(0\|\|(\d)\(\)\((.*?)\)\)/g; let m;
    while ((m = re.exec(weekPart))) {
      const p6 = +m[1];                       // P6: 1=Sun..7=Sat
      const iso = p6 === 1 ? 7 : p6 - 1;      // ISO: 1=Mon..7=Sun
      if (m[2].includes(':')) workdays.push(iso);
    }
    const holidays = [];
    const rx = /\(d\|(\d{5})\)\(\)/g;
    while ((m = rx.exec(excPart))) {
      const d = new Date(Date.UTC(1899, 11, 30) + (+m[1]) * 86400000);
      holidays.push(d.toISOString().slice(0, 10));
    }
    return { p6_id: c.clndr_id, name: c.clndr_name, workdays: workdays.sort(), holidays: holidays.sort(), hours_per_day: +(c.day_hr_cnt || 8) };
  }

  const KINDS = ['PQ Submission', 'PQ Approval', 'Material Submission', 'Material Approval', 'Shop Drawings Submission',
    'Shop Drawings Approval', 'Purchase Order', 'Fabrication', 'Delivery'];

  function kindOf(t) {
    for (const k of KINDS) if (t.task_name.startsWith(k + ' - ')) return k;
    if (t.task_code.startsWith('CON-')) return 'Construction';
    if (t.task_type === 'TT_FinMile' || t.task_type === 'TT_Mile') return 'Milestone';
    return 'Other';
  }

  // Build everything the app needs from one XER (baseline or current update)
  function programmeFromXER(text) {
    const T = parseXER(text);
    if (!T.TASK) throw new Error('This file has no activities (TASK table). Please export a full project XER from P6.');
    const project = (T.PROJECT?.rows || [])[0] || {};
    const cals = (T.CALENDAR?.rows || []).map(parseCalendar);
    const types = {}; (T.ACTVTYPE?.rows || []).forEach(r => types[r.actv_code_type_id] = r.actv_code_type.replace(/^P\d+\s*-\s*/, ''));
    const codes = {}; (T.ACTVCODE?.rows || []).forEach(r => codes[r.actv_code_id] = [types[r.actv_code_type_id], r.short_name, r.actv_code_name]);
    const codeNames = {};
    Object.values(codes).forEach(([ty, s, n]) => { (codeNames[ty] = codeNames[ty] || {})[s] = n; });
    const taskCodes = {};
    (T.TASKACTV?.rows || []).forEach(r => { const c = codes[r.actv_code_id]; if (c) (taskCodes[r.task_id] = taskCodes[r.task_id] || {})[c[0]] = c[1]; });
    const wbs = {}; (T.PROJWBS?.rows || []).forEach(w => wbs[w.wbs_id] = w);
    const wpath = id => { const s = []; while (wbs[id] && wbs[id].proj_node_flag !== 'Y') { s.unshift(wbs[id].wbs_short_name); id = wbs[id].parent_wbs_id; } return s.join('.'); };
    const st = { TK_Complete: 'Complete', TK_Active: 'In Progress', TK_NotStart: 'Not Started' };
    const id2code = {};
    const d10 = s => (s ? s.slice(0, 10) : null);
    const acts = T.TASK.rows.map(t => {
      id2code[t.task_id] = t.task_code;
      return {
        activity_id: t.task_code, name: t.task_name, wbs: wpath(t.wbs_id), kind: kindOf(t), calendar_p6: t.clndr_id,
        bl_start: d10(t.target_start_date), bl_finish: d10(t.target_end_date),
        orig_dur: Math.round(+t.target_drtn_hr_cnt / 8 * 100) / 100, codes: taskCodes[t.task_id] || {},
        status: st[t.status_code] || 'Not Started', act_start: d10(t.act_start_date), act_finish: d10(t.act_end_date),
        rem_dur: Math.round(+(t.remain_drtn_hr_cnt || 0) / 8 * 100) / 100,
        total_float: t.total_float_hr_cnt === '' || t.total_float_hr_cnt == null ? null : Math.round(+t.total_float_hr_cnt / 8 * 10) / 10   // working days, from the P6 schedule (F9)
      };
    });
    // 2.40.0: forecast dates of the work still to be done (P6 early dates), for the build sequence of the 3D model
    const forecast = {}; T.TASK.rows.forEach(t => { if (t.task_code.startsWith('CON-') && t.status_code !== 'TK_Complete' && t.early_end_date) forecast[t.task_code] = [d10(t.act_start_date || t.early_start_date), d10(t.early_end_date)]; });
    const links = (T.TASKPRED?.rows || []).filter(r => id2code[r.task_id] && id2code[r.pred_task_id])
      .map(r => ({ activity_id: id2code[r.task_id], pred_id: id2code[r.pred_task_id], link_type: r.pred_type }));
    const resources = (T.RSRC?.rows || []).filter(r => (r.rsrc_type === 'RT_Labor' || r.rsrc_type === 'RT_Equip') && !['LAB', 'EQP'].includes(r.rsrc_short_name))
      .map((r, i) => ({ code: r.rsrc_short_name, name: r.rsrc_name, kind: r.rsrc_type === 'RT_Labor' ? 'labour' : 'equipment', sort_order: i }));
    return { projectCode: project.proj_short_name, dataDate: d10(project.last_recalc_date), calendars: cals, activities: acts, links, resources, codeNames, forecast };
  }

  // Write the approved status into the planner's latest P6 export (same project, same internal IDs) – lossless:
  // bytes are read as Latin-1 (1 byte = 1 character) so nothing else in the file changes. Import in P6 with "Update existing project", then schedule (F9) at the data date.
  function applyUpdates(bytes, updates, dataDate) {
    let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    const nl = text.includes('\r\n') ? '\r\n' : '\n', lines = text.split(nl);
    const U = {}; updates.forEach(u => U[u.activity_id] = u);
    const ST = { 'Complete': 'TK_Complete', 'In Progress': 'TK_Active', 'Not Started': 'TK_NotStart' };
    // pass 1: calendars and which task_id each update belongs to
    const cal = {}, byTask = {}; let table = null, F = [];
    for (const l of lines) { const f = l.split('\t');
      if (f[0] === '%T') table = f[1]; else if (f[0] === '%F') F = f.slice(1);
      else if (f[0] === '%R' && (table === 'CALENDAR' || table === 'TASK')) { const r = {}; F.forEach((k, i) => r[k] = f[i + 1]);
        if (table === 'CALENDAR') { const c = parseCalendar(r); cal[r.clndr_id] = { wd: new Set(c.workdays), hol: new Set(c.holidays), h: +r.day_hr_cnt || 8 }; }
        else if (U[r.task_code]) byTask[r.task_id] = { u: U[r.task_code], clndr: r.clndr_id }; } }
    // remaining work from the day after the data date (P6 day 08:00–16:00)
    const D = s => new Date(s + 'T00:00:00Z'), S = d => d.toISOString().slice(0, 10), next = s => S(new Date(D(s).getTime() + 864e5));
    const isWork = (c, s) => { const d = D(s).getUTCDay(); return c.wd.has(d === 0 ? 7 : d) && !c.hol.has(s); };
    const hhmm = h => { const m = Math.round(h * 60); return String(8 + Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    const window_ = (clndr, remH) => { const c = cal[clndr] || { wd: new Set([1, 2, 3, 4, 6, 7]), hol: new Set(), h: 8 };
      let s = next(dataDate); while (!isWork(c, s)) s = next(s);
      let e = s, h = Math.max(remH, 0); while (h > c.h + 1e-9) { e = next(e); while (!isWork(c, e)) e = next(e); h -= c.h; }
      return [s + ' 08:00', e + ' ' + hhmm(h || c.h)]; };
    const num = v => +v || 0, fx = v => String(Math.round(v * 1e6) / 1e6);
    // pass 2: write
    let done = 0; const seen = new Set(); table = null;
    for (let n = 0; n < lines.length; n++) {
      const f = lines[n].split('\t');
      if (f[0] === '%T') { table = f[1]; continue; }
      if (f[0] === '%F') { F = f.slice(1); continue; }
      if (f[0] !== '%R') continue;
      const ix = k => F.indexOf(k) + 1, get = k => f[ix(k)] ?? '', set = (k, v) => { const i = ix(k); if (i > 0) f[i] = v; };
      const keep = (old, d, tm) => (old && old.slice(0, 10) === d ? old : d + ' ' + tm);
      if (table === 'PROJECT' && dataDate) { set('last_recalc_date', dataDate + ' 16:00'); lines[n] = f.join('\t'); continue; }
      if (table === 'TASK' && U[get('task_code')]) {
        const u = U[get('task_code')], h = (cal[get('clndr_id')] || {}).h || 8, remH = u.status === 'Complete' ? 0 : Math.round((+u.rem || 0) * h * 100) / 100;
        set('status_code', ST[u.status]);
        set('act_start_date', u.start ? keep(get('act_start_date'), u.start, '08:00') : '');
        set('act_end_date', u.status === 'Complete' && u.finish ? keep(get('act_end_date'), u.finish, '16:00') : '');
        set('remain_drtn_hr_cnt', String(remH));
        if (u.status === 'In Progress' && dataDate) { const [rs, re] = window_(get('clndr_id'), remH); set('restart_date', rs); set('reend_date', re); }
        if (u.status === 'Complete') { set('phys_complete_pct', '100'); set('restart_date', ''); set('reend_date', ''); }
        lines[n] = f.join('\t'); done++; seen.add(u.activity_id); continue;
      }
      // resource assignments: P6 takes the activity's remaining duration from them, so they must agree with the activity
      if (table === 'TASKRSRC' && byTask[get('task_id')]) {
        const { u, clndr } = byTask[get('task_id')], h = (cal[clndr] || {}).h || 8, remH = u.status === 'Complete' ? 0 : Math.round((+u.rem || 0) * h * 100) / 100;
        const tq = num(get('target_qty')), rate = num(get('remain_qty_per_hr')) || num(get('target_qty_per_hr')), cpq = num(get('cost_per_qty')), tc = num(get('target_cost'));
        const oldAct = num(get('act_reg_qty')), oldActC = num(get('act_reg_cost'));
        const rq = u.status === 'Complete' ? 0 : Math.min(tq || Infinity, rate * remH), aq = Math.max(0, tq - rq);
        const rc = u.status === 'Complete' ? 0 : (get('cost_qty_link_flag') === 'Y' ? rq * cpq : Math.min(tc, num(get('remain_cost')))), ac = Math.max(0, tc - rc);
        set('remain_qty', fx(rq)); set('act_reg_qty', fx(aq)); set('remain_cost', rc.toFixed(2)); set('act_reg_cost', ac.toFixed(2));
        set('act_this_per_qty', fx(Math.max(0, aq - oldAct))); set('act_this_per_cost', Math.max(0, ac - oldActC).toFixed(2));
        if (u.start) set('act_start_date', keep(get('act_start_date'), u.start, '08:00'));
        if (u.status === 'Complete') { set('act_end_date', u.finish ? keep(get('act_end_date'), u.finish, '16:00') : ''); set('restart_date', ''); set('reend_date', ''); }
        else if (u.status === 'In Progress' && dataDate) { const [rs, re] = window_(clndr, remH); set('act_end_date', ''); set('restart_date', rs); set('reend_date', re); }
        lines[n] = f.join('\t');
      }
    }
    const missing = updates.filter(u => !seen.has(u.activity_id)).map(u => u.activity_id);
    const out = lines.join(nl), b = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255;
    return { bytes: b, updated: done, missing };
  }

  window.XER = { parseXER, parseCalendar, programmeFromXER, applyUpdates };
})();
