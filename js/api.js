/* Data layer: Supabase (live) or Demo (local, for review only). Same methods in both. */
(function () {
  const CFG = window.PC_CONFIG;
  const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

  const PERMS = ['site_progress', 'view_progress', 'daily', 'photos', 'delivery_notes', 'submittal_upload', 'po_dates', 'payments', 'authority',
    'view_reports', 'view_status', 'view_commercial', 'review', 'manage_users', 'boq_edit', 'plan_cards'];
  const PRESETS = {
    'Administrator': PERMS.slice(),
    // go-live 14-Dec-2026: everyone sees everything (incl. commercial) and edits only their own part
    'Project Manager': ['view_progress', 'view_reports', 'view_status', 'view_commercial', 'site_progress', 'daily', 'photos', 'delivery_notes'],
    'Document Control': ['view_progress', 'view_reports', 'view_status', 'view_commercial', 'submittal_upload'],
    'Procurement': ['view_progress', 'view_reports', 'view_status', 'view_commercial', 'po_dates'],
    'Finance': ['view_progress', 'view_reports', 'view_status', 'view_commercial', 'payments'],
    'Management': ['view_progress', 'view_reports', 'view_commercial', 'view_status'],
    'Authority Coordinator': ['view_progress', 'view_reports', 'view_status', 'view_commercial', 'authority'],
  };

  // ---------------------------------------------------------------- LIVE
  const thumbOf = p => String(p).replace(/\.jpg$/i, '-t.jpg');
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
      async signOut() { await sb.auth.signOut(); this._dirs = {}; try { ['pc_thumbs', 'pc-snap', 'pc-warm'].forEach(k => localStorage.removeItem(k)); if (window.caches) await caches.delete('pc-files'); } catch (e) { /* nothing kept */ } },
      async me() {
        const s = await this.session(); if (!s) return null;
        const [r1, r2] = await Promise.all([sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle(), sb.from('project_access').select('project_id, preset, perms').eq('user_id', s.user.id)]);
        const prof = chk(r1) || { id: s.user.id, email: s.user.email }, access = chk(r2);
        sb.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', s.user.id).then(() => {});
        return { ...prof, last_sign_in_at: s.user.last_sign_in_at, access };
      },
      async updateMe(fields) { const s = await this.session(); chk(await sb.from('profiles').update(fields).eq('id', s.user.id)); },
      async projects() { return chk(await sb.from('projects').select('*').order('code')); },
      // 2.44.0: new project / project details (administrator only: database rule projects_admin). info is read again first, so nothing entered elsewhere is lost.
      async saveProject(id, f, info, terms, copyFrom) {
        let p;
        if (id) { const cur = chk(await sb.from('projects').select('info').eq('id', id).single()); p = chk(await sb.from('projects').update({ ...f, info: { ...(cur.info || {}), ...info } }).eq('id', id).select().single()); }
        else p = chk(await sb.from('projects').insert({ ...f, info }).select().single());
        if (terms) chk(await sb.from('project_terms').upsert({ project_id: p.id, ...terms, updated_at: new Date().toISOString() }, { onConflict: 'project_id' }));
        if (!id && copyFrom) { const r = chk(await sb.from('resources').select('code,name,kind,sort_order').eq('project_id', copyFrom)); if (r.length) chk(await sb.from('resources').upsert(r.map(x => ({ ...x, project_id: p.id })), { onConflict: 'project_id,code' })); }
        return p;
      },
      // 2.51.0: correspondence register, entries accepted as correct
      // 2.52.0: early warning, rates, delay events
      async ahead(pid) { return chk(await sb.from('programme_ahead').select('*').eq('project_id', pid).maybeSingle()); },
      async saveAhead(pid, source, data) { return chk(await sb.from('programme_ahead').upsert({ project_id: pid, source, data, at: new Date().toISOString() }).select().single()); },
      async latestP6Name(pid) { const r = chk(await sb.from('reports').select('file_path').eq('project_id', pid).eq('kind', 'P6 export').order('issued_at', { ascending: false }).limit(1))[0]; return r ? r.file_path.split('/').pop() : null; },
      async activitiesBy(pid, ids) { return chk(await sb.from('activities').select('activity_id, name, bl_start, bl_finish, act_start, act_finish, status').eq('project_id', pid).in('activity_id', ids)); },
      async workRates(pid) { return chk(await sb.from('daily_work').select('day, description, qty, unit, workers').eq('project_id', pid).not('workers', 'is', null)); },
      async delays(pid) { return chk(await sb.from('delay_events').select('*').eq('project_id', pid).order('id')); },
      async saveDelay(pid, id, f) { return chk(id ? await sb.from('delay_events').update(f).eq('id', id).select().single() : await sb.from('delay_events').insert({ project_id: pid, ...f }).select().single()); },
      async delDelay(id) { await this.delRow('delay_events', id); },
      // 2.53.0: signing link for the consultant
      async clinks(pid) { return chk(await sb.from('consultant_links').select('id, name, title, status, stop_reason, locked_until, last_open, created_at, pin_at, reset_at, daily').eq('project_id', pid).order('created_at', { ascending: false }).limit(20)); },
      async clinkStatus(pid) { return chk(await sb.rpc('consultant_status', { p: pid })); },
      async clinkNew(pid, f) { return chk(await sb.rpc('consultant_link_create', { p: pid, who: f.name, job: f.title, mail: f.email, renew: !!f.renew, l: f.link || null })); },
      async clinkShow(pid, id) { return chk(await sb.rpc('consultant_link_show', { p: pid, l: id || null })); },
      async clinkReset(l) { return chk(await sb.rpc('consultant_link_reset', { l })); },
      async clinkStop(id) { return chk(await sb.rpc('consultant_link_stop', { l: id })); },
      async clinkRemind(pid, note) { return chk(await sb.rpc('consultant_remind', { p: pid, note })); },
      async cbacks(pid) { return chk(await sb.from('consultant_actions').select('daily_id, name, comment, at').eq('project_id', pid).eq('kind', 'return').order('at', { ascending: false }).limit(200)); },
      // 2.54.0: submittals through the app
      async packs(pid) { return chk(await sb.from('submittal_packs').select('id, project_id, kind, log_name, rows, ref, rev, description, fields, form_path, files, ext_link, submitted_on, submitted_by, created_at, status, code, comments, reviewer, reviewer_title, returned_on, returned_at, via, signed_path, xl_sub, xl_ret, sends, need_by, hidden, dl_key, dl_until, dl').eq('project_id', pid).order('id', { ascending: false }).limit(1000)); },
      async packAdd(r) { const x = chk(await sb.from('submittal_packs').insert(r).select('id').single()); return { ...r, id: x.id, status: 'sent', sends: [], dl: {} }; },
      async packUpdate(id, r) { chk(await sb.from('submittal_packs').update(r).eq('id', id)); },
      async packPaper(id, code, note, d, path, who) { chk(await sb.rpc('pack_paper', { i: id, cd: code, note, d, path, who })); },
      async packWithdraw(id) { chk(await sb.rpc('pack_withdraw', { i: id })); },
      async packLink(id, act) { return chk(await sb.rpc('pack_link', { i: id, act })); },
      async subPeople(pid) { return chk(await sb.from('submittal_people').select('id, kind, name, title, email').eq('project_id', pid).order('id')); },
      async subPersonAdd(pid, r) { return chk(await sb.from('submittal_people').upsert({ project_id: pid, ...r }, { onConflict: 'project_id,kind,name' }).select('id, kind, name, title, email').single()); },
      async subPersonDel(id) { chk(await sb.from('submittal_people').delete().eq('id', id)); },
      // large files go up in parts of 6 MB; a part that fails is sent again
      async subUpload(path, blob, tell = () => {}, bucket = 'submittals') {
        if (blob.size <= 6e6) { chk(await sb.storage.from(bucket).upload(path, blob, { contentType: 'application/pdf' })); return tell(blob.size); }
        const base = CFG.url + '/storage/v1/upload/resumable', hd = async () => ({ authorization: 'Bearer ' + (await sb.auth.getSession()).data.session.access_token, apikey: CFG.key, 'tus-resumable': '1.0.0' }), b6 = s => btoa(unescape(encodeURIComponent(s))), PART = 6 * 1024 * 1024;
        const c = await fetch(base, { method: 'POST', headers: { ...await hd(), 'upload-length': String(blob.size), 'upload-metadata': `bucketName ${b6(bucket)},objectName ${b6(path)},contentType ${b6('application/pdf')}` } }); if (!c.ok) throw new Error(c.status === 413 ? 'The file is larger than the storage allows.' : (await c.text()).slice(0, 200) || 'Upload error ' + c.status);
        const loc = new URL(c.headers.get('location'), base).href; let at = 0, bad = 0;
        while (at < blob.size) { try { const r = await fetch(loc, { method: 'PATCH', headers: { ...await hd(), 'upload-offset': String(at), 'content-type': 'application/offset+octet-stream' }, body: blob.slice(at, at + PART) }); if (!r.ok) throw new Error('Upload error ' + r.status); at = +r.headers.get('upload-offset') || at + PART; bad = 0; tell(Math.min(at, blob.size)); }
          catch (e) { if (++bad > 5) throw new Error('The connection was lost during the upload. Please try again.'); await new Promise(r => setTimeout(r, 1500 * bad)); try { const h = await fetch(loc, { method: 'HEAD', headers: await hd() }); if (h.ok) at = +h.headers.get('upload-offset') || 0; } catch (x) {} } }
      },
      async letters(pid) { return chk(await sb.from('letters').select('*').eq('project_id', pid).order('letter_date', { ascending: false }).order('id', { ascending: false })); },
      async saveLetter(pid, id, f, blob, old) {
        let path = null; if (blob) { path = `${pid}/letters/${f.letter_date}-${Date.now()}.pdf`; chk(await sb.storage.from('reports').upload(path, blob, { contentType: 'application/pdf' })); f = { ...f, file_path: path }; }
        const r = id ? await sb.from('letters').update(f).eq('id', id).select().single() : await sb.from('letters').insert({ project_id: pid, ...f }).select().single();
        if (r.error && path) await this.rmFiles('reports', [path]); const row = chk(r); if (path && old?.file_path) await this.rmFiles('reports', [old.file_path]); return row; },
      async delLetter(x) { await this.delRow('letters', x.id); await this.rmFiles('reports', [x.file_path]); },
      async accepted(pid) { return chk(await sb.from('checks_accepted').select('*').eq('project_id', pid).order('at', { ascending: false })); },
      async acceptCheck(pid, key, msg, note) { return chk(await sb.from('checks_accepted').insert({ project_id: pid, key, msg, note }).select().single()); },
      async names() { return Object.fromEntries(chk(await sb.from('profiles').select('id, full_name')).map(x => [x.id, x.full_name])); },
      async pours(pid) { return chk(await sb.from('concrete_pours').select('*').eq('project_id', pid).order('cast_date', { ascending: false }).order('id', { ascending: false })); },
      async savePour(pid, id, f) { return chk(id ? await sb.from('concrete_pours').update(f).eq('id', id).select().single() : await sb.from('concrete_pours').insert({ project_id: pid, ...f }).select().single()); },
      async delPour(id) { chk(await sb.from('concrete_pours').delete().eq('id', id)); },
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
      // 3D progress model (private storage: reports/<project>/model/)
      // 2.44.1: large files are kept on the device and downloaded again only when they were replaced (checked by the version in the storage list),
      // because every opening of the 3D view used to download the whole package again (Supabase egress limit, mail of 25-Dec-2026)
      _dirs: {},
      async dirVer(dir) { const c = this._dirs[dir]; if (c && Date.now() - c.t < 30000) return c.v; const l = chk(await sb.storage.from('reports').list(dir, { limit: 1000 })), v = {}; l.forEach(x => { if (x.id) v[x.name] = (x.metadata && x.metadata.eTag || '').replace(/\W/g, '') + '-' + (x.updated_at || x.id); }); this._dirs[dir] = { t: Date.now(), v }; return v; },
      async keep(dir, name) {      // -> Blob or null when the file does not exist
        const v = (await this.dirVer(dir))[name]; if (!v) return null;
        const base = `${location.origin}/_pcf/${dir}/${name}`, key = base + '?v=' + encodeURIComponent(v), C = window.caches ? await caches.open('pc-files').catch(() => null) : null;
        if (C) { const h = await C.match(key).catch(() => null); if (h) return h.blob(); }
        const u = await sb.storage.from('reports').createSignedUrl(`${dir}/${name}`, 300); if (u.error || !u.data) return null;
        const r = await fetch(u.data.signedUrl, { cache: 'no-store' }); if (!r.ok) return null; const b = await r.blob();
        if (C) try { for (const k of await C.keys(base, { ignoreSearch: true })) await C.delete(k); await C.put(key, new Response(b, { headers: { 'content-type': b.type || 'application/octet-stream' } })); } catch (e) { /* no space: works without the copy */ }
        return b;
      },
      async keepUrls(dir, names) { const o = {}; await Promise.all(names.map(async n => { const b = await this.keep(dir, n).catch(() => null); if (b) o[n] = URL.createObjectURL(b); })); return o; },
      async model3d(pid) { const b = await this.keep(`${pid}/model`, 'model.json'); return b ? JSON.parse(await b.text()) : null; },
      // storage rules allow add and delete but not overwrite: remove the old file, then add the new one (2.18.1)
      // 2.28.0: baked lighting package for the realistic 3D view – private storage reports/<project>/model/baked/ (baked.json, baked.bin, one picture per surface)
      async modelBaked(pid) {
        const dir = `${pid}/model/baked`, m0 = await this.keep(dir, 'baked.json'); if (!m0) return null; const man = JSON.parse(await m0.text());
        const [bin, urls] = await Promise.all([this.keep(dir, 'baked.bin'), this.keepUrls(dir, [...new Set([...man.meshes.map(m => m.img), ...man.meshes.map(m => m.ao)].filter(Boolean))])]);
        return bin ? { man, bin: await bin.arrayBuffer(), urls } : null;
      },
      // 2.30.3: scenery pack for the realistic 3D view – private storage reports/<project>/model/scenery/ (scenery.json, scenery.bin, tree and grass pictures)
      async modelScenery(pid) {
        const dir = `${pid}/model/scenery`, m0 = await this.keep(dir, 'scenery.json'); if (!m0) return null; const man = JSON.parse(await m0.text());
        const [b, urls] = await Promise.all([man.bin ? this.keep(dir, man.bin) : null, this.keepUrls(dir, [...new Set([man.atlas, man.grass, man.env, ...Object.values(man.tex || {})].filter(Boolean))])]);
        return { man, bin: b ? await b.arrayBuffer() : null, urls };
      },
      // 2.31.0: design pictures (high-quality stills of the model) – private storage reports/<project>/model/stills/ (stills.json: [{ f, th, t }])
      async modelStills(pid) {
        const dir = `${pid}/model/stills`, m0 = await this.keep(dir, 'stills.json'); if (!m0) return []; const L = JSON.parse(await m0.text());
        const names = L.map(x => x.f), th = await this.keepUrls(dir, L.map(x => x.th).filter(Boolean)), s = await sb.storage.from('reports').createSignedUrls(names.map(n => dir + '/' + n), 7200); if (s.error || !s.data) return [];
        const url = {}; s.data.forEach((x, i) => { if (x.signedUrl) url[names[i]] = x.signedUrl; }); return L.map(x => ({ t: x.t, url: url[x.f], th: th[x.th] || url[x.f] })).filter(x => x.url);
      },
      async model3dPut(pid, file, kind) { this._dirs = {}; const path = `${pid}/model/${kind === 'ifc' ? 'model.ifc' : kind === 'sheet' ? 'sheet.jpg' : 'model.json'}`; await sb.storage.from('reports').remove([path]); chk(await sb.storage.from('reports').upload(path, file, { cacheControl: '0', contentType: kind === 'ifc' ? 'application/octet-stream' : kind === 'sheet' ? 'image/jpeg' : 'application/json' })); return path; },
      // the printed drawing used as the AR marker (project data: private storage only)
      async model3dSheet(pid) { const u = await sb.storage.from('reports').createSignedUrl(`${pid}/model/sheet.jpg`, 120); if (u.error || !u.data) return null; const r = await fetch(u.data.signedUrl, { cache: 'no-store' }); if (!r.ok) return null; return new Uint8Array(await r.arrayBuffer()); },
      // project picture (perspective render) – private storage reports/<project>/model/perspective.jpg (2.21.0)
      // 2.40.0: forecast dates of the latest P6 update (private storage), written with every P6 import
      async p6Forecast(pid) { const b = await this.keep(`${pid}/model`, 'forecast.json'); return b ? JSON.parse(await b.text()) : null; },
      async p6ForecastPut(pid, o) { this._dirs = {}; const path = `${pid}/model/forecast.json`; await sb.storage.from('reports').remove([path]); chk(await sb.storage.from('reports').upload(path, new Blob([JSON.stringify(o)], { type: 'application/json' }), { cacheControl: '0', contentType: 'application/json' })); },
      // 2.39.0: BOQ line -> programme activities and model objects (made with the model; private storage)
      async boqMap(pid) { const b = await this.keep(`${pid}/model`, 'boqmap.json'); return b ? JSON.parse(await b.text()) : null; },
      // 2.32.0: ready-made high-quality AR files of the model, kept in private storage reports/<project>/model/ar/ (a link valid for 15 minutes)
      async modelAr(pid, ext) { const u = await sb.storage.from('reports').createSignedUrl(`${pid}/model/ar/model.${ext}`, 900); return u.error || !u.data ? null : u.data.signedUrl; },
      async projPic(pid) { const u = await sb.storage.from('reports').createSignedUrl(`${pid}/model/perspective.jpg`, 3600); return u.error || !u.data ? null : u.data.signedUrl; },
      async projPicPut(pid, file) { const path = `${pid}/model/perspective.jpg`; await sb.storage.from('reports').remove([path]); chk(await sb.storage.from('reports').upload(path, file, { cacheControl: '0', contentType: file.type || 'image/jpeg' })); return path; },
      async model3dIfc(pid) { const u = await sb.storage.from('reports').createSignedUrl(`${pid}/model/model.ifc`, 120); if (u.error || !u.data) throw new Error(u.error ? u.error.message : 'not found'); const r = await fetch(u.data.signedUrl, { cache: 'no-store' }); if (!r.ok) throw new Error('not found'); return r.blob(); },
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
      async dailyRange(pid, from, to) { return chk(await sb.from('daily_manpower').select('day, resource_code, mabani, subcontractor').eq('project_id', pid).gte('day', from).lte('day', to)); },
      async dailyEquipRange(pid, from, to) { return chk(await sb.from('daily_equipment').select('day, resource_code, qty').eq('project_id', pid).gte('day', from).lte('day', to)); },
      // registers (Authority Matrix, PC/PS, equipment plan, risks): { kind: { data, source, updated_at } }
      async registers(pid) { const out = {}; chk(await sb.from('project_registers').select('kind, data, source, updated_at').eq('project_id', pid)).forEach(r => out[r.kind] = r); return out; },
      async uploadAuthority(pid, file) { const path = `${pid}/authority/${Date.now()}-${file.name.replace(/[^\w. -]+/g, '_')}`; chk(await sb.storage.from('logs').upload(path, file, { contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); return path; },
      async saveRegister(pid, kind, data, source) { const row = { project_id: pid, kind, data }; if (source !== undefined) row.source = source; chk(await sb.from('project_registers').upsert(row)); },
      // issued PowerPoint reports: kind 'hm' | 'det' | 'mon' → report_snapshots.pptx_<kind>_path
      async saveDeck(pid, snapIds, kind, blob, name) {
        const path = `${pid}/decks/${Date.now()}/${name.replace(/[^\w. ()-]+/g, '_')}`;
        chk(await sb.storage.from('reports').upload(path, blob, { contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }));
        chk(await sb.from('report_snapshots').update({ ['pptx_' + kind + '_path']: path }).in('id', snapIds)); return path;
      },
      async dailyDays(pid) { return chk(await sb.from('daily_manpower').select('day').eq('project_id', pid).gte('day', new Date(Date.parse(todayISO()) - 864e5).toISOString().slice(0, 10))).map(r => r.day); },
      async saveDaily(pid, day, manpower, equipment) {
        if (manpower.length) chk(await sb.from('daily_manpower').upsert(manpower.map(r => ({ project_id: pid, day, ...r })), { onConflict: 'project_id,day,resource_code' }));
        if (equipment.length) chk(await sb.from('daily_equipment').upsert(equipment.map(r => ({ project_id: pid, day, ...r })), { onConflict: 'project_id,day,resource_code' }));
      },
      // each photo: <name>.jpg (2560 px, for archive / enlarge) + <name>-t.jpg (small preview for lists); older photos have no preview
      async signPhotos(rows) {
        for (let i = 0; i < rows.length; i += 50) {
          const part = rows.slice(i, i + 50);
          const full = chk(await sb.storage.from('site-photos').createSignedUrls(part.map(r => r.file_path), 3600));
          // 2.44.1: the same preview link is used for a day, so the browser shows its own copy instead of downloading it again
          const now = Date.now(); let K = {}; try { K = JSON.parse(localStorage.getItem('pc_thumbs') || '{}'); } catch (e) { K = {}; }
          Object.keys(K).forEach(k => { if (K[k].x < now + 36e5) delete K[k]; });
          const miss = part.filter(r => !K[r.file_path]);
          if (miss.length) { const th = (await sb.storage.from('site-photos').createSignedUrls(miss.map(r => thumbOf(r.file_path)), 86400)).data || []; miss.forEach((r, k) => { if (th[k] && !th[k].error && th[k].signedUrl) K[r.file_path] = { u: th[k].signedUrl, x: now + 864e5 }; }); try { localStorage.setItem('pc_thumbs', JSON.stringify(K)); } catch (e) { /* full */ } }
          part.forEach((r, k) => { r.full_url = full[k]?.signedUrl; r.url = K[r.file_path]?.u || r.full_url; });
        }
        return rows;
      },
      // 2.16.8: newest by date taken (back-dated uploads no longer push recent photos out); 300 at a time, "Show older photos" loads the rest
      async photos(pid, all) {
        let q = sb.from('photos').select('*').eq('project_id', pid).eq('archived', false).order('taken_on', { ascending: false }).order('entered_at', { ascending: false });
        const rows = chk(await (all ? q : q.limit(300)));
        return this.signPhotos(rows);
      },
      async photosAll(pid) {
        const rows = chk(await sb.from('photos').select('*').eq('project_id', pid).eq('archived', false).order('taken_on', { ascending: false }).order('entered_at', { ascending: false }));
        return this.signPhotos(rows);
      },
      async photoBlob(path) { const r = await sb.storage.from('site-photos').download(path); if (r.error) throw new Error(r.error.message); return r.data; },
      async archivePhotos(rows) {
        for (let i = 0; i < rows.length; i += 100) {
          const part = rows.slice(i, i + 100);
          const rm = await sb.storage.from('site-photos').remove(part.flatMap(r => [r.file_path, thumbOf(r.file_path)])); if (rm.error) throw new Error(rm.error.message);
          chk(await sb.from('photos').update({ archived: true }).in('id', part.map(r => r.id)));
        }
      },
      // 2.27.0: To / Cc lists for the report emails, kept with the project (key e.g. 'weekly_hm')
      async saveMailList(pid, key, v) {
        const p = chk(await sb.from('projects').select('info').eq('id', pid).single());
        chk(await sb.from('projects').update({ info: { ...(p.info || {}), mail_lists: { ...((p.info || {}).mail_lists || {}), [key]: v } } }).eq('id', pid));
      },
      async saveFrames(pid, frames) {
        const p = chk(await sb.from('projects').select('info').eq('id', pid).single());
        chk(await sb.from('projects').update({ info: { ...(p.info || {}), photo_frames: frames } }).eq('id', pid));
      },
      // ---- engineering (submittal log), LPOs, delivery notes
      async docLinks(pid) { return chk(await sb.from('doc_links').select('*').eq('project_id', pid)); },
      async subLatest(pid) { const r = chk(await sb.from('submittal_uploads').select('*').eq('project_id', pid).order('uploaded_at', { ascending: false }).limit(1)); return r[0] || null; },
      async subItems(pid) { let out = [], from = 0; for (;;) { const r = chk(await sb.from('submittal_items').select('*').eq('project_id', pid).order('id').range(from, from + 999)); out = out.concat(r); if (r.length < 1000) break; from += 1000; } return out; },
      async saveSubLog(pid, file, parsed, data) {
        const path = `${pid}/submittal-log/${parsed.as_at || 'undated'}-${Date.now()}.xlsx`;
        chk(await sb.storage.from('logs').upload(path, file, { contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        const up = chk(await sb.from('submittal_uploads').insert({ project_id: pid, file_path: path, log_date: parsed.as_at, data }).select().single());
        await this.putSubItems(pid, up.id, parsed);
        return up;
      },
      async putSubItems(pid, upId, parsed) {
        const up = { id: upId };
        // 2.10.0: submittals that are new or changed in this log get a "new" marker for the others
        try { const key = i => `${i.log_name}|${i.ref || i.description}`, sig = i => JSON.stringify([i.status, i.revisions]);
          const old = new Map((await this.subItems(pid)).map(i => [key(i), sig(i)])); const ch = parsed.items.filter(i => old.size && old.get(key(i)) !== sig(i)).map(key);
          if (ch.length) await sb.rpc('note_changes', { p: pid, k: 'sub', refs: ch.slice(0, 500) }); } catch (e) { console.warn('markers', e); }
        chk(await sb.from('submittal_items').delete().eq('project_id', pid));
        const rows = parsed.items.map(i => ({ project_id: pid, upload_id: up.id, log_name: i.log_name, sn: i.sn, ref: i.ref, description: i.description, sub_activity_id: i.sub_activity_id || null, app_activity_id: i.app_activity_id || null, revisions: i.revisions, status: i.status, extra: { ...i.extra, kind: i.kind, status_text: i.status_text, no_p6: !!i.no_p6 } }));
        for (let k = 0; k < rows.length; k += 400) chk(await sb.from('submittal_items').insert(rows.slice(k, k + 400)));
      },
      async procItems(pid) { return chk(await sb.from('procurement_items').select('*').eq('project_id', pid).order('sn')); },
      async poApprovals(pid, poIds) { let out = []; for (let k = 0; k < poIds.length; k += 100) out = out.concat(chk(await sb.from('activity_links').select('activity_id, pred_id').eq('project_id', pid).in('activity_id', poIds.slice(k, k + 100)).like('pred_id', '%-APP-%'))); return out; },
      async lpos(pid) { return chk(await sb.from('lpos').select('*').eq('project_id', pid).order('po_date', { ascending: false })); },
      async saveLpo(pid, blob, ext, meta, itemIds, tell = () => {}) {
        const { by, ...rec } = meta;
        const path = `${pid}/${String(rec.po_number).replace(/[^\w.-]+/g, '_')}-${Date.now()}.${ext}`;
        // 2.58.0: large files go up in parts; when a later step fails, the card and the file are taken back, so nothing is half saved
        await this.subUpload(path, blob, n => tell(Math.min(99, Math.round(n / (blob.size || 1) * 100))), 'lpos'); let l = null, was = [];
        try { l = chk(await sb.from('lpos').insert({ project_id: pid, file_path: path, item_ids: itemIds, ...rec }).select().single());
          if (['subcontract', 'supplier'].includes(rec.doc_type)) { was = chk(await sb.from('procurement_items').select('id, subcontract_id').in('id', itemIds)); chk(await sb.from('procurement_items').update({ subcontract_id: l.id }).in('id', itemIds)); const now = chk(await sb.from('procurement_items').select('id').in('id', itemIds).eq('subcontract_id', l.id)); if (now.length !== itemIds.length) throw new Error('Some items could not be moved.'); await this.leaveCards(pid, itemIds, l.id); }   // items move under the subcontract
          else await this.firstPo(pid, itemIds);
        } catch (e) { try { for (const w of was) await sb.from('procurement_items').update({ subcontract_id: w.subcontract_id }).eq('id', w.id); if (l) await this.delRow('lpos', l.id); await this.rmFiles('lpos', [path]); } catch (x) { console.warn('undo', x); } throw e; }
        return l;
      },
      // an item can have several LPOs (e.g. steel in batches): the item keeps the FIRST PO number and date for reporting
      async firstPo(pid, itemIds) {
        if (!itemIds.length) return;
        const ls = chk(await sb.from('lpos').select('id, po_number, po_date, entered_by, entered_at, item_ids').eq('project_id', pid).not('doc_type', 'in', '(subcontract,supplier)').overlaps('item_ids', itemIds));
        for (const id of itemIds) {
          const f = ls.filter(l => (l.item_ids || []).includes(id)).sort((a, b) => a.po_date < b.po_date ? -1 : a.po_date > b.po_date ? 1 : a.id - b.id)[0];
          if (f) chk(await sb.from('procurement_items').update({ lpo_id: f.id, po_number: f.po_number, po_date: f.po_date, po_source: 'lpo', po_entered_by: f.entered_by, po_entered_at: f.entered_at }).eq('id', id));
          else chk(await sb.from('procurement_items').update({ lpo_id: null, po_number: null, po_date: null, po_source: null, po_entered_by: null, po_entered_at: null }).eq('id', id).not('lpo_id', 'is', null));   // a subcontractor's reported date stays
        }
      },
      // ---- 2.7.1: the person who uploaded something (or the administrator) can delete it or replace the file
      async rmFiles(bucket, paths) { paths = paths.filter(Boolean); if (paths.length) await sb.storage.from(bucket).remove(paths); },   // best effort
      async delRow(table, id) { const r = await sb.from(table).delete().eq('id', id).select('id'); if (r.error) throw r.error; if (!r.data?.length) throw new Error('Only the person who uploaded it, or the administrator, can delete it.'); },
      async swapFile(table, row, bucket, blob, ext, type) {
        const path = row.file_path.replace(/[^/]+$/, `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`);
        chk(await sb.storage.from(bucket).upload(path, blob, { contentType: type }));
        const r = await sb.from(table).update({ file_path: path }).eq('id', row.id).select().single();
        if (r.error) { await this.rmFiles(bucket, [path]); throw r.error; }
        await this.rmFiles(bucket, [row.file_path]); return r.data;
      },
      async delLpo(l) { await this.delRow('lpos', l.id); await this.rmFiles('lpos', [l.file_path]); await this.firstPo(l.project_id, l.item_ids || []); },
      async replaceLpoFile(l, blob) { return this.swapFile('lpos', l, 'lpos', blob, 'pdf', blob.type || 'application/pdf'); },
      async subsDoneInP6(pid) { return chk(await sb.from('activities').select('activity_id').eq('project_id', pid).eq('status', 'Complete').like('activity_id', '%-SUB-%')).map(a => a.activity_id); },
      async reminders(pid) { return chk(await sb.from('consultant_reminders').select('*').eq('project_id', pid).order('sent_at', { ascending: false }).limit(500)); },
      async logReminder(pid, refs, sentTo) { return chk(await sb.from('consultant_reminders').insert({ project_id: pid, refs, sent_to: sentTo }).select().single()); },
      async subItemStatus(id, f) { return chk(await sb.from('procurement_items').update(f).eq('id', id).select().single()); },
      async updateLpo(id, f) { return chk(await sb.from('lpos').update(f).eq('id', id).select().single()); },
      // 2.14.0: planned supplier / subcontractor card – no agreement yet; its items are linked now
      // 2.50.2: an item is listed on one card only – moved items leave the list of their old card
      async leaveCards(pid, itemIds, keep) { if (!itemIds.length) return; const L = chk(await sb.from('lpos').select('id, item_ids').eq('project_id', pid).in('doc_type', ['subcontract', 'supplier']).overlaps('item_ids', itemIds));
        for (const l of L) if (l.id !== keep) chk(await sb.from('lpos').update({ item_ids: l.item_ids.filter(x => !itemIds.includes(x)) }).eq('id', l.id)); },
      async addPlannedCard(pid, rec, itemIds) {
        const l = chk(await sb.from('lpos').insert({ project_id: pid, planned: true, item_ids: itemIds, ...rec }).select().single());
        if (itemIds.length) { chk(await sb.from('procurement_items').update({ subcontract_id: l.id }).in('id', itemIds)); await this.leaveCards(pid, itemIds, l.id); }
        return l;
      },
      async activateCard(l, blob, ext, f) {
        const path = `${l.project_id}/${String(f.po_number).replace(/[^\w.-]+/g, '_')}-${Date.now()}.${ext}`;
        chk(await sb.storage.from('lpos').upload(path, blob, { contentType: blob.type || 'application/pdf' }));
        const r = await sb.from('lpos').update({ ...f, file_path: path, planned: false, entered_at: new Date().toISOString() }).eq('id', l.id).select().single();
        if (r.error) { await this.rmFiles('lpos', [path]); throw r.error; } return r.data;
      },
      async delPlanned(l) { chk(await sb.from('procurement_items').update({ subcontract_id: null }).eq('subcontract_id', l.id)); await this.delRow('lpos', l.id); },
      async moveItemSubcontract(r, from, to) {
        if (from) chk(await sb.from('lpos').update({ item_ids: (from.item_ids || []).filter(x => x !== r.id) }).eq('id', from.id));
        if (to) chk(await sb.from('lpos').update({ item_ids: [...new Set([...(to.item_ids || []), r.id])] }).eq('id', to.id));
        chk(await sb.from('procurement_items').update({ subcontract_id: to ? to.id : null }).eq('id', r.id));
      },
      async organiseSubcontract(l, itemIds, lpoIds) {
        chk(await sb.from('lpos').update({ item_ids: itemIds }).eq('id', l.id));
        chk(await sb.from('procurement_items').update({ subcontract_id: null }).eq('subcontract_id', l.id));
        if (itemIds.length) { chk(await sb.from('procurement_items').update({ subcontract_id: l.id }).in('id', itemIds)); await this.leaveCards(l.project_id, itemIds, l.id); }
        chk(await sb.from('lpos').update({ parent_id: null }).eq('parent_id', l.id));
        if (lpoIds.length) chk(await sb.from('lpos').update({ parent_id: l.id }).in('id', lpoIds));
      },
      async addProcItem(pid, rec) { return chk(await sb.from('procurement_items').insert({ project_id: pid, ...rec, added_at: new Date().toISOString() }).select().single()); },
      async delProcItem(id) { await this.delRow('procurement_items', id); },
      async delDn(d) { await this.delRow('delivery_notes', d.id); await this.rmFiles('delivery-notes', [d.file_path]); },
      async replaceDnFile(d, blob) { return this.swapFile('delivery_notes', d, 'delivery-notes', blob, 'pdf', 'application/pdf'); },
      async delPhoto(p) { await this.delRow('photos', p.id); await this.rmFiles('site-photos', [p.file_path, thumbOf(p.file_path)]); },
      async replacePhoto(p, blob, thumb) {
        const r = await this.swapFile('photos', p, 'site-photos', blob, 'jpg', 'image/jpeg');
        await this.rmFiles('site-photos', [thumbOf(p.file_path)]);
        if (thumb) await sb.storage.from('site-photos').upload(thumbOf(r.file_path), thumb, { contentType: 'image/jpeg' });
        return r;
      },
      async subUploadsAll(pid) { return chk(await sb.from('submittal_uploads').select('id, log_date, uploaded_at, file_path, data').eq('project_id', pid).order('uploaded_at', { ascending: false })); },
      // Engineering / QA-QC figures frozen with an issued report (2.8.8)
      async setSnapEng(id, eng) { const r = chk(await sb.from('report_snapshots').select('data').eq('id', id).single()); chk(await sb.from('report_snapshots').update({ data: { ...(r.data || {}), eng } }).eq('id', id)); },
      async subUploads(pid) { return chk(await sb.from('submittal_uploads').select('*').eq('project_id', pid).order('uploaded_at', { ascending: false }).limit(2)); },
      async undoSubLog(pid, up, prev, prevParsed) {   // the previous log becomes the latest again
        if (prev && prevParsed) await this.putSubItems(pid, prev.id, prevParsed);
        else chk(await sb.from('submittal_items').delete().eq('project_id', pid));
        await this.delRow('submittal_uploads', up.id); await this.rmFiles('logs', [up.file_path]);
      },
      async delFinance(f) { await this.delRow('finance_updates', f.id); await this.rmFiles('finance', [f.file_path]); },
      async delHse(r) { await this.delRow('hse_reports', r.id); await this.rmFiles('reports', [r.file_path, r.summary?.pdf_path]); },
      async lastActive() { const r = await sb.rpc('admin_last_active'); return r.error ? [] : r.data; },
      async dns(pid) { return chk(await sb.from('delivery_notes').select('*').eq('project_id', pid).order('received_date', { ascending: false }).order('id', { ascending: false })); },
      async updateDn(id, f) { return chk(await sb.from('delivery_notes').update(f).eq('id', id).select().single()); },
      async suppliers(pid) { const r = await sb.from('proc_suppliers').select('*').eq('project_id', pid); return r.error ? [] : r.data; },   // empty until DB 2.9.0 is run
      async saveSupplier(pid, skey, name, details) { return chk(await sb.from('proc_suppliers').upsert({ project_id: pid, skey, name, details, updated_by: S.me?.id, updated_at: new Date().toISOString() }, { onConflict: 'project_id,skey' }).select().single()); },
      async saveDn(pid, blob, meta) {
        const path = `${pid}/${meta.received_date}-${Date.now()}.pdf`;
        chk(await sb.storage.from('delivery-notes').upload(path, blob, { contentType: 'application/pdf' }));
        return chk(await sb.from('delivery_notes').insert({ project_id: pid, file_path: path, ...meta }).select().single());
      },
      // ---- review & approve (v1.7)
      async links(pid) { const out = []; for (let from = 0; ; from += 1000) { const r = chk(await sb.from('activity_links').select('activity_id,pred_id').eq('project_id', pid).range(from, from + 999)); out.push(...r); if (r.length < 1000) break; } return out; },
      async periods(pid) { return chk(await sb.from('periods').select('*').eq('project_id', pid).order('cutoff', { ascending: false })); },
      async returnEntry(id, comment) { return chk(await sb.from('progress_entries').update({ review: 'returned', review_comment: comment, reviewed_at: new Date().toISOString() }).eq('id', id).select().single()); },
      // 2.49.0: the planner's "Reviewed" tick per site entry, with name and time (own table, the entry itself is not touched)
      async entryChecks(pid) { return chk(await sb.from('entry_checks').select('*').eq('project_id', pid)); },
      async checkEntry(pid, id, on) { if (!on) { chk(await sb.from('entry_checks').delete().eq('entry_id', id)); return null; } const r = await sb.from('entry_checks').insert({ project_id: pid, entry_id: id }).select().single(); if (r.error?.code === '23505') return chk(await sb.from('entry_checks').select('*').eq('entry_id', id).single()); return chk(r); },
      async approvePeriod(pid, p) {
        let path = null;
        if (p.file) { path = `${pid}/p6/${p.fileName.replace(/[^\w. -]+/g, '_')}`; chk(await sb.storage.from('reports').upload(path, p.file, { upsert: true, contentType: 'application/octet-stream' })); }
        const r = await sb.rpc('approve_period', { p_project: pid, p_kind: p.kind, p_number: p.number, p_cutoff: p.cutoff + 'T16:00:00+04:00', p_updates: p.updates, p_entries: p.entries, p_file: path, p_file_kind: 'P6 update file' });
        if (r.error) throw new Error(r.error.message); return r.data;
      },
      // the planner's P6 export is kept when it is imported, so Review & approve writes the update into it without asking for the file again
      async saveP6Export(pid, file, dataDate) {
        const path = `${pid}/p6/exports/${dataDate || 'undated'}-${Date.now()}.xer`;
        chk(await sb.storage.from('reports').upload(path, file, { contentType: 'application/octet-stream' }));
        chk(await sb.from('reports').insert({ project_id: pid, kind: 'P6 export', file_path: path })); return path;
      },
      async latestP6Export(pid) {
        const r = chk(await sb.from('reports').select('*').eq('project_id', pid).eq('kind', 'P6 export').order('issued_at', { ascending: false }).limit(1))[0];
        if (!r) return null;
        const d = await sb.storage.from('reports').download(r.file_path); if (d.error) throw new Error(d.error.message);
        return { name: r.file_path.split('/').pop(), issued_at: r.issued_at, bytes: new Uint8Array(await d.data.arrayBuffer()) };
      },
      async markArchived(kind, ids) { const tb = kind === 'dn' ? 'delivery_notes' : 'lpos'; for (let k = 0; k < ids.length; k += 200) chk(await sb.from(tb).update({ archived: true, archived_at: new Date().toISOString() }).in('id', ids.slice(k, k + 200))); },
      async periodUpdates(periodId) { return chk(await sb.from('activity_updates').select('activity_id, final_status, final_start, final_finish, final_rem').eq('period_id', periodId)); },
      async p6ExportBefore(pid, date) {   // the kept P6 export the period was written into (latest one with an earlier data date)
        const rows = chk(await sb.from('reports').select('*').eq('project_id', pid).eq('kind', 'P6 export').order('issued_at', { ascending: false }));
        const r = rows.find(x => (/exports\/(\d{4}-\d{2}-\d{2})-/.exec(x.file_path) || [])[1] < date); if (!r) return null;
        const d = await sb.storage.from('reports').download(r.file_path); if (d.error) throw new Error(d.error.message);
        return new Uint8Array(await d.data.arrayBuffer());
      },
      async saveP6File(pid, periodId, blob, name) {
        const path = `${pid}/p6/${name.replace(/[^\w. -]+/g, '_')}`;
        chk(await sb.storage.from('reports').upload(path, blob, { contentType: 'application/octet-stream' }));
        chk(await sb.from('reports').insert({ project_id: pid, period_id: periodId, kind: 'P6 update file', file_path: path })); return path;
      },
      async p6Files(pid) { return chk(await sb.from('reports').select('*, periods(kind, number, cutoff)').eq('project_id', pid).eq('kind', 'P6 update file').order('issued_at', { ascending: false })); },
      // 2.58.0: "Report a problem"
      async problemAdd(r) { chk(await sb.from('problem_reports').insert(r)); },
      async problems() { return chk(await sb.from('problem_reports').select('id, reported_by, reported_at, text, page, version, device, status, answer, solved_at, profiles!problem_reports_reported_by_fkey(full_name, known_as)').order('reported_at', { ascending: false }).limit(200)).map(x => ({ ...x, by: x.profiles?.known_as || x.profiles?.full_name || '' })); },
      async problemShots(id) { return chk(await sb.from('problem_reports').select('shots').eq('id', id).single()).shots || []; },
      async problemSet(id, f) { chk(await sb.from('problem_reports').update(f).eq('id', id)); },
      async issues(pid) { return chk(await sb.from('site_issues').select('*').eq('project_id', pid).order('entered_at', { ascending: false }).limit(200)); },
      async addIssue(pid, text, status) { return chk(await sb.from('site_issues').insert({ project_id: pid, text, ...(status ? { status } : {}) }).select().single()); },
      async updateIssue(id, fields) { return chk(await sb.from('site_issues').update(fields).eq('id', id).select().single()); },
      async deleteIssue(id) { chk(await sb.from('site_issues').delete().eq('id', id)); },
      async dashSetup(pid) { return chk(await sb.from('dashboard_setup').select('data, updated_at').eq('project_id', pid).maybeSingle()); },
      async saveDashSetup(pid, data) { chk(await sb.from('dashboard_setup').upsert({ project_id: pid, data, updated_at: new Date().toISOString() })); },
      async p6ExportFor(pid, date) {   // the kept P6 export whose data date is this date (latest upload of that day's file)
        const r = chk(await sb.from('reports').select('*').eq('project_id', pid).eq('kind', 'P6 export').like('file_path', `${pid}/p6/exports/${date}-%`).order('issued_at', { ascending: false }).limit(1))[0];
        if (!r) return null;
        const d = await sb.storage.from('reports').download(r.file_path); if (d.error) throw new Error(d.error.message);
        return { name: r.file_path.split('/').pop(), issued_at: r.issued_at, bytes: new Uint8Array(await d.data.arrayBuffer()) };
      },
      // 2.11.0: BOQ lines and their links to procurement items
      async boq(pid) { const out = []; for (let f = 0; ; f += 1000) { const r = await sb.from('boq_items').select('*').eq('project_id', pid).order('sort').range(f, f + 999); if (r.error) return out; out.push(...r.data); if (r.data.length < 1000) return out; } },
      async boqLinks(pid) { const r = await sb.from('boq_links').select('item_id, boq_id').eq('project_id', pid).limit(5000); return r.error ? [] : r.data; },
      async setBoqLinks(pid, itemId, boqIds) { chk(await sb.from('boq_links').delete().eq('project_id', pid).eq('item_id', itemId)); if (boqIds.length) chk(await sb.from('boq_links').insert(boqIds.map(b => ({ project_id: pid, item_id: itemId, boq_id: b })))); },
      async setBoqQty(id, qty, unit) { const r = await sb.rpc('boq_set_qty', { p_id: id, p_qty: qty, p_unit: unit }); chk(r); return r.data; },
      async setBoqLineItems(pid, boqId, itemIds) { chk(await sb.from('boq_links').delete().eq('project_id', pid).eq('boq_id', boqId)); if (itemIds.length) chk(await sb.from('boq_links').insert(itemIds.map(i => ({ project_id: pid, item_id: i, boq_id: boqId })))); },
      // 2.10.0: "new" markers – changes by others (last 90 days) and what I have opened
      async changes(pid) { const since = new Date(Date.now() - 90 * 864e5).toISOString(); const r = await sb.from('item_changes').select('kind, ref, actor, at').eq('project_id', pid).gt('at', since).limit(5000); return r.error ? [] : r.data; },
      async seen(pid) { const r = await sb.from('item_seen').select('kind, ref, seen_at').eq('project_id', pid).limit(10000); return r.error ? [] : r.data; },
      async markSeen(pid, rows) { if (!rows.length) return; const now = new Date().toISOString(); await sb.from('item_seen').upsert(rows.map(([kind, ref]) => ({ project_id: pid, kind, ref: String(ref), seen_at: now })), { onConflict: 'user_id,project_id,kind,ref' }); },
      async feed(pid) { return chk(await sb.from('activity_feed').select('*').eq('project_id', pid).order('updated_at', { ascending: false }).limit(80)); },
      async pushKey() { const r = await sb.rpc('push_public_key'); if (r.error) throw r.error; return r.data; },
      async savePushSub(sub) { const j = sub.toJSON(); chk(await sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, keys: j.keys }, { onConflict: 'endpoint' })); },
      async deletePushSub(endpoint) { chk(await sb.from('push_subscriptions').delete().eq('endpoint', endpoint)); },
      async feedUnread(pid, since, me) {
        const r = await sb.from('activity_feed').select('id', { count: 'exact', head: true }).eq('project_id', pid).gt('updated_at', since).eq('quiet', false).or(`actor.is.null,actor.neq.${me}`);
        if (r.error) throw r.error; return r.count || 0;
      },
      async hseReports(pid) { return chk(await sb.from('hse_reports').select('*').eq('project_id', pid).order('cutoff', { ascending: false })); },
      async issueHse(pid, file, meta) {
        const path = `${pid}/hse/${String(meta.report_no).replace(/[^\w.-]+/g, '_')}-${Date.now()}.xlsx`;
        chk(await sb.storage.from('reports').upload(path, file, { contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        return chk(await sb.from('hse_reports').upsert({ project_id: pid, file_path: path, issued_at: new Date().toISOString(), ...meta }, { onConflict: 'project_id,cutoff' }).select().single());
      },
      // 2.12.0: Daily Site Report and HSE log
      async putHsePdf(pid, blob, name) { const path = `${pid}/hse/${String(name).replace(/[^\w.-]+/g, '_')}-${Date.now()}.pdf`; chk(await sb.storage.from('reports').upload(path, blob, { contentType: 'application/pdf' })); return path; },
      async workRange(pid, from) { return chk(await sb.from('daily_work').select('id, day, description, qty, unit, remarks, kind, created_by').eq('project_id', pid).gte('day', from).order('id').limit(1000)); },
      async hseLast(pid) { return (chk(await sb.from('hse_entries').select('day').eq('project_id', pid).order('day', { ascending: false }).limit(1))[0] || {}).day || null; },
      async dailyWork(pid, day) { return chk(await sb.from('daily_work').select('*').eq('project_id', pid).eq('day', day).order('id')); },
      async saveWork(pid, row) { const { id, ...f } = row; return id ? chk(await sb.from('daily_work').update(f).eq('id', id).select().single()) : chk(await sb.from('daily_work').insert({ project_id: pid, ...f }).select().single()); },
      async delWork(id) { await this.delRow('daily_work', id); },
      async dailyReports(pid) { return chk(await sb.from('daily_reports').select('*').eq('project_id', pid).order('day', { ascending: false }).limit(400)); },
      async putDailyPdf(pid, day, blob, tag = 'report') { const path = `${pid}/daily/${day}-${tag}-${Date.now()}.${blob.type === 'application/pdf' ? 'pdf' : (blob.type.split('/')[1] || 'bin')}`;
        chk(await sb.storage.from('reports').upload(path, blob, { contentType: blob.type || 'application/pdf' })); return path; },
      async issueDaily(pid, row) { return chk(await sb.from('daily_reports').upsert({ project_id: pid, issued_at: new Date().toISOString(), ...row }, { onConflict: 'project_id,day' }).select().single()); },
      async updateDaily(id, f) { return chk(await sb.from('daily_reports').update(f).eq('id', id).select().single()); },
      async delDaily(r) { await this.delRow('daily_reports', r.id); await this.rmFiles('reports', [r.file_path, r.consultant?.scan_path]); },
      async hseEntries(pid, from, to) { return chk(await sb.from('hse_entries').select('*').eq('project_id', pid).gte('day', from).lte('day', to).order('day').order('id')); },
      async hseOpenObs(pid) { return chk(await sb.from('hse_entries').select('*').eq('project_id', pid).eq('kind', 'observation').is('closed_on', null).order('day')); },
      async saveHseEntry(pid, row) { const { id, ...f } = row; return id ? chk(await sb.from('hse_entries').update(f).eq('id', id).select().single()) : chk(await sb.from('hse_entries').insert({ project_id: pid, ...f }).select().single()); },
      async delHseEntry(id) { await this.delRow('hse_entries', id); },
      async fileBlob(bucket, path) { const r = await sb.storage.from(bucket).download(path); if (r.error) throw new Error(r.error.message); return r.data; },
      async fileUrl(bucket, path, name) { const r = await sb.storage.from(bucket).createSignedUrl(path, 900, name ? { download: name } : undefined); if (r.error) throw new Error(r.error.message); return r.data.signedUrl; },
      async updatePhoto(id, fields) { return chk(await sb.from('photos').update(fields).eq('id', id).select().single()); },
      async uploadPhoto(pid, blob, meta, thumb) {
        const path = `${pid}/${meta.taken_on}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        chk(await sb.storage.from('site-photos').upload(path, blob, { contentType: 'image/jpeg' }));
        if (thumb) await sb.storage.from('site-photos').upload(thumbOf(path), thumb, { contentType: 'image/jpeg' });   // preview is optional
        return chk(await sb.from('photos').insert({ project_id: pid, file_path: path, ...meta }).select().single());
      },
      // ---- administrator
      async reports(pid) {
        return chk(await sb.from('report_snapshots').select('id, data_date, report_type, report_no, data, updated_at, xlsm_path, pdf_path, pptx_hm_path, pptx_det_path, pptx_mon_path').eq('project_id', pid).order('data_date', { ascending: false }));
      },
      async planCurve(pid) { return chk(await sb.from('plan_curves').select('points').eq('project_id', pid).maybeSingle())?.points || []; },
      async saveCurve(pid, points) { if (points?.length) chk(await sb.from('plan_curves').upsert({ project_id: pid, points, source: 'Progress Dashboard – Plan_Baseline', updated_at: new Date().toISOString() })); },
      async reportPhotos(pid, dd) {
        const rows = chk(await sb.from('report_photos').select('*').eq('project_id', pid).eq('data_date', dd).order('slot'));
        if (!rows.length) return rows;
        const urls = chk(await sb.storage.from('reports').createSignedUrls(rows.map(r => r.file_path), 3600));
        return rows.map((r, i) => ({ ...r, url: urls[i]?.signedUrl }));
      },
      async saveReportPhoto(pid, dd, slot, blob, meta) {
        const path = `${pid}/photos/${dd}/${slot}-${Date.now()}.jpg`;
        const up = await sb.storage.from('reports').upload(path, blob, { contentType: 'image/jpeg' }); if (up.error) throw new Error(up.error.message);
        return chk(await sb.from('report_photos').upsert({ project_id: pid, data_date: dd, slot, file_path: path, ...meta }, { onConflict: 'project_id,data_date,slot' }).select().single());
      },
      // the issued dashboard workbook (.xlsm) and PDF of a report – kept as issued, opened only by Management, Finance and the planner
      async saveIssuedFile(pid, snapIds, kind, file, name) {
        const path = `${pid}/dashboard/${Date.now()}/${name.replace(/[^\w. ()-]+/g, '_')}`;
        chk(await sb.storage.from('reports').upload(path, file, { contentType: kind === 'pdf' ? 'application/pdf' : 'application/vnd.ms-excel.sheet.macroEnabled.12' }));
        chk(await sb.from('report_snapshots').update({ [kind === 'pdf' ? 'pdf_path' : 'xlsm_path']: path }).in('id', snapIds)); return path;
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
      async programmeStatus(pid) {
        const [{ count, error }, pr] = await Promise.all([sb.from('activities').select('id', { count: 'exact', head: true }).eq('project_id', pid), sb.from('projects').select('data_date').eq('id', pid).single()]); if (error) throw new Error(error.message);
        const p = chk(pr);
        return { activities: count || 0, dataDate: p.data_date };
      },
      async activityIds(pid) {
        const out = []; for (let from = 0; ; from += 1000) { const r = chk(await sb.from('activities').select('activity_id').eq('project_id', pid).range(from, from + 999)); out.push(...r.map(x => x.activity_id)); if (r.length < 1000) break; }
        return out;
      },
      // mode 'baseline': whole programme (dates, calendars, resources, logic). mode 'update': status only – baseline dates are never touched.
      async importProgramme(pid, prog, onStep, mode = 'baseline') {
        if (mode === 'update') {
          const have = new Set(await this.activityIds(pid));
          const rows = prog.activities.filter(a => have.has(a.activity_id)).map(a => ({ project_id: pid, activity_id: a.activity_id, name: a.name, status: a.status, act_start: a.act_start, act_finish: a.act_finish, rem_dur: a.rem_dur, total_float: a.total_float }));
          for (let i = 0; i < rows.length; i += 400) {
            onStep?.(`Status ${Math.min(i + 400, rows.length)} / ${rows.length}`);
            chk(await sb.from('activities').upsert(rows.slice(i, i + 400), { onConflict: 'project_id,activity_id' }));
          }
          chk(await sb.from('projects').update({ data_date: prog.dataDate }).eq('id', pid));
          return { updated: rows.length };
        }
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
        // P6 can link the same two activities more than once (e.g. SS + FF): keep one row per pair, link types joined ("PR_SS+PR_FF")
        const lk = new Map(); for (const l of prog.links) { const k = l.activity_id + '|' + l.pred_id, o = lk.get(k); if (!o) lk.set(k, { ...l }); else if (!String(o.link_type).split('+').includes(l.link_type)) o.link_type += '+' + l.link_type; }
        const links = [...lk.values()];
        for (let i = 0; i < links.length; i += 800) {
          onStep?.(`Logic links ${Math.min(i + 800, links.length)} / ${links.length}`);
          chk(await sb.from('activity_links').upsert(links.slice(i, i + 800).map(l => ({ project_id: pid, ...l })), { onConflict: 'project_id,activity_id,pred_id' }));
        }
        return { loaded: rows.length };
      },
      async terms(pid) { return chk(await sb.from('project_terms').select('*').eq('project_id', pid).maybeSingle()); },
      // 2.48.0: who still has something open, and one reminder to one person (planner)
      async openTasks(pid, d) { return chk(await sb.rpc('open_tasks', { pid, d })); },
      async remind(pid, uid, title, body, url) { return chk(await sb.rpc('remind_person', { pid, uid, title, body, url })); },
      async team(pid) { return chk(await sb.rpc('project_team', { p: pid })); },
      async financeLatest(pid) { return window.Finance.paidNet(chk(await sb.from('finance_updates').select('*').eq('project_id', pid).order('uploaded_at', { ascending: false }).limit(1)).at(0) || null); },
      async saveFinance(pid, file, parsed) {
        const safe = file.name.replace(/[^A-Za-z0-9._ -]/g, '_');
        const path = `${pid}/${new Date().toISOString().replace(/[:.]/g, '-')}_${safe}`;
        const up = await sb.storage.from('finance').upload(path, file, { contentType: file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        if (up.error) throw new Error(up.error.message);
        return chk(await sb.from('finance_updates').insert({ project_id: pid, as_of: parsed.asOf, file_path: path, file_name: file.name, summary: parsed.summary, register: parsed.register, variations: parsed.variations }).select().single());
      },
      async financeFile(path) { const r = await sb.storage.from('finance').download(path); if (r.error) throw new Error(r.error.message); return r.data; },
    };
  }

  window.PERMS = PERMS; window.PRESETS = PRESETS;
  window.API = LiveApi();   // release build: demo mode removed
  window.todayISO = todayISO;
})();
