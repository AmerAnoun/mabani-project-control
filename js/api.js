/* Data layer: Supabase (live) or Demo (local, for review only). Same methods in both. */
(function () {
  const CFG = window.PC_CONFIG;
  const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

  const PERMS = ['site_progress', 'view_progress', 'daily', 'photos', 'delivery_notes', 'submittal_upload', 'po_dates', 'payments',
    'view_reports', 'view_status', 'view_commercial', 'review', 'manage_users'];
  const PRESETS = {
    'Administrator': PERMS.slice(),
    'Project Manager': ['site_progress', 'view_progress', 'daily', 'photos', 'delivery_notes', 'view_reports'],
    'Document Control': ['submittal_upload'],
    'Procurement': ['po_dates'],
    'Finance': ['payments'],
    'Management': ['view_progress', 'view_reports', 'view_commercial'],
  };

  // ---------------------------------------------------------------- LIVE
  function LiveApi() {
    const sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    const chk = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    async function fn(body) {
      const { data, error } = await sb.functions.invoke('admin-users', { body });
      if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) {} throw new Error(m); }
      if (data?.error) throw new Error(data.error); return data;
    }
    return {
      mode: 'live', sb,
      async session() { return (await sb.auth.getSession()).data.session; },
      async signIn(email, password) { chk(await sb.auth.signInWithPassword({ email, password })); },
      async resetPassword(email) { chk(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
      async setPassword(password) {
        chk(await sb.auth.updateUser({ password }));
        const s = await this.session(); await sb.from('profiles').update({ must_change_password: false }).eq('id', s.user.id);
      },
      async signOut() { await sb.auth.signOut(); },
      async me() {
        const s = await this.session(); if (!s) return null;
        const prof = chk(await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle()) || { id: s.user.id, email: s.user.email };
        const access = chk(await sb.from('project_access').select('project_id, preset, perms').eq('user_id', s.user.id));
        sb.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', s.user.id).then(() => {});
        return { ...prof, last_sign_in_at: s.user.last_sign_in_at, access };
      },
      async updateMe(fields) { const s = await this.session(); chk(await sb.from('profiles').update(fields).eq('id', s.user.id)); },
      async projects() { return chk(await sb.from('projects').select('*').order('code')); },
      async calendars(pid) { return chk(await sb.from('calendars').select('*').eq('project_id', pid)); },
      async resources(pid) { return chk(await sb.from('resources').select('*').eq('project_id', pid).order('sort_order')); },
      async activities(pid, kinds) {
        let out = [], from = 0;
        for (;;) {
          let q = sb.from('activities').select('*').eq('project_id', pid).order('activity_id').range(from, from + 999);
          if (kinds) q = q.in('kind', kinds);
          const rows = chk(await q); out = out.concat(rows); if (rows.length < 1000) break; from += 1000;
        }
        return out;
      },
      async progressEntries(pid) { return chk(await sb.from('progress_entries').select('*').eq('project_id', pid).order('entered_at')); },
      async saveProgress(e) { return chk(await sb.from('progress_entries').insert(e).select().single()); },
      async daily(pid, day) {
        const m = chk(await sb.from('daily_manpower').select('*').eq('project_id', pid).eq('day', day));
        const q = chk(await sb.from('daily_equipment').select('*').eq('project_id', pid).eq('day', day));
        return { manpower: m, equipment: q };
      },
      async lastDailyBefore(pid, day) {
        const r = chk(await sb.from('daily_manpower').select('day').eq('project_id', pid).lt('day', day).order('day', { ascending: false }).limit(1));
        return r[0] ? this.daily(pid, r[0].day).then(d => ({ day: r[0].day, ...d })) : null;
      },
      async dailyDays(pid) { return chk(await sb.from('daily_manpower').select('day').eq('project_id', pid).gte('day', todayISO())).map(r => r.day); },
      async saveDaily(pid, day, manpower, equipment) {
        if (manpower.length) chk(await sb.from('daily_manpower').upsert(manpower.map(r => ({ project_id: pid, day, ...r })), { onConflict: 'project_id,day,resource_code' }));
        if (equipment.length) chk(await sb.from('daily_equipment').upsert(equipment.map(r => ({ project_id: pid, day, ...r })), { onConflict: 'project_id,day,resource_code' }));
      },
      async photos(pid) {
        const rows = chk(await sb.from('photos').select('*').eq('project_id', pid).eq('archived', false).order('entered_at', { ascending: false }).limit(60));
        if (!rows.length) return rows;
        const urls = chk(await sb.storage.from('site-photos').createSignedUrls(rows.map(r => r.file_path), 3600));
        return rows.map((r, i) => ({ ...r, url: urls[i]?.signedUrl }));
      },
      async uploadPhoto(pid, blob, meta) {
        const path = `${pid}/${meta.taken_on}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        chk(await sb.storage.from('site-photos').upload(path, blob, { contentType: 'image/jpeg' }));
        return chk(await sb.from('photos').insert({ project_id: pid, file_path: path, ...meta }).select().single());
      },
      // ---- administrator
      async reports(pid) {
        return chk(await sb.from('report_snapshots').select('id, data_date, report_type, report_no, data, updated_at').eq('project_id', pid).order('data_date', { ascending: false }));
      },
      async commercial(snapshotId) { return chk(await sb.from('report_commercial').select('data').eq('snapshot_id', snapshotId).maybeSingle())?.data || null; },
      async saveReports(pid, snaps) {
        let n = 0;
        for (const x of snaps) {
          const row = chk(await sb.from('report_snapshots').upsert({ project_id: pid, data_date: x.data_date, report_type: x.report_type, report_no: x.report_no, data: x.data, updated_at: new Date().toISOString() },
            { onConflict: 'project_id,data_date,report_type' }).select('id').single());
          chk(await sb.from('report_commercial').upsert({ snapshot_id: row.id, project_id: pid, data: x.commercial }, { onConflict: 'snapshot_id' }));
          n++;
        }
        return n;
      },
      async users() {
        const profiles = chk(await sb.from('profiles').select('*').order('full_name'));
        const access = chk(await sb.from('project_access').select('*'));
        return profiles.map(p => ({ ...p, access: access.filter(a => a.user_id === p.id) }));
      },
      async createUser(profile, email, access) { return fn({ action: 'create', mode: CFG.emailEnabled ? 'invite' : 'temp', email, profile, access, redirectTo: location.origin + location.pathname }); },
      async updateUser(id, profile, access) { return fn({ action: 'update', id, profile, access }); },
      async resetUserPassword(id) { return fn({ action: 'reset_password', id }); },
      async importProgramme(pid, prog, onStep) {
        onStep?.('Calendars');
        const cals = chk(await sb.from('calendars').upsert(prog.calendars.map(c => ({ project_id: pid, ...c })), { onConflict: 'project_id,p6_id' }).select('id,p6_id'));
        const calId = Object.fromEntries(cals.map(c => [c.p6_id, c.id]));
        onStep?.('Resources');
        if (prog.resources.length) chk(await sb.from('resources').upsert(prog.resources.map(r => ({ project_id: pid, ...r })), { onConflict: 'project_id,code' }));
        chk(await sb.from('projects').update({ code_names: prog.codeNames, data_date: prog.dataDate }).eq('id', pid));
        const rows = prog.activities.map(a => { const { calendar_p6, ...r } = a; return { project_id: pid, calendar_id: calId[calendar_p6] || null, ...r }; });
        for (let i = 0; i < rows.length; i += 400) {
          onStep?.(`Activities ${Math.min(i + 400, rows.length)} / ${rows.length}`);
          chk(await sb.from('activities').upsert(rows.slice(i, i + 400), { onConflict: 'project_id,activity_id' }));
        }
        for (let i = 0; i < prog.links.length; i += 800) {
          onStep?.(`Logic links ${Math.min(i + 800, prog.links.length)} / ${prog.links.length}`);
          chk(await sb.from('activity_links').upsert(prog.links.slice(i, i + 800).map(l => ({ project_id: pid, ...l })), { onConflict: 'project_id,activity_id,pred_id' }));
        }
      }
    };
  }

  window.PERMS = PERMS; window.PRESETS = PRESETS;
  window.API = LiveApi();   // release build: demo mode removed
  window.todayISO = todayISO;
})();
