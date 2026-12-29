/* MABANI PMCS – weekly backup to a folder on the administrator's computer (App 2.7).
   Everything the administrator can read is copied:
     <folder>/Database/<YYYY-MM-DD>/<table>.json   – every table (one dated set per backup)
     <folder>/Files/<bucket>/<path>                – every stored file (only new files are copied)
     <folder>/Backup log.txt                      – one line per backup
   The folder is chosen once (browser folder permission); the app reminds the administrator when a backup is 7 days old. */
(function (root) {
  const TABLES = ['projects', 'profiles', 'project_access', 'project_members', 'project_terms', 'calendars', 'resources', 'activities', 'activity_links', 'activity_updates', 'periods',
    'progress_entries', 'daily_manpower', 'daily_equipment', 'photos', 'report_photos', 'site_issues', 'concrete_pours', 'letters', 'checks_accepted', 'delay_events', 'programme_ahead', 'submittal_uploads', 'submittal_items', 'submittal_packs', 'submittal_people', 'procurement_items', 'lpos', 'delivery_notes',
    'payments', 'variations', 'finance_updates', 'hse_reports', 'reports', 'report_snapshots', 'report_commercial', 'plan_curves', 'dashboard_setup', 'project_registers', 'doc_links',
    'activity_feed', 'audit_log'];
  const BUCKETS = ['site-photos', 'delivery-notes', 'lpos', 'logs', 'finance', 'reports', 'submittals'];
  const DB = 'pc-backup', KEY = 'folder', LAST = 'pc-backup-last';

  // the chosen folder handle is kept in the browser (IndexedDB) so the folder is asked for once
  const idb = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function getHandle() { const db = await idb(); return new Promise(ok => { const q = db.transaction('h').objectStore('h').get(KEY); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); }
  async function setHandle(h) { const db = await idb(); return new Promise(ok => { const tx = db.transaction('h', 'readwrite'); tx.objectStore('h').put(h, KEY); tx.oncomplete = () => ok(); }); }

  const supported = () => typeof root.showDirectoryPicker === 'function';
  const last = () => { try { return localStorage.getItem(LAST) || null; } catch (e) { return null; } };
  const due = () => { const l = last(); return !l || (Date.now() - Date.parse(l)) / 864e5 >= 7; };

  async function chooseFolder() { const h = await root.showDirectoryPicker({ id: 'mabani-backup', mode: 'readwrite' }); try { await setHandle(h); } catch (e) { console.warn('backup folder not remembered', e); } return h; }
  async function folder(ask) {
    let h = await getHandle();
    if (!h) { if (!ask) return null; h = await chooseFolder(); }
    const opt = { mode: 'readwrite' };
    if ((await h.queryPermission(opt)) !== 'granted' && (await h.requestPermission(opt)) !== 'granted') throw new Error('Permission to the backup folder was not given.');
    return h;
  }
  const sub = async (dir, parts) => { for (const p of parts) dir = await dir.getDirectoryHandle(p, { create: true }); return dir; };
  const exists = async (dir, name) => { try { await dir.getFileHandle(name); return true; } catch (e) { return false; } };
  async function write(dir, name, data) { const f = await dir.getFileHandle(name, { create: true }), w = await f.createWritable(); await w.write(data); await w.close(); }

  async function allRows(sb, table) {
    let out = [], from = 0;
    for (;;) { const r = await sb.from(table).select('*').range(from, from + 999); if (r.error) throw new Error(table + ': ' + r.error.message); out = out.concat(r.data); if (r.data.length < 1000) break; from += 1000; }
    return out;
  }
  async function listAll(sb, bucket, prefix = '') {
    const out = []; let off = 0;
    for (;;) {
      const r = await sb.storage.from(bucket).list(prefix, { limit: 1000, offset: off }); if (r.error) throw new Error(bucket + ': ' + r.error.message);
      for (const e of r.data) { const p = prefix ? prefix + '/' + e.name : e.name; if (e.id === null) out.push(...await listAll(sb, bucket, p)); else out.push({ path: p, size: e.metadata?.size || 0 }); }
      if (r.data.length < 1000) break; off += 1000;
    }
    return out;
  }

  // run a backup; progress(text) reports each step
  async function run(sb, progress = () => {}) {
    const top = await folder(true), day = new Date().toISOString().slice(0, 10);
    const dbDir = await sub(top, ['Database', day]); let rows = 0, tables = 0, skipped = [];
    for (const [i, tb] of TABLES.entries()) {
      progress(`Database ${i + 1} of ${TABLES.length}: ${tb}`);
      try { const data = await allRows(sb, tb); await write(dbDir, tb + '.json', JSON.stringify(data, null, 1)); rows += data.length; tables++; } catch (e) { skipped.push(tb); }
    }
    let files = 0, bytes = 0, kept = 0;
    for (const b of BUCKETS) {
      progress(`Listing files: ${b}`);
      let list = []; try { list = await listAll(sb, b); } catch (e) { skipped.push(b); continue; }
      for (const [i, f] of list.entries()) {
        const parts = f.path.split('/'), name = parts.pop(), dir = await sub(top, ['Files', b, ...parts]);
        if (await exists(dir, name)) { kept++; continue; }
        progress(`Copying ${b}: ${i + 1} of ${list.length}`);
        const r = await sb.storage.from(b).download(f.path); if (r.error) { skipped.push(b + '/' + f.path); continue; }
        await write(dir, name, r.data); files++; bytes += r.data.size;
      }
    }
    const line = `${new Date().toISOString()}  tables ${tables} (${rows} rows) · new files ${files} (${(bytes / 1048576).toFixed(1)} MB) · already copied ${kept}${skipped.length ? ' · skipped: ' + skipped.join(', ') : ''}\n`;
    let prev = ''; try { prev = await (await (await top.getFileHandle('Backup log.txt')).getFile()).text(); } catch (e) {}
    await write(top, 'Backup log.txt', prev + line);
    try { localStorage.setItem(LAST, new Date().toISOString()); } catch (e) {}
    return { tables, rows, files, bytes, kept, skipped, folder: top.name };
  }

  root.Backup = { supported, last, due, chooseFolder, getHandle, run, TABLES, BUCKETS };
})(this);
