/* MABANI PMCS – works without signal (App 2.48.0, Amer 27-Dec-2026).
   Reading: the last answer of each page is kept on the device and used only when there is no connection.
   Saving: entries made without a connection wait on the device (photos included) and are sent in order when the signal is back. Everything is deleted at sign-out. */
(function () {
  const A = window.API; if (!A || typeof indexedDB === 'undefined') return;
  let dbP = null; const db = () => dbP || (dbP = new Promise((ok, no) => { const r = indexedDB.open('pc-offline', 1); r.onupgradeneeded = () => { r.result.createObjectStore('c'); r.result.createObjectStore('q', { keyPath: 'id', autoIncrement: true }); }; r.onsuccess = () => ok(r.result); r.onerror = () => { dbP = null; no(r.error); }; }));
  const tx = async (s, m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(s, m), q = f(t.objectStore(s)); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
  const noNet = e => navigator.onLine === false || /failed to fetch|networkerror|network request failed|load failed|network connection was lost|internet connection/i.test(String(e && e.message || e));
  const key = (n, a) => n + JSON.stringify(a);
  const O = window.Offline = { stale: false, listeners: [], count: 0, noNet, uid: null };
  const tell = () => O.listeners.forEach(f => { try { f(O.count, O.stale); } catch (e) {} });
  // ---- reading
  const READ = ['me', 'projects', 'resources', 'daily', 'lastDailyBefore', 'dailyRange', 'dailyDays', 'dailyEquipRange', 'dailyWork', 'dailyReports', 'pours', 'activities', 'progressEntries', 'calendars', 'photos', 'photosAll', 'hseEntries', 'hseReports', 'issues', 'dns', 'procItems', 'lpos', 'suppliers', 'subLatest', 'subItems', 'subsDoneInP6', 'registers', 'periods', 'reports', 'changes', 'seen', 'programmeStatus', 'planCurve', 'boq', 'boqLinks'];
  READ.forEach(n => { const f = A[n]; if (typeof f !== 'function') return; A[n] = async function (...a) { const k = key(n, a);
    try { if (navigator.onLine === false) throw new Error('Failed to fetch'); const r = await f.apply(A, a); if (O.stale) { O.stale = false; tell(); } if (r !== undefined && !(n === 'me' && !r)) tx('c', 'readwrite', s => s.put({ r, at: Date.now() }, k)).catch(() => {}); return r; }
    catch (e) { if (!noNet(e)) throw e; const c = await tx('c', 'readonly', s => s.get(k)).catch(() => null); if (!c) throw e; if (!O.stale) { O.stale = true; O.at = c.at; tell(); } return structuredClone(c.r); } }; });
  const patch = async (k, fn) => { const c = await tx('c', 'readonly', s => s.get(k)).catch(() => null), r = fn(c ? c.r : null); if (r) await tx('c', 'readwrite', s => s.put({ r, at: c ? c.at : Date.now() }, k)).catch(() => {}); };
  // ---- saving. show(): how the waiting entry looks in the lists until it is sent; same(): already on the server? (answer lost on the way)
  const like = (a, b, f) => f.every(x => String(a[x] ?? '') === String(b[x] ?? ''));
  const W = {
    saveDaily: { l: 'Daily manpower', d: a => a[1], show: a => patch(key('daily', [a[0], a[1]]), () => ({ manpower: a[2].map(x => ({ ...x, day: a[1] })), equipment: a[3].map(x => ({ ...x, day: a[1] })) })) },
    savePour: { l: 'Concrete pour', d: a => a[2].element || '', show: (a, id) => patch(key('pours', [a[0]]), L => a[1] ? (L || []).map(x => x.id === a[1] ? { ...x, ...a[2] } : x) : [{ id: 'w' + id, project_id: a[0], ...a[2], entered_by: O.uid, entered_at: new Date().toISOString(), waiting: true }, ...(L || [])]),
      same: async a => !a[1] && (await A.pours(a[0])).some(x => like(x, a[2], ['cast_date', 'element', 'area', 'qty']) && x.entered_by === O.uid) },
    saveProgress: { l: 'Progress', d: a => a[0].activity_id, show: (a, id) => patch(key('progressEntries', [a[0].project_id]), L => [...(L || []), { id: 'w' + id, review: 'pending', ...a[0], entered_by: O.uid, entered_at: new Date().toISOString(), waiting: true }]),
      same: async a => (await A.progressEntries(a[0].project_id)).slice(-30).some(x => like(x, a[0], ['activity_id', 'pct', 'act_start', 'act_finish', 'remark'])) },
    saveWork: { l: 'Work quantity', d: a => a[1].description || '', show: (a, id) => patch(key('dailyWork', [a[0], a[1].day]), L => a[1].id ? (L || []).map(x => x.id === a[1].id ? { ...x, ...a[1] } : x) : [...(L || []), { ...a[1], id: 'w' + id, waiting: true }]),
      same: async a => !a[1].id && (await A.dailyWork(a[0], a[1].day)).some(x => like(x, a[1], ['description', 'location', 'qty', 'unit'])) },
    saveHseEntry: { l: 'HSE record', d: a => a[1].day || '', show: (a, id) => patch(key('hseEntries', [a[0], a[1].day, a[1].day]), L => a[1].id ? (L || []) : [...(L || []), { ...a[1], id: 'w' + id, waiting: true }]) },
    uploadPhoto: { l: 'Photo', d: a => a[2].caption || a[2].taken_on || '' },
    addIssue: { l: 'Key issue', d: a => String(a[1]).slice(0, 40) } };
  Object.keys(W).forEach(n => { const f = A[n]; if (typeof f !== 'function') return; W[n].f = f; A[n] = async function (...a) {
    try { if (navigator.onLine === false) throw new Error('Failed to fetch'); if (O.count) await O.flush(); return await f.apply(A, a); }
    catch (e) { if (!noNet(e)) throw e; const wait = String((a[1] && a[1].id) || a[1] || ''); if (/^w\d/.test(wait)) throw e;      // an entry that is itself still waiting cannot be changed until it is sent
      const id = await tx('q', 'readwrite', s => s.add({ n, a, uid: O.uid, at: Date.now() })); if (W[n].show) await W[n].show(a, id).catch(() => {}); await O.recount(); O.lastQueued = Date.now(); return { id: 'w' + id, waiting: true }; } }; });
  O.list = async () => (await tx('q', 'readonly', s => s.getAll()).catch(() => [])).filter(x => !O.uid || x.uid === O.uid).map(x => ({ id: x.id, n: x.n, l: W[x.n].l, d: W[x.n].d(x.a), at: x.at, err: x.err || null }));
  O.recount = async () => { O.count = (await O.list()).length; tell(); return O.count; };
  O.drop = async id => { await tx('q', 'readwrite', s => s.delete(id)); await O.recount(); };
  let busy = null; O.flush = () => busy || (busy = (async () => { let sent = 0;
    try { const L = (await tx('q', 'readonly', s => s.getAll())).filter(x => x.uid === O.uid);
      for (const x of L) { try { const w = W[x.n]; if (!(w.same && await w.same(x.a))) await w.f.apply(A, x.a); await tx('q', 'readwrite', s => s.delete(x.id)); sent++; }
        catch (e) { if (noNet(e)) break; await tx('q', 'readwrite', s => s.put({ ...x, err: e.message })); } } }
    finally { busy = null; await O.recount(); } if (sent && O.onSent) O.onSent(sent); return sent; })());
  O.cachedMe = async () => { const c = await tx('c', 'readonly', s => s.get(key('me', []))).catch(() => null); return c && c.r; };
  O.clear = async () => { await tx('c', 'readwrite', s => s.clear()).catch(() => {}); await tx('q', 'readwrite', s => s.clear()).catch(() => {}); O.count = 0; };
  const go = () => { if (O.uid && O.count) O.flush().catch(() => {}); }; addEventListener('online', go); setInterval(go, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  const out = A.signOut; A.signOut = async function () { const r = await out.apply(A, arguments); await O.clear(); return r; };
})();
