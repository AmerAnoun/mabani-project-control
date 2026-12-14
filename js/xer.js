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
        rem_dur: Math.round(+(t.remain_drtn_hr_cnt || 0) / 8 * 100) / 100
      };
    });
    const links = (T.TASKPRED?.rows || []).filter(r => id2code[r.task_id] && id2code[r.pred_task_id])
      .map(r => ({ activity_id: id2code[r.task_id], pred_id: id2code[r.pred_task_id], link_type: r.pred_type }));
    const resources = (T.RSRC?.rows || []).filter(r => (r.rsrc_type === 'RT_Labor' || r.rsrc_type === 'RT_Equip') && !['LAB', 'EQP'].includes(r.rsrc_short_name))
      .map((r, i) => ({ code: r.rsrc_short_name, name: r.rsrc_name, kind: r.rsrc_type === 'RT_Labor' ? 'labour' : 'equipment', sort_order: i }));
    return { projectCode: project.proj_short_name, dataDate: d10(project.last_recalc_date), calendars: cals, activities: acts, links, resources, codeNames };
  }

  // Write the approved status into the planner's latest P6 export (same project, same internal IDs) – lossless:
  // bytes are read as Latin-1 (1 byte = 1 character) so nothing else in the file changes. Import in P6 with "Update existing project", then schedule (F9) at the data date.
  function applyUpdates(bytes, updates, dataDate) {
    let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    const nl = text.includes('\r\n') ? '\r\n' : '\n', lines = text.split(nl);
    const U = {}; updates.forEach(u => U[u.activity_id] = u);
    const ST = { 'Complete': 'TK_Complete', 'In Progress': 'TK_Active', 'Not Started': 'TK_NotStart' };
    let table = null, F = [], done = 0, hpd = {}; const seen = new Set();
    // hours per day by calendar
    for (const l of lines) { const f = l.split('\t'); if (f[0] === '%T') table = f[1]; else if (f[0] === '%F') F = f.slice(1); else if (f[0] === '%R' && table === 'CALENDAR') { const r = {}; F.forEach((k, i) => r[k] = f[i + 1]); hpd[r.clndr_id] = +r.day_hr_cnt || 8; } }
    table = null;
    for (let n = 0; n < lines.length; n++) {
      const f = lines[n].split('\t');
      if (f[0] === '%T') { table = f[1]; continue; }
      if (f[0] === '%F') { F = f.slice(1); continue; }
      if (f[0] !== '%R') continue;
      const ix = k => F.indexOf(k) + 1, set = (k, v) => { const i = ix(k); if (i > 0) f[i] = v; };
      if (table === 'PROJECT' && dataDate) { set('last_recalc_date', dataDate + ' 16:00'); lines[n] = f.join('\t'); }
      if (table !== 'TASK') continue;
      const u = U[f[ix('task_code')]]; if (!u) continue;
      const h = hpd[f[ix('clndr_id')]] || 8, keep = (old, d, t) => (old && old.slice(0, 10) === d ? old : d + ' ' + t);
      set('status_code', ST[u.status]);
      set('act_start_date', u.start ? keep(f[ix('act_start_date')], u.start, '08:00') : '');
      set('act_end_date', u.status === 'Complete' && u.finish ? keep(f[ix('act_end_date')], u.finish, '16:00') : '');
      set('remain_drtn_hr_cnt', String(u.status === 'Complete' ? 0 : Math.round((+u.rem || 0) * h * 100) / 100));
      if (u.status === 'Complete') set('phys_complete_pct', '100');
      lines[n] = f.join('\t'); done++; seen.add(u.activity_id);
    }
    const missing = updates.filter(u => !seen.has(u.activity_id)).map(u => u.activity_id);
    const out = lines.join(nl), b = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255;
    return { bytes: b, updated: done, missing };
  }

  window.XER = { parseXER, parseCalendar, programmeFromXER, applyUpdates };
})();
