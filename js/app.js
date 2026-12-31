/* MABANI Projects Monitoring and Control System – application screens (v1.1) */
(function () {
  const api = window.API, CFG = window.PC_CONFIG, t = window.I18N.t;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // 2.17.1: Arabic wording for a specific place (job titles, chart) without changing the same English word elsewhere
  const tp = (pre, x) => { if (!x || !isAr()) return x ? t(x) : x; const k = pre + ': ' + x, v = t(k); return v === k ? t(x) : v; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = d => { if (!d) return '–'; const [y, m, dd] = String(d).slice(0, 10).split('-'); return '\u2066' + dd + '-' + MON[+m - 1] + '-' + y.slice(2) + '\u2069'; };
  const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };   // UTC: no off-by-one in UAE time
  const today = () => window.todayISO();
  const isAr = () => window.I18N.lang === 'ar';

  const I = {
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>',
    prog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    crew: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="3.5"/><path d="M2 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/><path d="M16 4a3.5 3.5 0 0 1 0 7M18 14.5c2.4.8 4 2.9 4 6.5"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h3l2-3h8l2 3h3v12H3z"/><circle cx="12" cy="13.5" r="4"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 4h2l2.5 11h11L21 7H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
    money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12l5 5L20 6"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="4"/><path d="M1 21c0-4 3.6-7 8-7s8 3 8 7M17 4a4 4 0 0 1 0 8M23 21c0-3-1.6-5.4-4-6.4"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
    donut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5"/></svg>',
    rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 18v-3M12 18v-6M15 18v-4"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  };
  const PERM_LABEL = { site_progress: 'Site progress', view_progress: 'View construction progress', daily: 'Daily manpower & equipment', photos: 'Site photos', delivery_notes: 'Delivery notes',
    submittal_upload: 'Upload submittal log', po_dates: 'Enter PO dates', payments: 'Enter payments', view_reports: 'View dashboard & issued reports',
    view_status: 'View submittal & procurement status', view_commercial: 'View commercial figures', review: 'Review & approve', manage_users: 'Manage users', authority: 'Authority approvals (NOC)', boq_edit: 'Edit BOQ quantities', plan_cards: 'Create planned supplier / subcontractor cards' };

  const S = { me: null, projects: [], project: null, perms: [], access: null, acts: null, entries: null, res: null };

  // ------------------------------------------------------------ helpers
  function toast(msg, err) {
    const el = document.createElement('div'); el.className = 'toast' + (err ? ' err' : ''); el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), err ? 4500 : 2600);
  }
  // ---- 2.9.8: forms never lose what was typed. A guarded form asks before closing when something was filled in;
  // on phones a tap outside it never closes it; a form with a draft key is saved on the phone (IndexedDB) while typing and offered back.
  const DR = (() => { let db = null; const open = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('pc-drafts', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
    const tx = async (m, f) => { const d = await open(); return new Promise((ok, no) => { const q = f(d.transaction('d', m).objectStore('d')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
    return { get: k => tx('readonly', s => s.get(k)).catch(() => null), put: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => null), del: k => tx('readwrite', s => s.delete(k)).catch(() => null) }; })();
  const fKey = x => x.id || (x.name && !/^(checkbox|radio)$/.test(x.type) ? 'n:' + x.name : '') || (x.dataset.iq ? `iq:${x.dataset.iq}:${x.dataset.k}` : (x.type === 'checkbox' || x.type === 'radio') ? `${x.closest('[id]')?.id || ''}:${x.value}` : '');
  const fFields = sh => $$('input, select, textarea', sh).filter(x => !/^(file|hidden|button|submit|search)$/.test(x.type) && !x.closest('[data-nodraft]') && fKey(x));
  const fSer = sh => { const o = {}; fFields(sh).forEach(x => o[fKey(x)] = (x.type === 'checkbox' || x.type === 'radio') ? x.checked : x.value); return o; };
  const isTouch = () => matchMedia('(hover: none)').matches;
  function askDiscard(bg) {
    return new Promise(ok => { const a = document.createElement('div'); a.className = 'ask';
      a.innerHTML = `<div class="ask-c"><b>${t('Discard what you typed?')}</b><p class="small muted">${t('The details you entered in this form will be lost.')}</p><button class="btn block" id="akk">${t('Keep editing')}</button><button class="btn ghost block" id="akd" style="margin-top:8px;color:var(--late)">${t('Discard')}</button></div>`;
      bg.appendChild(a); const end = v => { a.remove(); ok(v); }; $('#akk', a).onclick = () => end(false); $('#akd', a).onclick = () => end(true); a.onclick = e => { if (e.target === a) end(false); }; });
  }
  function sheet(html, onMount) {
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
    const sh = bg.firstElementChild;
    let snap0 = null, touched = false, done = false, timer = null;
    const close = () => { done = true; clearTimeout(timer);
      if (NW.touched) { NW.touched = false; const h = location.hash.split('?')[0]; if (routes[h]) setTimeout(() => { if (!$('.sheet-bg')) quiet(routes[h]); }, 240); }   /* 2.10.2: dots go as soon as the card closes */
      sh.style.transition = 'transform .2s ease'; sh.style.transform = 'translateY(100%)'; bg.style.transition = 'opacity .2s'; bg.style.opacity = '0'; setTimeout(() => bg.remove(), 200); };
    const dirty = () => sh.guard && (touched || (snap0 && JSON.stringify(fSer(sh)) !== snap0));
    const saveDraft = async () => { const D0 = sh.draft; if (done || !D0 || !dirty()) return;
      const files = (D0.getFiles?.() || []).slice(0, 20), size = files.reduce((a, f) => a + (f.size || 0), 0);
      await DR.put(D0.key, { at: Date.now(), fields: fSer(sh), extra: D0.getExtra?.() || null, files: size < 25e6 ? files.map(f => ({ name: f.name, type: f.type, blob: f })) : [] }); };
    const later = () => { if (!sh.draft || done) return; clearTimeout(timer); timer = setTimeout(saveDraft, 800); };
    sh.touch = () => { touched = true; later(); };
    sh.addEventListener('input', later); sh.addEventListener('change', later);
    document.addEventListener('visibilitychange', () => { if (document.hidden && bg.isConnected) saveDraft(); });
    // a close the person asked for (tap outside, grey bar, swipe, ×): ask first when something was filled in
    const tryClose = async () => { if (!dirty()) { if (sh.draft) DR.del(sh.draft.key); return close(); }
      if (await askDiscard(bg)) { done = true; if (sh.draft) await DR.del(sh.draft.key); close(); } else { sh.style.transition = 'transform .2s ease'; sh.style.transform = ''; } };
    bg.addEventListener('click', e => { if (e.target !== bg) return; if (sh.guard && isTouch()) { sh.classList.remove('nudge'); void sh.offsetWidth; sh.classList.add('nudge'); return; } tryClose(); });
    // swipe down to close: from the grey bar, or from anywhere when the sheet is scrolled to the top
    let y0 = null, dy = 0, t0 = 0, fromGrab = false, drag = false;
    const skip = el => /^(INPUT|TEXTAREA|SELECT|BUTTON|A|LABEL)$/.test(el.tagName) || el.type === 'range' || !!el.closest('button, a, label, input, textarea, select');
    sh.addEventListener('touchstart', e => { fromGrab = !!e.target.closest('.grab'); if (!fromGrab && (skip(e.target) || sh.scrollTop > 0)) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; drag = false; t0 = Date.now(); }, { passive: true });
    sh.addEventListener('touchmove', e => { if (y0 === null) return; dy = e.touches[0].clientY - y0;
      if (!drag) { if (dy < -4 && !fromGrab) { y0 = null; return; } if (dy < 12) return; drag = true; sh.style.transition = 'none'; }   // a tap's small movement never starts a drag
      e.preventDefault(); sh.style.transform = `translateY(${Math.max(0, dy - 12)}px)`; }, { passive: false });
    sh.addEventListener('touchend', () => { if (y0 === null) return; y0 = null; if (!drag) return; drag = false; const fast = dy > 50 && Date.now() - t0 < 250; if (dy > 120 || fast) tryClose(); else { sh.style.transition = 'transform .2s ease'; sh.style.transform = ''; } });
    sh.querySelector('.grab').addEventListener('click', tryClose);
    // the form's own close (after Save): the draft is no longer needed
    const doneClose = () => { done = true; clearTimeout(timer); if (sh.draft) DR.del(sh.draft.key); close(); };
    document.body.appendChild(bg); onMount?.(sh, doneClose);
    if (sh.guard) { sh.querySelector('.grab').insertAdjacentHTML('beforeend', `<button type="button" class="sh-x" aria-label="${t('Close')}">×</button>`);
      $('.sh-x', sh).onclick = e => { e.stopPropagation(); tryClose(); }; }
    setTimeout(async () => { snap0 = JSON.stringify(fSer(sh)); const D0 = sh.draft; if (!D0) return;
      const d = await DR.get(D0.key); if (!d || !bg.isConnected) return;
      if (Date.now() - d.at > 14 * 864e5) return DR.del(D0.key);
      const tm = new Date(d.at), when = tm.toDateString() === new Date().toDateString() ? tm.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : fmt(`${tm.getFullYear()}-${String(tm.getMonth() + 1).padStart(2, '0')}-${String(tm.getDate()).padStart(2, '0')}`).replace(/[⁦⁩]/g, '');
      const bn = document.createElement('div'); bn.className = 'drb';
      bn.innerHTML = `<div><b>${t('Unsaved draft from {d}', { d: esc(when) })}</b><div class="small">${t('It closed before it was saved. Restore what was typed?')}</div></div><div class="drb-b"><button type="button" class="btn sm" id="drr">${t('Restore')}</button><button type="button" class="btn ghost sm" id="drx">${t('Discard')}</button></div>`;
      sh.querySelector('.grab').after(bn);
      $('#drx', bn).onclick = () => { DR.del(D0.key); bn.remove(); };
      $('#drr', bn).onclick = async () => { bn.remove();
        if (d.extra) D0.setExtra?.(d.extra);
        const put = (first) => fFields(sh).forEach(x => { const k = fKey(x); if (!(k in d.fields)) return; const v = d.fields[k];
          if (x.type === 'checkbox' || x.type === 'radio') { if (x.checked !== v) { x.checked = v; x.dispatchEvent(new Event('change', { bubbles: true })); } }
          else if (x.value !== v) { x.value = v; if (first) { x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } } });
        put(true); await new Promise(r => setTimeout(r, 30)); put(false);
        $$('details.fdet:not(.pcl)', sh).forEach(x => { if ($$('input, textarea', x).some(i => i.value)) x.open = true; });
        if (d.files?.length) D0.setFiles?.(d.files.map(f => new File([f.blob], f.name, { type: f.type })));
        touched = true; toast(t('Draft restored – please check')); };
    }, 60);
    return bg;
  }
  const isAdmin = () => !!S.me?.is_admin;
  const can = p => isAdmin() || S.perms.includes(p);
  const mine = by => isAdmin() || (!!by && by === S.me?.id);   // the person who uploaded it, or the administrator
  const displayName = u => (isAr() && u.full_name_ar) ? u.full_name_ar : (u.known_as || u.full_name || u.email || '');
  const accessFor = pid => (S.me.access || []).find(a => a.project_id === pid) || (S.me.access || []).find(a => a.project_id === null);
  // 2.44.0: area names come from the project (projects.info.areas: [{ c: code used in WBS and activity IDs, n: name }])
  const P241_AREAS = [{ c: 'MSQ', n: 'Mosque' }, { c: 'RES', n: 'Residence' }, { c: 'EXT', n: 'External Works' }];
  const areasOf = p => p?.info?.areas?.length ? p.info.areas : p?.code === 'P241' ? P241_AREAS : [];
  function setAreas(p) { const A = window.PC_AREAS; Object.keys(A).forEach(k => delete A[k]); areasOf(p).forEach(x => A[x.c] = x.n); window.PC_CODE = p?.code || ''; window.PC_RULES.hours = +p?.info?.day_hours || 8; window.PC_RULES.review = +p?.info?.review_days || 7; }
  // another project: the app starts again, so nothing of the last project stays in memory
  function openProject(p) { selectProject(p); if (api.mode === 'live') { history.replaceState(null, '', location.pathname + location.search + '#/home'); location.reload(); } else { ['reports', 'curve', 'boqD', 'prep', 'pr', 'eng', 'arch', 'gal', 'cmp', 'engCache', 'up', 'phf', 'boqF'].forEach(k => delete S[k]); location.hash = '#/home'; route(); } }
  function selectProject(p) {
    S.project = p; S.memo = {}; S.acts = null; S.entries = null; S.res = null; S.cal6 = null; S.hasProg = null; setAreas(p);
    const a = accessFor(p.id); S.access = a; S.perms = isAdmin() ? window.PERMS.slice() : (a?.perms || []);
    try { localStorage.setItem('pc-project', p.id); } catch (e) {}
  }

  // Bottom tabs per role (agreed 13-Dec-2026): Overview always in the middle; Home also opens by tapping the logo.
  function tabList() {
    return [['#/home', 'Home', I.home], ['#/overview', 'Overview', I.donut], ['#/model', '3D model', I.cube], ['#/project', 'Project', I.info]];
  }
  // 2.45.0: the weekly update as one guided page (steps 1-4) and the bar that shows the step on its pages
  const WSTEPS = [['#/weekly', 'Check inputs'], ['#/review', 'Approve'], ['#/admin/import', 'Load P6'], ['#/issue', 'Issue report']];
  const stepBar = cur => !isAdmin() || !WSTEPS.some(x => x[0] === cur) ? '' : `<div class="wsteps">${WSTEPS.map(([h, l], n) => `<button class="${h === cur ? 'on' : ''} ${S.wk && S.wk.done[n] ? 'ok' : ''}" onclick="location.hash='${h}'"><b>${S.wk && S.wk.done[n] ? '✓' : n + 1}</b><span>${t(l)}</span></button>`).join('')}</div>`;
  const repTabs = cur => ['#/reports', '#/compare'].includes(cur) ? `<div class="seg" style="margin-bottom:12px"><button class="${cur === '#/reports' ? 'on' : ''}" onclick="location.hash='#/reports'">${t('Issued')}</button><button class="${cur === '#/compare' ? 'on' : ''}" onclick="location.hash='#/compare'">${t('Compare')}</button></div>` : '';
  async function weekState() {
    const pid = S.project.id, td = today(), mon = addDays(td, 1 - (new Date(td + 'T00:00:00Z').getUTCDay() || 7)), prev = addDays(mon, -1);
    const [reps, periods] = await Promise.all([api.reports(pid).catch(() => []), api.periods ? api.periods(pid).catch(() => []) : []]);
    const wk = reps.filter(x => x.report_type === 'Weekly').sort((a, b) => b.data_date.localeCompare(a.data_date)), last = wk[0];
    const cut = last ? addDays(last.data_date, 7) : prev, dd = S.project.data_date;
    const iss = wk.some(x => x.data_date === cut), p6 = dd && dd >= cut, ap = p6 || periods.some(p => p.kind === 'weekly' && p.status === 'approved' && String(p.cutoff).slice(0, 10) === cut);
    return S.wk = { cut, no: (last ? +last.report_no : 0) + (iss ? 0 : 1), done: [!!ap, !!ap, !!p6, !!iss] };
  }
  async function renderWeekly() {
    if (!can('review')) return renderHome();
    shell('Weekly update', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const pid = S.project.id, w = await weekState(), from = addDays(w.cut, -6), inW = d => d && String(d).slice(0, 10) >= from && String(d).slice(0, 10) <= w.cut;
    const [days, dsr, up, ph, iss, fin] = await Promise.all([api.dailyRange(pid, from, w.cut).then(l => [...new Set(l.map(x => x.day))]).catch(() => []), api.dailyReports ? api.dailyReports(pid).catch(() => []) : [], api.subLatest(pid).catch(() => null), api.photosAll ? api.photosAll(pid).catch(() => []) : [], api.issues(pid).catch(() => []), api.financeLatest(pid).catch(() => null)]);
    const ent = (await api.progressEntries(pid).catch(() => [])).filter(e => S.project.data_date && String(e.entered_at).slice(0, 10) > S.project.data_date).length;
    const nD = days.filter(inW).length, nR = dsr.filter(x => inW(x.day || x.content?.report_date)).length, nP = ph.filter(p => inW(p.taken_on)).length, wait = iss.filter(x => x.status === 'proposed').length;
    const L = [['#/progress', 'Construction progress', ent ? t('{n} site updates', { n: ent }) : t('No update yet'), ent > 0], ['#/daily', 'Daily manpower', t('{n} days entered', { n: nD }), nD >= 6], ['#/dsr', 'Daily site report', t('{n} issued', { n: nR }), nR >= 6],
      ['#/photos', 'Site photos', t('{n} this week', { n: nP }), nP >= 6], ['#/engineering', 'Submittal log', up ? t('Dated {d}', { d: fmt(up.log_date) }) : t('Not uploaded'), up && inW(up.log_date)],
      ['#/payments', 'Finance update', fin ? t('As of {d}', { d: fmt(fin.as_of) }) : t('Not uploaded'), !!fin], ['#/issues', 'Key issues', wait ? t('{n} waiting for your approval', { n: wait }) : t('Nothing waiting'), !wait]];
    const nOk = L.filter(x => x[3]).length;
    shell('Weekly update', `<div class="card"><div class="kvrow"><span>${t('Weekly report no.')}</span><b>${w.no}</b></div><div class="kvrow"><span>${t('Cut-off')}</span><b>${fmt(w.cut)}, 16:00</b></div><div class="kvrow"><span>${t('Inputs ready')}</span><b>${t('{a} of {n}', { a: nOk, n: L.length })}</b></div></div>
      <div class="hrows" style="margin-top:12px">${L.map(([h, l, s, ok]) => `<button class="trow" onclick="location.hash='${h}'"><span class="wk ${ok ? 'ok' : ''}">${ok ? '✓' : '!'}</span><span class="t">${t(l)}</span><span class="s ${ok ? 'done' : 'due'}">${s}</span></button>`).join('')}</div>
      <div id="optk"></div>
      <button class="btn block" style="margin-top:14px" onclick="location.hash='#/review'">${t('Next: review and approve')}</button>`, { back: true });
    openTasksBox(w.cut);
  }
  // 2.45.0 (Amer 27-Dec 15:00): one page to choose which report goes to the consultant; each line opens the existing ready email
  async function renderEmail() {
    if (!can('view_reports') && !can('review')) return renderHome();
    shell('Email to the consultant', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const pid = S.project.id, [ds, hs, reps] = await Promise.all([api.dailyReports(pid).catch(() => []), api.hseReports(pid).catch(() => []), loadReports()]);
    const wait = ds.filter(x => x.status !== 'signed' && x.file_path), h = hs[0], w = reps.filter(x => x.report_type === 'Weekly').sort((a, b) => b.data_date.localeCompare(a.data_date))[0], wk = can('view_commercial') || can('payments') || can('review'), n2 = w ? String(w.report_no ?? '').padStart(2, '0') : '';
    const L = [[I.crew, 'Daily site reports', wait.length ? t('{n} awaiting signature', { n: wait.length }) : t('None waiting for signature'), wait.length && ['#/dsr', '#dsmail']],
      [I.check, 'Weekly HSE report', h ? `${esc(h.report_no)} · ${fmt(h.cutoff)}` : t('Not issued yet'), h && ['#/makereports', `[data-hsem="${h.id}"]`]],
      ...(wk ? [[I.rep, 'Weekly report – High Management', w ? `${t('Report {n}', { n: n2 })} · ${fmt(w.data_date)}` : t('Not issued yet'), w && w.pptx_hm_path && ['#/overview?id=' + w.id, '[data-em="hm"]']],
        [I.chart, 'Weekly report – Detailed + dashboard', w ? `${t('Report {n}', { n: n2 })} · ${fmt(w.data_date)}` : t('Not issued yet'), w && (w.pptx_det_path || w.pdf_path) && ['#/overview?id=' + w.id, '[data-em="det"]']]] : [])];
    shell('Email to the consultant', `<p class="small muted" style="margin:0 2px 10px">${t('Choose the report. The app prepares the email with the file attached; you check it and send it from Outlook.')}</p>
      <div class="emls">${L.map(([ic, l, s, go], n) => `<button data-e="${n}" ${go ? '' : 'disabled'}><span class="ic">${ic}</span><span class="t">${t(l)}<em>${s}</em></span><span class="chev">›</span></button>`).join('')}</div>
      <p class="small muted" style="margin:12px 2px">${t('For an older report, open it from Issued reports, Daily site report or HSE reports and tap Email.')}</p>`, { back: true });
    $$('[data-e]').forEach(b => b.onclick = () => { const go = L[+b.dataset.e][3]; if (go) goClick(...go); });
  }
  const goClick = (h, sel) => { location.hash = h; let n = 0; const iv = setInterval(() => { const x = $('main ' + sel) || $(sel); if (x || ++n > 80) { clearInterval(iv); if (x) x.click(); } }, 100); };
  // 2.45.0: one "+ Add" button; only what the person may enter
  function addMenu() {
    const A = [];  const a = (ok, h, ic, l, sel) => { if (ok) A.push([h, ic, l, sel]); };
    a(can('daily') || isAdmin(), '#/daily', I.crew, 'Daily manpower'); a(can('site_progress') || isAdmin(), '#/progress', I.prog, 'Progress of an activity'); a(can('photos') || isAdmin(), '#/photos', I.cam, 'Site photos');
    a(can('daily') || isAdmin(), '#/pours', I.check, 'Concrete pour', '#padd'); a(can('po_dates') || canPlan(), '#/procurement', I.truck, 'Supplier', '#addsup'); a(can('po_dates') || canPlan(), '#/procurement', I.users, 'Subcontractor', '#addsub'); a(can('po_dates') || isAdmin(), '#/procurement', I.cart, 'LPO', '#addlpo'); a(can('delivery_notes') || isAdmin(), '#/procurement', I.doc, 'Delivery note', '#adddn');
    a(can('site_progress') || isAdmin(), '#/issues', I.info, 'Key issue', '#ni'); a(can('daily') || isAdmin(), '#/hselog', I.check, 'HSE record'); a(can('submittal_upload'), '#/submit', I.mail, 'Submittal to the consultant'); a(can('submittal_upload'), '#/engineering', I.doc, 'Submittal log'); a(canLetters(), '#/letters', I.mail, 'Letter', '#ladd'); a(can('payments') && !isAdmin(), '#/payments', I.money, 'Finance update');
    sheet(`<h2 style="margin:0 0 10px">${t('What do you want to add?')}</h2><div class="addgrid">${A.map(([h, ic, l], n) => `<button data-am="${n}"><span class="ic">${ic}</span>${t(l)}</button>`).join('')}</div>`, el => $$('[data-am]', el).forEach(b => b.onclick = () => { const [h, , , sel] = A[+b.dataset.am]; $$('.sheet-bg').forEach(x => x.remove());
      location.hash = h; if (sel) { let n = 0; const iv = setInterval(() => { const x = $('main ' + sel) || $(sel); if (x || ++n > 60) { clearInterval(iv); if (x) x.tagName === 'TEXTAREA' ? x.focus() : x.click(); } }, 100); } }));
  }
  // 2.45.0: a row of option buttons shown as one drop-down; the buttons stay behind it, so the page logic does not change
  function selRow(host, defs) { if (!host) return;
    defs.forEach(([row, label]) => { if (!row) return; const bs = () => [...row.querySelectorAll('.chip')].filter(b => !b.id), l = document.createElement('label'); l.className = 'dd'; l.innerHTML = `<span>${t(label)}</span><select></select>`; const se = l.lastElementChild;
      const sync = () => { const B = bs(); const cur = B.findIndex(b => b.classList.contains('on')); se.innerHTML = (cur < 0 ? `<option value="-1">${t('Choose')}</option>` : '') + B.map((b, i) => `<option value="${i}">${esc(b.textContent.trim())}</option>`).join(''); se.value = String(cur); };
      se.onchange = () => { const b = bs()[+se.value]; if (b) b.click(); setTimeout(sync, 60); }; sync(); new MutationObserver(sync).observe(row, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); row.classList.add('ddsrc'); host.appendChild(l); }); }

  const logo = () => `<img class="logo" src="img/logo-dark.svg" alt="MABANI">`;

  // filters re-draw the page from the data already loaded (no "Loading…", no new download) and keep the scroll position
  const soft = async (fn) => { const y = window.scrollY; await fn(true); window.scrollTo(0, y); };
  // after a save or upload: the page reloads its data in the background and is re-drawn in place (no "Loading…" screen, same scroll position)
  const quiet = async (fn, ...a) => { const y = window.scrollY; S.quiet = true; try { await fn(...a); } finally { S.quiet = false; } window.scrollTo(0, y); };
  function shell(title, body, opts = {}) {
    const ld = body === `<div class="empty">${t('Loading…')}</div>`;
    if (ld && (S.quiet && $('main') || S.snapOn && S.snapOn === (location.hash.split('?')[0] || '#/overview'))) return;
    S.snapOn = null; $('#app').classList.remove('snap');
    const tabs = tabList();
    const cur = location.hash.split('?')[0] || '#/overview';
    const multi = S.projects.length > 1;
    $('#app').innerHTML = `
      <header class="topbar">
        <div class="brand" onclick="location.hash='#/home'" role="link" title="${t('Home')}">${logo()}<div class="co">${t('Rapid Building General Contracting (Mabani) L.L.C.')}</div></div>
        ${api.mode === 'demo' ? '<span class="demo-flag">DEMO</span>' : ''}
        ${S.project ? `<button class="bell-btn ${cur === '#/activity' ? 'on' : ''}" onclick="location.hash='#/activity'" aria-label="${t('Activity')}" title="${t('Activity')}">${I.bell}<span class="bell-n" ${S.unread ? '' : 'hidden'}>${S.unread > 99 ? '99+' : S.unread || ''}</span></button>` : ''}
        <button class="me-btn" onclick="location.hash='#/account'" aria-label="${t('Account')}" title="${t('Account')}">${I.user}</button>
        ${S.project ? `<button class="proj ${multi ? 'multi' : ''}" ${multi ? 'id="projsw"' : `onclick="location.hash='#/project'"`}><b>${esc(S.project.code)}</b><span>${esc((S.project.name || '').split(' with ')[0])}</span>${multi ? I.swap : ''}</button>` : ''}
      </header>
      ${title ? `<div class="subbar"><div class="row">${opts.back ? `<button class="back" onclick="history.back()" aria-label="${t('Back')}">${I.chev}</button>` : ''}<h1>${t(title)}</h1>${opts.right || ''}</div></div>` : ''}
      <main>${stepBar(cur)}${repTabs(cur)}${body}${S.me && cur !== '#/problems' ? `<div class="prl"><button type="button" class="linkbtn" id="prb">${t('Report a problem')}</button></div>` : ''}</main>
      <nav class="tabs">${tabs.map(([h, l, ic]) => `<button class="${cur.startsWith(h) ? 'on' : ''}" onclick="location.hash='${h}'">${ic}<span>${t(l)}</span></button>`).join('')}</nav>`;
    if (multi) $('#projsw').onclick = projectSwitcher; if ($('#prb')) $('#prb').onclick = problemForm;
    if (cur !== '#/activity') refreshBell();
  }

  // ------------------------------------------------------------ activity feed (in-app notifications)
  const FEED = {
    daily: [I.crew, '{by} entered daily manpower for {d}'],
    progress: [I.prog, '{by} submitted progress for {n} activities', '{by} submitted progress for 1 activity'],
    returned: [I.prog, '{by} returned {n} progress entries to {to}', '{by} returned 1 progress entry to {to}'],
    approved: [I.check, '{by} approved the {no} P6 update'],
    photos: [I.cam, '{by} uploaded {n} site photos', '{by} uploaded 1 site photo'],
    log: [I.doc, '{by} uploaded the engineering log ({d})'],
    lpo: [I.cart, '{by} added {n} purchase orders', '{by} added 1 purchase order'],
    po: [I.cart, '{by} entered PO dates for {n} items', '{by} entered the PO date for 1 item'],
    dn: [I.truck, '{by} added {n} delivery notes', '{by} added 1 delivery note'],
    finance: [I.money, '{by} uploaded the finance update (as of {d})'],
    hse: [I.rep, '{by} issued HSE report {no}'],
    dsr: [I.rep, '{by} issued daily site report {no}'], dsrsigned: [I.check, 'Daily site report {no} signed by the consultant'], dsrback: [I.info, ''], subdl: [I.doc, ''], subdue: [I.info, ''],
    report: [I.donut, '{by} published the {no} report', '{by} published {n} reports'],
    issue: [I.info, '{by} raised {n} key issues', '{by} raised a key issue'],
    register: [I.doc, '{by} updated a project register'],
    card: [I.users, ''], item: [I.cart, ''], authority: [I.doc, ''], letter: [I.mail, ''], delay: [I.info, ''], risk: [I.info, ''],
  };
  function feedText(x) {
    if (x.items?.length && window.FeedText) { const l = window.FeedText.lines(x, isAr()).map(esc), by = `<b>${esc(x.info?.by || t('System'))}</b>`;      // 2.50.3: the real events of the line
      return l.length === 1 ? `${by}<div class="fev">${l[0]}</div>` : `${by}<ul class="fev">${l.slice(0, 6).map(s => `<li>${s}</li>`).join('')}</ul>${l.length > 6 ? `<details class="fev"><summary>${t('{n} more', { n: l.length - 6 })}</summary><ul>${l.slice(6).map(s => `<li>${s}</li>`).join('')}</ul></details>` : ''}`; }
    const f = FEED[x.kind] || [I.info, x.kind];
    const i = x.info || {}, n = x.n || 1;
    let tpl = f[1];
    if (x.kind === 'report') tpl = n > 1 ? f[2] : f[1];
    else if (f[2] && n === 1) tpl = f[2];
    return t(tpl, { by: `<b>${esc(i.by || t('System'))}</b>`, n, d: `<span class="nw">${fmt(i.d)}</span>`, no: esc(i.no || ''), to: esc(i.to || '') });
  }
  const timeAgo = iso => {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return t('just now'); if (m < 60) return t('{n} min ago', { n: m });
    const h = Math.round(m / 60); if (h < 24) return t('{n} h ago', { n: h });
    return fmt(new Date(new Date(iso).getTime() + 4 * 3600e3).toISOString().slice(0, 10)) + ' ' + new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
  };
  function paintBell() {
    const b = $('.bell-n'); if (!b) return;
    b.textContent = S.unread > 99 ? '99+' : (S.unread || ''); b.hidden = !S.unread;
    try { if (navigator.setAppBadge) S.unread ? navigator.setAppBadge(S.unread) : navigator.clearAppBadge(); } catch (e) {}
  }
  let bellBusy = false;
  async function refreshBell() {
    if (!S.project || !S.me || bellBusy) return; bellBusy = true;
    try { S.unread = await api.feedUnread(S.project.id, S.me.feed_seen_at || S.me.created_at || '2026-01-01', S.me.id); paintBell(); loadNew(true).catch(() => {}); }
    catch (e) { console.warn('feed', e); } finally { bellBusy = false; }
  }
  // phone alerts already shown by the system: close them when the app is opened (Android counts them on the app icon)
  async function clearShownAlerts() { try { const reg = await navigator.serviceWorker?.getRegistration(); (await reg?.getNotifications?.() || []).forEach(n => n.close()); } catch (e) {} }
  setInterval(() => { if (document.visibilityState === 'visible') refreshBell(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refreshBell(); clearShownAlerts(); } });
  clearShownAlerts();

  // ---- 2.10.0: "new" red dots – per person, on all devices. A record is new when someone else changed it after I last opened it.
  const NW = { ch: new Map(), seen: new Map(), at: 0, pid: null };
  const nkey = (k, r) => k + '|' + r, tms = x => x ? Date.parse(x) || 0 : 0;
  async function loadNew(force) {
    if (!S.project || !S.me) return; if (!force && NW.pid === S.project.id && Date.now() - NW.at < 20000) return;
    const pid = S.project.id, [c, s] = await Promise.all([api.changes(pid).catch(() => []), api.seen(pid).catch(() => [])]);
    if (S.project?.id !== pid) return;
    NW.ch = new Map(c.map(x => [nkey(x.kind, x.ref), { k: x.kind, r: x.ref, by: x.actor, at: tms(x.at) }])); NW.seen = new Map(s.map(x => [nkey(x.kind, x.ref), tms(x.seen_at)])); NW.at = Date.now(); NW.pid = pid;
  }
  const isNew = (k, r) => { const c = NW.ch.get(nkey(k, r)); if (!c || !S.me || c.by === S.me.id) return false; return Math.max(NW.seen.get(nkey(k, r)) || 0, NW.seen.get(nkey(k, '*')) || 0) < c.at; };
  const newCount = kinds => { let n = 0; NW.ch.forEach(c => { if (kinds.includes(c.k) && isNew(c.k, c.r)) n++; }); return n; };
  const ndot = on => on ? `<i class="ndot" title="${t('New')}"></i>` : '';
  const nbadge = on => on ? `<span class="nnew">${t('New')}</span>` : '';   // inside a card: a readable label on the new rows
  function markSeen(rows) {
    rows = rows.filter(([k, r]) => r === '*' ? newCount([k]) : isNew(k, r)); if (!rows.length || !S.project) return;
    const now = Date.now(); NW.touched = true; rows.forEach(([k, r]) => NW.seen.set(nkey(k, r), now)); api.markSeen(S.project.id, rows).catch(e => console.warn('seen', e));
  }
  // which "new" kinds each Home tile and page stands for; pages in AUTO count as seen once opened
  const NEWK = { '#/procurement': ['lpo', 'dn', 'item', 'sup'], '#/engineering': ['sub', 'log'], '#/photos': ['photo'], '#/gallery': ['photo'], '#/daily': ['daily'], '#/issues': ['issue'], '#/makereports': ['hse'], '#/dsr': ['dsr'],
    '#/payments': ['fin'], '#/reports': ['report'], '#/authorities': ['reg'], '#/review': ['prog'] };
  const AUTO = ['#/photos', '#/gallery', '#/daily', '#/dsr', '#/makereports', '#/payments', '#/reports', '#/authorities', '#/review'];
  // opened from a notification or the Activity list: bring the first new thing into view
  function goToNew() { const x = $('main .ndot'); if (!x) return; const row = x.closest('.item, .pib, details, .tile') || x; row.scrollIntoView({ block: 'center', behavior: 'smooth' }); row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 2600); }
  const newBar = (kinds, onlyKey) => { const n = newCount(kinds); return n ? `<div class="newbar"><span>${ndot(true)} ${t('{n} new since you last looked', { n })}</span>${onlyKey ? `<button class="chip ${S[onlyKey] ? 'on' : ''}" id="nonly">${t('Show only new')}</button>` : ''}<button class="chip" id="nall">${t('Mark all as seen')}</button></div>` : ''; };
  function bindNewBar(kinds, onlyKey, again) { if ($('#nall')) $('#nall').onclick = () => { markSeen(kinds.map(k => [k, '*'])); if (onlyKey) S[onlyKey] = false; again(); };
    if ($('#nonly')) $('#nonly').onclick = () => { S[onlyKey] = !S[onlyKey]; again(); }; }

  async function renderActivity() {
    shell('Activity', `<div class="card muted">${t('Loading…')}</div>`);
    const rows = await api.feed(S.project.id);
    const seen = S.me.feed_seen_at || '2026-01-01';
    const now = new Date().toISOString();
    S.me.feed_seen_at = now; S.unread = 0; paintBell();
    api.updateMe({ feed_seen_at: now }).catch(e => console.warn(e));
    const dayOf = iso => new Date(new Date(iso).getTime() + 4 * 3600e3).toISOString().slice(0, 10);
    const groups = [];
    rows.forEach(x => { const d = dayOf(x.updated_at); let g = groups[groups.length - 1]; if (!g || g.d !== d) groups.push(g = { d, items: [] }); g.items.push(x); });
    const label = d => d === today() ? t('Today') : d === addDays(today(), -1) ? t('Yesterday') : fmt(d);
    $('main').innerHTML = rows.length ? groups.map(g => `<div class="feed-day">${label(g.d)}</div>
      <div class="list feed">${g.items.map(x => `<div class="item ${x.updated_at > seen && x.actor !== S.me.id ? 'new' : ''}" ${x.link ? `data-go="${esc(x.link)}"` : ''}>
        <span class="fic">${(FEED[x.kind] || [I.info])[0]}</span>
        <div class="main"><div class="nm">${feedText(x)}</div><div class="meta">${timeAgo(x.updated_at)}</div></div>${x.link ? `<span class="chev">${I.chev}</span>` : ''}</div>`).join('')}</div>`).join('')
      + `<p class="small muted" style="margin-top:12px">${t('Shows the latest 80 updates in this project. Your own updates are not counted on the bell.')}</p>`
      : `<div class="card">${t('No activity yet.')}</div>`;
    $$('[data-go]').forEach(el => el.onclick = () => { S.goNew = true; location.hash = el.dataset.go === '#/delivery' ? '#/procurement' : el.dataset.go; });
    if (!(await currentSub().catch(() => null))) $('main').insertAdjacentHTML('afterbegin', `<div class="card" style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><div style="flex:1" class="small">${t('Get these updates as alerts on this phone, even when the app is closed.')}</div><button class="btn" style="flex:none" onclick="location.hash='#/settings'">${t('Turn on')}</button></div>`);
  }
  function projectSwitcher() {
    sheet(`<button class="btn block" id="pinfo" style="margin:6px 0 14px">${t('Project information')}: ${esc(S.project.code)}</button><h2>${t('My projects')}</h2><div class="list" style="margin-top:12px">${S.projects.map(p => `
      <div class="item" data-p="${p.id}"><div class="main"><div class="nm">${esc(p.code)} – ${esc(p.name)}</div>
      <div class="meta">${esc(t(accessFor(p.id)?.preset || (isAdmin() ? 'Administrator' : '')))}</div></div>${p.id === S.project.id ? `<span class="badge ok">${t('Current')}</span>` : ''}</div>`).join('')}</div>`,
      (el, close) => { $('#pinfo', el).onclick = () => { close(); location.hash = '#/project'; }; $$('[data-p]', el).forEach(r => r.onclick = () => { close(); if (r.dataset.p !== S.project.id) openProject(S.projects.find(p => p.id === r.dataset.p)); }); });
  }

  async function loadActs(force) {
    if (!S.acts || force) {
      const [acts, entries] = await Promise.all([api.activities(S.project.id, ['Construction']), can('site_progress') ? api.progressEntries(S.project.id) : []]);
      S.acts = acts; S.entries = entries;
    }
    const last = {}; for (const e of S.entries) last[e.activity_id] = e;
    const td = today();
    return S.acts.map(a => {
      const p6pct = a.status === 'Complete' ? 100 : a.status === 'In Progress' && a.orig_dur ? Math.max(0, Math.round((a.orig_dur - a.rem_dur) / a.orig_dur * 100)) : 0;
      const e = last[a.activity_id];
      const pct = e ? +e.pct : p6pct;
      const started = e ? !!e.act_start : !!a.act_start;
      const done = e ? +e.pct === 100 : a.status === 'Complete';
      const lateStart = !started && a.bl_start && a.bl_start <= td;
      const lateFinish = !done && a.bl_finish && a.bl_finish < td;
      return { ...a, p6pct, pct, entry: e, started, done, late: lateStart || lateFinish, lateWhy: lateStart ? 'Start overdue' : lateFinish ? 'Finish overdue' : '' };
    });
  }

  // ------------------------------------------------------------ SIGN IN
  function langToggle() { return `<button class="lang-btn" id="lang">${isAr() ? 'English' : 'العربية'}</button>`; }
  function bindLang(after) { const b = $('#lang'); if (b) b.onclick = async () => { window.I18N.setLang(isAr() ? 'en' : 'ar'); if (S.me) { try { await api.updateMe({ language: window.I18N.lang }); } catch (e) {} } after(); }; }

  function renderLogin() {
    const demo = api.mode === 'demo';
    $('#app').innerHTML = `
      <div class="login">
        <div class="login-head">${logo()}<div class="co">${t('Rapid Building General Contracting (Mabani) L.L.C.')}</div>${langToggle()}</div>
        <div class="login-body">
          <h1>${t('Projects Monitoring and Control System')}</h1>
          ${demo ? `<p class="muted small">${t('Review version with P241 data. Nothing is saved to the live system.')}</p>
            <h3 style="margin:14px 0 8px">${t('Demo – sign in as')}</h3>
            <div class="demo-users">${api.users_list.map(u => `<button class="btn ghost block" data-u="${u.id}">${esc(u.known_as)} <span class="muted small">· ${esc(u.designation)}</span></button>`).join('')}</div>`
          : `<form id="lf" class="card">
            <div class="field"><label>${t('Work email')}</label><input class="input" type="email" name="email" autocomplete="username" required dir="ltr"></div>
            <div class="field"><label>${t('Password')}</label><input class="input" type="password" name="password" autocomplete="current-password" required dir="ltr"></div>
            <button class="btn block">${t('Sign in')}</button>
            <p class="small muted" style="margin:14px 0 0">${CFG.emailEnabled ? `<a href="#" id="fp">${t('Forgot password')}</a>` : t('Forgot your password? Contact the administrator.')}<br>${t('Accounts are created by the administrator.')}</p>
          </form>`}
        </div>
      </div>`;
    bindLang(renderLogin);
    if (demo) $$('[data-u]').forEach(b => b.onclick = async () => { await api.signIn(b.dataset.u); boot(); });
    else {
      $('#lf').onsubmit = async e => {
        e.preventDefault(); const f = new FormData(e.target);
        try { await api.signIn(f.get('email').trim(), f.get('password')); boot(); } catch (err) { toast(err.message, true); }
      };
      const fp = $('#fp'); if (fp) fp.onclick = async e => {
        e.preventDefault(); const em = $('[name=email]').value.trim(); if (!em) return toast(t('Work email'), true);
        try { await api.resetPassword(em); toast(t('Password reset email sent')); } catch (err) { toast(err.message, true); }
      };
    }
  }

  function passwordForm(title, intro, onDone) {
    return [`<h2>${t(title)}</h2>${intro ? `<p class="muted small">${t(intro)}</p>` : ''}
      <form id="pwf"><div class="field"><label>${t('New password')}</label><input class="input" type="password" name="p1" minlength="8" required dir="ltr" autocomplete="new-password"><div class="hint">${t('At least 8 characters.')}</div></div>
      <div class="field"><label>${t('Confirm password')}</label><input class="input" type="password" name="p2" required dir="ltr" autocomplete="new-password"></div>
      <div class="err" id="pwe"></div><button class="btn block">${t('Save')}</button></form>`,
      root => { $('#pwf', root).onsubmit = async e => {
        e.preventDefault(); const f = new FormData(e.target);
        if (f.get('p1').length < 8) return $('#pwe', root).textContent = t('At least 8 characters.');
        if (f.get('p1') !== f.get('p2')) return $('#pwe', root).textContent = t('Passwords do not match.');
        try { await api.setPassword(f.get('p1')); toast(t('Password changed')); onDone(); } catch (err) { $('#pwe', root).textContent = err.message; }
      }; }];
  }
  function renderForcePassword() {
    const [html, bind] = passwordForm('Set your password', 'Please choose your own password to continue.', () => { S.me.must_change_password = false; route(); });
    $('#app').innerHTML = `<div class="login"><div class="login-head">${logo()}<div class="co">${t('Rapid Building General Contracting (Mabani) L.L.C.')}</div></div><div class="login-body"><div class="card">${html}</div></div></div>`;
    bind($('#app'));
  }

  // ------------------------------------------------------------ HOME
  async function renderHome() {
    const d = new Date(), h = d.getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const dateTxt = d.toLocaleDateString(isAr() ? 'ar-AE-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    // 2.25.2 (Amer 20-Dec 13:48): Construction progress and Key issues are under Site, Procurement under Documents
    // 2.25.0 (Amer 20-Dec): six hubs – Progress · Site · HSE · Commercial · Documents · Reports – and a personal "Today" strip on top:
    // the person's own entries for the day and anything with a count waiting. Every tile also stays in its hub. Users & permissions is on the Account page.
    const tiles = [];
    const ns = s => `<span class="s">${t(s)}</span>`;
    const T = (g, h, ic, tt, sub, mineTask) => tiles.push({ g, h, ic, tt, sub, mine: !!mineTask });
    const mine = k => can(k) && !isAdmin();
    const seeProg = can('site_progress') || can('view_progress');
    let acts = [], days = [];
    const pid0 = S.project.id, rv0 = can('review');
    let live = {};
    const liveP = Promise.all([
      rv0 || can('site_progress') ? api.issues(pid0).then(l => { live.issuesWaiting = l.filter(x => x.status === 'proposed').length; live.issuesOpen = l.filter(x => x.status === 'active').length; }).catch(() => {}) : null,
      can('submittal_upload') || can('view_status') ? Promise.all([api.subLatest(pid0), api.subItems(pid0), api.subsDoneInP6(pid0)]).then(([u, items, done]) => { if (!u) return; const d = new Set(done), asAt = u.log_date || today();
        live.qaOpen = ['ncr', 'sor'].reduce((n, k) => n + (u.data?.qa?.[k] || []).filter(x => x.open).length, 0); live.engOverdue = new Set(items.filter(i => (i.extra?.kind || 'submittal') !== 'inspection' && i.status === 'NS' && !d.has(i.sub_activity_id) && i.extra?.planned_submission && i.extra.planned_submission < asAt).map(i => i.log_name + '|' + (i.ref || '#' + i.sn))).size; }).catch(() => {}) : null,
      can('daily') || isAdmin() ? api.dailyReports(pid0).then(async l => { const C = await siteCal().catch(() => null), pd = C ? prevWd(C, today()) : null; live.dsrToday = l.some(r => r.content?.report_date === today() || r.day === pd || r.day === today()); }).catch(() => {}) : null,
      api.pours ? api.pours(pid0).then(l => { live.cubes = l.filter(x => cubeDue(x).some(c => c.late)).length; }).catch(() => {}) : null,
      api.letters(pid0).then(l => { live.letters = l.filter(x => { const z = letterState(x, l); return z.s === 'wait' && (z.us || z.late); }).length; live.letOk = true; }).catch(() => {}),
      loadChecks().then(r => { live.checks = r.open.length; }).catch(() => {}),
      api.registers(pid0).then(R => { if (R.authority && window.Registers) live.nocOverdue = window.Registers.nocRows(R.authority.data, addDays(today(), -7), today()).filter(r => r.overdue).length; }).catch(() => {}) ]);
    if (can('daily') || seeProg) [acts, days] = await Promise.all([seeProg ? loadActs() : [], (can('daily') || seeProg) ? api.dailyDays(S.project.id).catch(() => []) : []]);
    await liveP;
    const cnt = (n, txt, cls = 'due') => n ? `<span class="s ${cls}">${t(txt, { n })}</span>` : null;
    if (can('daily') || seeProg) T('site', '#/daily', I.crew, 'Daily manpower', days.includes(workDay()) ? `<span class="s done">${t('✓ Entered today')}</span>` : mine('daily') ? `<span class="s due">${t('Due today')}</span>` : ns('Not entered yet today'), mine('daily'));
    if (seeProg) { const late = acts.filter(a => a.late).length, inprog = acts.filter(a => a.started && !a.done).length;
      T('prog', '#/progress', I.prog, 'Construction progress', `<span class="s">${t('{n} in progress', { n: inprog })}${late ? ` · <b style="color:var(--late)">${t('{n} late', { n: late })}</b>` : ''}</span>`, mine('site_progress')); }
    if (seeProg || can('po_dates') || can('submittal_upload') || can('review')) { T('prog', '#/ahead', I.info, 'Next six weeks', ns('What the site needs, and who must act')); T('prog', '#/rates', I.prog, 'Rates and lead time', ns('Our real pace, and days from LPO to delivery')); }
    if (can('review') && S.ahChk !== pid0) { S.ahChk = pid0; setTimeout(() => aheadGet().catch(e => console.warn('ahead', e)), 4000); }
    T('prog', '#/model', I.cube, '3D model', ns('Model coloured by P6 progress'));
    if (can('daily') || can('view_progress') || can('view_reports')) T('site', '#/pours', I.check, 'Concrete casting register', cnt(live.cubes, '{n} cube results due') || ns('Pours, quantities and cube tests'));
    if (can('photos')) T('site', '#/photos', I.cam, 'Site photos', ns('Upload today’s photos'), mine('photos'));
    else if (can('view_progress')) T('site', '#/gallery', I.cam, 'Site photos', ns('View and download'));
    if (can('daily') || isAdmin()) T('site', '#/closeday', I.check, 'Close my day', ns('The five things of the day on one page'));
    if (can('daily') || isAdmin()) T('site', '#/dsr', I.rep, 'Daily site report', live.dsrToday ? `<span class="s done">${t('✓ Issued today')}</span>` : mine('daily') ? `<span class="s due">${t('Issue today’s report')}</span>` : ns('Signed by contractor and consultant'), mine('daily'));
    else if (can('view_progress') || can('view_reports')) T('site', '#/dsr', I.rep, 'Daily site reports', ns('Signed daily reports'));
    if (can('daily') || isAdmin() || can('view_progress') || can('view_reports')) T('site', '#/weather', I.sun, 'Weather register', ns('Daily site weather'));
    if (can('daily') || isAdmin() || can('view_reports')) T('site', '#/hselog', I.check, 'HSE log', ns('Incidents, observations, toolbox talks'), mine('daily'));
    if (can('daily') || isAdmin()) T('site', '#/makereports', I.rep, 'HSE reports', ns('Weekly HSE report'), mine('daily'));
    else if (can('view_reports')) T('site', '#/makereports', I.rep, 'HSE reports', ns('Issued weekly HSE reports'));
    if (can('submittal_upload') || can('view_status')) T('doc', '#/engineering', I.doc, 'Engineering', cnt(live.engOverdue, '{n} not submitted by the baseline date') || ns(mine('submittal_upload') ? 'Upload the updated log' : 'Submittals and approvals'), mine('submittal_upload'));
    if (can('submittal_upload') || can('view_status')) T('doc', '#/submit', I.doc, 'Submittals', ns(mine('submittal_upload') ? 'Send to the consultant and follow the reply' : 'Forms and replies of the consultant'), mine('submittal_upload'));
    if (live.letOk) T('doc', '#/letters', I.mail, 'Correspondence', cnt(live.letters, '{n} waiting for a reply') || ns('Letters in and out, and who has not replied'), can('submittal_upload') && !isAdmin() && live.letters > 0);
    if (live.checks) T('doc', '#/checks', I.check, 'Entries to check', cnt(live.checks, '{n} to check'), true);
    T('com', '#/boq', I.doc, 'BOQ', ns('Bills, quantities, rates – linked to procurement'));
    if (can('submittal_upload') || can('view_status')) T('doc', '#/qaqc', I.check, 'QA/QC', cnt(live.qaOpen, '{n} NCR / SOR open') || ns('WIR, MIR, NCR and SOR'));
    if (can('po_dates') || can('delivery_notes') || can('view_status')) T('com', '#/procurement', I.cart, 'Procurement', ns(mine('po_dates') || mine('delivery_notes') ? 'LPOs and delivery notes' : 'LPOs and deliveries'), mine('po_dates') || mine('delivery_notes'));
    if (can('payments') || isAdmin() || can('view_commercial')) T('com', '#/payments', I.money, 'Payments', ns(mine('payments') ? 'Upload finance file' : 'Finance updates'), mine('payments'));
    T('prog', '#/overview', I.donut, 'Project overview', ns('Latest issued update'));
    if (can('view_reports')) { T('rep', '#/reports', I.rep, 'Issued reports', ns('Weekly, monthly and compare')); }
    if (can('review')) { const since = (S.entries || []).filter(e => S.project.data_date && String(e.entered_at).slice(0, 10) > S.project.data_date).length;
      T('prog', '#/review', I.check, 'Review & approve', cnt(since, '{n} site updates since the last P6 update', 'info') || ns('Weekly P6 update')); }
    if (can('review')) T('rep', '#/issue', I.rep, 'Issue the report', ns('PDF, Excel backup and Overview'));
    if (can('authority') || can('review')) T('doc', '#/authorities', I.doc, 'Authorities', cnt(live.nocOverdue, '{n} NOC / permit stages overdue') || ns('Upload the Authority Matrix'), mine('authority'));
    else T('doc', '#/authorities', I.doc, 'Authorities', cnt(live.nocOverdue, '{n} NOC / permit stages overdue') || ns('NOC / permits – download the matrix'));
    if (can('site_progress') || can('review') || can('view_progress')) T('prog', '#/issues', I.info, 'Key issues', cnt(rv0 ? live.issuesWaiting : 0, '{n} waiting for your approval') || cnt(live.issuesOpen, '{n} open', 'info') || ns(mine('site_progress') ? 'Raise issues for the report' : can('review') ? 'Issues and risks' : 'Raised by the site'), mine('site_progress'));
    if (isAdmin()) T('prog', '#/admin/import', I.upload, 'Programme (P6)', ns('Import XER'));
    if (can('view_reports') || can('review')) T('rep', '#/email', I.mail, 'Email to the consultant', ns('Daily, HSE or weekly report'), can('submittal_upload') && !isAdmin());
    if (S.hasProg === false) tiles.forEach(x => { if (NEEDS_BASE[x.h]) { x.sub = ns('Waits for the baseline'); x.mine = false; } });      // 2.44.0
    const GROUPS = [['prog', 'Progress'], ['site', 'Site and HSE'], ['doc', 'Documents'], ['com', 'Commercial', 'الشؤون المالية'], ['rep', 'Reports']];   // 3rd item: Arabic for the hub name where the dictionary word means something else
    const tileHtml = x => { const n = NEWK[x.h] ? newCount(NEWK[x.h]) : 0;
      return `<button class="tile" onclick="location.hash='${x.h}'">${n ? `<b class="tdot" title="${t('{n} new', { n })}">${n > 99 ? '99+' : n}</b>` : ''}<div class="ic">${x.ic}</div><div class="t">${t(x.tt)}</div>${x.sub}</button>`; };
    // Today: due first, then counts waiting, then the person's own entries not done yet, then the ones done
    const rank = x => /class="s due"/.test(x.sub) ? 0 : /class="s info"/.test(x.sub) ? 1 : /class="s done"/.test(x.sub) ? 3 : 2;
    const todayList = tiles.filter(x => (x.mine || (isAdmin() && rank(x) < 2)) && !(isAdmin() && ['#/review', '#/issue', '#/admin/import'].includes(x.h))).sort((a, b) => rank(a) - rank(b));
    const todayHtml = S.perms.length ? `<div class="today"><div class="thd"><h2>${t(isAdmin() ? 'Needs your attention' : 'Your tasks')}</h2>${['daily', 'photos', 'site_progress', 'delivery_notes', 'po_dates', 'submittal_upload', 'payments'].some(can) || isAdmin() ? `<button class="btn sm" id="hadd">+ ${t('Add')}</button>` : ''}</div>${todayList.length ? `<div class="trows">${todayList.map(x => `<button class="trow" onclick="location.hash='${x.h}'"><span class="ic">${x.ic}</span><span class="t">${t(x.tt)}</span>${x.sub}</button>`).join('')}</div>` : `<div class="small muted">${t('Nothing is waiting for you today.')}</div>`}</div>` : '';
    const WEEK = ['#/review', '#/issue', '#/admin/import'];
    const hk = 'pc-hg-' + S.me.id; let open = null; try { open = JSON.parse(localStorage.getItem(hk)); } catch (e) {}
    if (!Array.isArray(open)) open = isAdmin() || can('daily') || can('site_progress') ? [] : can('submittal_upload') ? ['doc'] : can('po_dates') || can('delivery_notes') || can('payments') ? ['com'] : ['prog'];
    const rowHtml = x => { const n = NEWK[x.h] ? newCount(NEWK[x.h]) : 0; return `<button class="trow" data-s="${esc((t(x.tt) + ' ' + x.tt).toLowerCase())}" onclick="location.hash='${x.h}'"><span class="ic">${x.ic}</span><span class="t">${t(x.tt)}</span>${n ? `<b class="nb">${n > 99 ? '99+' : n}</b>` : ''}${/class="s (due|info|done)"|var\(--late\)/.test(x.sub) ? x.sub : ''}<span class="chev">›</span></button>`; };
    const NM = isAdmin() ? tiles.filter(x => !WEEK.includes(x.h)) : tiles;
    const groupsHtml = GROUPS.map(([g, l, ar]) => { const list = NM.filter(x => x.g === g); if (!list.length) return ''; const due = list.filter(x => /class="s due"/.test(x.sub)).length, nw = list.reduce((a, x) => a + (NEWK[x.h] ? newCount(NEWK[x.h]) : 0), 0);
      return `<details class="hacc" data-g="${g}" ${open.includes(g) ? 'open' : ''}><summary><span class="t">${isAr() && ar ? ar : t(l)}</span>${due ? `<span class="s due">${due === 1 ? t('1 needs attention') : t('{n} need attention', { n: due })}</span>` : ''}${nw ? `<b class="nb">${nw > 99 ? '99+' : nw}</b>` : ''}<span class="cnt">${list.length}</span><i class="car"></i></summary><div class="hrows">${list.map(rowHtml).join('')}</div></details>`; }).join('');
    const wk = isAdmin() && S.hasProg !== false ? await weekState().catch(() => null) : null, step = wk ? wk.done.indexOf(false) : -1;
    const weekHtml = wk ? `<div class="card wkc"><div class="kvrow"><b>${t('Weekly report {n}', { n: wk.no })}</b><span class="small muted">${t('Cut-off')} ${fmt(wk.cut)}</span></div><div class="wsteps in">${WSTEPS.map(([h, l], n) => `<button class="${n === step ? 'on' : ''} ${wk.done[n] ? 'ok' : ''}" onclick="location.hash='${h}'"><b>${wk.done[n] ? '✓' : n + 1}</b><span>${t(l)}</span></button>`).join('')}</div>${step >= 0 ? `<button class="btn block" onclick="location.hash='${WSTEPS[step][0]}'">${t('Continue: {s}', { s: t(WSTEPS[step][1]) })}</button>` : `<div class="s done">${t('✓ Report issued')}</div>`}</div>` : '';
    shell(null, `
      <div class="hello"><div class="date">${dateTxt}</div><h1>${t(greet)}، ${esc(displayName(S.me))}</h1>
      <div class="muted small">${esc(tp('job', S.me.designation || ''))}${S.access?.preset && S.access.preset !== S.me.designation ? ' · ' + t(S.access.preset) : ''}</div></div>
      ${!S.perms.length ? `<div class="card">${t('Your account is ready. The administrator will give you access to a project.')}</div>` : ''}
      ${S.hasProg === false ? noBaseCard() : ''}${can('daily') && !isAdmin() ? `<button class="btn block cdbtn" onclick="location.hash='#/closeday'">${I.check} ${t('Close my day')}</button>` : ''}${weekHtml}${todayHtml}${groupsHtml}${isAdmin() && window.Backup ? `<div class="card ${window.Backup.due() ? 'warn-card' : 'flat'}" id="bkc" style="margin-bottom:12px"><div class="kvrow"><span><b>${t('Backup to this computer')}</b><div class="small muted">${window.Backup.supported()
        ? (window.Backup.last() ? t('Last backup {d}', { d: fmt(window.Backup.last().slice(0, 10)) }) + (window.Backup.due() ? ' · ' + t('weekly backup due') : '') : t('No backup yet – choose a folder on this computer once.'))
        : t('Open the app in Chrome or Edge on your laptop to back up.')}</div><div class="small" id="bkst"></div></span>${window.Backup.supported() ? `<button class="btn ${window.Backup.due() ? '' : 'ghost'}" id="bkgo" style="flex:none">${t('Back up now')}</button>` : ''}</div></div>` : ''}`);
    $$('main .hacc').forEach(d => d.ontoggle = () => { try { localStorage.setItem(hk, JSON.stringify($$('main .hacc').filter(x => x.open).map(x => x.dataset.g))); } catch (e) {} });
    if ($('#hadd')) $('#hadd').onclick = addMenu;
    if ($('#bkgo')) $('#bkgo').onclick = async () => { const b = $('#bkgo'), st = $('#bkst'); b.disabled = true;
      try { const r = await window.Backup.run(api.sb, x => { st.textContent = x; });
        st.textContent = t('Done: {a} tables, {b} new files ({c} MB) in "{f}"', { a: r.tables, b: r.files, c: (r.bytes / 1048576).toFixed(1), f: r.folder }) + (r.skipped.length ? ' · ' + t('skipped: {s}', { s: r.skipped.join(', ') }) : '');
        toast(t('Backup complete')); b.classList.add('ghost'); $('#bkc').classList.remove('warn-card'); }
      catch (e) { st.textContent = e.name === 'AbortError' ? '' : e.message; } b.disabled = false; };
    setTimeout(() => alertCard().catch(() => {}), 600);
    if (!isAr()) { const h1 = $('.hello h1'); h1.textContent = h1.textContent.replace('،', ','); }
  }


  // ------------------------------------------------------------ multi-select filters (2.8.11): tap several options in a row; "All" clears the row.
  // Options in one row widen the list (either), different rows narrow it (and).
  const arr = v => Array.isArray(v) ? v : (v && v !== 'all' ? [v] : []);
  const isOn = (v, k) => (k === 'all' || k === '') ? !arr(v).length : arr(v).includes(k);
  const msel = (v, k, preset) => { if (k === 'all' || k === '') return []; let a = arr(v).slice(); if (preset && k !== preset && a.length === 1 && a[0] === preset) a = [];
    const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); return a; };
  // "When" row: events in this week (Mon–Sun, the week ending at the Sunday cut-off), last week or this month
  const winRange = w => { const td = today(), dow = new Date(td + 'T00:00:00Z').getUTCDay() || 7, mon = addDays(td, 1 - dow);
    return w === 'lw' ? [addDays(mon, -7), addDays(mon, -1)] : w === 'tm' ? [td.slice(0, 8) + '01', td] : [mon, td]; };
  const inWin = (d, w) => { if (!d) return false; const [a, b] = winRange(w); d = String(d).slice(0, 10); return d >= a && d <= b; };
  const evPass = (st, test) => !arr(st.ev).length || arr(st.ev).some(k => test(k, st.win || 'tw'));
  const whenRow = (st, events, attr) => `<div class="chips" style="margin:0 0 6px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('When:')}</span>${events.map(([k, l]) => `<button class="chip ${isOn(st.ev, k) ? 'on' : ''}" data-${attr}ev="${k}">${t(l)}</button>`).join('')}
      ${arr(st.ev).length ? `<span class="small muted" style="margin-inline:6px 2px">·</span>${[['tw', 'This week'], ['lw', 'Last week'], ['tm', 'This month']].map(([k, l]) => `<button class="chip ${(st.win || 'tw') === k ? 'on' : ''}" data-${attr}win="${k}">${t(l)}</button>`).join('')}` : ''}</div>`;
  const bindWhen = (st, attr, redraw) => { $$(`[data-${attr}ev]`).forEach(b => b.onclick = () => { st.ev = msel(st.ev, b.getAttribute(`data-${attr}ev`)); redraw(); });
    $$(`[data-${attr}win]`).forEach(b => b.onclick = () => { st.win = b.getAttribute(`data-${attr}win`); redraw(); }); };
  const revIn = (i, w, test) => (i.revisions || []).some(r => test(r, w));
  // phones (2.8.12): filter rows sit in a "Filters" panel that slides up; one line on the page shows the filters that are on (tap × to remove)
  const fPanel = (inner, n) => `<div class="fbar"><button class="chip fbtn" data-fopen><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>${t('Filters')}<span class="n fcount"></span></button><div class="fsum"></div></div>
    <div class="fbox"><div class="fbox-h"><b>${t('Filters')}</b><button class="fx" data-fclose aria-label="${t('Close')}">×</button></div>${inner}
      <button class="btn block fgo" data-fclose>${t('Show {n} results', { n })}</button></div><div class="fbg" data-fclose></div>`;
  const isAllChip = b => [...b.attributes].some(a => a.name.startsWith('data-') && !a.name.endsWith('win') && (a.value === '' || a.value === 'all'));
  function fillFsum() {
    $$('main .fbar').forEach(bar => { const box = bar.parentElement.querySelector('.fbox'); if (!box) return;
      const on = [...box.querySelectorAll('.chip.on, .seg button.on')].filter(b => !isAllChip(b)), real = on.filter(b => ![...b.attributes].some(a => a.name.endsWith('win')));
      const sig = on.map(b => b.textContent).join('|') + '#' + box.querySelectorAll('.chip.on').length; if (bar.dataset.sig === sig) return; bar.dataset.sig = sig;
      bar.querySelector('.fcount').textContent = real.length || '';
      const sum = bar.querySelector('.fsum'); sum.innerHTML = '';
      on.forEach(b => { const x = document.createElement('button'), lab = b.cloneNode(true); lab.querySelectorAll('.n').forEach(n => n.remove());
        const win = [...b.attributes].some(a => a.name.endsWith('win')); x.className = 'chip on fs'; x.textContent = lab.textContent.trim() + (win ? '' : ' ×');
        if (!win) x.onclick = () => b.click(); sum.appendChild(x); });
      if (real.length) { const c = document.createElement('button'); c.className = 'chip fs fclear'; c.textContent = t('Clear'); c.onclick = async () => { for (let n = 0; n < 20; n++) { const bx = $('main .fbox'); const b = bx && [...bx.querySelectorAll('.chip.on, .seg button.on')].find(x => !isAllChip(x) && ![...x.attributes].some(a => a.name.endsWith('win')));
          if (!b) break; b.click(); await new Promise(r => setTimeout(r, 150)); } }; sum.appendChild(c); } });
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-fopen]')) { document.body.classList.add('fopen'); }
    else if (e.target.closest && e.target.closest('[data-fclose]')) document.body.classList.remove('fopen'); });
  addEventListener('hashchange', () => document.body.classList.remove('fopen'));
  let fRaf = 0; new MutationObserver(() => { if (fRaf || !$('main .fbar')) return; fRaf = requestAnimationFrame(() => { fRaf = 0; fillFsum(); }); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  // discipline (2.8.13): Civil · Architectural · Mechanical · Electrical · Plumbing · Low Current (kept separate on P241) · MEP – general · General
  const DISCS = ['Civil', 'Architectural', 'Mechanical', 'Electrical', 'Plumbing', 'Low Current', 'MEP – general', 'General'];
  const discKw = x => { x = (x || '').toLowerCase();
    if (/low current|cctv|access control|public address|\bpa system|telephone|data network|\bbms\b|structured cabling/.test(x)) return 'Low Current';
    if (/fire fight|sprinkler|fire hose|fm.?200|hvac|duct|grille|diffuser|chiller|\bahu|\bfcu|\bvrf|damper|exhaust|ventilat|refrigerant|air outlet|split unit|fan\b|fans\b/.test(x)) return 'Mechanical';
    if (/sanitary|taps?\b|plumbing|drainage|drain\b|water|pump|tank|heater|manhole|gully|soil pipe|ppr|upvc|hdpe|valve/.test(x)) return 'Plumbing';
    if (/fire alarm|hassantuk|electric|light|wiring|cable|switch|socket|\bdb\b|panel|conduit|trunking|earthing|lightning|generator|transformer|busbar|smdb|mdb/.test(x)) return 'Electrical';
    if (/pil(e|ing)|reinforc|steel bar|rebar|concrete|ready.?mix|waterproof|membrane|formwork|excavat|backfill|structur|coupler|post.?tension|interlock|paving|kerb|asphalt|blockwork|block\b/.test(x)) return 'Civil';
    if (/marble|stone|tile|travertine|paint|terrazzo|granite|carpet|alumin|window|glaz|door|cladding|ceiling|gypsum|joinery|ironmongery|plaster|screed|skirting|railing|mosaic|calligraph|dome|wood/.test(x)) return 'Architectural';
    return null; };
  const discMap = d => { d = (d || '').toUpperCase().trim(); return !d ? null : /LOW CURRENT/.test(d) ? 'Low Current' : /^(CIVIL|STRUCTURAL)/.test(d) ? 'Civil' : /ARCHITECT/.test(d) ? 'Architectural'
    : /HVAC|MECHANICAL/.test(d) ? 'Mechanical' : /^ELECTRICAL$/.test(d) ? 'Electrical' : /^PLUMBING$/.test(d) ? 'Plumbing' : null; };
  // a submittal: its section in Roma's log, else its category, else words in the description; MIR takes its material's discipline
  const subDisc = (i, byRef) => { const x = i.extra || {};
    if (i.log_name === 'MIR Log' && byRef && byRef[x.category]) return byRef[x.category];
    const s = discMap(x.section) || discMap(x.category); if (s) return s;
    const k = discKw(i.description); if (k) return k;
    return /MEP|ELECTRICAL & PLUMBING|FF & FA/i.test((x.category || '') + ' ' + (x.section || '')) ? 'MEP – general' : 'General'; };
  // a procurement item: Civil / Architectural / Low Current as in the log; MEP split by its material approval, else by the material name
  const procDisc = r => { const d = discMap(r.discipline); if (d) return d;
    if (/MEP|MECH|ELEC|PLUMB/i.test(r.discipline || '')) { const s = [r.matSec, ...(r.subs || []).map(x => x.extra?.section)].map(discMap).find(v => ['Mechanical', 'Electrical', 'Plumbing', 'Low Current'].includes(v));
      return s || (k => ['Mechanical', 'Electrical', 'Plumbing', 'Low Current'].includes(k) ? k : null)(discKw(r.material)) || 'MEP – general'; }
    return discKw(r.material) || 'General'; };
  const discRow = (cur, list, attr) => { const have = DISCS.filter(d => list.some(x => x === d)); if (have.length < 2) return '';
    return `<div class="chips" style="margin-bottom:6px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('Discipline:')}</span><button class="chip ${isOn(cur, '') ? 'on' : ''}" data-${attr}="">${t('All')}</button>${have.map(d => `<button class="chip ${isOn(cur, d) ? 'on' : ''}" data-${attr}="${d}">${t(d)}<span class="n">${list.filter(x => x === d).length}</span></button>`).join('')}</div>`; };
  const anyOf = (v, test) => { const a = arr(v); return !a.length || a.some(test); };
  // ------------------------------------------------------------ "i" help tips (tap the small i for a short explanation)
  const TIPS = {
    ov_progress: 'Planned = progress the baseline programme expected by the data date. Actual = progress achieved in the approved P6 update. Both are weighted by physical weightage (the agreed weight of each activity in the baseline plan), not by cost. Variance = actual − planned. SPI = actual ÷ planned (above 1.00 = ahead). This period = progress planned / achieved in this week or month only.',
    ov_scurve: 'Cumulative planned (blue) and actual (green) progress. Bars = progress in each week (To date) or month (Full), left axis. Curves = cumulative, right axis.',
    ov_forecast: 'Finish date of the project completion milestone in the latest approved P6 update. Contract = completion date in the contract.',
    ov_slip: 'Forecast completion − contract completion, in calendar days. Late = after the contract date, ahead = before it.',
    ov_elapsed: 'Calendar days since commencement as a share of the contract duration.',
    ov_manpower: 'Average daily headcount on site in this period (Mabani + subcontractors) from the daily site entries. Planned = baseline manpower histogram for the month.',
    ov_pk: 'Progress of each work package, weighted by physical weightage. Planned = what the baseline expected by the data date. Actual = from the approved P6 update.',
    ov_ms: 'Plan = baseline finish date. Actual / Fcst = actual finish if achieved, otherwise the forecast from the latest P6 update. Slip = calendar days against the plan (− = ahead). Status: Achieved, Achieved late, On track, At risk.',
    eng_total: 'Submittals in the document controller\'s logs (documents, method statements, PQ, materials, shop drawings, samples), counted once per reference. MIR and WIR are under QA/QC.',
    eng_ab: 'Returned by the consultant with code A (approved) or B (approved as noted), plus items marked \'Not Required\' in the log (closed).',
    eng_ur: 'Submitted and waiting for the consultant\'s reply. The consultant has the review period of the contract (working days of the site calendar) to return it.',
    eng_c: 'Returned with code C – revise and resubmit.',
    eng_d: 'Returned with code D – rejected.',
    eng_overdue: 'Not submitted although the baseline submission date has passed (unless P6 already shows the submission complete), plus submittals with the consultant for longer than the review period. Counted once per reference.',
    qa_wir: 'Work Inspection Requests from the WIR Log: total, approved (code A or B), under review.',
    qa_mir: 'Material Inspection Requests from the MIR Log: total, approved (code A or B), under review.',
    qa_ncr: 'Non-Conformance Reports from the NCR Log sheet: total, closed, open. "Open past target" = still open after its target close-out date.',
    qa_sor: 'Site Observation Reports from the SOR Log sheet: total, closed, open. "Open past target" = still open after its target close-out date.',
    // 2.17.2 Procurement totals (Amer 18-Dec: short numbers, explanation behind the i)
    pr_ord: 'Items with a PO date (from an uploaded LPO, the subcontractor’s report or the procurement log) or already delivered, out of all procurement items.',
    pr_del: 'Items with a delivery date (from a delivery note, the subcontractor’s report or the procurement log), out of all procurement items.',
    pr_not: 'Items with no PO date and no delivery yet.',
    pr_ll: 'Long-lead items (marked in the procurement log) that are ordered, out of all long-lead items.',
    pr_sc: 'Items placed under a signed subcontract or supply agreement. They count as ordered when the subcontractor’s own LPO or reported order date is entered.',
    pr_lpo: 'LPO documents uploaded (subcontracts and supply agreements not included).',
    pr_scu: 'Signed subcontracts and supply agreements uploaded; "planned" = cards created before the agreement is signed.',
    pr_dn: 'Delivery notes uploaded by the site or procurement team.'
  };
  const tip = (k, cls = '', extra = '') => `<span class="tip ${cls}" role="button" tabindex="0" data-tip="${k}"${extra ? ` data-tipx="${esc(extra)}"` : ''} aria-label="${t('What is this?')}">i</span>`;
  const floatLine = (nSub, fl, nCon) => t('Now: {a} not submitted by the baseline date – {b} still have float in P6, {c} have no float{u}. {d} late with the consultant.',
    { a: nSub, b: fl.yes, c: fl.no, u: fl.unk ? t(', {n} with no float figure in P6', { n: fl.unk }) : '', d: nCon });
  const closeTip = () => $$('.tipbox').forEach(x => x.remove());
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-tip]');
    if (!b) { if (!e.target.closest || !e.target.closest('.tipbox')) closeTip(); return; }
    e.preventDefault(); e.stopPropagation();
    const was = document.querySelector('.tipbox[data-for="' + b.dataset.tip + '"]'); closeTip(); if (was) return;
    const box = document.createElement('div'); box.className = 'tipbox'; box.dataset.for = b.dataset.tip; box.setAttribute('role', 'tooltip');
    box.textContent = t(TIPS[b.dataset.tip] || '');
    if (b.dataset.tipx) { const x = document.createElement('div'); x.className = 'tipx'; x.textContent = b.dataset.tipx; box.appendChild(x); }
    document.body.appendChild(box);
    const r = b.getBoundingClientRect(), w = Math.min(280, innerWidth - 24); box.style.width = w + 'px';
    const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 12));
    let top = r.bottom + 8 + scrollY; if (r.bottom + 8 + box.offsetHeight > innerHeight - 70) top = r.top - 8 - box.offsetHeight + scrollY;
    box.style.left = left + 'px'; box.style.top = top + 'px';
  }, true);
  addEventListener('hashchange', closeTip);

  // ------------------------------------------------------------ OVERVIEW (latest issued report)
  const pctTxt = (v, d = 1) => v === null || v === undefined ? '–' : '⁦' + (v * 100).toFixed(d) + '%⁩';
  const aed = v => v === null || v === undefined ? '–' : '⁦AED ' + Math.round(v).toLocaleString('en-US') + '⁩';
  const ltr = s => '⁦' + s + '⁩';
  const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  const issuedName = (r, ext) => `${r.report_type} Progress Dashboard ${String(r.report_no ?? '').padStart(2, '0')}_${S.project.name}_CutOff_${fmt(r.data_date).replace(/[⁦⁩]/g, '').replace(/-(\d\d)$/, '-20$1')}.${ext}`;
  async function loadReports() { if (!S.reports || S.reportsFor !== S.project.id) { S.reports = await api.reports(S.project.id); S.reportsFor = S.project.id; } return S.reports; }

  function ring(planned, actual) {
    const C1 = 2 * Math.PI * 44, C2 = 2 * Math.PI * 30, c = v => Math.max(0, Math.min(1, v || 0));
    return `<svg class="ring" viewBox="0 0 104 104" aria-hidden="true">
      <circle cx="52" cy="52" r="44" class="trk" stroke-width="11"/><circle cx="52" cy="52" r="44" class="pl" stroke-width="11" stroke-dasharray="${(c(planned) * C1).toFixed(1)} ${C1.toFixed(1)}" transform="rotate(-90 52 52)"/>
      <circle cx="52" cy="52" r="30" class="trk" stroke-width="10"/><circle cx="52" cy="52" r="30" class="ac" stroke-width="10" stroke-dasharray="${(c(actual) * C2).toFixed(1)} ${C2.toFixed(1)}" transform="rotate(-90 52 52)"/>
      <text x="52" y="52" text-anchor="middle" class="big" direction="ltr">${actual === null ? '–' : (actual * 100).toFixed(1) + '%'}</text><text x="52" y="66" text-anchor="middle" class="lbl">${t('Actual')}</text></svg>`;
  }

  function sCurve(plan, act, dd, mode) {
    const W = 340, H = 220, L = 32, R = 34, T = 22, B = 24;
    const ms = d => new Date(d + 'T00:00:00').getTime();
    const t0 = ms(plan[0][0]), tEnd = ms(plan[plan.length - 1][0]), tDD = ms(dd);
    const t1 = mode === 'full' ? tEnd : Math.min(tEnd, tDD + 42 * 86400000);
    const pl = plan.filter(p => ms(p[0]) <= t1);
    const plAt = d => { let v = 0; for (const p of plan) { if (p[0] > d) break; v = p[1]; } return v; };
    const ymaxRaw = mode === 'full' ? 1 : Math.max(...pl.map(p => p[1]), ...act.map(a => a[1]), 0.01) * 1.12;
    const step = ymaxRaw > 0.5 ? 0.25 : ymaxRaw > 0.2 ? 0.1 : ymaxRaw > 0.08 ? 0.05 : 0.02, ymax = Math.min(1, Math.ceil(ymaxRaw / step) * step);
    const X = d => L + (ms(d) - t0) / (t1 - t0) * (W - L - R), Y = v => T + (1 - v / ymax) * (H - T - B);
    const line = pts => pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
    const area = pts => pts.length ? line(pts) + `L${X(pts[pts.length - 1][0]).toFixed(1)} ${Y(0)}L${X(pts[0][0]).toFixed(1)} ${Y(0)}Z` : '';
    // period bars (left axis): weekly in 'to date', monthly in 'full'
    const actAt = d => { if (!act.length || d < act[0][0]) return 0; let p = act[0]; for (const a of act) { if (a[0] > d) { const f = (ms(d) - ms(p[0])) / (ms(a[0]) - ms(p[0]) || 1); return p[1] + f * (a[1] - p[1]); } p = a; } return p[1]; };
    const isoD = tt => new Date(tt).toISOString().slice(0, 10);
    const periods = [];
    if (mode === 'full') { let m0 = new Date(t0); m0 = Date.UTC(m0.getUTCFullYear(), m0.getUTCMonth(), 1);
      for (let m1 = m0; m1 <= t1; ) { const n = new Date(m1); const m2 = Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1); periods.push([Math.max(m1, t0), Math.min(m2 - 864e5, t1)]); m1 = m2; } }
    else { let e = tDD; while (e - 6 * 864e5 > t0) e -= 7 * 864e5; for (; e <= t1 + 1; e += 7 * 864e5) periods.push([Math.max(t0, e - 6 * 864e5), e]); }
    const bars = periods.map(([a, b]) => { const s0 = isoD(a - 864e5), s1 = isoD(b); return { a, b, p: Math.max(0, plAt(s1) - plAt(s0)), ac: b <= tDD + 864e5 ? Math.max(0, actAt(s1) - actAt(s0)) : null }; });
    const bmaxRaw = Math.max(0.001, ...bars.map(x => Math.max(x.p, x.ac || 0))) * 1.15;
    const bstep = [0.0005, 0.001, 0.0025, 0.005, 0.01, 0.02, 0.025, 0.05, 0.1].find(v => bmaxRaw / v <= 4) || 0.1;
    const bmax = Math.ceil(bmaxRaw / bstep) * bstep;
    const YB = v => T + (1 - v / bmax) * (H - T - B);
    const bdec = bstep < 0.001 ? 2 : bstep < 0.01 ? 1 : 0;
    let grid = '';
    for (let v = step; v <= ymax + 1e-9; v += step) grid += `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="g"/><text x="${W - R + 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="start" class="ax">${Math.round(v * 100)}%</text>`;
    for (let v = bstep; v <= bmax + 1e-9; v += bstep) grid += `<text x="${L - 5}" y="${(YB(v) + 3).toFixed(1)}" text-anchor="end" class="ax axb">${(v * 100).toFixed(bdec)}%</text>`;
    grid += `<text x="${L - 5}" y="${T - 10}" text-anchor="end" class="axt">${isAr() ? t(mode === 'full' ? 'chart: Month' : 'chart: Week') : (mode === 'full' ? 'Month' : 'Week')}</text><text x="${W - R + 5}" y="${T - 10}" text-anchor="start" class="axt">${t('Cum.')}</text>`;
    const pw = (X(isoD(periods[0] ? periods[0][1] : t1)) - X(isoD(periods[0] ? periods[0][0] : t0))) || 6;
    const bw = Math.max(1.5, Math.min(9, (W - L - R) / Math.max(1, periods.length) * 0.36));
    const barsSvg = bars.map(x => { const cx = (X(isoD(x.a)) + X(isoD(x.b))) / 2;
      return `<rect x="${(cx - bw - 0.5).toFixed(1)}" y="${YB(x.p).toFixed(1)}" width="${bw.toFixed(1)}" height="${(YB(0) - YB(x.p)).toFixed(1)}" class="bp"/>` +
        (x.ac !== null ? `<rect x="${(cx + 0.5).toFixed(1)}" y="${YB(x.ac).toFixed(1)}" width="${bw.toFixed(1)}" height="${(YB(0) - YB(x.ac)).toFixed(1)}" class="ba"/>` : ''); }).join('');
    grid += `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" class="base"/>`;
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const months = []; let m = new Date(new Date(t0).getFullYear(), new Date(t0).getMonth() + 1, 1);
    while (m.getTime() <= t1) { months.push(new Date(m)); m = new Date(m.getFullYear(), m.getMonth() + 1, 1); }
    const every = Math.ceil(months.length / 6);
    const iso = mm => new Date(mm.getTime() - mm.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const xl = months.map((mm, i) => i % every ? '' : `<text x="${X(iso(mm)).toFixed(1)}" y="${H - 7}" text-anchor="middle" class="ax">${MON[mm.getMonth()]} ${String(mm.getFullYear()).slice(2)}</text>`).join('');
    const xd = X(dd), last = act[act.length - 1], pAt = plAt(dd);
    const tag = (x, y, txt, cls, up) => { const w = txt.length * 5.6 + 12, xx = Math.max(L, Math.min(x - w / 2, W - R - w)), yy = up ? y - 24 : y + 8;
      return `<g class="${cls}"><rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="16" rx="8"/><text x="${(xx + w / 2).toFixed(1)}" y="${(yy + 11.5).toFixed(1)}" text-anchor="middle">${txt}</text></g>`; };
    const aboveA = last && last[1] >= pAt;
    const noRoomBelow = Y(Math.min(pAt, last ? last[1] : pAt)) + 26 > Y(0);
    const tagA = last ? tag(X(last[0]), Y(Math.max(last[1], pAt)), (isAr() ? t('tag: Actual') : 'Actual') + ' \u2066' + (last[1] * 100).toFixed(1) + '%\u2069', 'tga', true) : '';
    const tagP = noRoomBelow ? tag(xd, Y(Math.max(last ? last[1] : 0, pAt)) - 20, (isAr() ? t('tag: Planned') : 'Planned') + ' \u2066' + (pAt * 100).toFixed(1) + '%\u2069', 'tgp', true)
                             : tag(xd, Y(pAt), (isAr() ? t('tag: Planned') : 'Planned') + ' \u2066' + (pAt * 100).toFixed(1) + '%\u2069', 'tgp', !aboveA);
    const tagA2 = noRoomBelow ? tagA : (last ? tag(X(last[0]), Y(last[1]), (isAr() ? t('tag: Actual') : 'Actual') + ' \u2066' + (last[1] * 100).toFixed(1) + '%\u2069', 'tga', aboveA) : '');
    return `<svg viewBox="0 0 ${W} ${H}" class="sc" role="img" aria-label="S-curve" direction="ltr">
      <defs><linearGradient id="scg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6DB5" stop-opacity=".14"/><stop offset="1" stop-color="#2F6DB5" stop-opacity="0"/></linearGradient></defs>
      ${grid}${xl}
      ${barsSvg}
      <path d="${area(pl)}" fill="url(#scg)"/>
      <path d="${line(pl)}" class="pl"/>
      <line x1="${xd.toFixed(1)}" x2="${xd.toFixed(1)}" y1="${T - 6}" y2="${Y(0)}" class="dd"/>
      <text x="${xd.toFixed(1)}" y="${T - 9}" text-anchor="middle" class="ddl">${fmt(dd).replace(/[⁦⁩]/g, '')}</text>
      ${act.length ? `<path d="${line(act)}" class="ac"/>${act.map((a, i) => (i === act.length - 1 || (mode !== 'full' && i > 0)) ? `<circle cx="${X(a[0]).toFixed(1)}" cy="${Y(a[1]).toFixed(1)}" r="${i === act.length - 1 ? 4.5 : 2.6}" class="${i === act.length - 1 ? 'acl' : 'acd'}"/>` : '').join('')}` : ''}
      <circle cx="${xd.toFixed(1)}" cy="${Y(pAt).toFixed(1)}" r="3.5" class="pld"/>
      ${tagA2}${tagP}
    </svg>`;
  }

  async function renderOverview() {
    shell('Overview', `<div class="empty">${t('Loading…')}</div>`);
    const reps = await loadReports();
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const pick = q.get('id') ? reps.find(r => String(r.id) === q.get('id')) : (reps.filter(r => r.data_date === reps[0]?.data_date).find(r => r.report_type === 'Weekly') || reps[0]);
    if (!pick) { shell('Overview', `<div class="empty">${t('No issued report yet. The overview appears after the planner issues the first update.')}</div>`); return; }
    const d = pick.data || {}, sameDay = !!q.get('id');
    const seeCom = can('view_commercial') || can('payments');
    const [com, comHist, curve, rph] = await Promise.all([seeCom ? api.commercial(pick.id) : null, seeCom ? commercialHistory(reps).catch(() => []) : [], S.curve && S.curveFor === S.project.id ? S.curve : api.planCurve(S.project.id).catch(() => []), api.reportPhotos(S.project.id, pick.data_date).catch(() => [])]);
    S.curve = curve; S.curveFor = S.project.id;
    const repLabel = r => r.report_type === 'Monthly' ? t('Monthly report {n}', { n: String(r.report_no ?? '').padStart(2, '0') }) : t('Weekly report {n}', { n: String(r.report_no ?? '').padStart(2, '0') });
    const order = reps.slice().sort((a, b) => a.data_date.localeCompare(b.data_date) || (a.report_type === 'Weekly' ? -1 : 1));
    const same = order.filter(r => r.report_type === pick.report_type), ix = same.findIndex(r => r.id === pick.id), prevR = same[ix - 1], nextR = same[ix + 1];   // arrows step within the same report type
    const actualPts = order.filter(r => r.report_type === 'Weekly' && r.data_date <= pick.data_date && r.data?.actual !== null && r.data?.actual !== undefined).map(r => [r.data_date, r.data.actual]);
    if (!actualPts.some(x => x[0] === pick.data_date) && d.actual !== null) actualPts.push([pick.data_date, d.actual]);
    if (curve.length && actualPts.length && actualPts[0][0] > curve[0][0]) actualPts.unshift([curve[0][0], 0]);
    const varc = (d.actual ?? 0) - (d.planned ?? 0);
    const slip = d.slippage;
    const slipTxt = slip === null || slip === undefined ? '–' : slip > 0 ? t('{n} days late', { n: slip }) : slip < 0 ? t('{n} days ahead', { n: -slip }) : t('On time');
    const slipCls = slip > 0 ? 'bad' : slip < 0 ? 'good' : '';
    let elapsed = null, elDays = null, totDays = null;
    if (d.commencement && d.completion) { totDays = daysBetween(d.commencement, d.completion) + 1; elDays = Math.max(0, Math.min(totDays, daysBetween(d.commencement, pick.data_date) + 1)); elapsed = elDays / totDays; }
    const mp = d.manpower || {};
    const pk = (d.packages || []);
    const mpCls = st => /late/i.test(st) ? 'mp-late' : /achieved/i.test(st) ? 'mp-ach' : /risk/i.test(st) ? 'mp-risk' : 'mp-ont';   // same as the A3 dashboard
    const ms = (d.milestones || []);
    const next = ms.find(m => !/achieved/i.test(m.status || ''));
    const label = pick.report_type === 'Monthly' ? t('Monthly report {n}', { n: String(pick.report_no ?? '').padStart(2, '0') }) : t('Weekly report {n}', { n: String(pick.report_no ?? '').padStart(2, '0') });
    shell('Overview', `
      <div class="dsel">
        <button class="nav" ${prevR ? `data-go="${prevR.id}"` : 'disabled'} aria-label="${t('Previous report')}">${I.chev}</button>
        <button class="mid" id="dpick"><span class="l">${esc(label)}${!nextR ? ` <span class="badge ok">${t('Latest')}</span>` : ''}</span><span class="d">${t('Data date')} ${fmt(pick.data_date)} ▾</span></button>
        <button class="nav nx" ${nextR ? `data-go="${nextR.id}"` : 'disabled'} aria-label="${t('Next report')}">${I.chev}</button></div>
      ${(seeCom || can('review')) && (pick.pdf_path || pick.xlsm_path || can('review')) ? `<div class="ovmenu"><button class="btn ghost" id="ovf">${I.doc} ${t('Report files')} <i class="car"></i></button>${pick.pptx_hm_path || (pick.report_type !== 'Monthly' && (pick.pptx_det_path || pick.pdf_path)) ? `<button class="btn ghost" id="ove">${I.mail} ${t('Email report')} <i class="car"></i></button>` : ''}</div><div class="ovfiles" hidden style="display:none">
        ${pick.pdf_path ? `<button class="btn ghost" data-iss="pdf">${I.doc} PDF</button>` : ''}${pick.xlsm_path ? `<button class="btn ghost" data-iss="xlsm">${I.doc} ${t('Excel (dashboard)')}</button>` : ''}${[['hm', 'High Management (PowerPoint)'], ['det', 'Detailed (PowerPoint)'], ['mon', 'Monthly (PowerPoint)']].filter(([k]) => pick['pptx_' + k + '_path']).map(([k, l]) => `<button class="btn ghost" data-dk="${k}">${I.doc} ${t(l)}</button>`).join('')}
        ${pick.pptx_hm_path ? `<button class="btn ghost" data-em="hm">${I.mail} ${t('Email – High Management')}</button>` : ''}${pick.report_type !== 'Monthly' && (pick.pptx_det_path || pick.pdf_path) ? `<button class="btn ghost" data-em="det">${I.mail} ${t('Email – Detailed + dashboard')}</button>` : ''}
        ${can('review') ? `<label class="linkbtn" for="isspdf">${t(pick.pdf_path ? 'Replace PDF' : 'Attach the issued PDF')}</label><input type="file" id="isspdf" accept=".pdf" class="hidden">` : ''}</div>` : ''}
      <div class="card ov-main has-tip">${tip('ov_progress', 'abs')}${ring(d.planned, d.actual)}
        <div class="kv2">
          <span><i class="dot pl"></i>${t('Planned')}</span><b>${pctTxt(d.planned)}</b>
          <span><i class="dot ac"></i>${t('Actual')}</span><b>${pctTxt(d.actual)}</b>
          <span>${t('Variance')}</span><b class="${varc < 0 ? 'bad' : 'good'}">${ltr((varc >= 0 ? '+' : '−') + Math.abs(varc * 100).toFixed(1) + '%')}</b>
          <span>${t('SPI')}</span><b>${d.spi === null || d.spi === undefined ? '–' : ltr(d.spi.toFixed(2))}</b>
          <span class="muted">${t('This period')}</span><b class="muted"><span dir="ltr">${pctTxt(d.planned_period)} / ${pctTxt(d.actual_period)}</span></b>
        </div></div>
      ${curve.length ? `<div class="card"><div class="ov-h" style="display:flex;align-items:center">${tip('ov_scurve')}${t('S-curve')} <span class="muted small" style="margin-inline-start:6px">${t('planned / actual')}</span>
        <span class="seg2" style="margin-inline-start:auto"><button data-sc="todate" class="on">${t('To date')}</button><button data-sc="full">${t('Full')}</button></span></div>
        <div id="scurve"></div><div class="lg"><span><i class="dot pl"></i>${t('Planned (cum.)')}</span><span><i class="dot ac"></i>${t('Actual (cum.)')}</span><span><i class="sq bp"></i>${t('Planned per period')}</span><span><i class="sq ba"></i>${t('Actual per period')}</span></div>
        <div class="small muted" style="margin-top:2px">${t('Bars: progress in each week (To date) or month (Full) – left axis. Curves: cumulative progress – right axis.')}</div></div>` : ''}
      <div class="ov-grid">
        <div class="card kpi has-tip">${tip('ov_forecast', 'abs')}<div class="l">${t('Forecast completion')}</div><div class="v">${fmt(d.forecast)}</div><div class="s">${t('Contract')} ${fmt(d.completion)}</div></div>
        <div class="card kpi has-tip ${slipCls}">${tip('ov_slip', 'abs')}<div class="l">${t('Slippage')}</div><div class="v">${slipTxt}</div><div class="s">${t('vs contract completion')}</div></div>
        <div class="card kpi has-tip">${tip('ov_elapsed', 'abs')}<div class="l">${t('Time elapsed')}</div><div class="v">${elapsed === null ? '–' : pctTxt(elapsed, 0)}</div><div class="s">${elDays === null ? '' : t('{a} of {b} days', { a: ltr(elDays), b: ltr(totDays) })}</div><div class="bar"><i style="width:${Math.round((elapsed || 0) * 100)}%;background:var(--slate)"></i></div></div>
        <div class="card kpi has-tip">${tip('ov_manpower', 'abs')}<div class="l">${t('Manpower (avg/day)')}</div><div class="v">${mp.actual ?? '–'}</div><div class="s">${t('Planned')} ${mp.planned ?? '–'}</div></div>
      </div>
      ${pk.length ? `<div class="card"><div class="ov-h ov-hr">${tip('ov_pk')}${t('Work packages')}<span class="cols" dir="ltr"><span class="c-pl">${t('Planned')}</span> / <span class="c-ac">${t('Actual')}</span></span></div>
        ${pk.map(p => { const act = (p.actual || 0) > 0 && (p.actual || 0) < 0.999; return `<div class="pkg ${act ? 'cur' : ''}"><div class="n">${esc(t(p.name))}${act ? ` <span class="badge">${t('in progress')}</span>` : ''}</div>
          <div class="pb"><i class="p" style="width:${Math.round((p.planned || 0) * 100)}%"></i><i class="a" style="width:${Math.round((p.actual || 0) * 100)}%"></i></div>
          <div class="nums" dir="ltr"><b class="c-pl">${pctTxt(p.planned, 0)}</b> / <b class="c-ac">${pctTxt(p.actual, 0)}</b></div></div>`; }).join('')}</div>` : ''}
      ${ms.length ? `<div class="card"><div class="ov-h">${tip('ov_ms')}${t('Key milestones')}</div>
        ${next ? `<div class="next">${t('Next')}: <b>${esc(next.name)}</b> · ${fmt(next.forecast)} ${next.status ? `<span class="mpill ${mpCls(next.status)}">${esc(t(next.status))}</span>` : ''}</div>` : ''}
        <table class="mst"><colgroup><col><col style="width:64px"><col style="width:64px"><col style="width:28px"><col style="width:68px"></colgroup>
          <thead><tr><th>${t('Milestone')}</th><th class="c">${t('Plan')}</th><th class="c">${t('Actual / Fcst')}</th><th class="r">${t('Slip')}</th><th class="c">${t('Status')}</th></tr></thead>
          <tbody>${ms.map(m => `<tr><td class="n">${esc(m.name)}</td><td class="c dt c-pl">${fmt(m.baseline)}</td><td class="c dt c-ac">${fmt(m.forecast)}</td><td class="r">${m.slip === null || m.slip === undefined ? '–' : ltr((m.slip > 0 ? '+' : m.slip < 0 ? '−' : '') + Math.abs(m.slip))}</td><td class="c">${m.status ? `<span class="mpill ${mpCls(m.status)}">${esc(t(m.status))}</span>` : ''}</td></tr>`).join('')}</tbody></table>
        <div class="small muted" style="margin-top:6px">${t('Slip in calendar days, actual / forecast against the baseline.')}</div></div>` : ''}
      <div id="ovEng"></div>
      ${com ? commercialCard(com, d, comHist) : ''}
      ${(d.photos || []).length || rph.length ? `<div class="card"><div class="ov-h" style="display:flex;align-items:center">${t('Site photos')}
          ${(can('view_progress') || can('photos') || isAdmin()) ? `<a class="more" href="#/gallery">${t('All photos')} ›</a>` : ''}</div>
        <div class="rph">${(d.photos && d.photos.length ? d.photos : rph).map((ph, i) => { const im = rph.find(x => x.slot === i + 1);
          return `<figure ${im ? `data-img="${i}"` : ''}>${im ? `<img src="${esc(im.url)}" alt="" loading="lazy">` : `<div class="noimg">${I.cam}</div>`}<figcaption><b>${esc(ph.area || im?.area || '')}</b>${esc(ph.caption || im?.caption || '')}<span>${fmt(ph.date || im?.taken_on)}</span></figcaption></figure>`; }).join('')}</div>
        ${isAdmin() ? `<label class="btn ghost block" for="rpf" style="margin-top:10px">${rph.length ? t('Replace report photos') : t('Add report photos')}</label><input type="file" id="rpf" accept="image/*" multiple class="hidden"><p class="small muted" id="rpst"></p>` : ''}</div>`
      : ((can('view_progress') || can('photos') || isAdmin()) ? `<a class="card maplink" href="#/gallery">${I.cam}<span>${t('Site photos')}</span><b>${t('All photos')} ›</b></a>` : '')}
      ${(d.issues || []).length ? `<div class="card"><div class="ov-h">${t('Key issues')}</div><ul class="ov-ul" dir="ltr">${d.issues.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${(d.lookahead || []).length ? `<div class="card"><div class="ov-h">${t('Look-ahead')}</div><ul class="ov-ul" dir="ltr">${d.lookahead.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="small muted" style="text-align:center;margin:6px 0 14px">${t('Source: issued progress report (approved P6 update). Drafts are not shown.')}</div>`);
    if (can('review') && !S.engFilled) { S.engFilled = true; (async () => { for (const r of reps.filter(r => !r.data?.eng && r.id !== pick.id)) { try { await engFor(r); } catch (e) {} } })(); }
    engQaCards(pick).then(h => { const box = $('#ovEng'); if (box) box.outerHTML = h; $$('tr[data-href]').forEach(r => r.onclick = () => { location.hash = r.dataset.href; }); }).catch(() => {});
    $$('[data-go]').forEach(b => b.onclick = () => { location.hash = '#/overview?id=' + b.dataset.go; });
    { const menu = (title, L, foot = '') => sheet(`<h2 style="margin:0 0 2px">${t(title)}</h2><div class="small muted" style="margin-bottom:12px">${esc(label)} · ${t('Data date')} ${fmt(pick.data_date)}</div><div class="emls">${L.map(([el, ic, l, s], i) => `<button data-mi="${i}"><span class="ic">${ic}</span><span class="t">${t(l)}<em>${t(s)}</em></span><span class="chev">›</span></button>`).join('') || `<p class="small muted">${t('No files with this report yet.')}</p>`}</div>${foot}`,
        el => { $$('[data-mi]', el).forEach(b => b.onclick = () => { $$('.sheet-bg').forEach(x => x.remove()); L[+b.dataset.mi][0].click(); }); if ($('#ovrp', el)) $('#ovrp', el).onclick = () => { $('#isspdf').click(); $$('.sheet-bg').forEach(x => x.remove()); }; });
      const q = s => $('main ' + s);
      if ($('#ovf')) $('#ovf').onclick = () => menu('Report files', [[q('[data-iss="pdf"]'), I.doc, 'Dashboard', 'PDF, one A3 page'], [q('[data-iss="xlsm"]'), I.chart, 'Dashboard', 'Excel backup'], [q('[data-dk="hm"]'), I.rep, 'High Management report', 'PowerPoint'], [q('[data-dk="det"]'), I.rep, 'Detailed report', 'PowerPoint'], [q('[data-dk="mon"]'), I.rep, 'Monthly report', 'PowerPoint']].filter(x => x[0]),
        $('#isspdf') ? `<button type="button" class="linkbtn" id="ovrp" style="margin-top:14px">${t(pick.pdf_path ? 'Replace the dashboard PDF' : 'Attach the issued PDF')}</button>` : '');
      if ($('#ove')) $('#ove').onclick = () => menu('Email report', [[q('[data-em="hm"]'), I.mail, 'High Management report', 'PowerPoint and the five submittal logs attached'], [q('[data-em="det"]'), I.mail, 'Detailed report', 'PowerPoint and dashboard PDF attached']].filter(x => x[0])); }
    $$('[data-iss]').forEach(b => b.onclick = () => { const k = b.dataset.iss; openFile('reports', k === 'pdf' ? pick.pdf_path : pick.xlsm_path, issuedName(pick, k)); });
    // 2.27.0 (Amer 20-Dec): the issued PowerPoints can be downloaded from the report, and two ready emails for the document controller:
    // (1) High Management report – she adds the logs PDF in Outlook; (2) Detailed report + the dashboard PDF.
    $$('[data-dk]').forEach(b => b.onclick = () => { const fp = pick['pptx_' + b.dataset.dk + '_path']; openFile('reports', fp, fp.split('/').pop()); });
    $$('[data-em]').forEach(b => b.onclick = () => { const p = S.project, hm = b.dataset.em === 'hm', no = String(pick.report_no ?? '').padStart(2, '0'), dd = DashFmt(pick.data_date);
      const PP = 'application/vnd.openxmlformats-officedocument.presentationml.presentation', short = (p.name || '').split(' with ')[0];
      const ML = (p.info?.mail_lists || {})[hm ? 'weekly_hm' : 'weekly_det'] || {};
      // "dated" = the day the report was issued (Amer 20-Dec: report 09, data date 13-Dec, is "dated 14 December 2026")
      const issued = new Date(pick.updated_at || pick.data_date + 'T08:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dubai' });
      const get = async (path, name, mime) => ({ name, mime, bytes: new Uint8Array(await (await api.fileBlob('reports', path)).arrayBuffer()) });
      consEmailSheet({ title: hm ? 'Email – High Management report' : 'Email – Detailed report and dashboard', sub: `${esc(label)} · ${t('Data date')} ${fmt(pick.data_date)}`,
        to: ML.to, cc: ML.cc, remember: hm ? 'weekly_hm' : 'weekly_det',
        // 2.46.0 (Amer 27-Dec): the five log PDFs are made from the last log uploaded and attached here – Roma no longer exports them from Excel
        extra: hm ? async box => { box.innerHTML = `<p class="small muted">${t('Preparing the log PDFs…')}</p>`;
          try { const up = await api.subLatest(p.id); if (!up?.file_path) { box.innerHTML = `<div class="warnline" style="margin-bottom:8px">${t('No submittal log is uploaded – the email will go without the logs.')}</div>`; return; }
            await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]); await loadScriptOnce(LIBS.pdf[0], () => window.jspdf, LIBS.pdf[1]);
            const r = (await heavy(), await window.LogPdf.make(window.JSZip, window.jspdf.jsPDF, await (await api.fileBlob('logs', up.file_path)).arrayBuffer(), p.code, up.log_date || up.uploaded_at.slice(0, 10)));
            box.innerHTML = `<div class="small" style="margin-bottom:4px"><b>${t('Submittal logs attached')}</b> · ${t('Log dated {d}', { d: fmt(r.date) })}</div>
              ${r.date !== pick.data_date ? `<div class="warnline" style="margin-bottom:6px">${t('The last log is dated {a}, the report {b}.', { a: fmt(r.date), b: fmt(pick.data_date) })}</div>` : ''}
              ${r.files.map((f, i) => `<div style="display:flex;align-items:center;gap:10px;min-height:44px;border-bottom:1px solid var(--line,#ddd)"><label style="flex:1;display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" data-lg="${i}" checked style="width:20px;height:20px">${t(f.title)}</label><a class="linkbtn" data-lo="${i}" style="padding:12px 4px">${t('View')}</a></div>`).join('')}
              ${r.look.length ? `<div class="warnline" style="margin:10px 0 0"><b>${t('Check before you send – the consultant and the client will read this:')}</b>${r.look.slice(0, 6).map(l => `<div style="margin-top:6px"><b>${t(l.log)}${l.sn != null ? ' · ' + t('row {n}', { n: l.sn }) : ''}</b> (${t(l.price ? 'shows a price' : 'internal note')})<br><span dir="auto">${esc(l.text)}</span></div>`).join('')}<div style="margin-top:6px">${t('To change it: correct the remark in the Excel log and upload the log again.')}</div></div>` : ''}<div style="height:12px"></div>`;
            $$('[data-lo]', box).forEach(a => { const f = r.files[+a.dataset.lo]; a.href = URL.createObjectURL(new Blob([f.bytes], { type: f.mime })); a.download = f.name; });
            box.logs = () => r.files.filter((f, i) => $(`[data-lg="${i}"]`, box).checked);
          } catch (e) { console.warn('log pdf', e); box.innerHTML = `<div class="warnline" style="margin-bottom:8px">${t('The log PDFs could not be made: {e}. Add them in Outlook before you send.', { e: esc(e.message) })}</div>`; } } : null,
        subject: `${short.toUpperCase()} - ${hm ? '' : 'Detailed '}Site Weekly Report-${no}`,      // wording given by Amer 20-Dec (as Roma's emails of report 09; no "RE:")
        body: () => `Dear ${hm ? 'Sir/Ma’am' : 'Sir'},\n\nGood Day!\n\nPlease find attached the ${hm ? '' : 'Detailed '}Site Weekly Report-${no} dated ${issued}.\n\n`,
        files: async () => hm ? [await get(pick.pptx_hm_path, pick.pptx_hm_path.split('/').pop(), PP)]
          : [pick.pptx_det_path ? await get(pick.pptx_det_path, pick.pptx_det_path.split('/').pop(), PP) : null, pick.pdf_path ? await get(pick.pdf_path, issuedName(pick, 'pdf'), 'application/pdf') : null].filter(Boolean),
        eml: `${p.code} - Email - ${hm ? '' : 'Detailed '}Site Weekly Report-${no}.eml` }); });
    if ($('#isspdf')) $('#isspdf').onchange = async e => { const f = e.target.files[0]; if (!f) return;
      try { const ids = reps.filter(r => r.data_date === pick.data_date && r.report_type === pick.report_type).map(r => r.id);
        await api.saveIssuedFile(S.project.id, ids, 'pdf', f, issuedName(pick, 'pdf')); S.reports = null; toast(t('PDF attached')); renderOverview(); } catch (err) { toast(err.message, true); } };
    $('#dpick').onclick = () => sheet(`<h2>${t('Issued reports')}</h2><div class="list" style="margin-top:12px;max-height:60vh;overflow:auto">${order.slice().reverse().map(r => `
        <div class="item" data-r="${r.id}" style="cursor:pointer"><div class="main"><div class="nm">${repLabel(r)}</div><div class="meta">${t('Data date')} ${fmt(r.data_date)}</div></div>
        <div class="rnums"><span dir="ltr">${pctTxt(r.data.planned)} / ${pctTxt(r.data.actual)}</span></div>${r.id === pick.id ? `<span class="badge ok">${t('Current')}</span>` : ''}</div>`).join('')}</div>`,
      (el, close) => $$('[data-r]', el).forEach(x => x.onclick = () => { close(); location.hash = '#/overview?id=' + x.dataset.r; }));
    if (curve.length) {
      const draw = mode => { $('#scurve').innerHTML = sCurve(curve, actualPts, pick.data_date, mode); $$('[data-sc]').forEach(b => b.classList.toggle('on', b.dataset.sc === mode)); };
      $$('[data-sc]').forEach(b => b.onclick = () => draw(b.dataset.sc)); draw('todate');
    }
    $$('[data-img]').forEach(f => f.onclick = () => { const im = rph.find(x => x.slot === +f.dataset.img + 1); if (im) sheet(`<img src="${esc(im.url)}" style="width:100%;border-radius:10px" alt=""><p><b>${esc(im.area || '')}</b> · ${esc(im.caption || '')} · ${fmt(im.taken_on)}</p>`); });
    if ($('#rpf')) $('#rpf').onchange = async e => {
      const files = [...e.target.files]; if (!files.length) return;
      if (!isAdmin()) return;
      if (rph.length && !confirm(t('Replace the photos of the issued report dated {d}? The current photos will be overwritten.', { d: fmt(pick.data_date).replace(/[\u2066\u2069]/g, '') }))) { e.target.value = ''; return; }
      const slots = d.photos && d.photos.length ? d.photos : [];
      const base = n => String(n || '').toLowerCase().replace(/\.[a-z0-9]+$/, '').trim();
      const used = new Set(); const plan = [];
      slots.forEach((ph, i) => { const f = files.find(x => !used.has(x) && base(x.name) === base(ph.file)); if (f) { used.add(f); plan.push([i + 1, f, ph]); } });
      files.filter(x => !used.has(x)).forEach(f => { let i = 1; while (plan.some(p => p[0] === i)) i++; if (i <= Math.max(6, slots.length)) plan.push([i, f, slots[i - 1] || {}]); });
      try {
        for (const [i, [slot, f, ph]] of plan.entries()) { $('#rpst').textContent = t('Uploading {a} of {b}…', { a: i + 1, b: plan.length });
          await api.saveReportPhoto(S.project.id, pick.data_date, slot, await shrink(f, 1600), { area: ph.area || null, caption: ph.caption || null, taken_on: ph.date || pick.data_date }); }
        toast(t('Report photos saved')); renderOverview();
      } catch (err) { toast(err.message, true); }
    };
    if (can('review')) {
      $('main').insertAdjacentHTML('beforeend', `<div class="card" id="appcalc" style="margin-top:12px"><div class="kvrow"><span><b>${t('App calculation check')}</b><div class="small muted">${t('The app calculates this report from the baseline plan and the P6 export, and compares every figure with the issued Excel dashboard.')}</div></span>
        <button class="btn ghost" style="flex:none" id="acgo">${t('Check')}</button></div><div id="acout"></div></div>`);
      $('#acgo').onclick = () => appCalcCheck(pick, reps);
    }
  }

  // ------------------------------------------------------------ KEY ISSUES (site raises, planner approves at issue)
  async function renderIssues() {
    const pid = S.project.id, rv = can('review'), site = can('site_progress') && !isAdmin();
    IS.stale = true;      // Issue the report re-reads the key issues on its next visit
    shell('Key issues', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const list = await api.issues(pid);
    const mine = x => x.entered_by === S.me.id;
    const grp = st => list.filter(x => x.status === st);
    const item = x => `<div class="item" data-i="${x.id}"><div class="main"><div class="nm" style="font-weight:400">${ndot(isNew('issue', x.id))}${esc(x.text)}</div>
      <div class="meta">${x.status === 'proposed' ? `<span class="badge">${t('Waiting for the planner')}</span> ` : x.status === 'active' ? `<span class="badge ok">${t('On the report')}</span> ` : `<span class="badge">${t('Closed')}</span> `}${fmt(String(x.entered_at).slice(0, 10))}</div></div></div>`;
    const sec = (title, arr) => arr.length ? `<div class="section-h"><h2>${t(title)}</h2></div><div class="list">${arr.map(item).join('')}</div>` : '';
    shell('Key issues', `
      ${rv || site ? `<div class="card"><div class="field" style="margin:0"><label>${t('New key issue')}</label><textarea class="input" id="ni" rows="2" maxlength="160" placeholder="${t('e.g. HVAC units Code C – resubmission due 20-Dec')}"></textarea></div>
      <p class="small muted" style="margin:6px 0 0">${t('Short and factual (one line on the report). The planner approves it when he issues the weekly report.')}</p><button class="btn block" id="nadd" style="margin-top:10px">${t('Add')}</button></div>` : ''}
      ${sec('Waiting for the planner', grp('proposed'))}${sec('On the report', grp('active'))}${sec('Closed', grp('closed').slice(0, 15))}
      ${!list.length ? `<div class="empty">${t('No key issues yet.')}</div>` : ''}
      <div id="riskbox"></div>`, { back: true });
    renderRiskBox();
    if ($('#nadd')) $('#nadd').onclick = async () => { const v = $('#ni').value.trim(); if (!v) return; $('#nadd').disabled = true; try { await api.addIssue(pid, v, rv ? 'active' : null); toast(t('Saved')); quiet(renderIssues); } catch (e) { toast(e.message, true); $('#nadd').disabled = false; } };
    $$('[data-i]').forEach(el => el.onclick = () => { markSeen([['issue', el.dataset.i]]); el.querySelector('.ndot')?.remove();
      const x = list.find(i => String(i.id) === el.dataset.i), canEdit = rv || (mine(x) && x.status === 'proposed'), canClose = (rv || site) && x.status !== 'closed';
      sheet(`<h2>${t('Key issue')}</h2><div class="field"><textarea class="input" id="et" rows="3" maxlength="160" ${canEdit ? '' : 'readonly'}>${esc(x.text)}</textarea></div>
        ${canEdit ? `<button class="btn block" id="es">${t('Save')}</button>` : ''}
        ${rv && x.status === 'proposed' ? `<button class="btn block" id="ea" style="margin-top:8px">${t('Approve – show on the report')}</button>` : ''}
        ${canClose ? `<button class="btn ghost block" id="ec" style="margin-top:8px">${t('Close – resolved')}</button>` : ''}
        ${rv && x.status === 'closed' ? `<button class="btn ghost block" id="eo" style="margin-top:8px">${t('Reopen')}</button>` : ''}
        ${(rv || (mine(x) && x.status === 'proposed')) ? `<button class="btn ghost block" id="ed" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}`, (el2, close) => { el2.guard = true;
        const go = async f => { try { await f(); close(); quiet(renderIssues); } catch (e) { toast(e.message, true); } };
        if ($('#es', el2)) $('#es', el2).onclick = () => go(() => api.updateIssue(x.id, { text: $('#et', el2).value.trim() }));
        if ($('#ea', el2)) $('#ea', el2).onclick = () => go(() => api.updateIssue(x.id, { text: $('#et', el2).value.trim(), status: 'active' }));
        if ($('#ec', el2)) $('#ec', el2).onclick = () => go(() => api.updateIssue(x.id, { status: 'closed' }));
        if ($('#eo', el2)) $('#eo', el2).onclick = () => go(() => api.updateIssue(x.id, { status: 'active' }));
        if ($('#ed', el2)) $('#ed', el2).onclick = () => { if (confirm(t('Delete this issue?'))) go(() => api.deleteIssue(x.id)); };
      });
    });
  }

  // ------------------------------------------------------------ RISKS (on the Key issues page): register + the app's proposals for the planner
  const STAGES = [['drawings', 'Drawing approval / permit'], ['stage', 'Stage inspection'], ['final', 'Final inspection']];
  async function renderRiskBox() {
    const box = $('#riskbox'); if (!box) return;
    const pid = S.project.id, rv = can('review');
    const R = await api.registers(pid).catch(() => ({}));
    const d = R.risks?.data || { rows: [] }; d.rows = d.rows || [];
    let props = [];
    if (rv) { try { props = await riskProposals(d); } catch (e) { console.warn(e); } }
    if (!$('#riskbox')) return;
    box.innerHTML = `<div class="section-h" style="margin-top:22px"><h2>${t('Risks')}</h2>${rv ? `<button class="linkbtn" id="radd">${t('Add a risk')}</button>` : ''}</div>
      ${rv && props.length ? `<p class="small muted" style="margin:0 2px 6px">${t('Proposed by the app from the dashboard, the P6 update, the submittal log, Tareef’s remarks on late activities and the key issues.')}</p>
      <div class="list">${props.map((p, i) => `<div class="item"><div class="main"><div class="nm" style="font-weight:400">${esc(p.description)}</div><div class="meta">${esc(p.why)} · P${p.prob} × I${p.impact} = ${p.prob * p.impact}</div>
        <div class="row2" style="margin-top:6px"><button class="btn" data-pa="${i}" style="flex:1">${t('Add to the risks')}</button><button class="btn ghost" data-pd="${i}" style="flex:1">${t('Decline')}</button></div></div></div>`).join('')}</div>` : ''}
      <div class="list" style="margin-top:8px">${d.rows.map((r, i) => `<div class="item" data-ri="${i}"><div class="main"><div class="nm" style="font-weight:400">${esc(r.description)}</div>
        <div class="meta"><span class="badge ${r.status === 'Closed' ? 'ok' : r.prob * r.impact >= 9 ? 'late' : ''}">${esc(t(r.status))}</span> P${r.prob} × I${r.impact} = ${r.prob * r.impact} · ${esc(r.mitigation || '')}</div></div></div>`).join('') || `<div class="empty">${t('No risks.')}</div>`}</div>`;
    const save = async () => { await api.saveRegister(pid, 'risks', d); renderRiskBox(); };
    $$('[data-pa]', box).forEach(b => b.onclick = async () => { const p = props[+b.dataset.pa]; const id = Math.max(0, ...d.rows.map(r => r.id || 0)) + 1;
      d.rows.push({ id, key: p.key, description: p.description, prob: p.prob, impact: p.impact, mitigation: p.mitigation, status: 'Open', source: p.why, updated: today() }); try { await save(); toast(t('Added')); } catch (e) { toast(e.message, true); } });
    $$('[data-pd]', box).forEach(b => b.onclick = async () => { (d.declined = d.declined || []).push(props[+b.dataset.pd].key); try { await save(); } catch (e) { toast(e.message, true); } });
    const riskSheet = i => { const r = i === null ? { description: '', prob: 2, impact: 3, mitigation: '', status: 'Open' } : d.rows[i];
      sheet(`<h2>${t(i === null ? 'Add a risk' : 'Risk')}</h2>
        <div class="field"><label>${t('Risk description')}</label><textarea class="input" id="rd" rows="2" ${rv ? '' : 'readonly'}>${esc(r.description)}</textarea></div>
        <div class="two"><div class="field"><label>${t('Probability (1–4)')}</label><select class="input" id="rp" ${rv ? '' : 'disabled'}>${[1, 2, 3, 4].map(n => `<option ${r.prob === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="field"><label>${t('Impact (1–4)')}</label><select class="input" id="ri" ${rv ? '' : 'disabled'}>${[1, 2, 3, 4].map(n => `<option ${r.impact === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
        <div class="field"><label>${t('Mitigation')}</label><textarea class="input" id="rm" rows="3" ${rv ? '' : 'readonly'}>${esc(r.mitigation || '')}</textarea></div>
        <div class="field"><label>${t('Status')}</label><select class="input" id="rs" ${rv ? '' : 'disabled'}>${['Open', 'Closed'].map(o => `<option value="${o}" ${r.status === o ? 'selected' : ''}>${t(o)}</option>`).join('')}</select></div>
        ${rv ? `<button class="btn block" id="rsv">${t('Save')}</button>` : ''}`, (el2, close) => { el2.guard = true;
        if (!$('#rsv', el2)) return;
        $('#rsv', el2).onclick = async () => { const v = { ...r, description: $('#rd', el2).value.trim(), prob: +$('#rp', el2).value, impact: +$('#ri', el2).value, mitigation: $('#rm', el2).value.trim(), status: $('#rs', el2).value, updated: today() };
          if (!v.description) return; if (v.status === 'Closed' && r.status !== 'Closed') v.closed_on = today();
          if (i === null) { v.id = Math.max(0, ...d.rows.map(x => x.id || 0)) + 1; d.rows.push(v); } else d.rows[i] = v;
          try { await api.saveRegister(pid, 'risks', d); toast(t('Saved')); close(); renderRiskBox(); } catch (e) { toast(e.message, true); } };
      }); };
    $$('[data-ri]', box).forEach(el => el.onclick = () => riskSheet(+el.dataset.ri));
    if ($('#radd')) $('#radd').onclick = () => riskSheet(null);
  }

  // ------------------------------------------------------------ AUTHORITIES: the Authority Matrix (Excel) kept by Dunia / Tareef / Amer
  // upload → the app reads it (NOC slide), links each stage to its P6 activities and lists the dates to enter at the next P6 update; everyone can download the latest file
  async function renderAuthorities() {
    const pid = S.project.id, up = can('authority') || can('review'), rv = can('review');
    shell('Authorities', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const [R, setupRow] = await Promise.all([api.registers(pid), api.dashSetup(pid).catch(() => null)]);
    const A = R.authority?.data, F = A?.file, today0 = today();
    let feed = null;
    if (rv && A) { try { const exp = await api.latestP6Export(pid); if (exp) { const prog = window.DashCalc.progressFromXER(window.XER, new TextDecoder('latin1').decode(exp.bytes)); feed = { rows: window.Registers.p6Feed(A, prog.acts), dd: prog.dataDate }; } } catch (e) { console.warn(e); } }
    if (A) await loadScriptOnce('js/registers.js', () => window.Registers).catch(() => {}); const CK = up && F && window.Registers ? window.Registers.authorityCheck(A.items, today0) : [], fx = CK.filter(c => c.fix).length;
    const st = s => !s ? '' : s.app_act || /approved/i.test(s.status) ? 'ok' : s.sub_act ? '' : (s.app_plan && s.app_plan < today0) ? 'late' : '';
    let grp = '';
    const list = A ? A.items.map(it => { const head = it.authority !== grp ? `<div class="section-h"><h2>${esc((grp = it.authority).replace(/\s*\(.*\)$/, ''))}</h2></div>` : '';
      return head + `<div class="item" ${up && F ? `data-au="${esc(it.ref)}" style="cursor:pointer"` : ''}><div class="main"><div class="nm">${esc(it.ref.replace(/^P\d+-/, ''))} · ${esc(it.item)}</div>
        <div class="meta">${STAGES.filter(([k]) => it[k]).map(([k, l]) => { const s = it[k]; return `<span class="badge ${st(s)}">${t(l)}: ${esc(s.status)}${s.app_act ? ' ' + fmt(s.app_act) : s.sub_act ? ' · ' + t('submitted') + ' ' + fmt(s.sub_act) : ' · ' + t('plan') + ' ' + fmt(s.app_plan || s.sub_plan)}</span>`; }).join(' ')}</div>${CK.filter(c => c.ref === it.ref).map(c => `<div class="small achk">${t('Please check')}: ${t((STAGES.find(([k]) => k === c.k) || [])[1])} ${authWhy(c)}</div>`).join('')}${authRem(it) ? `<div class="small" style="margin-top:6px;white-space:pre-wrap"><b>${t('Remarks')}:</b> <bdi>${esc(authRem(it))}</bdi></div>` : ''}${up && F ? `<button class="linkbtn" data-ar="${esc(it.ref)}" style="margin-top:6px">${t(authRem(it) ? 'Edit remarks' : 'Add remarks')}</button>` : ''}</div></div>`; }).join('') : '';
    shell('Authorities', `
      <div class="card"><div class="ov-h">${t('Authority Matrix')}</div>
        ${F ? `<p class="small muted" style="margin:0 0 8px">${esc(F.name)} · ${t('uploaded by {n} on {d}', { n: F.by_name || '–', d: fmt(String(F.at).slice(0, 10)) })}</p><button class="btn ghost block" id="adl">${I.doc} ${t('Download the latest matrix')}</button>${mine(F.by) && A.prev ? `<button class="linkbtn" id="aundo" style="margin-top:6px">${t('Undo this upload (go back to {n})', { n: A.prev.file?.name || t('the previous version') })}</button>` : ''}`
          : `<p class="small muted" style="margin:0">${A ? t('No file uploaded yet – the items below are from the Baseline Rev.01 submission.') : t('No Authority Matrix uploaded yet.')}</p>`}
        ${up && F ? `<p class="small" style="margin:12px 0 0"><b>${t('Tap an item below to enter its dates, status and remarks. No Excel needed.')}</b></p>` : ''}${up ? `<details class="xls" ${F ? '' : 'open'}><summary>${t('Use Excel instead')}</summary><p class="small muted" style="margin:12px 0 6px">${t('Update the dates and status in the Excel matrix, then upload it here. It replaces the previous version and everyone can download it.')}</p>
          <label class="drop" for="af">${I.upload}<div><b>${t('Upload the updated matrix (.xlsx)')}</b></div><div class="small muted">${esc(S.project.code)} - Authority Matrix Rev.01.xlsx</div></label><input type="file" id="af" accept=".xlsx" class="hidden"><div id="ar"></div></details>` : ''}</div>
      ${CK.length ? `<div class="card" id="ack"><div class="ov-h">${t('Date and status do not agree')} (${CK.length})</div><ul class="ackl">${CK.map(c => `<li><b>${authLine(c)}</b><br><span class="small">${authWhy(c)}.${c.fix ? ' ' + t('It will be set to {s}.', { s: `<b>${t(c.fix)}</b>` }) : ' ' + t('Tap the item below and correct it.')}</span></li>`).join('')}</ul>${fx ? `<button class="btn block" id="afx">${t(fx === 1 ? 'Correct this status' : 'Correct these {n} statuses', { n: fx })}</button><p class="small muted" style="margin:8px 0 0">${t('Only the status changes. If an approval has comments, tap the item and choose “Approved with Comments”.')}</p>` : ''}<div class="err" id="afe"></div></div>` : ''}
      ${feed ? `<div class="card"><div class="ov-h">${t('For the next P6 update')}</div>
        ${feed.rows.length ? `<p class="small muted" style="margin:0 0 8px">${t('Actual dates in the matrix that the P6 update of {d} does not show yet.', { d: fmt(feed.dd) })} ${t('Linked dates go into the next Review & approve and the P6 file by themselves.')}</p>
          <div class="list">${feed.rows.map(r => `<div class="item"><div class="main"><div class="nm" dir="ltr">${r.act ? esc(r.act) : `<span style="color:var(--late)">${t('No P6 activity linked')}</span>`} · ${t(r.field)} ${fmt(r.date)}</div>
            <div class="meta">${esc(r.item)}${r.p6 ? ' · ' + t('P6 shows {d}', { d: fmt(r.p6) }) : ''}</div></div></div>`).join('')}</div>
          <button class="btn ghost block" id="acp" style="margin-top:8px">${t('Copy the list')}</button>` : `<p class="small muted" style="margin:0">${t('P6 already shows every actual date of the matrix.')}</p>`}</div>` : ''}
      ${list || ''}`, { back: true });
    if ($('#afx')) $('#afx').onclick = async () => { const b = $('#afx'), l = b.textContent; b.disabled = true; b.textContent = t('Saving…'); try { await authFixAll(); toast(t('Saved')); quiet(renderAuthorities); } catch (e) { b.disabled = false; b.textContent = l; $('#afe').textContent = e.message; } };
    if ($('#adl')) $('#adl').onclick = () => openFile('logs', F.path, F.name);
    $$('[data-ar]').forEach(x => x.onclick = e => { e.stopPropagation(); authRemarks(A.items.find(i => i.ref === x.dataset.ar)); });
    $$('[data-au]').forEach(x => x.onclick = () => authForm(A, A.items.find(i => i.ref === x.dataset.au)));
    if ($('#aundo')) $('#aundo').onclick = async () => { if (!confirm(t('Remove {n} and go back to the previous matrix?', { n: F.name }))) return;
      try { await api.saveRegister(pid, 'authority', A.prev, `Undo – back to ${A.prev.file?.name || 'previous version'}`); await api.rmFiles?.('logs', [F.path]); toast(t('Upload removed')); quiet(renderAuthorities); } catch (err) { toast(err.message, true); } };
    if ($('#acp')) $('#acp').onclick = async () => { const txt = feed.rows.map(r => `${r.act || '(no P6 activity)'}\t${r.field}\t${fmt(r.date).replace(/[⁦⁩]/g, '')}\t${r.item}`).join('\n'); try { await navigator.clipboard.writeText(txt); toast(t('Copied')); } catch (e) { toast(e.message, true); } };
    if ($('#af')) $('#af').onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      $('#ar').innerHTML = `<p class="muted">${t('Reading…')}</p>`;
      try {
        const XLSX = await loadXLSX();
        let send = file, reg = window.Registers.authority(XLSX, XLSX.read(await file.arrayBuffer(), { type: 'array' })); const CU = window.Registers.authorityCheck(reg.items, today()), fu = CU.filter(c => c.fix), ch = CU.filter(c => !c.fix);
        if (fu.length) { const b2 = await authFix(await file.arrayBuffer(), fu); send = new File([b2], file.name, { type: file.type }); reg = window.Registers.authority(XLSX, XLSX.read(b2, { type: 'array' })); }
        if (setupRow?.data?.baseline?.length) window.Registers.linkAuthority(reg, setupRow.data.baseline);
        const n = reg.items.length, appr = reg.items.reduce((c, it) => c + STAGES.filter(([k]) => it[k] && (it[k].app_act || /approved/i.test(it[k].status))).length, 0);
        $('#ar').innerHTML = `<div class="kv" style="margin:10px 0"><span>${t('Items')}</span><b>${n}</b><span>${t('Stages approved')}</span><b>${appr}</b></div>${fu.length ? `<div class="sck mid" id="aup"><b>${t('The status is set from the dates')} (${fu.length})</b><ul>${fu.map(c => `<li><b>${authLine(c)}</b><br><span class="small">${t('{a} becomes {b}', { a: t(c.st), b: `<b>${t(c.fix)}</b>` })}</span></li>`).join('')}</ul><span class="small muted">${t('The app writes this into the uploaded file as well.')}</span></div>` : ''}${ch.length ? `<div class="sck bad" id="auc"><b>${t('Please check')} (${ch.length})</b><ul>${ch.map(c => `<li><b>${authLine(c)}</b><br><span class="small">${authWhy(c)}</span></li>`).join('')}</ul><span class="small muted">${t('Correct them in the Excel file, or upload now and correct them in the app.')}</span></div>` : ''}${!CU.length ? `<div class="sck ok"><b>${t('All dates and statuses agree')}</b></div>` : ''}<button class="btn block" id="asv" style="margin-top:12px">${t('Upload and replace the matrix')}</button>`;
        $('#asv').onclick = async () => {
          $('#asv').disabled = true;
          try {
            const path = await api.uploadAuthority(pid, send);
            reg.file = { path, name: file.name, at: new Date().toISOString(), by: S.me.id, by_name: S.me.full_name || S.me.email || '' };
            if (A) { const { prev, ...old } = A; reg.prev = old; }   // one step back, for Undo
            await api.saveRegister(pid, 'authority', reg, `${file.name} – uploaded by ${reg.file.by_name}`);
            toast(t('Saved')); quiet(renderAuthorities);
          } catch (err) { toast(err.message, true); $('#asv').disabled = false; }
        };
      } catch (err) { $('#ar').innerHTML = `<p class="small" style="color:var(--late)">${esc(err.message)}</p>`; }
      e.target.value = '';
    };
  }
  // PC / PS items (Engineering page): PC & PS Items Log Rev.01, status from Roma's log
  async function renderPCPS() {
    const box = $('#pcpsbox'); if (!box) return;
    const R = await api.registers(S.project.id).catch(() => ({})); if (!R.pcps || !$('#pcpsbox')) return;
    let st = []; try { st = window.Registers.pcpsStatus(R.pcps.data, await latestLog()); } catch (e) { console.warn(e); }
    const S2 = { NS: 'Not submitted', NR: 'Not required', UR: 'Under review', A: 'Approved', B: 'Approved as noted', C: 'Revise & resubmit', D: 'Rejected' };
    box.innerHTML = `<div class="section-h" style="margin-top:22px"><h2>${t('PC / PS items')}</h2><span class="small muted">${st.length}</span></div>
      ${R.pcps.data.nil_ps ? `<div class="card flat small">${t('Provisional sums: nil (no PS items in the Contract BOQ).')}</div>` : ''}
      <div class="list">${st.map(r => `<div class="item"><div class="main"><div class="nm">${esc(r.material)}</div><div class="meta">${esc(r.boq.join(', '))} · ⁦AED ${Math.round(r.amount).toLocaleString('en-US')}⁩</div>
        <div class="meta">${t('Material')}: ${t(S2[r.material_status] || r.material_status)} · ${t('Sample')}: ${t(S2[r.sample_status] || r.sample_status)} · ${t('Quotation submitted')}: ${t(r.quotation)} · ${t('Target (latest PO)')}: ${fmt(r.target)}</div></div></div>`).join('')}</div>
      <p class="small muted">${t('From the PC & PS Items Log (Baseline Rev.01); status from the latest submittal log.')}</p>`;
  }
  // the latest submittal log as parsed by SubLog (items with revisions + procurement)
  async function latestLog() {
    const up = await api.subLatest(S.project.id); if (!up?.file_path) return null;
    if (S.logCache?.id === up.id) return S.logCache.log;
    const XLSX = await loadXLSX(), blob = await api.fileBlob('logs', up.file_path);
    const log = window.SubLog.fromWorkbook(XLSX, XLSX.read(await blob.arrayBuffer(), { type: 'array' }));
    S.logCache = { id: up.id, log }; return log;
  }
  async function riskProposals(reg) {
    const pid = S.project.id;
    const [setupRow, exp, entries, issues, fin, log] = await Promise.all([api.dashSetup(pid), api.latestP6Export(pid), api.progressEntries(pid).catch(() => []), api.issues(pid).catch(() => []), api.financeLatest(pid).catch(() => null), latestLog().catch(() => null)]);
    if (!setupRow?.data || !exp) return [];
    const prog = window.DashCalc.progressFromXER(window.XER, new TextDecoder('latin1').decode(exp.bytes));
    const calc = window.DashCalc.calc(setupRow.data, prog, { dataDate: prog.dataDate });
    return window.Registers.proposeRisks({ calc, prog, cutoff: prog.dataDate, log, entries, issues: issues.filter(i => !(reg.rows || []).some(r => String(r.description || '').trim().toLowerCase() === String(i.text || '').trim().toLowerCase())), finance: fin, rows: reg.rows || [], declined: reg.declined || [] });
  }

  // ------------------------------------------------------------ ISSUE THE REPORT (planner): figures, issues, look-ahead, photos → snapshot + A3 PDF + Excel backup
  const IS = { pid: null };
  const LIBS = {
    h2c: ['https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js', 'sha384-ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H'],
    pdf: ['https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js', 'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk'],
    plib: ['https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js', 'sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI'],
  };
  const AREA = window.PC_AREAS;
  // 2.45.0 (Amer 27-Dec 15:29): one rule for issues, risks, look-ahead and narrative: in the last report = ticked, new or proposed = un-ticked.
  // A line with figures (progress, certified, submissions due) keeps its tick and takes the new figures. A dated event of the last report (approved on, completed, submitted) is not repeated.
  const lkKey = x => { const s0 = String(x || '').trim(); const m = /^(Overall progress|Contract Value|Certified to date|Engineering: |Procurement: )/i.exec(s0); if (m) return m[1].trim().toLowerCase();
    if (/^(Advance|IPC|IPA|Interim|Retention|Final|Variation|Down)[^:]*/i.test(s0) && /AED/.test(s0)) return 'pay ' + s0.split(':')[0].replace(/ – .*$/, '').toLowerCase(); return s0.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim(); };
  const isEvent = x => /^(Submitted|Approved|Returned)\b/i.test(x) || /\b(completed|started|received|certified|submitted|approved) on \d{2}-[A-Z][a-z]{2}-\d{4}/i.test(x) || /curing in progress/i.test(x) || /\bon \d{2}-[A-Z][a-z]{2}-\d{4}\.?$/.test(x) || /(approved|returned)[^.]* on \d{2}-[A-Z][a-z]{2}-\d{4}/i.test(x) || /\b(completed|started|in progress)\.$/i.test(x) || /^(Continue|Complete|Start) /.test(x);
  function carryLines(draft, last) {     // draft [{ text, why }], last [text] -> [{ o, text, why, on, src }]
    const L = (last || []).map(x => String(x || '').trim()).filter(Boolean), ks = new Set(L.map(lkKey)), seen = new Set(), out = [];
    draft.forEach(x => { const k = lkKey(x.text); if (seen.has(k)) return; seen.add(k); const c = ks.has(k) && !/^Submitted /i.test(x.text); out.push({ o: x.text, text: x.text, why: x.why || '', on: c, src: c ? 'last' : 'new' }); });
    L.forEach(x => { const k = lkKey(x); if (seen.has(k)) return; seen.add(k); const ev = isEvent(x); out.push({ o: x, text: x, why: '', on: !ev, src: ev ? 'old' : 'last' }); });
    return out;
  }
  // the ticks and wording survive closing the app: kept on this device until the report is issued
  const issDraft = { k: () => `pc-iss-${S.project.id}-${IS.type}-${IS.dd}`, get() { try { return JSON.parse(localStorage.getItem(this.k())) || {}; } catch (e) { return {}; } }, set(p) { try { localStorage.setItem(this.k(), JSON.stringify({ ...this.get(), ...p })); } catch (e) {} }, clear() { try { localStorage.removeItem(this.k()); } catch (e) {} } };
  const packLines = L => L.map(x => ({ o: x.o, text: x.text, on: x.on, src: x.src, mit: x.mit, sec: x.sec }));
  const applyLines = (L, sv) => { (sv || []).forEach(v => { if (v.src === 'me') { L.push({ ...v, why: '' }); return; } const x = L.find(y => y.o === v.o); if (x) { x.on = v.on; if (v.text) x.text = v.text; if (v.mit != null) x.mit = v.mit; } }); return L; };
  const SECS = [['con', 'Construction'], ['eng', 'Submittals'], ['pay', 'Payments and bonds'], ['gen', 'Overall and authorities']];
  // one tick per line: it goes to the highlights and to the slide of its section
  const narOn = nar => { if (!nar.ev) return narOld(nar); const L = nar.ev.filter(x => x.on && x.text.trim()).map(x => ({ s: x.sec, t: x.text.trim() })), of = k => L.filter(x => x.s === k).map(x => x.t); return { highlights: L.map(x => x.t), eng: of('eng'), con: of('con'), pay: of('pay') }; };
  const narOld = nar => Object.fromEntries(['highlights', 'eng', 'con', 'pay'].map(k => [k, (nar[k] || []).filter(x => x.on && x.text.trim()).map(x => x.text.trim())]));
  // list of lines with ticks: ticked lines can be edited, the others stay short
  function tickBox(el, L, o = {}) {
    if (!el) return; const row = (x, i) => `<div class="tkr ${x.on ? 'on' : ''}"><input type="checkbox" data-k="${i}" ${x.on ? 'checked' : ''} aria-label="${esc(x.text.slice(0, 80))}"><div class="tkb">${x.on ? `<textarea class="input" rows="${Math.min(6, Math.max(1, Math.ceil(x.text.length / (innerWidth < 700 ? 34 : 90))))}" data-x="${i}" ${o.max ? `maxlength="${o.max}"` : ''} placeholder="${t('Write the line')}">${esc(x.text)}</textarea>${o.mit ? `<input class="input sm" data-m="${i}" value="${esc(x.mit || '')}" placeholder="${t('Mitigation')}" style="margin-top:6px">` : ''}` : `<label data-l="${i}">${esc(x.text)}</label>`}${x.why ? `<div class="small muted">${esc(x.why)}${x.key && !x.on ? ` · <button type="button" class="linkbtn" data-dc="${i}">${t('Do not propose again')}</button>` : ''}</div>` : ''}</div></div>`;
    const grp = (src, h) => { const A = L.map((x, i) => [x, i]).filter(([x]) => src.includes(x.src)); if (!A.length) return ''; return `<div class="tkh"><span>${t(h)}</span>${A.length > 1 ? `<button type="button" class="linkbtn" data-all="${src.join()}">${t(A.every(([x]) => x.on) ? 'Untick all' : 'Tick all')}</button>` : ''}</div>${A.map(([x, i]) => row(x, i)).join('')}`; };
    if (o.secs) { const n = L.filter(x => x.on).length, old = L.filter(x => x.src === 'old').length, re = () => { tickBox(el, L, o); o.change && o.change(); };
      el.innerHTML = `${SECS.map(([k, h]) => { const A = L.map((x, i) => [x, i]).filter(([x]) => x.src !== 'old' && x.sec === k); return A.length ? `<div class="tkh"><span>${t(h)}</span></div>${A.map(([x, i]) => row(x, i) + (x.src === 'me' ? `<label class="tks small muted">${t('Place')} <select data-sc="${i}">${SECS.map(([q, l]) => `<option value="${q}" ${q === x.sec ? 'selected' : ''}>${t(l)}</option>`).join('')}</select></label>` : '')).join('')}` : ''; }).join('')}
        ${old ? `<details class="tko" ${el.dataset.o ? 'open' : ''}><summary>${t('Last report only, not repeated ({n})', { n: old })}</summary>${L.map((x, i) => x.src === 'old' ? row(x, i) : '').join('')}</details>` : ''}
        <div class="tkf"><button type="button" class="linkbtn" data-add>${t('+ Write a line')}</button><span class="small muted">${t('{n} ticked', { n })}</span></div>`;
      const d1 = $('details.tko', el); if (d1) d1.ontoggle = () => { el.dataset.o = d1.open ? '1' : ''; };
      $$('[data-k]', el).forEach(c => c.onchange = () => { const x = L[+c.dataset.k]; x.on = c.checked; if (x.src === 'me' && !x.on && !x.text.trim()) L.splice(L.indexOf(x), 1); re(); }); $$('[data-l]', el).forEach(c => c.onclick = () => { L[+c.dataset.l].on = true; re(); });
      $$('[data-x]', el).forEach(c => c.oninput = () => { L[+c.dataset.x].text = c.value; o.change && o.change(); }); $$('[data-sc]', el).forEach(c => c.onchange = () => { L[+c.dataset.sc].sec = c.value; re(); });
      $('[data-add]', el).onclick = () => { L.push({ o: null, text: '', why: '', on: true, src: 'me', sec: 'con' }); re(); const T = $$('textarea', el).filter(q => !q.value).pop(); if (T) T.focus(); }; return; }
    const old = L.filter(x => x.src === 'old').length, n = L.filter(x => x.on).length;
    el.innerHTML = `${grp(['last', 'me'], 'In the last report or added by you')}${grp(['new'], 'New – tick to include')}${!L.length ? `<p class="small muted" style="margin:4px 0">${t('Nothing proposed.')}</p>` : ''}
      ${old ? `<details class="tko" ${el.dataset.o ? 'open' : ''}><summary>${t('Last report only, not repeated ({n})', { n: old })}</summary>${L.map((x, i) => x.src === 'old' ? row(x, i) : '').join('')}</details>` : ''}
      <div class="tkf"><button type="button" class="linkbtn" data-add>${t('+ Write a line')}</button><span class="small muted">${o.lim ? t('{n} of {m} ticked', { n, m: o.lim }) : t('{n} ticked', { n })}</span></div>`;
    const re = () => { tickBox(el, L, o); o.change && o.change(); }, full = () => o.lim && L.filter(x => x.on).length >= o.lim && (toast(t('Up to {n} lines fit. Untick one first.', { n: o.lim }), true), true);
    const d0 = $('details.tko', el); if (d0) d0.ontoggle = () => { el.dataset.o = d0.open ? '1' : ''; };
    $$('[data-k]', el).forEach(c => c.onchange = () => { const x = L[+c.dataset.k]; if (c.checked && full()) { c.checked = false; return; } x.on = c.checked; if (x.src === 'me' && !x.on && !x.text.trim()) L.splice(L.indexOf(x), 1); re(); });
    $$('[data-l]', el).forEach(c => c.onclick = () => { if (full()) return; L[+c.dataset.l].on = true; re(); });
    $$('[data-x]', el).forEach(c => c.oninput = () => { L[+c.dataset.x].text = c.value; o.change && o.change(); }); $$('[data-m]', el).forEach(c => c.oninput = () => { L[+c.dataset.m].mit = c.value; o.change && o.change(); });
    $$('[data-all]', el).forEach(b => b.onclick = () => { const G = L.filter(x => b.dataset.all.split(',').includes(x.src)), on = !G.every(x => x.on); G.forEach(x => { if (!on) x.on = false; else if (!o.lim || L.filter(y => y.on).length < o.lim) x.on = true; }); re(); });
    $$('[data-dc]', el).forEach(b => b.onclick = () => { const x = L[+b.dataset.dc]; L.splice(+b.dataset.dc, 1); o.decline && o.decline(x); re(); });
    $('[data-add]', el).onclick = () => { if (full()) return; L.push({ o: null, text: '', why: '', on: true, src: 'me' }); re(); const T = $$('textarea', el).filter(q => !q.value).pop(); if (T) T.focus(); };
  }
  // look-ahead from the P6 export: construction by area, then engineering and procurement counts
  function autoLookahead(prog, dd, weekly) {
    const end = weekly ? addDays(dd, 7) : (() => { const x = new Date(dd + 'T00:00:00Z'); return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 2, 0)).toISOString().slice(0, 10); })();
    const A = Object.values(prog.acts), con = A.filter(a => a.id.startsWith('CON-'));
    const short = n => n.replace(/Pile Caps & Ground Beams/gi, 'pile caps & GB').replace(/ - /g, ' – ').replace(/\b(Formwork|Reinforcement|Concrete|Casting|Deshuttering|Curing|Surface|Preparation|Installation|Works?)\b/g, w => w.toLowerCase());
    const area = a => AREA[(a.wbs.split('.')[1] || '')] || '';
    const lines = [], add = (verb, list) => {
      const by = {}; list.forEach(a => { const k = short(a.name); (by[k] = by[k] || new Set()).add(area(a)); });
      Object.entries(by).forEach(([n, ar]) => lines.push(`${verb} ${[...ar].filter(Boolean).join(' & ')} ${n}.`.replace(/\s+/g, ' ')));
    };
    add('Continue', con.filter(a => a.status === 'TK_Active' && a.finish > end));
    add('Complete', con.filter(a => a.status === 'TK_Active' && a.finish <= end));
    add('Start', con.filter(a => a.status === 'TK_NotStart' && a.start <= end));
    const due = (re, f) => A.filter(a => re.test(a.id) && a.status !== 'TK_Complete' && f(a)).length;
    const subs = due(/^ENG-.*-SUB-/, a => a.finish <= end), apps = due(/^ENG-.*-APP-/, a => a.finish <= end);
    if (subs || apps) lines.push(`Engineering: ${subs ? `${subs} submissions` : ''}${subs && apps ? ' and ' : ''}${apps ? `${apps} approvals` : ''} due by ${fmt(end).replace(/[⁦⁩]/g, '')}.`);
    const pos = due(/^PRO-.*-PO-/, a => a.finish <= end), dls = due(/^PRO-.*-DEL-/, a => a.finish <= end);
    if (pos || dls) lines.push(`Procurement: ${pos ? `${pos} POs` : ''}${pos && dls ? ' and ' : ''}${dls ? `${dls} deliveries` : ''} due.`);
    return lines.slice(0, 12);
  }
  async function renderIssue(rerun) {
    if (!can('review')) return renderHome();
    const pid = S.project.id;
    if (IS.pid !== pid || rerun) {
      shell('Issue the report', `<div class="empty">${t('Loading…')}</div>`, { back: true });
      try {
        const [setupRow, exp, reps, fin, issues, photos] = await Promise.all([api.dashSetup(pid), api.latestP6Export(pid), api.reports(pid), api.financeLatest(pid).catch(() => null), api.issues(pid).catch(() => []), api.photosAll(pid).catch(() => [])]);
        if (!setupRow?.data?.baseline?.length) throw new Error(t('The plan set-up is missing. Publish the dashboard workbook once (Programme (P6) page).'));
        if (!exp) throw new Error(t('Load the P6 update export in Programme (P6) first.'));
        const text = new TextDecoder('latin1').decode(exp.bytes), prog = window.DashCalc.progressFromXER(window.XER, text);
        // 2.28.8: contract terms for the report when the finance update does not carry them: project terms, else the latest issued report that has them
        const terms0 = { ...(await api.terms(pid).catch(() => null) || {}) };
        for (const r of reps.slice().sort((a, b) => String(b.data_date).localeCompare(String(a.data_date))).slice(0, 6)) { if (terms0.advance_pct != null && terms0.retention_pct != null) break;
          const pc = await api.commercial(r.id).catch(() => null); if (pc) { terms0.advance_pct = terms0.advance_pct ?? pc.advance_pct ?? null; terms0.retention_pct = terms0.retention_pct ?? pc.retention_pct ?? null; } }
        IS.terms0 = terms0;
        Object.assign(IS, { pid, setup: setupRow.data, exp, text, prog, reps, fin, issues, photos: photos.filter(p => purposeOf(p) === 'progress'), dd: prog.dataDate, type: 'Weekly', pick: null, extra: null, lk: null, sel: null, seen: null, issT: Date.now(), stale: false, caps: null, built: null, add: null, risks: null });
      } catch (err) { shell('Issue the report', `<div class="card">${esc(err.message)}</div>`, { back: true }); IS.pid = null; return; }
    }
    const weekly = IS.type === 'Weekly', dd = IS.dd;
    const same = IS.reps.filter(r => r.report_type === IS.type && r.data_date < dd).sort((a, b) => b.data_date.localeCompare(a.data_date));
    const exists = IS.reps.find(r => r.report_type === IS.type && r.data_date === dd);
    const comm = IS.setup.commencement;
    const no = exists ? exists.report_no : weekly ? (same[0] ? same[0].report_no + Math.round((daysBetween(same[0].data_date, dd)) / 7) : 1)
      : (+dd.slice(0, 4) - +comm.slice(0, 4)) * 12 + (+dd.slice(5, 7) - +comm.slice(5, 7)) + 1;
    const prevDate = weekly ? addDays(dd, -7) : (() => { const x = new Date(dd + 'T00:00:00Z'); return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 0)).toISOString().slice(0, 10); })();
    const prevSnap = IS.reps.find(r => r.data_date === prevDate && r.data?.actual !== null && r.data?.actual !== undefined);
    const mp = await weekManpower(dd);
    const calc = window.DashCalc.calc(IS.setup, IS.prog, { dataDate: dd, reportType: IS.type, prevActual: prevSnap ? prevSnap.data.actual : null, manpowerActual: mp ? mp.avg : null });
    // issues: approved ones ticked; proposed ones unticked until the planner ticks them (= approves)
    // 2.26.3: the page keeps its state between visits, but the key issues are re-read after a visit to the Key issues page (and every minute):
    // issues added there after this page was first opened were missing from the issued dashboard (week 10, 20-Dec).
    if (IS.stale || Date.now() - (IS.issT || 0) > 60000) { try { IS.issues = await api.issues(pid); } catch (e) { console.warn(e); } if (IS.stale && IS.ppt) { IS.ppt.risk = null; IS.ppt.inp = null; } IS.stale = false; IS.issT = Date.now(); }
    const open = IS.issues.filter(x => x.status !== 'closed');
    if (!IS.sel) { IS.sel = {}; IS.seen = {}; }
    if (!IS.seen) IS.seen = {};
    // 2.32.0: one list to choose from: the open key issues (site and planner), the issues of the last issued report that are not open any more, and the open risks
    if (!IS.risks || IS.riskT !== IS.issT) { try { IS.risks = ((await api.registers(pid)).risks?.data?.rows || []).filter(r => r.status !== 'Closed'); } catch (e) { console.warn(e); IS.risks = IS.risks || []; } IS.riskT = IS.issT; }
    IS.add = IS.add || {};       // ticked lines that are not open key issues yet: { key: { text, on } }
    const nk = x => String(x || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim(), openK = new Set(open.map(x => nk(x.text))), openIds = new Set(open.map(x => 'iss:' + x.id));
    const lastRep = exists || same[0] || null, DR0 = issDraft.get(), lastIss = (lastRep?.data?.issues || []).filter(Boolean), lastK = new Set(lastIss.map(nk));
    // default ticks: in the last report, or added / approved by the planner after it was issued; the others wait un-ticked
    const inLast = x => lastK.has(nk(x.text)) || (lastRep?.data?.issue_ids || []).includes(x.id), since = lastRep?.updated_at || null, mineNew = x => x.status === 'active' && !!since && !!x.reviewed_at && x.reviewed_at > since;
    let nOn = open.filter(x => IS.sel[x.id]).length;
    open.slice().sort((a, b) => inLast(b) - inLast(a)).forEach(x => { if (!(x.id in IS.sel) || (IS.seen[x.id] !== undefined && IS.seen[x.id] !== x.status && x.status === 'active')) { const d = DR0.sel && x.id in DR0.sel ? DR0.sel[x.id] : x.status === 'active' && (inLast(x) || mineNew(x) || IS.seen[x.id] === 'proposed'); IS.sel[x.id] = !!d && nOn < 5; nOn += IS.sel[x.id] ? 1 : 0; } IS.seen[x.id] = x.status; });
    const fromLast = lastIss.filter(x => !openK.has(nk(x))).map(x => { const c = IS.issues.find(i => i.status === 'closed' && nk(i.text) === nk(x)); return { key: 'rep:' + nk(x), text: x, closed: c || null }; });
    const fromRisk = IS.risks.filter(r => r.description && !openIds.has(r.key) && !openK.has(nk(r.description)) && !lastK.has(nk(r.description))).sort((a, b) => b.prob * b.impact - a.prob * a.impact).map(r => ({ key: 'risk:' + (r.id ?? nk(r.description)), text: r.description, r }));
    const extraIss = [...fromLast, ...fromRisk]; extraIss.forEach(x => { if (IS.add[x.key]) return; const d = DR0.add && DR0.add[x.key] ? DR0.add[x.key] : { text: x.text.slice(0, 160), on: x.key.startsWith('rep:') && !x.closed }; IS.add[x.key] = { text: d.text, on: !!d.on && nOn < 5 }; nOn += IS.add[x.key].on ? 1 : 0; });
    const pickedN = () => open.filter(x => IS.sel[x.id]).length + extraIss.filter(x => IS.add[x.key]?.on).length;
    if (!IS.lk) IS.lk = applyLines(carryLines(autoLookahead(IS.prog, dd, weekly).map(x => ({ text: x, why: t('P6 programme') })), lastRep?.data?.lookahead), DR0.lk);
    // photos: one per frame from this period's PROGRESS photos only (not safety / QA-QC / closeout) (area match first, then the latest not used)
    const frames = (S.project.info?.photo_frames || []).slice(0, 6);
    while (frames.length < 6) frames.push({ area: t('Photo') + ' ' + (frames.length + 1), caption: '' });
    const from = weekly ? addDays(dd, -6) : addDays(prevDate, 1);
    const week = IS.photos.filter(p => (p.taken_on || '') >= addDays(from, -1) && (p.taken_on || '') <= addDays(dd, 1));
    if (!IS.pick) {
      const used = new Set(); IS.pick = frames.map(f => { const k = (f.area || '').toLowerCase(); const m = week.find(p => !used.has(p.id) && (p.area || '').toLowerCase() === k) || week.find(p => !used.has(p.id) && (p.area || '').toLowerCase().includes(k.split(' ')[0])); if (m) used.add(m.id); return m ? m.id : null; });
      IS.pick = IS.pick.map(id => id ?? (week.find(p => !used.has(p.id) && used.add(p.id)) || {}).id ?? null);
      IS.caps = frames.map((f, i) => { const p = IS.photos.find(x => x.id === IS.pick[i]); return (p && p.caption) || f.caption || ''; });
    }
    const ph = id => IS.photos.find(p => p.id === id);
    const c = IS.fin?.summary || {};
    shell('Issue the report', `
      <div class="seg" style="margin-bottom:12px"><button class="${weekly ? 'on' : ''}" data-ty="Weekly">${t('Weekly')}</button><button class="${!weekly ? 'on' : ''}" data-ty="Monthly">${t('Monthly')}</button></div>
      <div class="card"><div class="kvrow"><span><b>${weekly ? t('Weekly report {n}', { n: String(no).padStart(2, '0') }) : t('Monthly report {n}', { n: String(no).padStart(2, '0') })}</b> · ${t('Data date')} ${fmt(dd)}</span>${exists ? `<span class="badge">${t('Already issued – issuing again replaces it')}</span>` : ''}</div>
        <div class="small muted" style="margin-top:4px">${t('P6 export')}: ${esc(IS.exp.name)} · ${IS.prog.count} ${t('activities')}${calc.checks.length ? ` · <b class="bad">${calc.checks.map(esc).join(' · ')}</b>` : ''}</div>
        <div class="kv" style="margin-top:10px"><span>${t('Planned / actual')}</span><b>${pctTxt(calc.planned)} / ${pctTxt(calc.actual)}</b><span>${t('This period')}</span><b>${pctTxt(calc.planned_period)} / ${calc.actual_period === null ? '–' : pctTxt(calc.actual_period)}</b>
          <span>SPI · ${t('Slippage (days)')}</span><b>${calc.spi.toFixed(2)} · ${calc.slippage}</b><span>${t('Manpower this week')}</span><b>${mp ? t('{n} per day ({d} days in Daily)', { n: mp.avg, d: mp.days }) : '–'}</b>
          <span>${t('Commercial')}</span><b>${IS.fin ? t('Finance update as of {d}', { d: fmt(IS.fin.as_of) }) : t('No finance update yet')}</b></div>
        ${calc.actual_period === null ? `<div class="warnline">${t('No issued report on {d} – "actual this period" cannot be worked out.', { d: fmt(prevDate) })}</div>` : ''}</div>
      <div class="section-h"><h2>${t('Key issues')}</h2><a class="linkbtn" href="#/issues">${t('Manage')}</a></div>
      <div class="card isk"><div class="kvrow"><span class="small muted">${t('Points of the last report are ticked. New ones wait for your tick.')}</span><b class="small" id="isn5"></b></div>
        ${[[open.filter(inLast), t('In the last report')], [open.filter(x => !inLast(x)), t('Not in the last report – tick to include')]].map(([OL, h]) => OL.length ? `<div class="cardsec">${h}</div>` + OL.map(x => `<label class="switch-row" style="align-items:flex-start"><div><div>${esc(x.text)}</div><div class="small muted">${x.status === 'proposed' ? t('Raised by the site – tick to approve') : mineNew(x) && !inLast(x) ? t('Added or approved by you since the last report') : t('Approved')}</div></div><input type="checkbox" data-is="${x.id}" ${IS.sel[x.id] ? 'checked' : ''}></label>`).join('') : '').join('') || `<p class="small muted" style="margin:0">${t('No open key issues.')}</p>`}
        ${[[fromLast, lastRep ? t('In the last report ({n}), not in the open list', { n: (weekly ? 'WR-' : 'MR-') + String(lastRep.report_no).padStart(2, '0') }) : '', x => x.closed ? t('Closed since – tick to bring it back') : t('Carried over – untick to remove')],
          [fromRisk, t('From the open risks'), x => `${t('Risk')} · P${x.r.prob} × I${x.r.impact} = ${x.r.prob * x.r.impact}`]].map(([L, h, sub]) => L.length ? `<div class="cardsec">${h}</div>${L.map(x => { const A = IS.add[x.key];
            return `<label class="switch-row" style="align-items:flex-start"><div style="flex:1;min-width:0"><div>${esc(x.text)}</div><div class="small muted">${sub(x)}</div></div><input type="checkbox" data-ix="${esc(x.key)}" ${A?.on ? 'checked' : ''}></label><input class="input ${A?.on ? '' : 'hidden'}" data-ixt="${esc(x.key)}" maxlength="160" aria-label="${t('Wording on the report')}" value="${esc(A?.text ?? x.text.slice(0, 160))}" style="margin:0 0 8px">`; }).join('')}` : '').join('')}
        <div class="row2" style="margin-top:8px"><input class="input" id="isn" maxlength="160" placeholder="${t('Add a key issue')}"><button class="btn ghost" id="isa" style="flex:none">${t('Add')}</button></div>
        <p class="small muted" style="margin:6px 0 0">${t('The report shows up to 5; the Excel backup keeps the first 3.')} ${t('A ticked risk or old issue joins the open key issues when the report is issued.')}</p></div>
      <div class="section-h"><h2>${t('Look-ahead')}</h2><button class="linkbtn" id="lre">${t('Rebuild from the programme')}</button></div>
      <div class="card" id="lkbox"></div>
      <div class="section-h"><h2>${t('Photos')}</h2><span class="small muted">${t('{n} site photos this period', { n: week.length })}</span></div>
      <div class="isph">${frames.map((f, i) => { const p = ph(IS.pick[i]); return `<div class="card flat isf"><div class="small"><b>${esc((f.area || '').toUpperCase())}</b></div>
        <button class="isimg" data-pp="${i}">${p ? `<img src="${esc(p.url)}" alt="">` : `<span class="small muted">${t('Choose photo')}</span>`}</button>
        <input class="input" data-cap="${i}" value="${esc(IS.caps[i] || '')}" maxlength="60" placeholder="${t('Caption')}"></div>`; }).join('')}</div>
      <div class="section-h"><h2>${t('PowerPoint reports')}</h2><span class="small muted">${weekly ? t('High Management + Detailed') : t('Monthly report')}</span></div>
      <div id="pptbox"><div class="card flat small muted">${t('Loading…')}</div></div>
      <div class="section-h"><h2>${t('Preview')}</h2><button class="linkbtn" id="pvr">${t('Update preview')}</button></div>
      <div class="dpwrap" id="pvw"><div id="pv"></div></div>
      <button class="btn block" id="iss" style="margin-top:14px">${exists ? t('Issue again (replace)') : t('Issue {r}', { r: weekly ? 'WR-' + String(no).padStart(2, '0') : 'MR-' + String(no).padStart(2, '0') })}</button>
      <button class="btn ghost block" id="dry" style="margin-top:8px">${t('Download the PDF only (not issued)')}</button>
      <div class="small muted" id="isst" style="margin-top:8px"></div>`, { back: true });
    $$('[data-ty]').forEach(b => b.onclick = () => { IS.type = b.dataset.ty; IS.lk = null; IS.sel = null; IS.add = null; IS.pick = null; IS.extra = null; renderIssue(); });
    const cnt5 = () => { const n = pickedN(), el = $('#isn5'); if (el) { el.textContent = t('{n} of 5 selected', { n }); el.style.color = n > 5 ? 'var(--late)' : ''; } return n; }; cnt5();
    const tick5 = (b, set) => { set(b.checked); if (b.checked && cnt5() > 5) { b.checked = false; set(false); toast(t('The report shows 5 key issues at most. Untick one first.'), true); } cnt5(); };
    $$('[data-is]').forEach(b => b.onchange = () => tick5(b, on => { IS.sel[b.dataset.is] = on; }));
    $$('[data-ix]').forEach(b => { const k = b.dataset.ix, tx = $$('[data-ixt]').find(x => x.dataset.ixt === k); tx.oninput = () => { IS.add[k] = { ...IS.add[k], text: tx.value }; };
      b.onchange = () => tick5(b, on => { IS.add[k] = { text: tx.value, on }; tx.classList.toggle('hidden', !on); }); });
    $('#isa').onclick = async () => { const v = $('#isn').value.trim(); if (!v) return; try { const r = await api.addIssue(pid, v, 'active'); IS.issues.unshift(r); IS.sel[r.id] = pickedN() < 5; if (!IS.sel[r.id]) toast(t('The report shows 5 key issues at most. Untick one first.'), true); renderIssue(); } catch (e) { toast(e.message, true); } };
    const keepSel = () => issDraft.set({ sel: IS.sel, add: IS.add }), lkBox = () => tickBox($('#lkbox'), IS.lk, { lim: 5, change: () => issDraft.set({ lk: packLines(IS.lk) }) }); lkBox();
    $('main').addEventListener('change', e => { if (e.target.closest('.isk')) setTimeout(keepSel, 0); });
    $('#lre').onclick = () => { issDraft.set({ lk: null }); IS.lk = carryLines(autoLookahead(IS.prog, dd, weekly).map(x => ({ text: x, why: t('P6 programme') })), lastRep?.data?.lookahead); lkBox(); };
    $$('[data-cap]').forEach(x => x.oninput = () => { IS.caps[+x.dataset.cap] = x.value; });
    $$('[data-pp]').forEach(b => b.onclick = () => {
      const i = +b.dataset.pp, pool = week.length ? week : IS.photos.slice(0, 60);
      sheet(`<h2>${esc(frames[i].area)}</h2><p class="small muted">${t('Tap a photo for this frame.')}</p>${dayAcc(byDate(pool), d => `<div class="gal">${byDate(pool)[d].map(p => `<button data-ch="${p.id}" class="${IS.pick[i] === p.id ? 'sel' : ''}"><img src="${esc(p.url)}" alt="" loading="lazy"><em>${esc(p.area || '')}</em></button>`).join('')}</div>`)}`,
        (el, close) => $$('[data-ch]', el).forEach(x => x.onclick = () => { const id = +x.dataset.ch || x.dataset.ch; IS.pick[i] = id; const p = ph(id); if (p && p.caption) IS.caps[i] = p.caption; close(); renderIssue(); }));
    });
    // build the report (snapshot + page model) from what is on screen
    const build = async () => {
      const issues = IS.issues.filter(x => x.status !== 'closed' && IS.sel[x.id]).map(x => x.text).concat(extraIss.filter(x => IS.add[x.key]?.on).map(x => (IS.add[x.key].text || x.text).trim() || x.text)).slice(0, 5);
      const look = IS.lk.filter(x => x.on && x.text.trim()).map(x => x.text.trim()).slice(0, 5);
      const photos = frames.map((f, i) => { const p = ph(IS.pick[i]); return { area: f.area, caption: IS.caps[i] || '', date: p ? p.taken_on : null, file: p ? (p.file_path || '').split('/').pop() : '', _p: p }; });
      const commercial = { contract_sum: c.contract_sum ?? IS.setup.contract_sum, ipc_no: c.ipc_no ?? 0, certified: c.certified ?? 0, paid: c.paid ?? 0, advance_pct: c.advance_pct ?? IS.terms0?.advance_pct ?? null, advance_recovered: c.advance_recovered ?? 0,
        retention_pct: c.retention_pct ?? IS.terms0?.retention_pct ?? null, retention_held: c.retention_held ?? 0, vo_approved_no: c.vo_approved_no ?? 0, vo_approved_value: c.vo_approved_value ?? 0, vo_pending_no: c.vo_pending_no ?? 0, vo_pending_value: c.vo_pending_value ?? 0 };
      const data = { ...calc, issues, issue_ids: IS.issues.filter(x => x.status !== 'closed' && IS.sel[x.id]).map(x => x.id), ...(IS.ppt && IS.ppt.key === IS.type + dd && IS.ppt.nar ? { narrative: narOn(IS.ppt.nar) } : lastRep && exists && exists.data.narrative ? { narrative: exists.data.narrative } : {}), lookahead: look, photos: photos.map(({ _p, ...x }) => x), commencement: IS.setup.commencement, completion: IS.setup.completion };
      delete data.checks; delete data.activities; delete data.matched; delete data.planned_value; delete data.data_date;
      return { snap: { data_date: dd, report_type: IS.type, report_no: no, data, commercial }, photos };
    };
    // the page with photos as same-origin blobs (needed for the PDF)
    const page = async (b, forPdf) => {
      const urls = await Promise.all(b.photos.map(async x => { if (!x._p) return null; if (!forPdf) return x._p.url; try { return URL.createObjectURL(await api.photoBlob(x._p.file_path)); } catch (e) { return null; } }));
      const logo = forPdf ? await window.DashPage.rasterize('img/logo-dark.svg') : 'img/logo-dark.svg';
      const m = window.DashPage.model({ ...b.snap.data, data_date: dd }, IS.setup, IS.reps.filter(r => r.data_date !== dd || r.report_type !== IS.type), S.project, b.snap.commercial, { reportType: IS.type, reportNo: no, photos: b.photos.map((x, i) => ({ title: x.area, url: urls[i], caption: x.caption, date: x.date })) });
      return window.DashPage.html(m, logo);
    };
    const fit = () => { const w = $('#pvw'); if (!w) return; const sc = w.clientWidth / 1810; $('#pv').style.transform = `scale(${sc})`; w.style.height = Math.ceil(1280 * sc) + 'px'; };
    const showPreview = async () => { $('#pv').innerHTML = await page(await build(), false); fit(); };
    $('#pvr').onclick = showPreview; showPreview(); window.addEventListener('resize', fit, { once: true });
    const makePdf = async b => {
      await loadScriptOnce(LIBS.h2c[0], () => window.html2canvas, LIBS.h2c[1]); await loadScriptOnce(LIBS.pdf[0], () => window.jspdf, LIBS.pdf[1]);
      const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-20000px;top:0;width:1810px;height:1280px;'; host.innerHTML = await page(b, true); document.body.appendChild(host);
      await Promise.all([...host.querySelectorAll('img')].map(im => im.decode ? im.decode().catch(() => {}) : null));
      try { return await window.DashPage.pdf(window.html2canvas, window.jspdf.jsPDF, host.querySelector('.dp')); } finally { host.remove(); }
    };
    const fileName = ext => `${weekly ? 'Weekly' : 'Monthly'} Progress Dashboard ${String(no).padStart(2, '0')}_${(S.project.name || '').split(' with ')[0]}_CutOff_${fmt(dd).replace(/[⁦⁩]/g, '').replace(/-(\d\d)$/, '-20$1')}.${ext}`;
    // ---------------- PowerPoint reports (last issued deck = template; registers; narrative approved by the planner)
    const DECKS = weekly ? [['hm', 'High Management weekly report', n => `Weekly Report ${n}`], ['det', 'Detailed weekly report', n => `Detailed Weekly Report ${n}`]] : [['mon', 'Monthly report', n => `Monthly Report ${n}`]];
    const deckName = (k, nm) => `${nm(String(no).padStart(2, '0'))}_${(S.project.name || '').split(' with ')[0]}_CutOff_${fmt(dd).replace(/[⁦⁩]/g, '').replace(/-(\d\d)$/, '-20$1')}.pptx`;
    const tplFor = k => { const L = IS.reps.filter(r => r[`pptx_${k}_path`] && r.data_date <= dd).sort((x, y) => y.data_date.localeCompare(x.data_date)); return L.find(r => r.data_date < dd) || L[0] || null; };
    const P = IS.ppt = IS.ppt && IS.ppt.key === IS.type + dd ? IS.ppt : { key: IS.type + dd, nar: null, hse: {}, regs: null, model: null };
    const pfrom = weekly ? addDays(dd, -6) : addDays(prevDate, 1);
    const narOut = () => narOn(P.nar);
    // the wording of the last report: kept with the report from 2.45.0; for older reports it is read from the issued PowerPoint
    async function lastNarrative() {
      if (lastRep?.data?.narrative) return lastRep.data.narrative;
      const k = weekly ? 'det' : 'mon', path = lastRep && lastRep[`pptx_${k}_path`]; if (!path) return {};
      try { await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]); return await window.DeckReports.readNarrative(await window.DeckFill.open(window.JSZip, await (await api.fileBlob('reports', path)).arrayBuffer())); } catch (e) { console.warn('last narrative', e); P.nolast = true; return {}; }
    }
    async function deckInputs() {
      if (P.inp) return P.inp;
      const T = window.XER.parseXER(IS.text);
      const [log, R, days, eqRows, res, entries] = await Promise.all([latestLog().catch(() => null), api.registers(pid), api.dailyRange(pid, pfrom, dd).catch(() => []), api.dailyEquipRange(pid, addDays(dd, -200), dd).catch(() => []), S.res ? S.res : api.resources(pid), api.progressEntries(pid).catch(() => [])]), pours = api.pours ? await api.pours(pid).catch(() => []) : [];
      S.res = res;
      const regs = {}; Object.entries(R).forEach(([k, v]) => regs[k] = JSON.parse(JSON.stringify(v.data)));
      const byDay = {}; days.forEach(r => { byDay[r.day] = (byDay[r.day] || 0) + (+r.mabani || 0) + (+r.subcontractor || 0); });
      P.inp = { DC: window.DashCalc, setup: IS.setup, prog: IS.prog, T, calc, type: IS.type, no, cutoff: dd, from: pfrom, reportDate: today(), log, finance: IS.fin, res,
        daily: { days: Object.entries(byDay).map(([day, total]) => ({ day, total })), equipment: eqRows.filter(r => r.day >= pfrom) }, eqAll: eqRows, registers: regs, entries, pours, hse: P.hse };
      return P.inp;
    }
    // the two histograms (dashboard style) as PNG pictures
    async function histograms(inp) {
      const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const eom = k => { const x = new Date(dd + 'T00:00:00Z'); return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + k + 1, 0)).toISOString().slice(0, 10); };
      const months = []; for (let k = -5; k <= 3; k++) months.push(eom(k));
      const comm = IS.setup.commencement, wk = IS.reps.filter(r => r.report_type === 'Weekly' && r.data_date < dd).map(r => [r.data_date, r.data?.manpower?.actual]).concat([[dd, mp ? mp.avg : null]]);
      const mpRows = months.map(m => { const v = wk.filter(([d, x]) => d.slice(0, 7) === m.slice(0, 7) && x !== null && x !== undefined).map(x => x[1]);
        return { label: MON[+m.slice(5, 7) - 1], planned: m < comm ? null : ((IS.setup.manpower_plan.find(x => x[0] === m) || [])[1] ?? null), actual: m <= eom(0) && v.length ? v.reduce((a, x) => a + x, 0) / v.length : null, future: m > eom(0) }; });
      const EP = IS.setup.equipment_plan, perDay = {}; (inp.eqAll || []).forEach(r => { perDay[r.day] = (perDay[r.day] || 0) + (+r.qty || 0); });
      const eqRows = months.map(m => { const v = Object.entries(perDay).filter(([d]) => d.slice(0, 7) === m.slice(0, 7)).map(x => x[1]);
        return { label: MON[+m.slice(5, 7) - 1], planned: m < comm || !EP ? null : (EP.total[m.slice(0, 7)] ?? 0), actual: m <= eom(0) && m >= comm ? (v.length ? Math.max(...v) : 0) : null, future: m > eom(0) }; });
      const png = async svg => { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
        const c = document.createElement('canvas'); c.width = 1600; c.height = 660; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 1600, 660);
        const blob = await new Promise(r => c.toBlob(r, 'image/png')); return { bytes: new Uint8Array(await blob.arrayBuffer()), w: 800, h: 330, ext: 'png' }; };
      return { manpower: await png(window.DeckReports.histSvg(window.DashPage, mpRows, 'Manpower – average daily headcount per month', 'Avg. daily headcount')),
        equipment: EP ? await png(window.DeckReports.histSvg(window.DashPage, eqRows, 'Equipment – maximum units on site per month', 'Units')) : null };
    }
    async function renderPPT() {
      const box = $('#pptbox'); if (!box) return;
      const miss = DECKS.filter(([k]) => !tplFor(k));
      let inp; try { inp = await deckInputs(); } catch (e) { box.innerHTML = `<div class="card">${esc(e.message)}</div>`; return; }
      if (!P.nar) { P.model = window.DeckReports.model(inp); const d = window.DeckReports.events(P.model, inp), last = await lastNarrative(), sv = issDraft.get().nar || {}, lastSec = {}, sec0 = {}; [['pay', 'pay'], ['eng', 'eng'], ['con', 'con'], ['highlights', 'gen']].forEach(([k, s]) => (last[k] || []).forEach(x => { if (!lastSec[lkKey(x)]) lastSec[lkKey(x)] = s; })); d.forEach(x => sec0[lkKey(x.text)] = x.sec); P.nar = { ev: carryLines(d, [...new Set(['con', 'eng', 'pay', 'highlights'].flatMap(k => last[k] || []))].filter(x => !weekly || !(/^(Contract Value|Certified to date)/i.test(x) || /^(Adv|IPA|IPC)[^:]*:.*AED/i.test(x)))).map(x => ({ ...x, sec: sec0[lkKey(x.text)] || lastSec[lkKey(x.text)] || 'gen' })) }; applyLines(P.nar.ev, sv.ev); P.nar.ev.forEach(x => { if (!x.sec) x.sec = 'gen'; }); if (!$('#pptbox')) return; }
      // risks: open risks of the register were in the last report and come ticked (un-tick = not in this report, stays in the register); proposals come un-ticked
      if (!P.risk) { P.reg0 = inp.registers.risks || { rows: [] }; P.reg0.rows = P.reg0.rows || []; P.dec = issDraft.get().dec || [];
        const pr = window.Registers.proposeRisks({ calc, prog: IS.prog, cutoff: dd, log: inp.log, entries: inp.entries, issues: IS.issues, finance: IS.fin, rows: P.reg0.rows, declined: [...(P.reg0.declined || []), ...P.dec] });
        P.risk = applyLines([...P.reg0.rows.map((q, i) => [q, i]).filter(([q]) => q.status !== 'Closed').map(([q, i]) => ({ o: 'r' + (q.id ?? i), row: i, text: q.description, mit: q.mitigation || '', why: `P${q.prob} × I${q.impact} = ${q.prob * q.impact}`, on: !q.off, src: 'last' })),
          ...pr.map(q => ({ o: q.key, key: q.key, p: q, text: q.description, mit: q.mitigation || '', why: `${q.why} · P${q.prob} × I${q.impact} = ${q.prob * q.impact}`, on: false, src: 'new' }))]);
        P.risk.forEach(x => { const k = (P.reg0.rows[x.row] || {}).key || ''; if (!k.startsWith('sub:')) return; const its = (inp.log?.items || []).filter(i => (i.ref || i.description) === k.slice(4)); if (!its.length || its.some(i => ['C', 'D'].includes(i.status))) return; const v = (its[0].revisions || []).length - 1, r = (its[0].revisions || [])[v] || {}, d = s => s ? fmt(s).replace(/[⁦⁩]/g, '').replace(/-(\d\d)$/, '-20$1') : '';
          if (its.every(i => ['A', 'B', 'NR'].includes(i.status))) { x.on = false; x.why = t('Approved since – no longer a risk'); } else if (r.submitted && !r.returned) { x.mit = `Rev.${String(v).padStart(2, '0')} resubmitted on ${d(r.submitted)}, under review`; x.why += ' · ' + t('updated from the log'); } });
        applyLines(P.risk, issDraft.get().risk); }
      const noc = inp.registers.authority ? window.Registers.nocRows(inp.registers.authority, pfrom, dd) : [];
      const sec = (key, title) => `<div class="card"><b>${t(title)}</b><div data-tb="${key}"></div></div>`;
      // monthly report: the 6 dashboard photos + 2 more progress photos of the period (proposed, can be changed)
      if (!weekly && !IS.extra) {
        const taken = new Set(IS.pick.filter(Boolean)), areas = new Set(IS.pick.map(id => (ph(id)?.area || '').toLowerCase()));
        const pool = week.filter(p => !taken.has(p.id)).sort((x, y) => (x.taken_on || '').localeCompare(y.taken_on || ''));
        const half = Math.ceil(pool.length / 2), pickFrom = (arr, not) => arr.find(p => p.id !== not && !areas.has((p.area || '').toLowerCase())) || arr.find(p => p.id !== not);
        const a = pickFrom(pool.slice(0, half)) || pickFrom(pool), b2 = pickFrom(pool.slice(half), a?.id) || pickFrom(pool, a?.id);
        IS.extra = [a, b2].map(p => ({ id: p ? p.id : null, cap: p ? (p.caption || p.area || '') : '' }));
      }
      const xph = !weekly ? `<div class="card"><b>${t('Monthly report – 2 more photos')}</b><p class="small muted" style="margin:4px 0 8px">${t('Photos 07 and 08, after the 6 dashboard photos. Proposed from this month’s progress photos – tap to change.')}</p>
        <div class="two">${IS.extra.map((x, i) => { const p = ph(x.id); return `<div><button class="ph-pick" data-xp="${i}" style="width:100%;aspect-ratio:4/3;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#eee;padding:0">${p ? `<img src="${esc(p.url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : t('Choose')}</button>
          <input class="input" data-xc="${i}" value="${esc(x.cap)}" placeholder="${t('Caption')}" style="margin-top:6px"><div class="small muted">${p ? esc((p.area || '') + ' · ' + fmt(p.taken_on).replace(/[⁦⁩]/g, '')) : ''}</div></div>`; }).join('')}</div></div>` : '';
      const H = [['lti', 'Lost Time Injury'], ['rwc', 'Restricted Work Case'], ['mtc', 'Medical Treatment'], ['fac', 'First Aid Case'], ['nm', 'Near Miss'], ['pd', 'Property Damage'], ['envMinor', 'Environment Minor'], ['envMajor', 'Environment Major']];
      box.innerHTML = `
        ${miss.length ? `<div class="card"><b>${t('Template needed once')}</b><p class="small muted" style="margin:4px 0 8px">${t('Choose the last issued deck. After this, each issued deck becomes the template for the next one.')}</p>
          ${miss.map(([k, l]) => `<label class="drop" style="margin-top:6px"><div><b>${t(l)}</b> (.pptx)</div><input type="file" accept=".pptx" data-tpl="${k}" style="display:none"></label>`).join('')}</div>` :
          `<div class="card flat small">${DECKS.map(([k, l]) => `${t(l)}: ${t('template')} = ${t('report of')} ${fmt(tplFor(k).data_date)}`).join('<br>')}</div>`}
        ${P.nolast ? `<div class="warnline">${t('The wording of the last report could not be read, so every line comes un-ticked.')}</div>` : ''}<div class="card"><b>${t('What happened this period')}</b><p class="small muted" style="margin:4px 0 0">${t('Tick each line once. The app puts it in the highlights and on its own slide.')}</p><div data-tb="ev"></div></div>
        <p class="small muted" style="margin:0 2px 10px">${t('Material and shop drawing counts are filled from the log (rejected not counted).')}</p><div class="card"><b>${t('Risks on the report')}</b><div data-tb="risk"></div></div>
        ${xph}<div class="card"><b>${t('HSE this period')}</b><p class="small muted" style="margin:4px 0 8px">${t('Manhours = man-days × 8 from Daily: {h}. Enter incidents if any.', { h: Math.round(P.model.manpower.hours).toLocaleString('en-US') })}</p>
          <div class="two">${H.map(([k, l]) => `<div class="field" style="margin:0 0 6px"><label class="small">${t(l)}</label><input class="input num" inputmode="numeric" data-hse="${k}" value="${P.hse[k] || 0}"></div>`).join('')}</div></div>
        <div class="card flat small">${t('NOC / permits on the report')}: ${noc.length} (${noc.filter(r => r.overdue).length} ${t('overdue')}) · <a href="#/authorities">${t('Authority Matrix')}</a></div>
        <button class="btn ghost block" id="pptdry" ${miss.length ? 'disabled' : ''}>${t('Download PowerPoint only (not issued)')}</button>`;
      tickBox($('[data-tb="ev"]', box), P.nar.ev, { secs: true, change: () => issDraft.set({ nar: { ev: packLines(P.nar.ev) } }) });
      tickBox($('[data-tb="risk"]', box), P.risk, { mit: true, change: () => issDraft.set({ risk: packLines(P.risk) }), decline: x => { P.dec.push(x.key); issDraft.set({ dec: P.dec }); } });
      $$('[data-xc]', box).forEach(c => c.oninput = () => { IS.extra[+c.dataset.xc].cap = c.value; });
      $$('[data-xp]', box).forEach(b => b.onclick = () => { const i = +b.dataset.xp, pool = (week.length ? week : IS.photos.slice(0, 60)).filter(p => !IS.pick.includes(p.id));
        sheet(`<h2>${t('Photo')} ${String(7 + i).padStart(2, '0')}</h2><p class="small muted">${t('Tap a photo.')}</p><div class="gal">${pool.map(p => `<button data-xch="${p.id}" class="${IS.extra[i].id === p.id ? 'sel' : ''}"><img src="${esc(p.url)}" alt=""><em>${esc(p.area || '')} · ${esc(fmt(p.taken_on).replace(/[⁦⁩]/g, ''))}</em></button>`).join('')}</div>`,
          (el, close) => $$('[data-xch]', el).forEach(x => x.onclick = () => { const id = +x.dataset.xch || x.dataset.xch, p = ph(id); IS.extra[i] = { id, cap: (p && (p.caption || p.area)) || '' }; close(); renderPPT(); })); });
      $$('[data-hse]', box).forEach(c => c.oninput = () => { c.value = c.value.replace(/\D/g, ''); P.hse[c.dataset.hse] = +c.value || 0; });
      $$('[data-tpl]', box).forEach(inpEl => inpEl.onchange = async () => {
        const f = inpEl.files[0]; if (!f) return; const k = inpEl.dataset.tpl;
        const prev = IS.reps.filter(r => r.report_type === IS.type && r.data_date <= dd).sort((x, y) => y.data_date.localeCompare(x.data_date))[0];
        if (!prev) { toast(t('No issued report to attach the template to.'), true); return; }
        try { const path = await api.saveDeck(pid, [prev.id], k, f, f.name); prev[`pptx_${k}_path`] = path; toast(t('Template saved')); renderPPT(); } catch (e) { toast(e.message, true); }
      });
      if ($('#pptdry')) $('#pptdry').onclick = async () => { const st = $('#isst'); $('#pptdry').disabled = true; st.textContent = t('Making the PowerPoint reports…');
        try { for (const d of await makeDecks(await build())) save(d.blob, d.name); st.textContent = ''; } catch (e) { console.error(e); toast(e.message, true); st.textContent = e.message; } $('#pptdry').disabled = false; };
    }
    // the register as it goes on the report and as it is kept after issue
    const riskRows = () => { let id = Math.max(0, ...P.reg0.rows.map(q => q.id || 0)); const rows = P.reg0.rows.map((q, i) => { const x = P.risk.find(y => y.row === i); if (!x) return q; const { off, ...z } = q; return { ...z, description: x.text.trim() || q.description, mitigation: x.mit, ...(x.on ? {} : { off: true }) }; });
      P.risk.filter(x => x.row === undefined && x.on && x.text.trim()).forEach(x => rows.push({ id: ++id, ...(x.key ? { key: x.key } : {}), description: x.text.trim(), prob: x.p?.prob || 2, impact: x.p?.impact || 3, mitigation: x.mit || '', status: 'Open', source: x.p?.why || '', updated: today() })); return rows; };
    async function makeDecks(b) {
      await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]);
      const inp = await deckInputs(); inp.hse = P.hse; inp.hist = await histograms(inp); if (P.risk) inp.registers.risks = { ...P.reg0, rows: riskRows().filter(q => !q.off) };
      const M = window.DeckReports.model(inp);
      const nar = narOut();
      const ph = [];
      for (const x of b.photos) { if (!x._p) continue; const blob = await api.photoBlob(x._p.file_path); const bm = await createImageBitmap(blob); ph.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: bm.width, h: bm.height, caption: x.caption || x.area, date: x.date }); }
      if (!weekly) for (const x of IS.extra || []) { const p = IS.photos.find(q => q.id === x.id); if (!p) continue; const blob = await api.photoBlob(p.file_path); const bm = await createImageBitmap(blob); ph.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: bm.width, h: bm.height, caption: x.cap || p.area || '', date: p.taken_on }); }
      const out = [];
      for (const [k, l, nm] of DECKS) {
        const tp = tplFor(k); if (!tp) throw new Error(t('Template needed once') + ': ' + t(l));
        const deck = await window.DeckFill.open(window.JSZip, await (await api.fileBlob('reports', tp[`pptx_${k}_path`])).arrayBuffer());
        if (k === 'hm') await window.DeckReports.fillHM(deck, M, nar, ph); else await window.DeckReports.fillDetailed(deck, M, nar, ph);
        out.push({ kind: k, name: deckName(k, nm), blob: new Blob([await deck.save()], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }) });
      }
      return out;
    }
    const pptReady = renderPPT().catch(e => console.warn(e));
    const plain = v => String(v).replace(/[\u2066-\u2069\u200e\u200f]/g, '');
    const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
    $('#dry').onclick = async () => { const st = $('#isst'); $('#dry').disabled = true; st.textContent = t('Making the PDF…'); try { save(await makePdf(await build()), fileName('pdf')); st.textContent = ''; } catch (e) { toast(e.message, true); st.textContent = e.message; } $('#dry').disabled = false; };
    $('#iss').onclick = async () => {
      $('#iss').disabled = true; await pptReady; $('#iss').disabled = false;
      if (P.nar) { const own = new Set(P.nar.ev.filter(x => x.on && (x.src === 'me' || x.text !== x.o || x.src === 'old')).map(x => x.text.trim())), two2 = window.DeckReports.overlaps(narOut().highlights).filter(([a, b]) => own.has(a) || own.has(b)), W = two2.map(([a, b]) => `${t('Two lines about the same thing:')}<br>1. ${esc(a)}<br>2. ${esc(b)}`); if (W.length && !await askCheck(W, ['Go back and correct', 'Keep both and continue'])) return; }
      if (!confirm(exists ? t('Issue again and replace {r}?', { r: fmt(dd).replace(/[⁦⁩]/g, '') }) : t('Issue the report now? It becomes the latest report for everyone.'))) return;
      const none = P.nar ? [['highlights', 'What happened this period'], ['con', 'Construction']].filter(([k]) => !narOut()[k].length).map(x => t(x[1])) : [], noL = !IS.lk.some(x => x.on && x.text.trim());
      if ((none.length || noL) && !confirm(t('Nothing is ticked in: {s}. Issue anyway?', { s: [...none, ...(noL ? [t('Look-ahead')] : [])].join(', ') }))) return;
      const st = $('#isst'), btn = $('#iss'); btn.disabled = true;
      try {
        const b = await build();
        st.textContent = t('Approving key issues…');
        for (const x of IS.issues.filter(x => x.status === 'proposed' && IS.sel[x.id])) await api.updateIssue(x.id, { status: 'active' });
        // 2.32.0: a ticked point of the last report or a ticked risk becomes an open key issue (a closed one is opened again)
        for (const x of extraIss.filter(x => IS.add[x.key]?.on)) { const tx = (IS.add[x.key].text || x.text).trim() || x.text;
          const r = x.closed ? await api.updateIssue(x.closed.id, { status: 'active', text: tx }) : await api.addIssue(pid, tx, 'active');
          IS.issues = [r, ...IS.issues.filter(i => i.id !== r.id)]; IS.sel[r.id] = true; delete IS.add[x.key]; }
        st.textContent = t('Saving the report…');
        await api.saveReports(pid, [b.snap]);
        const snapRow = (await api.reports(pid)).find(r => r.data_date === dd && r.report_type === IS.type);
        st.textContent = t('Saving engineering and QA/QC figures…');
        if (snapRow) { try { const e = await engSnap(pid, dd); if (e) { await api.setSnapEng(snapRow.id, e); if (S.engCache) delete S.engCache[snapRow.id]; } } catch (e) { console.warn('eng snapshot', e); } }
        st.textContent = t('Saving photos…');
        for (const [i, x] of b.photos.entries()) if (x._p) { try { await api.saveReportPhoto(pid, dd, i + 1, await shrink(await api.photoBlob(x._p.file_path), 1600), { area: x.area, caption: x.caption || null, taken_on: x.date || dd }); } catch (e) { console.warn('photo', e); } }
        st.textContent = t('Making the PDF…');
        const pdfBlob = await makePdf(b);
        await api.saveIssuedFile(pid, [snapRow.id], 'pdf', pdfBlob, fileName('pdf'));
        st.textContent = t('Updating the Excel backup…');
        const tpl = IS.reps.filter(r => r.xlsm_path).sort((x, y) => y.data_date.localeCompare(x.data_date))[0];
        let xBlob = null;
        if (tpl) {
          await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]);
          const tb = await api.fileBlob('reports', tpl.xlsm_path);
          const now = new Date(), savedOn = (now.getTime() + 4 * 3600e3) / 864e5 + 25569;
          const r = await window.DashXlsx.fill(window.JSZip, window.XER, await tb.arrayBuffer(), IS.text, { dataDate: dd, manpower: mp ? mp.avg : null, fileName: IS.exp.name, stamp: now.toLocaleString('en-GB', { timeZone: 'Asia/Dubai' }),
            texts: { issues: b.snap.data.issues, lookahead: b.snap.data.lookahead, captions: b.photos.map(x => x.caption) }, log: b.snap, savedOn });
          xBlob = new Blob([r.bytes], { type: 'application/vnd.ms-excel.sheet.macroEnabled.12' });
          await api.saveIssuedFile(pid, [snapRow.id], 'xlsm', xBlob, fileName('xlsm'));
        }
        let decks = [];
        if (DECKS.every(([k]) => tplFor(k))) {
          st.textContent = t('Making the PowerPoint reports…');
          decks = await makeDecks(b);
          for (const d of decks) await api.saveDeck(pid, [snapRow.id], d.kind, d.blob, d.name);
        }
        if (P.risk) { const nw = { ...P.reg0, rows: riskRows(), declined: [...new Set([...(P.reg0.declined || []), ...P.dec])] }; if (JSON.stringify(nw) !== JSON.stringify(P.reg0)) await api.saveRegister(pid, 'risks', nw); }
        issDraft.clear(); IS.ppt = null; S.reports = null; S.curve = null; IS.pid = null;
        st.textContent = '';
        sheet(`<h2>${t('Report issued')}</h2><p>${t('It is now the latest report in Overview. The PDF and the Excel backup are kept with it.')}</p>
          ${decks.map((d, i) => `<button class="btn ghost block" data-dk="${i}" style="margin-bottom:8px">${t('Download')} ${esc(d.name)}</button>`).join('')}
          <button class="btn block" id="dlp">${t('Download the PDF')}</button>${xBlob ? `<button class="btn ghost block" id="dlx" style="margin-top:8px">${t('Download the Excel backup')}</button>` : `<p class="small muted">${t('No issued workbook to update – publish the dashboard workbook once to start the Excel backup.')}</p>`}
          <button class="btn ghost block" id="dlo" style="margin-top:8px">${t('Open Overview')}</button>`, (el, close) => {
          $('#dlp', el).onclick = () => save(pdfBlob, fileName('pdf')); if ($('#dlx', el)) $('#dlx', el).onclick = () => save(xBlob, fileName('xlsm'));
          $$('[data-dk]', el).forEach(x => x.onclick = () => save(decks[+x.dataset.dk].blob, decks[+x.dataset.dk].name));
          $('#dlo', el).onclick = () => { close(); location.hash = '#/overview'; };
        });
      } catch (err) { toast(err.message, true); st.textContent = err.message; }
      btn.disabled = false;
    };
  }

  // ------------------------------------------------------------ the filled dashboard workbook (replaces macro "0. Import P6" + typing the data date and manpower)
  async function loadScriptOnce(src, test, integrity) { if (!test()) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; if (integrity) { sc.integrity = integrity; sc.crossOrigin = 'anonymous'; } sc.onload = ok; sc.onerror = () => no(new Error('Could not load ' + src)); document.head.appendChild(sc); }); }
  // JSZip 3.10.1 (MIT) from jsDelivr, pinned by its SHA-384 – the browser refuses any other file
  const JSZIP = ['https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG'];
  async function weekManpower(dd) {
    const rows = await api.dailyRange(S.project.id, addDays(dd, -6), dd).catch(() => []);
    const per = {}; rows.forEach(r => { per[r.day] = (per[r.day] || 0) + (r.mabani || 0) + (r.subcontractor || 0); });
    const worked = Object.values(per).filter(v => v > 0);   // days saved with zero (site closed) are not counted
    return worked.length ? { avg: Math.round(worked.reduce((a, b) => a + b, 0) / worked.length * 10) / 10, days: worked.length } : null;
  }
  async function prepDashWorkbook() {
    const st = $('#dwst'), go = $('#dwgo'); if (!st) return;
    try {
      const [exp, reps] = await Promise.all([api.latestP6Export(S.project.id), api.reports(S.project.id)]);
      const tpl = reps.filter(r => r.xlsm_path).sort((a, b) => b.data_date.localeCompare(a.data_date))[0];
      if (!exp) { st.textContent = t('Load the P6 update export above first.'); return; }
      if (!tpl) { st.textContent = t('Upload the issued dashboard workbook once below; it becomes the template.'); return; }
      const text = new TextDecoder('latin1').decode(exp.bytes);
      const prog = window.DashCalc.progressFromXER(window.XER, text);
      const dd = prog.dataDate;
      const mp = await weekManpower(dd);
      const newer = dd > tpl.data_date;
      st.innerHTML = `${t('P6 export')}: <b dir="ltr">${t('data date')} ${fmt(dd)}</b> · ${prog.count} ${t('activities')}<br>${t('Template')}: <b>${esc(tpl.report_type)} ${String(tpl.report_no ?? '').padStart(2, '0')}</b> (${fmt(tpl.data_date)})<br>${t('Manpower this week')}: <b>${mp ? t('{n} per day ({d} days in Daily)', { n: mp.avg, d: mp.days }) : t('none entered in Daily – type it in Excel')}</b>${newer ? '' : `<br><span class="bad">${t('The P6 export is not newer than the last issued report.')}</span>`}`;
      go.disabled = false;
      go.onclick = async () => {
        go.disabled = true; go.textContent = t('Preparing…');
        try {
          await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]);
          const tb = await api.fileBlob('reports', tpl.xlsm_path);
          const stamp = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
          const r = await window.DashXlsx.fill(window.JSZip, window.XER, await tb.arrayBuffer(), text, { dataDate: dd, manpower: mp ? mp.avg : null, fileName: exp.name, stamp });
          const name = `${S.project.code} - Progress Dashboard - data date ${fmt(dd).replace(/[\u2066\u2069]/g, '')}.xlsm`;
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.bytes], { type: 'application/vnd.ms-excel.sheet.macroEnabled.12' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
          toast(t('{n} activities imported ({c} complete, {p} in progress)', { n: r.activities, c: r.done, p: r.active }));
        } catch (err) { toast(err.message, true); }
        go.disabled = false; go.textContent = t('Prepare the dashboard workbook');
      };
    } catch (err) { st.textContent = err.message; }
  }

  // ------------------------------------------------------------ the app's own dashboard calculation, checked against Excel
  async function dashSetupFor(pick, reps) {
    const have = await api.dashSetup(S.project.id).catch(() => null);
    if (have?.data?.baseline?.length) return have.data;
    // first time: read the plan set-up from the issued dashboard workbook kept with a report
    const withX = [pick, ...reps].find(r => r.xlsm_path);
    if (!withX) throw new Error(t('No issued dashboard workbook is kept yet. Publish the dashboard (.xlsm) once, then check again.'));
    const XLSX = await loadXLSX();
    const blob = await api.fileBlob('reports', withX.xlsm_path);
    const setup = window.DashCalc.setupFromWorkbook(XLSX, XLSX.read(await blob.arrayBuffer(), { type: 'array' }));
    await api.saveDashSetup(S.project.id, setup);
    return setup;
  }
  async function appCalcFor(pick, reps, setup) {
    const exp = await api.p6ExportFor(S.project.id, pick.data_date);
    if (!exp) throw new Error(t('No P6 export with data date {d} is kept in the app. Load it in Review & approve (P6 export), then check again.', { d: fmt(pick.data_date).replace(/[\u2066\u2069]/g, '') }));
    const text = new TextDecoder('latin1').decode(exp.bytes);
    const prog = window.DashCalc.progressFromXER(window.XER, text);
    const weekly = pick.report_type !== 'Monthly';
    const prevDate = weekly ? addDays(pick.data_date, -7) : (() => { const x = new Date(pick.data_date + 'T00:00:00Z'); return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 0)).toISOString().slice(0, 10); })();
    const prevSnap = reps.find(r => r.data_date === prevDate && r.data?.actual !== null && r.data?.actual !== undefined);
    // manpower: average of the days entered in Daily for the 7 days ending on the data date
    const rows = await api.dailyRange(S.project.id, addDays(pick.data_date, -6), pick.data_date).catch(() => []);
    const per = {}; rows.forEach(r => { per[r.day] = (per[r.day] || 0) + (r.mabani || 0) + (r.subcontractor || 0); });
    const worked = Object.values(per).filter(v => v > 0), days = worked.length;   // a day saved with zero (site closed, e.g. Friday) is not counted
    const mpApp = days ? Math.round(worked.reduce((a, b) => a + b, 0) / days * 10) / 10 : null;
    const app = window.DashCalc.calc(setup, prog, { dataDate: pick.data_date, reportType: pick.report_type, prevActual: prevSnap ? prevSnap.data.actual : null, manpowerActual: mpApp });
    return { app, exp, prog, mpDays: days, prevSnap };
  }
  async function appCalcCheck(pick, reps) {
    const out = $('#acout'), btn = $('#acgo'); btn.disabled = true;
    out.innerHTML = `<p class="small muted">${t('Calculating…')}</p>`;
    try {
      const setup = await dashSetupFor(pick, reps);
      const { app, exp, prog, mpDays } = await appCalcFor(pick, reps, setup);
      const rows = window.DashCalc.compare(app, pick.data || {});
      const bad = rows.filter(r => !r.ok);
      const f = (v, k) => v === null || v === undefined || v === '' ? '–' : k === 'pct' ? pctTxt(v, 2) : k === 'num2' ? ltr(Number(v).toFixed(3)) : k === 'aed' ? ltr(Math.round(v).toLocaleString('en-US')) : k === 'date' && /^\d{4}-/.test(v) ? fmt(v) : k === 'num1' ? ltr(Number(v).toFixed(1)) : esc(String(v));
      const mpRow = rows.find(r => r.label === 'Manpower actual');
      out.innerHTML = `
        <div class="${bad.length ? 'warnline' : 'okline'}" style="margin-top:10px">${bad.length ? t('{a} of {b} figures differ from the issued Excel dashboard.', { a: bad.length, b: rows.length }) : t('All {n} figures agree with the issued Excel dashboard.', { n: rows.length })}</div>
        <p class="small muted" style="margin:8px 0">${t('Source: {f} · {n} activities ({m} in the baseline plan)', { f: esc(exp.name), n: prog.count, m: app.matched })}${app.checks.length ? ' · <b class="bad">' + app.checks.map(esc).join(' · ') + '</b>' : ''}</p>
        <div class="tbl-wrap"><table class="tbl actbl"><thead><tr><th>${t('Figure')}</th><th>${t('App')}</th><th>${t('Excel')}</th><th></th></tr></thead><tbody>
        ${rows.map(r => `<tr class="${r.ok ? '' : 'diff'}"><td>${esc(t(r.label))}</td><td>${f(r.app, r.kind)}</td><td>${f(r.excel, r.kind)}</td><td>${r.ok ? '✓' : '≠'}</td></tr>`).join('')}</tbody></table></div>
        ${mpRow && !mpRow.ok ? `<p class="small muted" style="margin-top:8px">${t('Manpower actual in the app = average of the {n} working day(s) entered in Daily for the week ending on the data date (days saved with zero are not counted); Excel uses the figure typed on the Input sheet.', { n: mpDays })}</p>` : ''}`;
    } catch (err) { out.innerHTML = `<div class="warnline" style="margin-top:10px">${esc(err.message)}</div>`; }
    btn.disabled = false;
  }


  // ------------------------------------------------------------ REPORT PHOTOS (planner: pick 6 of Tareef's photos, save to the dashboard folder, archive the week)
  const safeName = s => String(s || '').replace(/[\\/:*?"<>|#&]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  async function writeFiles(id, items, sub) {
    let dir = await window.showDirectoryPicker({ id, mode: 'readwrite' });
    if (sub) dir = await dir.getDirectoryHandle(sub, { create: true });
    for (const [i, it] of items.entries()) {
      it.onStep?.(i);
      let d = dir; for (const part of it.dir || []) d = await d.getDirectoryHandle(part, { create: true });
      const fh = await d.getFileHandle(it.name, { create: true }); const w = await fh.createWritable(); await w.write(await it.blob()); await w.close();
    }
    return dir.name;
  }
  async function renderReportPhotos(keep) {
    if (!isAdmin()) return renderPhotos();
    S.memo = S.memo || {};
    if (!(keep === true && S.memo.photosAll)) { shell('Site photos', `<div class="empty">${t('Loading…')}</div>`); S.memo.photosAll = await api.photosAll(S.project.id); }
    const all = S.memo.photosAll;
    const photos = all.filter(p => purposeOf(p) === 'progress');
    const frames = S.project.info?.photo_frames || [];
    const A = S.arch = S.arch || { progress: true, closeout: true, qaqc: true, safety: false };
    const cnt = k => all.filter(p => purposeOf(p) === k).length;
    const toArchive = all.filter(p => A[purposeOf(p)]);
    const R = S.rp = (S.rp && S.rp.pid === S.project.id) ? S.rp : { pid: S.project.id, pick: {}, cap: {}, active: 1 };
    const fsOK = !!window.showDirectoryPicker;
    const areaName = c => areaLabel(c) || t('No area');
    const byDay = {}; photos.forEach(p => (byDay[p.taken_on] = byDay[p.taken_on] || []).push(p));
    const days = Object.keys(byDay).sort().reverse();
    shell('Site photos', `
      ${photoSeg('report')}
      <p class="small muted" style="margin-top:0">${t('Tap a frame, then tap a photo for it. The names match your dashboard frames, so "1. Update photos" places each photo in the right frame.')}</p>
      <div class="frames">${(frames.length ? frames : [1, 2, 3, 4, 5, 6].map(i => ({ area: 'Photo ' + i }))).slice(0, 6).map((f, i) => { const n = i + 1, ph = photos.find(p => p.id === R.pick[n]);
        return `<div class="fr ${R.active === n ? 'on' : ''}" data-f="${n}"><div class="im">${ph ? `<img src="${esc(ph.url)}" alt=""><button class="frx" data-fx="${n}" aria-label="${t('Remove')}">×</button>` : `<span>${n}</span>`}</div>
          <div class="fa"><b>${esc(/^Photo \d+$/.test(f.area || '') ? t('Photo {n}', { n: f.area.slice(6) }) : f.area)}</b><input class="input sm" data-c="${n}" placeholder="${t('Caption')}" value="${esc(R.cap[n] ?? (ph?.caption || f.caption || ''))}"></div></div>`; }).join('')}</div>
      ${frames.length ? '' : `<div class="card small" style="border-inline-start:4px solid var(--amber,#d9a441)">${t('Publish the dashboard once (Programme (P6) › Issued reports) so the app learns your 6 frame names from the Input sheet.')}</div>`}
      ${Object.keys(R.pick).length ? `<div style="text-align:end;margin:-4px 0 8px"><button class="linkbtn" id="rpclr">${t('Clear selection')}</button></div>` : ''}
      <button class="btn block" id="rpsave" ${fsOK && frames.length ? '' : 'disabled'}>${t('Save to dashboard folder')}</button>
      <p class="small muted" id="rpst">${fsOK ? t('First time: choose "7- Progress Reports\\3- Site Photos". The app remembers it.') : t('Saving to a folder needs Chrome or Edge on the laptop.')}</p>
      <div class="section-h"><h2>${t('Photos this period')}</h2><span class="muted small">${photos.length}</span></div>
      ${days.length ? days.map(dd => `<div class="small muted" style="margin:8px 0 4px"><b>${fmt(dd)}</b> · ${byDay[dd].length}</div>
        <div class="gal">${byDay[dd].map(p => { const slot = Object.keys(R.pick).find(k => R.pick[k] === p.id);
          return `<button data-p="${p.id}" class="${slot ? 'sel' : ''}"><img src="${esc(p.url)}" alt="" loading="lazy">${slot ? `<i>${slot}</i>` : ''}<em>${esc(areaName(p.area))}</em></button>`; }).join('')}</div>`).join('')
        : `<div class="empty">${t('No photos in the cloud. Tareef’s photos appear here as he uploads them.')}</div>`}
      ${all.length ? `<div class="card" style="margin-top:16px"><div class="ov-h">${t('Archive this period')}</div>
        <p class="small muted" style="margin-top:0">${t('Choose "04 Site Photos" once. Each purpose goes to its own folder: Progress, Safety and QA-QC by date, Closeout by item. Photos are removed from the cloud only after they are saved. Report photos are kept with each report.')}</p>
        <div class="chips" style="margin-bottom:10px">${PURPOSES.map(([k, l]) => `<button class="chip ${A[k] && cnt(k) ? 'on' : ''}" data-ar="${k}" ${cnt(k) ? '' : 'disabled'}>${t(l)}<span class="n">${cnt(k)}</span></button>`).join('')}</div>
        ${cnt('safety') && !A.safety ? `<p class="small muted" style="margin-top:0">${t('Safety photos stay until the safety report is issued.')}</p>` : ''}
        <button class="btn ghost block" id="rparch" ${fsOK && toArchive.length ? '' : 'disabled'}>${t('Archive {n} photos', { n: toArchive.length })}</button><p class="small muted" id="arst"></p></div>` : ''}`);
    $$('[data-f]').forEach(el => el.onclick = e => { if (e.target.tagName === 'INPUT' || e.target.dataset.fx) return; R.active = +el.dataset.f; soft(renderReportPhotos); });
    $$('[data-fx]').forEach(b => b.onclick = e => { e.stopPropagation(); const n = +b.dataset.fx; delete R.pick[n]; delete R.cap[n]; R.active = n; soft(renderReportPhotos); });
    if ($('#rpclr')) $('#rpclr').onclick = () => { if (!confirm(t('Remove all selected photos?'))) return; R.pick = {}; R.cap = {}; R.active = 1; soft(renderReportPhotos); };
    $$('[data-c]').forEach(el => el.oninput = () => { R.cap[el.dataset.c] = el.value; });
    $$('[data-p]').forEach(b => b.onclick = () => { const id = +b.dataset.p;
      if (R.pick[R.active] === id) { delete R.pick[R.active]; delete R.cap[R.active]; return renderReportPhotos(); }
      for (const k of Object.keys(R.pick)) if (R.pick[k] === id) delete R.pick[k];
      R.pick[R.active] = id; const ph = photos.find(p => p.id === id); if (R.cap[R.active] === undefined && ph?.caption) R.cap[R.active] = ph.caption;
      R.active = Math.min(6, R.active + 1); soft(renderReportPhotos); });
    if (fsOK && frames.length) $('#rpsave').onclick = async () => {
      const slots = Object.keys(R.pick).map(Number).sort();
      if (!slots.length) return toast(t('Choose at least one photo.'), true);
      const items = slots.map(n => { const f = frames[n - 1] || { area: 'Photo ' + n }, ph = photos.find(p => p.id === R.pick[n]), cap = safeName(R.cap[n] ?? ph.caption ?? '');
        return { name: `${safeName(f.area)}${cap ? ' - ' + cap : ''}.jpg`, blob: () => api.photoBlob(ph.file_path), onStep: i => $('#rpst').textContent = t('Saving {a} of {b}…', { a: i + 1, b: slots.length }) }; });
      try { const where = await writeFiles('pmcs-sitephotos', items); $('#rpst').textContent = t('{n} photos saved in "{d}". Now click "1. Update photos" in the dashboard.', { n: items.length, d: where }); toast(t('Saved')); }
      catch (err) { if (err.name !== 'AbortError') toast(err.message, true); }
    };
    $$('[data-ar]').forEach(b => b.onclick = () => { A[b.dataset.ar] = !A[b.dataset.ar]; soft(renderReportPhotos); });
    if (fsOK && $('#rparch')) $('#rparch').onclick = async () => {
      const list = toArchive;
      if (!list.length || !confirm(t('Save {n} photos to the laptop and then remove them from the cloud?', { n: list.length }))) return;
      const sub = fmt(today()).replace(/[⁦⁩]/g, '');
      const items = list.map(p => { const pu = purposeOf(p);
        return { dir: pu === 'closeout' ? [PURPOSE_DIR[pu], safeName(p.item || 'Other')] : [PURPOSE_DIR[pu], sub],
          name: `${p.taken_on} ${safeName(areaName(p.area))}${pu === 'qaqc' && p.item ? ' ' + safeName(p.item) : ''}${p.caption ? ' - ' + safeName(p.caption) : ''} (${p.id}).jpg`,
          blob: () => api.photoBlob(p.file_path), onStep: i => $('#arst').textContent = t('Saving {a} of {b}…', { a: i + 1, b: list.length }) }; });
      try {
        await writeFiles('pmcs-archive', items);
        $('#arst').textContent = t('Saved on the laptop. Removing from the cloud…');
        await api.archivePhotos(list); S.rp = null; toast(t('{n} photos archived', { n: list.length })); renderReportPhotos();
      } catch (err) { if (err.name !== 'AbortError') toast(err.message, true); $('#arst').textContent = t('Nothing was removed from the cloud.'); }
    };
  }




  // ------------------------------------------------------------ REVIEW & APPROVE (planner): rule proposals + site entries → approve period → P6 update file (XER)
  const RV = { pid: null, tab: 'construction', dec: {}, xer: null };
  const stTxt = x => !x || x.status === 'Not Started' ? t('Not started') : x.status === 'Complete' ? `${t('Complete')} <span dir="ltr">${fmt(x.start)} → ${fmt(x.finish)}</span>` : `${t('In progress')} <span dir="ltr">${t('AS')} ${fmt(x.start)} · ${t('{n} d left', { n: x.rem ?? '–' })}</span>`;
  async function renderReview(rerun) {
    if (!can('review')) return renderHome();
    const pid = S.project.id;
    if (RV.pid !== pid || rerun) {
      shell('Review & approve', `<div class="empty">${t('Loading…')}</div>`, { back: true });
      const [acts, cals, links, subs, procs, up, dns, entries, periods, reps, files, checks, regs, fin] = await Promise.all([api.activities(pid), api.calendars(pid), api.links(pid), api.subItems(pid).catch(() => []), api.procItems(pid).catch(() => []),
        api.subLatest(pid).catch(() => null), api.dns(pid).catch(() => []), api.progressEntries(pid), api.periods(pid).catch(() => []), api.reports(pid).catch(() => []), api.p6Files(pid).catch(() => []), api.entryChecks(pid).catch(() => null), api.registers(pid).catch(() => ({})), api.financeLatest(pid).catch(() => null)]);
      const dd = S.project.data_date;
      const lastNo = Math.max(0, ...periods.filter(p => p.kind === 'weekly').map(p => p.number), ...reps.filter(r => r.report_type === 'Weekly' && r.data_date <= (dd || '9999')).map(r => +r.report_no || 0));
      if (!RV.xer || RV.pid !== pid) { RV.xer = null; try { const x = await api.latestP6Export(pid); if (x) RV.xer = checkXer(x.bytes, t('From Programme (P6) import'), true); } catch (err) { console.warn(err); } }
      // the last approved period's values: an in-progress remaining duration changed by hand in P6 since then is respected
      const lastAp = periods.filter(p => p.status === 'approved' && p.kind === 'weekly').sort((x, y) => y.number - x.number)[0];
      let prevApproved = null; if (lastAp) { try { prevApproved = {}; (await api.periodUpdates(lastAp.id)).forEach(u => { if (u.final_status === 'In Progress') prevApproved[u.activity_id] = u.final_rem; }); } catch (err) { prevApproved = null; } }
      RV.prevApproved = prevApproved; RV.prevCutoff = lastAp ? String(lastAp.cutoff).slice(0, 10) : null;
      Object.assign(RV, { pid, acts, cals, links, subs, procs, up, dns, entries, periods, files, checks, authority: regs.authority?.data?.items || [], finance: fin?.register || [], dec: rerun ? RV.dec : {}, cutoff: RV.pid === pid && RV.cutoff ? RV.cutoff : (dd ? addDays(dd, 7) : today()), number: RV.pid === pid && RV.number ? RV.number : lastNo + 1 });
    }
    // procurement items with their row in the uploaded log (by P6 IDs, else by S/N)
    const pk = r => [r.po_activity_id, r.fab_activity_id, r.del_activity_id].map(x => x || '').join('|');
    const logById = {}, logBySn = {}; (RV.up?.data?.procurement || []).forEach(r => { logBySn[r.sn] = r; if (r.po_activity_id || r.del_activity_id) logById[pk(r)] = r; });
    const procItems = RV.procs.map(i => ({ ...i, log: logById[pk(i)] || logBySn[i.sn] || null }));
    const newest = {}; RV.entries.forEach(e => { if (!newest[e.activity_id] || e.entered_at > newest[e.activity_id].entered_at) newest[e.activity_id] = e; });      // an older entry never comes back once a newer one is approved or returned
    const pending = Object.values(newest).filter(e => (e.review || 'pending') === 'pending'), ckOf = e => e && RV.checks ? RV.checks.find(c => String(c.entry_id) === String(e.id)) : null;
    const res = Rules.run({ authority: RV.authority, finance: RV.finance, prevApproved: RV.prevApproved, prevCutoff: RV.prevCutoff, cutoff: RV.cutoff, projectStart: S.project.commencement || null, activities: RV.acts, calendars: RV.cals, links: RV.links, subItems: RV.subs.map(i => ({ ...i, kind: i.extra?.kind })), procItems, dns: RV.dns, entries: pending });
    RV.res = res;
    const shown = res.proposals.filter(p => p.changed || p.group === 'construction' || p.open);
    const G = { construction: shown.filter(p => p.group === 'construction'), documents: shown.filter(p => p.group === 'documents'), procurement: shown.filter(p => p.group === 'procurement'), authority: shown.filter(p => p.group === 'authority').sort((x, y) => !!y.open - !!x.open) };
    const dec = id => RV.dec[id] || (RV.dec[id] = {});
    const final = p => { const d = dec(p.activity_id); return d.edit ? { ...p.to, ...d.edit } : p.to; };
    const returned = shown.filter(p => dec(p.activity_id).review === 'returned').length, skipped = shown.filter(p => dec(p.activity_id).skip).length, edited = shown.filter(p => dec(p.activity_id).edit).length;
    const siteE = G.construction.filter(p => p.entry), nCk = siteE.filter(p => ckOf(p.entry)).length;
    const done = RV.periods.find(p => p.kind === 'weekly' && +p.number === +RV.number);
    const row = p => { const ck = ckOf(p.entry), d = dec(p.activity_id), f = final(p), off = d.skip || d.review === 'returned';
      return `<div class="item rv ${off ? 'off' : ''}" data-a="${esc(p.activity_id)}" style="cursor:pointer"><div class="main">
        <div class="nm" dir="ltr">${esc(p.name)}</div><div class="id" dir="ltr">${esc(p.activity_id)} · ${esc(p.source || '')}</div>
        <div class="rvchg"><span class="rvf">${stTxt(p.from)}</span><span class="arr">${isAr() ? '←' : '→'}</span>${p.open && !d.edit ? `<span class="rvt" style="background:none;color:var(--late)">${t('Tap to enter the dates')}</span>` : `<span class="rvt">${stTxt(f)}</span>`}</div>
        <div class="meta">${esc(p.rule)}${d.edit ? ` · <b>${t('corrected')}</b>` : ''}${d.review === 'returned' ? ` · <b class="err">${t('returned')}: ${esc(d.comment || '')}</b>` : ''}${d.skip ? ` · <b>${t(p.entry ? 'excluded – stays waiting for the next update' : 'excluded')}</b>` : ''}</div>
        ${p.notes.length ? `<div class="small muted">${p.notes.map(esc).join('<br>')}</div>` : ''}${ck ? `<div class="small" style="color:var(--ok);font-weight:600;margin-top:4px">${ckTxt(ck)}</div>` : ''}</div>${p.entry && RV.checks ? `<button type="button" class="rvck ${ck ? 'on' : ''}" data-ck="${p.entry.id}" aria-pressed="${!!ck}" aria-label="${t(ck ? 'Reviewed – tap to remove' : 'Mark as reviewed')}">${I.check}<span>${t('Reviewed')}</span></button>` : '<span class="chev">›</span>'}</div>`; };
    const tabs = [['construction', 'Site entries', G.construction.length], ['documents', 'Documents', G.documents.length], ['procurement', 'Procurement', G.procurement.length], ['authority', 'Authorities & other', G.authority.length], ['late', 'Not reported', res.late.length]];
    const list = RV.tab === 'late' ? (res.late.length ? `<p class="small muted">${t('Construction activities whose planned start has passed with no site entry. They stay Not started and are flagged late – no automatic progress.')}</p><div class="list">${res.late.map(a => `<div class="item"><div class="main"><div class="nm" dir="ltr">${esc(a.name)}</div><div class="id" dir="ltr">${esc(a.activity_id)} · ${t('Plan start')} ${fmt(a.bl_start)}</div></div></div>`).join('')}</div>` : `<div class="empty">${t('None.')}</div>`)
      : (G[RV.tab].length ? `<div class="list">${G[RV.tab].map(row).join('')}</div>` : `<div class="empty">${t(RV.tab === 'construction' ? 'No site entries waiting for review.' : 'No changes for this cut-off.')}</div>`);
    shell('Review & approve', `
      <div class="card"><div class="ov-h">${t('Period')}</div>
        <div class="row2"><div class="field"><label>${t('Weekly report no.')}</label><input class="input" type="number" id="rvn" min="1" value="${RV.number}"></div>
          <div class="field"><label>${t('Cut-off')}</label><input class="input" type="date" id="rvc" value="${RV.cutoff}"></div></div>
        <div class="kvrow"><span>${t('Current data date')}</span><b>${fmt(S.project.data_date)}</b></div>
        <div class="kvrow"><span>${t('Submittal log')}</span><b>${RV.up ? fmt(RV.up.log_date) : '–'}</b></div>
        <div class="kvrow"><span>${t('Site entries waiting')}</span><b>${pending.length}</b></div>
        ${RV.checks && siteE.length ? `<div class="kvrow"><span>${t('Reviewed by you')}</span><b style="color:var(--${nCk === siteE.length ? 'ok' : 'late'})">${t('{a} of {n}', { a: nCk, n: siteE.length })}</b></div>` : ''}
        ${RV.up && RV.up.log_date !== RV.cutoff ? `<div class="warnline">${t('The latest submittal log is dated {d}, not the cut-off.', { d: fmt(RV.up.log_date) })}</div>` : ''}
        ${done ? `<div class="warnline">${t('WR-{n} is already approved ({d}).', { n: String(RV.number).padStart(2, '0'), d: fmt(String(done.cutoff).slice(0, 10)) })}</div>` : ''}
        ${S.project.data_date && RV.cutoff <= S.project.data_date ? `<div class="warnline">${t('The cut-off must be after the current data date.')}</div>` : ''}</div>
      <div class="seg seg4" style="margin:12px 0">${tabs.map(([k, l, n]) => `<button class="${RV.tab === k ? 'on' : ''}" data-tab="${k}">${t(l)} <span class="segn">${n}</span></button>`).join('')}</div>
      ${list}
      <div class="card" style="margin-top:14px"><div class="ov-h">${t('Approve and create the P6 file')}</div>
        <div class="kvrow"><span>${t('Changes to P6')}</span><b>${shown.filter(p => (p.changed || dec(p.activity_id).edit) && !dec(p.activity_id).skip && dec(p.activity_id).review !== 'returned').length}</b></div>
        <div class="kvrow"><span>${t('Corrected / excluded / returned')}</span><b>${edited} / ${skipped} / ${returned}</b></div>
        <p class="small muted">${t('The app writes the approved status into the P6 programme last loaded in Programme (P6); nothing else in the file changes.')}</p>
        ${RV.xer ? `<div class="kvrow"><span>${t('P6 programme')}</span><b dir="ltr">${esc(RV.xer.info)}</b></div><div class="small muted">${esc(RV.xer.name)}</div>` : `<div class="warnline">${t('No P6 programme kept yet – load the latest P6 export once in Programme (P6) › P6 update, or choose it below.')}</div>`}
        <label class="drop" for="rvx" style="margin-top:8px;padding:10px">${I.upload}<div class="small"><b>${t(RV.xer ? 'Use a different P6 export' : 'Choose the latest P6 export (.xer)')}</b></div></label><input type="file" id="rvx" accept=".xer" class="hidden">
        ${RV.xer?.warn ? `<div class="warnline">${esc(RV.xer.warn)}</div>` : ''}
        <button class="btn block" id="rvgo" style="margin-top:10px" ${!RV.xer || RV.xer.block || done || (S.project.data_date && RV.cutoff <= S.project.data_date) ? 'disabled' : ''}>${t('Approve WR-{n} and create the P6 file', { n: String(RV.number).padStart(2, '0') })}</button>
        <p class="small muted" id="rvst"></p></div>
      ${RV.files.length ? `<div class="section-h"><h2>${t('P6 update files')}</h2></div><div class="list">${RV.files.map((f, i) => `<div class="item"><div class="main" data-open="reports|${esc(f.file_path)}|${esc(f.file_path.split('/').pop())}" style="cursor:pointer"><div class="nm" dir="ltr">${esc(f.file_path.split('/').pop())}</div><div class="meta">${t('Created {d}', { d: fmt(String(f.issued_at).slice(0, 10)) })}</div></div>
        ${f.period_id && !RV.files.slice(0, i).some(g => g.period_id === f.period_id) ? `<button class="btn ghost" data-regen="${f.period_id}" style="padding:6px 10px;font-size:13px">${t('Create again')}</button>` : ''}</div>`).join('')}</div>
        <p class="small muted">${t('Create again rebuilds the file for an approved period from its approved values, with the latest version of the app – nothing is approved again.')}</p>` : ''}`, { back: true });
    $$('[data-tab]').forEach(b => b.onclick = () => { RV.tab = b.dataset.tab; renderReview(); });
    $('#rvn').onchange = e => { RV.number = +e.target.value || RV.number; renderReview(); };
    $('#rvc').onchange = e => { if (e.target.value) { RV.cutoff = e.target.value; renderReview(); } };
    $$('main [data-open]').forEach(b => b.onclick = () => { const [bk, p, n] = b.dataset.open.split('|'); openFile(bk, p, n); });
    $$('[data-regen]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try {
        const per = RV.periods.find(p => +p.id === +b.dataset.regen), cut = String(per.cutoff).slice(0, 10);
        const base = await api.p6ExportBefore(S.project.id, cut); if (!base) throw new Error(t('The P6 export this period was written into is not kept – load it in Programme (P6) first.'));
        const rows = await api.periodUpdates(per.id);
        const out = window.XER.applyUpdates(base, rows.map(r => ({ activity_id: r.activity_id, status: r.final_status, start: r.final_start, finish: r.final_finish, rem: +r.final_rem })), cut);
        const no = String(per.number).padStart(2, '0'), rev = RV.files.filter(f => f.period_id === per.id).length;
        const name = `${S.project.code} - WR-${no} P6 update - ${fmt(cut).replace(/[^\w-]/g, '')} - R${rev}.xer`, blob = new Blob([out.bytes], { type: 'application/octet-stream' });
        if (window.showSaveFilePicker) {
          try { const fh = await window.showSaveFilePicker({ id: 'pmcs-p6', suggestedName: name, types: [{ description: 'Primavera P6 XER', accept: { 'application/octet-stream': ['.xer'] } }] }); const w = await fh.createWritable(); await w.write(blob); await w.close(); }
          catch (err) { if (err.name === 'AbortError') { b.disabled = false; return; } throw err; }
        } else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
        await api.saveP6File(S.project.id, per.id, blob, name);
        toast(t('{f} created ({n} activities)', { f: name, n: out.updated })); renderReview(true);
      } catch (err) { toast(err.message, true); b.disabled = false; }
    });
    $$('[data-ck]').forEach(b => b.onclick = async ev => { ev.stopPropagation(); if (b.disabled) return; b.disabled = true; try { await setCheck(b.dataset.ck, !b.classList.contains('on')); const y = scrollY; await renderReview(); scrollTo(0, y); } catch (err) { b.disabled = false; toast(err.message, true); } });
    $$('.item.rv').forEach(el => el.onclick = () => reviewSheet(shown.find(p => p.activity_id === el.dataset.a)));
    $('#rvx').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; e.target.value = '';
      RV.xer = checkXer(new Uint8Array(await f.arrayBuffer()), f.name);
      renderReview();
    };
    $('#rvgo').onclick = async () => {
      const btn = $('#rvgo'), noDate = G.authority.filter(p => p.open && !dec(p.activity_id).edit && !dec(p.activity_id).skip), open = RV.checks ? siteE.filter(p => !ckOf(p.entry) && !dec(p.activity_id).skip && dec(p.activity_id).review !== 'returned') : [];
      const warn = [open.length && t('{n} site entry(ies) not ticked as reviewed:', { n: open.length }) + open.map(p => `<br>${esc(p.name)}`).join(''), noDate.length && t('{n} activity(ies) past the plan date with no date in the app. They stay as they are in P6:', { n: noDate.length }) + noDate.slice(0, 8).map(p => `<br>${esc(p.name)}`).join('') + (noDate.length > 8 ? '<br>…' : '')].filter(Boolean);
      if (warn.length && !await askCheck(warn, ['Go back and review', 'Approve anyway'])) return;
      btn.disabled = true;
      try {
        const use = shown.filter(p => !dec(p.activity_id).skip && dec(p.activity_id).review !== 'returned');
        const updates = use.filter(p => p.changed || dec(p.activity_id).edit).map(p => { const f = final(p), d = dec(p.activity_id);
          return { activity_id: p.activity_id, status: f.status, start: f.status === 'Not Started' ? null : f.start || null, finish: f.status === 'Complete' ? f.finish || null : null, rem: f.status === 'Complete' ? 0 : +f.rem,
            prop_status: p.to.status, prop_start: p.to.start || null, prop_finish: p.to.finish || null, prop_rem: p.to.rem, rule: p.rule, source: p.source, review: d.edit ? 'corrected' : 'accepted', comment: d.comment || null }; });
        const bad = updates.filter(u => (u.status !== 'Not Started' && !u.start) || (u.status === 'Complete' && !u.finish) || (u.start && u.start > RV.cutoff) || (u.finish && u.finish > RV.cutoff) || (u.finish && u.start && u.finish < u.start));
        if (bad.length) throw new Error(t('Check the dates of: {l}', { l: bad.map(u => u.activity_id).join(', ') }));
        const entries = G.construction.filter(p => p.entry && !dec(p.activity_id).skip).map(p => ({ id: p.entry.id, review: dec(p.activity_id).review === 'returned' ? 'returned' : 'approved', comment: dec(p.activity_id).comment || null }));
        const out = window.XER.applyUpdates(RV.xer.bytes, updates, RV.cutoff);
        const no = String(RV.number).padStart(2, '0'), name = `${S.project.code} - WR-${no} P6 update - ${fmt(RV.cutoff).replace(/[^\w-]/g, '')}.xer`;
        const blob = new Blob([out.bytes], { type: 'application/octet-stream' });
        if (window.showSaveFilePicker) {
          try { const fh = await window.showSaveFilePicker({ id: 'pmcs-p6', suggestedName: name, types: [{ description: 'Primavera P6 XER', accept: { 'application/octet-stream': ['.xer'] } }] }); const w = await fh.createWritable(); await w.write(blob); await w.close(); }
          catch (err) { if (err.name === 'AbortError') { btn.disabled = false; return; } throw err; }
        } else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
        $('#rvst').textContent = t('Saving the approval…');
        await api.approvePeriod(S.project.id, { kind: 'weekly', number: RV.number, cutoff: RV.cutoff, updates, entries, file: blob, fileName: name });
        const p6proj = RV.xer.project; S.project.data_date = RV.cutoff; S.acts = null; RV.xer = null; RV.dec = {};
        toast(t('WR-{n} approved', { n: no }));
        await renderReview(true);
        sheet(`<h2>${t('WR-{n} approved', { n: no })}</h2><p>${t('{n} activities updated. The P6 file is saved as {f}.', { n: out.updated, f: name })}</p>
          <div class="card flat"><b>${t('In P6')}</b><ol class="small" style="padding-inline-start:18px;margin:6px 0 0">
            <li>${t('Keep a copy: export or copy the project first (test on a copy for the first weeks).')}</li>
            <li>${t('File › Import › Primavera PM – (XER) › choose the file › Update Existing Project ({p}).', { p: esc(p6proj || S.project.code) })}</li>
            <li>${t('Schedule (F9) with data date {d} 16:00.', { d: fmt(RV.cutoff) })}</li>
            <li>${t('Export the scheduled programme and load it in Programme (P6) › P6 update, then publish the dashboard as usual.')}</li></ol></div>
          ${out.missing.length ? `<div class="warnline">${t('{n} activities were not found in the file:', { n: out.missing.length })} <span dir="ltr">${esc(out.missing.join(', '))}</span></div>` : ''}`);
      } catch (err) { toast(err.message, true); $('#rvst').textContent = ''; btn.disabled = false; }
    };
  }
  function checkXer(bytes, name, stored) {
    try {
      let txt = ''; for (let i = 0; i < bytes.length; i += 32768) txt += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      const prog = window.XER.programmeFromXER(txt), have = new Set((RV.acts || []).map(a => a.activity_id)), miss = RV.acts ? prog.activities.filter(a => !have.has(a.activity_id)).length : 0;
      let warn = '', block = false;
      if (prog.projectCode && !prog.projectCode.startsWith(S.project.code)) { warn = t('P6 project "{c}" is not {p}.', { c: prog.projectCode, p: S.project.code }); block = true; }
      else if (S.project.data_date && prog.dataDate && prog.dataDate > S.project.data_date) { warn = t('This export already has data date {d} – export the programme before updating it.', { d: fmt(prog.dataDate) }); block = true; }
      else if (S.project.data_date && prog.dataDate !== S.project.data_date) { warn = t('Data date in the file is {a}; the app is at {b}. Load the latest P6 export in Programme (P6) first.', { a: fmt(prog.dataDate), b: fmt(S.project.data_date) }); block = !!stored; }
      if (miss) warn += ' ' + t('{n} activities in the file are not in the app.', { n: miss });
      return { name, bytes, block, project: prog.projectCode, warn: warn.trim(), info: `${prog.projectCode} · ${t('data date')} ${fmt(prog.dataDate)} · ${prog.activities.length} ${t('activities')}` };
    } catch (err) { return { name, block: true, warn: err.message, info: '' }; }
  }
  const ckTxt = c => t('Reviewed by {n} · {d}', { n: esc(c.checked_by === S.me?.id ? S.me.known_as || S.me.full_name || S.me.email : t('the planner')), d: fmt(new Date(c.checked_at).toLocaleDateString('en-CA')) + ' ' + ltr(new Date(c.checked_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) });
  async function setCheck(id, on) { const c = await api.checkEntry(S.project.id, +id, on); RV.checks = (RV.checks || []).filter(x => String(x.entry_id) !== String(id)); if (c) RV.checks.push(c); }
  function reviewSheet(p) {
    if (!p) return; const ck = p.entry && RV.checks ? RV.checks.find(c => String(c.entry_id) === String(p.entry.id)) : null;
    const d = RV.dec[p.activity_id] = RV.dec[p.activity_id] || {}, f = d.edit ? { ...p.to, ...d.edit } : p.to, isC = p.group === 'construction';
    sheet(`<h2 dir="ltr" style="text-align:start">${esc(p.name)}</h2><div class="small muted" dir="ltr" style="text-align:start">${esc(p.activity_id)} · ${esc(p.source || '')}</div>
      <div class="card flat" style="margin-top:10px"><div class="kvrow"><span>${t('P6 now')}</span><b>${stTxt(p.from)}</b></div><div class="kvrow"><span>${t('Proposed')}</span><b>${stTxt(p.to)}</b></div>
        <div class="small muted" style="margin-top:6px">${esc(p.rule)}${p.notes.length ? '<br>' + p.notes.map(esc).join('<br>') : ''}</div>
        ${isC && p.entry ? `<div class="small muted" style="margin-top:6px">${t('Entered {d}', { d: fmt(String(p.entry.entered_at).slice(0, 10)) })} · ${p.entry.pct}%</div>` : ''}</div>
      ${isC && p.entry && RV.checks ? `<button class="btn ${ck ? 'ghost' : ''} block" id="eck" style="margin:10px 0 ${ck ? 4 : 14}px">${t(ck ? 'Remove the Reviewed tick' : 'Mark as reviewed')}</button>${ck ? `<p class="small" style="color:var(--ok);font-weight:600;margin:0 0 14px;text-align:center">${ckTxt(ck)}</p>` : ''}` : ''}
      <div class="field"><label>${t('Status')}</label><select class="input" id="es">${['Not Started', 'In Progress', 'Complete'].map(s => `<option value="${s}" ${f.status === s ? 'selected' : ''}>${t(s === 'Not Started' ? 'Not started' : s === 'In Progress' ? 'In progress' : 'Complete')}</option>`).join('')}</select></div>
      <div class="row2"><div class="field"><label>${t('Actual start')}</label><input class="input" type="date" id="ea" max="${RV.cutoff}" value="${f.start || ''}"></div>
        <div class="field"><label>${t('Actual finish')}</label><input class="input" type="date" id="ef" max="${RV.cutoff}" value="${f.finish || ''}"></div></div>
      <div class="field"><label>${t('Remaining duration (days)')}</label><input class="input" type="number" min="0" step="0.5" id="er" value="${f.rem ?? ''}"></div>
      <button class="btn block" id="eok">${t('Use these values')}</button>
      ${d.edit ? `<button class="btn ghost block" id="eundo" style="margin-top:8px">${t('Back to the proposal')}</button>` : ''}
      <button class="btn ghost block" id="eskip" style="margin-top:8px">${t(d.skip ? 'Include in this update' : 'Exclude from this update')}</button>${isC && p.entry ? `<p class="small muted" style="margin:6px 2px 0">${t('An excluded entry stays waiting. It comes back in the next weekly update.')}</p>` : ''}
      ${isC && p.entry ? `<div class="field" style="margin-top:14px"><label>${t('Query to the site engineer')}</label><textarea class="input" id="eq" placeholder="${t('e.g. please confirm the actual start – the pour was on 03-Dec')}">${esc(d.comment || '')}</textarea></div>
        <button class="btn ghost block" id="eret">${t('Return to the site engineer')}</button>` : ''}`, (el, close) => {
      const done = () => { close(); renderReview(); };
      $('#eok', el).onclick = () => { const s = $('#es', el).value; d.edit = { status: s, start: s === 'Not Started' ? null : $('#ea', el).value || null, finish: s === 'Complete' ? $('#ef', el).value || null : null, rem: s === 'Complete' ? 0 : s === 'Not Started' ? null : +$('#er', el).value };
        if (s !== 'Not Started' && !d.edit.start) return toast(t('Enter the actual start.'), true);
        if (s === 'Complete' && !d.edit.finish) return toast(t('Enter the actual finish.'), true);
        if (s === 'In Progress' && !(d.edit.rem > 0)) return toast(t('Remaining duration must be more than 0.'), true);
        d.review = null; done(); };
      if ($('#eundo', el)) $('#eundo', el).onclick = () => { delete d.edit; done(); };
      if ($('#eck', el)) $('#eck', el).onclick = async () => { const b = $('#eck', el); b.disabled = true; try { await setCheck(p.entry.id, !ck); done(); } catch (err) { b.disabled = false; toast(err.message, true); } };
      $('#eskip', el).onclick = () => { d.skip = !d.skip; done(); };
      if ($('#eret', el)) $('#eret', el).onclick = async () => { const c = $('#eq', el).value.trim(); if (!c) return toast(t('Write the query first.'), true);
        try { await api.returnEntry(p.entry.id, c); RV.entries = RV.entries.map(x => x.id === p.entry.id ? { ...x, review: 'returned', review_comment: c } : x); delete RV.dec[p.activity_id]; toast(t('Returned to the site engineer')); done(); } catch (err) { toast(err.message, true); } };
    });
  }

  // ------------------------------------------------------------ CREATE REPORTS (site team): weekly HSE report – create, issue, register
  async function renderMakeReports() {
    if (!can('daily') && !isAdmin() && !can('view_reports')) return renderHome();
    const mk = can('daily') || isAdmin();
    shell('Create reports', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const list = await api.hseReports(S.project.id); const last = list[0];
    const nextNo = last ? HseReport.nextNo(last.report_no) : null, nextCut = last ? HseReport.addDays(last.cutoff, 7) : null;
    shell('Create reports', `
      ${mk ? `<div class="card"><div class="ov-h">${t('Weekly HSE report')}</div>
        ${last ? `<div class="kvrow"><span>${t('Last issued')}</span><b dir="ltr">${esc(last.report_no)} · ${fmt(last.cutoff)}</b></div>
          <button class="btn block" style="margin-top:10px" onclick="location.hash='#/safety'">${t('Complete and issue {n} (cut-off {d})', { n: esc(nextNo), d: fmt(nextCut) })}</button>`
        : `<p class="small muted" style="margin-top:0">${t('First time only: issue last week’s final report below. From then on the app creates each new report from the last issued one.')}</p>`}
        <button class="btn ghost block" style="margin-top:8px" onclick="location.hash='#/hselog'">${t('HSE log – incidents, observations, toolbox talks')}</button>
        <details style="margin-top:14px"><summary class="small" style="cursor:pointer">${t('Or issue a report completed in Excel')}</summary>
        <p class="small muted">${t('Only if a report was finished outside the app: open it in Excel, save it, then drop it here. It becomes the official copy and the base for next week’s report.')}</p>
        <label class="drop" for="hif">${I.upload}<div><b>${t('Choose or drop the final HSE report (.xlsx)')}</b></div></label>
        <input type="file" id="hif" accept=".xlsx" class="hidden"><div id="hir"></div></details>
      </div>` : ''}
      <div class="section-h"><h2>${t('Issued HSE reports')}</h2><span class="muted small">${list.length}</span></div>
      <div class="list">${list.length ? list.map(r => `<div class="item" data-hse="${r.id}" style="cursor:pointer"><div class="main"><div class="nm" dir="ltr">${esc(r.report_no)}</div>
        <div class="meta">${t('Cut-off {d}', { d: fmt(r.cutoff) })}${r.summary?.manhours_to_date != null ? ' · ' + t('{n} man-hours to date', { n: Math.round(r.summary.manhours_to_date).toLocaleString('en-US') }) : ''}${r.summary?.lti_to_date != null ? ' · LTI ' + r.summary.lti_to_date : ''}</div></div><button class="btn ghost sm" data-hsem="${r.id}" aria-label="${t('Email to the consultant')}" title="${t('Email to the consultant')}" style="flex:none;margin-inline-end:6px">${I.mail || ''} ${t('Email')}</button><span class="chev">›</span></div>`).join('')
        : `<div class="empty">${t('No HSE report issued yet.')}</div>`}</div>`, { back: true });
    // 2.23.1: Roma emails an issued HSE report to the consultant – tap Email, then Prepare the email
    $$('main [data-hsem]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const r = list.find(x => String(x.id) === b.dataset.hsem), p = S.project, pdf = r.summary?.pdf_path;
      const nm = pdf ? (r.summary.pdf_name || r.report_no + '.pdf') : (r.file_name || r.report_no + '.xlsx');
      // 2.23.2 (Amer 20-Dec): the consultant reviews the HSE report, he does not sign it – "for your review and record"
      consEmailSheet({ title: 'Email to the consultant', sub: `<span dir="ltr">${esc(r.report_no)}</span> · ${t('Cut-off {d}', { d: fmt(r.cutoff) })}`,
        subject: `${p.code} ${p.name} – Weekly HSE Report ${r.report_no} – cut-off ${DashFmt(r.cutoff)}`,
        body: name => `Dear Eng. ${name || 'Sir'},\n\nGood day.\n\nPlease find attached Weekly HSE Report ${r.report_no} of ${p.code} ${p.name} (cut-off ${DashFmt(r.cutoff)}), for your review and record.\n\n`,
        files: async () => [{ name: nm, mime: pdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', bytes: new Uint8Array(await (await api.fileBlob('reports', pdf || r.file_path)).arrayBuffer()) }],
        eml: `${p.code} - Email to consultant - ${r.report_no}.eml` }); });
    $$('main [data-hse]').forEach(b => b.onclick = () => { const r = list.find(x => String(x.id) === b.dataset.hse);
      fileSheet({ title: r.report_no, sub: t('Cut-off {d}', { d: fmt(r.cutoff).replace(/[⁦⁩]/g, '') }), bucket: 'reports', path: r.summary?.pdf_path || r.file_path, name: r.summary?.pdf_name || r.file_name || r.report_no + '.xlsx', by: r.issued_by,
        extra: r.summary?.pdf_path ? { label: t('Download the Excel'), run: () => openFile('reports', r.file_path, r.file_name || r.report_no + '.xlsx') } : null,
        what: t('this HSE report'), note: r === list[0] ? t('The previous report becomes the base for next week again. To correct it, delete it and issue the right file.') : '',
        remove: () => api.delHse(r), after: () => quiet(renderMakeReports) }); });
    if ($('#hif')) $('#hif').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; e.target.value = '';
      const box = $('#hir'); box.innerHTML = `<p class="muted">${t('Reading…')}</p>`;
      try {
        const r = await HseReport.read(await f.arrayBuffer());
        if (!r.layoutOK) throw new Error(t('The Site Photos sheet is not in the usual format.'));
        if (!r.calculated) throw new Error(t('Open the report in Excel, save it, then drop it again (the totals are not calculated yet).'));
        const same = list.find(x => x.cutoff === r.cutoff);
        if (last && r.cutoff < last.cutoff && !same) throw new Error(t('This report ({n}, cut-off {d}) is older than the last issued one.', { n: r.report_no, d: fmt(r.cutoff) }));
        box.innerHTML = `<div class="card flat" style="margin-top:10px"><div class="kvrow"><span>${t('Report')}</span><b dir="ltr">${esc(r.report_no)} · ${t('week')} ${esc(r.week)}</b></div>
          <div class="kvrow"><span>${t('Cut-off')}</span><b>${fmt(r.cutoff)}</b></div>
          <div class="kvrow"><span>${t('Man-hours this week / to date')}</span><b dir="ltr">${Math.round(r.stats.manhours_week || 0).toLocaleString('en-US')} / ${Math.round(r.stats.manhours_to_date || 0).toLocaleString('en-US')}</b></div>
          ${same ? `<div class="warnline">${t('{n} was already issued – this file will replace it.', { n: esc(same.report_no) })}</div>` : ''}
          <button class="btn block" id="higo" style="margin-top:10px">${t('Issue {n}', { n: esc(r.report_no) })}</button></div>`;
        $('#higo').onclick = async () => { $('#higo').disabled = true;
          try { await api.issueHse(S.project.id, f, { report_no: r.report_no, week: +r.week || null, cutoff: r.cutoff, file_name: f.name, summary: r.stats }); toast(t('{n} issued', { n: r.report_no })); quiet(renderMakeReports); }
          catch (err) { toast(err.message, true); $('#higo').disabled = false; } };
      } catch (err) { box.innerHTML = `<div class="warnline">${esc(err.message)}</div>`; }
    };
  }

  // ============================================================ 2.12.0 – HSE LOG (feeds the weekly HSE report) =====================
  const HSE_KINDS = [['incident', 'Incident / near miss'], ['observation', 'Observation (unsafe act / condition)'], ['tbt', 'Toolbox talk'], ['inspection', 'Inspection'],
    ['induction', 'Induction (new workers)'], ['training', 'Training'], ['drill', 'Emergency drill'], ['warning', 'Warning letter / violation']];
  const HSE_ACT = { tbt: 'Toolbox Talk', inspection: 'Inspection', induction: 'Induction', training: 'Training', drill: 'Emergency Drill', warning: 'Warning Letter / Violation' };
  const meName = () => S.me?.known_as || S.me?.full_name || S.me?.email || '';
  const hseLabel = k => t((HSE_KINDS.find(x => x[0] === k) || [k, k])[1]);
  const hseText = e => { const d = e.data || {}; return e.kind === 'incident' ? `${d.type || ''} – ${d.description || ''}` : e.kind === 'observation' ? `${d.category ? d.category + ' – ' : ''}${d.text || ''}` : `${d.topic || ''}${d.attendees ? ' · ' + t('{n} attendees', { n: d.attendees }) : ''}`; };
  function hseFields(kind) {
    const L = HseReport.LISTS;
    if (kind === 'incident') return [['time', 'Time', 'time'], ['location', 'Location'], ['type', 'Type', L.incident], ['description', 'Description', 'area'], ['person', 'Person / company'], ['injury', 'Injury / damage'],
      ['action', 'Immediate action', 'area'], ['root', 'Root cause'], ['corrective', 'Corrective action', 'area'], ['status', 'Status', ['Open', 'Closed']]];
    if (kind === 'observation') return [['location', 'Location'], ['category', 'Category', L.category], ['text', 'Observation (unsafe act / condition)', 'area'], ['risk', 'Risk level', L.risk],
      ['responsible', 'Responsible'], ['action', 'Corrective action', 'area'], ['target', 'Target date', 'date']];
    return [['topic', kind === 'inspection' ? 'Area / item inspected' : 'Topic'], ['by', 'Conducted by'], ['attendees', kind === 'induction' ? 'Number of new workers inducted' : 'Attendees', 'num'],
      ['findings', 'Findings / remarks', 'area'], ['status', 'Status', ['Done', 'Planned']]];
  }
  function hseForm(kind, row, day, after) {
    const d = row?.data || {}, F = hseFields(kind), canEd = can('daily') || isAdmin();
    const inp = ([k, l, ty]) => Array.isArray(ty) ? `<select class="input" id="hf_${k}">${ty.map(o => `<option ${(d[k] ?? (k === 'status' ? ty[0] : '')) === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : ty === 'area' ? `<textarea class="input" id="hf_${k}" rows="2">${esc(d[k] || '')}</textarea>`
      : `<input class="input" id="hf_${k}" ${ty === 'date' ? 'type="date"' : ty === 'time' ? 'type="time"' : ty === 'num' ? 'inputmode="numeric"' : ''} value="${esc(d[k] ?? (k === 'by' ? meName() : ''))}">`;
    sheet(`<h2 style="margin:0 0 4px">${hseLabel(kind)}</h2><div class="small muted">${t('Goes into the weekly HSE report and the daily site report.')}</div>
      <div class="field" style="margin-top:10px"><label>${t('Date')}</label><input class="input" type="date" id="hf_day" value="${esc(row?.day || day)}" max="${today()}"></div>
      ${F.map(f => `<div class="field"><label>${t(f[1])}</label>${inp(f)}</div>`).join('')}
      ${kind === 'observation' ? `<div class="field"><label>${t('Date closed')} <span class="muted small">${t('leave empty while open')}</span></label><input class="input" type="date" id="hf_closed" value="${esc(row?.closed_on || '')}"></div>` : ''}
      ${canEd ? `<button class="btn block" id="hfgo">${t('Save')}</button>${row ? `<button class="btn ghost block" id="hfdel" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}` : ''}`, (el, close) => {
      el.guard = true;
      if (!canEd) { $$('input,select,textarea', el).forEach(x => x.disabled = true); return; }
      $('#hfgo', el).onclick = async () => {
        const data = {}; F.forEach(([k, , ty]) => { const v = $('#hf_' + k, el).value.trim(); data[k] = ty === 'num' ? (v === '' ? null : +v.replace(/\D/g, '')) : v; });
        const req = kind === 'incident' ? 'description' : kind === 'observation' ? 'text' : 'topic';
        if (!data[req]) return toast(t('Fill in: {f}', { f: t((F.find(f => f[0] === req) || [])[1]) }), true);
        const b = $('#hfgo', el); b.disabled = true;
        try { await api.saveHseEntry(S.project.id, { id: row?.id, kind, day: $('#hf_day', el).value || day, data, closed_on: kind === 'observation' ? ($('#hf_closed', el).value || null) : null });
          toast(t('Saved')); close(); after?.(); } catch (err) { toast(err.message, true); b.disabled = false; }
      };
      if ($('#hfdel', el)) $('#hfdel', el).onclick = async () => { if (!confirm(t('Delete this entry?'))) return; try { await api.delHseEntry(row.id); toast(t('Deleted')); close(); after?.(); } catch (err) { toast(err.message, true); } };
    });
  }
  const HL = { to: null };
  async function renderHseLog() {
    if (!can('daily') && !isAdmin() && !can('view_reports')) return renderHome();
    const ed = can('daily') || isAdmin();
    HL.to = HL.to || weekEnd(today()); const from = addDays(HL.to, -6);
    shell('HSE log', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const [list, open] = await Promise.all([api.hseEntries(S.project.id, from, HL.to), api.hseOpenObs(S.project.id)]);
    const older = open.filter(o => o.day < from), byDay = {}; list.forEach(e => (byDay[e.day] = byDay[e.day] || []).push(e));
    const cnt = k => list.filter(e => e.kind === k).length;
    const row = e => `<div class="item" data-he="${e.id}" style="cursor:pointer"><div class="main"><div class="nm"><span class="badge ${e.kind === 'incident' ? 'late' : e.kind === 'observation' ? (e.closed_on ? 'ok' : 'warn') : ''}">${hseLabel(e.kind)}</span> ${esc(hseText(e))}</div>
      <div class="meta">${fmt(e.day)}${e.data?.location ? ' · ' + esc(e.data.location) : ''}${e.kind === 'observation' ? ' · ' + (e.closed_on ? t('Closed {d}', { d: fmt(e.closed_on) }) : t('Open')) : ''}</div></div><span class="chev">›</span></div>`;
    shell('HSE log', `
      <p class="small muted" style="margin-top:0">${t('Record incidents, observations, toolbox talks, inspections and inductions as they happen. The weekly HSE report and the daily site report are filled from this log – nothing to type in Excel.')}</p>
      <div class="wknav"><button class="btn ghost sm" id="hlp" aria-label="${t('Previous week')}">‹</button><div style="flex:1;text-align:center"><b>${t('Week {a} – {b}', { a: fmt(from), b: fmt(HL.to) })}</b></div><button class="btn ghost sm" id="hln" aria-label="${t('Next week')}" ${HL.to >= weekEnd(today()) ? 'disabled' : ''}>›</button></div>
      <div class="card flat"><div class="kv">${kvi('Incidents', String(cnt('incident')))}${kvi('Observations', String(cnt('observation')))}${kvi('Toolbox talks', String(cnt('tbt')))}${kvi('Inspections', String(cnt('inspection')))}${kvi('Inducted', String(list.filter(e => e.kind === 'induction').reduce((a, e) => a + (+e.data?.attendees || 0), 0)))}</div></div>
      ${ed ? `<div class="chips" style="flex-wrap:wrap;margin:12px 0">${HSE_KINDS.map(([k, l]) => `<button class="chip" data-hk="${k}">+ ${t(l)}</button>`).join('')}</div>` : ''}
      ${older.length ? `<div class="section-h"><h2>${t('Open observations from earlier weeks')}</h2><span class="muted small">${older.length}</span></div><div class="list">${older.map(row).join('')}</div>` : ''}
      <div class="section-h"><h2>${t('This week')}</h2><span class="muted small">${list.length}</span></div>
      ${list.length ? Object.keys(byDay).sort().reverse().map(d => `<div class="small muted" style="margin:10px 2px 4px">${fmt(d)}</div><div class="list">${byDay[d].map(row).join('')}</div>`).join('')
        : `<div class="empty">${t('Nothing recorded this week. If there were no incidents, the report says NIL automatically.')}</div>`}`, { back: true });
    $('#hlp').onclick = () => { HL.to = addDays(HL.to, -7); quiet(renderHseLog); };
    $('#hln').onclick = () => { HL.to = addDays(HL.to, 7); quiet(renderHseLog); };
    $$('[data-hk]').forEach(b => b.onclick = () => hseForm(b.dataset.hk, null, today() < HL.to ? today() : HL.to, () => quiet(renderHseLog)));
    $$('[data-he]').forEach(x => x.onclick = () => { const e = [...list, ...older].find(y => String(y.id) === x.dataset.he); hseForm(e.kind, e, e.day, () => quiet(renderHseLog)); });
  }

  // weekly HSE report content from the HSE log (incidents, observations incl. still-open ones, inspections & toolbox talks)
  async function hseWeekEntries(cutoff) {
    const from = addDays(cutoff, -6), all = await api.hseEntries(S.project.id, '2000-01-01', cutoff);
    const wk = all.filter(e => e.day >= from), obsAll = all.filter(e => e.kind === 'observation' && (e.day >= from || !e.closed_on || e.closed_on >= from));
    const yy = cutoff.slice(2, 4);
    const obsRef = e => e.data?.ref || `OBS-${yy}-${String(e.id).padStart(4, '0')}`;
    return {
      incidents: wk.filter(e => e.kind === 'incident').map((e, i) => ({ ref: e.data?.ref || `INC-${yy}-${String(e.id).padStart(4, '0')}`, day: e.day, ...e.data })),
      observations: obsAll.map(e => ({ ...e.data, ref: obsRef(e), day: e.day, closed_on: e.closed_on && e.closed_on <= cutoff ? e.closed_on : null })),
      activities: wk.filter(e => HSE_ACT[e.kind]).map(e => ({ day: e.day, type: HSE_ACT[e.kind], topic: e.data?.topic, by: e.data?.by, attendees: e.data?.attendees, findings: e.data?.findings, status: e.data?.status || 'Done' })),
      raw: wk };
  }

  // signature pad: resolves to a PNG data URL (or null when cancelled)
  function signPad(title, name, note) {
    return new Promise(res => { let done = false;
      sheet(`<h2 style="margin:0 0 4px">${esc(title)}</h2>${note ? `<div class="small muted">${esc(note)}</div>` : ''}
        <div class="field" style="margin-top:10px"><label>${t('Name')}</label><input class="input" id="sgn" value="${esc(name || '')}"></div>
        <div class="sigbox"><canvas id="sgc" width="900" height="300"></canvas><span>${t('Sign here')}</span></div>
        <div class="two" style="margin-top:10px"><button class="btn ghost" id="sgx">${t('Clear')}</button><button class="btn" id="sgo">${t('Sign')}</button></div>`, (el, close) => {
        const c = $('#sgc', el), g = c.getContext('2d'); let drawn = false, last = null;
        g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#1d2a6b';
        const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
        c.onpointerdown = e => { c.setPointerCapture(e.pointerId); last = pt(e); drawn = true; el.querySelector('.sigbox span').style.display = 'none'; };
        c.onpointermove = e => { if (!last) return; const p = pt(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; };
        c.onpointerup = c.onpointercancel = () => { last = null; };
        $('#sgx', el).onclick = () => { g.clearRect(0, 0, c.width, c.height); drawn = false; el.querySelector('.sigbox span').style.display = ''; };
        $('#sgo', el).onclick = () => { const nm = $('#sgn', el).value.trim(); if (!nm) return toast(t('Enter the name.'), true); if (!drawn) return toast(t('Sign in the box first.'), true);
          done = true; close(); res({ name: nm, sig: c.toDataURL('image/png'), at: new Date().toISOString() }); };
        const obs = new MutationObserver(() => { if (!document.body.contains(el)) { obs.disconnect(); if (!done) res(null); } }); obs.observe(document.body, { childList: true, subtree: true });
      });
    });
  }

  // ------------------------------------------------------------ 2.53.0 (Amer 28-Dec): one fixed signing link for the consultant, alerts and reminders
  const clinkUrl = tk => new URL('consultant.html#k=' + tk, location.href).href, consAll = () => (S.project.info?.contacts || []).filter(x => /consult/i.test(x.company || ''));
  // 2.55.0: every person of the consultant has an own link, code, signature and alerts
  async function clinkCard(host) {
    let A, Z; try { [A, Z] = await Promise.all([api.clinks(S.project.id), api.clinkStatus(S.project.id)]); } catch (e) { return; }      // database not updated yet: nothing is shown
    const L = A.filter(x => x.status === 'active').sort((a, b) => a.created_at < b.created_at ? -1 : 1), adm = isAdmin(), dev = x => +((Z.by || {})[x.id] ?? (L.length === 1 ? Z.devices : 0)); if (!adm && !L.length) return;
    host.innerHTML = `<div class="ov-h">${t('Signing links for the consultant')}</div>${L.length ? L.map(x => { const lock = x.locked_until && Date.parse(x.locked_until) > Date.now(); return `<div class="card flat" style="margin:0 0 10px"><b dir="auto">${esc(x.name)}</b>${x.title ? `<div class="small muted">${esc(x.title)}</div>` : ''}<div class="kvrow"><span>${t('Used for')}</span><b>${t(x.daily === false ? 'Submittals only' : 'Submittals and daily reports')}</b></div><div class="kvrow"><span>${t('Status')}</span><b>${t(lock ? 'Locked: too many wrong codes' : 'Active')}</b></div><div class="kvrow"><span>${t('Last opened')}</span><b>${x.last_open ? fmt(new Date(x.last_open).toLocaleDateString('en-CA')) : t('Not opened yet')}</b></div><div class="kvrow"><span>${t('Password')}</span><b>${x.pin_at ? t('Set by the person on {d}', { d: fmt(new Date(x.pin_at).toLocaleDateString('en-CA')) }) : t('Not chosen yet')}</b></div><div class="kvrow"><span>${t('Alerts on the phone')}</span><b style="color:var(${dev(x) ? '--ok' : '--warn'})">${t(dev(x) ? 'On' : 'Not turned on yet')}</b></div>${adm ? `<div class="two" style="margin-top:8px"><button class="btn ghost" data-lg="${x.id}">${t(x.pin_at ? 'Show the link' : 'Show link and code')}</button><button class="btn ghost" data-lc="${x.id}">${t('Change or stop')}</button></div>` : ''}</div>`; }).join('') + `<div class="kvrow"><span>${t('Waiting for the consultant')}</span><b>${t('{a} reports, {b} submittals', { a: ltr(Z.reports), b: ltr(Z.subs) })}</b></div>` : `<p class="small muted" style="margin:0">${t('One fixed link and code for each person of the consultant. They read, then sign, upload the paper copy, or return with comments. No app account is needed.')}</p>`}
      ${L.length ? `<button class="btn block" id="clr" style="margin-top:10px">${t('Send a reminder')}</button>` : ''}${adm ? `<button class="btn ${L.length ? 'ghost' : ''} block" id="cln" style="margin-top:8px">${t(L.length ? 'Add another person' : 'Make the link')}</button>` : ''}`;
    host.classList.remove('hidden');
    const show = async (id, nm) => { try { const r = await api.clinkShow(S.project.id, id); sheet(`<h2 style="margin:0 0 6px">${t(r.code ? 'Link and code' : 'Link')}</h2><p style="margin:0 0 4px"><b dir="auto">${esc(nm)}</b></p><p class="small" style="margin:0 0 12px">${t(r.code ? 'The code works once, for the first opening. Then the person chooses a password that nobody else can see.' : 'The code was used. The person now signs in with an own password, which nobody at MABANI can see.')}</p><div class="field"><label>${t('Link')}</label><div class="card flat" dir="ltr" style="word-break:break-all;margin:0 0 8px;font-size:14px">${esc(clinkUrl(r.token))}</div><button class="btn block" data-cp="${esc(clinkUrl(r.token))}">${t('Copy the link')}</button></div>${r.code ? `<div class="field" style="margin-top:16px"><label>${t('Code')}</label><div dir="ltr" style="font-size:30px;font-weight:700;letter-spacing:.2em;margin-bottom:8px">${esc(r.code)}</div><button class="btn block" data-cp="${esc(r.code)}">${t('Copy the code')}</button></div>` : ''}`, el => $$('[data-cp]', el).forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cp); } catch (e) { const x = document.createElement('textarea'); x.value = b.dataset.cp; el.append(x); x.select(); document.execCommand('copy'); x.remove(); } toast(t('Copied')); })); } catch (e) { toast(e.message, true); } };
    const make = async (c, x) => { try { const r = await api.clinkNew(S.project.id, { name: c.name, title: c.title || '', email: c.email || '', renew: !!x, link: x ? x.id : null }); clinkCard(host); show(r.id || null, c.name); } catch (e) { toast(e.message, true); } };
    $$('[data-lg]', host).forEach(b => b.onclick = () => show(b.dataset.lg, L.find(x => x.id === b.dataset.lg).name));
    $$('[data-lc]', host).forEach(b => b.onclick = () => { const x = L.find(q => q.id === b.dataset.lc); sheet(`<h2 style="margin:0 0 6px">${t('Change or stop')}</h2><p style="margin:0 0 4px"><b dir="auto">${esc(x.name)}</b></p><p class="small" style="margin:0 0 12px">${t('Use this if the link reached someone else, or the engineer changes. The present link stops at once, and the alerts too. The links of the others stay.')}</p><button class="btn block" id="cl0">${t('Reset the access (password forgotten)')}</button><p class="small muted" style="margin:6px 0 12px">${t('The link stays the same. The person gets a new code and chooses a new password, and sees on the page that MABANI reset the access.')}</p><button class="btn ghost block" id="cl1">${t('New link and code')}</button><button class="btn ghost block" id="cl2" style="margin-top:8px;color:var(--late)">${t('Stop the link')}</button>`, (el, close) => { $('#cl0', el).onclick = async () => { try { await api.clinkReset(x.id); close(); clinkCard(host); show(x.id, x.name); } catch (e) { toast(e.message, true); } }; $('#cl1', el).onclick = () => { close(); make(x, x); }; $('#cl2', el).onclick = async () => { try { await api.clinkStop(x.id); close(); toast(t('Link stopped')); clinkCard(host); } catch (e) { toast(e.message, true); } }; }); });
    if ($('#cln', host)) $('#cln', host).onclick = () => { const C = consAll().filter(c => c.name && !L.some(x => nrm(x.name) === nrm(c.name))), c0 = C[0] || {}; sheet(`<h2 style="margin:0 0 6px">${t('Add another person')}</h2><p class="small" style="margin:0 0 12px">${t('This person gets an own link and code, an own signature and own alerts.')}</p><form id="clf"><div class="field"><label>${t('Name')}</label><input class="input" name="n" maxlength="80" required value="${esc(c0.name || '')}" dir="auto"></div><div class="field"><label>${t('Position')}</label><input class="input" name="j" maxlength="80" value="${esc(c0.title || '')}" dir="auto"></div><div class="field"><label>${t('Email')}</label><input class="input" name="m" type="email" dir="ltr" value="${esc(c0.email || '')}"></div><button class="btn block">${t('Make the link')}</button></form>`, (el, close) => { $('#clf', el).onsubmit = ev => { ev.preventDefault(); const f = ev.target; if (L.some(x => nrm(x.name) === nrm(f.n.value))) return toast(t('This person already has a link.'), true); close(); make({ name: f.n.value.trim(), title: f.j.value.trim(), email: f.m.value.trim() }); }; }); };
    if ($('#clr', host)) $('#clr', host).onclick = () => {
      sheet(`<h2 style="margin:0 0 6px">${t('Send a reminder')}</h2><div class="field"><label>${t('They read (in English or Arabic, as each uses the page)')}</label><p class="card flat" style="margin:0;font-size:14px">${t('Reminder: your action is kindly requested on the pending items. Daily reports for signature: {a}, submittals under review: {b}', { a: ltr(Z.reports), b: ltr(Z.subs) })}</p></div><div class="field"><label>${t('Add a note (optional)')}</label><textarea class="input" id="crt" rows="3" maxlength="300" dir="auto"></textarea></div><p class="small muted" style="margin:0 0 10px">${t(Z.devices ? 'Those with alerts on get it on the phone. It also stands on the page of each person.' : 'Phone alerts are not on yet. The reminder stands on their pages only.')}</p><button class="btn block" id="cr1">${t('Send the reminder')}</button>`, (el, close) => {
        $('#cr1', el).onclick = async () => { const b = $('#cr1', el); b.disabled = true; try { await api.clinkRemind(S.project.id, $('#crt', el).value.trim()); close(); toast(t('Reminder sent')); } catch (e) { toast(e.message, true); b.disabled = false; } }; }); };
  }

  // ============================================================ 2.12.0 – DAILY SITE REPORT (DSR) ===================================
  const DSR = { day: null };
  // 2.12.1: numbered by date – DSR-001 = the first day of the period (P241: 10-Oct-2026), so back-dated reports take their own number
  const dsrStart = () => S.project.info?.dsr_start || S.project.commencement || (S.project.code === 'P241' ? '2026-10-10' : addDays(today(), -30));
  // 2.12.3: baseline 6-day site calendar (Sat–Thu, P6 holidays) – off days have no daily report; numbers count working days only
  async function siteCal() { if (!S.cal6 || S.cal6.pid !== S.project.id) { const cals = await api.calendars(S.project.id).catch(() => []);
      const c = cals.find(x => /6 day site/i.test(x.name)) || cals.find(x => (x.workdays || []).length === 6) || (!cals.length && S.project.info?.workdays?.length ? { name: t('Project working days'), workdays: S.project.info.workdays, holidays: S.project.info.holidays || [] } : null) || { name: 'Sat–Thu', workdays: [1, 2, 3, 4, 6, 7], holidays: [] };
      S.cal6 = { pid: S.project.id, name: c.name, workdays: c.workdays, holidays: new Set(c.holidays || []) }; } return S.cal6; }
  const calWd = (C, d) => { const w = new Date(d + 'T00:00:00Z').getUTCDay() || 7; return C.workdays.includes(w) && !C.holidays.has(d); };
  const dsrNo = (list, day, C) => { const same = list.find(r => r.day === day); if (same) return same.report_no; let n = 0;
    if (S.project.code !== 'P241' && !S.project.info?.dsr_start && !S.project.commencement) return `${S.project.code}-DSR-${String(new Set(list.filter(r => r.day < day).map(r => r.day)).size + 1).padStart(3, '0')}`;      // start date not entered yet: next number after the issued ones
    for (let d = dsrStart(); d <= day; d = addDays(d, 1)) if (calWd(C, d)) n++; return `${S.project.code}-DSR-${String(Math.max(1, n)).padStart(3, '0')}`; };
  // 2.16.1 (Amer 17-Dec): the report is dated the next working day and covers the data (cut-off) date before it
  // 2.24.0 (Amer 20-Dec): signatures kept with the project (projects.info.signs – private data, never in the code) and placed by the app.
  //   use 'dsr' = contractor signature of the daily report (that person issues without signing);
  //   'hse_prepared' / 'hse_approved' = the Approvals table of the weekly HSE report, only while the name in that row is still that person (match)
  const preSign = (use, name) => Object.values(S.project?.info?.signs || {}).find(x => x && x.sig && (x.use || []).includes(use) && (name == null || !x.match || String(name).toLowerCase().includes(x.match))) || null;
  const dsrFile = r => `${r.report_no} - Data ${DashFmt(r.day)}${r.status === 'signed' && r.consultant?.scan_path ? ' (signed)' : ''}.pdf`;
  const stepWd = (C, d, k) => { let x = d; for (let i = 0; i < 30; i++) { x = new Date(Date.parse(x + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10); if (calWd(C, x)) return x; } return x; };
  const nextWd = (C, d) => stepWd(C, d, 1), prevWd = (C, d) => stepWd(C, d, -1);
  const repDate = (C, r) => r?.content?.report_date || nextWd(C, r.day);
  // 2.22.0 (Amer 19-Dec): the day's own report can be issued once the working day is over (default 18:00, projects.info.dsr_day_end)
  // 2.44.0 (Amer 26-Dec): the rule comes from the project's working hours (projects.info.shift_start / shift_end), not from one fixed hour.
  // A shift that ends after midnight belongs to the day it started: that day is over at the finish time of the next morning.
  const hm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
  const dsrDayEnd = () => S.project.info?.shift_end || S.project.info?.dsr_day_end || '18:00';
  const shiftStart = () => S.project.info?.shift_start || null;
  const overnight = () => { const a = shiftStart(); return !!a && !!S.project.info?.shift_end && hm(dsrDayEnd()) <= hm(a); };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  // the working day the site is in: with a night shift, everything before the next start belongs to the day before
  const workDay = () => overnight() && nowMin() < hm(shiftStart()) ? addDays(today(), -1) : today();
  const dayOver = () => nowMin() >= hm(dsrDayEnd()) && (!overnight() || nowMin() < hm(shiftStart()));      // is workDay() finished?
  const dsrMax = () => dayOver() ? workDay() : addDays(workDay(), -1);      // last finished working day
  const consName = () => (S.project.info?.contacts || []).find(c => /consult/i.test(c.company || ''))?.name || '';
  const phoneSign = () => S.project.info?.dsr_consultant_sign === 'phone';
  async function dsrModel(day) {
    const pid = S.project.id;
    S.res = S.res || await api.resources(pid);
    const [cur, work, dns, items, photos, hse, issues, wx] = await Promise.all([api.daily(pid, day), api.dailyWork(pid, day), api.dns(pid).catch(() => []), api.procItems(pid).catch(() => []),
      api.photosAll(pid).catch(() => []), api.hseEntries(pid, day, day).catch(() => []), api.issues(pid).catch(() => []), weatherFor(day)]);
    const nm = c => (S.res.find(x => x.code === c) || {}).name || String(c).replace(/^X:/, '');
    // 2.12.2: same categories as the app (all Daily trades and equipment, zero where none) – new ones added in Daily appear from the day they are added
    const allEq = await api.dailyEquipRange(pid, dsrStart(), day).catch(() => []);
    const lc = [...S.res.filter(r => r.kind === 'labour').map(r => r.code), ...new Set(cur.manpower.map(r => r.resource_code).filter(c => !S.res.some(x => x.code === c)))];
    const ec = [...S.res.filter(r => r.kind === 'equipment').map(r => r.code), ...new Set([...allEq, ...(cur.equipment || [])].map(r => r.resource_code).filter(c => String(c).startsWith('X:')))];
    const mp = lc.map(c => { const r = cur.manpower.find(x => x.resource_code === c) || {}; return { trade: nm(c), m: +r.mabani || 0, s: +r.subcontractor || 0 }; });
    const eq = ec.map(c => ({ name: nm(c), qty: +((cur.equipment || []).find(x => x.resource_code === c)?.qty) || 0 }));
    const dl = dns.filter(d => d.received_date === day).map(d => ({ dn: d.dn_number || '', material: items.find(i => i.id === d.procurement_item_id)?.material || 'Item not set on the delivery note', qty: d.qty, unit: d.unit || '' }));
    const ph = photos.filter(p => p.taken_on === day);
    const iss = issues.filter(i => String(i.entered_at || '').slice(0, 10) === day || (i.status === 'active' && String(i.entered_at || '').slice(0, 10) <= day)).map(i => i.text);
    const isFri = new Date(day + 'T00:00:00').getDay() === 5;
    const m = mp.reduce((a, r) => a + r.m, 0), s = mp.reduce((a, r) => a + r.s, 0);
    // 2.16.5: deliveries entered on the report without a delivery note (daily_work kind 'delivery') – report only
    const man = work.filter(w => w.kind === 'delivery');
    dl.push(...man.map(w => ({ dn: 'DN to follow', material: w.description, qty: w.qty, unit: w.unit || '', manual: true, id: w.id, remarks: w.remarks || '' })));
    return { day, weather: wx, isFri, manpower: mp, mTot: m, sTot: s, equipment: eq, work: work.filter(w => w.kind !== 'delivery'), manual: man, itemNames: [...new Set(items.map(i => i.material).filter(Boolean))].sort(), deliveries: dl, photos: ph, hse, issues: iss, manhours: (m + s) * window.PC_RULES.hours };
  }
  // 2.16.0: weather register – every working day since the first daily report, flagged against the limits, with the impact recorded in the DSR
  async function renderWeather() {
    shell('Weather register', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const C = await siteCal(), from = dsrStart(), to = today(), L = WXL();
    let W = {}; try { W = await wxFetch(from, to); } catch (e) { toast(t('Weather not available – check the connection'), true); }
    const reps = await api.dailyReports(S.project.id).catch(() => []), rep = d => reps.find(x => x.day === d);
    const days = []; for (let d = from; d <= to; d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)) days.push({ day: d, wd: calWd(C, d), w: W[d] || null });
    days.forEach(x => { x.flags = wxFlags(x.w); x.en = wxFlagsEn(x.w); x.wi = rep(x.day)?.content?.weather_impact || null; x.no = rep(x.day)?.report_no || ''; });
    const wdays = days.filter(x => x.wd), flagged = wdays.filter(x => x.flags.length || ['partial', 'full'].includes(x.wi?.impact));
    const hrs = wdays.reduce((a, x) => a + (+x.wi?.hours || 0), 0), stop = k => wdays.filter(x => x.wi?.impact === k).length;
    const V = S.wxv = S.wxv || 'flag', list = (V === 'all' ? wdays : flagged).slice().reverse();
    shell('Weather register', `
      <div class="card"><div class="small muted">${t('Site weather ({p}) for each working day since {d}, checked against: wind above {w} km/h, rain of {r} mm or more, thunderstorm. Gusts are shown for information.', { p: esc(S.project.info?.weather_place || 'Abu Dhabi'), d: fmt(from), w: L.wind, r: L.rain })}</div>
        <div class="kv" style="margin-top:8px">${kvi('Working days', String(wdays.length))}${kvi('Days with adverse weather', String(wdays.filter(x => x.flags.length).length))}${kvi('Full stoppage', String(stop('full')))}${kvi('Partial stoppage', String(stop('partial')))}${kvi('Hours lost (recorded)', String(Math.round(hrs * 10) / 10))}</div>
        <button class="btn ghost block" id="wxx" style="margin-top:10px">${I.doc} ${t('Download Excel')}</button></div>
      <div class="chips" style="margin:10px 0"><button class="chip ${V === 'flag' ? 'on' : ''}" data-wv="flag">${t('Adverse weather or stoppage')} · ${flagged.length}</button><button class="chip ${V === 'all' ? 'on' : ''}" data-wv="all">${t('All working days')} · ${wdays.length}</button></div>
      <div class="list">${list.length ? list.map(x => `<div class="item" data-wd="${x.day}" style="cursor:pointer"><div class="main"><div class="nm">${fmt(x.day)}${x.no ? ` · <span dir="ltr" class="small">${esc(x.no)}</span>` : ''}</div>
        <div class="meta">${x.w ? `${x.w.tmax}°/${x.w.tmin}°C · ${t('wind {w} km/h', { w: x.w.wind })}${x.w.gust != null ? ' · ' + t('gusts {g} km/h', { g: x.w.gust }) : ''}${x.w.rain ? ' · ' + t('rain {r} mm', { r: x.w.rain }) : ''}` : t('no data')}</div>
        ${x.flags.length ? `<div class="meta" style="color:var(--bad)">${esc(x.flags.join(' · '))}</div>` : ''}<div class="meta">${x.wi?.impact ? esc(impTxt(x.wi)) : x.flags.length ? `<span style="color:var(--warn)">${t('Impact not recorded yet')}</span>` : ''}</div></div><span class="chev">›</span></div>`).join('') : `<div class="empty">${t('No adverse weather on site so far.')}</div>`}</div>`, { back: true });
    $$('[data-wv]').forEach(b => b.onclick = () => { S.wxv = b.dataset.wv; quiet(renderWeather); });
    $$('[data-wd]').forEach(b => b.onclick = () => { DSR.day = b.dataset.wd; location.hash = '#/dsr'; });
    $('#wxx').onclick = async () => { try { const X = await loadXLSX();
      const rows = [['Date', 'Day', 'DSR No.', 'Max temp °C', 'Min temp °C', 'Wind max km/h', 'Gusts max km/h', 'Rain mm', 'Conditions', 'Adverse weather', 'Impact on site', 'Hours lost', 'Activities stopped']];
      wdays.forEach(x => rows.push([DashFmt(x.day), new Date(x.day + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }), x.no, x.w?.tmax ?? '', x.w?.tmin ?? '', x.w?.wind ?? '', x.w?.gust ?? '', x.w?.rain ?? '', x.w?.desc || '', x.en.join('; '), x.wi?.impact ? IMPACT[x.wi.impact] : '', x.wi?.hours ? +x.wi.hours : '', x.wi?.acts || '']));
      rows.push([], [`Source: Open-Meteo, ${S.project.info?.weather_place || 'Abu Dhabi'} (${S.project.info?.lat ?? 24.45}, ${S.project.info?.lon ?? 54.38}). Limits: wind above ${L.wind} km/h, rain ${L.rain} mm or more per day, thunderstorm (gusts for information). Working days per ${C.name}. Impact as recorded in the daily site reports.`]);
      const ws = X.utils.aoa_to_sheet(rows); ws['!cols'] = [12, 6, 16, 9, 9, 10, 10, 8, 16, 40, 18, 9, 40].map(w => ({ wch: w }));
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Weather register');
      const blob = new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${S.project.code}-Weather Register - ${DashFmt(to)}.xlsx`; document.body.appendChild(a); a.click(); a.remove(); } catch (err) { toast(err.message, true); } };
  }
  async function renderDsr() {
    if (!can('daily') && !can('view_progress') && !can('view_reports') && !isAdmin()) return renderHome();
    const ed = can('daily') || isAdmin();
    if (!DSR.day) try { DSR.day = sessionStorage.getItem('pc-dsr-day') || ''; } catch (e) {}   // 2.16.9: an app update / reload keeps the day you opened
    const C0 = await siteCal(); if (DSR.day && DSR.day > dsrMax()) DSR.day = '';
    { const M0 = dsrMax(), L0 = calWd(C0, M0) ? M0 : prevWd(C0, M0); DSR.day = DSR.day || (L0 < dsrStart() ? dsrStart() : L0); }
    shell('Daily site report', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const back = new Map(); (await (api.cbacks ? api.cbacks(S.project.id).catch(() => []) : [])).forEach(b => { if (!back.has(b.daily_id)) back.set(b.daily_id, b); });
    const [list, M, acts] = await Promise.all([api.dailyReports(S.project.id), dsrModel(DSR.day), ed && (can('site_progress') || can('view_progress')) ? loadActs().catch(() => []) : []]);
    const C = await siteCal(), off = !calWd(C, DSR.day); M.reportDate = DSR.day === today() ? today() : nextWd(C, DSR.day);   // same-day report after work: dated today
    // 2.52.1: the new reports are named at the top and marked in the list while the page is open; the count on Home clears once the page has been opened
    DSR.fresh = DSR.fresh || new Set(); list.forEach(r => { if (isNew('dsr', r.id)) DSR.fresh.add(r.id); }); const fresh = list.filter(r => DSR.fresh.has(r.id));
    const issued = list.find(r => r.day === DSR.day), no = off ? '' : dsrNo(list, DSR.day, C);
    DSR.pick = DSR.pickDay === DSR.day ? DSR.pick : M.photos.filter(p => purposeOf(p) === 'progress').slice(0, 6).map(p => p.id).concat(M.photos.filter(p => purposeOf(p) !== 'progress').slice(0, 2).map(p => p.id)).slice(0, 6);
    DSR.pickDay = DSR.day; DSR.rem = DSR.remDay === DSR.day ? DSR.rem : (issued?.content?.remarks || ''); DSR.plan = DSR.remDay === DSR.day ? DSR.plan : (issued?.content?.plan || ''); DSR.wi = DSR.remDay === DSR.day && DSR.wi ? DSR.wi : { impact: '', hours: '', acts: '', ...(issued?.content?.weather_impact || {}) }; DSR.remDay = DSR.day;
    const ok = (b, txt, link, linkTxt) => `<div class="ckl ${b ? 'ok' : ''}"><i>${b ? '✓' : '!'}</i><span>${txt}</span>${link && ed ? `<a href="${link}">${t(linkTxt)}</a>` : ''}</div>`;
    const wx = M.weather, wfl = wxFlags(wx);
    const backOf = r => { const b = back.get(r.id); return r.status !== 'signed' && b && Date.parse(b.at) >= Date.parse(r.issued_at) ? b : null; };
    const statusBadge = r => backOf(r) ? `<span class="badge late">${t('Returned by the consultant')}</span>` : r.status === 'signed' ? `<span class="badge ok">${t('Signed by both')}</span>` : `<span class="badge warn">${t('Awaiting consultant')}</span>`;
    shell('Daily site report', `
      ${fresh.length ? `<div class="newbar" style="display:block"><div>${ndot(true)} ${t('{n} new since you last looked', { n: fresh.length })}</div><div style="display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:2px">${fresh.map(r => `<button class="chip" style="flex:none" data-ds="${r.day}" title="${esc(r.report_no)}">${fmt(r.day)}</button>`).join('')}</div></div>` : ''}
      <div class="two" style="margin-bottom:10px"><div class="field" style="margin:0"><label>${t('Data date (cut-off)')}</label><input class="input" type="date" id="dsd" value="${DSR.day}" min="${dsrStart()}" max="${dsrMax()}">${ed && !dayOver() ? `<div class="small muted" style="margin-top:4px">${overnight() ? t('The report of {d} can be issued from {t} the next morning, when the shift is over.', { d: fmt(workDay()), t: dsrDayEnd() }) : t('Today’s report can be issued from {t}, when the working day is over.', { t: dsrDayEnd() })}</div>` : ''}</div><div class="small muted" style="align-self:end;padding-bottom:8px"><b dir="ltr">${esc(no)}</b>${off ? '' : ' · ' + t('Report date {d}', { d: fmt(issued ? repDate(C, issued) : M.reportDate) })}${issued ? ' · ' + statusBadge(issued) : ''}</div></div>
      ${issued ? `<div class="card flat"><div class="kvrow"><span>${t('Issued')}</span><b>${fmt(issued.day)} · ${esc(issued.contractor?.name || '')}</b></div>
        <div class="kvrow"><span>${t('Consultant')}</span><b>${issued.consultant?.name ? esc(issued.consultant.name) + ' · ' + fmt(String(issued.consultant.at).slice(0, 10)) : t('Not signed yet')}</b></div>
        ${backOf(issued) ? `<div class="lbig bad" style="font-size:15px"><b style="font-size:15px">${t('{n} returned this report on {d}', { n: esc(backOf(issued).name), d: fmt(new Date(backOf(issued).at).toLocaleDateString('en-CA')) })}</b><div style="margin:4px 0" dir="auto">${esc(backOf(issued).comment)}</div><div class="small">${t('Correct it and issue it again.')}</div></div>` : issued.consultant?.via === 'link' ? `<p class="small muted" style="margin:6px 0 0">${t('Signed electronically on the link')}</p>` : ''}
        <div class="two" style="margin-top:10px"><button class="btn ghost" id="dso">${I.doc} ${t('Open PDF')}</button>${ed && issued.status !== 'signed' && phoneSign() ? `<button class="btn" id="dsc">${t('Consultant signs')}</button>` : issued.status !== 'signed' && issued.file_path ? `<button class="btn ghost" id="dsm1">${I.mail || ''} ${t('Email to the consultant')}</button>` : `<span></span>`}</div>
        ${ed && issued.status !== 'signed' && phoneSign() && issued.file_path ? `<button class="btn ghost block" id="dsm1" style="margin-top:10px">${I.mail || ''} ${t('Email to the consultant')}</button>` : ''}
        ${ed && issued.status !== 'signed' ? `<label class="drop" for="dsu" style="margin-top:10px">${I.upload}<div><b>${t(phoneSign() ? 'Or upload the copy signed on paper' : 'Upload the copy signed by the consultant')}</b></div><div class="small muted">${t('PDF or photo of the signed report')}</div></label><input type="file" id="dsu" accept="application/pdf,image/*" class="hidden">` : ''}
        ${issued.consultant?.scan_path ? `<button class="btn ghost block" id="dss" style="margin-top:8px">${t('Open the signed paper copy')}</button>` : ''}</div>` : ''}
      ${off && !issued ? `<div class="card"><div class="ov-h">${t('Off day – no daily report')}</div><p class="small muted" style="margin:0">${t('{d} is a {w} on the baseline calendar ({c}). Daily reports are issued for working days only.', { d: fmt(DSR.day), w: t(new Date(DSR.day + 'T00:00:00Z').getUTCDay() === 5 ? 'Friday' : 'public holiday'), c: esc(C.name) })}</p></div>` : ''}
      <div class="card ${off ? 'hidden' : ''}"><div class="ov-h">${t('Ready to issue?')}</div>
        ${ok(!!wx && !(wfl.length && !DSR.wi.impact), wx ? `${t('Weather')}: ${wx.tmax}° / ${wx.tmin}°C · ${t('wind {w} km/h', { w: wx.wind })}${wx.gust != null ? ' · ' + t('gusts {g} km/h', { g: wx.gust }) : ''}${wx.rain ? ' · ' + t('rain {r} mm', { r: wx.rain }) : ''}${wx.desc ? ' · ' + t(wx.desc) : ''}${wfl.length ? '<br><b style="color:var(--bad)">' + esc(wfl.join(' · ')) + '</b>' + (DSR.wi.impact ? '' : ' – ' + t('record the impact on site below')) : ''}` : t('Weather not available – check the connection'))}
        ${ok(M.mTot + M.sTot || M.isFri, M.mTot + M.sTot ? t('Manpower: {n} (Mabani {m} · Sub {s})', { n: M.mTot + M.sTot, m: M.mTot, s: M.sTot }) + (M.equipment.some(e => e.qty) ? ' · ' + t('{n} equipment', { n: M.equipment.reduce((a, e) => a + e.qty, 0) }) : '') : M.isFri ? t('Friday – non-working day') : t('Manpower not entered'), '#/daily', 'Daily')}
        ${ok(M.work.length, M.work.length ? t('{n} work item(s) with quantities', { n: M.work.length }) : t('No work quantities yet – add them below'))}
        ${ok(true, M.deliveries.length ? t('{n} delivery note(s) received today', { n: M.deliveries.length - M.manual.length }) + (M.manual.length ? ' · ' + t('{n} without a delivery note', { n: M.manual.length }) : '') : t('No delivery notes received today'), '#/delivery', 'Delivery notes')}
        ${ok(true, M.photos.length ? t('{n} photo(s) taken today', { n: M.photos.length }) : t('No photos today'), '#/photos', 'Photos')}
        ${ok(true, M.hse.length ? t('HSE: {n} entry(ies) today', { n: M.hse.length }) : t('HSE: no incident recorded today (NIL)'), '#/hselog', 'HSE log')}
      </div>
      ${off ? '' : `<div class="card" ${wfl.length ? 'style="border-color:var(--bad)"' : ''}><div class="ov-h">${t('Weather impact on site')} <a class="small" href="#/weather" style="float:right;font-weight:400">${t('Weather register')}</a></div>
        ${wfl.length ? `<div class="small" style="color:var(--bad);margin-bottom:6px">${t('Adverse weather today')}: ${esc(wfl.join(' · '))}</div>` : `<div class="small muted" style="margin-bottom:6px">${t('No adverse weather from the forecast. Record an impact only if work was affected (e.g. dust, local wind).')}</div>`}
        <div class="chips" id="wim">${Object.entries(IMPACT).map(([k, l]) => `<button class="chip ${DSR.wi.impact === k ? 'on' : ''}" data-wi="${k}" ${ed ? '' : 'disabled'}>${t(l)}</button>`).join('')}</div>
        <div class="two ${['partial', 'full'].includes(DSR.wi.impact) ? '' : 'hidden'}" id="wid" style="margin-top:8px"><div class="field"><label>${t('Hours lost')}</label><input class="input num" id="wih" inputmode="decimal" value="${esc(DSR.wi.hours)}" ${ed ? '' : 'disabled'}></div>
          <div class="field"><label>${t('Activities stopped')}</label><input class="input" id="wia" value="${esc(DSR.wi.acts)}" placeholder="${t('e.g. crane lifting, work at height, concrete pour')}" ${ed ? '' : 'disabled'}></div></div></div>`}
      <div class="card"><div class="ov-h">${t('Work done today – quantities')}</div>
        ${M.work.length ? `<div class="list">${M.work.map(w => `<div class="item" data-w="${w.id}" style="cursor:pointer"><div class="main"><div class="nm">${esc(w.description)}</div><div class="meta">${esc(w.location || '')}${w.qty != null ? ` · <b dir="ltr">${fq(+w.qty, w.unit)}</b>` : ''}${w.remarks ? ' · ' + esc(w.remarks) : ''}</div></div><span class="chev">›</span></div>`).join('')}</div>` : `<p class="small muted" style="margin:0">${t('Nothing yet.')}</p>`}
        ${ed ? `<button class="btn ghost block" id="dwa" style="margin-top:8px">+ ${t('Add work quantity')}</button>` : ''}</div>
      ${off ? '' : `<div class="card"><div class="ov-h">${t('Materials delivered to site')}</div>${M.deliveries.length ? M.deliveries.map(d => `<div class="kvrow" ${d.manual && ed ? `data-md="${d.id}" style="cursor:pointer"` : ''}><span>${esc(d.material)}<br><span class="small muted" dir="ltr">${d.manual ? `<span class="badge warn">${t('DN to follow')}</span>${d.remarks ? ' · ' + esc(d.remarks) : ''}` : 'DN ' + esc(d.dn)}</span></span><b dir="ltr">${d.qty != null ? fq(+d.qty, d.unit) : '–'}</b></div>`).join('') : `<p class="small muted" style="margin:0">${t('No delivery notes received on this day.')}</p>`}
        ${ed ? `<button class="btn ghost block" id="dma" style="margin-top:8px">+ ${t('Add delivery without a delivery note')}</button>` : ''}</div>`}
      ${M.photos.length ? `<div class="card"><div class="ov-h">${t('Photos in the report')} <span class="muted small">${DSR.pick.length}/6</span></div><div class="gal">${M.photos.map(p => { const i = DSR.pick.indexOf(p.id);
        return `<button data-dp="${p.id}" class="${i >= 0 ? 'sel' : ''}"><img src="${esc(p.url)}" alt="" loading="lazy">${i >= 0 ? `<i>${i + 1}</i>` : ''}<em>${esc(p.caption || '')}</em></button>`; }).join('')}</div></div>` : ''}
      <div class="card"><div class="ov-h">${t('Remarks, instructions and plan')}</div>
        <div class="field"><label>${t('Remarks / consultant instructions / delays')}</label><textarea class="input" id="dsrr" rows="3" ${ed ? '' : 'disabled'}>${esc(DSR.rem)}</textarea></div>
        <div class="field" style="margin-bottom:0"><label>${t('Plan for tomorrow')}</label><textarea class="input" id="dsrp" rows="2" ${ed ? '' : 'disabled'}>${esc(DSR.plan)}</textarea></div></div>
      ${ed && !off ? `<button class="btn ghost block" id="dsv" style="margin-bottom:8px">${t('Preview PDF (not issued)')}</button><button class="btn block" id="dsi" ${M.mTot + M.sTot || M.isFri ? '' : 'disabled'}>${issued ? t('Re-issue {n} (replaces the issued copy)', { n: esc(no) }) : t('Sign and issue {n}', { n: esc(no) })}</button>
        <p class="small muted" id="dsst">${t('One tap: the app makes the PDF with your signature. Print it for the consultant to sign, then upload the signed copy here.')}</p>` : ''}
      ${isAdmin() || can('submittal_upload') ? '<div class="card hidden" id="clk"></div>' : ''}
      <div class="section-h"><h2>${t('Issued daily reports')}</h2><span class="muted small">${list.length}</span></div>
      ${list.some(r => r.status !== 'signed' && r.file_path) ? `<button class="btn ghost block" id="dsall" style="margin-bottom:8px">${I.doc} ${t('Download all awaiting the consultant ({n}) – to print', { n: list.filter(r => r.status !== 'signed' && r.file_path).length })}</button><button class="btn block" id="dsmail" style="margin-bottom:8px">${I.mail || ''} ${t('Email them to the consultant for signature')}</button>` : ''}
      <div class="list">${list.length ? (DSR.all ? list : list.slice(0, 30)).map(r => `<div class="item" data-ds="${r.day}" style="cursor:pointer"><div class="main"><div class="nm">${nbadge(DSR.fresh.has(r.id))}<span dir="ltr">${esc(r.report_no)}</span> · ${t('Data {d}', { d: fmt(r.day) })}</div><div class="meta">${t('Report date {d}', { d: fmt(repDate(C, r)) })} · ${statusBadge(r)}</div></div><span class="chev">›</span></div>`).join('') : `<div class="empty">${t('No daily report issued yet.')}</div>`}</div>
      ${list.length > 30 && !DSR.all ? `<button class="btn ghost block" id="dsmore" style="margin-top:10px">${t('Show all {n} reports', { n: list.length })}</button>` : ''}`, { back: true });
    if (!S.quiet) scrollTo(0, 0);
    if ($('#clk') && api.clinks) clinkCard($('#clk'));
    $('#dsd').onchange = e => { DSR.day = e.target.value; try { sessionStorage.setItem('pc-dsr-day', DSR.day); } catch (e) {} quiet(renderDsr); };
    // 2.16.9: open the chosen report at the top of the page (quiet() used to restore the old list position)
    $$('[data-ds]').forEach(x => x.onclick = async () => { DSR.day = x.dataset.ds; { const f = list.find(r => r.day === DSR.day); if (f) { markSeen([['dsr', f.id]]); DSR.fresh.delete(f.id); } } try { sessionStorage.setItem('pc-dsr-day', DSR.day); } catch (e) {} await quiet(renderDsr); scrollTo(0, 0); });
    if ($('#dsmore')) $('#dsmore').onclick = () => { DSR.all = true; quiet(renderDsr); };
    // 2.16.5: every report still awaiting the consultant, oldest first, in one PDF for printing and signing
    // pending reports joined into PDFs of up to `lim` bytes each (2.16.7 / 2.16.11)
    const dsrParts = async (lim, b, only) => { await loadScriptOnce(LIBS.plib[0], () => window.PDFLib, LIBS.plib[1]);
      const todo = (only || list.filter(r => r.status !== 'signed' && r.file_path)).slice().sort((a, c) => a.day < c.day ? -1 : 1), parts = [];
      let out = null, size = 0, cur = [];
      const flush = async () => { if (out) parts.push({ bytes: await out.save(), reps: cur }); out = null; size = 0; cur = []; };
      for (let k = 0; k < todo.length; k++) { b.textContent = t('Preparing {i} of {n}…', { i: k + 1, n: todo.length });
        const buf = await (await api.fileBlob('reports', todo[k].file_path)).arrayBuffer();
        if (out && size + buf.byteLength > lim) await flush();
        if (!out) out = await window.PDFLib.PDFDocument.create();
        const src = await window.PDFLib.PDFDocument.load(buf);
        (await out.copyPages(src, src.getPageIndices())).forEach(pg => out.addPage(pg)); size += buf.byteLength; cur.push(todo[k]); }
      await flush();
      parts.forEach((P, k) => { P.name = only && todo.length === 1 ? dsrFile({ ...todo[0], status: 'issued' }) : `${S.project.code}-Daily Site Reports awaiting consultant - ${P.reps[0].report_no} to ${P.reps[P.reps.length - 1].report_no}${parts.length > 1 ? ` - Part ${k + 1} of ${parts.length}` : ''} - ${DashFmt(today())}.pdf`; });
      return parts; };
    const saveBlob = async (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 800)); };
    if ($('#dsall')) $('#dsall').onclick = async () => { const b = $('#dsall'), txt = b.innerHTML; b.disabled = true;
      try { const parts = await dsrParts(18e6, b);   // printing: up to ~18 MB per file
        for (const P of parts) await saveBlob(new Blob([P.bytes], { type: 'application/pdf' }), P.name);
        const n = parts.reduce((s, P) => s + P.reps.length, 0);
        toast(parts.length > 1 ? t('{n} reports in {p} PDFs (each small enough to email)', { n, p: parts.length }) : t('{n} reports in one PDF', { n })); }
      catch (err) { toast(err.message, true); }
      b.disabled = false; b.innerHTML = txt; };
    // 2.16.11 (Amer 17-Dec): Roma – one click makes Outlook email(s) with To / Cc / subject / text and the PDFs attached; she only presses Send
    // 2.22.4 (Amer 20-Dec): the same email for one report only – button next to "Open PDF" on each issued report
    const mailSheet = only => { const one = only && only.length === 1 ? only[0] : null;
      const info = S.project.info || {}, p = S.project, cons = (info.contacts || []).filter(c => /consult/i.test(c.company || '') && c.email && !c.sub);
      const cc = [...new Set((info.team || []).filter(m => /project manager|planning/i.test(m.role || '') && m.email).map(m => m.email).filter(e => e !== S.me.email))];
      const n = list.filter(r => r.status !== 'signed' && r.file_path).length;
      sheet(`<h2 style="margin:0 0 4px">${t('Email to the consultant for signature')}</h2><div class="small muted">${esc(info.consultant || '')} · ${one ? `<span dir="ltr">${esc(one.report_no)}</span> · ${t('Data {d}', { d: fmt(one.day) })}` : t('{n} reports awaiting the consultant', { n })}</div>
        <div class="field" style="margin-top:10px"><label>${t('To')}</label><input class="input" id="mto" dir="ltr" value="${esc(cons.map(c => c.email).join('; '))}"></div>
        <div class="field"><label>${t('Cc')}</label><input class="input" id="mcc" dir="ltr" value="${esc(cc.join('; '))}"></div>
        <p class="small muted">${one ? t(S.me.email_sig ? 'The app prepares the email with this report attached. Open the downloaded email file – Outlook shows it ready, with the attachment. Check it and press Send.' : 'The app prepares the email with this report attached. Open the downloaded email file – Outlook shows it ready, with the attachment. Add your signature (Insert › Signature) and press Send.') : S.me.email_sig ? t('The app prepares the email with the reports attached (split into several emails if the files are too big for one). Open the downloaded email file – Outlook shows it ready, with the attachments. Check it and press Send.') : t('The app prepares the email with the reports attached (split into several emails if the files are too big for one). Open the downloaded email file – Outlook shows it ready, with the attachments. Add your signature (Insert › Signature) and press Send.')}</p>
        ${S.me.email_sig ? `<div class="small muted">${t('Your email signature (Account page) is added at the end:')}</div><img src="${esc(S.me.email_sig)}" alt="" style="max-width:100%;border:1px solid var(--line,#ddd);border-radius:6px;margin:4px 0 10px">` : ''}
        <button class="btn block" id="mgo">${t('Prepare the email')}</button>`, (el, close) => {
        $('#mgo', el).onclick = async () => {
          const to = $('#mto', el).value.trim(); if (!to) return toast(t('Enter the consultant’s email.'), true);
          const b = $('#mgo', el); b.disabled = true;
          try {
            const parts = await dsrParts(13e6, b, only);   // ~13 MB of PDF ≈ 18 MB once attached (most mail servers stop at 20–25 MB)
            const dd = x => DashFmt(x);
            const enc = str => '=?UTF-8?B?' + btoa(unescape(encodeURIComponent(str))) + '?=';
            const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/.{76}/g, '$&\r\n'); };
            const name = (cons[0]?.name || '').replace(/^Eng\.\s*/, '');
            for (let k = 0; k < parts.length; k++) { const P = parts[k], f = P.reps[0], l = P.reps[P.reps.length - 1], m = parts.length;
              b.textContent = t('Preparing email {i} of {n}…', { i: k + 1, n: m });
              const subj = one ? `${p.code} ${p.name} – Daily Site Report for signature – ${f.report_no} (${dd(f.day)})` : `${p.code} ${p.name} – Daily Site Reports for signature – ${f.report_no} to ${l.report_no}${m > 1 ? ` (Part ${k + 1} of ${m})` : ''}`;
              const body = one ? `Dear Eng. ${name || 'Sir'},

Good day.

Please find attached Daily Site Report ${f.report_no} of ${p.code} ${p.name} (data date ${dd(f.day)}), signed by the Contractor, for your review and signature.

Kindly sign and return the signed copy at your earliest convenience.

` : `Dear Eng. ${name || 'Sir'},

Good day.

Please find attached the Daily Site Reports of ${p.code} ${p.name}, signed by the Contractor, for your review and signature:

${f.report_no} to ${l.report_no} – ${P.reps.length} ${P.reps.length > 1 ? 'reports' : 'report'}, data dates ${dd(f.day)} to ${dd(l.day)}.
${m > 1 ? `\nThis is email ${k + 1} of ${m}; the other reports follow in separate emails because of the attachment size.\n` : ''}
Kindly sign and return the signed copies at your earliest convenience.

`;   // 2.16.12 (Amer): no closing / name – the sender adds her own Outlook signature
              const bd = '----=_PMCS_' + Math.random().toString(36).slice(2);
              const u64 = str => btoa(unescape(encodeURIComponent(str))).replace(/.{76}/g, '$&\r\n');
              // 2.16.13: the sender's saved signature image (Account page) goes under the text, as in Outlook
              const sig = /^data:image\/(png|jpeg);base64,/.exec(S.me.email_sig || ''), bd2 = bd + '_r';
              const textPart = sig ? [`Content-Type: multipart/related; boundary="${bd2}"`, '', `--${bd2}`, 'Content-Type: text/html; charset="utf-8"', 'Content-Transfer-Encoding: base64', '',
                  u64(`<html><body style="font-family:Calibri,Arial,sans-serif;font-size:11pt">${esc(body).replace(/\n/g, '<br>')}Best regards,<br><br><img src="cid:pmcs-sig" alt="" style="max-width:624px"></body></html>`), '',
                  `--${bd2}`, `Content-Type: image/${sig[1]}; name="signature.${sig[1] === 'png' ? 'png' : 'jpg'}"`, 'Content-Transfer-Encoding: base64', 'Content-ID: <pmcs-sig>', `Content-Disposition: inline; filename="signature.${sig[1] === 'png' ? 'png' : 'jpg'}"`, '',
                  S.me.email_sig.slice(sig[0].length).replace(/.{76}/g, '$&\r\n'), '', `--${bd2}--`, '']
                : ['Content-Type: text/plain; charset="utf-8"', 'Content-Transfer-Encoding: base64', '', u64(body.replace(/\n/g, '\r\n')), ''];
              const eml = [`To: ${to.replace(/;\s*/g, ', ')}`, $('#mcc', el).value.trim() ? `Cc: ${$('#mcc', el).value.trim().replace(/;\s*/g, ', ')}` : '', `Subject: ${enc(subj)}`, 'X-Unsent: 1', 'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${bd}"`, '',
                `--${bd}`, ...textPart,
                `--${bd}`, `Content-Type: application/pdf; name="${P.name}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${P.name}"`, '', b64(P.bytes), '', `--${bd}--`, ''].filter((x, i) => x !== '' || i > 4).join('\r\n');
              await saveBlob(new Blob([eml], { type: 'message/rfc822' }), one ? `${p.code} - Email to consultant - ${f.report_no}.eml` : `${p.code} - Email to consultant - ${f.report_no} to ${l.report_no}${m > 1 ? ` - ${k + 1} of ${m}` : ''}.eml`);
            }
            toast(parts.length > 1 ? t('{n} emails ready – open each downloaded email and press Send', { n: parts.length }) : t('Email ready – open the downloaded email and press Send')); close();
          } catch (err) { toast(err.message, true); b.disabled = false; b.textContent = t('Prepare the email'); }
        };
      });
    };
    if ($('#dsmail')) $('#dsmail').onclick = () => mailSheet();
    if ($('#dsm1')) $('#dsm1').onclick = () => mailSheet([issued]);
    if ($('#dsrr')) $('#dsrr').oninput = e => { DSR.rem = e.target.value; };
    if ($('#dsrp')) $('#dsrp').oninput = e => { DSR.plan = e.target.value; };
    $$('[data-wi]').forEach(b => b.onclick = () => { DSR.wi.impact = DSR.wi.impact === b.dataset.wi ? '' : b.dataset.wi; quiet(renderDsr); });
    if ($('#wih')) $('#wih').oninput = e => { DSR.wi.hours = e.target.value.replace(',', '.').trim(); };
    if ($('#wia')) $('#wia').oninput = e => { DSR.wi.acts = e.target.value; };
    $$('[data-dp]').forEach(b => b.onclick = () => { if (!ed) return; const id = +b.dataset.dp, i = DSR.pick.indexOf(id); if (i >= 0) DSR.pick.splice(i, 1); else if (DSR.pick.length < 6) DSR.pick.push(id); else return toast(t('6 photos maximum.'), true); quiet(renderDsr); });
    const workForm = w => sheet(`<h2 style="margin:0 0 8px">${t('Work quantity')} · ${fmt(DSR.day)}</h2>
      <div class="field"><label>${t('Work done (activity)')}</label><input class="input" id="wd" list="wdl" value="${esc(w?.description || '')}" placeholder="${t('e.g. Pile cap concrete PC-01 to PC-12')}"><datalist id="wdl">${acts.filter(a => a.started && !a.done).slice(0, 80).map(a => `<option value="${esc(a.name || a.activity_name || '')}">`).join('')}</datalist></div>
      <div class="field"><label>${t('Location')}</label><input class="input" id="wl" value="${esc(w?.location || '')}" placeholder="${t('e.g. Mosque – grid A–C')}"></div>
      <div class="two"><div class="field"><label>${t('Quantity')}</label><input class="input num" id="wq" inputmode="decimal" value="${w?.qty ?? ''}"></div><div class="field"><label>${t('Unit')}</label><input class="input" id="wu" list="wul" value="${esc(w?.unit || '')}"><datalist id="wul">${['m3', 'm2', 'm', 'ton', 'kg', 'nos', 'LS', '%'].map(u => `<option value="${u}">`).join('')}</datalist></div></div>
      <div class="field"><label>${t('Workers on this work (optional)')}</label><input class="input num" id="wwk" inputmode="numeric" value="${w?.workers ?? ''}"><div class="small muted" style="margin-top:4px">${t('Used for our real output per worker. Not printed in the report.')}</div></div>
      <div class="field"><label>${t('Remarks')}</label><input class="input" id="wr" value="${esc(w?.remarks || '')}"></div>
      <button class="btn block" id="wgo">${t('Save')}</button>${w ? `<button class="btn ghost block" id="wdel" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}`, (el, close) => {
      el.guard = true;
      $('#wgo', el).onclick = async () => { const description = $('#wd', el).value.trim(); if (!description) return toast(t('Describe the work done.'), true);
        const q = $('#wq', el).value.replace(',', '.').trim(), wk = $('#wwk', el).value.trim(); if (wk && !/^\d{1,4}$/.test(wk) || wk === '0') return toast(t('Enter the number of workers.'), true);
        try { await api.saveWork(S.project.id, { id: w?.id, day: DSR.day, ...(wk || w?.workers ? { workers: wk ? +wk : null } : {}), description, location: $('#wl', el).value.trim() || null, qty: q === '' ? null : +q, unit: $('#wu', el).value.trim() || null, remarks: $('#wr', el).value.trim() || null });
          close(); quiet(renderDsr); } catch (err) { toast(err.message, true); } };
      if ($('#wdel', el)) $('#wdel', el).onclick = async () => { try { await api.delWork(w.id); close(); quiet(renderDsr); } catch (err) { toast(err.message, true); } };
    });
    if ($('#dwa')) $('#dwa').onclick = () => workForm(null);
    const manForm = w => sheet(`<h2 style="margin:0 0 4px">${t('Delivery without a delivery note')} · ${fmt(DSR.day)}</h2><p class="small muted" style="margin:0 0 8px">${t('Shown in the daily report as “DN to follow”. Not counted in Procurement until the delivery note is uploaded.')}</p>
      <div class="field"><label>${t('Material')}</label><input class="input" id="mdm" list="mdml" value="${esc(w?.description || '')}"><datalist id="mdml">${M.itemNames.map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      <div class="two"><div class="field"><label>${t('Quantity')}</label><input class="input num" id="mdq" inputmode="decimal" value="${w?.qty ?? ''}"></div><div class="field"><label>${t('Unit')}</label><input class="input" id="mdu" list="wul" value="${esc(w?.unit || '')}"><datalist id="wul">${['m3', 'm2', 'm', 'ton', 'kg', 'nos', 'PCS', 'bags', 'LS'].map(u => `<option value="${u}">`).join('')}</datalist></div></div>
      <div class="field"><label>${t('Remarks')}</label><input class="input" id="mdr" value="${esc(w?.remarks || '')}"></div>
      <button class="btn block" id="mdgo">${t('Save')}</button>${w ? `<button class="btn ghost block" id="mddel" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}`, (el, close) => {
      el.guard = true;
      $('#mdgo', el).onclick = async () => { const description = $('#mdm', el).value.trim(); if (!description) return toast(t('Enter the material.'), true);
        const q = $('#mdq', el).value.replace(',', '.').trim();
        try { await api.saveWork(S.project.id, { id: w?.id, day: DSR.day, kind: 'delivery', description, location: null, qty: q === '' ? null : +q, unit: $('#mdu', el).value.trim() || null, remarks: $('#mdr', el).value.trim() || null });
          close(); quiet(renderDsr); } catch (err) { toast(err.message, true); } };
      if ($('#mddel', el)) $('#mddel', el).onclick = async () => { try { await api.delWork(w.id); close(); quiet(renderDsr); } catch (err) { toast(err.message, true); } };
    });
    if ($('#dma')) $('#dma').onclick = () => manForm(null);
    $$('[data-md]').forEach(x => x.onclick = () => manForm(M.manual.find(w => String(w.id) === x.dataset.md)));
    $$('[data-w]').forEach(x => x.onclick = () => ed && workForm(M.work.find(w => String(w.id) === x.dataset.w)));
    if ($('#dso')) $('#dso').onclick = () => openFile('reports', issued.file_path, dsrFile({ ...issued, status: 'issued' }));
    if ($('#dss')) $('#dss').onclick = () => openFile('reports', issued.consultant.scan_path, `${issued.report_no} - ${DashFmt(issued.day)} (signed).${issued.consultant.scan_path.split('.').pop()}`);
    if ($('#dsv')) $('#dsv').onclick = async () => { const bt = $('#dsv'); bt.disabled = true; $('#dsst').textContent = t('Making the PDF…');
      try { const blob = await dsrPdf(dsrContent(M, no), null, null), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${no} - Data ${DashFmt(DSR.day)} (preview).pdf`; document.body.appendChild(a); a.click(); a.remove(); $('#dsst').textContent = t('Preview downloaded – not issued.'); }
      catch (err) { toast(err.message, true); $('#dsst').textContent = ''; } bt.disabled = false; };
    if ($('#dsi')) $('#dsi').onclick = async () => {
      // 2.16.2 (Amer 17-Dec): an admin correcting a report issued by someone else can keep that person as signatory
      // 2.16.6: also for a new report – the latest report signed by someone else gives the signatory (Amer issuing back-dated reports for Tareef)
      const pre = preSign('dsr');   // 2.24.0: the signatory's signature is kept with the project – no signing step
      const base = isAdmin() ? (pre && pre.uid && pre.uid !== S.me.id ? { name: pre.name, sig: pre.sig, by: pre.uid, title: 'Project Manager / Site Engineer' } : issued?.contractor?.sig && issued.contractor.by && issued.contractor.by !== S.me.id ? issued.contractor : list.filter(r => r.contractor?.sig && r.contractor.by && r.contractor.by !== S.me.id).sort((a, c) => String(c.issued_at || c.day).localeCompare(String(a.issued_at || a.day)))[0]?.contractor) : null;
      if (base && confirm(t('Keep {n} as the contractor signatory (his signature and name)? Cancel to sign yourself.', { n: base.name || '' }))) {
        const btn = $('#dsi'); btn.disabled = true; $('#dsst').textContent = t('Making the PDF…');
        try { const content = { ...dsrContent(M, no), prepared: base.name || issued?.content?.prepared };
          const contractor = { ...base, at: new Date().toISOString(), reissued_by: S.me.id };
          const blob = await dsrPdf(content, contractor, null), path = await api.putDailyPdf(S.project.id, DSR.day, blob), old = issued?.file_path;
          await api.issueDaily(S.project.id, { day: DSR.day, report_no: no, content: { ...content, sigbox: blob.sigbox || null }, file_path: path, contractor, consultant: null, status: 'issued' });
          if (old) api.rmFiles('reports', [old]).catch(() => {}); toast(t('{n} issued', { n: no })); quiet(renderDsr); }
        catch (err) { toast(err.message, true); btn.disabled = false; $('#dsst').textContent = ''; }
        return;
      }
      const prevSig = (() => { try { return JSON.parse(localStorage.getItem('pmcs-sig:' + S.me.id) || 'null'); } catch { return null; } })();
      let sig = pre && pre.uid === S.me.id ? { name: pre.name, sig: pre.sig, at: new Date().toISOString() } : prevSig && confirm(t('Use your saved signature ({n})? Cancel to sign again.', { n: prevSig.name })) ? { ...prevSig, at: new Date().toISOString() } : null;
      if (!sig) { sig = await signPad(t('Contractor signature'), meName(), t('Signed for Rapid Building General Contracting (Mabani).')); if (!sig) return;
        try { localStorage.setItem('pmcs-sig:' + S.me.id, JSON.stringify({ name: sig.name, sig: sig.sig })); } catch (e) {} }
      const btn = $('#dsi'); btn.disabled = true; $('#dsst').textContent = t('Making the PDF…');
      try {
        const content = dsrContent(M, no);
        const contractor = { ...sig, title: 'Project Manager / Site Engineer', by: S.me.id };
        const blob = await dsrPdf(content, contractor, null);
        const path = await api.putDailyPdf(S.project.id, DSR.day, blob);
        const old = issued?.file_path;
        await api.issueDaily(S.project.id, { day: DSR.day, report_no: no, content: { ...content, sigbox: blob.sigbox || null }, file_path: path, contractor, consultant: null, status: 'issued' });
        if (old) api.rmFiles('reports', [old]).catch(() => {});
        toast(t('{n} issued', { n: no })); quiet(renderDsr);
      } catch (err) { toast(err.message, true); btn.disabled = false; $('#dsst').textContent = ''; }
    };
    if ($('#dsc')) $('#dsc').onclick = async () => {
      const cons = (S.project.info?.contacts || []).find(c => /consult/i.test(c.company || ''));
      const sig = await signPad(t('Consultant signature'), issued.consultant?.name || consName() || cons?.name || '', t('{c} – reviewed and agreed.', { c: S.project.info?.consultant || S.project.consultant || '' })); if (!sig) return;
      toast(t('Making the PDF…'));
      try { const consultant = { ...sig, title: 'Consultant' };
        const blob = await dsrPdf(issued.content, issued.contractor, consultant);
        const path = await api.putDailyPdf(S.project.id, issued.day, blob, 'signed');
        await api.updateDaily(issued.id, { consultant, file_path: path, status: 'signed' }); api.rmFiles('reports', [issued.file_path]).catch(() => {});
        toast(t('Signed by both parties')); quiet(renderDsr); } catch (err) { toast(err.message, true); }
    };
    if ($('#dsu')) $('#dsu').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      const nm = prompt(t('Consultant’s name on the signed copy:'), consName()); if (nm === null) return;
      try { const path = await api.putDailyPdf(S.project.id, issued.day, f, 'paper');
        await api.updateDaily(issued.id, { consultant: { name: nm, at: new Date().toISOString(), scan_path: path, title: 'Consultant' }, status: 'signed' }); toast(t('Signed copy saved')); quiet(renderDsr); }
      catch (err) { toast(err.message, true); } };
  }
  function dsrContent(M, no) {
    const p = S.project, info = p.info || {};
    return { no, day: M.day, report_date: M.reportDate || null, project: { code: p.code, name: p.name, location: p.location || info.location || '', contract_no: p.contract_no || info.contract_no || '', employer: p.employer || info.employer || '', consultant: p.consultant || info.consultant || '', contractor: info.contractor || 'Rapid Building General Contracting (Mabani) L.L.C.' },
      weather: M.weather, isFri: M.isFri, manpower: M.manpower, mTot: M.mTot, sTot: M.sTot, equipment: M.equipment,
      work: M.work.map(w => ({ description: w.description, location: w.location, qty: w.qty, unit: w.unit, remarks: w.remarks })), deliveries: M.deliveries,
      hse: { manhours: M.manhours, entries: M.hse.map(e => ({ kind: hseLabel(e.kind), text: hseText(e), loc: e.data?.location || '' })) },
      photos: DSR.pick.map(id => M.photos.find(x => x.id === id)).filter(Boolean).map(x => ({ path: x.file_path, url: x.url, caption: x.caption || '', area: areaLabel(x.area) || '' })),
      issues: M.issues.slice(0, 8), remarks: DSR.rem.trim(), plan: DSR.plan.trim(), prepared: meName(),
      weather_flags: wxFlagsEn(M.weather), weather_impact: DSR.wi?.impact ? { impact: DSR.wi.impact, hours: DSR.wi.impact === 'none' ? '' : DSR.wi.hours, acts: DSR.wi.impact === 'none' ? '' : DSR.wi.acts.trim() } : null };
  }
  // A4 PDF: blocks are laid out on 794 × 1123 px pages (never split), then each page is drawn by html2canvas
  async function dsrPdf(c, contractor, consultant) {
    await loadScriptOnce(LIBS.h2c[0], () => window.html2canvas, LIBS.h2c[1]); await loadScriptOnce(LIBS.pdf[0], () => window.jspdf, LIBS.pdf[1]);
    const logo = await window.DashPage.rasterize('img/logo-dark.svg', 400).catch(() => '');
    const photos = [];
    for (const p of c.photos || []) { try { const b = p.path ? await api.photoBlob(p.path) : await (await fetch(p.url)).blob(); const s = await shrink(b, 900, 0.8);
      photos.push({ ...p, src: await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(s); }) }); } catch (e) { photos.push({ ...p, src: '' }); } }
    const e = s => esc(s ?? ''), d = c.day, dow = new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long' });
    const nf = v => v == null || v === '' ? '–' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
    const tbl = (head, rows, w) => `<table><tr>${head.map((h, i) => `<th style="${w?.[i] ? 'width:' + w[i] : ''}">${h}</th>`).join('')}</tr>${rows.join('')}</table>`;
    const sec = (title, body) => `<div class="b"><h3>${title}</h3>${body}</div>`;
    const wx = c.weather;
    const blocks = [
      `<div class="b"><table class="kv"><tr><th>Project</th><td>${e(c.project.code)} – ${e(c.project.name)}</td><th>Report No.</th><td><b>${e(c.no)}</b></td></tr>
        <tr><th>Employer</th><td>${e(c.project.employer)}</td><th>Report date</th><td>${c.report_date ? e(DashFmt(c.report_date)) : '–'}</td></tr>
        <tr><th>Consultant</th><td>${e(c.project.consultant)}</td><th>Data date (cut-off)</th><td><b>${e(DashFmt(d))}</b> (${dow})</td></tr>
        <tr><th>Contractor</th><td>${e(c.project.contractor)}</td><th>Contract No.</th><td>${e(c.project.contract_no)}</td></tr></table></div>`,
      sec('1. Weather', wx ? `<table class="kv" style="width:100%"><colgroup><col style="width:16%"><col style="width:34%"><col style="width:16%"><col style="width:34%"></colgroup><tr><th>Temperature</th><td>${wx.tmax}°C max / ${wx.tmin}°C min</td><th>Wind</th><td>${wx.wind} km/h</td></tr><tr><th>Conditions</th><td>${e(wx.desc || '')}</td><th>Rain</th><td>${wx.rain ? wx.rain + ' mm' : 'Nil'}</td></tr>${wx.gust != null ? `<tr><th>Wind gusts</th><td>${wx.gust} km/h</td><th>Limits</th><td>Wind ${WXL().wind} km/h · rain ${WXL().rain} mm</td></tr>` : ''}${(c.weather_flags || []).length ? `<tr><th>Adverse weather</th><td colspan="3" style="color:#b00020"><b>${e(c.weather_flags.join(' · '))}</b></td></tr>` : ''}${c.weather_impact ? `<tr><th>Impact on site</th><td colspan="3">${e(impTxt(c.weather_impact, fillT))}</td></tr>` : ''}</table><div class="note">Source: Open-Meteo, ${e(wx.place)}</div>` : '<p>Not available.</p>'),
      sec('2. Manpower', c.manpower.length ? tbl(['Trade', 'Mabani', 'Subcontractor', 'Total'], [...c.manpower.map(r => `<tr><td>${e(r.trade)}</td><td class="n">${r.m}</td><td class="n">${r.s}</td><td class="n">${r.m + r.s}</td></tr>`),
        `<tr class="t"><td>Total</td><td class="n">${c.mTot}</td><td class="n">${c.sTot}</td><td class="n">${c.mTot + c.sTot}</td></tr>`], ['52%', '16%', '16%', '16%']) + `<div class="note">Man-hours today: ${nf(c.hse.manhours)} (${window.PC_RULES.hours} h/day)</div>` : '<p>No manpower on site.</p>'),
      sec('3. Plant & equipment', c.equipment.length ? tbl(['Equipment', 'Qty', 'Equipment', 'Qty'], Array.from({ length: Math.ceil(c.equipment.length / 2) }, (_, i) => { const a = c.equipment[i * 2], b = c.equipment[i * 2 + 1]; return `<tr><td>${e(a.name)}</td><td class="n">${a.qty}</td><td>${b ? e(b.name) : ''}</td><td class="n">${b ? b.qty : ''}</td></tr>`; }), ['38%', '12%', '38%', '12%']) : '<p>No equipment recorded.</p>'),
      sec('4. Work done today – quantities', c.work.length ? tbl(['#', 'Description', 'Location', 'Qty', 'Unit', 'Remarks'], c.work.map((w, i) => `<tr><td class="n">${i + 1}</td><td>${e(w.description)}</td><td>${e(w.location)}</td><td class="n">${nf(w.qty)}</td><td>${e(w.unit)}</td><td>${e(w.remarks)}</td></tr>`), ['5%', '38%', '18%', '10%', '8%', '21%']) : '<p>No quantities recorded.</p>'),
      sec('5. Materials delivered to site', c.deliveries.length ? tbl(['DN No.', 'Material', 'Qty'], c.deliveries.map(x => `<tr><td>${e(x.dn)}</td><td>${e(x.material)}</td><td class="n">${nf(x.qty)} ${e(x.unit)}</td></tr>`), ['22%', '58%', '20%']) : '<p>No deliveries today.</p>'),   // 2.16.4 (Amer): no supplier, no LPO ref., no costs
      sec('6. Health, safety & environment', c.hse.entries.length ? tbl(['Type', 'Details', 'Location'], c.hse.entries.map(x => `<tr><td>${e(x.kind)}</td><td>${e(x.text)}</td><td>${e(x.loc)}</td></tr>`), ['24%', '56%', '20%']) : '<p>No accidents, incidents or near misses today (NIL).</p>'),
      sec('7. Issues, instructions & remarks', `${c.issues.length ? `<p><b>Open key issues:</b></p><ul>${c.issues.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}${c.remarks ? `<p>${e(c.remarks).replace(/\n/g, '<br>')}</p>` : ''}${!c.issues.length && !c.remarks ? '<p>None.</p>' : ''}${c.plan ? `<p><b>Plan for tomorrow:</b> ${e(c.plan).replace(/\n/g, '<br>')}</p>` : ''}`),
      ...(photos.length ? [`<div class="b"><h3>8. Site photos</h3></div>`, ...Array.from({ length: Math.ceil(photos.length / 2) }, (_, i) => `<div class="b ph">${photos.slice(i * 2, i * 2 + 2).map(p => `<figure>${p.src ? `<img src="${p.src}" alt="">` : '<div class="noimg"></div>'}<figcaption>${e(p.caption)}${p.area ? ' – ' + e(p.area) : ''}</figcaption></figure>`).join('')}</div>`)] : []),
      `<div class="b sg"><h3>Signatures</h3><table class="sig"><tr><th>For the Contractor</th><th>For the Consultant</th></tr><tr>
        <td>${contractor?.sig ? `<img src="${contractor.sig}" alt="Signature">` : '<div class="sl"></div>'}<div>Name: <b>${e(contractor?.name || '')}</b></div><div>Date: ${contractor?.at ? e(DashFmt(String(contractor.at).slice(0, 10))) : ''}</div></td>
        <td>${consultant?.sig ? `<img src="${consultant.sig}" alt="Signature">` : '<div class="sl"></div>'}<div>Name: <b>${e(consultant?.name || '')}</b></div><div>Date: ${consultant?.at ? e(DashFmt(String(consultant.at).slice(0, 10))) : ''}</div></td></tr></table></div>`];
    return pagedPdf(blocks, css0 => css0, { title: 'DAILY SITE REPORT', sub: '', foot: `${e(c.no)} · Data ${e(DashFmt(d))} · Issued from MABANI PMCS · Prepared by ${e(c.prepared)}`, logo });
  }
  // A4 pages: blocks never split (a block bigger than a page gets its own page); { page: true } starts a new page
  const PDF_CSS = `.dsr{width:794px;height:1123px;background:#fff;color:#1d2327;font:11px/1.35 Cairo,Arial,sans-serif;padding:34px 40px 30px;box-sizing:border-box;position:relative;overflow:hidden}
      .dsr .hd{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #90B6BD;padding-bottom:8px;margin-bottom:10px}.dsr .hd img{height:38px}.dsr .hd h1{font-size:17px;margin:0;color:#3C4D57;text-align:right}.dsr .hd small{display:block;font-size:10px;color:#868A8B;font-weight:400}
      .dsr .bd{height:960px;overflow:hidden}.dsr .ft{position:absolute;left:40px;right:40px;bottom:22px;display:flex;justify-content:space-between;font-size:9px;color:#868A8B;border-top:1px solid #E1EDEF;padding-top:4px}
      .dsr h3{font-size:12px;color:#fff;background:#3C4D57;margin:10px 0 4px;padding:3px 8px}.dsr table{width:100%;border-collapse:collapse}.dsr th,.dsr td{border:1px solid #c9d3d6;padding:3px 6px;text-align:left;vertical-align:top}
      .dsr th{background:#E1EDEF;font-weight:700}.dsr td.n{text-align:right}.dsr tr.t td{font-weight:700;background:#FAF8F0}.dsr table.kv{table-layout:fixed;width:100%!important}.dsr .b{width:100%}.dsr table.kv th{width:16%}.dsr table.kv td{width:34%}.dsr .note{font-size:9.5px;color:#868A8B;margin-top:3px}.dsr p{margin:4px 0}.dsr ul{margin:4px 0 4px 18px;padding:0}
      .dsr .ph{display:flex;gap:10px;margin-bottom:6px}.dsr figure{margin:0;flex:0 0 calc(50% - 5px);box-sizing:border-box;border:1px solid #c9d3d6;padding:4px}.dsr figure img,.dsr .noimg{width:100%;height:250px;object-fit:cover;display:block;background:#eee}.dsr figcaption{font-size:9.5px;margin-top:3px}
      .dsr table.sig td{height:110px;width:50%}.dsr table.sig img{height:60px;display:block;margin-bottom:4px}.dsr .sl{height:60px}`;
  async function pagedPdf(blocks, _css, o) {
    await loadScriptOnce(LIBS.h2c[0], () => window.html2canvas, LIBS.h2c[1]); await loadScriptOnce(LIBS.pdf[0], () => window.jspdf, LIBS.pdf[1]);
    const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px';
    host.innerHTML = `<style>${PDF_CSS}${o.css || ''}</style>`;
    document.body.appendChild(host);
    const pages = []; let body;
    const newPage = () => { const pg = document.createElement('div'); pg.className = 'dsr';
      pg.innerHTML = `<div class="hd">${o.logo ? `<img src="${o.logo}" alt="MABANI">` : '<b>MABANI</b>'}<h1>${o.title}${o.sub ? `<small>${o.sub}</small>` : ''}</h1></div><div class="bd"></div><div class="ft"><span>${o.foot}</span><span class="pn"></span></div>`;
      host.appendChild(pg); pages.push(pg); body = pg.querySelector('.bd'); };
    newPage();
    for (const blk of blocks) { if (blk && blk.page) { if (body.children.length) newPage(); continue; }
      const tmp = document.createElement('div'); tmp.innerHTML = blk; const b = tmp.firstElementChild; body.appendChild(b);
      if (body.scrollHeight > body.clientHeight + 1 && body.children.length > 1) { body.removeChild(b); newPage(); body.appendChild(b); } }
    pages.forEach((pg, i) => { pg.querySelector('.pn').textContent = `Page ${i + 1} of ${pages.length}`; });
    try { await Promise.all([...host.querySelectorAll('img')].map(im => im.decode().catch(() => {})));
      const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      for (const [i, pg] of pages.entries()) { const cv = await window.html2canvas(pg, { scale: 2, backgroundColor: '#ffffff', logging: false, width: 794, height: 1123, windowWidth: 794 });
        if (i) doc.addPage(); doc.addImage(cv.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, 210, 297); }
      const out = doc.output('blob'), bx = host.querySelector('.sig td:last-child'), pi = bx ? pages.findIndex(p => p.contains(bx)) : -1;      // 2.53.0: place of the consultant's signature (mm)
      if (pi >= 0) { const a = pages[pi].getBoundingClientRect(), r = bx.getBoundingClientRect(), k = 210 / a.width; out.sigbox = { page: pi, x: +((r.left - a.left) * k).toFixed(1), y: +((r.top - a.top) * k).toFixed(1), w: +(r.width * k).toFixed(1), h: +(r.height * k).toFixed(1) }; }
      return out;
    } finally { host.remove(); }
  }
  // weekly HSE report as PDF – same content as the workbook (model read back from it)
  async function hsePdf(r) {
    const m = r.model, e = s => esc(s ?? ''), n = v => v === '' || v == null ? '' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
    const logo = await window.DashPage.rasterize('img/logo-dark.svg', 400).catch(() => '');
    const tbl = (head, rows, w, cls = '') => `<table class="${cls}"><tr>${head.map((h, i) => `<th style="${w?.[i] ? 'width:' + w[i] : ''}">${e(h)}</th>`).join('')}</tr>${rows.join('')}</table>`;
    const sec = (title, body) => `<div class="b"><h3>${e(title)}</h3>${body}</div>`;
    const td = (v, num) => `<td${num ? ' class="n"' : ''}>${num ? n(v) : e(v)}</td>`;
    const photos = []; for (const p of r.photos || []) { const bl = new Blob([p.bytes], { type: 'image/jpeg' }); photos.push({ ...p, src: await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); }) }); }
    // manpower split so a long table can run over two pages
    // 2.16.0: adverse weather of the week (site weather + impact recorded in the daily reports)
    let wxw = null; try { const from = HseReport.addDays(m.cutoff, -6), W = await wxFetch(from, m.cutoff), reps = await api.dailyReports(S.project.id).catch(() => []);
      wxw = Object.keys(W).sort().map(day => ({ day, flags: wxFlagsEn(W[day]), imp: impTxt(reps.find(x => x.day === day)?.content?.weather_impact, fillT) })).filter(x => x.flags.length); } catch (e) {}
    const mpRows = m.manpower.map(x => `<tr>${td(x.cat)}${td(x.staff, 1)}${td(x.labour, 1)}${td(x.total, 1)}${td(x.hours, 1)}${td(x.days, 1)}${td(x.mh, 1)}${td(x.remarks)}</tr>`);
    const mpHead = ['Company / Category', 'Staff', 'Labour', 'Total', 'Hours/Day', 'Days Worked', 'Labour Man-Hours (Week)', 'Remarks'], mpW = ['27%', '7%', '7%', '7%', '8%', '8%', '12%', '24%'];
    const blocks = [
      sec('1. Project information', `<table class="kv">${m.info.map(([a, b]) => `<tr><th>${e(a[0])}</th><td>${e(a[1])}</td><th>${e(b[0])}</th><td>${e(b[1])}</td></tr>`).join('')}</table>`),
      sec('2. Manpower & man-hours', tbl(mpHead, [...mpRows, `<tr class="t"><td>TOTAL</td>${td(m.mpTotal.staff, 1)}${td(m.mpTotal.labour, 1)}${td(m.mpTotal.total, 1)}<td></td><td></td>${td(m.mpTotal.mh, 1)}<td></td></tr>`], mpW, 'sm')),
      sec('3. HSE statistics', tbl(['Indicator', 'This Week', 'Previous Cumulative', 'Project To Date', 'Notes'], m.stats.map(x => `<tr>${td(x.label)}${td(x.week, 1)}${td(x.prev, 1)}${td(x.todate, 1)}${td(x.notes)}</tr>`), ['40%', '13%', '15%', '13%', '19%'], 'sm')),
      sec('4. Performance rates (per 200,000 man-hours)', tbl(['Rate', 'This Week', 'Project To Date', 'Formula'], m.rates.map(x => `<tr>${td(x.label)}<td class="n">${x.week.toFixed(2)}</td><td class="n">${x.todate.toFixed(2)}</td>${td(x.formula)}</tr>`), ['36%', '14%', '14%', '36%'], 'sm')),
      ...(wxw ? [sec('Adverse weather this week', wxw.length ? tbl(['Date', 'Weather', 'Impact on site'], wxw.map(x => `<tr>${td(HseReport.dmy(x.day))}${td(x.flags.join(' · '))}${td(x.imp || 'Not recorded in the daily report')}</tr>`), ['16%', '50%', '34%']) : `<p>No adverse weather (wind up to ${WXL().wind} km/h, rain below ${WXL().rain} mm, no thunderstorm).</p>`)] : []),
      sec('5. Plant & equipment on site', tbl(['Equipment', 'Qty', '3rd-Party Cert. Valid', 'Operator Licensed', 'Daily Checklist Done', 'Remarks'], m.equipment.map(x => `<tr>${td(x.name)}${td(x.qty, 1)}${td(x.cert)}${td(x.lic)}${td(x.check)}${td(x.remarks)}</tr>`), ['26%', '7%', '12%', '12%', '12%', '31%'], 'sm')),
      sec('6. Safety signs & safety equipment on site', tbl(['Item', 'Available', 'Condition', 'Remarks'], m.signs.map(x => `<tr>${td(x.item)}${td(x.avail)}${td(x.cond)}${td(x.remarks)}</tr>`), ['40%', '11%', '13%', '36%'], 'sm')),
      sec('7. Main site activities & key risks this week', tbl(['Activity', 'Location', 'Key Hazards', 'Control Measures'], m.risks.map(x => `<tr>${td(x.act)}${td(x.loc)}${td(x.haz)}${td(x.ctrl)}</tr>`), ['22%', '14%', '30%', '34%'], 'sm')),
      sec('8. HSE plan for next week', `<ol class="pl">${m.plan.map(x => `<li>${e(x.replace(/^\s*\d+[.)]\s*/, ''))}</li>`).join('')}</ol>`),
      sec('9. Approvals', tbl(['Role', 'Name', 'Signature', 'Date'], m.approvals.map(x => { const ps = /prepared/i.test(x.role || '') ? preSign('hse_prepared', x.name) : /approved|reviewed/i.test(x.role || '') ? preSign('hse_approved', x.name) : null;
        return `<tr class="sg">${td(x.role)}${td(x.name)}<td>${ps ? `<img src="${ps.sig}" alt="Signature" style="height:30px;max-width:100%;display:block;margin:0 auto">` : ''}</td>${td(x.date)}</tr>`; }), ['30%', '28%', '24%', '18%'])),
      { page: true }, sec('Incident / accident log', tbl(m.heads.incidents, m.incidents.map(rw => `<tr>${rw.map(v => td(v)).join('')}</tr>`), null, 'xs')),
      sec('Safety observations – unsafe acts & conditions', m.observations.length ? tbl(m.heads.observations, m.observations.map(rw => `<tr>${rw.map(v => td(v)).join('')}</tr>`), null, 'xs') : '<p>No observations recorded.</p>'),
      sec('Inspections, toolbox talks & training', m.activities.length ? tbl(m.heads.activities, m.activities.map(rw => `<tr>${rw.map(v => td(v)).join('')}</tr>`), null, 'xs') : '<p>None recorded.</p>'),
      ...(photos.length ? [{ page: true }, `<div class="b"><h3>${e(m.photoTitle || 'Site photos')}</h3></div>`, ...Array.from({ length: Math.ceil(photos.length / 2) }, (_, i) => `<div class="b ph">${photos.slice(i * 2, i * 2 + 2).map((p, k) => `<figure><div class="pt">PHOTO ${i * 2 + k + 1}</div><img src="${p.src}" alt=""><figcaption><b>Description:</b> ${e(p.description)}<br><b>Location:</b> ${e(p.location)}<br><b>Date:</b> ${e(HseReport.dmy(p.date))}</figcaption></figure>`).join('')}</div>`)] : [])];
    return pagedPdf(blocks, null, { logo, title: 'WEEKLY HSE REPORT', sub: `${e(S.project.code)} – ${e(S.project.name)} · ${e(r.report_no)} · Week ${r.week} · Cut-off ${e(HseReport.dmy(m.cutoff))}${m.reportDate ? ' · Report date ' + e(HseReport.dmy(m.reportDate)) : ''}`, foot: 'Issued from MABANI PMCS · Same content as the Excel workbook kept with the report',
      css: '.dsr table.sm{font-size:10px}.dsr table.xs{font-size:8.5px}.dsr table.xs th,.dsr table.xs td{padding:2px 3px}.dsr tr.sg td{height:34px}.dsr ol.pl{margin:4px 0 4px 20px;padding:0}.dsr ol.pl li{margin:2px 0}.dsr .pt{font-weight:700;font-size:10px;margin-bottom:3px}.dsr figure img{height:230px}' });
  }
  const DashFmt = iso => { const [y, m, dd] = String(iso).slice(0, 10).split('-'); return `${dd}-${MON[+m - 1]}-${y}`; };

  // ------------------------------------------------------------ WEEKLY HSE REPORT (Tareef): finalised and issued in the app (2.12.0)
  // last issued report → next report: manpower from Daily, logs from the HSE log, sections 5–8 reviewed here, safety photos. No Excel step.
  async function renderSafety() {
    if (!can('daily') && !isAdmin()) return renderHome();
    shell('Weekly HSE report', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const H = S.hse = (S.hse && S.hse.pid === S.project.id) ? S.hse : { pid: S.project.id, pick: [], txt: {} };
    if (!H.prev && !H.triedIssued) { H.triedIssued = true;
      try { const last = (await api.hseReports(S.project.id))[0];
        if (last) { const blob = await api.fileBlob('reports', last.file_path); H.buf = await blob.arrayBuffer(); H.prev = await HseReport.read(H.buf); H.fileName = last.report_no; H.fromIssued = true; H.cutoff = HseReport.addDays(H.prev.cutoff, 7); H.autoPicked = false; } }
      catch (err) { toast(err.message, true); } }
    const all = (await api.photosAll(S.project.id)).filter(p => purposeOf(p) === 'safety');
    const areaName = c => areaLabel(c);
    H.pick = H.pick.filter(id => all.some(p => p.id === id));
    if (H.cutoff && !H.autoPicked) { const from = HseReport.addDays(H.cutoff, -6); H.pick = all.filter(p => p.taken_on >= from).slice(0, 6).map(p => p.id); H.autoPicked = true; }
    const prev = H.prev;
    let MP = null;
    if (prev && H.cutoff) {
      S.res = S.res || await api.resources(S.project.id);
      const from = HseReport.addDays(H.cutoff, -6), rows = await api.dailyRange(S.project.id, from, H.cutoff);
      const C6 = await siteCal(); const days = []; for (let i = 0; i < 7; i++) { const d = HseReport.addDays(from, i); if (calWd(C6, d)) days.push(d); }
      const saved = new Set(rows.map(r => r.day)), missing = days.filter(d => !saved.has(d));
      const wd = d => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' });
      const per = k => { const by = {}; rows.forEach(r => by[r.day] = (by[r.day] || 0) + (r[k] || 0)); const ds = Object.keys(by).filter(d => by[d] > 0).sort(); const md = ds.reduce((a, d) => a + by[d], 0);
        return { days: ds.length, manDays: md, labour: ds.length ? Math.round(md / ds.length) : 0, lo: Math.min(...ds.map(d => by[d])), hi: Math.max(...ds.map(d => by[d])), daily: ds.map(d => `${wd(d)} ${by[d]}`).join(', ') }; };
      const m = per('mabani'), sb = per('subcontractor');
      const trades = {}; rows.forEach(r => { if (r.subcontractor) trades[r.resource_code] = (trades[r.resource_code] || 0) + r.subcontractor; });
      const tn = c => (S.res.find(x => x.code === c) || {}).name || c;
      const tl = Object.entries(trades).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${tn(c)} (${Math.round(n / Math.max(1, sb.days))})`).join(', ');
      const siteDays = new Set(rows.filter(r => (r.mabani || 0) + (r.subcontractor || 0) > 0).map(r => r.day)).size;
      // subcontractor rows per trade, as in the site's own report (e.g. "Steel Fixing Subcontractor 7 · 7–8 on site")
      const tradeRow = (label, codes) => { const by = {}; rows.forEach(r => { if (codes.includes(r.resource_code)) by[r.day] = (by[r.day] || 0) + (r.subcontractor || 0); });
        const v = Object.values(by).filter(x => x > 0), md = v.reduce((a, b) => a + b, 0), lo = Math.min(...v), hi = Math.max(...v);
        return { label, labour: v.length ? Math.round(md / v.length) : 0, days: v.length, manDays: md, remarks: v.length ? (lo === hi ? `${lo} on site` : `${lo}–${hi} on site`) : null }; };
      const tradeOrder = Object.entries(trades).sort((a, b) => b[1] - a[1]).map(([c]) => c);
      const subs = tradeOrder.length <= 2 ? tradeOrder.map(c => tradeRow(`${tn(c)} – Subcontractor`, [c]))
        : [tradeRow(`${tn(tradeOrder[0])} – Subcontractor`, [tradeOrder[0]]), tradeRow(`Other subcontractors – ${tradeOrder.slice(1).map(tn).join(', ')}`, tradeOrder.slice(1))];
      MP = { missing, m, sb, siteDays, rows: rows.length,
        fill: { siteDays, subs, mabani: { label: 'Main Contractor – Labour (own crew)', labour: m.labour, days: m.days, manDays: m.manDays, remarks: m.days ? (m.lo === m.hi ? `${m.lo} on site` : `${m.lo}–${m.hi} on site`) : 'No own labour this week' },
                sub: { label: 'Subcontractors' + (tl ? ' – ' + tl : ''), labour: sb.labour, days: sb.days, manDays: sb.manDays, remarks: sb.days ? `${sb.manDays} man-days` : 'No subcontractor labour this week' } } };
      // 2.12.1: the HSE manpower table = the staff row + every trade of the app's Daily list (new trades appear automatically)
      const tradeCodes = [...S.res.filter(r => r.kind === 'labour').map(r => r.code), ...new Set(rows.map(r => r.resource_code).filter(c => !S.res.some(x => x.code === c)))];
      MP.trades = tradeCodes.map(c => { const by = {}, bm = {}, bs = {}; rows.forEach(r => { if (r.resource_code !== c) return; const t = (r.mabani || 0) + (r.subcontractor || 0); if (!t) return; by[r.day] = (by[r.day] || 0) + t; bm[r.day] = (bm[r.day] || 0) + (r.mabani || 0); bs[r.day] = (bs[r.day] || 0) + (r.subcontractor || 0); });
        const d = Object.keys(by).length, md = Object.values(by).reduce((a, b) => a + b, 0), mm = Object.values(bm).reduce((a, b) => a + b, 0), ms = Object.values(bs).reduce((a, b) => a + b, 0);
        return { code: c, label: tn(c), labour: d ? Math.round(md / d) : 0, days: d, manDays: md, hours: 8, remarks: d ? `Mabani ${Math.round(mm / d)} · Sub ${Math.round(ms / d)} (avg/day)` : '' }; });
      MP.fill.rows = [{ label: prev.staff?.label || 'Main Contractor – Supervision / Staff', staff: prev.staff?.staff ?? 0, hours: prev.staff?.hours || 8, days: siteDays, manDays: 0, remarks: '' }, ...MP.trades];
    }
    // sections 5–8 and names: last week's, reviewed here; plant & equipment also takes this week's Daily › Equipment
    let EN = null;
    if (prev && H.cutoff) {
      if (H.secFor !== prev.report_no + H.cutoff) {
        const P = JSON.parse(JSON.stringify(prev.sections || {})), from = HseReport.addDays(H.cutoff, -6);
        const eqd = await api.dailyEquipRange(S.project.id, from, H.cutoff).catch(() => []), by = {}, days = {};
        eqd.forEach(r => { if (+r.qty > 0) { by[r.resource_code] = (by[r.resource_code] || 0) + +r.qty; (days[r.resource_code] = days[r.resource_code] || new Set()).add(r.day); } });
        const nm = c => (S.res.find(x => x.code === c) || {}).name || String(c).replace(/^X:/, '');
        // 2.12.1: equipment rows = the app's equipment list + every "not in the list" item added in Daily up to the cut-off
        const allEq = await api.dailyEquipRange(S.project.id, '2000-01-01', H.cutoff).catch(() => []);
        const codes = [...S.res.filter(r => r.kind === 'equipment').map(r => r.code), ...new Set(allEq.map(r => r.resource_code).filter(c => c.startsWith('X:')))];
        const old = P.equipment || [];
        P.equipment = codes.map(c => { const n = nm(c), o = old.find(x => x.name.trim().toLowerCase() === n.toLowerCase()) || {};
          return { name: n, qty: by[c] ? Math.round(by[c] / days[c].size) : 0, cert: o.cert || '', lic: o.lic || '', check: o.check || '', remarks: o.remarks || '' }; });
        P.plan = (P.plan || []).map(text => ({ text }));
        const cons = (S.project.info?.contacts || []).find(c => /consult/i.test(c.company || ''))?.name;
        H.sec = P; H.names = { ...(prev.names || {}), ...(cons ? { consultant: cons } : {}) }; H.secFor = prev.report_no + H.cutoff;
        // 2.24.1 (Amer 20-Dec): a person whose signature is kept with the project is written as in the app (e.g. "Eng. Tareef Alhadad", not the workbook's older spelling)
        for (const [k, use] of [['prepared', 'hse_prepared'], ['approved', 'hse_approved']]) { const ps = H.names[k] ? preSign(use, H.names[k]) : null; if (ps && ps.match && ps.name) H.names[k] = ps.name; }
      }
      EN = await hseWeekEntries(H.cutoff);
    }
    const gap = prev && H.cutoff ? Math.round((new Date(H.cutoff) - new Date(prev.cutoff)) / 864e5) : null;
    const nextNo = prev ? HseReport.nextNo(prev.report_no) : '';
    const YN = ['', 'Yes', 'No', 'N/A'], CO = ['', 'Good', 'Needs Repair', 'Replace'];
    const sel = (k, i, f, v, opts) => `<select class="input sm" data-sk="${k}" data-i="${i}" data-f="${f}">${opts.map(o => `<option ${o === (v || '') ? 'selected' : ''} value="${esc(o)}">${esc(o || '–')}</option>`).join('')}</select>`;
    const txt = (k, i, f, v, ph, area) => area ? `<textarea class="input sm" rows="2" data-sk="${k}" data-i="${i}" data-f="${f}" placeholder="${esc(t(ph))}">${esc(v || '')}</textarea>` : `<input class="input sm" data-sk="${k}" data-i="${i}" data-f="${f}" placeholder="${esc(t(ph))}" value="${esc(v ?? '')}">`;
    const rows = (k, render, cap) => `${(H.sec?.[k] || []).map((x, i) => `<div class="hse-ed"><div class="hse-ef">${render(x, i)}</div><button class="dv-x" data-rm="${k}|${i}" aria-label="${t('Remove')}">×</button></div>`).join('')}
      ${(H.sec?.[k] || []).length < cap ? `<button class="linkbtn" data-add="${k}">+ ${t('Add row')}</button>` : `<div class="small muted">${t('The report has room for {n} rows.', { n: cap })}</div>`}`;
    const openOld = EN ? EN.observations.filter(o => !o.closed_on && o.day < HseReport.addDays(H.cutoff, -6)) : [];
    shell('Weekly HSE report', `
      <p class="small muted" style="margin-top:0">${t('The report is completed and issued here – no Excel step. Manpower comes from Daily, incidents, observations, toolbox talks and inspections from the HSE log, the rest is last week’s text for you to check.')}</p>
      <div class="card"><div class="ov-h">1 · ${t('Last week’s report')}</div>
        ${H.fromIssued ? `<p class="small muted" style="margin:0 0 6px">${t('Based on the last issued report – no file needed.')}</p>` : `<label class="drop" for="hf">${I.upload}<div><b>${prev ? esc(H.fileName) : t('Choose last week’s HSE report (.xlsx)')}</b></div><div class="small muted">${t('Or issue it first in Create reports')}</div></label>
        <input type="file" id="hf" accept=".xlsx" class="hidden">`}
        ${prev ? `<div class="kvrow"><span>${t('Last report')}</span><b dir="ltr">${esc(prev.report_no)} · ${t('week')} ${esc(prev.week)} · ${fmt(prev.cutoff)}</b></div>
          <div class="kvrow"><span>${t('New report')}</span><b dir="ltr">${esc(nextNo)} · ${t('week')} ${(+prev.week || 0) + 1}</b></div>
          <div class="field" style="margin-top:8px"><label>${t('Cut-off date (Sunday)')}</label><input class="input" type="date" id="hc" value="${H.cutoff}"></div>
          ${gap !== null && gap !== 7 ? `<div class="warnline">${t('Cut-off is {n} days after last week’s report (normally 7).', { n: gap })}</div>` : ''}` : ''}
      </div>
      ${prev ? `<div class="card"><div class="ov-h">2 · ${t('Manpower (from Daily)')}</div>
        ${MP.missing.length ? `<div class="warnline">${t('Not entered in Daily yet (needed before issuing):')}<br><b dir="ltr">${MP.missing.map(d => fmt(d)).join(' · ')}</b></div>` : ''}
        ${`<div class="kvrow"><span>${t('Mabani / Subcontractor')}</span><b dir="ltr">${t('avg {a}/day', { a: MP.m.labour })} / ${t('avg {a}/day', { a: MP.sb.labour })} · ${MP.siteDays} ${t('days')}</b></div>
           ${MP.trades.filter(x => x.days).map(x => `<div class="kvrow"><span>${esc(x.label)}</span><b dir="ltr">${t('avg {a}/day', { a: x.labour })} · ${x.days} ${t('days')} · ${x.manDays} ${t('man-days')}</b></div>`).join('')}
           <p class="small muted" style="margin-bottom:0">${t('The report lists all {n} trades of Daily (zero where nobody worked) plus the staff row from last week. To change a figure, correct the day in Daily.', { n: MP.trades.length })}</p>`}
      </div>
      <div class="card"><div class="ov-h">3 · ${t('HSE log this week')}</div>
        <div class="kv">${kvi('Incidents', String(EN.incidents.length))}${kvi('Observations', String(EN.observations.filter(o => o.day >= HseReport.addDays(H.cutoff, -6)).length))}${kvi('Toolbox talks', String(EN.activities.filter(a => a.type === 'Toolbox Talk').length))}${kvi('Inspections', String(EN.activities.filter(a => a.type === 'Inspection').length))}${kvi('Inducted', String(EN.activities.filter(a => a.type === 'Induction').reduce((s, a) => s + (+a.attendees || 0), 0)))}</div>
        ${!EN.incidents.length ? `<p class="small muted" style="margin:6px 0 0">${t('No incident recorded – the Incident Log will say NIL for the week.')}</p>` : ''}
        ${openOld.length ? `<div class="warnline">${t('{n} observation(s) from earlier weeks are still open and will be listed again. Close them in the HSE log when done.', { n: openOld.length })}</div>` : ''}
        ${!EN.activities.some(a => a.type === 'Toolbox Talk') ? `<div class="warnline">${t('No toolbox talk recorded this week.')}</div>` : ''}
        <button class="btn ghost block" style="margin-top:10px" onclick="location.hash='#/hselog'">${t('Open the HSE log')}</button></div>
      <details class="card hsed" ${H.open?.equipment ? 'open' : ''} data-op="equipment"><summary class="ov-h">4 · ${t('Plant & equipment on site')} <span class="muted small">${t('{n} rows', { n: (H.sec?.equipment || []).length })}</span></summary>
        <p class="small muted" style="margin-top:0">${t('Same list as Daily › Equipment (new items added there appear here). Qty = average per day used this week, from Daily.')}</p>
        ${(H.sec?.equipment || []).map((x, i) => `<div class="hse-ed"><div class="hse-ef"><div class="kvrow" style="padding:0"><b>${esc(x.name)}</b><span dir="ltr">${t('Qty')} ${x.qty || 0}</span></div><div class="hse-g4" style="grid-template-columns:1fr 1fr 1fr">${sel('equipment', i, 'cert', x.cert, YN)}${sel('equipment', i, 'lic', x.lic, YN)}${sel('equipment', i, 'check', x.check, YN)}</div>
          <div class="small muted">${t('3rd-party cert. valid · operator licensed · daily checklist done')}</div>${txt('equipment', i, 'remarks', x.remarks, 'Remarks', true)}</div></div>`).join('')}</details>
      <details class="card hsed" ${H.open?.signs ? 'open' : ''} data-op="signs"><summary class="ov-h">5 · ${t('Safety signs & safety equipment')} <span class="muted small">${t('{n} rows', { n: (H.sec?.signs || []).length })}</span></summary>
        ${rows('signs', (x, i) => `${txt('signs', i, 'item', x.item, 'Item')}<div class="two">${sel('signs', i, 'avail', x.avail, YN)}${sel('signs', i, 'cond', x.cond, CO)}</div>${txt('signs', i, 'remarks', x.remarks, 'Remarks')}`, 30)}</details>
      <details class="card hsed" ${H.open?.risks ? 'open' : ''} data-op="risks"><summary class="ov-h">6 · ${t('Main site activities & key risks')} <span class="muted small">${t('{n} rows', { n: (H.sec?.risks || []).length })}</span></summary>
        ${rows('risks', (x, i) => `${txt('risks', i, 'act', x.act, 'Activity')}${txt('risks', i, 'loc', x.loc, 'Location')}${txt('risks', i, 'haz', x.haz, 'Key hazards', true)}${txt('risks', i, 'ctrl', x.ctrl, 'Control measures', true)}`, 30)}</details>
      <details class="card hsed" ${H.open?.plan ? 'open' : ''} data-op="plan"><summary class="ov-h">7 · ${t('HSE plan for next week')} <span class="muted small">${t('{n} rows', { n: (H.sec?.plan || []).length })}</span></summary>
        ${rows('plan', (x, i) => txt('plan', i, 'text', x.text, 'Plan item', true), 30)}</details>
      <div class="card"><div class="ov-h">8 · ${t('Names')}</div>
        <div class="field"><label>${t('Prepared by (HSE officer)')}</label><input class="input" data-nm="prepared" value="${esc(H.names?.prepared || '')}"></div>
        <div class="field"><label>${t('Approved by (Project Manager)')}</label><input class="input" data-nm="approved" value="${esc(H.names?.approved || '')}"></div>
        <div class="field" style="margin-bottom:0"><label>${t('Received by (Consultant)')}</label><input class="input" data-nm="consultant" value="${esc(H.names?.consultant || '')}"></div></div>` : ''}
      <div class="card"><div class="ov-h">${prev ? 9 : 2} · ${t('Safety photos')} <span class="muted small">${H.pick.length}/6</span></div>
        ${all.length ? `<p class="small muted" style="margin-top:0">${t('This week’s safety photos are selected (numbered). Tap to remove or add – up to 6, in the order you want.')}</p><div class="gal">${all.map(p => { const i = H.pick.indexOf(p.id);
          return `<button data-p="${p.id}" class="${i >= 0 ? 'sel' : ''}"><img src="${esc(p.url)}" alt="" loading="lazy">${i >= 0 ? `<i>${i + 1}</i>` : ''}<em>${fmt(p.taken_on)}</em></button>`; }).join('')}</div>`
          : `<div class="empty">${t('No safety photos yet. Upload them in Photos with purpose “Safety (HSE)”.')}</div>`}
        ${H.pick.map((id, i) => { const p = all.find(x => x.id === id), d = H.txt[id] || {};
          return `<div class="hse-row"><b>${t('Photo')} ${i + 1}</b><input class="input sm" data-d="${id}" placeholder="${t('Description')}" value="${esc(d.d ?? p.caption ?? '')}"><input class="input sm" data-l="${id}" placeholder="${t('Location')}" value="${esc(d.l ?? areaName(p.area))}"></div>`; }).join('')}
      </div>
      ${prev && MP && (MP.missing.length || today() < H.cutoff) ? `<div class="warnline" style="margin-bottom:8px">${today() < H.cutoff ? t('Issuing opens on the cut-off day ({d}). Until then you can preview the PDF and the Excel as they stand.', { d: fmt(H.cutoff) }) : t('Issuing opens once Daily is entered for every working day of the week.')}</div>` : ''}
      <button class="btn block" id="hgo" ${prev && MP && !MP.missing.length && today() >= H.cutoff ? '' : 'disabled'}>${prev ? t('Issue {n}', { n: esc(nextNo) }) : t('Issue')}</button>
      <div class="two" style="margin-top:8px"><button class="btn ghost" id="hdl" ${prev && MP ? '' : 'disabled'}>${t('Preview PDF (not issued)')}</button><button class="btn ghost" id="hdx" ${prev && MP ? '' : 'disabled'}>${t('Excel (not issued)')}</button></div>
      <p class="small muted" id="hst">${t('Issuing saves the report as PDF (the official copy) with its Excel kept for download if needed, and makes it the base for next week.')}</p>`, { back: true });
    if ($('#hf')) $('#hf').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { H.buf = await f.arrayBuffer(); H.prev = await HseReport.read(H.buf); H.fileName = f.name; H.fromIssued = false; H.cutoff = HseReport.addDays(H.prev.cutoff, 7); H.autoPicked = false; H.secFor = null;
        if (!H.prev.layoutOK) throw new Error(t('The Site Photos sheet is not in the usual format.')); quiet(renderSafety); }
      catch (err) { H.prev = null; toast(err.message, true); }
    };
    if ($('#hc')) $('#hc').onchange = () => { H.cutoff = $('#hc').value; H.secFor = null; quiet(renderSafety); };
    $$('[data-sk]').forEach(el => el.oninput = el.onchange = () => { const r = H.sec[el.dataset.sk][+el.dataset.i]; r[el.dataset.f] = el.value; });
    $$('[data-rm]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.rm.split('|'); H.sec[k].splice(+i, 1); quiet(renderSafety); });
    $$('[data-add]').forEach(b => b.onclick = () => { (H.sec[b.dataset.add] = H.sec[b.dataset.add] || []).push({}); quiet(renderSafety); });
    $$('[data-nm]').forEach(el => el.oninput = () => { H.names[el.dataset.nm] = el.value; });
    $$('details[data-op]').forEach(d => d.ontoggle = () => { (H.open = H.open || {})[d.dataset.op] = d.open; });
    $$('[data-p]').forEach(b => b.onclick = () => { const id = +b.dataset.p, i = H.pick.indexOf(id);
      if (i >= 0) H.pick.splice(i, 1); else if (H.pick.length < 6) H.pick.push(id); else return toast(t('6 photos maximum.'), true); quiet(renderSafety); });
    $$('[data-d]').forEach(el => el.oninput = () => { (H.txt[el.dataset.d] = H.txt[el.dataset.d] || {}).d = el.value; });
    $$('[data-l]').forEach(el => el.oninput = () => { (H.txt[el.dataset.l] = H.txt[el.dataset.l] || {}).l = el.value; });
    const make = async (issue) => {
      if (!H.cutoff) throw new Error(t('Enter the cut-off date.'));
      if (!MP || (issue && MP.missing.length)) throw new Error(t('Enter this week’s manpower in Daily first.'));
      if (issue && today() < H.cutoff) throw new Error(t('Issuing opens on the cut-off day ({d}). Until then you can preview the PDF and the Excel as they stand.', { d: fmt(H.cutoff) }));
      if (H.cutoff <= H.prev.cutoff) throw new Error(t('The cut-off date must be after last week’s ({d}).', { d: fmt(H.prev.cutoff) }));
      const photos = [];
      for (const id of H.pick) { const p = all.find(x => x.id === id), d = H.txt[id] || {};
        let blob; try { blob = await api.photoBlob(p.file_path); } catch { blob = await (await fetch(p.url)).blob(); }
        photos.push({ bytes: new Uint8Array(await (await shrink(blob, 1400)).arrayBuffer()), description: d.d ?? p.caption ?? '', location: d.l ?? areaName(p.area), date: p.taken_on }); }
      const sections = { ...H.sec, equipment: (H.sec.equipment || []).filter(x => x.name).map(x => ({ ...x, cert: x.cert || (x.qty ? '' : 'N/A') })), signs: (H.sec.signs || []).filter(x => x.item), risks: (H.sec.risks || []).filter(x => x.act), plan: (H.sec.plan || []).map(x => (x.text || '').trim()).filter(Boolean) };
      const r = await HseReport.build(H.buf, { cutoff: H.cutoff, reportDate: today() > H.cutoff ? today() : H.cutoff, photos, manpower: MP.fill, entries: await hseWeekEntries(H.cutoff), sections, names: H.names });
      r.base = `${S.project.code}-Weekly HSE Report ${String(r.week).padStart(2, '0')} - CutOff ${HseReport.dmy(H.cutoff)}`; r.fileName = r.base + '.xlsx';
      r.photos = photos; return r;
    };
    const save = async r => { const a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = r.fileName; document.body.appendChild(a); a.click(); a.remove(); };
    $('#hdl').onclick = async () => { const b = $('#hdl'); b.disabled = true; $('#hst').textContent = t('Preparing…');
      try { const r = await make(); const pdf = await hsePdf(r); save({ blob: pdf, fileName: r.base + '.pdf' }); $('#hst').textContent = t('Downloaded – not issued.'); } catch (err) { toast(err.message, true); $('#hst').textContent = ''; } b.disabled = false; };
    if ($('#hdx')) $('#hdx').onclick = async () => { const b = $('#hdx'); b.disabled = true; try { await save(await make()); } catch (err) { toast(err.message, true); } b.disabled = false; };
    $('#hgo').onclick = async () => {
      if (!H.pick.length && !confirm(t('No safety photos are selected – the Site Photos sheet will be empty. Issue anyway?'))) return;
      const b = $('#hgo'); b.disabled = true; $('#hst').textContent = t('Preparing…');
      try { const r = await make(true); $('#hst').textContent = t('Making the PDF…');
        const pdf = await hsePdf(r), pdfPath = await api.putHsePdf(S.project.id, pdf, r.base);
        await api.issueHse(S.project.id, new File([r.blob], r.fileName, { type: r.blob.type }), { report_no: r.report_no, week: r.week, cutoff: H.cutoff, file_name: r.fileName, summary: { ...r.stats, pdf_path: pdfPath, pdf_name: r.base + '.pdf' } });
        toast(t('{n} issued', { n: r.report_no }));
        S.hse = null; location.hash = '#/makereports';
      } catch (err) { toast(err.message, true); $('#hst').textContent = ''; b.disabled = false; }
    };
  }

  // ------------------------------------------------------------ shared: photos → one PDF, open a stored file
  async function imagesToPdf(files) {
    const imgs = [];
    for (const f of files) { const b = await shrink(f, 1800); const bm = await createImageBitmap(b); imgs.push({ bytes: new Uint8Array(await b.arrayBuffer()), w: bm.width, h: bm.height }); }
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
    push('%PDF-1.4\n');
    const n = imgs.length, kids = imgs.map((_, i) => `${3 + 3 * i} 0 R`).join(' ');
    offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offs[2] = len; push(`2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${n} >>\nendobj\n`);
    imgs.forEach((im, i) => {
      const P = 3 + 3 * i, IM = P + 1, C = P + 2, W = 595, H = 842, m = 18, k = Math.min((W - 2 * m) / im.w, (H - 2 * m) / im.h), w = im.w * k, h = im.h * k, x = (W - w) / 2, y = (H - h) / 2;
      const content = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
      offs[P] = len; push(`${P} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${IM} 0 R >> >> /Contents ${C} 0 R >>\nendobj\n`);
      offs[IM] = len; push(`${IM} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`); push(im.bytes); push('\nendstream\nendobj\n');
      offs[C] = len; push(`${C} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
    });
    const total = 3 + 3 * n, xref = len;
    push(`xref\n0 ${total}\n0000000000 65535 f \n` + Array.from({ length: total - 1 }, (_, i) => String(offs[i + 1]).padStart(10, '0') + ' 00000 n \n').join(''));
    push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  // one PDF from either a chosen PDF or one or more photos
  async function docFromFiles(files) {
    if (!files.length) return null;
    const pdf = files.find(f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
    if (pdf) { if (files.length > 1) throw new Error(t('Choose one PDF, or photos only.')); return pdf; }
    return imagesToPdf(files);
  }
  // every document opens in the viewer first (2.9.0): PDF pages and photos are shown in the app; Download and Close at the top
  async function downloadFile(bucket, path, name) { try { const u = await api.fileUrl(bucket, path, name || path.split('/').pop()); const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { toast(e.message, true); } }
  let pdfjsP = null;
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
  const loadPdfJs = () => pdfjsP || (pdfjsP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = PDFJS + 'pdf.min.js';
    sc.onload = async () => { try { const w = await fetch(PDFJS + 'pdf.worker.min.js').then(r => r.text()); window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: 'text/javascript' })); res(window.pdfjsLib); } catch (e) { pdfjsP = null; rej(e); } };
    sc.onerror = () => { pdfjsP = null; rej(new Error(t('The viewer could not load – check the connection.'))); }; document.head.appendChild(sc); }));
  async function openFile(bucket, path, name, title) {
    if (!path) return toast(t('No file.'), true);
    const ext0 = (String(name || path).split('/').pop().match(/\.([a-z0-9]{2,5})$/i) || [])[1], ext = (ext0 || (['lpos', 'delivery-notes'].includes(bucket) ? 'pdf' : '')).toLowerCase(), isPdf = ext === 'pdf', isImg = /^(jpe?g|png|webp|gif)$/.test(ext);
    const ov = document.createElement('div'); ov.className = 'dv';
    ov.innerHTML = `<div class="dv-h"><b dir="auto">${esc(title || name || path.split('/').pop())}</b>
      ${isPdf ? `<button class="dv-z" data-z="-1" aria-label="${t('Zoom out')}">−</button><button class="dv-z" data-z="1" aria-label="${t('Zoom in')}">+</button>` : ''}
      <button class="btn sm" id="dvd">${I.download || '⤓'} ${t('Download')}</button><button class="dv-x" id="dvx" aria-label="${t('Close')}">×</button></div>
      <div class="dv-b"><div class="empty">${t('Loading…')}</div></div>`;
    document.body.appendChild(ov); document.body.classList.add('dvopen');
    const body = ov.querySelector('.dv-b'), closeV = () => { ov.remove(); document.body.classList.remove('dvopen'); removeEventListener('hashchange', closeV); };
    ov.querySelector('#dvx').onclick = closeV; addEventListener('hashchange', closeV);
    ov.querySelector('#dvd').onclick = () => downloadFile(bucket, path, name);
    let zoom = 1; $$('.dv-z', ov).forEach(b => b.onclick = () => { zoom = Math.min(3, Math.max(1, zoom + (+b.dataset.z) * 0.5)); body.style.setProperty('--z', zoom); });
    const none = msg => { body.innerHTML = `<div class="empty" style="margin-top:40px">${msg}<br><br><button class="btn" id="dvd2">${t('Download')}</button></div>`; body.querySelector('#dvd2').onclick = () => downloadFile(bucket, path, name); };
    if (!isPdf && !isImg) return none(t('No preview for this file type ({e}). Download it to open it.', { e: ext.toUpperCase() || '?' }));
    let url; try { url = await api.fileUrl(bucket, path); } catch (e) { return none(esc(e.message)); }
    if (!ov.isConnected) return;
    if (isImg) { body.innerHTML = `<img src="${esc(url)}" alt="" class="dv-img">`; return; }
    try {
      const lib = await loadPdfJs(), doc = await lib.getDocument({ url, isEvalSupported: false }).promise; if (!ov.isConnected) return;
      body.innerHTML = `<div class="small muted" style="text-align:center;margin:4px 0 8px">${t('{n} page(s)', { n: doc.numPages })}</div>`;
      const W = Math.min(body.clientWidth - 16, 1100), dpr = Math.min(2, devicePixelRatio || 1);
      for (let n = 1; n <= doc.numPages && ov.isConnected; n++) {
        const pg = await doc.getPage(n), vp0 = pg.getViewport({ scale: 1 }), sc = W / vp0.width * dpr * 1.5, vp = pg.getViewport({ scale: sc });
        const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.className = 'dv-pg'; body.appendChild(c);
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      }
    } catch (e) { if (ov.isConnected) { if (/^blob:/.test(url)) body.innerHTML = `<iframe src="${esc(url)}" class="dv-if"></iframe>`; else none(t('This file could not be shown. Download it to open it.')); } }
  }
  const sBadge = st => ({ A: ['ok', 'A – Approved'], B: ['ok', 'B – Approved as noted'], UR: ['rev', 'Under review'], C: ['warn', 'C – Revise & resubmit'], D: ['bad', 'D – Rejected'], NR: ['ok', 'Not required – closed'], NS: ['ns', 'Not submitted'] }[st] || ['ns', st || '–']);
  const badge = st => { const [c, l] = sBadge(st); return `<span class="sb ${c}">${t(l)}</span>`; };

  // ------------------------------------------------------------ ENGINEERING (Roma uploads the submittal log; everyone with access sees the status)
  const subK = i => `${i.log_name}|${i.ref || i.description}`;   // 2.10.0 marker key of a submittal (stable across log uploads)
  // ---- 2.15.0: what changed between two submittal logs (Roma checks it before and after upload; everyone sees it on Engineering)
  function logDiff(O, N, OP, NP) {
    const key = i => `${i.log_name}|${i.ref || ''}|${(i.description || '').trim().toLowerCase()}`;
    const dk = i => `${i.log_name}|${(i.description || '').trim().toLowerCase()}`;
    const om = new Map(); (O || []).forEach(i => om.set(key(i), i));
    const used = new Set(), list = [];
    const pair = new Map(); (N || []).forEach(n => { const o = om.get(key(n)); if (o && !used.has(o)) { used.add(o); pair.set(n, o); } });
    (N || []).forEach(n => { if (pair.has(n)) return; const o = (O || []).find(x => !used.has(x) && dk(x) === dk(n)); if (o) { used.add(o); pair.set(n, o); } });   // same item, reference given or changed
    (N || []).forEach(n => { const o = pair.get(n), b = { log: n.log_name, ref: n.ref || null, desc: n.description, sn: n.sn };
      if (!o) return list.push({ ...b, t: 'added', st: n.status });
      if (o.ref && n.ref && o.ref !== n.ref) b.refFrom = o.ref;   // a first reference is part of the submission; only a changed one is reported
      const or = o.revisions || [], nr = n.revisions || []; let hit = false;
      nr.forEach((r, x) => { const q = or[x] || {};
        if (r.submitted && r.submitted !== q.submitted) { list.push({ ...b, t: 'sub', rev: x, d: r.submitted }); hit = true; }
        if (r.returned && (r.returned !== q.returned || r.code !== q.code)) { list.push({ ...b, t: ['A', 'B'].includes(r.code) ? 'appr' : ['C', 'D'].includes(r.code) ? 'ret' : 'st', rev: x, d: r.returned, code: r.code, from: o.status, to: n.status }); hit = true; } });
      if (!hit && o.status !== n.status) list.push({ ...b, t: 'st', from: o.status, to: n.status });
      if (b.refFrom && !list.some(x => x.desc === n.description && x.log === n.log_name)) list.push({ ...b, t: 'ref' }); });
    (O || []).forEach(o => { if (!used.has(o)) list.push({ log: o.log_name, ref: o.ref || null, desc: o.description, sn: o.sn, t: 'removed' }); });
    const pk = r => `${r.sn}|${(r.material || '').trim().toLowerCase()}`, opm = new Map((OP || []).map(r => [pk(r), r])), proc = [];
    (NP || []).forEach(r => { const o = opm.get(pk(r)) || {};
      if (r.actual_po && r.actual_po !== o.actual_po) proc.push({ t: 'po', m: r.material, d: r.actual_po, sup: r.supplier || null });
      if (r.actual_delivery && r.actual_delivery !== o.actual_delivery) proc.push({ t: 'del', m: r.material, d: r.actual_delivery, sup: r.supplier || null }); });
    return { list, proc };
  }
  const CHG = [['appr', 'Approved (A / B)', 'ok'], ['ret', 'Returned C / D', 'bad'], ['sub', 'Submitted', 'info'], ['st', 'Status changed', ''], ['ref', 'Reference number changed', ''], ['added', 'New in the log', 'info'], ['removed', 'Removed from the log', 'warn']];
  const chgN = ch => ch ? ch.list.length + ch.proc.length : 0;
  const ordN = x => [t('1st submission'), t('2nd submission'), t('3rd submission')][x] || t('Submission {n}', { n: x + 1 });
  const chgChips = ch => CHG.map(([k, l, c]) => { const n = ch.list.filter(x => x.t === k).length; return n ? `<span class="badge ${c}">${t(l)} ${n}</span>` : ''; }).join(' ')
    + (ch.proc.filter(x => x.t === 'po').length ? ` <span class="badge">${t('LPO dates')} ${ch.proc.filter(x => x.t === 'po').length}</span>` : '') + (ch.proc.filter(x => x.t === 'del').length ? ` <span class="badge">${t('Deliveries')} ${ch.proc.filter(x => x.t === 'del').length}</span>` : '');
  function chgSheet(ch, head) {
    const sh = n => esc(t(String(n || '').replace(' Submittal Log', '').replace(' Log', '')));
    const line = x => `<div class="item" style="display:block"><div class="nm" style="font-weight:600">${esc(x.desc || '')}</div><div class="meta">${sh(x.log)}${x.ref ? ' · <span dir="ltr">' + esc(x.ref) + '</span>' : ''}${x.rev != null ? ' · ' + ordN(x.rev) : ''}${x.d ? ' · ' + fmt(x.d) : ''}${x.code ? ' · ' + t('code {c}', { c: x.code }) : ''}${x.t === 'st' && x.from ? ' · ' + esc(x.from) + ' → ' + esc(x.to) : ''}${x.t === 'added' && x.st ? ' · ' + esc(x.st) : ''}${x.refFrom ? ' · ' + t('ref. was {r}', { r: esc(x.refFrom) }) : ''}</div></div>`;
    const sec = (title, arr, f) => arr.length ? `<div class="section-h" style="margin-top:12px"><h2 style="font-size:14px">${title}</h2><span class="muted small">${arr.length}</span></div><div class="list">${arr.map(f).join('')}</div>` : '';
    sheet(`<h2 style="margin:0 0 4px">${t('What changed in this log')}</h2><div class="small muted">${head}</div>
      ${chgN(ch) ? '' : `<p class="muted" style="margin-top:12px">${t('No change found compared with the previous log.')}</p>`}
      ${CHG.map(([k, l]) => sec(t(l), ch.list.filter(x => x.t === k), line)).join('')}
      ${sec(t('Procurement Log – LPO dates'), ch.proc.filter(x => x.t === 'po'), x => `<div class="item" style="display:block"><div class="nm" style="font-weight:600">${esc(x.m || '')}</div><div class="meta">${t('LPO {d}', { d: fmt(x.d) })}${x.sup ? ' · ' + esc(x.sup) : ''}</div></div>`)}
      ${sec(t('Procurement Log – deliveries'), ch.proc.filter(x => x.t === 'del'), x => `<div class="item" style="display:block"><div class="nm" style="font-weight:600">${esc(x.m || '')}</div><div class="meta">${t('delivered {d}', { d: fmt(x.d) })}${x.sup ? ' · ' + esc(x.sup) : ''}</div></div>`)}`);
  }
  // changes of the latest log: saved at upload (2.15.0); for older uploads worked out once from the previous log file
  async function latestChanges(up, items) {
    if (!up) return null; if (up.data?.changes) return up.data.changes;
    S.memo.chg = S.memo.chg || {}; if (S.memo.chg[up.id] !== undefined) return S.memo.chg[up.id];
    try { const ups = await api.subUploadsAll(S.project.id), prev = ups.filter(u => u.id !== up.id && (u.log_date || '') <= (up.log_date || '9')).sort((a, b) => String(b.log_date).localeCompare(String(a.log_date)) || String(b.uploaded_at).localeCompare(String(a.uploaded_at)))[0];
      if (!prev) return (S.memo.chg[up.id] = null);
      const XLSX = await loadXLSX(), blob = await api.fileBlob('logs', prev.file_path), pz = window.SubLog.fromWorkbook(XLSX, XLSX.read(await blob.arrayBuffer(), { type: 'array' }));
      return (S.memo.chg[up.id] = { vs: prev.log_date, ...logDiff(pz.items, items, pz.procurement, up.data?.procurement) }); }
    catch (e) { console.warn('changes', e); return (S.memo.chg[up.id] = null); }
  }
  async function renderEngineering(keep) {
    if (!can('submittal_upload') && !can('view_status') && !can('po_dates') && !can('delivery_notes')) return renderHome();
    S.memo = S.memo || {};
    if (!(keep === true && S.memo.eng)) { shell('Engineering', `<div class="empty">${t('Loading…')}</div>`, { back: true }); S.memo.eng = await Promise.all([api.subLatest(S.project.id), api.subItems(S.project.id)]); S.memo.rem = await api.reminders(S.project.id).catch(() => []); S.memo.cals = await api.calendars(S.project.id).catch(() => []);
      const A6 = await api.activities(S.project.id).catch(() => []);
      S.memo.tf = Object.fromEntries(A6.filter(a => a.total_float != null).map(a => [a.activity_id, +a.total_float]));
      S.memo.p6done = Object.fromEntries(A6.filter(a => a.status === 'Complete').map(a => [a.activity_id, a.act_finish])); }
    const [up, items] = S.memo.eng;
    const E = S.eng = S.eng || { log: '', st: 'attention', q: '' };
    const qst = new URLSearchParams(location.hash.split('?')[1] || '').get('st');   // opened from an Overview box: that filter, all logs
    if (qst) { E.st = qst; E.log = ''; E.q = ''; history.replaceState(null, '', '#/engineering'); }
    const asAt = up?.log_date || today();
    const all = items.map(i => ({ ...i, kind: i.extra?.kind || 'submittal' }));
    { const byRef = {}; all.forEach(i => { if (i.ref && i.log_name !== 'MIR Log') { const d = subDisc(i); if (d !== 'General') byRef[i.ref] = d; } }); all.forEach(i => i.disc = subDisc(i, byRef)); }
    const sum = up ? SubLog.summary(all, asAt) : null;   // worked out from the rows (the copy saved at upload counted some items twice)
    const short = n => n.replace(' Submittal Log', '').replace(' Log', '');
    const p6Sub = i => (S.memo.p6done || {})[i.sub_activity_id];   // P6 shows the submission complete: it is submitted, whatever the log says
    const subLate = i => i.kind !== 'inspection' && i.status === 'NS' && !p6Sub(i) && i.extra?.planned_submission && i.extra.planned_submission < asAt;   // not submitted by the baseline date
    // with the consultant: since the latest submission not yet returned. Review period = 7 working days on the 6-day site calendar
    // (baseline Rev.01 and Specification Vol. II, Section 01300, cl. 1.3): Saturday–Thursday, Fridays and public holidays off
    const CAL = (S.memo.cals || []).find(c => /6 day site/i.test(c.name)) || (S.memo.cals || []).find(c => (c.workdays || []).length === 6) || { workdays: [1, 2, 3, 4, 6, 7], holidays: [] };
    const isWd = d => { const w = new Date(d + 'T00:00:00Z').getUTCDay() || 7; return CAL.workdays.includes(w) && !(CAL.holidays || []).includes(d); };
    const wdAdd = (d, n) => { let x = d; while (n > 0) { x = addDays(x, 1); if (isWd(x)) n--; } return x; };
    const wdBetween = (a, b) => { let n = 0, x = a; while (x < b) { x = addDays(x, 1); if (isWd(x)) n++; } return n; };   // working days after a, up to and including b
    const REVIEW_WD = window.PC_RULES.review;
    const wc = i => { if (i.status !== 'UR' || i.kind === 'inspection') return null; const r = (i.revisions || []).filter(x => x.submitted && !x.returned).pop(); if (!r) return null;
      const now = today(), due = wdAdd(r.submitted, REVIEW_WD);
      return { since: r.submitted, days: wdBetween(r.submitted, now), due, late: due < now ? wdBetween(due, now) : 0 }; };
    const REM = S.memo.rem || []; const remOf = i => REM.filter(r => (r.refs || []).includes(i.ref || '')).map(r => r.sent_at).sort().pop();
    const od = i => subLate(i) || !!wc(i)?.late;
    const nSubLate = new Set(all.filter(subLate).map(i => i.log_name + '|' + (i.ref || '#' + i.sn))).size;
    const tfOf = i => S.memo.tf?.[i.sub_activity_id] ?? null;   // total float of the submission activity in the latest P6 update
    const lateTag = i => { if (i.status !== 'NS') return { txt: t('Consultant late'), c: 'var(--late)' }; const f = tfOf(i);
      return f != null && f > 0 ? { txt: t('Behind baseline · {n} days float available', { n: f % 1 ? f.toFixed(1) : f }), c: 'var(--warn)' } : { txt: t('Behind baseline') + (f != null ? ' · ' + t('no float') : ''), c: 'var(--late)' }; };
    const lateW = all.filter(i => wc(i)?.late).filter((i, k, A) => A.findIndex(x => x.log_name + '|' + (x.ref || '#' + x.sn) === i.log_name + '|' + (i.ref || '#' + i.sn)) === k);   // one per submittal (drawings of one reference count once)
    const kpiKeys = ['AB', 'UR', 'C', 'D', 'overdue'];   // the tiles count submittals (MIR/WIR excluded), one per reference, as on Roma's dashboard
    const stMatch = (i, k) => k === 'attention' ? (od(i) || ['C', 'D', 'UR'].includes(i.status)) : k === 'overdue' ? od(i) : k === 'late' ? !!wc(i)?.late : k === 'AB' ? ['A', 'B', 'NR'].includes(i.status) : i.status === k;
    const kpiSel = arr(E.st).some(k => kpiKeys.includes(k));
    const engEv = (i, k, w) => k === 'sub' ? revIn(i, w, r => inWin(r.submitted, w)) : k === 'appr' ? revIn(i, w, r => inWin(r.returned, w) && ['A', 'B'].includes(r.code)) : k === 'cd' ? revIn(i, w, r => inWin(r.returned, w) && ['C', 'D'].includes(r.code)) : false;
    const filt0 = all.filter(i => (!kpiSel || i.kind !== 'inspection') && anyOf(E.log, l => i.log_name === l) && anyOf(E.dc, d => i.disc === d) && anyOf(E.st, k => stMatch(i, k)) && evPass(E, (k, w) => engEv(i, k, w))
      && (!E.q || (i.description + ' ' + (i.ref || '')).toLowerCase().includes(E.q.toLowerCase())));
    if (S.enew && !all.some(i => isNew('sub', subK(i)))) S.enew = false;
    const filt = S.enew ? all.filter(i => isNew('sub', subK(i))) : filt0;
    const logs = [...new Set(all.map(i => i.log_name))];
    const ETIP = { all: 'eng_total', AB: 'eng_ab', UR: 'eng_ur', C: 'eng_c', D: 'eng_d', overdue: 'eng_overdue' };
    const lateU = all.filter(subLate).filter((i, k, A) => A.findIndex(x => x.log_name + '|' + (x.ref || '#' + x.sn) === i.log_name + '|' + (i.ref || '#' + i.sn)) === k), flE = { yes: 0, no: 0, unk: 0 };
    lateU.forEach(i => { const f = tfOf(i); if (f == null) flE.unk++; else if (f > 0) flE.yes++; else flE.no++; });
    const kpi = (k, label, v, cls = '') => `<button class="ek has-tip ${cls} ${isOn(E.st, k) ? 'on' : ''}" data-k="${k}">${ETIP[k] ? tip(ETIP[k], 'abs', k === 'overdue' ? floatLine(nSubLate, flE, lateW.length) : '') : ''}<b>${v ?? 0}</b><span>${t(label)}</span></button>`;
    shell('Engineering', `
      ${up ? `<div class="card" id="chgc" style="cursor:pointer"><div class="ov-h">${t('What changed in the latest log')}</div><div class="small muted" id="chgh">${t('Log of {d}', { d: fmt(up.log_date) })} · ${t('Checking…')}</div><div id="chgb" style="margin-top:6px"></div></div>` : ''}
      <button class="btn block" onclick="location.hash='#/submit'" style="margin-bottom:12px">${t(can('submittal_upload') ? 'Send a submittal to the consultant' : 'Submittals sent through the app')}</button>
      ${can('submittal_upload') && up?.file_path ? '<div id="lebox"></div>' : ''}
      ${can('submittal_upload') ? `<details class="card xls" ${up?.file_path ? '' : 'open'}><summary>${t(up?.file_path ? 'Use Excel instead' : 'Upload the submittal log')}</summary>
        <p class="small muted" style="margin-top:0">${t('Upload your usual submittal log workbook after updating it. The app reads every log, the Procurement Log and Long Lead Items – nothing to type.')}</p>
        <label class="drop" for="sf">${I.upload}<div><b>${t('Choose submittal log (.xlsx)')}</b></div><div class="small muted">${esc(S.project.code)}-SUBMITTAL LOG &lt;date&gt;.xlsx</div></label>
        <input type="file" id="sf" accept=".xlsx,.xlsm" class="hidden"><div id="sr"></div></details>` : ''}
      ${up ? `<div class="small muted" style="margin:4px 2px 8px;display:flex;flex-wrap:wrap;align-items:center;gap:8px"><span>${t('Status as at {d}', { d: fmt(asAt) })} · ${t('uploaded {d}', { d: fmt(up.uploaded_at) })}</span>
          ${up.file_path ? `<button class="btn ghost" id="sdl" style="padding:6px 12px;font-size:13px;margin-inline-start:auto">${I.doc} ${t('Download the latest log')}</button>` : ''}</div>
          ${up.file_path && mine(up.uploaded_by) ? `<button class="linkbtn" id="sundo" style="margin-top:6px">${t('Undo this upload (uploaded by mistake)')}</button>` : ''}
        <div class="ekpi">${kpi('all', 'Total submittals', sum?.total)}${kpi('AB', 'Approved (A+B)', sum?.approved, 'ok')}${kpi('UR', 'Under review', sum?.review, 'rev')}${kpi('C', 'Revise & resubmit', sum?.C, 'warn')}${kpi('D', 'Rejected', sum?.D, 'bad')}${kpi('overdue', 'Overdue', nSubLate + lateW.length, 'bad')}</div>
        <div class="small muted" style="margin:6px 2px 10px">${t('Overdue = {a} not submitted by the baseline date (as at {d}) + {b} late with the consultant.', { a: nSubLate, b: lateW.length, d: fmt(asAt) })}${(n => n ? ' ' + t('{n} of the late submissions still have float in P6.', { n }) : '')(all.filter((i, k, A) => subLate(i) && tfOf(i) > 0 && A.findIndex(x => x.log_name + '|' + (x.ref || '#' + x.sn) === i.log_name + '|' + (i.ref || '#' + i.sn)) === k).length)}</div>
        ${lateW.length && (can('submittal_upload') || isAdmin()) ? `<button class="btn block" id="remall" style="margin:4px 0 10px">${t('Remind the consultant ({n} late)', { n: lateW.length })}</button>` : ''}
        ${fPanel(`        <div class="chips" style="margin-bottom:6px"><button class="chip ${isOn(E.st, 'all') ? 'on' : ''}" data-k="all">${t('All')}</button><button class="chip ${isOn(E.st, 'attention') ? 'on' : ''}" data-k="attention">${t('Needs attention')}</button>${lateW.length ? `<button class="chip ${isOn(E.st, 'late') ? 'on' : ''}" data-k="late">${t('Late with consultant')}<span class="n">${lateW.length}</span></button>` : ''}</div>
        <div class="chips" style="margin-bottom:6px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('Log:')}</span><button class="chip ${isOn(E.log, '') ? 'on' : ''}" data-l="">${t('All logs')}</button>${logs.map(l => `<button class="chip ${isOn(E.log, l) ? 'on' : ''}" data-l="${esc(l)}">${esc(t(short(l)))}<span class="n">${all.filter(i => i.log_name === l).length}</span></button>`).join('')}</div>
        ${discRow(E.dc, all.map(i => i.disc), 'edc')}
        ${whenRow(E, [['sub', 'Submitted'], ['appr', 'Approved'], ['cd', 'Returned C / D']], 'e')}`, filt.length)}
        ${newBar(['sub', 'log'], 'enew')}
        <input class="input" id="eq" placeholder="${t('Search description or reference')}" value="${esc(E.q)}" style="margin-bottom:10px">
        ${kpiSel && filt.length ? (() => { const u = new Set(filt.map(i => i.log_name + '|' + (i.ref || '#' + i.sn))).size; return u !== filt.length ? `<p class="small muted" style="margin:0 2px 8px">${t('{s} submittals · {r} log rows – rows with the same reference are one submittal (e.g. several drawings in one submission).', { s: u, r: filt.length })}</p>` : ''; })() : ''}
        <div class="list">${filt.length ? filt.slice(0, 200).map(i => `<div class="item" data-i="${i.id}" style="cursor:pointer"><div class="main"><div class="nm">${ndot(isNew('sub', subK(i)))}${esc(i.description)}</div>
          <div class="meta">${esc(t(short(i.log_name)))}${i.ref ? ' · <span dir="ltr">' + esc(i.ref) + '</span>' : ''}${i.extra?.planned_approval ? ' · ' + t('baseline approval {d}', { d: fmt(i.extra.planned_approval) }) : ''}</div>
          ${(w => w ? `<div class="small" style="${w.late ? 'color:var(--late);font-weight:700' : 'color:var(--muted)'}">${t('With consultant {n} working days', { n: w.days })} · ${w.late ? t('{n} working days late (due {d})', { n: w.late, d: fmt(w.due) }) : w.due ? t('due {d}', { d: fmt(w.due) }) : ''}${remOf(i) ? ' · ' + t('reminded {d}', { d: fmt(remOf(i).slice(0, 10)) }) : ''}</div>` : '')(wc(i))}</div>
          <div style="text-align:end">${badge(i.status)}${od(i) ? (g => `<div class="small" style="color:${g.c};font-weight:700">${g.txt}</div>`)(lateTag(i)) : ''}</div></div>`).join('') : `<div class="empty">${t('Nothing in this filter.')}</div>`}</div>
        ${filt.length > 200 ? `<p class="small muted">${t('Showing the first 200 – narrow the filter.')}</p>` : ''}`
      : `<div class="empty">${t('No submittal log uploaded yet.')}</div>`}
      <div id="pcpsbox"></div>`, { back: true });
    renderPCPS(); if (up?.file_path) leBox(up, items);
    $$('[data-k]').forEach(b => b.onclick = () => { S.enew = false; E.st = msel(E.st, b.dataset.k, 'attention'); soft(renderEngineering); });
    bindWhen(E, 'e', () => soft(renderEngineering));
    $$('[data-l]').forEach(b => b.onclick = () => { S.enew = false; E.log = msel(E.log, b.dataset.l); soft(renderEngineering); });
    $$('[data-edc]').forEach(b => b.onclick = () => { S.enew = false; E.dc = msel(E.dc, b.dataset.edc); soft(renderEngineering); });
    if ($('#remall')) $('#remall').onclick = () => remindConsultant(lateW, wc);
    if ($('#eq')) $('#eq').oninput = e => { S.enew = false; E.q = e.target.value; clearTimeout(E.tq); E.tq = setTimeout(() => { soft(renderEngineering).then(() => { const q = $('#eq'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }); }, 350); };
    bindNewBar(['sub', 'log'], 'enew', () => soft(renderEngineering));
    if (up) latestChanges(up, items).then(ch => { const h = $('#chgh'), b = $('#chgb'), c = $('#chgc'); if (!h) return;
      if (!ch) { h.textContent = t('Log of {d}', { d: fmt(up.log_date) }) + ' · ' + t('first log in the app – nothing to compare'); c.style.cursor = ''; return; }
      h.innerHTML = t('Log of {d} compared with {p}', { d: fmt(up.log_date), p: fmt(ch.vs) }) + ' · ' + (chgN(ch) ? t('{n} change(s) – tap to see them', { n: chgN(ch) }) : t('no change'));
      b.innerHTML = chgChips(ch); c.onclick = () => chgSheet(ch, t('Log of {d} compared with {p}', { d: fmt(up.log_date), p: fmt(ch.vs) })); });
    if (up && isNew('log', up.id)) markSeen([['log', up.id]]);   // the new log itself counts as seen once the page is open; its changed submittals keep their dots
    $$('[data-i]').forEach(el => el.onclick = () => { const i = all.find(x => String(x.id) === el.dataset.i), x = i.extra || {}; markSeen([['sub', subK(i)]]); el.querySelector('.ndot')?.remove();
      sheet(`<h2 style="margin:0 0 4px">${esc(i.description)}</h2><div class="small muted">${esc(t(short(i.log_name)))} · #${i.sn}${i.ref ? ' · <span dir="ltr">' + esc(i.ref) + '</span>' : ''}</div>
        <div style="margin:10px 0">${badge(i.status)} ${od(i) ? (g => `<span class="sb ${g.c === 'var(--warn)' ? 'warn' : 'bad'}">${g.txt}</span>`)(lateTag(i)) : ''}</div>
        ${(w => w ? `<div class="card flat" style="margin-bottom:10px"><div class="kv"><span>${t('With the consultant since')}</span><b>${fmt(w.since)} · ${t('{n} working days', { n: w.days })}</b>
          <span>${t('Review period')}</span><b>${t('{n} working days', { n: REVIEW_WD })} · ${t('due {d}', { d: fmt(w.due) })}</b>
          <span>${t('Status')}</span><b style="${w.late ? 'color:var(--late)' : ''}">${w.late ? t('{n} working days late', { n: w.late }) : t('Within the review period')}</b>
          ${remOf(i) ? `<span>${t('Last reminder')}</span><b>${fmt(remOf(i).slice(0, 10))}</b>` : ''}</div>
          ${w.late && (can('submittal_upload') || isAdmin()) ? `<button class="btn block" id="rem1" style="margin-top:8px">${t('Remind the consultant')}</button>` : ''}</div>` : '')(wc(i))}
        <div class="facts"><div><span>${t('Baseline submission')}</span><b>${fmt(x.planned_submission)}</b></div><div><span>${t('Baseline approval')}</span><b>${fmt(x.planned_approval)}</b></div><div><span>${t('Review days')}</span><b>${x.review_days ?? '–'}</b></div></div>
        ${i.revisions?.length ? `<table class="cmp-t"><thead><tr><th>${t('Revision')}</th><th>${t('Submitted')}</th><th>${t('Returned')}</th><th>${t('Code')}</th></tr></thead><tbody>${i.revisions.map((r, k) => `<tr><td>Rev.${String(k).padStart(2, '0')}</td><td>${fmt(r.submitted)}</td><td>${fmt(r.returned)}</td><td><b>${r.code || '–'}</b></td></tr>`).join('')}</tbody></table>` : ''}
        <div class="kv" style="margin-top:10px">${x.supplier ? `<span>${t('Supplier / subcontractor')}</span><b>${esc(x.supplier)}</b>` : ''}${x.required_for ? `<span>${t('Required for')}</span><b>${esc(x.required_for)}</b>` : ''}
          <span>${t('P6 activities')}</span><b dir="ltr" style="font-size:12px">${i.sub_activity_id || i.app_activity_id ? esc([i.sub_activity_id, i.app_activity_id].filter(Boolean).join(' · ')) : esc(t(x.no_p6 ? 'No P6 activity' : 'Not linked'))}</b>
          ${x.remarks ? `<span>${t('Remarks')}</span><b>${esc(x.remarks)}</b>` : ''}</div>
        <div id="pkf"></div>
        ${can('submittal_upload') && up?.file_path && i.revisions !== undefined ? `<div class="two" style="margin-top:14px"><button class="btn ${i.status === 'UR' ? 'ghost' : ''}" id="lgs" ${i.status === 'UR' ? 'disabled' : ''}>${t('Submitted')}</button><button class="btn ${i.status === 'UR' ? '' : 'ghost'}" id="lgr" ${i.status === 'UR' ? '' : 'disabled'}>${t('Returned')}</button></div><button class="linkbtn" id="lgx" style="margin-top:12px">${t('Correct a mistake in this item')}</button><br><button class="linkbtn" id="lgo" style="margin-top:8px;color:var(--late)">${t('Remove from the log')}</button>` : ''}`, (el, close) => { if (api.packs && i.ref) packFiles($('#pkf', el), i); if ($('#lgo', el)) $('#lgo', el).onclick = () => rowOff(i, close); if ($('#lgs', el)) { $('#lgs', el).onclick = async () => { await heavy(); close(); logForm(items, i, 'sub'); }; $('#lgx', el).onclick = () => { close(); fixForm(items, i); }; $('#lgr', el).onclick = () => { close(); logForm(items, i, 'ret'); }; } if ($('#rem1', el)) $('#rem1', el).onclick = () => { close(); remindConsultant([i], wc); }; }); });
    if ($('#sdl')) $('#sdl').onclick = () => { const n = up.data?.file_name || `${S.project.code}-SUBMITTAL LOG ${fmt(up.log_date)}.xlsx`; openFile('logs', up.file_path, n); };
    if ($('#sundo')) $('#sundo').onclick = async () => {
      try {
        const [cur, prev] = await api.subUploads(S.project.id);
        if (!cur || cur.id !== up.id) return toast(t('The log was changed by someone else – reload the page.'), true);
        if (!confirm(prev ? t('Remove the log of {a} and go back to the log of {b}?', { a: fmt(cur.log_date).replace(/[⁦⁩]/g, ''), b: fmt(prev.log_date).replace(/[⁦⁩]/g, '') }) : t('Remove this log? There is no earlier log, so Engineering will be empty until a new upload.'))) return;
        toast(t('Working…'));
        let parsed = null;
        if (prev) { const XLSX = await loadXLSX(); parsed = SubLog.fromWorkbook(XLSX, XLSX.read(await (await api.fileBlob('logs', prev.file_path)).arrayBuffer(), { type: 'array' })); SubLog.link(parsed.items, await api.docLinks(S.project.id)); }
        await api.undoSubLog(S.project.id, cur, prev, parsed);
        toast(t('Upload removed')); quiet(renderEngineering);
      } catch (err) { toast(err.message, true); }
    };
    if ($('#sf')) $('#sf').onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      $('#sr').innerHTML = `<p class="muted">${t('Reading…')}</p>`;
      try {
        const XLSX = await loadXLSX(); const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        await heavy(); const parsed = SubLog.fromWorkbook(XLSX, wb);
        if (!parsed.as_at) throw new Error(t('The status date ("Status as at") was not found in the file.'));
        const links = await api.docLinks(S.project.id); const lk = SubLog.link(parsed.items, links);
        const sm = SubLog.summary(parsed.items, parsed.as_at);
        const p6logs = new Set(links.map(l => l.log_name)); const unl = lk.unmatched.filter(i => p6logs.has(i.log_name) || i.log_sub_id === null);
        const known = new Set((await api.activities(S.project.id)).map(a => a.activity_id)), badIds = [];
        parsed.items.forEach(i => [i.log_sub_id, i.log_app_id].forEach(x => { if (x && x !== 'N/A' && !known.has(x)) badIds.push({ log_name: i.log_name, sn: i.sn, id: x }); }));
        parsed.procurement.forEach(r => [r.po_activity_id, r.fab_activity_id, r.del_activity_id].forEach(x => { if (x && !known.has(x)) badIds.push({ log_name: 'Procurement Log', sn: r.sn, id: x }); }));
        const older = up?.log_date && parsed.as_at < up.log_date, same = up?.log_date === parsed.as_at;
        const ch = up ? { vs: up.log_date, ...logDiff(items, parsed.items, up.data?.procurement, parsed.procurement) } : null;   // 2.15.0: compared with the log now in the app
        $('#sr').innerHTML = `<div class="card flat" style="margin-top:10px">
          <div class="kvrow"><span>${t('Status as at')}</span><b>${fmt(parsed.as_at)}</b></div>
          ${ch ? `<div style="margin:8px 0"><div class="small muted">${t('Compared with the log of {d}:', { d: fmt(ch.vs) })} <b>${chgN(ch) ? t('{n} change(s)', { n: chgN(ch) }) : t('no change')}</b></div><div style="margin-top:4px">${chgChips(ch)}</div>${chgN(ch) ? `<button class="btn ghost block" id="schg" style="margin-top:6px">${t('Check the changes before uploading')}</button>` : ''}</div>` : ''}
          <div class="kvrow"><span>${t('Submittals')}</span><b>${sm.total} · ${t('approved')} ${sm.approved} · ${t('under review')} ${sm.review}</b></div>
          <div class="kvrow"><span>${t('Linked to P6')}</span><b>${lk.linked}${lk.fromLog ? ' · ' + t('{n} by the log’s activity IDs', { n: lk.fromLog }) : ''}</b></div>
          ${lk.notInP6 ? `<div class="kvrow"><span>${t('Not in the baseline (N/A)')}</span><b>${lk.notInP6}</b></div>` : ''}
          ${badIds.length ? `<div class="warnline">${t('{n} activity ID(s) in the log are not in P6 – check the spelling:', { n: badIds.length })}<br>${badIds.slice(0, 8).map(x => esc(x.log_name.replace(' Log', '') + ' #' + x.sn + ': ' + x.id)).join('<br>')}</div>` : ''}
          <div class="kvrow"><span>${t('Procurement items')}</span><b>${parsed.procurement.length}${parsed.long_lead.length ? ' · ' + t('long lead {n}', { n: parsed.long_lead.length }) : ''}</b></div>
          ${older ? `<div class="warnline">${t('This file is older than the last upload ({d}). It cannot replace it.', { d: fmt(up.log_date) })}</div>` : ''}
          ${same ? `<div class="warnline">${t('A log with the same status date was already uploaded – this one will replace it.')}</div>` : ''}
          ${unl.length ? `<div class="warnline">${t('{n} row(s) are new and not linked to P6 yet – the planner will link them:', { n: unl.length })} ${t('(type the P6 IDs, or N/A if the item is not in the baseline)')}<br>${unl.slice(0, 8).map(i => esc(i.log_name.replace(' Log', '') + ' #' + i.sn + ' ' + i.description)).join('<br>')}</div>` : ''}
          ${logWarn(window.LogEdit.check(parsed, parsed.as_at))}
          <button class="btn block" id="sgo" style="margin-top:10px" ${older ? 'disabled' : ''}>${t('Confirm and upload')}</button></div>`;
        if ($('#schg')) $('#schg').onclick = () => chgSheet(ch, t('Log of {d} compared with {p}', { d: fmt(parsed.as_at), p: fmt(ch.vs) }));
        if (!older) $('#sgo').onclick = async () => {
          $('#sgo').disabled = true; $('#sgo').textContent = t('Uploading…');
          try { await api.saveSubLog(S.project.id, file, parsed, { file_name: file.name, logs: parsed.logs, summary: sm, procurement: parsed.procurement, long_lead: parsed.long_lead, qa: parsed.qa, unlinked: unl.map(i => ({ log: i.log_name, sn: i.sn, description: i.description })), ...(ch ? { changes: ch } : {}) });
            toast(t('Submittal log uploaded')); if (await packSync().catch(() => false)) S.memo.eng = null; E.st = 'attention'; await quiet(renderEngineering); if (ch) chgSheet(ch, t('Uploaded. Log of {d} compared with {p}', { d: fmt(parsed.as_at), p: fmt(ch.vs) })); }
          catch (err) { toast(err.message, true); $('#sgo').disabled = false; $('#sgo').textContent = t('Confirm and upload'); }
        };
      } catch (err) { $('#sr').innerHTML = `<div class="warnline">${esc(err.message)}</div>`; }
    };
  }

  // ------------------------------------------------------------ PROCUREMENT (Gerly: LPOs; status for site, management and planner)
  async function procData() {
    const pid = S.project.id;
    const [items, up, subs, lpos, dns, sups, boq, bl] = await Promise.all([api.procItems(pid), api.subLatest(pid).catch(() => null), api.subItems(pid).catch(() => []), api.lpos(pid).catch(() => []), api.dns(pid).catch(() => []), api.suppliers(pid).catch(() => []), api.boq(pid).catch(() => []), api.boqLinks(pid).catch(() => [])]);
    const bById = new Map(boq.map(b => [b.id, b])), bByItem = {}; bl.forEach(x => { const b = bById.get(x.boq_id); if (b) (bByItem[x.item_id] = bByItem[x.item_id] || []).push(b); });
    const poIds = items.map(i => i.po_activity_id).filter(Boolean);
    const apps = poIds.length ? await api.poApprovals(pid, poIds).catch(() => []) : [];
    const pk = r => [r.po_activity_id, r.fab_activity_id, r.del_activity_id].map(x => x || '').join('|');
    const log = {}, logById = {}; (up?.data?.procurement || []).forEach(r => { log[r.sn] = r; if (r.po_activity_id || r.del_activity_id) logById[pk(r)] = r; });
    const logRow = i => logById[pk(i)] || log[i.sn] || {};   // by the log's P6 IDs, else by row number
    const ll = new Set((up?.data?.long_lead || []).map(r => SubLog.norm(r.material)));
    const appStatus = {}; subs.forEach(s => { if (s.app_activity_id && ['A', 'B', 'NR'].includes(s.status)) appStatus[s.app_activity_id] = s.status; });
    const nmK = x => (x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), matSec = {}; subs.forEach(s => { if (s.log_name === 'Material Submittal Log' && s.extra?.section) matSec[nmK(s.description)] = s.extra.section; });
    const subByApp = {}; subs.forEach(s => { if (s.app_activity_id) (subByApp[s.app_activity_id] = subByApp[s.app_activity_id] || []).push(s); });
    const firstDn = {}; dns.forEach(d => { if (d.procurement_item_id && (!firstDn[d.procurement_item_id] || d.received_date < firstDn[d.procurement_item_id])) firstDn[d.procurement_item_id] = d.received_date; });
    const now = today();
    const rows = items.map(i => {
      const L = logRow(i), appIds = apps.filter(a => a.activity_id === i.po_activity_id).map(a => a.pred_id);
      const approved = appIds.some(a => appStatus[a]) || (!appIds.length && /material approved/i.test(L.remarks || ''));
      const apprDate = appIds.flatMap(a => subByApp[a] || []).flatMap(x => (x.revisions || []).filter(r => r.returned && ['A', 'B'].includes(r.code)).map(r => r.returned)).sort()[0] || null;   // first A/B return of its material approval
      const po = i.po_date || L.actual_po || null, poSrc = i.po_date ? 'app' : L.actual_po ? 'log' : null;
      const del = firstDn[i.id] || i.sub_delivery || L.actual_delivery || null, delSrc = firstDn[i.id] ? 'app' : i.sub_delivery ? 'sub' : L.actual_delivery ? 'log' : null;
      let state = 'await';
      const sc = lpos.find(l => l.id === i.subcontract_id && isSC(l) && !l.planned), psc = lpos.find(l => l.id === i.subcontract_id && l.planned);   // psc: planned card (2.14.0) – the item keeps its normal status
      if (del) state = 'delivered'; else if (po) state = L.delivery_latest && L.delivery_latest < now ? 'dlate' : 'po'; else if (approved) { const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10); state = L.po_latest && L.po_latest < now ? 'polate' : !L.po_latest || L.po_latest <= soon ? 'podue' : 'appr'; }
      if (sc && !del && !po && state !== 'polate') state = 'sub';
      const lastUpd = sc ? [i.sub_updated_at, sc.entered_at].filter(Boolean).sort().pop() : null;   // last news from the subcontractor
      const staleDays = sc && !del && lastUpd ? Math.floor((Date.now() - new Date(lastUpd)) / 864e5) : 0;   // the subcontractor orders it; Gerly uploads his LPO
      const mism = [];
      if (i.po_date && L.actual_po && i.po_date !== L.actual_po) mism.push(t('PO date: app {a}, log {b}', { a: fmt(i.po_date), b: fmt(L.actual_po) }));
      if (firstDn[i.id] && L.actual_delivery && firstDn[i.id] !== L.actual_delivery) mism.push(t('First delivery: app {a}, log {b}', { a: fmt(firstDn[i.id]), b: fmt(L.actual_delivery) }));
      return { ...i, L, approved, apprDate, appIds, po, poSrc, del, delSrc, state, mism, longLead: /long/i.test(i.lead_class || '') || ll.has(SubLog.norm(i.material)), sc, psc, stale: staleDays >= 14 ? staleDays : 0, lpos: lpos.filter(l => !isSC(l) && ((l.item_ids || []).includes(i.id) || l.id === i.lpo_id)).sort((a, b) => a.po_date < b.po_date ? -1 : 1), lpo: lpos.find(l => l.id === i.lpo_id), subs: appIds.flatMap(a => subByApp[a] || []), matSec: matSec[nmK(i.material)] || null };
    });
    rows.forEach(r => { r.boqL = (bByItem[r.id] || []).sort((a, b) => a.sort - b.sort); if (r.boq_qty == null) Object.assign(r, boqSum(r.boqL)); });
    { const D0 = { rows, lpos, dns }; rows.forEach(r => { if (r.state === 'delivered' && partOf(qtyOf(r, D0), true)) r.state = 'part'; }); }
    return { rows, lpos, dns, up, sups, boq, bl };
  }
  // 2.11.0: an item's BOQ quantity = the sum of its linked BOQ lines when they share one measured unit (lump sums / mixed units give none)
  const unitK = u => (u || '').toLowerCase().replace(/²/g, '2').replace(/³/g, '3').replace(/[.\s]/g, '');
  function boqSum(L) { if (!L?.length) return {}; const us = [...new Set(L.map(b => unitK(b.unit)))];
    if (us.length !== 1 || ['ls', 'item', 'na', ''].includes(us[0]) || L.some(b => b.qty == null)) return {};
    return { boq_qty: L.reduce((a, b) => a + +b.qty, 0), boq_unit: L[0].unit }; }
  const DOCT = { lpo: 'LPO', subcontract: 'Subcontract', supplier: 'Supplier' };   // "Supplier" (2.8.5) = supply agreement covering several items, works like a subcontract
  const dtOf = x => typeof x === 'string' ? x : x?.doc_type;
  const isSC = x => ['subcontract', 'supplier'].includes(dtOf(x)), isSup = x => dtOf(x) === 'supplier';
  const noAg = l => !!(l && l.planned && l.details && l.details.active);   // 2.45.0: active supplier, no agreement
  const cardOf = r => r.sc || r.psc, canPlan = () => isAdmin() || can('plan_cards');   // 2.14.0 planned cards: Amer and Gerly
  const pst = r => r.state === 'sub' && isSup(r.sc) ? ['rev', 'Supply agreement – order pending'] : PST[r.state];
  const PST = { sub: ['rev', 'Subcontracted – order pending'], appr: ['ok', 'Ready for LPO, not due yet'], delivered: ['ok', 'Delivered'], part: ['warn', 'Partly delivered'], po: ['rev', 'Ordered'], dlate: ['bad', 'Delivery late'], polate: ['bad', 'LPO overdue'], podue: ['warn', 'Ready for LPO, due now'], await: ['ns', 'Awaiting approval'] };
  function procSheet(r, D, back) {
    const dn = D.dns.filter(d => d.procurement_item_id === r.id);
    markSeen([['item', r.id], ...(r.lpos || []).map(l => ['lpo', l.id]), ...dn.map(d => ['dn', d.id])]);
    sheet(`${back ? `<button class="backlink" id="pback">‹ ${t('Back to {n}', { n: esc(back.name) })}</button>` : ''}<h2 style="margin:0 0 4px">${esc(r.material)}</h2><div class="small muted">${esc(r.discipline || '')} · ${esc(t(r.lead_class || ''))} · #${r.sn}</div>
      <div style="margin:10px 0"><span class="sb ${pst(r)[0]}">${t(pst(r)[1])}</span> ${r.approved ? `<span class="sb ok">${t('Material approved')}${r.apprDate ? ` <span class="ac">${fmt(r.apprDate)}</span>` : ''}</span>` : ''}</div>
      <div class="facts"><div><span>${t('LPO due by')}</span><b class="pl">${fmt(r.L.po_latest)}</b></div><div><span>${t('Latest delivery')}</span><b class="pl">${fmt(r.L.delivery_latest)}</b></div><div><span>${t('Required on site')}</span><b class="pl">${fmt(r.L.required_on_site)}</b></div></div>
      <div class="kv"><span>${t('LPO')}</span><b class="${r.po ? 'ac' : ''}">${r.po ? fmt(r.po) + (r.lpo ? ' · <span dir="ltr">' + esc(r.lpo.po_number) + '</span>' : '') + (r.poSrc === 'log' ? ' · ' + t('from log') : '') : '–'}</b>
        <span>${t('First delivery')}</span><b class="${r.del ? 'ac' : ''}">${r.del ? fmt(r.del) + (r.delSrc === 'log' ? ' · ' + t('from log') : r.delSrc === 'sub' ? ' · ' + t('from the subcontractor') : '') : '–'}</b>
        ${itemParties(r, D).length || r.L.supplier ? `<span>${t(itemParties(r, D).length > 1 ? 'Suppliers' : 'Supplier')}</span><b>${itemParties(r, D).length ? itemParties(r, D).map(p => esc(p.name)).join('<br>') : esc(r.L.supplier)}</b>` : ''}
        ${r.L.installation ? `<span>${t('For')}</span><b>${esc(r.L.installation)}</b>` : ''}
        <span>${t('P6 activities')}</span><b dir="ltr" style="font-size:12px">${esc([r.po_activity_id, r.fab_activity_id, r.del_activity_id].filter(Boolean).join(' · ') || '–')}</b>
        ${r.subs.length ? `<span>${t('Material submittal')}</span><b>${r.subs.map(s => `${esc(s.ref || s.description)} ${badge(s.status)}`).join('<br>')}</b>` : ''}</div>
      ${r.mism.length ? `<div class="warnline">${t('Differs from the submittal log:')}<br>${r.mism.join('<br>')}</div>` : ''}
      <div class="cardsec">${t('Quantities')}</div>${qtyBlock(r, D)}${bySupplier(r, D)}${boqSec(r, D)}
      ${(r.lpos.length || dn.length) && (can('po_dates') || can('delivery_notes')) ? `<button class="btn ghost block" id="pqty" style="margin-top:8px">${t('Enter quantities')}</button>` : ''}
      ${r.sc ? `<div class="card flat" style="margin-top:10px"><div class="small muted">${t(isSup(r.sc) ? 'Supplier' : 'Subcontract')}</div><b>${esc(r.sc.supplier || '')}</b> · <span dir="ltr">${esc(r.sc.po_number)}</span> · ${t(isSup(r.sc) ? 'agreement {d}' : 'awarded {d}', { d: fmt(r.sc.po_date) })}
        <p class="small muted" style="margin:6px 0 0">${t(isSup(r.sc) ? 'Covered by the supply agreement. Record the supplier’s status update (order and delivery dates), or upload his LPO / order if he gives one.' : 'The subcontractor orders this item. Record his status update (order and delivery dates), or upload his LPO if he gives one.')}</p>
        ${r.sub_updated_at ? `<div class="kv" style="margin-top:8px"><span>${t('Subcontractor update')}</span><b>${fmt(String(r.sub_updated_at).slice(0, 10))}</b>
          ${r.po_source === 'subcontractor' ? `<span>${t('Ordered')}</span><b>${fmt(r.po_date)}${r.po_number ? ' · <span dir="ltr">' + esc(r.po_number) + '</span>' : ''}</b>` : ''}
          ${r.sub_expected ? `<span>${t('Expected delivery')}</span><b>${fmt(r.sub_expected)}</b>` : ''}${r.sub_delivery ? `<span>${t('Delivered')}</span><b>${fmt(r.sub_delivery)}</b>` : ''}
          ${r.sub_note ? `<span>${t('Note')}</span><b>${esc(r.sub_note)}</b>` : ''}</div>` : ''}
        ${can('po_dates') ? `<button class="btn block" id="scu" style="margin-top:8px">${t(isSup(r.sc) ? 'Update status from the supplier' : 'Update status from the subcontractor')}</button><button class="btn ghost block" id="scl" style="margin-top:8px">${t(isSup(r.sc) ? 'Add the supplier’s LPO / order for this item' : 'Add the subcontractor’s LPO for this item')}</button>` : ''}</div>` : ''}
      ${r.lpos.map((l, k) => `<button class="btn ghost block" style="margin-top:${k ? 8 : 10}px" data-view="lpos|${esc(l.file_path)}|LPO ${esc(l.po_number)}">${t('View LPO')} <span dir="ltr">${esc(l.po_number)}</span> · ${fmt(l.po_date)}${lpoQ(l, r.id) ? ' · ' + fq(lpoQ(l, r.id).q, lpoQ(l, r.id).u) : ''}${k === 0 && r.lpos.length > 1 ? ' · ' + t('first LPO – used in reports') : ''}</button>${lpoNote(l, lpoQ(l, r.id)) ? `<div class="small muted" style="margin:4px 4px 0">${lpoNote(l, lpoQ(l, r.id))}</div>` : ''}`).join('')}
      ${r.psc ? `<div class="card flat" style="margin-top:10px"><div class="small muted">${t(noAg(r.psc) ? 'Active supplier' : isSup(r.psc) ? 'Planned supplier' : 'Planned subcontractor')}</div><b>${esc(r.psc.supplier || '')}</b><p class="small muted" style="margin:6px 0 0">${t('Agreement not signed yet – the item keeps its normal status until the signed agreement is uploaded on the card.')}</p></div>` : ''}
      ${can('po_dates') && D.lpos.some(x => isSC(x)) && (!r.psc || canPlan()) ? `<div class="field" style="margin-top:12px"><label>${t('Under subcontract / supplier')}</label><select class="input" id="scmv"><option value="">${t('Not under a subcontract')}</option>${D.lpos.filter(x => isSC(x) && (!x.planned || canPlan())).sort((a, b) => byName(a.supplier, b.supplier)).map(x => `<option value="${x.id}" ${cardOf(r)?.id === x.id ? 'selected' : ''}>${esc(x.supplier || '')} · ${x.planned ? t('Planned') : esc(x.po_number)}</option>`).join('')}</select></div>` : ''}
      ${r.added_by ? `<p class="small muted" style="margin-top:10px">${t('Added from the LPO form (not in the baseline list).')}</p>${mine(r.added_by) && !r.lpos.length ? `<button class="btn ghost block" id="pdel" style="color:var(--late)">${t('Delete this item')}</button>` : ''}` : ''}
      ${dn.length ? `<div class="small muted" style="margin:12px 2px 4px">${t('Delivery notes')}</div><div class="list">${dn.slice().sort((a, b) => a.received_date < b.received_date ? -1 : 1).map((d, k) => dnRow(d, D.rows, k === 0 && dn.length > 1)).join('')}</div>` : ''}
      ${can('delivery_notes') ? `<button class="btn ghost block" style="margin-top:8px" id="pdn">${I.truck} ${t('Add delivery note for this item')}</button>` : ''}`,
      (el, close) => { $$('[data-open]', el).forEach(b => b.onclick = () => { const [bk, p] = b.dataset.open.split('|'); openFile(bk, p); }); bindViews(el);
        if ($('#pqty', el)) $('#pqty', el).onclick = () => { close(); qtySheet(r, D); };
        if ($('#pback', el)) $('#pback', el).onclick = () => { close(); setTimeout(back.go, 220); };
        $$('[data-dn]', el).forEach(b => b.onclick = () => { close(); dnSheet(D.dns.find(x => String(x.id) === b.dataset.dn), D); });
        if ($('#pdn', el)) $('#pdn', el).onclick = () => { close(); dnForm(D, { item: r.id }); };
        if ($('#scu', el)) $('#scu', el).onclick = () => { close(); subStatus(r); };
        if ($('#scmv', el)) $('#scmv', el).onchange = async e => { const to = +e.target.value || null; try { await api.moveItemSubcontract(r, D.lpos.find(x => x.id === cardOf(r)?.id) || null, D.lpos.find(x => x.id === to) || null); toast(t('Saved')); close(); quiet(renderProcurement); } catch (err) { toast(err.message, true); } };
        if ($('#scl', el)) $('#scl', el).onclick = () => { close(); lpoForm(D, { item: r.id, supplier: r.sc.supplier, parent: r.sc.id }); };
        if ($('#pdel', el)) $('#pdel', el).onclick = async () => { if (!confirm(t('Delete "{n}" from the procurement list?', { n: r.material }))) return;
          try { await api.delProcItem(r.id); toast(t('Deleted')); close(); quiet(renderProcurement); } catch (err) { toast(err.message, true); } }; });
  }

  const supKey = x => String(x || '').toLowerCase().replace(/\b(l\.?l\.?c|sole|co|est|fze|fzc|trading)\b/g, '').replace(/[^a-z0-9\u0600-\u06ff]/g, '');
  const itemRow = (r, inGroup) => { const gk = typeof inGroup === 'string' ? inGroup : null, gl = gk && S.memo?.proc ? (r.lpos || []).filter(l => grpKey(l, S.memo.proc) === gk) : [], po = gl[0]?.po_date || r.po;
    return `<div class="item" data-r="${r.id}" style="cursor:pointer"><div class="main"><div class="nm">${ndot(procNew(r, S.memo?.proc))}${esc(r.material)}</div>
      <div class="meta">${inGroup ? '' : esc(t(r.disc || r.discipline || '')) + (r.longLead ? ' · <b>' + t('Long lead') + '</b>' : '') + ' · '}${po ? `<span class="ac">${t('LPO {d}', { d: fmt(po) })}</span>` : r.L.po_latest ? `<span class="pl">${t('LPO due by {d}', { d: fmt(r.L.po_latest) })}</span>` : ''}${r.del ? ' · <span class="ac">' + t(r.state === 'part' ? 'first delivery {d}' : 'delivered {d}', { d: fmt(r.del) }) + '</span>' : r.po && (r.sub_expected || r.L.delivery_latest) ? ' · <span class="pl">' + t('delivery by {d}', { d: fmt(r.sub_expected || r.L.delivery_latest) }) + '</span>' : ''}${!inGroup && r.sc ? ' · ' + t('Subcontract') + ': ' + esc(r.sc.supplier || '') : ''}${!inGroup && r.psc ? ' · ' + t(noAg(r.psc) ? 'Supplier: {n}' : 'Planned: {n}', { n: esc(r.psc.supplier || '') }) : ''}</div>
      ${r.stale ? `<div class="small" style="color:var(--warn);font-weight:700">${t('No update from the subcontractor for {n} days', { n: r.stale })}</div>` : ''}${S.memo?.proc ? qtyLine(r, S.memo.proc, gk) : ''}</div>
      <div style="text-align:end"><span class="sb ${pst(r)[0]}">${t(pst(r)[1])}</span>${r.mism.length ? `<div class="small" style="color:var(--warn);font-weight:700">${t('Differs from log')}</div>` : ''}</div></div>`; };
  const grpKey = (l, D) => { const sc = isSC(l) ? l : D.lpos.find(x => x.id === l.parent_id && isSC(x)) || (l.supplier && D.lpos.find(x => noAg(x) && supKey(x.supplier) === supKey(l.supplier))); return sc ? 'sc' + sc.id : 's' + supKey(l.supplier); };
  // delivery notes go to the card of the supplier / subcontractor of their item, else to the card with the same supplier name, else to a card of their own
  function dnAttach(groups, D) {
    const extra = new Map();
    D.dns.slice().sort((a, b) => a.received_date < b.received_date ? -1 : 1).forEach(d => {
      // 2.10.1: an item ordered from several suppliers – the note goes to the supplier of its LPO reference (else its supplier name), not to the first card holding the item
      const ri = d.procurement_item_id ? D.rows.find(x => x.id === d.procurement_item_id) : null, dk = ri ? dnKey(d, ri, D) : null;
      let g = dk ? groups.find(x => x.k === dk) : null;
      if (!g && d.procurement_item_id) g = groups.find(x => x.items.some(r => r.id === d.procurement_item_id));
      if (!g && d.supplier) g = groups.find(x => supKey(x.name) === supKey(d.supplier));
      if (!g) { const k = 'd' + (supKey(d.supplier) || 'none'); if (!extra.has(k)) extra.set(k, { k, name: d.supplier || t('No supplier'), rows: [], lp: [], items: [], dn: [], last: '' }); g = extra.get(k); }
      g.dn.push(d); if (d.received_date > (g.last || '')) g.last = d.received_date;
      if (d.procurement_item_id && !g.items.some(r => r.id === d.procurement_item_id)) { const r = D.rows.find(x => x.id === d.procurement_item_id); if (r) g.items.push(r); }
    });
    return groups.concat([...extra.values()]);
  }
  const dnGroupsCount = D => { const keys = new Set(D.lpos.map(l => grpKey(l, D))); D.dns.forEach(d => { const r = D.rows.find(x => x.id === d.procurement_item_id), l = r && (r.sc || r.lpos?.[0]);
    keys.add(l ? grpKey(l, D) : D.lpos.some(x => supKey(x.supplier) === supKey(d.supplier)) ? 's' + supKey(d.supplier) : 'd' + (supKey(d.supplier) || 'none')); }); return keys.size; };
  const dnRow = (d, R, first) => `<div class="item" data-dn="${d.id}" style="cursor:pointer"><div class="main"><div class="nm">${ndot(isNew('dn', d.id))}<span dir="ltr">${/^\s*DN/i.test(d.dn_number || '') ? esc(d.dn_number) : 'DN ' + esc(d.dn_number || '–')}</span> <span class="badge">${t(d.record_only ? 'Record only' : 'Delivery note')}</span>${first ? ` <span class="badge ok">${t('first')}</span>` : ''}</div>
      <div class="meta">${t('Received {d}', { d: fmt(d.received_date) })}${d.record_only ? '' : ' · ' + esc(R.find(r => r.id === d.procurement_item_id)?.material || '–')}${d.order_ref ? ' · <span dir="ltr">' + esc(d.order_ref) + '</span>' : ''}${d.qty != null ? ' · ' + fq(d.qty, d.unit) : ''}</div></div><span class="chev">›</span></div>`;
  // ---- sorting (2.8.6): most urgent first, by the date that matters for the item's stage
  const PRANK = { polate: 0, dlate: 1, podue: 2, sub: 3, po: 4, part: 5, appr: 6, await: 7, delivered: 8 };
  const PSEC = ['polate', 'dlate', 'podue', 'sub', 'po', 'part', 'appr', 'await', 'delivered'];
  const keyDate = r => ['delivered', 'part'].includes(r.state) ? r.del || '' : ['po', 'dlate'].includes(r.state) ? r.L.delivery_latest || '9999' : r.L.po_latest || '9999';   // LPO needed by, else delivery due
  const byUrgency = (a, b) => (PRANK[a.state] - PRANK[b.state]) || (['delivered', 'part'].includes(a.state) ? (keyDate(b) < keyDate(a) ? -1 : 1) : (keyDate(a) < keyDate(b) ? -1 : keyDate(a) > keyDate(b) ? 1 : 0)) || (!!b.stale - !!a.stale) || a.material.localeCompare(b.material);
  const MONL = d => { if (!d || d === '9999') return t('No date in the log'); const x = new Date(d + 'T00:00:00'); return x.toLocaleDateString(isAr() ? 'ar-AE-u-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' }); };
  function sortedItems(list, mode) {
    const sec = (label, rows, cls = '') => `<div class="lsec ${cls}"><span>${esc(label)}</span><b>${rows.length}</b></div>${rows.map(r => itemRow(r)).join('')}`;
    if (mode === 'az') return list.slice().sort((a, b) => a.material.localeCompare(b.material)).map(r => itemRow(r)).join('');
    if (mode === 'disc') { const G = {}; list.forEach(r => (G[t(r.disc || r.discipline || 'Other')] = G[t(r.disc || r.discipline || 'Other')] || []).push(r));
      return Object.keys(G).sort().map(k => sec(t(k), G[k].sort(byUrgency))).join(''); }
    if (mode === 'date') { const open = list.filter(r => !['delivered', 'part'].includes(r.state)).sort((a, b) => keyDate(a) < keyDate(b) ? -1 : keyDate(a) > keyDate(b) ? 1 : byUrgency(a, b)), G = [];
      open.forEach(r => { const k = keyDate(r) === '9999' ? '9999' : keyDate(r).slice(0, 7), past = keyDate(r) !== '9999' && keyDate(r) < today(); const id = past ? 'past' : k; let g = G.find(x => x.id === id); if (!g) G.push(g = { id, label: past ? t('Date already passed') : MONL(k === '9999' ? k : k + '-01'), rows: [], cls: past ? 'bad' : '' }); g.rows.push(r); });
      const dl = list.filter(r => r.state === 'delivered').sort(byUrgency);
      const pt = list.filter(r => r.state === 'part').sort(byUrgency);
      return G.map(g => sec(g.label, g.rows, g.cls)).join('') + (pt.length ? sec(t('Partly delivered'), pt, 'warn') : '') + (dl.length ? sec(t('Delivered'), dl, 'ok') : ''); }
    return PSEC.map(k => { const rows = list.filter(r => r.state === k).sort(byUrgency); if (!rows.length) return '';
      const lab = k === 'sub' ? 'Under subcontract / supplier – order pending' : k === 'po' ? 'Ordered – awaiting delivery' : PST[k][1];
      return sec(t(lab), rows, ['polate', 'dlate'].includes(k) ? 'bad' : ['podue', 'part'].includes(k) ? 'warn' : k === 'delivered' ? 'ok' : ''); }).join('');
  }
  let cardNewN = 0;
  const procNew = (r, D) => isNew('item', r.id) || (r.lpos || []).some(l => isNew('lpo', l.id)) || (D?.dns || []).some(d => d.procurement_item_id === r.id && isNew('dn', d.id)) || (r.sc && isNew('lpo', r.sc.id));
  const PK = ['lpo', 'dn', 'item', 'sup'];
  const grpScore = g => g.items.filter(r => ['polate', 'dlate'].includes(r.state)).length * 100 + g.items.filter(r => r.stale).length * 10 + g.items.filter(r => !r.po && !r.del).length;
  // Suppliers & subcontracts: one collapsible card per supplier / subcontractor
  function lpoGroups(D, R, P) {
    const G = new Map();
    D.lpos.forEach(l => { const k = grpKey(l, D); if (!G.has(k)) G.set(k, { k, rows: [] }); G.get(k).rows.push(l); });
    let groups = [...G.values()].map(g => { g.sc = g.rows.find(l => isSC(l)); g.lp = g.rows.filter(l => !isSC(l)).sort((a, b) => a.po_date < b.po_date ? -1 : 1);
      g.name = (g.sc || g.lp[0]).supplier || t('No supplier'); g.last = g.rows.reduce((m, l) => l.po_date > m ? l.po_date : m, '');
      g.items = g.sc ? R.filter(r => cardOf(r)?.id === g.sc.id || (noAg(g.sc) && g.lp.some(l => (l.item_ids || []).includes(r.id)))) : R.filter(r => g.lp.some(l => (l.item_ids || []).includes(r.id))); g.dn = []; return g; });
    groups = dnAttach(groups, D); groups.forEach(g => { g.items = g.items.map(r => partyRow(r, D, g.k)).sort((P.ci || 'az') === 'az' ? byMat : byUrgency); }); D.groups = groups;
    const gs = P.gs || 'att';
    groups.sort(gs === 'az' ? (a, b) => a.name.localeCompare(b.name) : gs === 'last' ? (a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) : (a, b) => (grpScore(b) - grpScore(a)) || !!b.sc - !!a.sc || (a.last < b.last ? 1 : -1));
    const sortRow = `<div class="chips" style="margin:0 0 10px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('Sort:')}</span>${[['att', 'Needs attention first'], ['last', 'Latest activity'], ['az', 'A–Z']].map(([k, l]) => `<button class="chip ${gs === k ? 'on' : ''}" data-gs="${k}">${t(l)}</button>`).join('')}</div><div class="chips" style="margin:0 0 10px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('Items in a card:')}</span>${[['az', 'A–Z'], ['urg', 'Priority']].map(([k, l]) => `<button class="chip ${(P.ci || 'az') === k ? 'on' : ''}" data-ci="${k}">${t(l)}</button>`).join('')}</div>`;
    const docRow = (l, first) => `<div class="item" data-lpo="${l.id}" style="cursor:pointer"><div class="main"><div class="nm">${ndot(isNew('lpo', l.id))}${noAg(l) ? `<span class="badge ok">${t('Active')}</span> ${t('No agreement')}` : l.planned ? `<span class="badge warn">${t('Planned')}</span> ${t('Agreement not uploaded yet')}` : `<span dir="ltr">${esc(l.po_number)}</span>`} <span class="badge">${t(DOCT[l.doc_type || 'lpo'])}</span>${first ? ` <span class="badge">${t('first')}</span>` : ''}</div>
      <div class="meta">${fmt(l.po_date)}${isSC(l) ? '' : ' · ' + ((l.item_ids || []).map(id => R.find(r => r.id === id)?.material).filter(Boolean).map(esc).join(', ') || '–')}</div></div><span class="chev">›</span></div>`;
    return sortRow + groups.map(g => { const open = P.open?.[g.k] ?? false, pend = g.items.filter(r => !r.po && !r.del).length, stale = g.items.filter(r => r.stale).length;
      return `<details class="card" data-g="${g.k}" ${open ? 'open' : ''} style="padding:0;margin-bottom:10px;overflow:hidden">
        <summary style="padding:12px 14px;cursor:pointer;list-style:none;display:flex;gap:10px;align-items:center"><div style="flex:1;min-width:0"><div style="font-weight:700">${ndot(g.rows.some(l => isNew('lpo', l.id)) || g.dn.some(d => isNew('dn', d.id)) || g.items.some(r => procNew(r, D)) || isNew('sup', supKey(g.name)))}${esc(g.name)}${g.sc ? ` <span class="badge">${t(DOCT[g.sc.doc_type])}</span>${noAg(g.sc) ? ` <span class="badge ok">${t('Active')}</span>` : g.sc.planned ? ` <span class="badge warn">${t('Planned')}</span>` : ''}` : ''}</div>
          <div class="small muted">${t('{n} LPO(s)', { n: g.lp.length })} · ${t('{n} DN(s)', { n: g.dn.length })} · ${t('{n} item(s)', { n: g.items.length })}${g.lp[0] ? ' · ' + t('first LPO {d}', { d: fmt(g.lp[0].po_date) }) : g.sc ? ' · ' + (noAg(g.sc) ? t('active, no agreement') : g.sc.planned ? t('agreement not signed yet') : t(isSup(g.sc) ? 'agreement {d}' : 'awarded {d}', { d: fmt(g.sc.po_date) })) : ''}${pend && g.sc ? ' · <b>' + t('{n} not ordered yet', { n: pend }) + '</b>' : ''}${stale ? ' · <b style="color:var(--warn)">' + t('{n} without update 14+ days', { n: stale }) + '</b>' : ''}</div></div><span class="chev" style="transition:transform .2s">⌄</span></summary>
        <div style="padding:0 6px 8px">
          ${g.sc ? `<div class="small muted" style="margin:4px 8px">${t(isSup(g.sc) ? 'Supply agreement' : 'Subcontract')}</div><div class="list">${docRow(g.sc)}</div>` : ''}
          ${g.sc && g.items.length ? `<div class="small muted" style="margin:10px 8px 4px">${t('Items')}</div><div class="list">${g.items.map(r => itemRow(r, g.k)).join('')}</div>` : ''}
          ${!g.sc && g.items.length ? `<div class="small muted" style="margin:10px 8px 4px">${t('Items')}</div><div class="list">${g.items.map(r => itemRow(r, g.k)).join('')}</div>` : ''}
          ${g.lp.length ? `<div class="small muted" style="margin:10px 8px 4px">${t('LPOs')}</div><div class="list">${g.lp.map((l, k) => docRow(l, k === 0 && g.lp.length > 1)).join('')}</div>` : ''}
          ${g.dn.length ? `<div class="small muted" style="margin:10px 8px 4px">${t('Delivery notes')}</div><div class="list">${g.dn.map((d, k) => dnRow(d, R, k === 0 && g.dn.length > 1)).join('')}</div>` : ''}
          ${can('delivery_notes') ? `<button class="btn ghost block" style="margin-top:8px" data-adddn="${esc(g.name)}">${I.truck} ${t('Add delivery note')}</button>` : ''}
          <button class="btn block" style="margin-top:8px" data-card="${g.k}">${t(g.sc && !isSup(g.sc) ? 'Subcontractor card' : 'Supplier card')}</button>
          ${g.sc && (g.sc.planned ? canPlan() : can('po_dates')) ? `<button class="btn ghost block" style="margin-top:8px" data-org="${g.sc.id}">${t('Organise items and LPOs')}</button>` : ''}
        </div></details>`; }).join('');
  }

  // ---- quantities (2.9.0): ordered = sum of the item's quantities on its LPOs; delivered = sum of its delivery notes; BOQ quantity fed later from the BOQ section
  const UNITS = ['m²', 'm³', 'LM', 'm', 'nos', 'ton', 'kg', 'set', 'lot', 'roll', 'bag', 'L'];
  const unitList = () => `<datalist id="unitl">${UNITS.map(u => `<option value="${u}">`).join('')}</datalist>`;
  const numF = v => { v = String(v ?? '').replace(/[, ]/g, ''); return v !== '' && !isNaN(+v) ? +v : null; };
  const fq = (n, u) => n == null ? '–' : `${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}${u ? ' ' + esc(u) : ''}`;
  const lpoQ = (l, id) => l?.details?.qty?.[id] || null;
  // 2.29.1: a reference read off a form sometimes carries the labels printed beside it ("# Date PO20261129-9") – keep the reference only
  const cleanRef = s => String(s || '').replace(/^(?:\s*(?:[#:]|date\b|ref\.?(?=[\s:#])|no\.?(?=[\s:#])|number\b|purchase order\b|lpo(?=[\s:#])))+\s*/i, '').trim() || String(s || '').trim();
  // 2.29.0: an LPO shared with another project. q = this project's quantity (the one used in every total), t = quantity on the LPO, o = the other project
  const nzq = v => v === '' || v == null || isNaN(+String(v).replace(/[, ]/g, '')) ? null : +String(v).replace(/[, ]/g, '');
  const lpoShared = x => !!x && ((nzq(x.t) != null && nzq(x.t) !== nzq(x.q)) || !!String(x.o || '').trim());
  const shareTxt = x => !lpoShared(x) ? '' : nzq(x.t) != null && nzq(x.q) != null && nzq(x.t) !== nzq(x.q) ? t('{a} of {b} for this project', { a: fq(nzq(x.q)), b: fq(nzq(x.t), x.u) }) + (String(x.o || '').trim() ? ' · ' + t('{a} to {p}', { a: fq(nzq(x.t) - nzq(x.q), x.u), p: esc(String(x.o).trim()) }) : '') : t('shared with {p}', { p: esc(String(x.o || '').trim()) });
  const shareRow = (x, at) => `<details class="fdet shr" style="margin:2px 0 8px" ${lpoShared(x) ? 'open' : ''}><summary class="small" style="padding:6px 0;font-weight:600">${t('Shared with another project')}</summary><div class="qrow"><div class="small" style="flex:1;min-width:0">${t('Quantity on the LPO')}</div><input class="input sm" ${at('t')} inputmode="decimal" dir="ltr" placeholder="${t('Total')}" value="${esc(x?.t ?? '')}" style="width:86px"><input class="input sm" ${at('o')} placeholder="${t('Other project')}" value="${esc(x?.o || '')}" style="width:86px"></div><p class="small muted" style="margin:0 0 8px">${t('The quantity above is this project’s share. It is the one counted in Ordered and Left to deliver.')}</p></details>`;
  const shareVal = (v, tt, o) => { tt = nzq(tt); o = String(o || '').trim(); return { ...(tt != null && tt !== v ? { t: tt } : {}), ...(o ? { o } : {}) }; };
  const lpoNote = (l, x) => [shareTxt(x), l.remarks ? esc(l.remarks) : ''].filter(Boolean).join(' · ');
  // 2.9.9: an item can be ordered from several suppliers – in a supplier / subcontractor card only that party's LPOs and delivery notes count
  const dnKey = (d, r, D) => { const ls = r.lpos || [], ref = squashRef(d.order_ref);
    const l = (ref && ls.find(x => squashRef(x.po_number) === ref)) || (d.supplier && ls.find(x => supKey(x.supplier) === supKey(d.supplier)));
    return l ? grpKey(l, D) : r.sc ? 'sc' + r.sc.id : ls[0] ? grpKey(ls[0], D) : null; };
  const itemParties = (r, D) => { const m = new Map(); (r.lpos || []).forEach(l => { const k = grpKey(l, D); if (!m.has(k)) m.set(k, { k, name: (isSC(l) ? l : D.lpos.find(x => x.id === l.parent_id && isSC(x)) || l).supplier || t('No supplier') }); }); return [...m.values()]; };
  // 2.32.0: the same for the status and the dates: in a card, the LPO date, the delivery and the status are that party's own (before: the item's first delivery from any supplier)
  function partyRow(r, D, key) {
    const ps = key && D ? itemParties(r, D) : []; if (!ps.length || (ps.length === 1 && ps[0].k === key) || !/^s/.test(key)) return r;
    const q = qtyOf(r, D, key), min = a => a.filter(Boolean).sort()[0] || null, own = r.sc && key === 'sc' + r.sc.id;
    const po = min(q.ol.map(x => x.l.po_date)) || (own && r.po_source === 'subcontractor' ? r.po_date : null), del = min(q.dl.map(d => d.received_date)) || (own && r.sub_delivery) || null;
    const state = del ? (partOf(q) ? 'part' : 'delivered') : po ? (r.state === 'dlate' ? 'dlate' : 'po') : own ? 'sub' : ['delivered', 'part'].includes(r.state) ? 'appr' : r.state;
    return { ...r, po, del, delSrc: del ? 'app' : null, state, mism: [], party: key };
  }
  // 2.60.0: something has arrived, but less than what was ordered (without LPO quantities: less than the BOQ). Only when every note has a quantity and the units agree; within 5 % counts as complete
  function partOf(q, all) { if (!q.dl.length || !q.delAll || q.mixed) return false; const [w, u] = q.ord != null ? (q.ordAll ? [q.ord, q.ou] : [null]) : all && q.boq != null ? [q.boq, q.bu] : [null]; return w > 0 && (!u || !q.du || unitK(u) === unitK(q.du)) && q.del < w * 0.95; }
  function qtyOf(r, D, key) {
    const ol = (r.lpos || []).filter(l => !key || grpKey(l, D) === key).map(l => ({ l, q: lpoQ(l, r.id) })), dl = D.dns.filter(d => d.procurement_item_id === r.id && (!key || dnKey(d, r, D) === key));
    const sum = a => a.length ? a.reduce((s, x) => s + x, 0) : null;
    const oq = ol.filter(x => x.q?.q != null), dq = dl.filter(d => d.qty != null);
    const un = a => [...new Map(a.filter(Boolean).map(u => [unitK(u), u])).values()], ou = un(oq.map(x => x.q.u)), du = un(dq.map(d => d.unit));
    return { ol, dl, ord: sum(oq.map(x => +x.q.q)), ou: ou.join(' / '), ordAll: oq.length === ol.length, del: sum(dq.map(d => +d.qty)), du: du.join(' / '), delAll: dq.length === dl.length,
      boq: r.boq_qty ?? null, bu: r.boq_unit || '', boqN: (r.boqL || []).length, mixed: ou.length > 1 || du.length > 1 };
  }
  const qtyLine = (r, D, key) => { const q = qtyOf(r, D, key); if (q.ord == null && q.del == null && q.boq == null) return '';
    return `<div class="small qline">${q.boq != null ? `${t('BOQ')} <b class="pl">${fq(q.boq, q.bu)}</b> · ` : ''}${t('Ordered')} <b class="ac">${fq(q.ord, q.ou)}</b> · ${t('Delivered')} <b class="ac">${fq(q.del, q.du)}</b></div>`; };
  // quantities block of an item: BOQ (waiting for the BOQ section), ordered, delivered, balances
  function qtyBlock(r, D) {
    const q = qtyOf(r, D), same = (a, b) => !a || !b || a === b;
    const bal = (a, b, ua, ub) => a != null && b != null && same(ua, ub) ? fq(a - b, ua || ub) : '–';
    return `<div class="qgrid"><div><span>${t('BOQ quantity')}</span><b class="pl">${q.boq != null ? fq(q.boq, q.bu) : `<i class="muted">${t(q.boqN ? 'See the BOQ lines' : 'Not linked to the BOQ')}</i>`}</b></div>
      <div><span>${t('Ordered')}</span><b class="ac">${fq(q.ord, q.ou)}</b>${q.ol.length && !q.ordAll ? `<em>${t('{a} of {n} LPOs have a quantity', { a: q.ol.filter(x => x.q?.q != null).length, n: q.ol.length })}</em>` : ''}${q.ol.filter(x => lpoShared(x.q)).map(x => `<em>${shareTxt(x.q)}</em>`).join('')}</div>
      <div><span>${t('Delivered')}</span><b class="ac">${fq(q.del, q.du)}</b>${q.dl.length && !q.delAll ? `<em>${t('{a} of {n} DNs have a quantity', { a: q.dl.filter(d => d.qty != null).length, n: q.dl.length })}</em>` : ''}</div>
      <div><span>${t('Left to order')}</span><b>${bal(q.boq, q.ord, q.bu, q.ou)}</b></div><div><span>${t('Left to deliver')}</span><b>${bal(q.ord, q.del, q.ou, q.du)}</b></div></div>
      ${q.mixed ? `<div class="warnline">${t('Different units are used for this item – totals may not add up. Check the units.')}</div>` : ''}`;
  }
  // ---- 2.11.0: BOQ ----
  const canBoqQty = () => isAdmin() || can('boq_edit');
  // 2.15.1: an edited line keeps its Rev.04 rate (per the original unit) and also shows the converted rate = amount ÷ new quantity
  const boqConv = b => b.edited_at && +b.qty > 0 && b.amount != null && (b.orig_unit !== b.unit || +b.orig_qty !== +b.qty) ? +b.amount / +b.qty : null;
  const rateTxt = v => Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const boqRow = (b, extra = '') => `<div class="bqr"><div class="bqh"><b dir="ltr">${esc(b.ref || '')}</b><span>${esc(b.descr || b.section || '')}</span></div><div class="bqm"><span>${t('Bill {n}', { n: b.bill })}${b.section ? ' · ' + esc(b.section) : ''}</span><span class="pl">${b.qty != null ? fq(+b.qty, b.unit) : esc(b.unit || '')}${b.edited_at ? ` <em class="badge warn" title="${t('Edited')}">${t('Edited')}</em>` : ''}</span>${b.rate != null ? `<span>${t('Rate')} ${rateTxt(b.rate)}${boqConv(b) != null ? ' /' + esc(b.orig_unit || '') : ''}</span>` : ''}${boqConv(b) != null ? `<span>${t('Converted rate')} ${rateTxt(boqConv(b))} /${esc(b.unit || '')}</span>` : ''}<b>${aed(b.amount)}</b></div>${extra}</div>`;
  function boqSec(r, D) {
    if (!D.boq?.length) return '';
    const L = r.boqL || [], tot = L.reduce((a, b) => a + (+b.amount || 0), 0);
    return `<div class="cardsec">${t('BOQ')}${L.length ? ` <span class="muted small">${L.length} ${t('line(s)')} · ${aed(tot)}</span>` : ''}</div>
      ${L.length ? L.map(b => boqRow(b)).join('') : `<p class="small muted" style="margin:0 0 6px">${t('Not linked to any BOQ line yet.')}</p>`}
      ${canEditLpo() ? `<button class="btn ghost block" data-bql="${r.id}" style="margin-top:6px">${t(L.length ? 'Change BOQ links' : 'Link BOQ lines')}</button>` : ''}`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-bql]'); if (!b) return; const D = S.memo?.proc || S.boqD, r = D?.rows.find(x => String(x.id) === b.dataset.bql); if (!r) return;
    b.closest('.sheet-bg')?.remove(); boqPick(r, D); });
  function boqPick(r, D) {
    const pick = new Set((r.boqL || []).map(b => b.id)), F = { q: '', bill: 0 };
    const other = {}; (D.bl || []).forEach(x => { if (x.item_id !== r.id) (other[x.boq_id] = other[x.boq_id] || []).push(D.rows.find(y => y.id === x.item_id)?.material); });
    const bills = [...new Map(D.boq.map(b => [b.bill, b.bill_name])).entries()];
    sheet(`<h2 style="margin:0 0 4px">${t('BOQ lines for {n}', { n: esc(r.material) })}</h2><div class="small muted">${t('Tick the BOQ lines this item covers. Its BOQ quantity is their total when they share one unit.')}</div>
      <input class="input" id="bpq" data-nodraft placeholder="${t('Search BOQ description or ref')}" style="margin:10px 0 6px">
      <div class="chips" id="bpb" style="flex-wrap:wrap"><button class="chip on" data-b="0">${t('All bills')}</button>${bills.map(([n, nm]) => `<button class="chip" data-b="${n}">${n} ${esc(nm)}</button>`).join('')}</div>
      <div class="small" id="bpc" style="margin:6px 0"></div><div id="bpl" class="bql"></div>
      <button class="btn block" id="bpgo" style="margin-top:10px">${t('Save')}</button>`, (el, close) => { el.guard = true;
      const draw = () => { const q = F.q.toLowerCase(), L = D.boq.filter(b => (!F.bill || b.bill === F.bill) && (!q || `${b.ref} ${b.descr} ${b.section} ${b.bill_name}`.toLowerCase().includes(q)));
        L.sort((a, b) => (pick.has(b.id) - pick.has(a.id)) || a.sort - b.sort);
        $('#bpc', el).textContent = t('{n} ticked', { n: pick.size }) + ' · ' + t('{n} shown', { n: L.length });
        $('#bpl', el).innerHTML = L.slice(0, 250).map(b => `<label class="bqpick"><input type="checkbox" value="${b.id}" ${pick.has(b.id) ? 'checked' : ''}>${boqRow(b, other[b.id] ? `<div class="small muted">${t('Also linked to: {n}', { n: esc(other[b.id].filter(Boolean).join(', ')) })}</div>` : '')}</label>`).join('') || `<div class="empty">${t('No BOQ line matches.')}</div>`;
        $$('#bpl input', el).forEach(c => c.onchange = () => { c.checked ? pick.add(+c.value) : pick.delete(+c.value); $('#bpc', el).textContent = t('{n} ticked', { n: pick.size }) + ' · ' + t('{n} shown', { n: L.length }); el.touch(); }); };
      draw();
      $('#bpq', el).oninput = e => { F.q = e.target.value; draw(); };
      $$('#bpb [data-b]', el).forEach(c => c.onclick = () => { F.bill = +c.dataset.b; $$('#bpb [data-b]', el).forEach(x => x.classList.toggle('on', x === c)); draw(); });
      $('#bpgo', el).onclick = async () => { const b = $('#bpgo', el); b.disabled = true;
        try { await api.setBoqLinks(S.project.id, r.id, [...pick]); toast(t('BOQ links saved')); close(); S.memo.proc = null; S.boqD = null;
          const h = location.hash.split('?')[0]; if (routes[h]) quiet(routes[h]); } catch (err) { toast(err.message, true); b.disabled = false; } };
    });
  }
  // 2.39.0 (Amer 25-Dec): BOQ line -> programme activities and objects of the 3D model
  async function boqMapFill(b, el, close) { const box = $('#bqmap', el), pid = S.project.id; if (!box || !api.boqMap) return;
    try { if (!S.memo.bmap || S.memo.bmap.pid !== pid) S.memo.bmap = { pid, m: await api.boqMap(pid) }; const M = S.memo.bmap.m, x = M && M.ln && M.ln[b.id]; if (!x || !box.isConnected) return;
      const acts = await loadActs(), A = new Map(acts.map(a => [a.activity_id, a])), L = (x.a || []).map(c => A.get(c)).filter(Boolean), one = a => { const k = a.done ? 'done' : a.started ? 'prog' : 'ns', s = a.entry?.act_start || a.act_start, f = a.entry?.act_finish || a.act_finish;
        return `<div class="m3act"><div><b dir="ltr">${esc(a.activity_id)}</b> <span class="m3st ${k}">${t(a.done ? 'Complete' : a.started ? 'In progress' : 'Not started')}${a.started && !a.done ? ` \u2066${a.pct}%\u2069` : ''}</span></div><div class="small" dir="ltr">${esc(a.name)}</div><div class="small muted">${t('Start')}: ${fmt(s || a.bl_start)}${s ? '' : ` (${t('planned')})`} · ${t('Finish')}: ${fmt(f || a.bl_finish)}${f ? '' : ` (${t('planned')})`}</div></div>`; };
      if (!box.isConnected) return;
      box.innerHTML = (L.length ? `<div class="cardsec">${t('Programme activities')} <span class="muted small">${L.length}</span></div>${x.p ? `<div class="small muted">${t('Linked by trade: the baseline gives this bill as a total only.')}</div>` : ''}${L.slice(0, 4).map(one).join('')}${L.length > 4 ? `<details><summary class="small" style="cursor:pointer;padding:6px 0">${t('Show {n} more', { n: L.length - 4 })}</summary>${L.slice(4).map(one).join('')}</details>` : ''}` : '')
        + `<div class="cardsec">${t('3D model')}</div>` + (x.n ? `<div class="small">${(x.o || []).map(([n, c]) => `${t(n)} <b>\u2066× ${c}\u2069</b>`).join(' · ')}</div>${x.s ? `<div class="small muted">${t('The model does not separate these objects from the other BOQ items of the same kind.')}</div>` : ''}<button class="btn ghost block" id="bq3d" style="margin-top:8px">${t('Show {n} objects in 3D', { n: x.n })}</button>` : `<p class="small muted">${t('No object of this item in the 3D model.')}</p>`);
      const g = $('#bq3d', box); if (g) g.onclick = () => { S.m3foc = { id: b.id, ref: b.ref || '', label: (b.descr || b.section || '').slice(0, 70) }; el.guard = false; $$('.sheet-bg').forEach(z => z.remove()); if (location.hash.split('?')[0] === '#/model') renderModel(); else location.hash = '#/model'; };
    } catch (e) { console.warn('boqmap', e); } }
  function boqLineSheet(b, D) {
    const linked = new Set((D.bl || []).filter(x => x.boq_id === b.id).map(x => x.item_id)), ed = canEditLpo();
    const items = D.rows.slice().sort((a, c) => (linked.has(c.id) - linked.has(a.id)) || a.sn - c.sn);
    sheet(`<h2 style="margin:0 0 4px" dir="ltr">${esc(b.ref || '')}</h2><div class="small muted">${t('Bill {n}', { n: b.bill })} – ${esc(b.bill_name)}${b.section ? ' · ' + esc(b.section) : ''}</div>
      <p style="margin:10px 0">${esc(b.descr || '')}</p>
      <div class="kv">${kvi('Quantity', b.qty != null ? `<span class="pl">${fq(+b.qty, b.unit)}</span>` : esc(b.unit || '–'))}${boqConv(b) != null ? `${kvi(t('Rate (Rev.04, per {u})', { u: b.orig_unit || '–' }), b.rate != null ? rateTxt(b.rate) : '–')}${kvi(t('Converted rate (per {u})', { u: b.unit || '–' }), rateTxt(boqConv(b)))}` : kvi('Rate', b.rate != null ? rateTxt(b.rate) : '–')}${kvi('Amount', aed(b.amount))}</div>
      ${boqConv(b) != null ? `<div class="small muted">${t('Converted rate = amount ÷ quantity, so quantity × converted rate = amount.')}</div>` : ''}
      ${b.edited_at ? `<div class="small muted" style="margin-top:6px">${t('Edited by {n} on {d}', { n: esc(b.edited_name || ''), d: fmt(b.edited_at.slice(0, 10)) })} · ${t('BOQ Rev.04')}: <span dir="ltr">${b.orig_qty != null ? fq(+b.orig_qty, b.orig_unit) : esc(b.orig_unit || '–')}</span></div>` : ''}
      ${canBoqQty() ? `<details class="card flat" id="bqe" style="margin:10px 0"><summary style="cursor:pointer;font-weight:700">${t('Edit quantity and unit')}</summary>
        <div class="row" style="gap:8px;margin-top:8px"><div class="field" style="flex:1"><label>${t('Quantity')}</label><input class="input" id="bqv" type="number" step="any" min="0" inputmode="decimal" dir="ltr" value="${b.qty != null ? b.qty : ''}"></div>
        <div class="field" style="flex:1"><label>${t('Unit')}</label><input class="input" id="bqu" list="bqul" dir="ltr" value="${esc(b.unit || '')}"><datalist id="bqul">${[...new Set(D.boq.map(x => x.unit).filter(Boolean))].sort().map(u => `<option value="${esc(u)}">`).join('')}</datalist></div></div>
        <div class="small muted">${t('Rate and amount stay as priced in BOQ Rev.04.')}</div>
        <button class="btn block" id="bqs" style="margin-top:8px">${t('Save quantity')}</button></details>` : ''}
      <div id="bqmap"></div>
      <div class="cardsec">${t('Procurement items')}</div>
      ${ed ? `<input class="input sm" id="blq" data-nodraft placeholder="${t('Search material')}" style="margin-bottom:6px"><div class="lpo-items" id="bli">${items.map(r => `<label class="lpi" data-m="${esc(r.material.toLowerCase())}"><input type="checkbox" value="${r.id}" ${linked.has(r.id) ? 'checked' : ''}><span>${esc(r.material)}<em>#${r.sn} · ${esc(r.discipline || '')}</em></span></label>`).join('')}</div>
        <button class="btn block" id="blgo" style="margin-top:10px">${t('Save')}</button>`
      : (linked.size ? `<div class="list">${items.filter(r => linked.has(r.id)).map(r => `<div class="item" data-r="${r.id}" style="cursor:pointer"><div class="main"><div class="nm">${esc(r.material)}</div><div class="meta">#${r.sn}</div></div><span class="chev">›</span></div>`).join('')}</div>` : `<p class="small muted">${t('Not linked to any procurement item.')}</p>`)}`, (el, close) => {
      boqMapFill(b, el, close);
      const bs = $('#bqs', el); if (bs) { $('#bqe', el).ontoggle = () => { el.guard = true; };
        bs.onclick = async () => { const v = $('#bqv', el).value.trim(), u = $('#bqu', el).value.trim(), q = v === '' ? null : Number(v);
          if (q != null && (!isFinite(q) || q < 0)) return toast(t('Enter a valid quantity'), true);
          if (q === (b.qty != null ? +b.qty : null) && u === (b.unit || '')) return toast(t('Nothing changed'));
          bs.disabled = true;
          try { const n = await api.setBoqQty(b.id, q, u); Object.assign(b, n || {}); toast(t('BOQ quantity saved')); close(); S.memo.proc = null; S.memo.m3boq = null; S.boqD = null; const h = location.hash.split('?')[0]; if (routes[h]) quiet(routes[h]); }
          catch (err) { toast(err.message, true); bs.disabled = false; } }; }
      if (!ed) { $$('[data-r]', el).forEach(x => x.onclick = () => { close(); procSheet(D.rows.find(r => String(r.id) === x.dataset.r), D); }); return; }
      el.guard = true;
      itemSort(el, '#bli', D); $('#blq', el).oninput = e => { const q = e.target.value.toLowerCase(); $$('#bli .lpi', el).forEach(x => x.classList.toggle('hidden', !!q && !x.dataset.m.includes(q))); };
      $('#blgo', el).onclick = async () => { const ids = $$('#bli input:checked', el).map(x => +x.value), bt = $('#blgo', el); bt.disabled = true;
        try { await api.setBoqLineItems(S.project.id, b.id, ids); toast(t('BOQ links saved')); close(); S.memo.proc = null; S.boqD = null; quiet(renderBoq); } catch (err) { toast(err.message, true); bt.disabled = false; } };
    });
  }
  async function renderBoq() {
    shell(t('BOQ'), `<div class="empty">${t('Loading…')}</div>`, { back: '#/home' });
    const D = S.boqD = await procData(); S.memo.proc = D;
    const B = S.boqF = S.boqF || { q: '', bills: [], ln: 'all' };
    if (!D.boq.length) return shell(t('BOQ'), `<div class="card"><p>${t('The BOQ has not been loaded for this project yet.')}</p></div>`, { back: '#/home' });
    if (api.boqMap && (!S.memo.bmap || S.memo.bmap.pid !== S.project.id)) S.memo.bmap = { pid: S.project.id, m: await api.boqMap(S.project.id).catch(() => null) };
    const ob = S.memo.bmap && S.memo.bmap.m ? S.memo.bmap.m.ln : null, n3 = b => ob && ob[b.id] ? ob[b.id].n : 0;
    const lk = new Map(); (D.bl || []).forEach(x => { const r = D.rows.find(y => y.id === x.item_id); if (r) (lk.get(x.boq_id) || lk.set(x.boq_id, []).get(x.boq_id)).push(r); });
    const bills = [...new Map(D.boq.map(b => [b.bill, b.bill_name])).entries()];
    const sumOf = L => L.reduce((a, b) => a + (+b.amount || 0), 0), total = sumOf(D.boq);
    const q = B.q.toLowerCase();
    const list = D.boq.filter(b => (!B.bills.length || B.bills.includes(b.bill)) && (B.ln === 'all' || (B.ln === '3d' ? n3(b) > 0 : B.ln === 'no3d' ? !n3(b) : (B.ln === 'yes') === lk.has(b.id)))
      && (!q || `${b.ref} ${b.descr} ${b.section} ${b.bill_name} ${(lk.get(b.id) || []).map(r => r.material).join(' ')}`.toLowerCase().includes(q)));
    const linkedN = D.boq.filter(b => lk.has(b.id)).length, itemsN = D.rows.filter(r => r.boqL?.length).length;
    const chip = (attr, v, on, label) => `<button class="chip ${on ? 'on' : ''}" ${attr}="${v}">${label}</button>`;
    let cur = 0;
    shell(t('BOQ'), `
      <div class="card"><div class="kv">${kvi('BOQ total (lines)', `<b>${aed(total)}</b>`)}${kvi('Lines', String(D.boq.length))}${kvi('Linked to procurement', t('{a} lines · {b} items', { a: linkedN, b: itemsN }))}</div></div>
      <details class="card flat" style="margin:10px 0"><summary style="cursor:pointer;font-weight:700">${t('Bills summary')}</summary>
        <table class="tbl" style="margin-top:8px"><tr><th>${t('Bill')}</th><th>${t('Name')}</th><th style="text-align:end">${t('Amount')}</th><th style="text-align:end">${t('Lines')}</th></tr>
        ${bills.map(([n, nm]) => { const L = D.boq.filter(b => b.bill === n); return `<tr data-bill="${n}" style="cursor:pointer"><td>${n}</td><td>${esc(nm)}</td><td style="text-align:end" dir="ltr">${Number(sumOf(L)).toLocaleString('en-US')}</td><td style="text-align:end">${L.length}</td></tr>`; }).join('')}</table></details>
      <input class="input" id="bq" placeholder="${t('Search description, ref, section or material')}" value="${esc(B.q)}" style="margin-bottom:8px">
      ${fPanel(`<div class="chips" style="flex-wrap:wrap;margin-bottom:6px">${chip('data-bb', 0, !B.bills.length, t('All bills'))}${bills.map(([n, nm]) => chip('data-bb', n, B.bills.includes(n), `${n} ${esc(nm)}`)).join('')}</div>
        <div class="chips" style="margin-bottom:6px">${chip('data-ln', 'all', B.ln === 'all', t('All lines'))}${chip('data-ln', 'yes', B.ln === 'yes', t('Linked to an item'))}${chip('data-ln', 'no', B.ln === 'no', t('Not linked'))}${ob ? chip('data-ln', '3d', B.ln === '3d', t('In the 3D model')) + chip('data-ln', 'no3d', B.ln === 'no3d', t('Not in the 3D model')) : ''}</div>`, list.length)}
      <div class="small muted" style="margin:8px 2px">${t('{n} lines', { n: list.length })} · ${aed(sumOf(list))}</div>
      <div class="list">${list.length ? list.map(b => { const head = b.bill !== cur ? (cur = b.bill, `<div class="section-h" style="padding:10px 12px 4px"><h2 style="font-size:13px">${t('Bill {n}', { n: b.bill })} – ${esc(b.bill_name)}</h2></div>`) : '';
        const its = lk.get(b.id) || [];
        return head + `<div class="item" data-bq="${b.id}" style="cursor:pointer;display:block">${boqRow(b, `<div class="small" style="margin-top:4px">${its.length ? its.map(r => `<span class="badge ok">${esc(r.material)}</span>`).join(' ') : `<span class="muted">${t('Not linked')}</span>`}${n3(b) ? ` <span class="badge">3D × ${n3(b)}</span>` : ''}</div>`)}</div>`; }).join('') : `<div class="empty">${t('No BOQ line matches.')}</div>`}</div>`, { back: '#/home' });
    $('#bq').oninput = e => { B.q = e.target.value; clearTimeout(S.bqT); S.bqT = setTimeout(() => quiet(renderBoq).then(() => { const x = $('#bq'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }), 300); };
    $$('[data-bb]').forEach(c => c.onclick = () => { const n = +c.dataset.bb; B.bills = !n ? [] : B.bills.includes(n) ? B.bills.filter(x => x !== n) : [...B.bills, n]; quiet(renderBoq); });
    $$('[data-bill]').forEach(c => c.onclick = () => { B.bills = [+c.dataset.bill]; quiet(renderBoq); });
    $$('[data-ln]').forEach(c => c.onclick = () => { B.ln = c.dataset.ln; quiet(renderBoq); });
    $$('[data-bq]').forEach(x => x.onclick = () => boqLineSheet(D.boq.find(b => String(b.id) === x.dataset.bq), D));
  }
  // item sheet: one line per supplier when an item is ordered from more than one
  function bySupplier(r, D) {
    const ps = itemParties(r, D); if (ps.length < 2) return '';
    return `<div class="small muted" style="margin:10px 0 4px">${t('By supplier')}</div><div class="bysup">${ps.map(p => { const q = qtyOf(r, D, p.k);
      return `<div><div style="min-width:0"><b>${esc(p.name)}</b><div class="small muted">${q.ol.map(x => `LPO <span dir="ltr">${esc(x.l.po_number)}</span> · ${fmt(x.l.po_date)}`).join('<br>') || '–'}</div></div>
        <div class="bq"><span>${t('Ordered')} <b class="ac">${fq(q.ord, q.ou)}</b>${q.ol.length && !q.ordAll ? ` <em class="rd">${q.ord == null ? t('Quantity not entered on the LPO') : t('{a} of {n} LPOs have a quantity', { a: q.ol.filter(x => x.q?.q != null).length, n: q.ol.length })}</em>` : ''}</span><span>${t('Delivered')} <b class="ac">${fq(q.del, q.du)}</b></span></div></div>`; }).join('')}</div>`;
  }
  // an item inside a supplier / subcontractor card: codes, quantities, and its own LPOs and delivery notes
  function itemBlock(r, D, key) {
    const q = qtyOf(r, D, key), others = key ? itemParties(r, D).filter(p => p.k !== key) : [], ids = [r.po_activity_id, r.fab_activity_id, r.del_activity_id].filter(Boolean);
    const sub = r.subs?.[0];
    const st = [r.material, '#' + r.sn, r.disc, r.discipline, sub?.ref, ...ids, ...q.ol.map(x => x.l.po_number), ...q.dl.map(d => 'DN ' + (d.dn_number || '')), t(pst(r)[1])].filter(Boolean).join(' ').toLowerCase();
    return `<div class="pib" data-s="${esc(st)}"><div class="pib-h" data-r="${r.id}"><div style="flex:1;min-width:0"><div class="nm">${nbadge(isNew('item', r.id) || q.ol.some(x => isNew('lpo', x.l.id)) || q.dl.some(d => isNew('dn', d.id)))}${esc(r.material)}</div>
        <div class="meta">#${r.sn} · ${esc(t(r.disc || r.discipline || ''))}${sub?.ref ? ` · <span dir="ltr">${esc(sub.ref)}</span> ${badge(sub.status)}` : ''}${r.apprDate ? ' · <span class="ac">' + t('approved {d}', { d: fmt(r.apprDate) }) + '</span>' : ''}${!r.po && r.L.po_latest ? ' · <span class="pl">' + t('LPO due by {d}', { d: fmt(r.L.po_latest) }) + '</span>' : ''}${ids.length ? `<br><span dir="ltr" class="ids">${esc(ids.join(' · '))}</span>` : ''}</div></div>
        <span class="sb ${pst(r)[0]}">${t(pst(r)[1])}</span></div>
      ${others.length ? `<div class="small muted" style="margin:2px 0 4px">${t('Also ordered from {n} – quantities here are this supplier’s only', { n: others.map(p => esc(p.name)).join(', ') })}</div>` : ''}
      <div class="pib-q"><span>${t('BOQ')} <b class="pl">${q.boq != null ? fq(q.boq, q.bu) : '–'}</b></span><span>${t('Ordered')} <b class="ac">${fq(q.ord, q.ou)}</b></span><span>${t('Delivered')} <b class="ac">${fq(q.del, q.du)}</b></span></div>
      <div class="pib-d">${q.ol.length ? q.ol.map(({ l, q: x }) => `<button class="dchip" data-nk="lpo|${l.id}" data-view="lpos|${esc(l.file_path)}|LPO ${esc(l.po_number)}">${nbadge(isNew('lpo', l.id))}<b>LPO</b> <span dir="ltr">${esc(l.po_number)}</span> · ${fmt(l.po_date)}${x?.q != null ? ' · ' + fq(x.q, x.u) : ''}${lpoShared(x) && nzq(x.t) != null ? ' ' + t('of {b}', { b: fq(nzq(x.t)) }) : ''}</button>`).join('')
        : r.po_source === 'subcontractor' ? `<span class="dchip off"><b>${t('Order')}</b> ${fmt(r.po_date)}${r.po_number ? ' · <span dir="ltr">' + esc(r.po_number) + '</span>' : ''} · ${t('reported')}</span>` : `<span class="dchip off">${t('No LPO yet')}</span>`}
        ${q.dl.length ? q.dl.sort((a, b) => a.received_date < b.received_date ? -1 : 1).map(d => `<button class="dchip dn" data-nk="dn|${d.id}" data-view="delivery-notes|${esc(d.file_path)}|DN ${esc(d.dn_number || '')}">${nbadge(isNew('dn', d.id))}<b>DN</b> <span dir="ltr">${esc(d.dn_number || '–')}</span> · ${fmt(d.received_date)}${d.qty != null ? ' · ' + fq(d.qty, d.unit) : ''}</button>`).join('')
        : r.sub_delivery ? `<span class="dchip off dn"><b>${t('Delivered')}</b> ${fmt(r.sub_delivery)} · ${t('reported')}</span>` : `<span class="dchip off dn">${t('No delivery note yet')}</span>`}</div>
      ${q.ol.filter(({ l, q: x }) => lpoNote(l, x)).map(({ l, q: x }) => `<div class="small muted" style="margin:2px 2px 0"><span dir="ltr">${esc(l.po_number)}</span>: ${lpoNote(l, x)}</div>`).join('')}</div>`;
  }
  const bindViews = el => $$('[data-view]', el).forEach(b => b.onclick = e => { e.stopPropagation(); const [bk, p, ti] = b.dataset.view.split('|');
    if (b.dataset.nk) { const [k, r] = b.dataset.nk.split('|'); markSeen([[k, r]]); b.querySelector('.ndot')?.remove(); } openFile(bk, p, p.split('/').pop(), ti); });
  // enter / correct quantities of an item: one line per LPO and per delivery note
  function qtySheet(r, D) {
    const q = qtyOf(r, D), u0 = q.ou || q.du || r.boq_unit || '';
    const line = (k, label, qq, uu) => `<div class="qrow"><div class="small" style="flex:1;min-width:0">${label}</div><input class="input sm" data-q="${k}" inputmode="decimal" dir="ltr" placeholder="${t('Qty')}" value="${qq ?? ''}" style="width:96px"><input class="input sm" data-u="${k}" list="unitl" placeholder="${t('Unit')}" value="${esc(uu || u0)}" style="width:76px"></div>`;
    const lline = (l, x) => line('l' + l.id, `<b dir="ltr">${esc(l.po_number)}</b> · ${fmt(l.po_date)}`, x?.q, x?.u) + shareRow(x, k => `data-${k}="l${l.id}"`);
    sheet(`<h2 style="margin:0 0 4px">${t('Quantities')}</h2><div class="small muted">${esc(r.material)}</div>${unitList()}
      ${q.ol.length ? `<div class="small muted" style="margin:12px 0 4px">${t('Ordered – per LPO')}</div>${q.ol.map(({ l, q: x }) => lline(l, x)).join('')}` : `<p class="small muted">${t('No LPO for this item yet.')}</p>`}
      ${q.dl.length ? `<div class="small muted" style="margin:12px 0 4px">${t('Delivered – per delivery note')}</div>${q.dl.map(d => line('d' + d.id, `<b dir="ltr">DN ${esc(d.dn_number || '–')}</b> · ${fmt(d.received_date)}`, d.qty, d.unit)).join('')}` : ''}
      <p class="small muted" style="margin-top:10px">${t('BOQ quantity comes from the BOQ section (coming soon).')}</p>
      <button class="btn block" id="qgo">${t('Save')}</button>`, (el, close) => { el.guard = true;
      $('#qgo', el).onclick = async () => {
        const b = $('#qgo', el); b.disabled = true;
        try {
          for (const { l } of q.ol) { const v = numF($(`[data-q="l${l.id}"]`, el).value), tt = nzq($(`[data-t="l${l.id}"]`, el).value); if (v != null && tt != null && tt < v) { b.disabled = false; return toast(t('The quantity on the LPO cannot be less than this project’s quantity.'), true); } }
          for (const { l } of q.ol) { const v = numF($(`[data-q="l${l.id}"]`, el).value), u = $(`[data-u="l${l.id}"]`, el).value.trim() || null, old = lpoQ(l, r.id), sh = shareVal(v, $(`[data-t="l${l.id}"]`, el).value, $(`[data-o="l${l.id}"]`, el).value);
            if ((old?.q ?? null) === v && (old?.u || null) === (v == null ? old?.u || null : u) && (old?.t ?? null) === (sh.t ?? null) && (old?.o || null) === (sh.o || null)) continue;
            const qty = { ...(l.details?.qty || {}) }; if (v == null) delete qty[r.id]; else qty[r.id] = { q: v, u, ...sh };
            const x = await api.updateLpo(l.id, { details: { ...(l.details || {}), qty } }); l.details = x.details; }
          for (const d of q.dl) { const v = numF($(`[data-q="d${d.id}"]`, el).value), u = $(`[data-u="d${d.id}"]`, el).value.trim() || null;
            if ((d.qty ?? null) === v && (d.unit || null) === (v == null ? d.unit || null : u)) continue;
            await api.updateDn(d.id, { qty: v, unit: v == null ? null : u }); d.qty = v; d.unit = v == null ? null : u; }
          toast(t('Saved')); close(); quiet(renderProcurement);
        } catch (err) { toast(err.message, true); b.disabled = false; }
      };
    });
  }

  // subcontract details: contract value, start / finish, scope, contact
  const scFields = d => `<div class="two"><div class="field"><label>${t('Start')}</label><input class="input" type="date" id="scs" value="${esc(d.start || '')}"></div><div class="field"><label>${t('Finish')}</label><input class="input" type="date" id="scf" value="${esc(d.finish || '')}"></div></div>
      <div class="field"><label>${t('Scope of work')}</label><textarea class="input" id="scw" rows="3" placeholder="${t('e.g. supply and apply all waterproofing: substructure, roof, wet areas')}">${esc(d.scope || '')}</textarea></div>
      <div class="two"><div class="field"><label>${t('Contract amount (AED)')}</label><input class="input" id="scv" inputmode="decimal" dir="ltr" value="${esc(d.value ?? '')}"></div>
        <div class="field"><label>${t('Pricing')}</label><select class="input" id="scpb">${['', 'Lump sum', 'Re-measured (unit rates)', 'Unit rates – supply only'].map(x => `<option value="${x}" ${d.pricing === x ? 'selected' : ''}>${x ? t(x) : '–'}</option>`).join('')}</select></div></div>
      <div class="field"><label>${t('Amount breakdown / VAT')}</label><input class="input" id="scbk" value="${esc(d.breakdown || '')}" placeholder="${t('e.g. Electrical 273,000 + Plumbing 225,000 · excl. 5% VAT')}"></div>
      <div class="field"><label>${t('Duration')}</label><input class="input" id="scdu" value="${esc(d.duration || '')}" placeholder="${t('e.g. 30 days from site handover')}"></div>
      <details class="fdet" ${['payment', 'advance', 'retention', 'security', 'penalty', 'dlp', 'warranty'].some(k => d[k]) ? 'open' : ''}><summary>${t('Commercial terms')}</summary>
        ${[['payment', 'Payment terms', 'e.g. monthly, 30 days after receipt from the Employer'], ['advance', 'Advance payment', 'e.g. 10% against bank guarantee'], ['retention', 'Retention', 'e.g. 10%, 50% at substantial completion'],
          ['security', 'Performance security', 'e.g. 10% bank guarantee until DLP'], ['penalty', 'Delay penalty', 'e.g. AED 500 per day, max 10%'], ['dlp', 'Defects liability / maintenance', 'e.g. 12 months'], ['warranty', 'Warranty', 'e.g. 10 years waterproofing']]
          .map(([k, l, ph]) => `<div class="field"><label>${t(l)}</label><input class="input" id="sc_${k}" value="${esc(d[k] || '')}" placeholder="${t(ph)}"></div>`).join('')}</details>
      <details class="fdet" ${d.contact || d.phone || d.email || d.address ? 'open' : ''}><summary>${t('Contact')}</summary>
        <div class="two"><div class="field"><label>${t('Contact person')}</label><input class="input" id="scn" value="${esc(d.contact || '')}"></div><div class="field"><label>${t('Position')}</label><input class="input" id="sct" value="${esc(d.title || '')}"></div></div>
        <div class="two"><div class="field"><label>${t('Mobile')}</label><input class="input" id="scp" dir="ltr" inputmode="tel" value="${esc(d.phone || '')}"></div><div class="field"><label>${t('Office phone')}</label><input class="input" id="sco2" dir="ltr" inputmode="tel" value="${esc(d.office || '')}"></div></div>
        <div class="field"><label>${t('Email')}</label><input class="input" id="sce" dir="ltr" inputmode="email" value="${esc(d.email || '')}"></div>
        <div class="field"><label>${t('Address / P.O. Box')}</label><input class="input" id="sca" value="${esc(d.address || '')}"></div></details>`;
  const scRead = (el, old = {}) => { const v = $('#scv', el).value.replace(/[, ]/g, ''), g = id => $(id, el)?.value.trim() || null;
    return { ...old, start: $('#scs', el).value || null, finish: $('#scf', el).value || null, scope: g('#scw'), value: v && !isNaN(+v) ? +v : null, pricing: $('#scpb', el).value || null, breakdown: g('#scbk'), duration: g('#scdu'),
      payment: g('#sc_payment'), advance: g('#sc_advance'), retention: g('#sc_retention'), security: g('#sc_security'), penalty: g('#sc_penalty'), dlp: g('#sc_dlp'), warranty: g('#sc_warranty'),
      contact: g('#scn'), title: g('#sct'), phone: g('#scp'), office: g('#sco2'), email: g('#sce'), address: g('#sca') }; };
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  // card of a subcontractor / supplier (2.9.0): contract, commercial terms, contact, then each item with its codes, quantities, LPOs and delivery notes
  const kvi = (label, v, pre) => v ? `<span>${t(label)}</span><b${pre ? ' style="white-space:pre-wrap"' : ''}>${v}</b>` : '';
  const contactKv = d => kvi('Contact', [esc(d.contact || ''), d.title ? esc(d.title) : ''].filter(Boolean).join(' – '))
    + kvi('Mobile', d.phone ? `<a href="tel:${esc(d.phone)}" dir="ltr">${esc(d.phone)}</a>` : '') + kvi('Office phone', d.office ? `<a href="tel:${esc(d.office)}" dir="ltr">${esc(d.office)}</a>` : '')
    + kvi('Email', d.email ? `<a href="mailto:${esc(d.email)}" dir="ltr">${esc(d.email)}</a>` : '') + kvi('Address / P.O. Box', esc(d.address || ''));
  const partyStats = (items, D) => { const n = items.length, ord = items.filter(r => r.po || r.del).length, dl = items.filter(r => r.del).length, st = items.filter(r => r.stale).length;
    return `<div class="facts" style="margin-top:10px"><div><span>${t('Items')}</span><b>${n}</b></div><div><span>${t('Ordered')}</span><b>${ord} / ${n}</b></div><div><span>${t('Delivered')}</span><b>${dl} / ${n}</b></div></div>${st ? `<div class="warnline">${t('{n} without update 14+ days', { n: st })}</div>` : ''}`; };
  const docList = (title, rows) => rows.length ? `<div class="section-h" style="margin-top:14px"><h2 style="font-size:14px">${t(title)}</h2><span class="muted small">${rows.length}</span></div><div class="list">${rows.join('')}</div>` : '';
  const lpoDocRow = (x, D) => `<div class="item" data-nk="lpo|${x.id}" data-view="lpos|${esc(x.file_path)}|${esc(DOCT[x.doc_type || 'lpo'] + ' ' + x.po_number)}" style="cursor:pointer"><div class="main"><div class="nm">${nbadge(isNew('lpo', x.id))}<span dir="ltr">${esc(x.po_number)}</span> <span class="badge">${t(DOCT[x.doc_type || 'lpo'])}</span></div><div class="meta">${fmt(x.po_date)}${isSC(x) ? '' : ' · ' + ((x.item_ids || []).map(id => D.rows.find(r => r.id === id)?.material).filter(Boolean).map(esc).join(', ') || '–')}</div></div>${!isSC(x) && canEditLpo() ? `<button class="linkbtn" data-elpo="${x.id}" style="margin-inline-end:8px">${t('Edit')}</button>` : ''}<span class="chev">${t('View')}</span></div>`;
  const dnDocRow = (d, D) => `<div class="item" data-nk="dn|${d.id}" data-view="delivery-notes|${esc(d.file_path)}|DN ${esc(d.dn_number || '')}" style="cursor:pointer"><div class="main"><div class="nm">${nbadge(isNew('dn', d.id))}<span dir="ltr">DN ${esc(d.dn_number || '–')}</span>${d.record_only ? ` <span class="badge">${t('Record only')}</span>` : ''}</div><div class="meta">${t('Received {d}', { d: fmt(d.received_date) })} · ${esc(D.rows.find(r => r.id === d.procurement_item_id)?.material || '–')}${d.qty != null ? ' · ' + fq(d.qty, d.unit) : ''}</div></div><span class="chev">${t('View')}</span></div>`;
  // search inside a card, and coming back to the same place after opening an item (2.9.1)
  const cardSearch = n => n > 3 ? `<input class="input sm" id="cq" type="search" placeholder="${t('Search item, LPO, DN or P6 ID')}" style="margin:4px 0 8px"><div class="small muted hidden" id="cqn" style="margin:-4px 2px 8px"></div>` : '';
  function bindCard(el, close, D, name, reopen, st = {}) {
    bindViews(el);
    $$('[data-elpo]', el).forEach(b => b.onclick = e => { e.stopPropagation(); const here = { q: $('#cq', el)?.value || '', scroll: el.scrollTop };
      close(); lpoEdit(D.lpos.find(x => String(x.id) === b.dataset.elpo), D, { name, go: () => reopen(here) }); });
    const filt = q => { q = (q || '').trim().toLowerCase(); let n = 0; $$('.pib', el).forEach(b => { const on = !q || b.dataset.s.includes(q); b.classList.toggle('hidden', !on); if (on) n++; });
      $$('.list .item[data-view]', el).forEach(b => b.classList.toggle('hidden', !!q && !b.innerText.toLowerCase().includes(q)));
      const c = $('#cqn', el); if (c) { c.classList.toggle('hidden', !q); c.textContent = t('{n} item(s) found', { n }); } };
    if ($('#cq', el)) { $('#cq', el).value = st.q || ''; $('#cq', el).oninput = e => filt(e.target.value); if (st.q) filt(st.q); }
    if (st.scroll) requestAnimationFrame(() => { el.scrollTop = st.scroll; });
    $$('.pib-h[data-r]', el).forEach(x => x.onclick = () => { const here = { scroll: el.scrollTop, q: $('#cq', el)?.value || '' };
      close(); procSheet(D.rows.find(r => String(r.id) === x.dataset.r), D, { name, go: () => reopen(here) }); });
  }
  function scCard(l, D, st) {
    const pl = !!l.planned, d = l.details || {}, own = noAg(l) ? D.lpos.filter(x => !isSC(x) && grpKey(x, D) === 'sc' + l.id) : [], items = D.rows.filter(r => cardOf(r)?.id === l.id || own.some(x => (x.item_ids || []).includes(r.id))).map(r => partyRow(r, D, 'sc' + l.id)).sort(byUrgency), lp = D.lpos.filter(x => x.parent_id === l.id || own.includes(x)).sort((a, b) => a.po_date < b.po_date ? -1 : 1), ed = pl ? canPlan() : can('po_dates'), sp = isSup(l);
    const dns = D.dns.filter(x => items.some(r => r.id === x.procurement_item_id) || (!x.procurement_item_id && x.supplier && supKey(x.supplier) === supKey(l.supplier)));
    const seenAll = [['lpo', l.id], ...items.map(r => ['item', r.id]), ...lp.map(x => ['lpo', x.id]), ...dns.map(x => ['dn', x.id])]; cardNewN = [...new Set(seenAll.filter(([k, r]) => isNew(k, r)).map(([k, r]) => k + r))].filter(x => !x.startsWith('item')).length; setTimeout(() => markSeen(seenAll), 0);
    const amt = d.value != null ? `AED ${Number(d.value).toLocaleString('en-US')}${d.pricing ? ' · ' + t(d.pricing) : ''}${d.breakdown ? '<br><span class="small muted">' + esc(d.breakdown) + '</span>' : ''}` : d.breakdown ? esc(d.breakdown) + (d.pricing ? ' · ' + t(d.pricing) : '') : d.pricing ? t(d.pricing) : '';
    sheet(`<h2 style="margin:0 0 4px">${esc(l.supplier || t(DOCT[l.doc_type]))}</h2><div class="small muted">${t(noAg(l) ? 'Supplier' : sp ? 'Supplier – supply agreement' : 'Subcontractor')}</div>${cardNewN ? `<div class="newbar" style="margin-top:8px"><span>${ndot(true)} ${t('{n} new in this card – marked “New” below', { n: cardNewN })}</span></div>` : ''}
      ${partyStats(items, D)}
      ${noAg(l) ? `<div class="small muted" style="margin-top:8px"><span class="badge ok">${t('Active')}</span> ${t('No agreement. Orders follow the LPOs.')}</div>` : pl ? `<div class="warnline" style="margin-top:8px">${t('Planned card – the agreement is not signed yet. Its items keep their normal status until the signed agreement is uploaded.')}</div>` : ''}
      ${noAg(l) && !d.value && !d.scope && !d.pricing ? '' : `<div class="cardsec">${t(noAg(l) ? 'Scope' : 'Contract')}</div>`}
      <div class="kv" ${noAg(l) && !d.value && !d.scope && !d.pricing ? 'hidden style="display:none"' : ''}>${noAg(l) ? '' : kvi(sp ? 'Agreement / reference no.' : 'Contract reference no.', `<span dir="ltr">${esc(l.po_number)}</span>`)}${noAg(l) ? '' : kvi(sp ? 'Agreement date' : 'Contract date', fmt(l.po_date))}
        ${kvi('Contract amount', amt)}${kvi('Duration', esc(d.duration || '') + (d.start || d.finish ? (d.duration ? '<br>' : '') + fmt(d.start) + ' – ' + fmt(d.finish) + (d.start && d.finish ? ' · ' + t('{n} days', { n: dayDiff(d.start, d.finish) + 1 }) : '') : ''))}
        ${kvi('Scope of work', esc(d.scope || ''), true)}${!d.value && !d.scope && !d.pricing ? `<span></span><b class="muted small">${t('Contract details not entered yet – Edit details.')}</b>` : ''}</div>
      ${['payment', 'advance', 'retention', 'security', 'penalty', 'dlp', 'warranty'].some(k => d[k]) ? `<div class="cardsec">${t('Commercial terms')}</div><div class="kv">${kvi('Payment terms', esc(d.payment || ''))}${kvi('Advance payment', esc(d.advance || ''))}${kvi('Retention', esc(d.retention || ''))}${kvi('Performance security', esc(d.security || ''))}${kvi('Delay penalty', esc(d.penalty || ''))}${kvi('Defects liability / maintenance', esc(d.dlp || ''))}${kvi('Warranty', esc(d.warranty || ''))}</div>` : ''}
      ${d.contact || d.phone || d.email || d.address || d.office ? `<div class="cardsec">${t('Contact')}</div><div class="kv">${contactKv(d)}</div>` : ''}
      ${l.remarks ? `<div class="kv">${kvi('Remarks', esc(l.remarks))}</div>` : ''}
      <div class="section-h" style="margin-top:14px"><h2 style="font-size:14px">${t('Items – LPO and delivery note')}</h2><span class="muted small">${items.length}</span></div>${cardSearch(items.length)}
      ${items.length ? items.map(r => itemBlock(r, D, 'sc' + l.id)).join('') : `<div class="empty">${t('No items yet – use “Organise items and LPOs”.')}</div>`}
      ${docList(sp ? 'Supplier’s LPOs / orders' : 'Subcontractor’s LPOs', lp.map(x => lpoDocRow(x, D)))}
      ${docList('Delivery notes', dns.map(x => dnDocRow(x, D)))}
      <div style="display:grid;gap:8px;margin-top:14px">
        ${noAg(l) && can('po_dates') ? `<button class="btn block" id="sclpo">${t('Add LPO')}</button>` : ''}${pl ? (canPlan() ? `<button class="btn ${noAg(l) ? 'ghost' : ''} block" id="scact">${t(noAg(l) ? 'Upload an agreement (optional)' : 'Make active')}</button>` : '') : `<button class="btn ghost block" id="sco">${t(sp ? 'View the supply agreement' : 'View the subcontract')}</button>`}
        ${ed ? `<button class="btn ghost block" id="sced">${t('Edit details')}</button><button class="btn ghost block" id="scor">${t('Organise items and LPOs')}</button>` : ''}
        ${can('delivery_notes') ? `<button class="btn ghost block" id="scdn">${I.truck} ${t('Add delivery note')}</button>` : ''}
        ${pl ? (canPlan() ? `<button class="btn ghost block" id="scdel" style="color:var(--bad)">${t(noAg(l) ? 'Delete this supplier card' : 'Delete this planned card')}</button>` : '') : canProcFiles() ? `<button class="btn ghost block" id="scfile">${t('Replace or delete the file')}</button>` : ''}</div>`, (el, close) => {
      bindCard(el, close, D, l.supplier || l.po_number, x => scCard(l, D, x), st);
      if ($('#sclpo', el)) $('#sclpo', el).onclick = () => { close(); lpoForm(D, { type: 'lpo', supplier: l.supplier }); };
      if ($('#scact', el)) $('#scact', el).onclick = () => { close(); planActivate(l, D); };
      if ($('#scdel', el)) $('#scdel', el).onclick = async () => { if (!confirm(t('Delete the planned card of {n}? Its items go back to the main list.', { n: l.supplier || '' }))) return;
        try { await api.delPlanned(l); toast(t('Deleted')); close(); S.memo.proc = null; quiet(renderProcurement); } catch (err) { toast(err.message, true); } };
      if ($('#sco', el)) $('#sco', el).onclick = () => openFile('lpos', l.file_path, l.file_path.split('/').pop(), `${t(DOCT[l.doc_type])} ${l.po_number}`);
      if ($('#sced', el)) $('#sced', el).onclick = () => { close(); scEdit(l, D); };
      if ($('#scor', el)) $('#scor', el).onclick = () => { close(); scOrganise(l, D); };
      if ($('#scdn', el)) $('#scdn', el).onclick = () => { close(); dnForm(D, { supplier: l.supplier }); };
      if ($('#scfile', el)) $('#scfile', el).onclick = () => { close(); fileSheet({ title: l.po_number, sub: l.supplier, bucket: 'lpos', path: l.file_path, by: l.entered_by, shared: true, what: t('this subcontract'), note: t('The items go back to the main list. Their own LPOs stay.'),
        replace: async files => api.replaceLpoFile(l, await docFromFiles(files)), remove: () => api.delLpo(l), after: () => quiet(renderProcurement) }); };
    });
  }
  // a supplier with LPOs only (no supply agreement): details kept in proc_suppliers
  function supCard(g, D, st) {
    const seenAll = [['sup', supKey(g.name)], ...g.items.flatMap(r => [['item', r.id], ...(r.lpos || []).filter(l => grpKey(l, D) === g.k).map(l => ['lpo', l.id])]), ...g.lp.map(x => ['lpo', x.id]), ...g.dn.map(x => ['dn', x.id])];
    cardNewN = [...new Set(seenAll.filter(([k, r]) => isNew(k, r)).map(([k, r]) => k + r))].filter(x => !x.startsWith('item')).length; setTimeout(() => markSeen(seenAll), 0);
    const sk = supKey(g.name), rec = (D.sups || []).find(x => x.skey === sk), d = rec?.details || {};
    const items = g.items.slice().sort(byUrgency), first = g.lp[0], last = g.lp[g.lp.length - 1];
    sheet(`<h2 style="margin:0 0 4px">${esc(g.name)}</h2><div class="small muted">${t('Supplier')}</div>${cardNewN ? `<div class="newbar" style="margin-top:8px"><span>${ndot(true)} ${t('{n} new in this card – marked “New” below', { n: cardNewN })}</span></div>` : ''}
      ${partyStats(items, D)}
      <div class="kv" style="margin-top:6px">${kvi('LPOs', g.lp.length ? `${g.lp.length} · ${t('first {d}', { d: fmt(first.po_date) })}${g.lp.length > 1 ? ' · ' + t('latest {d}', { d: fmt(last.po_date) }) : ''}` : '–')}${kvi('Delivery notes', String(g.dn.length))}
        ${kvi('Supplies', esc(d.scope || ''), true)}${kvi('Payment terms', esc(d.payment || ''))}${kvi('TRN', d.trn ? `<span dir="ltr">${esc(d.trn)}</span>` : '')}${contactKv(d)}${kvi('Notes', esc(d.notes || ''), true)}
        ${!Object.values(d).some(Boolean) ? `<span></span><b class="muted small">${t('Supplier details not entered yet.')}</b>` : ''}</div>
      <div class="section-h" style="margin-top:14px"><h2 style="font-size:14px">${t('Items – LPO and delivery note')}</h2><span class="muted small">${items.length}</span></div>${cardSearch(items.length)}
      ${items.length ? items.map(r => itemBlock(r, D, g.k)).join('') : `<div class="empty">${t('No items linked yet.')}</div>`}
      ${docList('LPOs', g.lp.map(x => lpoDocRow(x, D)))}${docList('Delivery notes', g.dn.map(x => dnDocRow(x, D)))}
      <div style="display:grid;gap:8px;margin-top:14px">
        ${can('po_dates') || can('delivery_notes') ? `<button class="btn ghost block" id="spe">${t('Edit supplier details')}</button>` : ''}
        ${can('delivery_notes') ? `<button class="btn ghost block" id="spdn">${I.truck} ${t('Add delivery note')}</button>` : ''}</div>`, (el, close) => {
      bindCard(el, close, D, g.name, x => supCard(g, D, x), st);
      if ($('#spdn', el)) $('#spdn', el).onclick = () => { close(); dnForm(D, { supplier: g.name }); };
      if ($('#spe', el)) $('#spe', el).onclick = () => { close(); supEdit(g, D, d); };
    });
  }
  function supEdit(g, D, d) {
    const f = (id, l, v, x = '') => `<div class="field"><label>${t(l)}</label><input class="input" id="${id}" value="${esc(v || '')}" ${x}></div>`;
    sheet(`<h2 style="margin:0 0 4px">${t('Edit supplier details')}</h2><div class="small muted">${esc(g.name)}</div>
      <div class="field" style="margin-top:10px"><label>${t('Supplies')}</label><textarea class="input" id="ss1" rows="2" placeholder="${t('e.g. reinforcement steel, cut and bent')}">${esc(d.scope || '')}</textarea></div>
      ${f('ss2', 'Payment terms', d.payment)}${f('ss3', 'TRN', d.trn, 'dir="ltr"')}
      <div class="two">${f('ss4', 'Contact person', d.contact)}${f('ss5', 'Position', d.title)}</div>
      <div class="two">${f('ss6', 'Mobile', d.phone, 'dir="ltr" inputmode="tel"')}${f('ss7', 'Office phone', d.office, 'dir="ltr" inputmode="tel"')}</div>
      ${f('ss8', 'Email', d.email, 'dir="ltr" inputmode="email"')}${f('ss9', 'Address / P.O. Box', d.address)}
      <div class="field"><label>${t('Notes')}</label><textarea class="input" id="ss10" rows="2">${esc(d.notes || '')}</textarea></div>
      <button class="btn block" id="ssgo2">${t('Save')}</button>`, (el, close) => { el.guard = true;
      $('#ssgo2', el).onclick = async () => { const v = id => $(id, el).value.trim() || null, b = $('#ssgo2', el); b.disabled = true;
        const det = { scope: v('#ss1'), payment: v('#ss2'), trn: v('#ss3'), contact: v('#ss4'), title: v('#ss5'), phone: v('#ss6'), office: v('#ss7'), email: v('#ss8'), address: v('#ss9'), notes: v('#ss10') };
        try { const x = await api.saveSupplier(S.project.id, supKey(g.name), g.name, det); D.sups = (D.sups || []).filter(y => y.skey !== x.skey).concat(x); toast(t('Saved')); close(); supCard(g, D); }
        catch (err) { toast(err.message, true); b.disabled = false; } };
    });
  }
  // 2.14.0: a card made before the agreement is signed – Amer and Gerly link its items now
  // 2.45.0 (Amer 27-Dec 15:06): supplier, subcontractor, LPO and delivery note are separate choices; supplier / subcontractor asks planned or active
  function bindProcAdd(D) {
    const kind = (ty, name) => sheet(`<h2 style="margin:0 0 4px">${t(name)}</h2><div class="small muted" style="margin-bottom:12px">${t(ty === 'supplier' ? 'Planned or active?' : 'Is the agreement signed?')}</div><div class="emls">
      ${canPlan() ? `<button data-k="p"><span class="ic">${I.info}</span><span class="t">${t('Planned')}<em>${t(ty === 'supplier' ? 'Not confirmed yet. Enter the name, scope and items.' : 'Not signed yet. Enter the name, scope and items; upload the agreement later.')}</em></span><span class="chev">›</span></button>` : ''}
      ${can('po_dates') ? `<button data-k="a"><span class="ic">${I.check}</span><span class="t">${t('Active')}<em>${t(ty === 'supplier' ? 'We buy from him now. Agreement is optional; you can work with LPOs only.' : 'Signed. Upload the agreement with its number and date.')}</em></span><span class="chev">›</span></button>` : ''}</div>`,
      el => $$('[data-k]', el).forEach(b => b.onclick = () => { $$('.sheet-bg').forEach(x => x.remove()); b.dataset.k === 'p' ? planForm(D, ty) : ty === 'supplier' && canPlan() ? planForm(D, ty, true) : lpoForm(D, { type: ty }); }));
    const M = [(can('po_dates') || canPlan()) && ['addsup', I.truck, 'Supplier', () => kind('supplier', 'Add supplier')], (can('po_dates') || canPlan()) && ['addsub', I.users, 'Subcontractor', () => kind('subcontract', 'Add subcontractor')],
      can('po_dates') && ['addlpo', I.cart, 'LPO', () => lpoForm(D, { type: 'lpo' })], can('delivery_notes') && ['adddn', I.doc, 'Delivery note', () => dnForm(D)]].filter(Boolean);
    M.forEach(([id, , , f]) => { const b = document.createElement('button'); b.id = id; b.hidden = true; b.onclick = f; $('main').appendChild(b); });
    if ($('#padd1')) $('#padd1').onclick = () => sheet(`<h2 style="margin:0 0 10px">${t('What do you want to add?')}</h2><div class="addgrid">${M.map(([id, ic, l]) => `<button data-am="${id}"><span class="ic">${ic}</span>${t(l)}</button>`).join('')}</div>`, el => $$('[data-am]', el).forEach(b => b.onclick = () => { $$('.sheet-bg').forEach(x => x.remove()); $('#' + b.dataset.am).click(); }));
  }
  // 2.50.2 (Gerly, 28-Dec-2026): every list of items can be sorted; ticked items stay on top. The choice is kept on the device
  const ISORT = [['az', 'A–Z'], ['disc', 'Discipline'], ['urg', 'Priority']], isortGet = () => { try { const v = localStorage.getItem('pc-isort'); return ISORT.some(([k]) => k === v) ? v : 'az'; } catch (e) { return 'az'; } };
  const byName = (a, b) => String(a || '').trim().localeCompare(String(b || '').trim(), 'en', { sensitivity: 'base', numeric: true }), byMat = (a, b) => byName(a.material, b.material);
  const IRANK = { polate: 0, podue: 1, sub: 2, appr: 2, await: 3, po: 4, dlate: 4, delivered: 5 };
  const ICMP = { az: byMat, disc: (a, b) => byName(a.discipline, b.discipline) || byMat(a, b), urg: (a, b) => (IRANK[a.state] ?? 9) - (IRANK[b.state] ?? 9) || byMat(a, b) };
  function itemSort(el, sel, D) {
    const box = $(sel, el); if (!box) return; const bar = document.createElement('div'); bar.className = 'chips isort';
    const go = m => { const m0 = new Map(D.rows.map(r => [r.id, r])); $$('.lpi', box).map(x => { const c = $('input', x); return { x, on: c.checked, r: m0.get(+c.value) || {} }; }).sort((p, q) => (q.on - p.on) || ICMP[m](p.r, q.r)).forEach(o => box.appendChild(o.x)); box.scrollTop = 0; $$('button', bar).forEach(b => b.classList.toggle('on', b.dataset.is === m)); };
    bar.innerHTML = `<span class="small muted">${t('Sort:')}</span>` + ISORT.map(([k, l]) => `<button type="button" class="chip" data-is="${k}">${t(l)}</button>`).join(''); box.before(bar);
    $$('button', bar).forEach(b => b.onclick = () => { try { localStorage.setItem('pc-isort', b.dataset.is); } catch (e) {} go(b.dataset.is); }); go(isortGet());
  }
  // items that leave another signed agreement: always asked, never silent
  const askMove = (rows, name) => askCheck(!rows.length ? [] : [...[...rows.reduce((m, r) => m.set(r.sc.id, [...(m.get(r.sc.id) || []), r]), new Map()).values()].map(g => t('{m}: now under the signed agreement of {n}.', { m: `<b>${esc(g.map(r => r.material).join(', '))}</b>`, n: esc(g[0].sc.supplier || g[0].sc.po_number) })), `<b>${t('Move to {n}?', { n: esc(name) })}</b>`], ['Keep them where they are', 'Move the items']);
  function planForm(D, ty0, act) {
    const pick = new Set(), names = [...new Set(D.lpos.map(l => l.supplier).filter(Boolean))].sort();
    const lpi = r => `<label class="lpi" data-m="${esc((r.material + ' ' + (r.discipline || '')).toLowerCase())}"><input type="checkbox" value="${r.id}"><span>${esc(r.material)}<em>#${r.sn} · ${esc(r.discipline || '')} · ${t(pst(r)[1])}${r.sc ? ' · ' + t('under signed {n}', { n: esc(r.sc.supplier || '') }) : r.psc ? ' · ' + t(noAg(r.psc) ? 'Supplier: {n}' : 'Planned: {n}', { n: esc(r.psc.supplier || '') }) : ''}</em></span></label>`;
    sheet(`<h2 style="margin:0 0 4px">${t(act ? 'Active supplier' : ty0 === 'supplier' ? 'Planned supplier' : ty0 ? 'Planned subcontractor' : 'New supplier / subcontractor card')}</h2><div class="small muted">${t(act ? 'No agreement needed. Add his LPOs and delivery notes as usual.' : 'For an agreement that is not signed yet. Link its items now; upload the signed agreement on the card later.')}</div>${act ? `<button type="button" class="btn ghost block" id="plag" style="margin:12px 0">${t('I have a signed agreement')}</button>` : ''}
      <div class="field" style="margin-top:12px" ${ty0 ? 'hidden' : ''}><label>${t('Type')}</label><div class="chips" id="plt"><button class="chip on" data-t="subcontract">${t('Subcontract')}</button><button class="chip" data-t="supplier">${t('Supplier')}</button></div></div>
      <div class="field"><label>${t('Name')}</label><input class="input" id="pln" list="plnl" placeholder="${t('Company name')}"><datalist id="plnl">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      <div class="field"><label>${t('Scope of work / supplies')}</label><textarea class="input" id="pls" rows="2"></textarea></div>
      <div class="two"><div class="field"><label>${t('Contact person')}</label><input class="input" id="plc"></div><div class="field"><label>${t('Mobile')}</label><input class="input" id="plm" dir="ltr" inputmode="tel"></div></div>
      <div class="field"><label>${t('Items')} <span class="muted small" id="plk"></span></label><input class="input sm" id="plq" data-nodraft placeholder="${t('Search material')}" style="margin-bottom:6px">
        <div class="lpo-items" id="pli">${D.rows.slice().sort((a, b) => (a.sn || 0) - (b.sn || 0)).map(lpi).join('')}</div></div>
      <button class="btn block" id="plgo">${t('Create the card')}</button>`, (el, close) => { el.guard = true; let type = ty0 || 'subcontract'; if ($('#plag', el)) $('#plag', el).onclick = () => { close(); lpoForm(D, { type: 'supplier' }); };
      itemSort(el, '#pli', D); const cnt = () => { $('#plk', el).textContent = t('{n} selected', { n: pick.size }); }; cnt();
      $$('#plt [data-t]', el).forEach(c => c.onclick = () => { type = c.dataset.t; $$('#plt [data-t]', el).forEach(x => x.classList.toggle('on', x === c)); });
      $$('#pli input', el).forEach(c => c.onchange = () => { c.checked ? pick.add(+c.value) : pick.delete(+c.value); cnt(); el.touch(); });
      $('#plq', el).oninput = e => { const q = e.target.value.toLowerCase(); $$('#pli .lpi', el).forEach(x => x.classList.toggle('hidden', !!q && !x.dataset.m.includes(q))); };
      $('#plgo', el).onclick = async () => { const nm = $('#pln', el).value.trim(); if (!nm) return toast(t('Enter the name.'), true);
        const ex = D.lpos.find(x => x.planned && supKey(x.supplier) === supKey(nm)); if (ex && !confirm(t('{n} already has a card without an agreement. Create another one?', { n: nm }))) return;
        if (!await askMove(D.rows.filter(r => pick.has(r.id) && r.sc), nm)) return;
        const det = { scope: $('#pls', el).value.trim() || undefined, contact: $('#plc', el).value.trim() || undefined, phone: $('#plm', el).value.trim() || undefined, active: act ? true : undefined };
        const b = $('#plgo', el); b.disabled = true;
        try { const l = await api.addPlannedCard(S.project.id, { doc_type: type, supplier: nm, details: JSON.parse(JSON.stringify(det)) }, [...pick]);
          toast(t('Card created')); close(); S.memo.proc = null; (S.pr = S.pr || { f: 'attention', lead: '', q: '' }).v = 'docs'; await renderProcurement(); const D2 = S.memo.proc, fresh = D2?.lpos.find(y => y.id === l.id); if (fresh) scCard(fresh, D2); }
        catch (err) { toast(err.message, true); b.disabled = false; } };
    });
  }
  // the agreement is signed: upload it and the planned card becomes a normal subcontract / supply agreement
  // 2.45.0 (Amer 27-Dec 15:19): planned -> active; the name can be corrected here. Supplier: agreement optional; subcontractor: signed agreement needed
  const keepLpos = async (l, D) => { for (const x of D.lpos.filter(x => !isSC(x) && x.parent_id !== l.id && grpKey(x, D) === 'sc' + l.id)) await api.updateLpo(x.id, { parent_id: l.id }); };   // his LPOs stay on the card when the name changes
  function planActivate(l, D) {
    const sp = isSup(l), was = noAg(l);
    sheet(`<h2 style="margin:0 0 4px">${t(was ? 'Upload an agreement' : sp ? 'Make the supplier active' : 'Make the subcontractor active')}</h2>
      <div class="field" style="margin-top:12px"><label>${t(sp ? 'Supplier name' : 'Subcontractor name')}</label><input class="input" id="panm" value="${esc(l.supplier || '')}"></div>
      <div class="field"><label>${t(sp && !was ? 'Agreement file (optional)' : 'Agreement file (PDF or photos)')}</label><input class="input" type="file" id="paf" accept="application/pdf,image/*" multiple></div>
      <div class="two"><div class="field"><label>${t(sp ? 'Agreement / reference no.' : 'Contract reference no.')}</label><input class="input" id="pano" dir="ltr"></div><div class="field"><label>${t(sp ? 'Agreement date' : 'Contract date')}</label><input class="input" type="date" id="padt" max="${today()}"></div></div>
      <p class="small muted">${t(sp && !was ? 'Without an agreement, leave the file, number and date empty. You can upload it later.' : 'Contract terms: Edit details on the card.')}</p>
      <button class="btn block" id="pago">${t(was ? 'Save' : 'Make active')}</button>`, (el, close) => { el.guard = true;
      $('#pago', el).onclick = async () => { const files = [...$('#paf', el).files], no = $('#pano', el).value.trim(), dt = $('#padt', el).value, nm = $('#panm', el).value.trim();
        if (!nm) return toast(t('Enter the name.'), true);
        const none = sp && !was && !files.length && !no && !dt;
        if (!none) { if (!files.length) return toast(t('Choose the agreement file.'), true); if (!no || !dt) return toast(t('Enter the number and date.'), true); }
        const b = $('#pago', el); b.disabled = true;
        try { await keepLpos(l, D);
          if (none) await api.updateLpo(l.id, { supplier: nm, details: { ...(l.details || {}), active: true } });
          else await api.activateCard(l, await docFromFiles(files), 'pdf', { po_number: no, po_date: dt, supplier: nm });
          toast(t('Saved')); close(); S.memo.proc = null; await renderProcurement(); const D2 = S.memo.proc, fresh = D2?.lpos.find(y => y.id === l.id); if (fresh) scCard(fresh, D2); }
        catch (err) { toast(err.message, true); b.disabled = false; } };
    });
  }
  function scEdit(l, D) {
    sheet(`<h2 style="margin:0 0 10px">${t('Edit details')}</h2>
      ${l.planned ? '' : `<div class="two"><div class="field"><label>${t('Subcontract no.')}</label><input class="input" id="sno" dir="ltr" value="${esc(l.po_number)}"></div><div class="field"><label>${t('Award date')}</label><input class="input" type="date" id="sdt" max="${today()}" value="${esc(l.po_date)}"></div></div>`}
      <div class="field"><label>${t(isSup(l) ? 'Supplier' : 'Subcontractor')}</label><input class="input" id="ssu" value="${esc(l.supplier || '')}"></div>
      ${scFields(l.details || {})}
      <div class="field"><label>${t('Remarks')}</label><input class="input" id="sre" value="${esc(l.remarks || '')}"></div>
      <button class="btn block" id="sgo2">${t('Save')}</button>`, (el, close) => { el.guard = true;
      $('#sgo2', el).onclick = async () => {
        const no = $('#sno', el)?.value.trim(), dt = $('#sdt', el)?.value; if (!l.planned && (!no || !dt)) return toast(t('Enter the number and date.'), true);
        const b = $('#sgo2', el); b.disabled = true;
        try { if (noAg(l) && supKey($('#ssu', el).value) !== supKey(l.supplier)) await keepLpos(l, D); const x = await api.updateLpo(l.id, { ...(l.planned ? {} : { po_number: no, po_date: dt }), supplier: $('#ssu', el).value.trim() || null, remarks: $('#sre', el).value.trim() || null, details: scRead(el, l.details || {}) });
          toast(t('Saved')); close(); S.memo.proc = null; await renderProcurement(); const fresh = S.memo.proc?.lpos.find(y => y.id === l.id); if (fresh) scCard(fresh, S.memo.proc); }
        catch (err) { toast(err.message, true); b.disabled = false; }
      };
    });
  }

  // Gerly records what the subcontractor reports for an item (when he gives no LPO): order date, expected / actual delivery
  function subStatus(r) {
    const man = r.po_source === 'subcontractor' || !r.lpo_id, mx = today();
    sheet(`<h2 style="margin:0 0 4px">${esc(r.material)}</h2><div class="small muted">${t(isSup(r.sc) ? 'Supplier' : 'Subcontract')} · ${esc(r.sc?.supplier || '')}</div>
      <p class="small muted">${t('Enter what the subcontractor reported. Leave a date empty if it has not happened yet.')}</p>
      ${r.lpo_id && r.po_source !== 'subcontractor' ? `<p class="small muted">${t('This item already has an LPO ({n}, {d}) – the order date comes from it.', { n: esc(r.po_number || ''), d: fmt(r.po_date) })}</p>` : ''}
      <div class="two">${man ? `<div class="field"><label>${t('Order date')}</label><input class="input" type="date" id="sso" max="${mx}" value="${r.po_source === 'subcontractor' ? r.po_date || '' : ''}"></div>
        <div class="field"><label>${t('Order ref. (optional)')}</label><input class="input" id="ssr" dir="ltr" value="${r.po_source === 'subcontractor' ? esc(r.po_number || '') : ''}"></div>` : ''}
        <div class="field"><label>${t('Expected delivery')}</label><input class="input" type="date" id="sse" value="${r.sub_expected || ''}"></div>
        <div class="field"><label>${t('Delivered on')}</label><input class="input" type="date" id="ssd" max="${mx}" value="${r.sub_delivery || ''}"></div></div>
      <div class="field"><label>${t('Note')}</label><input class="input" id="ssn" value="${esc(r.sub_note || '')}" placeholder="${t('e.g. confirmed by phone with the subcontractor')}"></div>
      <button class="btn block" id="ssgo">${t('Save')}</button>`, (el, close) => { el.guard = true;
      $('#ssgo', el).onclick = async () => {
        const o = $('#sso', el)?.value || null, d = $('#ssd', el).value || null;
        if (d && !o && man && !r.po) return toast(t('Enter the order date too.'), true);
        if (o && d && d < o) return toast(t('The delivery date is before the order date.'), true);
        const f = { sub_expected: $('#sse', el).value || null, sub_delivery: d, sub_note: $('#ssn', el).value.trim() || null, sub_updated_at: new Date().toISOString(), sub_updated_by: S.me.id };
        if (man) Object.assign(f, o ? { po_date: o, po_number: $('#ssr', el).value.trim() || null, po_source: 'subcontractor', lpo_id: null, po_entered_by: S.me.id, po_entered_at: new Date().toISOString() }
          : r.po_source === 'subcontractor' ? { po_date: null, po_number: null, po_source: null } : {});
        const b = $('#ssgo', el); b.disabled = true;
        try { await api.subItemStatus(r.id, f); toast(t('Saved')); close(); quiet(renderProcurement); } catch (err) { toast(err.message, true); b.disabled = false; }
      };
    });
  }

  // Gerly sets up a subcontract: which items are under it and which LPOs belong to it
  function scOrganise(l, D) {
    const items = D.rows.slice().sort((a, b) => (cardOf(b)?.id === l.id) - (cardOf(a)?.id === l.id) || (a.sn || 0) - (b.sn || 0));
    const lpos = D.lpos.filter(x => !isSC(x)).sort((a, b) => (b.parent_id === l.id) - (a.parent_id === l.id) || byName(a.supplier, b.supplier) || (a.po_date < b.po_date ? 1 : -1));
    const nm = id => D.lpos.find(x => x.id === id)?.supplier || '';
    sheet(`<h2 style="margin:0 0 4px">${t(isSup(l) ? 'Organise supplier' : 'Organise subcontract')}</h2><div class="small muted">${esc(l.supplier || '')} · ${noAg(l) ? t('Active') : l.planned ? t('Planned') : `<span dir="ltr">${esc(l.po_number)}</span>`}</div>
      <div class="field" style="margin-top:12px"><label>${t('Items under this subcontract')} <span class="muted small" id="oic"></span></label><input class="input sm" id="oq" placeholder="${t('Search material')}" style="margin-bottom:6px">
        <div class="lpo-items" id="oit">${items.map(r => `<label class="lpi" data-m="${esc(r.material.toLowerCase())}"><input type="checkbox" value="${r.id}" ${cardOf(r)?.id === l.id ? 'checked' : ''}><span>${esc(r.material)}<em>${esc(r.discipline || '')}${cardOf(r) && cardOf(r).id !== l.id ? ' · ' + t('now under {n}', { n: esc(cardOf(r).supplier || cardOf(r).po_number || '') }) + (cardOf(r).planned ? ' (' + t('Planned') + ')' : '') : ''}</em></span></label>`).join('')}</div></div>
      <div class="field"><label>${t('LPOs of this subcontractor')}</label>
        <div class="lpo-items" id="olp">${lpos.length ? lpos.map(x => `<label class="lpi"><input type="checkbox" value="${x.id}" ${x.parent_id === l.id ? 'checked' : ''}><span dir="ltr">${esc(x.po_number)}<em>${esc(x.supplier || '')} · ${fmt(x.po_date)}${x.parent_id && x.parent_id !== l.id ? ' · ' + t('now under {n}', { n: esc(nm(x.parent_id)) }) : ''}</em></span></label>`).join('') : `<p class="small muted">${t('No LPOs yet.')}</p>`}</div></div>
      <button class="btn block" id="ogo">${t('Save')}</button>`, (el, close) => { el.guard = true;
      itemSort(el, '#oit', D); const cnt = () => { $('#oic', el).textContent = t('{n} selected', { n: $$('#oit input:checked', el).length }); }; cnt();
      $$('#oit input', el).forEach(c => c.onchange = cnt);
      $('#oq', el).oninput = e => { const q = e.target.value.toLowerCase(); $$('#oit .lpi', el).forEach(x => x.classList.toggle('hidden', !!q && !x.dataset.m.includes(q))); };
      $('#ogo', el).onclick = async () => {
        if (!await askMove(D.rows.filter(r => r.sc && r.sc.id !== l.id && $(`#oit input[value="${r.id}"]`, el)?.checked), l.supplier || l.po_number || '')) return;
        const b = $('#ogo', el); b.disabled = true;
        try { await api.organiseSubcontract(l, $$('#oit input:checked', el).map(c => +c.value), $$('#olp input:checked', el).map(c => +c.value));
          toast(t('Saved')); close(); quiet(renderProcurement); } catch (err) { toast(err.message, true); b.disabled = false; }
      };
    });
  }

  // Roma reminds the consultant: her own email (Outlook) opens ready to send, listing the late submittals; the reminder is recorded
  function remindConsultant(list, wc) {
    const info = S.project.info || {}, cons = (info.contacts || []).filter(c => /consult/i.test(c.company || '') && c.email);
    const team = (info.team || []).filter(m => /project manager|planning/i.test(m.role || '') && m.email).map(m => m.email).filter(e => e !== S.me.email);
    sheet(`<h2 style="margin:0 0 4px">${t('Remind the consultant')}</h2><div class="small muted">${esc(info.consultant || '')}</div>
      <div class="field" style="margin-top:10px"><label>${t('To')}</label><input class="input" id="rto" dir="ltr" value="${esc(cons.map(c => c.email).join('; '))}"></div>
      <div class="field"><label>${t('Cc')}</label><input class="input" id="rcc" dir="ltr" value="${esc(team.join('; '))}"></div>
      <div class="field"><label>${t('Submittals')} <span class="muted small" id="rcn"></span></label><div class="lpo-items">${list.map(i => { const w = wc(i); return `<label class="lpi"><input type="checkbox" value="${i.id}" checked><span dir="ltr">${esc(i.ref || '#' + i.sn)}<em>${esc(i.description)} · ${t('submitted {d}', { d: fmt(w.since) })} · ${t('{n} working days late', { n: w.late })}</em></span></label>`; }).join('')}</div></div>
      <p class="small muted">${t('Your email app opens with the message ready – check it and press Send. The reminder date is recorded in the app.')}</p>
      <button class="btn block" id="rgo">${t('Open the email')}</button>`, (el, close) => {
      const cnt = () => { $('#rcn', el).textContent = t('{n} selected', { n: $$('.lpi input:checked', el).length }); }; cnt(); $$('.lpi input', el).forEach(c => c.onchange = cnt);
      $('#rgo', el).onclick = async () => {
        const sel = list.filter(i => $$('.lpi input:checked', el).some(c => c.value === String(i.id))); if (!sel.length) return toast(t('Tick at least one submittal.'), true);
        const to = $('#rto', el).value.trim(); if (!to) return toast(t('Enter the consultant’s email.'), true);
        const d = x => fmt(x).replace(/[⁦⁩]/g, ''), p = S.project;
        const lines = sel.map((i, k) => { const w = wc(i), cd = Math.round((new Date(today()) - new Date(w.since)) / 864e5); return `${k + 1}. ${i.ref || '#' + i.sn} – ${i.description}
    Submitted on ${d(w.since)} – under review for ${cd} days`; });
        const subj = `${p.code} ${p.name} – Reminder: overdue ${sel.length > 1 ? 'submittals' : 'submittal'} under review`;
        const body = `Dear Eng. ${(cons[0]?.name || '').replace(/^Eng\.\s*/, '') || 'Sir'},

Good day.

Kindly note that the following ${sel.length > 1 ? 'submittals' : 'submittal'} for ${p.code} ${p.name} ${sel.length > 1 ? 'are' : 'is'} overdue and still under your review:

${lines.join('\n')}

We kindly request you to expedite the review and return of the above to avoid unnecessary delays.

Best regards,
${S.me.full_name || ''}
Document Controller – MABANI`;
        try { await api.logReminder(p.id, sel.map(i => i.ref || '#' + i.sn), to); } catch (err) { console.warn(err); }
        location.href = `mailto:${encodeURIComponent(to).replace(/%3B/g, ';').replace(/%40/g, '@')}?cc=${encodeURIComponent($('#rcc', el).value.trim()).replace(/%3B/g, ';').replace(/%40/g, '@')}&subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
        toast(t('Reminder recorded')); close(); S.memo.rem = await api.reminders(p.id).catch(() => S.memo.rem); quiet(renderEngineering, true);
      };
    });
  }

  // ------------------------------------------------------------ UPLOADS: open, replace or delete (the person who uploaded it, or the administrator)
  const canProcFiles = () => can('po_dates') || can('delivery_notes') || isAdmin();
  // 2.23.1 (Amer 20-Dec): one Outlook email (.eml, unsent) to the consultant with the given files attached – weekly HSE report.
  // The daily report keeps its own version (2.16.11 / 2.22.4). o = { sub (html), subject, body(name), files: async () => [{ name, mime, bytes }], eml }
  function consEmailSheet(o) {
    const info = S.project.info || {}, cons = (info.contacts || []).filter(c => /consult/i.test(c.company || '') && c.email && !c.sub);
    const cc = [...new Set((info.team || []).filter(m => /project manager|planning/i.test(m.role || '') && m.email).map(m => m.email).filter(e => e !== S.me.email))];
    sheet(`<h2 style="margin:0 0 4px">${t(o.title || 'Email to the consultant for signature')}</h2><div class="small muted">${esc(info.consultant || '')} · ${o.sub}</div>
      <div class="field" style="margin-top:10px"><label>${t('To')}</label><input class="input" id="cmto" dir="ltr" value="${esc(o.to != null ? o.to : cons.map(c => c.email).join('; '))}"></div>
      <div class="field"><label>${t('Cc')}</label><input class="input" id="cmcc" dir="ltr" value="${esc(o.cc != null ? o.cc : cc.join('; '))}"></div>
      ${o.note ? `<div class="warnline" style="margin-bottom:8px">${t(o.note)}</div>` : ''}
      ${o.extra ? '<div id="cmx"></div>' : ''}
      <p class="small muted">${t(S.me.email_sig ? 'The app prepares the email with this report attached. Open the downloaded email file – Outlook shows it ready, with the attachment. Check it and press Send.' : 'The app prepares the email with this report attached. Open the downloaded email file – Outlook shows it ready, with the attachment. Add your signature (Insert › Signature) and press Send.')}</p>
      ${S.me.email_sig ? `<div class="small muted">${t('Your email signature (Account page) is added at the end:')}</div><img src="${esc(S.me.email_sig)}" alt="" style="max-width:100%;border:1px solid var(--line,#ddd);border-radius:6px;margin:4px 0 10px">` : ''}
      <button class="btn block" id="cmgo">${t('Prepare the email')}</button>`, (el, close) => {
      const xb = $('#cmx', el), go = $('#cmgo', el); if (xb) { go.disabled = true; o.extra(xb).finally(() => { go.disabled = false; }); }
      $('#cmgo', el).onclick = async () => {
        const to = $('#cmto', el).value.trim(); if (!to) return toast(t('Enter the consultant’s email.'), true);
        const b = $('#cmgo', el); b.disabled = true; b.textContent = t('Preparing email {i} of {n}…', { i: 1, n: 1 });
        try {
          const files = [...await o.files(), ...(xb && xb.logs ? xb.logs() : [])], body = o.body((cons[0]?.name || '').replace(/^Eng\.\s*/, ''));
          const enc = str => '=?UTF-8?B?' + btoa(unescape(encodeURIComponent(str))) + '?=';
          const b64 = u8 => { let x = ''; for (let i = 0; i < u8.length; i += 0x8000) x += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(x).replace(/.{76}/g, '$&\r\n'); };
          const u64 = str => btoa(unescape(encodeURIComponent(str))).replace(/.{76}/g, '$&\r\n');
          const bd = '----=_PMCS_' + Math.random().toString(36).slice(2), bd2 = bd + '_r', sig = /^data:image\/(png|jpeg);base64,/.exec(S.me.email_sig || '');
          const textPart = sig ? [`Content-Type: multipart/related; boundary="${bd2}"`, '', `--${bd2}`, 'Content-Type: text/html; charset="utf-8"', 'Content-Transfer-Encoding: base64', '',
              u64(`<html><body style="font-family:Calibri,Arial,sans-serif;font-size:11pt">${esc(body).replace(/\n/g, '<br>')}Best regards,<br><br><img src="cid:pmcs-sig" alt="" style="max-width:624px"></body></html>`), '',
              `--${bd2}`, `Content-Type: image/${sig[1]}; name="signature.${sig[1] === 'png' ? 'png' : 'jpg'}"`, 'Content-Transfer-Encoding: base64', 'Content-ID: <pmcs-sig>', `Content-Disposition: inline; filename="signature.${sig[1] === 'png' ? 'png' : 'jpg'}"`, '',
              S.me.email_sig.slice(sig[0].length).replace(/.{76}/g, '$&\r\n'), '', `--${bd2}--`, '']
            : ['Content-Type: text/plain; charset="utf-8"', 'Content-Transfer-Encoding: base64', '', u64(body.replace(/\n/g, '\r\n')), ''];
          const eml = [`To: ${to.replace(/;\s*/g, ', ')}`, $('#cmcc', el).value.trim() ? `Cc: ${$('#cmcc', el).value.trim().replace(/;\s*/g, ', ')}` : '', `Subject: ${enc(o.subject)}`, 'X-Unsent: 1', 'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${bd}"`, '',
            `--${bd}`, ...textPart,
            ...files.flatMap(f => [`--${bd}`, `Content-Type: ${f.mime}; name="${f.name}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${f.name}"`, '', b64(f.bytes), '']), `--${bd}--`, ''].filter((x, i) => x !== '' || i > 4).join('\r\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([eml], { type: 'message/rfc822' })); a.download = o.eml; document.body.appendChild(a); a.click(); a.remove();
          // 2.27.0: the administrator's To / Cc for this kind of email are kept with the project (not in the code) and offered to everyone next time
          if (o.remember && isAdmin()) { const v = { to, cc: $('#cmcc', el).value.trim() }, cur = (info.mail_lists || {})[o.remember] || {};
            if (v.to !== cur.to || v.cc !== cur.cc) { try { await api.saveMailList(S.project.id, o.remember, v); S.project.info = { ...info, mail_lists: { ...(info.mail_lists || {}), [o.remember]: v } }; } catch (e) { console.warn(e); } } }
          toast(t('Email ready – open the downloaded email and press Send')); close();
        } catch (err) { toast(err.message, true); b.disabled = false; b.textContent = t('Prepare the email'); }
      };
    });
  }
  function fileSheet(o) {
    const own = o.shared ? canProcFiles() : mine(o.by), acc = o.accept || 'application/pdf,image/*';   // LPOs, subcontracts and delivery notes: the whole procurement team (2.8.4)
    sheet(`<h2 style="margin:0 0 4px" dir="auto">${esc(o.title)}</h2>${o.sub ? `<div class="small muted">${esc(o.sub)}</div>` : ''}
      ${o.path ? `<button class="btn block" id="fso" style="margin-top:12px">${I.doc} ${t('Open the file')}</button>` : ''}
      ${o.extra ? `<button class="btn ghost block" id="fsx" style="margin-top:10px">${esc(o.extra.label)}</button>` : ''}
      ${own && o.replace ? `<label class="drop" for="fsr" style="margin-top:10px">${I.upload}<div><b id="fsrn">${t('Replace the file')}</b></div><div class="small muted">${t('Choose the correct file – the details stay the same.')}</div></label><input type="file" id="fsr" accept="${acc}" ${o.multiple === false ? '' : 'multiple'} class="hidden">` : ''}
      ${own && o.remove ? `<button class="btn ghost block" id="fsd" style="margin-top:10px;color:var(--late)">${t('Delete {w}', { w: o.what })}</button>${o.note ? `<p class="small muted">${esc(o.note)}</p>` : ''}` : ''}
      ${!own && (o.replace || o.remove) ? `<p class="small muted" style="margin-top:10px">${t(o.shared ? 'Only the procurement team (LPO or delivery-note access) can replace or delete it.' : 'Only the person who uploaded it, or the administrator, can replace or delete it.')}</p>` : ''}`, (el, close) => {
      if ($('#fso', el)) $('#fso', el).onclick = () => openFile(o.bucket, o.path, o.name);
      if ($('#fsx', el)) $('#fsx', el).onclick = () => { close(); o.extra.run(); };
      if ($('#fsr', el)) $('#fsr', el).onchange = async e => {
        const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
        $('#fsrn', el).textContent = t('Uploading…');
        try { await o.replace(files); toast(t('File replaced')); close(); o.after?.(); } catch (err) { toast(err.message, true); $('#fsrn', el).textContent = t('Replace the file'); }
      };
      if ($('#fsd', el)) $('#fsd', el).onclick = async () => {
        if (!confirm(t('Delete {w}? This cannot be undone.', { w: o.what }))) return;
        const b = $('#fsd', el); b.disabled = true;
        try { await o.remove(); toast(t('Deleted')); close(); o.after?.(); } catch (err) { toast(err.message, true); b.disabled = false; }
      };
    });
  }

  // ------------------------------------------------------------ ARCHIVE delivery notes / LPOs to the laptop, one folder per reporting week (files stay in the app)
  const weekEnd = d => { const w = new Date(d + 'T00:00:00Z').getUTCDay(); return addDays(d, (7 - w) % 7); };   // Sunday cut-off on or after the date
  // one archive card for all procurement documents (2.9.6): LPOs and contracts go to "LPOs", delivery notes to "Delivery Notes", one folder per reporting week
  const ARCH_DIR = { lpo: 'LPOs', dn: 'Delivery Notes' };
  const archDue = groups => { const dd = S.project.data_date; return groups.flatMap(g => g.rows.filter(r => !r.archived && r.date && dd && r.date <= dd).map(r => ({ ...r, kind: g.kind }))); };
  function docArchiveCard(groups) {
    if (!can('review')) return '';
    const dd = S.project.data_date, due = archDue(groups), done = groups.reduce((n, g) => n + g.rows.filter(r => r.archived).length, 0);
    const nL = due.filter(r => r.kind === 'lpo').length, nD = due.filter(r => r.kind === 'dn').length;
    return `<div class="card" style="margin-top:16px"><div class="ov-h">${t('Archive to the laptop')}</div>
      <p class="small muted" style="margin-top:0">${t('Saves LPOs, contracts and delivery notes, each completed week in its own folder (WR-xx, Monday – Sunday), inside "LPOs" and "Delivery Notes". Choose the project folder once. The files also stay in the app.')}</p>
      <button class="btn ghost block" id="docarch" ${window.showDirectoryPicker && due.length ? '' : 'disabled'}>${t('Archive {n} file(s) up to {d}', { n: due.length, d: fmt(dd) })}</button>
      ${due.length ? `<p class="small muted" style="margin:6px 0 0">${t('{a} LPO / contract file(s) · {b} delivery note(s)', { a: nL, b: nD })}</p>` : ''}
      <p class="small muted" id="docst">${window.showDirectoryPicker ? (done ? t('{n} already archived.', { n: done }) : '') : t('Saving to a folder needs Chrome or Edge on the laptop.')}</p></div>`;
  }
  function bindDocArchive(groups) {
    const b = $('#docarch'); if (!b) return;
    b.onclick = async () => {
      const due = archDue(groups); if (!due.length) return;
      b.disabled = true;
      try {
        const reps = (S.reports || await api.reports(S.project.id)).filter(r => r.report_type === 'Weekly' && r.report_no);
        const ref = reps.sort((a, c) => c.data_date.localeCompare(a.data_date))[0];
        const wr = cut => { if (!ref) return ''; const n = ref.report_no + Math.round((new Date(cut) - new Date(ref.data_date)) / 6048e5); return 'WR-' + String(n).padStart(2, '0') + ' '; };
        const clean = s => fmt(s).replace(/[⁦⁩]/g, '');
        const items = due.map(r => { const cut = weekEnd(r.date);
          return { dir: [ARCH_DIR[r.kind], `${wr(cut)}${clean(addDays(cut, -6))} to ${clean(cut)}`], name: r.name, blob: () => api.fileBlob(r.bucket, r.path),
            onStep: i => $('#docst').textContent = t('Saving {a} of {b}…', { a: i + 1, b: due.length }) }; });
        const where = await writeFiles('pmcs-docs', items);
        for (const k of ['lpo', 'dn']) { const ids = due.filter(r => r.kind === k).map(r => r.id); if (ids.length) await api.markArchived(k, ids); }
        toast(t('{n} file(s) archived in "{d}"', { n: due.length, d: where })); quiet(renderProcurement);
      } catch (err) { if (err.name !== 'AbortError') toast(err.message, true); b.disabled = false; $('#docst').textContent = t('Nothing was marked as archived.'); }
    };
  }

  async function renderProcurement(keep) {
    if (!can('po_dates') && !can('view_status') && !can('delivery_notes')) return renderHome();
    S.memo = S.memo || {};
    if (!(keep === true && S.memo.proc)) { shell('Procurement', `<div class="empty">${t('Loading…')}</div>`, { back: true }); S.memo.proc = await procData(); }
    const D = S.memo.proc; const P = S.pr = S.pr || { f: 'attention', lead: '', q: '' };
    const R = D.rows, c = s => R.filter(r => r.state === s).length; R.forEach(r => r.disc = procDisc(r));
    const attention = r => ['polate', 'dlate', 'podue'].includes(r.state) || r.mism.length || r.stale;
    const fMatch = (r, k) => k === 'attention' ? attention(r) : k === 'mism' ? r.mism.length : k === 'stale' ? r.stale : k === 'po' ? ['po', 'dlate'].includes(r.state) : r.state === k;
    const procEv = (r, k, w) => k === 'lpo' ? (r.lpos || []).some(l => inWin(l.po_date, w)) || inWin(r.po, w) : k === 'del' ? D.dns.some(d => d.procurement_item_id === r.id && inWin(d.received_date, w)) || inWin(r.del, w) : k === 'appr' ? inWin(r.apprDate, w) : false;
    const list0 = R.filter(r => anyOf(P.f, k => fMatch(r, k)) && anyOf(P.lead, k => k === 'long' ? r.longLead : !r.longLead) && anyOf(P.dc, d => r.disc === d) && evPass(P, (k, w) => procEv(r, k, w))
      && (!P.q || (r.material + ' ' + (r.discipline || '') + ' ' + (r.L.supplier || '')).toLowerCase().includes(P.q.toLowerCase())));
    if (S.pnew && !R.some(r => procNew(r, D))) S.pnew = false;
    const list = S.pnew ? R.filter(r => procNew(r, D)) : list0;   // "Show only new" overrides the other filters
    const kpi = (k, label, v, cls = '') => `<button class="ek ${cls} ${isOn(P.f, k) ? 'on' : ''}" data-f="${k}"><b>${v}</b><span>${t(label)}</span></button>`;
    const V = P.v || 'items', nDocs = dnGroupsCount(D);
    shell('Procurement', `
      ${!D.up ? `<div class="warnline" style="margin-bottom:10px">${t('Planned LPO and delivery dates come from the submittal log – waiting for the first upload by document control.')}</div>` : ''}
      ${(() => { const n = R.length, ord = R.filter(r => r.po || r.del).length, dl = R.filter(r => r.state === 'delivered').length, pt = c('part'), scs = R.filter(r => r.sc), ll = R.filter(r => r.longLead), llo = ll.filter(r => r.po || r.del).length, pct = x => n ? Math.round(x / n * 100) + '%' : '–';
        return `<details class="hacc" style="margin-bottom:10px"><summary><span class="t">${t('Totals to date')}</span><span class="s">${t('Ordered')} ${pct(ord)} · ${t('Delivered')} ${pct(dl)}</span><i class="car"></i></summary><div style="padding:4px 14px 12px">
          <div class="kv kvr"><span>${t('Ordered')} ${tip('pr_ord')}</span><b class="ac">${t('{a} of {n}', { a: ord, n })} · ${pct(ord)}</b>
          <span>${t('Delivered')} ${tip('pr_del')}</span><b class="ac">${t('{a} of {n}', { a: dl, n })} · ${pct(dl)}${pt ? ' · ' + t('{n} partly', { n: pt }) : ''}</b>
          <span>${t('Not ordered yet')} ${tip('pr_not')}</span><b>${n - ord}</b>
          ${ll.length ? `<span>${t('Long lead ordered')} ${tip('pr_ll')}</span><b><span class="ac">${t('{a} of {n}', { a: llo, n: ll.length })}</span></b>` : ''}
          ${scs.length ? `<span>${t('Under subcontracts / suppliers')} ${tip('pr_sc', '', t('{a} item(s) · {b} awaiting the subcontractor’s order', { a: scs.length, b: scs.filter(r => r.state === 'sub').length }) + (scs.some(r => r.po || r.del) ? ' · ' + t('{n} ordered / delivered', { n: scs.filter(r => r.po || r.del).length }) : ''))}</span><b>${scs.length}</b>` : ''}
          <span>${t('LPOs uploaded')} ${tip('pr_lpo')}</span><b>${D.lpos.filter(l => !isSC(l)).length}</b>
          <span>${t('Subcontracts / agreements')} ${tip('pr_scu')}</span><b>${D.lpos.filter(l => isSC(l) && !l.planned).length}${D.lpos.some(l => l.planned && !noAg(l)) ? ' · ' + t('{n} planned', { n: D.lpos.filter(l => l.planned && !noAg(l)).length }) : ''}</b>
          <span>${t('Delivery notes uploaded')} ${tip('pr_dn')}</span><b>${D.dns.length}</b></div>
</div></details>`; })()}
      ${newBar(PK, 'pnew')}
      <div class="seg2" style="display:flex;gap:6px;margin:4px 0 12px"><button class="chip ${V === 'items' ? 'on' : ''}" data-v="items" style="flex:1">${ndot(R.some(r => procNew(r, D)))}${t('Items')} <span class="n">${R.length}</span></button><button class="chip ${V === 'docs' ? 'on' : ''}" data-v="docs" style="flex:1">${ndot(D.lpos.some(l => isNew('lpo', l.id)) || D.dns.some(d => isNew('dn', d.id)) || NW.ch.size && newCount(['sup']) > 0)}${t('Suppliers & subcontracts')} <span class="n">${nDocs}</span></button></div>
      ${V === 'items' ? `
      <div class="ekpi${c('part') ? ' k7' : ''}">${kpi('all', 'Items', R.length)}${kpi('podue', 'Ready for LPO, due now', c('podue'), 'warn')}${kpi('polate', 'LPO overdue', c('polate'), 'bad')}${kpi('po', 'Ordered – not delivered', c('po') + c('dlate'), 'rev')}${kpi('dlate', 'Delivery late', c('dlate'), 'bad')}${c('part') ? kpi('part', 'Partly delivered', c('part'), 'warn') : ''}${kpi('delivered', 'Delivered', c('delivered'), 'ok')}</div>
      <div style="margin-top:10px">${fPanel(`      <div class="chips" style="margin:10px 0 6px"><button class="chip ${isOn(P.f, 'all') ? 'on' : ''}" data-f="all">${t('All')}</button><button class="chip ${isOn(P.f, 'attention') ? 'on' : ''}" data-f="attention">${t('Needs attention')}</button><button class="chip ${isOn(P.f, 'await') ? 'on' : ''}" data-f="await">${t('Awaiting approval')}</button>${R.some(r => r.sc) ? `<button class="chip ${isOn(P.f, 'sub') ? 'on' : ''}" data-f="sub">${t('Under subcontract / supplier – order pending')}<span class="n">${c('sub')}</span></button>` : ''}${R.some(r => r.stale) ? `<button class="chip ${isOn(P.f, 'stale') ? 'on' : ''}" data-f="stale">${t('No subcontractor update 14+ days')}<span class="n">${R.filter(r => r.stale).length}</span></button>` : ''}<button class="chip ${isOn(P.f, 'mism') ? 'on' : ''}" data-f="mism">${t('Differs from log')}<span class="n">${R.filter(r => r.mism.length).length}</span></button>
        </div><div class="chips" style="margin:0 0 8px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('Lead time:')}</span><button class="chip ${isOn(P.lead, '') ? 'on' : ''}" data-lead="">${t('Any')}</button><button class="chip ${isOn(P.lead, 'long') ? 'on' : ''}" data-lead="long">${t('Long lead')}</button><button class="chip ${isOn(P.lead, 'short') ? 'on' : ''}" data-lead="short">${t('Short lead')}</button></div>
        ${discRow(P.dc, R.map(r => r.disc), 'pdc')}
        ${whenRow(P, [['appr', 'Material approved'], ['lpo', 'LPO issued'], ['del', 'Delivered']], 'p')}`, list.length)}</div>
        <div id="psr" class="ddrow"></div><div class="chips" id="psort">${[['urg', 'Priority'], ['date', 'Date needed'], ['disc', 'Discipline'], ['az', 'A–Z']].map(([k, l]) => `<button class="chip ${(P.sort || 'urg') === k ? 'on' : ''}" data-sort="${k}">${t(l)}</button>`).join('')}</div>
      <input class="input" id="pq" placeholder="${t('Search material or supplier')}" value="${esc(P.q)}" style="margin-bottom:10px">
      <div class="list">${list.length ? sortedItems(list, P.sort || 'urg') : `<div class="empty">${t('Nothing in this filter.')}</div>`}</div>`
      : (D.lpos.length || D.dns.length ? lpoGroups(D, R, P) : `<div class="empty">${t('No LPOs or delivery notes yet.')}</div>`)}`, { back: true, right: can('po_dates') || can('delivery_notes') || canPlan() ? `<button class="btn sm" id="padd1" style="margin-inline-start:auto">+ ${t('Add')}</button>` : '' });
    selRow($('#psr'), [[$('#psort'), 'Sort by']]); if ($('#pq') && $('#psr')) $('#psr').prepend($('#pq'));
    bindProcAdd(D);
    $$('[data-v]').forEach(b => b.onclick = () => { P.v = b.dataset.v; soft(renderProcurement); });
    bindNewBar(PK, 'pnew', () => soft(renderProcurement));
    $$('details[data-g]').forEach(d => d.ontoggle = () => { P.open = P.open || {}; P.open[d.dataset.g] = d.open; });
    const lpoRows = D.lpos.filter(l => l.file_path).map(l => ({ id: l.id, archived: l.archived, date: l.po_date, bucket: 'lpos', path: l.file_path, name: `${l.po_date} LPO ${safeName(l.po_number)}${l.supplier ? ' - ' + safeName(l.supplier) : ''} (${l.id}).${(l.file_path.split('.').pop() || 'pdf').toLowerCase()}` }));
    const nm0 = {}; R.forEach(r => nm0[r.id] = r.material);
    const dnRows = D.dns.map(d => ({ id: d.id, archived: d.archived, date: d.received_date, bucket: 'delivery-notes', path: d.file_path,
      name: `${d.received_date} DN ${safeName(d.dn_number || 'no number')}${d.supplier ? ' - ' + safeName(d.supplier) : ''} - ${safeName(d.record_only ? 'Record only' : nm0[d.procurement_item_id] || '')} (${d.id}).pdf` }));
    if (can('review') && V === 'docs') { const ag = [{ kind: 'lpo', rows: lpoRows }, { kind: 'dn', rows: dnRows }]; $('main').insertAdjacentHTML('beforeend', docArchiveCard(ag)); bindDocArchive(ag); }
    $$('main [data-dn]').forEach(el => el.onclick = () => dnSheet(D.dns.find(x => String(x.id) === el.dataset.dn), D));
    $$('main [data-adddn]').forEach(b => b.onclick = () => dnForm(D, { supplier: b.dataset.adddn }));
    if ($('#adddn')) $('#adddn').onclick = () => dnForm(D);
    $$('[data-f]').forEach(b => b.onclick = () => { S.pnew = false; P.f = msel(P.f, b.dataset.f, 'attention'); soft(renderProcurement); });
    bindWhen(P, 'p', () => soft(renderProcurement));
    $$('[data-lead]').forEach(b => b.onclick = () => { S.pnew = false; P.lead = msel(P.lead, b.dataset.lead); soft(renderProcurement); });
    $$('[data-pdc]').forEach(b => b.onclick = () => { S.pnew = false; P.dc = msel(P.dc, b.dataset.pdc); soft(renderProcurement); });
    $$('[data-sort]').forEach(b => b.onclick = () => { P.sort = b.dataset.sort; soft(renderProcurement); });
    $$('[data-gs]').forEach(b => b.onclick = () => { P.gs = b.dataset.gs; soft(renderProcurement); });
    $$('[data-ci]').forEach(b => b.onclick = () => { P.ci = b.dataset.ci; renderProcurement(); });
    if ($('#pq')) $('#pq').oninput = e => { S.pnew = false; P.q = e.target.value; clearTimeout(P.tq); P.tq = setTimeout(() => soft(renderProcurement).then(() => { const q = $('#pq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }), 350); };
    $$('[data-r]').forEach(el => el.onclick = () => procSheet(R.find(r => String(r.id) === el.dataset.r), D));
    $$('[data-org]').forEach(b => b.onclick = () => scOrganise(D.lpos.find(x => String(x.id) === b.dataset.org), D));
    $$('[data-card]').forEach(b => b.onclick = () => { const g = (D.groups || []).find(x => x.k === b.dataset.card); if (!g) return; g.sc ? scCard(g.sc, D) : supCard(g, D); });
    $$('[data-lpo]').forEach(el => el.onclick = () => { const l = D.lpos.find(x => String(x.id) === el.dataset.lpo); markSeen([['lpo', l.id]]); el.querySelector('.ndot')?.remove(); if (isSC(l)) return scCard(l, D);
      fileSheet({ title: l.po_number, sub: `${l.supplier || ''} · ${fmt(l.po_date)} · ${(l.item_ids || []).map(id => R.find(r => r.id === id)?.material).filter(Boolean).join(', ')}`, bucket: 'lpos', path: l.file_path, by: l.entered_by, shared: true,
        what: t(isSC(l) ? 'this subcontract' : 'this LPO'), note: t(isSC(l) ? 'The items go back to the main list. Their own LPOs stay.' : 'The items keep their first LPO date from the remaining LPOs.'),
        extra: isSC(l) && can('po_dates') ? { label: t('Organise items and LPOs'), run: () => scOrganise(l, D) } : !isSC(l) && canEditLpo() ? { label: t('Edit items and quantities'), run: () => lpoEdit(l, D) } : null,
        replace: async files => api.replaceLpoFile(l, await docFromFiles(files)), remove: () => api.delLpo(l), after: () => quiet(renderProcurement) }); });
    $$('main [data-open]').forEach(b => b.onclick = () => { const [bk, p] = b.dataset.open.split('|'); openFile(bk, p); }); bindViews($('main'));
  }
  // 2.9.10: correct an uploaded LPO – number, date, supplier, the items it covers and each item's quantity (no new upload)
  const canEditLpo = () => can('po_dates') || isAdmin();
  function lpoEdit(l, D, back) {
    const pick = new Set(l.item_ids || []), Q = { ...(l.details?.qty || {}) };
    const lpi = r => `<label class="lpi" data-m="${esc((r.material + ' ' + (r.discipline || '')).toLowerCase())}"><input type="checkbox" value="${r.id}" ${pick.has(r.id) ? 'checked' : ''}><span>${esc(r.material)}<em>#${r.sn} · ${esc(r.discipline || '')}${r.sc ? ' · ' + t('Subcontract') + ': ' + esc(r.sc.supplier || '') : ''}</em></span></label>`;
    const order = D.rows.slice().sort((a, b) => (pick.has(b.id) - pick.has(a.id)) || a.sn - b.sn);
    sheet(`${back ? `<button class="backlink" id="eback">‹ ${t('Back to {n}', { n: esc(back.name) })}</button>` : ''}<h2 style="margin:0 0 4px">${t('Edit LPO')}</h2><div class="small muted">${t('Correct the details, the items and the quantities. The file stays the same.')}</div>
      <div class="two" style="margin-top:10px"><div class="field"><label>${t('LPO number')}</label><input class="input" id="eno" dir="ltr" value="${esc(l.po_number || '')}"></div><div class="field"><label>${t('LPO date')}</label><input class="input" type="date" id="edt" max="${today()}" value="${esc(l.po_date || '')}"></div></div>
      <div class="field"><label>${t('Supplier')}</label><input class="input" id="esu" value="${esc(l.supplier || '')}"></div>
      <div class="field"><label>${t('Items covered by this LPO')} <span class="muted small" id="ecnt"></span></label><input class="input sm" id="eq" data-nodraft placeholder="${t('Search material')}" style="margin-bottom:6px"><div class="lpo-items" id="eit">${order.map(lpi).join('')}</div></div>
      <div class="field"><label>${t('Quantity ordered')}</label>${unitList()}<div id="eqty"></div></div>
      <div class="field"><label>${t('Remarks')}</label><input class="input" id="ere" value="${esc(l.remarks || '')}"></div>
      <button class="btn block" id="ego">${t('Save changes')}</button>`, (el, close) => { el.guard = true;
      if ($('#eback', el)) $('#eback', el).onclick = () => { close(); back.go(); };
      const rows = () => { $$('#eqty [data-iq]', el).forEach(x => { Q[x.dataset.iq] = { ...(Q[x.dataset.iq] || {}), [x.dataset.k]: x.dataset.k === 'q' ? x.value : x.value }; });
        const rs = D.rows.filter(r => pick.has(r.id)); $('#ecnt', el).textContent = t('{n} selected', { n: rs.length });
        $('#eqty', el).innerHTML = rs.length ? rs.map(r => `<div class="qrow"><div class="small" style="flex:1;min-width:0">${esc(r.material)}</div><input class="input sm" data-iq="${r.id}" data-k="q" inputmode="decimal" dir="ltr" placeholder="${t('Qty')}" value="${esc(Q[r.id]?.q ?? '')}" style="width:96px"><input class="input sm" data-iq="${r.id}" data-k="u" list="unitl" placeholder="${t('Unit')}" value="${esc(Q[r.id]?.u || '')}" style="width:76px"></div>${shareRow(Q[r.id], k => `data-iq="${r.id}" data-k="${k}"`)}`).join('')
          : `<p class="small muted" style="margin:0">${t('Tick the items first.')}</p>`; };
      itemSort(el, '#eit', D); rows();
      $$('#eit input', el).forEach(c => c.onchange = () => { c.checked ? pick.add(+c.value) : pick.delete(+c.value); rows(); });
      $('#eq', el).oninput = e => { const q = e.target.value.toLowerCase(); $$('#eit .lpi', el).forEach(x => x.classList.toggle('hidden', !!q && !x.dataset.m.includes(q))); };
      $('#ego', el).onclick = async () => {
        const no = $('#eno', el).value.trim(), dt = $('#edt', el).value;
        if (!no) return toast(t('Enter the LPO number.'), true); if (!dt || dt > today()) return toast(t('Enter the LPO date – not in the future.'), true);
        if (!pick.size) return toast(t('Tick at least one item – or delete the LPO.'), true);
        const qty = {}; let badQ = false; $$('#eqty [data-iq][data-k="q"]', el).forEach(x => { const v = numF(x.value), g = k => $(`#eqty [data-iq="${x.dataset.iq}"][data-k="${k}"]`, el).value; if (v != null) { if (nzq(g('t')) != null && nzq(g('t')) < v) badQ = true; qty[x.dataset.iq] = { q: v, u: g('u').trim() || null, ...shareVal(v, g('t'), g('o')) }; } });
        if (badQ) return toast(t('The quantity on the LPO cannot be less than this project’s quantity.'), true);
        const b = $('#ego', el); b.disabled = true; b.textContent = t('Saving…');
        try { const ids = [...pick], was = l.item_ids || [];
          await api.updateLpo(l.id, { po_number: no, po_date: dt, supplier: $('#esu', el).value.trim() || null, remarks: $('#ere', el).value.trim() || null, item_ids: ids, details: { ...(l.details || {}), qty } });
          await api.firstPo(S.project.id, [...new Set([...was, ...ids])]);   // first LPO date of every item touched
          toast(t('LPO updated')); close(); S.memo.proc = null; quiet(renderProcurement); }
        catch (err) { toast(err.message, true); b.disabled = false; b.textContent = t('Save changes'); } };
    });
  }
  function lpoForm(D, pre = {}) {
    const pick = new Set(pre.item ? [pre.item] : []);
    const lpi = r => `<label class="lpi" data-m="${esc((r.material + ' ' + (r.discipline || '')).toLowerCase())}"><input type="checkbox" value="${r.id}"><span>${esc(r.material)}<em>${esc(r.discipline || '')} · ${t(pst(r)[1])}${r.po ? ' · ' + t('LPO {d}', { d: fmt(r.po) }) : ''}${r.added_by ? ' · ' + t('Added') : ''}${r.sc ? ' · ' + t('Subcontract') + ': ' + esc(r.sc.supplier || r.sc.po_number) : ''}</em></span></label>`;
    const order = D.rows.slice().sort((a, b) => ({ polate: 0, podue: 1, sub: 2, appr: 2, await: 3, po: 4, dlate: 4, delivered: 5 }[a.state] - { polate: 0, podue: 1, sub: 2, appr: 2, await: 3, po: 4, dlate: 4, delivered: 5 }[b.state]) || a.sn - b.sn);
    sheet(`<h2 style="margin:0 0 10px">${t(pre.parent ? 'Subcontractor’s LPO' : pre.type ? { lpo: 'Add LPO', supplier: 'Active supplier', subcontract: 'Active subcontractor' }[pre.type] : 'Add LPO / Subcontract')}</h2>
      ${pre.parent ? '' : `<div class="seg" id="ltype" style="display:${pre.type ? 'none' : 'flex'};gap:6px;margin-bottom:10px">${Object.entries(DOCT).map(([k, l]) => `<button type="button" class="chip ${k === 'lpo' ? 'on' : ''}" data-t="${k}">${t(l)}</button>`).join('')}</div>`}
      <p class="small muted hidden" id="lscn" style="margin:0 0 8px">${t('Tick all the items of this subcontract. They move under the subcontract; each item shows as ordered when you record the subcontractor’s order date or upload his LPO.')}</p>
      <button type="button" class="btn block" id="lscan" style="margin-bottom:8px">${I.cam} ${t('Scan document')}</button>
      <label class="drop" for="lf">${I.upload}<div><b id="lfn">${t('File – PDF or photos')}</b></div></label><div id="locr" class="small muted hidden" style="margin:6px 2px"></div><input type="file" id="lf" accept="application/pdf,image/*" multiple class="hidden">
      ${pasteBox('lpc')}
      <div class="two" style="margin-top:10px"><div class="field"><label id="lnol">${t('LPO number')}</label><input class="input" id="lno" dir="ltr" placeholder="BBMLPO1020-4"></div><div class="field"><label id="ldtl">${t('LPO date')}</label><input class="input" type="date" id="ldt" max="${today()}"></div></div>
      <div class="field"><label id="lsul">${t('Supplier')}</label><input class="input" id="lsu" list="lsul2" autocomplete="off" placeholder="${t('e.g. Bucomac')}" value="${esc(pre.supplier || '')}"><datalist id="lsul2">${[...new Map(D.lpos.filter(l => l.supplier).map(l => [supKey(l.supplier), l.supplier])).values()].map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      <div class="field"><label id="litl">${t('Items covered by this LPO')} <span class="muted small" id="lcnt"></span></label><input class="input sm" id="lq" data-nodraft placeholder="${t('Search material')}" style="margin-bottom:6px">
        <div class="lpo-items" id="lit">${order.map(lpi).join('')}</div>
        <button type="button" class="linkbtn" id="lnew" style="margin-top:6px">+ ${t('Item not in the list')}</button>
        <div id="lnewf" class="hidden card flat" style="margin-top:6px"><div class="two"><div class="field"><label>${t('Material')}</label><input class="input" id="lnm" placeholder="${t('e.g. Post-tension')}"></div>
          <div class="field"><label>${t('Discipline')}</label><select class="input" id="lnd">${[...new Set(D.rows.map(r => r.discipline).filter(Boolean))].map(d => `<option>${esc(d)}</option>`).join('')}</select></div></div>
          <button type="button" class="btn ghost block" id="lnadd">${t('Add to the procurement list')}</button></div>
        <p class="small muted hidden" id="lmore" style="margin:6px 0 0"></p></div>
      <div class="field" id="lqtw"><label>${t('Quantity ordered (optional)')}</label>${unitList()}<div id="lqty"><p class="small muted" style="margin:0">${t('Tick the items first.')}</p></div></div>
      <div id="lscd" class="hidden">${scFields({})}</div>
      <div class="field"><label>${t('Remarks')}</label><input class="input" id="lre"></div>
      <div class="err" id="lerr" role="alert"></div><button class="btn block" id="lgo">${t('Save LPO')}</button>`, (el, close) => {
      let files = [], type = 'lpo'; const bad = m => { const e = $('#lerr', el); e.textContent = m; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      el.guard = true; el.draft = { key: `lpo:${S.project.id}:${pre.parent || ''}${pre.type ? ':' + pre.type : ''}`, getFiles: () => files, getExtra: () => ({ type }),
        setFiles: fs => { files = fs; $('#lfn', el).textContent = files.length === 1 ? files[0].name : t('{n} photos', { n: files.length }); },
        setExtra: o => { if (o.type && o.type !== type) $(`#ltype [data-t="${o.type}"]`, el)?.click(); } };
      if (pre.item) { const c = $(`#lit input[value="${pre.item}"]`, el); if (c) { c.checked = true; c.closest('.lpi').parentNode.prepend(c.closest('.lpi')); } $('#lcnt', el).textContent = t('{n} selected', { n: 1 }); }
      itemSort(el, '#lit', D); setTimeout(() => qtyRows(), 0);
      $$('#ltype [data-t]', el).forEach(b => b.onclick = () => { if (type !== b.dataset.t) el.touch?.(); type = b.dataset.t; $$('#ltype [data-t]', el).forEach(x => x.classList.toggle('on', x === b));
        const sc = isSC(type), sp = isSup(type);
        $('#lnol', el).textContent = t(sp ? 'Agreement / reference no.' : sc ? 'Subcontract no.' : 'LPO number'); $('#ldtl', el).textContent = t(sp ? 'Agreement date' : sc ? 'Award date' : 'LPO date');
        $('#lsul', el).textContent = t(sc && !sp ? 'Subcontractor' : 'Supplier'); $('#litl', el).firstChild.textContent = t(sp ? 'Items supplied under this agreement' : sc ? 'Items under this subcontract' : 'Items covered by this LPO') + ' ';
        $('#lscn', el).classList.toggle('hidden', !sc); $('#lscd', el).classList.toggle('hidden', !sc); $('#lgo', el).textContent = t(sp ? 'Save supplier agreement' : sc ? 'Save subcontract' : 'Save LPO'); more(); qtyRows(); });
      if (pre.type && pre.type !== 'lpo') setTimeout(() => $(`#ltype [data-t="${pre.type}"]`, el)?.onclick(), 0);
      $('#lpcgo', el).onclick = () => { const o = parseClaude($('#lpc', el).value); if (!o.kind || o.kind === 'DN') return toast(t('Paste the LPO or contract answer from Claude.'), true);
        const ty = o.kind === 'CONTRACT' ? (/supplier|supply/i.test(o.type || '') ? 'supplier' : 'subcontract') : 'lpo'; if (!pre.parent) $(`#ltype [data-t="${ty}"]`, el)?.click();
        setV(el, '#lno', cleanRef(o['lpo no'] || o['reference no'] || o['contract no'])); setV(el, '#ldt', o['lpo date'] || o['contract date'] || o.date); setV(el, '#lsu', o.supplier || o.party || o.subcontractor);
        const miss = []; o.items.forEach(it => { const r = nmMatch(D.rows, it.name); if (!r) return miss.push(it.name); const c = $(`#lit input[value="${r.id}"]`, el); if (c && !c.checked) { c.checked = true; c.onchange(); } if (it.q != null) { const qi = $(`#lqty [data-iq="${r.id}"][data-k="q"]`, el), ui = $(`#lqty [data-iq="${r.id}"][data-k="u"]`, el); if (qi) qi.value = it.q; if (ui && it.u) ui.value = it.u; } });
        if (ty !== 'lpo') { const m = { amount: '#scv', pricing: '#scpb', breakdown: '#scbk', duration: '#scdu', start: '#scs', finish: '#scf', scope: '#scw', payment: '#sc_payment', advance: '#sc_advance', retention: '#sc_retention', security: '#sc_security', penalty: '#sc_penalty', dlp: '#sc_dlp', warranty: '#sc_warranty', contact: '#scn', position: '#sct', mobile: '#scp', office: '#sco2', email: '#sce', address: '#sca' };
          Object.entries(m).forEach(([k, sel]) => setV(el, sel, k === 'amount' ? String(numF(String(o[k] || '').replace(/[^\d.]/g, '')) ?? '') : k === 'pricing' ? (/lump/i.test(o[k] || '') ? 'Lump sum' : /supply/i.test(o[k] || '') ? 'Unit rates – supply only' : /measur|unit/i.test(o[k] || '') ? 'Re-measured (unit rates)' : '') : o[k]));
          $$('details.fdet:not(.pcl)', el).forEach(x => x.open = true); }
        setV(el, '#lre', o.remarks); $('.pcl', el).open = false;
        toast(miss.length ? t('Filled – not found in the list, tick by hand: {m}', { m: miss.join(', ') }) : t('Filled – please check')); };
      const lpoRead = async (fs, cs) => { if (isSC(type)) return; const o = $('#locr', el); o.classList.remove('hidden'); o.textContent = t('Reading the document…');
        try { const raw = await readDoc(fs, cs, {}), r = parseLPO(raw.text, { suppliers: [...new Set(D.lpos.map(l => l.supplier).filter(Boolean))], items: D.rows }); if (!el.isConnected) return; const got = [];
          if (r.no && !$('#lno', el).value) { setV(el, '#lno', r.no); got.push(t('LPO number')); } if (r.date && !$('#ldt', el).value) { setV(el, '#ldt', r.date); got.push(t('LPO date')); } if (r.supplier && !$('#lsu', el).value) { setV(el, '#lsu', r.supplier); got.push(t('Supplier')); }
          if (!pick.size) r.items.forEach(id => { const c = $(`#lit input[value="${id}"]`, el); if (c && !c.checked) { c.checked = true; c.onchange(); c.closest('.lpi').parentNode.prepend(c.closest('.lpi')); } }); if (pick.size && r.items.length) got.push(t('{n} items', { n: r.items.length }));
          o.textContent = got.length ? t('Read from the document: {l}. Please check.', { l: got.join(', ') }) : t('Nothing could be read – please type the details.'); }
        catch (e) { o.textContent = t('Nothing could be read – please type the details.'); } };
      $('#lscan', el).onclick = () => scanDoc((fs, cs) => { files = fs; $('#lfn', el).textContent = t('{n} pages / photos', { n: fs.length }); el.touch(); lpoRead(fs, cs); });
      $('#lf', el).onchange = e => { files = [...e.target.files]; $('#lfn', el).textContent = files.length === 1 ? files[0].name : t('{n} photos', { n: files.length }); el.touch(); if (files.length) lpoRead(files, null); };
      $('#lq', el).oninput = e => { const q = e.target.value.toLowerCase(); $$('.lpi', el).forEach(x => x.classList.toggle('hidden', !!q && !x.dataset.m.includes(q)));
        if (q.length > 2 && !$$('.lpi:not(.hidden)', el).length) { $('#lnewf', el).classList.remove('hidden'); $('#lnm', el).value = e.target.value; } };
      const more = () => { const a = isSC(type) ? [] : D.rows.filter(r => pick.has(r.id) && r.po); const m = $('#lmore', el); m.classList.toggle('hidden', !a.length);
        m.textContent = a.length ? t('{m} already has an LPO – this one is added as another LPO. Reports keep the first LPO date.', { m: a.map(r => `${r.material} (${fmt(r.po).replace(/[⁦⁩]/g, '')})`).join(', ') }) : ''; };
      const qv = {}; const qtyRows = () => { $$('#lqty [data-iq]', el).forEach(x => { qv[x.dataset.iq] = { ...(qv[x.dataset.iq] || {}), [x.dataset.k]: x.value }; });
        const rows = D.rows.filter(r => pick.has(r.id)); $('#lqtw', el).classList.toggle('hidden', isSC(type));
        $('#lqty', el).innerHTML = rows.length ? rows.map(r => { const u0 = qv[r.id]?.u ?? (r.lpos?.map(l => lpoQ(l, r.id)?.u).find(Boolean) || r.boq_unit || '');
          return `<div class="qrow"><div class="small" style="flex:1;min-width:0">${esc(r.material)}</div><input class="input sm" data-iq="${r.id}" data-k="q" inputmode="decimal" dir="ltr" placeholder="${t('Qty')}" value="${esc(qv[r.id]?.q || '')}" style="width:96px"><input class="input sm" data-iq="${r.id}" data-k="u" list="unitl" placeholder="${t('Unit')}" value="${esc(u0)}" style="width:76px"></div>${shareRow(qv[r.id], k => `data-iq="${r.id}" data-k="${k}"`)}`; }).join('')
          : `<p class="small muted" style="margin:0">${t('Tick the items first.')}</p>`; };
      const readQty = () => { const out = {}; $$('#lqty [data-iq][data-k="q"]', el).forEach(x => { const v = numF(x.value), g = k => $(`#lqty [data-iq="${x.dataset.iq}"][data-k="${k}"]`, el).value; if (v != null) out[x.dataset.iq] = { q: v, u: g('u').trim() || null, ...shareVal(v, g('t'), g('o')) }; }); return out; };
      const badShare = () => $$('#lqty [data-iq][data-k="q"]', el).some(x => { const v = numF(x.value), tt = nzq($(`#lqty [data-iq="${x.dataset.iq}"][data-k="t"]`, el).value); return v != null && tt != null && tt < v; });
      const bindPick = c => c.onchange = () => { c.checked ? pick.add(+c.value) : pick.delete(+c.value); $('#lcnt', el).textContent = pick.size ? t('{n} selected', { n: pick.size }) : ''; more(); qtyRows(); };
      $$('.lpi input', el).forEach(bindPick);
      $('#lnew', el).onclick = () => { $('#lnewf', el).classList.toggle('hidden'); $('#lnm', el).value = $('#lq', el).value; $('#lnm', el).focus(); };
      $('#lnadd', el).onclick = async () => {
        const nm = $('#lnm', el).value.trim(), dc = $('#lnd', el).value; if (!nm) return toast(t('Type the material name.'), true);
        if (D.rows.some(r => r.material.toLowerCase() === nm.toLowerCase())) return toast(t('"{n}" is already in the list – search for it.', { n: nm }), true);
        const b = $('#lnadd', el); b.disabled = true;
        try { const it = await api.addProcItem(S.project.id, { sn: Math.max(0, ...D.rows.map(r => r.sn || 0)) + 1, material: nm, discipline: dc || null, added_by: S.me.id });
          const r = { ...it, L: {}, state: 'await', po: null, lpos: [], mism: [], subs: [] }; D.rows.push(r);
          $('#lit', el).insertAdjacentHTML('afterbegin', lpi(r)); const c = $('#lit .lpi input', el); c.checked = true; bindPick(c); c.onchange();
          $('#lnewf', el).classList.add('hidden'); $('#lq', el).value = ''; $$('.lpi', el).forEach(x => x.classList.remove('hidden'));
          toast(t('Added – ticked for this LPO')); S.memo.proc = null;
        } catch (err) { toast(err.message, true); } b.disabled = false;
      };
      $('#lgo', el).onclick = async () => {
        const no = $('#lno', el).value.trim(), dt = $('#ldt', el).value, su0 = $('#lsu', el).value.trim(), su = (su0 && D.lpos.find(l => l.supplier && supKey(l.supplier) === supKey(su0))?.supplier) || su0;
        // 2.58.0: every reason why it is not saved stays on the form, above the button
        $('#lerr', el).textContent = ''; $$('#lit input:checked', el).forEach(c => pick.add(+c.value)); if (!files.length) return bad(t('Attach the file.'));
        if (!no || !dt) return bad(t('Enter the number and date.'));
        if (dt > today()) return bad(t('The date cannot be in the future.'));
        if (!pick.size) return bad(t('Tick at least one item.'));
        if (!isSC(type) && badShare()) return bad(t('The quantity on the LPO cannot be less than this project’s quantity.'));
        if (isSC(type) && !await askMove(D.rows.filter(r => pick.has(r.id) && r.sc), su || no)) return bad(t('It was not saved.') + ' ' + t('Nothing was changed. You can try again; what you typed is still here.'));
        if (D.lpos.some(l => (l.po_number || '').toLowerCase() === no.toLowerCase()) && !await askCheck([t('{r} was already entered. Add it again?', { r: esc(no) })], ['Go back and correct', 'Add it again'])) return;
        const b = $('#lgo', el), lab = b.textContent; b.disabled = true; b.textContent = t('Saving…');
        try { const doc = await docFromFiles(files); const ext = /pdf$/i.test(doc.type) || /\.pdf$/i.test(doc.name || '') ? 'pdf' : 'pdf';
          await api.saveLpo(S.project.id, doc, ext, { po_number: no, po_date: dt, supplier: su || null, remarks: $('#lre', el).value.trim() || null, doc_type: type, ...(isSC(type) ? { details: scRead(el) } : Object.keys(readQty()).length ? { details: { qty: readQty() } } : {}), parent_id: pre.parent || (!isSC(type) ? [...new Set(D.rows.filter(r => pick.has(r.id)).map(r => r.sc?.id || 0))].filter((x, k, A) => A.length === 1 && x)[0] || null : null), by: S.me.id }, [...pick], p => { b.textContent = t('Uploading the file… {p}%', { p }); });
          toast(t('Saved')); close(); quiet(renderProcurement); }
        catch (err) { b.disabled = false; b.textContent = lab; bad(t('It was not saved.') + ' ' + (err.message || err) + ' ' + t('Nothing was changed. You can try again; what you typed is still here.')); }
      };
    });
  }

  // ------------------------------------------------------------ DELIVERY NOTES (Tareef)
  // Delivery notes live in Procurement (2.8.3): added from the page, an item or a supplier card; listed under each supplier / subcontractor and item
  async function renderDelivery() { S.pr = S.pr || { f: 'attention', lead: '', q: '' }; S.pr.v = 'docs'; history.replaceState(null, '', '#/procurement'); return renderProcurement(); }
  // ---- SCAN DOCUMENT (2.9.2, agreed 11-Dec): photo → page edges found, cropped, straightened, B/W → one PDF; text read on the phone pre-fills the form
  function scanDoc(onDone, title) {
    const ov = document.createElement('div'); ov.className = 'dv scn';
    ov.innerHTML = `<div class="dv-h"><b>${esc(title || t('Scan document'))}</b><button class="dv-x" id="snx" aria-label="${t('Close')}">×</button></div>
      <div class="dv-b"><div id="snmsg" class="scn-msg">${t('Preparing the scanner…')}</div><div id="snpages" class="scn-pages"></div></div>
      <div class="scn-bar"><label class="btn teal" for="sncam">${I.cam} ${t('Take photo')}</label><input type="file" id="sncam" accept="image/*" capture="environment" class="hidden">
        <label class="btn ghost light" for="snpick">${t('From gallery')}</label><input type="file" id="snpick" accept="image/*" multiple class="hidden">
        <button class="btn" id="sndone" disabled>${I.check} ${t('Done')}</button></div>`;
    document.body.appendChild(ov); document.body.classList.add('dvopen');
    const pages = [], msg = $('#snmsg', ov), close = () => { ov.remove(); document.body.classList.remove('dvopen'); };
    $('#snx', ov).onclick = () => { if (!pages.length || confirm(t('Discard the scanned pages?'))) close(); };
    let cv = null; Scan.loadCV().then(c => { cv = c; msg.textContent = t('Take a photo of each page. The edges are found and the page is straightened.'); }).catch(() => { msg.textContent = t('Page detection could not load – photos are kept as taken.'); });
    const draw = () => { $('#snpages', ov).innerHTML = pages.map((p, k) => `<div class="scn-pg"><img src="${p.url}" alt=""><div class="scn-tools"><b>${t('Page {n}', { n: k + 1 })}</b>
        <button data-bw="${k}" class="chip ${p.bw ? 'on' : ''}">${t('B&W')}</button><button data-crop="${k}" class="chip ${p.useCrop ? 'on' : ''}" ${p.quad ? '' : 'disabled'}>${t(p.quad ? 'Cropped' : 'No edges found')}</button>
        <button data-rot="${k}" class="chip">↻</button><button data-del="${k}" class="chip" style="color:var(--late)">${t('Delete')}</button></div></div>`).join('');
      $('#sndone', ov).disabled = !pages.length; $('#sndone', ov).innerHTML = I.check + ' ' + esc(pages.length ? t('Done ({n})', { n: pages.length }) : t('Done'));
      $$('[data-bw]', ov).forEach(b => b.onclick = () => { const p = pages[+b.dataset.bw]; p.bw = !p.bw; render(p).then(draw); });
      $$('[data-crop]', ov).forEach(b => b.onclick = () => { const p = pages[+b.dataset.crop]; p.useCrop = !p.useCrop; render(p).then(draw); });
      $$('[data-rot]', ov).forEach(b => b.onclick = () => { const p = pages[+b.dataset.rot]; p.rot = (p.rot + 1) % 4; render(p).then(draw); });
      $$('[data-del]', ov).forEach(b => b.onclick = () => { pages.splice(+b.dataset.del, 1); draw(); }); };
    const render = async p => { let c = cv ? Scan.process(cv, p.src, p.useCrop ? p.quad : null, p.bw) : p.src; for (let i = 0; i < p.rot; i++) c = Scan.rotate(c); p.out = c; p.url = c.toDataURL('image/jpeg', 0.6); };
    const add = async files => { for (const f of files) { msg.textContent = t('Processing page {n}…', { n: pages.length + 1 });
        try { const src = await Scan.toCanvas(f), quad = cv ? Scan.detect(cv, src) : null, p = { src, quad, useCrop: !!quad, bw: true, rot: 0 }; await render(p); pages.push(p); } catch (e) { toast(e.message, true); } }
      msg.textContent = pages.length ? t('Check each page. Take another photo for the next page, or tap Done.') : msg.textContent; draw(); };
    $('#sncam', ov).onchange = e => { const f = [...e.target.files]; e.target.value = ''; add(f); };
    $('#snpick', ov).onchange = e => { const f = [...e.target.files]; e.target.value = ''; add(f); };
    $('#sndone', ov).onclick = async () => { const b = $('#sndone', ov); b.disabled = true; b.textContent = t('Saving…');
      const files = []; for (let k = 0; k < pages.length; k++) files.push(await Scan.toFile(pages[k].out, `page-${k + 1}.jpg`));
      const canv = pages.map(p => { let c = Scan.process(cv, p.src, p.useCrop ? p.quad : null, false); for (let i = 0; i < p.rot; i++) c = Scan.rotate(c); return c; }); close(); onDone(files, canv); };
  }
  // read the text of a scan (or of a chosen PDF / photos) on the phone and parse it
  async function readDoc(files, canvases, ctx) {
    let cs = canvases;
    if (!cs) { cs = []; const pdf = files.find(f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
      if (pdf) { const lib = await loadPdfJs(), doc = await lib.getDocument({ data: await pdf.arrayBuffer(), isEvalSupported: false }).promise;
        for (let n = 1; n <= Math.min(2, doc.numPages); n++) { const pg = await doc.getPage(n), vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; cs.push(c); } }
      else for (const f of files.slice(0, 3)) cs.push(await Scan.toCanvas(f, 2000)); }
    const text = await Scan.ocr(cs); return { text, ...Scan.parseDN(text, ctx) };
  }
  // ---- PASTE FROM CLAUDE (2.9.2): the MABANI "Read for PMCS" skill returns a block; the app fills the form from it
  function parseClaude(txt) {
    const o = { items: [] }; let kind = (txt.match(/PMCS-(DN|LPO|CONTRACT)/i) || [])[1]; kind = kind ? kind.toUpperCase() : null; o.kind = kind;
    txt.split(/\r?\n/).forEach(l => { const m = l.match(/^\s*[-*]?\s*([A-Za-z][A-Za-z /.&()]+?)\s*:\s*(.*)$/); if (!m) return; const k = m[1].trim().toLowerCase(), v = m[2].trim(); if (!v || /^(n\/?a|none|-|–|unknown)$/i.test(v)) return;
      if (k === 'item') { const [name, q, u] = v.split('|').map(x => x.trim()); o.items.push({ name, q: numF(q), u: u || null }); } else if (k === 'items') v.split(';').map(x => x.trim()).filter(Boolean).forEach(name => o.items.push({ name })); else o[k] = v; });
    const d = v => { if (!v) return null; if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const m = v.match(/(\d{1,2})[\/\-. ]([A-Za-z]{3}|\d{1,2})[A-Za-z]*[\/\-. ,]*(\d{2,4})/); if (!m) return null;
      const mo = isNaN(+m[2]) ? 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase().slice(0, 3)) / 3 + 1 : +m[2]; const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return mo >= 1 ? `${y}-${String(mo).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}` : null; };
    ['date', 'dn date', 'lpo date', 'contract date', 'start', 'finish', 'received'].forEach(k => { if (o[k]) o[k] = d(o[k]); });
    return o;
  }
  const nmMatch = (rows, name) => { const n = x => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), q = n(name); if (!q) return null;
    return rows.find(r => n(r.material) === q) || rows.find(r => n(r.material).includes(q) || q.includes(n(r.material))) || null; };
  const pasteBox = id => `<details class="fdet pcl"><summary>${t('Paste from Claude')}</summary><p class="small muted" style="margin:0 0 6px">${t('In Claude, use the “Read for PMCS” skill on the document, copy its answer and paste it here.')}</p>
      <textarea class="input" id="${id}" rows="4" placeholder="PMCS-…"></textarea><button type="button" class="btn ghost block" id="${id}go" style="margin-top:6px">${t('Fill the form')}</button></details>`;
  const setV = (el, sel, v) => { const x = $(sel, el); if (x && v != null && v !== '') { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } };

  function dnSheet(d, D) {
    markSeen([['dn', d.id]]);
    const byId = {}; D.rows.forEach(r => byId[r.id] = r);
    fileSheet({ title: d.record_only ? t('Record only') : byId[d.procurement_item_id]?.material || t('Delivery note'), sub: `${fmt(d.received_date).replace(/[⁦⁩]/g, '')} · DN ${d.dn_number || '–'}${d.supplier ? ' · ' + d.supplier : ''}`,
      bucket: 'delivery-notes', path: d.file_path, by: d.entered_by, shared: true, what: t('this delivery note'), note: d.procurement_item_id ? t('The item keeps its first delivery date from the remaining delivery notes.') : '',
      extra: canProcFiles() ? { label: t('Edit details and quantity'), run: () => dnEdit(d, D) } : null,
      replace: async files => api.replaceDnFile(d, await docFromFiles(files)), remove: () => api.delDn(d), after: () => quiet(renderProcurement) });
  }
  // correct a saved delivery note (number, dates, supplier, item, quantity, LPO reference) – the procurement team, like "Edit LPO"
  function dnEdit(d, D) {
    const rows = D.rows.slice().sort((a, b) => ((b.id === d.procurement_item_id) - (a.id === d.procurement_item_id)) || byMat(a, b));
    sheet(`<h2 style="margin:0 0 4px">${t('Edit delivery note')}</h2><div class="small muted">${t('Correct the details, the item and the quantity. The file stays the same.')}</div>
      <div class="two" style="margin-top:10px"><div class="field"><label>${t('DN number')}</label><input class="input" id="xno" dir="ltr" value="${esc(d.dn_number || '')}"></div><div class="field"><label>${t('DN date (printed)')}</label><input class="input" type="date" id="xpd" max="${today()}" value="${esc(d.printed_date || '')}"></div></div>
      <div class="field"><label>${t('Received on site')}</label><input class="input" type="date" id="xdt" max="${today()}" value="${esc(d.received_date || '')}"></div>
      <div class="field"><label>${t('Supplier')}</label><input class="input" id="xsu" value="${esc(d.supplier || '')}" list="xsul"><datalist id="xsul">${[...new Set(D.lpos.map(l => l.supplier).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
      <div class="field"><label>${t('Procurement item')}</label><select class="input" id="xit"><option value="">${t('Choose the item delivered')}</option>${rows.map(r => `<option value="${r.id}" ${r.id === d.procurement_item_id ? 'selected' : ''}>${esc(r.material)}</option>`).join('')}</select></div>
      <div class="two">${unitList()}<div class="field"><label>${t('Quantity delivered')}</label><input class="input" id="xqty" inputmode="decimal" dir="ltr" placeholder="${t('optional')}" value="${esc(d.qty ?? '')}"></div><div class="field"><label>${t('Unit')}</label><input class="input" id="xunit" list="unitl" placeholder="m³, ton, nos…" value="${esc(d.unit || '')}"></div></div>
      <div class="field"><label>${t('Order / LPO reference')}</label><input class="input" id="xor" dir="ltr" list="xorl" value="${esc(d.order_ref || '')}"><datalist id="xorl">${D.lpos.filter(l => l.po_number).map(l => `<option value="${esc(l.po_number)}">`).join('')}</datalist></div>
      <button class="btn block" id="xgo">${t('Save changes')}</button>`, (el, close) => { el.guard = true;
      $('#xgo', el).onclick = async () => {
        const item = +$('#xit', el).value || null, dt = $('#xdt', el).value, raw = $('#xqty', el).value.trim(), q = numF(raw);
        if (!dt || dt > today()) return toast(t('Enter the date received – not in the future.'), true);
        if (!item) return toast(t('Choose the item delivered'), true);
        if (raw && q == null) return toast(t('Enter the quantity as a number.'), true);
        const b = $('#xgo', el); b.disabled = true; b.textContent = t('Saving…');
        try {
          await api.updateDn(d.id, { dn_number: $('#xno', el).value.trim() || null, printed_date: $('#xpd', el).value || null, received_date: dt, supplier: $('#xsu', el).value.trim() || null,
            procurement_item_id: item, record_only: false, qty: q, unit: q == null ? null : $('#xunit', el).value.trim() || null, order_ref: $('#xor', el).value.trim() || null });
          toast(t('Delivery note updated')); close(); S.memo.proc = null; quiet(renderProcurement); }
        catch (err) { toast(err.message, true); b.disabled = false; b.textContent = t('Save changes'); } };
    });
  }
  const squashRef = x => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function dnForm(D, pre = {}) {
    const byId = {}; D.rows.forEach(r => byId[r.id] = r);
    const open = D.rows.filter(r => r.po && !r.del).sort(byMat), rest = D.rows.filter(r => !(r.po && !r.del)).sort(byMat);
    sheet(`<h2 style="margin:0 0 10px">${t('Add delivery note')}</h2>
        <button type="button" class="btn block" id="dscan">${I.cam} ${t('Scan document')}</button>
        <label class="drop" for="df2" style="margin-top:8px;padding:12px"><div><b id="dfn">${t('…or choose a PDF / photos')}</b></div><div class="small muted">${t('Several photos become one PDF')}</div></label>
        <input type="file" id="df2" accept="application/pdf,image/*" multiple class="hidden">
        <div id="docr" class="small muted hidden" style="margin:6px 2px"></div>
        ${pasteBox('dpc')}
        <div class="two" style="margin-top:10px"><div class="field"><label>${t('DN number')}</label><input class="input" id="dno" dir="ltr"></div><div class="field"><label>${t('DN date (printed)')}</label><input class="input" type="date" id="dpd" max="${today()}"></div></div>
        <div class="field"><label>${t('Received on site')}</label><input class="input" type="date" id="ddt" value="${workDay()}" max="${today()}"></div>
        <div class="field"><label>${t('Supplier')}</label><input class="input" id="dsu" value="${esc(pre.supplier || '')}" list="dsul"><datalist id="dsul">${[...new Set(D.lpos.map(l => l.supplier).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
        <div class="field" id="ditw"><label>${t('Procurement item')}</label><select class="input" id="dit"><option value="">${t('Choose the item delivered')}</option>
          ${open.length ? `<optgroup label="${t('Ordered – awaiting delivery')}">${open.map(r => `<option value="${r.id}" ${pre.item === r.id ? 'selected' : ''}>${esc(r.material)}${r.lpo ? ' · ' + esc(r.lpo.po_number) : ''}</option>`).join('')}</optgroup>` : ''}
          <optgroup label="${t('Other items')}">${rest.map(r => `<option value="${r.id}" ${pre.item === r.id ? 'selected' : ''}>${esc(r.material)}${r.del ? ' · ' + t('delivered {d}', { d: fmt(r.del) }) : ''}</option>`).join('')}</optgroup></select>
          <button type="button" class="linkbtn" id="dnew" style="margin-top:6px">+ ${t('Item not in the list')}</button>
          <div id="dnewf" class="hidden card flat" style="margin-top:6px"><div class="two"><div class="field"><label>${t('Material')}</label><input class="input" id="dnm" data-nodraft placeholder="${t('e.g. Diesel')}"></div>
            <div class="field"><label>${t('Discipline')}</label><select class="input" id="dnd" data-nodraft>${[...new Set(D.rows.map(r => r.discipline).filter(Boolean))].map(d => `<option>${esc(d)}</option>`).join('')}</select></div></div>
            <button type="button" class="btn ghost block" id="dnadd">${t('Add to the procurement list')}</button></div></div>
        <div class="two" id="dqw">${unitList()}<div class="field"><label>${t('Quantity delivered')}</label><input class="input" id="dqty" inputmode="decimal" dir="ltr" placeholder="${t('optional')}"></div><div class="field"><label>${t('Unit')}</label><input class="input" id="dunit" list="unitl" placeholder="m³, ton, nos…"></div></div>
        <div class="field"><label>${t('Order / LPO reference')}</label><input class="input" id="dor" dir="ltr" list="dorl"><datalist id="dorl">${D.lpos.map(l => `<option value="${esc(l.po_number)}">`).join('')}</datalist></div>
        <button class="btn block" id="dgo">${t('Save delivery note')}</button>`, (el, close) => {
      let files = [];
      const setFiles = (fs, label) => { files = fs; $('#dfn', el).textContent = label || (files.length === 1 ? files[0].name : t('{n} pages / photos', { n: files.length })); el.touch(); };
      el.guard = true; el.draft = { key: `dn:${S.project.id}`, getFiles: () => files, setFiles: fs => setFiles(fs) };
      const fill = () => { const r = byId[+$('#dit', el).value]; if (r && !$('#dunit', el).value) $('#dunit', el).value = (r.lpos || []).map(l => lpoQ(l, r.id)?.u).find(Boolean) || D.dns.find(d => d.procurement_item_id === r.id && d.unit)?.unit || r.boq_unit || '';
        if (r) { if (!$('#dsu', el).value) $('#dsu', el).value = r.lpo?.supplier || r.sc?.supplier || r.L.supplier || ''; if (!$('#dor', el).value && r.lpo) $('#dor', el).value = r.lpo.po_number; } };
      if (pre.item) fill();
      // read the note's text on the phone and fill only the empty fields; Tareef checks
      const ctx = { lpos: D.lpos.map(l => l.po_number), suppliers: [...new Set([...D.lpos.map(l => l.supplier), ...D.dns.map(d => d.supplier)].filter(Boolean))] };
      const autoRead = async (fs, cs) => { const o = $('#docr', el); o.classList.remove('hidden'); o.textContent = t('Reading the note…');
        try { const r = await readDoc(fs, cs, ctx); if (!el.isConnected) return; const got = [];
          if (r.dn && !$('#dno', el).value) { setV(el, '#dno', r.dn); got.push(t('DN number')); }
          if (r.date && !$('#dpd', el).value) { setV(el, '#dpd', r.date); got.push(t('DN date (printed)')); }
          if (r.supplier && !$('#dsu', el).value) { setV(el, '#dsu', r.supplier); got.push(t('Supplier')); }
          if (r.lpo && !$('#dor', el).value) { setV(el, '#dor', r.lpo); got.push(t('Order / LPO reference'));
            const l = D.lpos.find(x => squashRef(x.po_number) === squashRef(r.lpo)); const its = l ? (l.item_ids || []) : [];
            if (its.length === 1 && !$('#dit', el).value) { setV(el, '#dit', String(its[0])); got.push(t('Procurement item')); } }
          o.innerHTML = got.length ? `✓ ${t('Read from the note – please check')}: ${got.map(esc).join(', ')}` : t('Nothing could be read clearly – please type the details.'); }
        catch (e) { o.textContent = t('The note could not be read automatically – please type the details.'); } };
      $('#df2', el).onchange = e => { setFiles([...e.target.files], e.target.files.length === 1 ? e.target.files[0].name : t('{n} photos', { n: e.target.files.length })); if (files.length) autoRead(files); };
      $('#dscan', el).onclick = () => scanDoc((fs, cs) => { setFiles(fs, t('Scanned – {n} page(s)', { n: fs.length })); autoRead(fs, cs); }, t('Scan delivery note'));
      $('#dpcgo', el).onclick = () => { const o = parseClaude($('#dpc', el).value); if (o.kind && o.kind !== 'DN') return toast(t('This is not a delivery-note answer.'), true);
        setV(el, '#dno', o['dn no'] || o['dn number']); setV(el, '#dpd', o['dn date'] || o.date); setV(el, '#dsu', o.supplier); setV(el, '#dor', cleanRef(o['lpo ref'] || o['lpo no'] || o['order ref']));
        if (o.received) setV(el, '#ddt', o.received);
        const it = o.items[0] || (o.item ? { name: o.item } : null), r = it && nmMatch(D.rows, it.name); if (r) setV(el, '#dit', String(r.id));
        const q = it?.q ?? numF(o.quantity); if (q != null) { setV(el, '#dqty', q); setV(el, '#dunit', it?.u || o.unit); }
        $('.pcl', el).open = false; toast(r || !it ? t('Filled – please check') : t('Filled – choose the item, “{n}” was not found', { n: it.name })); };
      $('#dnew', el).onclick = () => { $('#dnewf', el).classList.toggle('hidden'); $('#dnm', el).focus(); };
      $('#dnadd', el).onclick = async () => {
        const nm = $('#dnm', el).value.trim(), dc = $('#dnd', el).value; if (!nm) return toast(t('Type the material name.'), true);
        const ex = D.rows.find(r => r.material.toLowerCase() === nm.toLowerCase()); if (ex) { setV(el, '#dit', String(ex.id)); $('#dnewf', el).classList.add('hidden'); return toast(t('"{n}" is already in the list – selected.', { n: ex.material })); }
        const b = $('#dnadd', el); b.disabled = true;
        try { const it = await api.addProcItem(S.project.id, { sn: Math.max(0, ...D.rows.map(r => r.sn || 0)) + 1, material: nm, discipline: dc || null, added_by: S.me.id });
          const r = { ...it, L: {}, state: 'await', po: null, lpos: [], mism: [], subs: [] }; D.rows.push(r); byId[r.id] = r;
          $('#dit', el).insertAdjacentHTML('beforeend', `<option value="${r.id}">${esc(r.material)} · ${t('Added')}</option>`); setV(el, '#dit', String(r.id));
          $('#dnewf', el).classList.add('hidden'); toast(t('Added – selected for this delivery note')); S.memo.proc = null;
        } catch (err) { toast(err.message, true); } b.disabled = false; };
      $('#dit', el).onchange = fill;
      $('#dgo', el).onclick = async () => {
        const item = +$('#dit', el).value || null, dt = $('#ddt', el).value;
        if (!files.length) return toast(t('Attach the delivery note (photos or PDF).'), true);
        if (!dt || dt > today()) return toast(t('Enter the date received – not in the future.'), true);
        if (!item) return toast(t('Choose the item delivered – or add it with “+ Item not in the list”.'), true);
        const r = byId[item];
        if (r && !r.po && !confirm(t('No PO is recorded for {m}. Save the delivery note anyway?', { m: r.material }))) return;
        { const nw = { id: Infinity, procurement_item_id: item, dn_number: $('#dno', el).value.trim() || null, supplier: $('#dsu', el).value.trim() || null, order_ref: $('#dor', el).value.trim() || null, received_date: dt, printed_date: $('#dpd', el).value || null, qty: numF($('#dqty', el).value), unit: $('#dunit', el).value.trim() };
          const x1 = crossCheck({ dns: [...D.dns, nw], lpos: D.lpos.filter(l => !isSC(l)), items: D.rows, pours: [], work: [], wir: [] }).filter(x => x.key.startsWith('dn|Infinity|') && !x.key.includes('|dup|')).map(x => x.msg); if (!await askCheck([...dnCheck($('#dno', el).value.trim(), $('#dsu', el).value.trim(), dt, D), ...x1])) return; }
        const b = $('#dgo', el); b.disabled = true; b.textContent = t('Saving…');
        try { const doc = await docFromFiles(files);
          await api.saveDn(S.project.id, doc, { procurement_item_id: item, record_only: false, dn_number: $('#dno', el).value.trim() || null, supplier: $('#dsu', el).value.trim() || null, order_ref: $('#dor', el).value.trim() || null, received_date: dt, printed_date: $('#dpd', el).value || null, ...(numF($('#dqty', el).value) != null ? { qty: numF($('#dqty', el).value), unit: $('#dunit', el).value.trim() || null } : {}) });
          toast(t('Delivery note saved')); close(); quiet(renderProcurement); }
        catch (err) { toast(err.message, true); b.disabled = false; b.textContent = t('Save delivery note'); }
      };
    });
  }

  // ------------------------------------------------------------ GALLERY (site photos, view only)
  // photo areas = P6 Area codes + extra photo-only areas kept on the project (not overwritten by a P6 import)
  const photoAreas = () => ({ ...((S.project.code_names || {}).Area || {}), ...(S.project.info?.photo_areas || {}) });
  const areaLabel = c => photoAreas()[c] || c || '';
  const PURPOSES = [['progress', 'Progress'], ['closeout', 'Closeout evidence'], ['safety', 'Safety (HSE)'], ['qaqc', 'QA/QC inspection']];
  const PURPOSE_DIR = { progress: 'Progress', closeout: 'Closeout', safety: 'Safety', qaqc: 'QA-QC' };
  const purposeOf = p => p.purpose || 'progress';
  const purposeTag = p => purposeOf(p) === 'progress' ? '' : `<b class="pp-tag ${purposeOf(p)}">${t((PURPOSES.find(x => x[0] === purposeOf(p)) || [])[1] || '')}</b>`;
  // 2.16.5: browse the filtered photos inside the viewer – swipe on phones, arrows (and keyboard ← →) on computers
  // 2.31.0: a design picture, full width; swipe or arrows to the next one
  function stillSheet(L, i) {
    const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
    sheet('<div id="sts"></div>', el => { const draw = () => { const p = L[i], b = $('#sts', el); b.innerHTML = `<div style="position:relative;touch-action:pan-y"><img src="${esc(p.url)}" alt="${esc(t(p.t))}" style="width:100%;border-radius:10px;display:block" draggable="false">
          ${L.length > 1 ? `<button class="pvn" data-nv="-1" aria-label="${t('Previous')}" style="left:6px">‹</button><button class="pvn" data-nv="1" aria-label="${t('Next')}" style="right:6px">›</button><span class="pvc">${i + 1} / ${L.length}</span>` : ''}</div>
        <p style="margin:8px 0 8px"><b>${esc(t(p.t))}</b></p><button class="btn ghost block" id="stdl">${t('Download picture')}</button>`;
        const go = d => { i = (i + d + L.length) % L.length; draw(); }; $$('[data-nv]', b).forEach(x => x.onclick = e => { e.stopPropagation(); go(+x.dataset.nv); });
        const im = $('img', b); let x0 = null; im.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); im.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); }, { passive: true });
        $('#stdl', b).onclick = async () => { try { const r = await fetch(p.url); if (!r.ok) throw new Error('x'); save(await r.blob(), `${S.project.code} - ${p.t}.jpg`); } catch (e) { toast(t('Download failed'), true); } }; }; draw(); });
  }
  function photoSheet(p0, after, list) {
    const edit = can('photos'), L = (list && list.length ? list : [p0]).filter(Boolean); let i = Math.max(0, L.findIndex(x => x.id === p0.id));
    const desk = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const body = p => `<div class="pvw" style="position:relative;touch-action:pan-y"><img id="pvi" src="${esc(p.full_url || p.url)}" style="width:100%;border-radius:10px;display:block;user-select:none" alt="" draggable="false">
        ${L.length > 1 && desk ? `<button class="pvn" data-nv="-1" aria-label="${t('Previous')}" style="left:6px">‹</button><button class="pvn" data-nv="1" aria-label="${t('Next')}" style="right:6px">›</button>` : ''}
        ${L.length > 1 ? `<span class="pvc">${i + 1} / ${L.length}</span>` : ''}</div>
      <p style="margin:8px 0 4px">${purposeTag(p)} ${p.item ? `<b>${esc(p.item)}</b> · ` : ''}${p.area ? `<b>${esc(areaLabel(p.area))}</b> · ` : ''}${fmt(p.taken_on)}</p>
      ${edit ? `<div class="field" style="margin-top:8px"><label>${t('Caption')}</label><input class="input" id="pcap" value="${esc(p.caption || '')}" placeholder="${t('Add a caption')}"></div>
        <button class="btn block" id="pcsave">${t('Save caption')}</button>` : `<p>${esc(p.caption || '')}</p>`}
      ${p.id && mine(p.entered_by) && !p.archived ? `<div class="two" style="margin-top:10px"><label class="btn ghost" for="prf" style="text-align:center">${t('Replace photo')}</label><input type="file" id="prf" accept="image/*" class="hidden">
        <button class="btn ghost" id="pdl" style="color:var(--late)">${t('Delete photo')}</button></div>` : ''}`;
    sheet(`<div id="pvb">${body(L[i])}</div>`, (el, close) => {
      const bind = () => { const p = L[i];
        $$('[data-nv]', el).forEach(b => b.onclick = e => { e.stopPropagation(); go(+b.dataset.nv); });
        const im = $('#pvi', el); let x0 = null, y0 = null;
        im.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        im.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1); }, { passive: true });
        if ($('#prf', el)) $('#prf', el).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
          try { toast(t('Uploading…')); await api.replacePhoto(p, await shrink(f, 2560, 0.9), await shrink(f, 480, 0.75)); toast(t('Photo replaced')); close(); S.memo = {}; quiet(() => after ? after() : route()); } catch (err) { toast(err.message, true); } };
        if ($('#pdl', el)) $('#pdl', el).onclick = async () => { if (!confirm(t('Delete this photo? This cannot be undone.'))) return;
          try { await api.delPhoto(p); toast(t('Deleted')); close(); S.memo = {}; quiet(() => after ? after() : route()); } catch (err) { toast(err.message, true); } };
        if (!edit) return;
        $('#pcsave', el).onclick = async () => {
          const v = $('#pcap', el).value.trim() || null; if (v === (p.caption || null)) return close();
          try { await api.updatePhoto(p.id, { caption: v }); p.caption = v; toast(t('Caption saved')); close(); after?.(); } catch (err) { toast(err.message, true); }
        };
      };
      const go = d => { if (L.length < 2) return; i = (i + d + L.length) % L.length; $('#pvb', el).innerHTML = body(L[i]); bind();
        const n = L[(i + d + L.length) % L.length]; if (n) { const im = new Image(); im.src = n.full_url || n.url; } };
      const key = e => { if (!document.body.contains(el)) return document.removeEventListener('keydown', key); if (document.activeElement?.id === 'pcap') return;
        if (e.key === 'ArrowRight') go(document.dir === 'rtl' ? -1 : 1); else if (e.key === 'ArrowLeft') go(document.dir === 'rtl' ? 1 : -1); };
      document.addEventListener('keydown', key);
      bind();
    });
  }
  const inputOf = l => (l.htmlFor && document.getElementById(l.htmlFor)) || l.querySelector('input[type=file]');
  const dropBoxes = () => { const sh = document.querySelector('.sheet'); return [...(sh || document.querySelector('main') || document).querySelectorAll('label.drop')].filter(l => l.offsetParent && inputOf(l)); };
  // PowerPoint templates dropped anywhere on the Issue screen: the deck is recognised from its file name
  const tplKey = name => /monthly/i.test(name) ? 'mon' : /detailed/i.test(name) ? 'det' : /weekly/i.test(name) ? 'hm' : null;
  const dropBoxFor = target => target?.closest?.('label.drop') || (dropBoxes().length === 1 ? dropBoxes()[0] : null);
  const accepts = (inp, f) => { const a = (inp.accept || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean); if (!a.length) return true;
    return a.some(x => x.startsWith('.') ? f.name.toLowerCase().endsWith(x) : x.endsWith('/*') ? (f.type || '').startsWith(x.slice(0, -1)) : f.type === x); };
  const clearDrag = () => { document.body.classList.remove('dragging'); $$('label.drop.dragon').forEach(x => x.classList.remove('dragon')); };
  let dragDepth = 0;
  document.addEventListener('dragenter', e => { if (!e.dataTransfer?.types?.includes('Files') || !dropBoxes().length) return; dragDepth++; document.body.classList.add('dragging'); });
  document.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; clearDrag(); } });
  document.addEventListener('dragover', e => { if (!e.dataTransfer?.types?.includes('Files') || !dropBoxes().length) return; e.preventDefault(); const z = dropBoxFor(e.target); $$('label.drop.dragon').forEach(x => x !== z && x.classList.remove('dragon')); z?.classList.add('dragon'); e.dataTransfer.dropEffect = z ? 'copy' : 'none'; });
  document.addEventListener('drop', e => {
    if (!e.dataTransfer?.files?.length) return; e.preventDefault(); dragDepth = 0; clearDrag();
    const z = dropBoxFor(e.target);
    if (!z) {
      const tpl = [...e.dataTransfer.files].map(f => [f, document.querySelector(`input[data-tpl="${tplKey(f.name)}"]`)]).filter(([, i]) => i);
      if (tpl.length) { for (const [f, i] of tpl) { const dt = new DataTransfer(); dt.items.add(f); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); } return; }
      if (dropBoxes().length) toast(t('Drop the file on one of the upload boxes.'), true); return;
    }
    const inp = inputOf(z); let files = [...e.dataTransfer.files].filter(f => accepts(inp, f));
    if (!files.length) return toast(t('This file type is not accepted here.'), true);
    if (!inp.multiple) files = files.slice(0, 1);
    const dt = new DataTransfer(); files.forEach(f => dt.items.add(f)); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  // ------------------------------------------------------------ 3D MODEL (18-Dec-2026: replaces Progress in the bottom bar; Progress stays on Home)
  async function renderModel(keep) {
    const pid = S.project.id; S.memo = S.memo || {};
    const MS = S.m3 = S.m3 || { area: '', group: '', showNs: true, wi: null, layer: 'all' };
    if (S.m3v) { try { S.m3v.dispose(); } catch (e) {} S.m3v = null; }
    if (S.m3play) { clearInterval(S.m3play); cancelAnimationFrame(S.m3play); S.m3play = null; }
    shell('3D progress model', `<div class="empty">${t('Loading…')}</div>`);
    let model = S.memo.m3d && S.memo.m3d.pid === pid ? S.memo.m3d.m : undefined, acts = [], fcast = null;
    try { [model, acts, fcast] = await Promise.all([model === undefined ? api.model3d(pid) : model, loadActs(), api.p6Forecast ? api.p6Forecast(pid).catch(() => null) : null]); } catch (e) { model = model || null; }
    S.memo.m3d = { pid, m: model };
    if (location.hash.split('?')[0] !== '#/model') return;
    const up = isAdmin() ? `<div class="card"><h2 style="margin:0 0 6px">${t('Model files')}</h2><p class="small muted" style="margin:0 0 8px">${t('Built from the project drawings. Kept in private storage, visible to signed-in project users only.')}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><label class="btn ghost sm">${t('Replace model (.json)')}<input type="file" id="m3upj" accept=".json,application/json" hidden></label><label class="btn ghost sm">${t('Replace IFC file')}<input type="file" id="m3upi" accept=".ifc" hidden></label><label class="btn ghost sm">${t('Replace site layout sheet (.jpg)')}<input type="file" id="m3ups" accept="image/jpeg" hidden></label></div></div>` : '';
    const bindUp = () => {
      const go = async (inp, kind) => { const f = inp.files[0]; if (!f) return;
        try { if (kind === 'json') { const m = JSON.parse(await f.text()); if (!m || !Array.isArray(m.el)) throw new Error(t('This is not a 3D model file.')); }
          await api.model3dPut(pid, f, kind); toast(t('Saved')); if (kind === 'json') { S.memo.m3d = null; renderModel(); } } catch (e) { toast(e.message, true); } };
      if ($('#m3upj')) $('#m3upj').onchange = e => go(e.target, 'json');
      if ($('#m3upi')) $('#m3upi').onchange = e => go(e.target, 'ifc');
      if ($('#m3ups')) $('#m3ups').onchange = e => go(e.target, 'sheet');
    };
    if (!model) { shell('3D progress model', `<div class="empty">${t('No 3D model for this project yet.')}</div>${up}`); bindUp(); return; }
    const M3 = window.Model3D, td = today(), PAPER = { A4: 29.7, A3: 42, A2: 59.4, A1: 84.1, A0: 118.9 };   // long side of the sheet, cm
    const linked = new Set(model.el.flatMap(e => e.act || []));
    const first = acts.filter(a => linked.has(a.activity_id)).map(a => a.entry?.act_start || a.act_start).filter(Boolean).sort()[0] || td;
    const weeks = []; for (let d = td; d >= addDays(first, -7); d = addDays(d, -7)) weeks.unshift(d);
    if (MS.wi == null || MS.wi >= weeks.length) MS.wi = weeks.length - 1;
    if (!MS.mode) MS.mode = MS.real ? 'real' : 'prog';
    MS.basis = MS.basis || 'split'; if (MS.hour == null) MS.hour = 15; MS.cut = MS.cut || ''; if (MS.cutPos == null) MS.cutPos = 0.5; MS.explode = MS.explode || 0; MS.inside = false;
    const areas = Object.keys(M3.AREAS).filter(a => model.el.some(e => e.a === a));
    const leg = [['done', 'Complete', 'var(--ok)'], ['prog', 'In progress', 'var(--plan)'], ['late', 'Late', 'var(--late)'], ['ns', 'Not started', '#fff']];
    const VN = { aerial: 'Aerial', render: 'Glass corner', entrance: 'Main entrance', qibla: 'North facade', minaret: 'Minaret', residence: 'Residence', parking: 'Car park' };
    const hh = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
    const chip = (attr, val, lbl, on) => `<button class="chip ${on ? 'on' : ''}" ${attr}="${val}">${t(lbl)}</button>`;
    shell('3D progress model', `
      <div class="m3-box"><div id="m3" class="m3"><div class="empty">${t('Loading 3D viewer…')}</div></div>
        <div class="m3-tools"><button class="m3-b" id="m3home" title="${t('Reset view')}" aria-label="${t('Reset view')}">${I.home}</button><button class="m3-b" id="m3top" title="${t('Top view')}">${t('Top')}</button></div>
        <div class="m3-leg">${leg.map(([k, l, c]) => `<span><i style="background:${c}"></i>${t(l)}</span>`).join('')}</div>
        <div class="m3-split" id="m3sp" hidden><span>${t('Planned')}</span><span id="m3spa">${t('Actual')}</span></div>
        <div class="m3-cap" id="m3cap" hidden></div>
        <div class="m3-walk" id="m3walk" hidden><button class="m3-b" data-wk="2.2" style="grid-area:1/2" aria-label="${t('Walk forward')}">▲</button><button class="m3-b" data-tn="30" style="grid-area:2/1" aria-label="${t('Turn left')}">◀</button><button class="m3-b" data-wk="-2.2" style="grid-area:2/2" aria-label="${t('Walk back')}">▼</button><button class="m3-b" data-tn="-30" style="grid-area:2/3" aria-label="${t('Turn right')}">▶</button></div>
        <img class="m3-ren" id="m3ren" alt="" hidden></div>
      <div id="m3foc" class="m3foc" hidden></div>
      <div class="m3mode">${chip('data-mv', 'prog', 'Progress view', MS.mode === 'prog')}${chip('data-mv', 'real', 'Realistic view', MS.mode === 'real')}${chip('data-mv', 'build', 'Build sequence', MS.mode === 'build')}</div>
      <p class="small muted" id="m3rn" style="margin:4px 2px 0"></p>
      <div id="m3c-prog"><div class="m3-time"><button class="btn ghost sm" id="m3play" aria-label="${t('Play')}">▶</button><input type="range" id="m3w" min="0" max="${weeks.length - 1}" value="${MS.wi}" ${weeks.length < 2 ? 'disabled' : ''}><b id="m3dt"></b></div></div>
      <div id="m3c-build" hidden>
        <div class="chips" style="margin:8px 0 0">${chip('data-mb', 'split', 'Planned and actual', MS.basis === 'split')}${chip('data-mb', 'plan', 'Planned', MS.basis === 'plan')}${chip('data-mb', 'actual', 'Actual', MS.basis === 'actual')}</div>
        <div class="m3-time"><button class="btn ghost sm" id="m3bplay" aria-label="${t('Play')}">▶</button><input type="range" id="m3bd" min="0" max="100" value="0"><b id="m3bdt"></b></div>
        <div class="small" id="m3bst" style="margin:2px 2px 0"></div></div>
      <div id="m3c-real" hidden>
        <div class="m3-time"><span class="small muted">${t('Time of day')}</span><input type="range" id="m3hr" min="5" max="22" step="0.25" value="${MS.hour}"><b id="m3hrt"></b></div>
        <div class="chips" style="margin:6px 0 0">${[[8, 'Morning'], [15, 'Afternoon'], [17.25, 'Sunset'], [20, 'Night']].map(([h, l]) => `<button class="chip" data-hr="${h}">${t(l)}</button>`).join('')}</div></div>
      <div id="m3c-views" hidden>
        <div class="chips" style="margin:8px 0 0" id="m3vw"></div>
        <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn ghost sm" id="m3tour">▶ ${t('Tour')}</button><button class="btn ghost sm" id="m3rec">● ${t('Record a video')}</button><button class="btn ghost sm" id="m3cmp" hidden>${t('Compare with the design render')}</button></div>
        <details class="m3-more"><summary>${t('More tools')}</summary>
          <div class="small muted" style="margin-top:8px">${t('Section cut')}</div>
          <div class="chips" style="margin:4px 0 0">${[['', 'No cut'], ['x', 'West–east'], ['y', 'South–north'], ['z', 'By height']].map(([k, l]) => chip('data-ct', k, l, MS.cut === k)).join('')}</div>
          <div class="m3-time" style="margin-top:4px"><input type="range" id="m3cp" min="0" max="1" step="0.005" value="${MS.cutPos}"></div>
          <div class="small muted" style="margin-top:8px">${t('Exploded view')}</div>
          <div class="m3-time" style="margin-top:4px"><input type="range" id="m3ex" min="0" max="1" step="0.01" value="${MS.explode}"></div>
          <div class="small muted" style="margin-top:8px">${t('On the table in AR')}</div>
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:4px"><button class="btn ghost sm" id="m3ar">${t('View in AR')}</button><button class="btn ghost sm" id="m3glb">${t('Download 3D file (.glb)')}</button></div>
          <p class="small muted" style="margin:6px 0 0">${t('AR shows the outside of the buildings at 1:100 on a table. It opens on iPhone and iPad; other devices save the file.')}</p>
          ${model.sheet && isAdmin() ? `<div class="small muted" style="margin-top:12px">${t('On the printed drawing in AR (test)')}</div>
          <div class="chips" style="margin:4px 0 6px;align-items:center"><span class="small muted" style="margin-inline-end:4px">${t('Paper size of the print')}</span>${Object.keys(PAPER).map(k => `<button class="chip ${(MS.paper || 'A3') === k ? 'on' : ''}" data-ps="${k}">${k}</button>`).join('')}</div>
          <button class="btn ghost sm" id="m3snap">${t('Snap to the printed site layout')}</button>
          <p class="small muted" style="margin:6px 0 0">${t('Point the iPhone at the printed {n}. The buildings stand on the drawing at its scale.', { n: esc(model.sheet.title || '') })}</p>` : ''}
        </details></div>
      <div id="m3st" hidden></div>
      <div class="ddrow" id="m3dd"></div><div class="chips" id="m3ar1" style="margin:0 0 6px"><button class="chip ${!MS.area ? 'on' : ''}" data-ma="">${t('All')}</button>${areas.map(a => `<button class="chip ${MS.area === a ? 'on' : ''}" data-ma="${a}">${t(M3.AREAS[a])}</button>`).join('')}
        <button class="chip ${MS.showNs ? 'on' : ''}" id="m3ns">${t('Show not started')}</button></div>
      ${(() => { const has = new Set(model.el.map(e => M3.LAYER ? M3.LAYER(e.g) : 'str')); if (has.size < 2) return ''; const L = [['all', has.has('mep') ? 'All layers' : 'Structure & architecture'], ['str', 'Structure'], ['arc', 'Architecture'], ['mep', 'MEP']].filter(([k]) => k === 'all' || has.has(k));
        return `<div class="chips" id="m3ly">${L.map(([k, l]) => `<button class="chip ${(MS.layer || 'all') === k ? 'on' : ''}" data-ml="${k}">${t(l)}</button>`).join('')}</div>`; })()}
      <div class="card" style="padding:6px 10px"><table class="m3t" id="m3tab"></table></div>
      <p class="small muted" style="margin:8px 2px">${t('Tap an element to see its P6 activities. Tap a line in the table to show only that part.')} ${t('Status as on the Progress page (P6 update + site entries); earlier weeks from the actual dates.')}</p>
      <details class="m3-more"><summary>${t('Files and downloads')}</summary><button class="btn ghost block" id="m3ifc" style="margin:8px 0">${t('Download IFC model')}</button>
      ${up}</details>`);
    bindUp();
    selRow($('#m3dd'), [[$('#m3ar1'), 'Building'], [$('#m3ly'), 'Show']]); { const c = $('#m3ar1'), n = $('#m3ns'); if (n) { c.after(n); } }
    { const h = document.createElement('div'); h.className = 'ddrow'; $('#m3c-views').prepend(h); selRow(h, [[$('#m3vw'), 'Camera view'], [$('#m3c-real .chips'), 'Light']]); const m = $('#m3c-views .m3-more'), rc = $('#m3rec'); if (m && rc) m.appendChild(rc); }
    $('#m3ifc').onclick = async () => { try { const b = await api.model3dIfc(pid); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${S.project.code} - 3D model.ifc`; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { toast(t('No IFC file yet.'), true); } };
    const plain = v => String(v).replace(/[\u2066-\u2069\u200e\u200f]/g, '');
    const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
    const dt = () => { const d = weeks[MS.wi]; $('#m3dt').innerHTML = `${t('As at')} ${fmt(d)}${d === td ? ` <span class="muted">(${t('today')})</span>` : ''}`; };
    dt();
    const table = cnt => {
      const rows = [];
      for (const a of areas) { if (MS.area && MS.area !== a) continue;
        const gs = M3.ORDER.filter(g => cnt[a + '|' + g] && ((MS.layer || 'all') === 'all' || MS.layer === (M3.LAYER ? M3.LAYER(g) : 'str'))); if (!gs.length) continue;
        rows.push(`<tr class="m3a"><td colspan="3">${t(M3.AREAS[a])}</td></tr>`);
        for (const g of gs) { const c = cnt[a + '|' + g], w = k => (c[k] / c.n * 100).toFixed(1) + '%';
          rows.push(`<tr data-mg="${g}" data-mga="${a}" class="${MS.group === g && MS.garea === a ? 'on' : ''}"><td>${t(M3.GROUPS[g])}</td><td class="m3bar"><div><span style="width:${w('done')};background:var(--ok)"></span><span style="width:${w('prog')};background:var(--plan)"></span><span style="width:${w('late')};background:var(--late)"></span></div></td><td class="num">\u2066${c.done}/${c.n}\u2069</td></tr>`); } }
      $('#m3tab').innerHTML = rows.join('') || `<tr><td class="muted">${t('Nothing to show')}</td></tr>`;
      $$('[data-mg]', $('#m3tab')).forEach(r => r.onclick = () => { const same = MS.group === r.dataset.mg && MS.garea === r.dataset.mga; MS.group = same ? '' : r.dataset.mg; MS.garea = same ? '' : r.dataset.mga; apply(); });
    };
    let V = null, cap = '';
    const NOTE = { prog: '', real: 'As designed: finishes as in the drawings and renders. Progress colours are in the Progress view.',
      build: 'The model is built up by the P6 dates: planned from the baseline, actual from the latest update and site entries, and after today the forecast of the latest P6 update. A red ghost is planned by that date but not started.' };
    const bdn = () => MS.bd == null ? V.range.today : MS.bd;
    const buildTxt = () => { const s = V.stats(), n = Math.max(1, s.n), d = V.iso(bdn());
      $('#m3bdt').innerHTML = `${fmt(d)}${bdn() === V.range.today ? ` <span class="muted">(${t('today')})</span>` : ''}`;
      const pcOf = v => v >= n ? 100 : Math.min(99, Math.round(v / n * 100)), pl = pcOf(s.plan), ac = pcOf(s.act), fut = bdn() > V.range.today, AL = t(fut ? 'Forecast' : 'Actual'); if ($('#m3spa')) $('#m3spa').textContent = AL;
      $('#m3bst').innerHTML = `${t('Model elements built')}: <b style="color:var(--plan-d)">${t('Planned')} \u2066${pl}%\u2069</b> · <b style="color:var(--ok)">${AL} \u2066${ac}%\u2069</b>${fut ? `<div class="muted">${t('Actual to today')}: \u2066${Math.round(s.now / n * 100)}%\u2069 · ${fcast && fcast.dataDate ? t('forecast of the P6 update of {d}', { d: fmt(fcast.dataDate) }) : t('no P6 forecast loaded: baseline durations from today')}</div>` : ''}`;
      cap = `${plain(fmt(d))}  ·  ${t('Planned')} ${pl}%  ·  ${plain(AL)} ${ac}%`;
      const sl = $('#m3bd'); if (sl) sl.value = (bdn() - V.range.start) / (V.range.end - V.range.start) * 100; };
    const ui = () => { const md = MS.mode, show = (id, on) => { const el = $(id); if (el) el.hidden = !on; };
      show('#m3c-prog', md === 'prog'); show('#m3c-build', md === 'build'); show('#m3c-real', md === 'real'); show('#m3c-views', md !== 'prog');
      const lg = $('.m3-leg'); if (lg) lg.style.display = md === 'prog' ? '' : 'none';
      $('#m3rn').textContent = NOTE[md] ? t(NOTE[md]) : ''; $('#m3rn').style.display = NOTE[md] ? '' : 'none';
      const sp = $('#m3sp'); sp.hidden = !(md === 'build' && MS.basis === 'split'); if (V) sp.dataset.dir = V.splitDir();
      $('#m3walk').hidden = !MS.inside; $('#m3ns').style.display = md === 'prog' ? '' : 'none';
      $('#m3hrt').textContent = hh(MS.hour); $$('[data-hr]').forEach(b => b.classList.toggle('on', +b.dataset.hr === +MS.hour));
      $$('[data-vw]').forEach(b => b.classList.toggle('on', b.dataset.vw === (MS.inside ? 'inside' : MS.view)));
      if (md !== 'real' || MS.view !== 'render' || MS.inside) { $('#m3ren').hidden = true; $('#m3cmp').hidden = true; } };
    const apply = () => { if (!V) return;
      Object.assign(V.state, { date: weeks[MS.wi], area: MS.garea || MS.area, group: MS.group, showNs: MS.showNs, layer: MS.layer || 'all', mode: MS.mode, real: MS.mode !== 'prog',
        only: MS.only && MS.mode === 'prog' ? MS.only.ids : null, basis: MS.basis, bdate: V.iso(bdn()), hour: MS.mode === 'build' ? 15 : MS.hour, cut: MS.mode === 'prog' ? '' : MS.cut, cutPos: MS.cutPos, explode: MS.mode === 'real' ? MS.explode : 0 });
      if (MS.mode !== 'real' && MS.inside) { MS.inside = false; V.inside(false); }
      table(V.paint()); dt(); ui();
      const fb = $('#m3foc'); if (fb) { fb.hidden = !(MS.only && MS.mode === 'prog'); if (!fb.hidden) { fb.innerHTML = `<span><b>${t('BOQ')} \u2066${esc(MS.only.ref)}\u2069</b> <span dir="ltr">${esc(MS.only.label)}</span><em>${t('{n} objects', { n: MS.only.ids.size })}</em></span><button class="btn ghost sm">${t('Show all')}</button>`; $('button', fb).onclick = () => { MS.only = null; apply(); V.reset(); }; } } if (MS.mode === 'build') { V.frame(); buildTxt(); } };
    const stTxt = { done: 'Complete', prog: 'In progress', late: 'Late', ns: 'Not started', nl: 'Not linked to P6' };
    const phArea = { MSQ: /mosque|msq|minaret|prayer/i, RES: /resid|imam|moazen|muezzin|res\b/i, EXT: /extern|site|park|landscap|road|ext\b/i };
    if (S.project.code !== 'P241') { Object.keys(phArea).forEach(k => delete phArea[k]); Object.entries(M3.AREAS).forEach(([k, n]) => phArea[k] = new RegExp(n.replace(/[^\p{L}\p{N}]+/gu, '.*') || k, 'iu')); }
    // quantity block of the object card: the object's own estimated quantity, its BOQ line with the model total, and the finishes of its room.
    // All figures come with the model file from the private project storage (model.qto); none of them is in the code.
    const qtyCard = e => { const Q = model && model.qto; if (!Q || !e.q || (Q.review && !isAdmin())) return '';   // Q.review: the planner checks the links first; other users see the block once the model file is issued without it
      const U = { m2: 'm²', m3: 'm³', m: 'm', nr: t('nr'), LS: 'L.S', item: t('item') };
      const nf = (v, u) => `\u2066${(+v).toLocaleString('en', { maximumFractionDigits: u === 'nr' ? 0 : 1 })} ${U[u] || u}\u2069`;
      const b = e.bq ? Q.boq[e.bq] : null, rm = e.rk !== undefined && e.rk !== null ? Q.rooms[e.rk] : null;
      let h = `<div class="m3act"><div><b>${t('Estimated quantity')}</b> <span class="small muted">${t('from the 3D model')}</span></div>`;
      if (!(b && (b.munit === 'LS' || b.munit === 'item'))) h += `<div class="small">${t('This object')}: <b>${nf(e.q[1] === 'nr' ? 1 : e.q[0], e.q[1])}</b></div>`;
      if (b) h += `<div id="m3boq">`;
      if (b) { const cmp = !!b.card && b.unit === b.munit && b.qty > 0, d = cmp ? (b.model - b.qty) / b.qty : 0, bad = cmp && Math.abs(d) > 0.1;
        h += `<div class="small" style="margin-top:6px"><b>${t('BOQ')}${b.ref ? ' \u2066' + esc(b.ref) + '\u2069' : ''}</b> · <span dir="ltr">${esc(b.title)}</span></div>
          <div class="small">${t('BOQ quantity')}: <b>${nf(b.qty, b.unit)}</b>${cmp ? ` · ${t('Model total')}: <b>${nf(b.model, b.munit)}</b> <span class="m3st ${bad ? 'late' : 'done'}">\u2066${d > 0 ? '+' : ''}${Math.round(d * 100)}%\u2069</span>` : ''}</div>
          <div class="small muted">${b.rate ? `${t('Rate')}: \u2066AED ${(+b.rate).toLocaleString('en')}\u2069 · ` : ''}${+b.amount ? `${t('BOQ amount')}: \u2066AED ${Math.round(b.amount).toLocaleString('en')}\u2069` : t('No separate rate in the BOQ')}</div>
          ${cmp ? (bad ? `<div class="small" style="color:var(--late)">${t('Model and BOQ differ by more than 10%. To be checked.')}</div>` : '') : `<div class="small muted">${t('Not compared')}: <span dir="ltr">${esc(b.basis || '')}</span></div>`}</div>`; }
      if (rm) { const sum = a => a.reduce((x, y) => x + y[1], 0), fl = Math.max(0, ...rm.floor.map(f => f[1])), parts = [];
        if (fl) parts.push(`${t('Floor')} ${nf(fl, 'm2')}`); if (rm.wall.length) parts.push(`${t('Walls')} ${nf(sum(rm.wall), 'm2')}`);
        if (rm.ceil.length) parts.push(`${t('Ceiling')} ${nf(sum(rm.ceil), 'm2')}`); if (rm.skirt) parts.push(`${t('Skirting')} ${nf(rm.skirt, 'm')}`);
        if (parts.length) h += `<div class="small" style="margin-top:6px"><b>${t('Room totals')}</b> · ${esc(tp('room', rm.name))}: ${parts.join(' · ')}</div>`; }
      return h + `<div class="small muted" style="margin-top:6px">${t('Model estimate, not a measured quantity.')}${Q.review ? ' ' + t('Under review: only you can see this block.') : ''}</div></div>`; };
    // 2.39.0 (Amer 25-Dec): the BOQ lines of the application, live (with edited quantities), each one opens its BOQ card
    const UNB = u => { const k = String(u || '').toLowerCase().replace(/[.\s]/g, ''); return { m2: 'm2', 'm²': 'm2', sqm: 'm2', m3: 'm3', 'm³': 'm3', lm: 'm', m: 'm', rm: 'm', no: 'nr', nos: 'nr', nr: 'nr' }[k] || k; };
    const boqFill = async (e, sh) => { const box = $('#m3boq', sh), b = box && model.qto && model.qto.boq[e.bq]; if (!b || !(b.ids || []).length) return;
      try { if (!S.memo.m3boq || S.memo.m3boq.pid !== pid) S.memo.m3boq = { pid, list: await api.boq(pid) }; if (!box.isConnected) return;
        const L = b.ids.map(i => S.memo.m3boq.list.find(x => x.id === i)).filter(Boolean); if (!L.length) return;
        const same = !!b.card && L.every(x => x.qty != null && UNB(x.unit) === b.munit), q = same ? L.reduce((s, x) => s + +x.qty, 0) : 0, d = q > 0 ? (b.model - q) / q : 0, bad = Math.abs(d) > 0.1, UU = { m2: 'm²', m3: 'm³', m: 'm', nr: t('nr') }, nm = v => `\u2066${(+v).toLocaleString('en', { maximumFractionDigits: b.munit === 'nr' ? 0 : 1 })} ${UU[b.munit] || b.munit}\u2069`;
        box.innerHTML = `<div style="margin-top:8px"><b>${t(L.length > 1 ? 'BOQ items' : 'BOQ item')}</b></div>` + L.map(x => `<button class="m3bq" data-bqi="${x.id}"><span><b dir="ltr">${esc(x.ref || '')}</b> <span dir="ltr">${esc((x.descr || x.section || '').slice(0, 140))}</span><em>${t('Bill {n}', { n: x.bill })}${x.qty != null ? ` · <span dir="ltr">${fq(+x.qty, x.unit)}</span>` : ''}${+x.amount ? ` · ${aed(x.amount)}` : ''}</em></span><i>›</i></button>`).join('')
          + (q > 0 ? `<div class="small" style="margin-top:4px">${t('BOQ quantity')}: <b>${nm(q)}</b> · ${t('Model total')}: <b>${nm(b.model)}</b> <span class="m3st ${bad ? 'late' : 'done'}">\u2066${d > 0 ? '+' : ''}${Math.round(d * 100)}%\u2069</span></div>${bad ? `<div class="small" style="color:var(--late)">${t('Model and BOQ differ by more than 10%. To be checked.')}</div>` : ''}` : '');
        $$('[data-bqi]', box).forEach(x => x.onclick = async () => { x.disabled = true; try { const D = S.memo.proc || (S.memo.proc = await procData()), y = D.boq.find(z => String(z.id) === x.dataset.bqi); $$('.sheet-bg').forEach(z => z.remove()); boqLineSheet(y, D); } catch (er) { x.disabled = false; toast(er.message, true); } });
      } catch (er) { console.warn('boq', er); } };
    // 2.35.0: the supplier's quoted item of the object (code, picture, quantity; no prices), from the private model file (model.quoted)
    const quoteCard = e => { const Q = model && model.quoted, g = Q && e.qi && Q.groups[e.qi]; if (!g) return ''; const okd = Q.st === 'approved';
      return `<div class="m3act"><div><b>${t('Quoted item')}</b> <span class="m3st ${okd ? 'done' : 'ns'}">${t(okd ? 'Approved' : 'Not approved yet')}</span></div>
        ${g.it.map(([c, q]) => { const x = Q.items[c]; return `<div class="m3q"><img src="${esc(x.i)}" alt=""><div><div class="small"><span dir="ltr">${esc(x.t)}</span></div><div class="small"><b dir="ltr">${esc(c)}</b></div><div class="small muted">${t('Quoted quantity')}: \u2066${+q}\u2069</div></div></div>`; }).join('')}
        ${g.br ? `<div class="small" style="color:var(--late);margin-top:6px">${t('The quoted brand is not in the material list.')} ${t('Brands in the list')}: <span dir="ltr">${esc(g.br)}</span></div>` : ''}${g.nt ? `<div class="small" style="margin-top:6px"><b>${t('To check')}:</b> <span dir="ltr">${esc(g.nt)}</span></div>` : ''}
        <div class="small muted" style="margin-top:6px">${t('Supplier')}: ${esc(Q.by)} · ${t('Quotation')} \u2066${esc(Q.ref)}\u2069 · ${fmt(Q.on)}</div></div>`; };
    // 2.36.0: material of the object: what the documents specify, the brands of the material list, the live approval status from the submittal log and the quoted product (private model file, model.mat; no prices)
    const matCard = e => { const Q = model && model.mat, x = Q && e.mt && Q.items[e.mt]; if (!x) return ''; const im = k => k && Q.pics[k] ? `<img src="${esc(Q.pics[k])}" alt="">` : '', en = v => `<span dir="ltr">${esc(v)}</span>`;
      return `<div class="m3act"><div><b>${t('Material')}</b> · ${en(x.t)}</div>
        <div class="m3q">${im(x.pc)}<div><div class="small muted">${t('Specified')}</div><div class="small">${en(x.sp)}</div>${(x.dt || []).map(q => `<div class="small"><b>${t(q[0])}:</b> ${en(q[1])}</div>`).join('')}${x.rf ? `<div class="small muted">${en(x.rf)}</div>` : ''}</div></div>
        ${x.br ? `<div class="small" style="margin-top:6px"><b>${t('Brands in the material list')}:</b> ${en(x.br)}</div>` : ''}
        ${(x.lg || []).length ? `<div class="small" id="m3sub" style="margin-top:6px"></div>` : ''}
        ${(x.qt || []).map(q => `<div class="m3q">${im(q.i)}<div><div class="small muted">${t('Quoted item')} · ${en(q.by)}</div><div class="small">${en(q.t)}</div></div></div>`).join('')}
        ${x.wy ? `<div class="small" style="margin-top:6px"><b>${t('Warranty')}:</b> ${en(x.wy)}</div>` : ''}
        ${(x.ck || []).length ? `<div class="small" style="margin-top:6px;color:var(--late)"><b>${t('To check')}:</b> ${x.ck.map(en).join('<br>')}</div>` : ''}</div>`; };
    const matStatus = async (e, sh) => { const box = $('#m3sub', sh), x = model.mat && model.mat.items[e.mt]; if (!box || !x) return;
      try { if (!S.memo.m3sub || S.memo.m3sub.pid !== pid) S.memo.m3sub = { pid, list: (await api.subItems(pid)).filter(i => /material/i.test(i.log_name || '')) };
        const N = v => String(v || '').trim().toLowerCase(), L = []; for (const k of x.lg) for (const i of S.memo.m3sub.list) if (N(i.description).startsWith(N(k)) && !L.includes(i)) L.push(i); if (!box.isConnected) return;
        const TX = { NS: 'Not submitted', NR: 'Not required', UR: 'Under review', A: 'Approved', B: 'Approved as noted', C: 'Revise & resubmit', D: 'Rejected' }, CL = { A: 'done', B: 'done', C: 'late', D: 'late', UR: 'prog' };
        box.innerHTML = L.length ? `<b>${t('Material approval')}</b>` + L.slice(0, 5).map(i => { const st = N(i.status).toUpperCase() || 'NS', q = i.extra || {}, ps = String(q.planned_submission || '').slice(0, 10), od = st === 'NS' && ps && ps < today(), pl = st === 'NS' && ps ? `${t('Planned submission')} ${fmt(ps)}` : '';
          return `<div style="margin-top:4px"><span dir="ltr">${esc(i.description)}</span> <span class="m3st ${od ? 'late' : CL[st] || 'ns'}">${t(TX[st] || st)}</span><div class="small muted">${st !== 'NS' && i.ref ? `\u2066${esc(i.ref)}\u2069` : ''}${st !== 'NS' && q.supplier ? ` · <span dir="ltr">${esc(q.supplier)}</span>` : ''}${pl}</div></div>`; }).join('') : ''; } catch (_) { box.textContent = ''; } };
    const pick = (e, s) => { if (!e) return;
      const rows = (e.act || []).map(c => { const a = V.A[c], st = a ? M3.actAt(a, weeks[MS.wi], td) : null;
        const k = !a ? 'nl' : st.done ? 'done' : st.late ? 'late' : st.started ? 'prog' : 'ns';
        return `<div class="m3act"><div><b>${esc(c)}</b> <span class="m3st ${k}">${t(stTxt[k])}</span></div><div class="small">${esc(a ? a.name : t('Not in the current programme'))}</div>
          ${a ? `<div class="small muted">${t('Start')}: ${fmt(a.entry?.act_start || a.act_start || a.bl_start)}${a.entry?.act_start || a.act_start ? '' : ' (' + t('planned') + ')'} · ${t('Finish')}: ${fmt(a.entry?.act_finish || a.act_finish || a.bl_finish)}${a.entry?.act_finish || a.act_finish ? '' : ' (' + t('planned') + ')'}${weeks[MS.wi] === td && a.started && !a.done ? ` · ${a.pct}%` : ''}</div>` : ''}</div>`; }).join('');
      // 2.31.0: CCTV camera: its tag, the area it covers (stamped sheet CCTV100) and three views; quantities and linked activities follow as for every object
      const camCard = e => { if (!e.cam || !e.cov) return ''; let a = 0; e.cov.forEach((p, i) => { const q = e.cov[(i + 1) % e.cov.length]; a += p[0] * q[1] - q[0] * p[1]; }); a = Math.abs(a / 2);
        return `<div class="m3act"><div><b>\u2066CAM ${esc(e.cam)}\u2069</b> · ${t('Covered area')}: <b>\u2066${a < 10 ? a.toFixed(1) : Math.round(a)} m²\u2069</b></div><div class="small muted">${t('Coverage as drawn on sheet CCTV100, to be tested on site before final installation')}</div>
          <div class="two" style="margin-top:8px"><button class="btn ghost" data-cam="cover">${t('Show coverage')}</button><button class="btn ghost" data-cam="fromCam">${t('View from the camera')}</button></div><button class="btn ghost block" data-cam="coverAll" style="margin-top:8px">${t('Coverage of all cameras')}</button></div>`; };
      sheet(`<h2 style="margin:0 0 2px">${t(e.n)}${e.lv ? ` <span class="small muted">\u2066${esc(e.lv.replace(/^pass \d+: /, ''))}\u2069</span>` : ''}</h2><div class="small muted" style="margin-bottom:10px">${t(M3.AREAS[e.a])}${e.room ? ` · ${esc(tp('room', e.room))}` : ''} · ${t(M3.GROUPS[e.g])} · <span class="m3st ${s}">${t(stTxt[s])}</span></div>${camCard(e)}${matCard(e)}${quoteCard(e)}${qtyCard(e)}${rows}
        ${can('view_progress') || can('photos') || isAdmin() ? `<div class="m3act" id="m3ph"><div class="small muted">${t('Latest site photos of this area')}</div><div class="small muted" style="margin-top:4px">${t('Loading…')}</div></div>` : ''}
        ${can('site_progress') || can('view_progress') ? `<button class="btn ghost block" id="m3prog" style="margin-top:10px">${t('Open Construction progress')}</button>` : ''}`, async sh => { $$('[data-cam]', sh).forEach(x => x.onclick = () => { $$('.sheet-bg').forEach(q => q.remove()); if (V && V[x.dataset.cam]) V[x.dataset.cam](e); }); matStatus(e, sh); boqFill(e, sh);
          const b = $('#m3prog', sh); if (b) b.onclick = () => { $$('.sheet-bg').forEach(x => x.remove()); location.hash = '#/progress'; };
          const box = $('#m3ph', sh); if (!box) return;
          try { if (!S.memo.m3ph || S.memo.m3ph.pid !== pid) S.memo.m3ph = { pid, list: await api.photos(pid) };
            let list = S.memo.m3ph.list.filter(p => phArea[e.a].test(p.area || '') || phArea[e.a].test(areaLabel(p.area))).slice(0, 4); if (!box.isConnected) return;
            const byArea = list.length > 0; if (!byArea) list = S.memo.m3ph.list.slice(0, 4);   // photo areas named differently: show the latest photos of the site
            box.innerHTML = `<div class="small muted">${t(byArea ? 'Latest site photos of this area' : 'Latest site photos')}</div>` + (list.length ? `<div class="m3-ph">${list.map((p, i) => `<button data-pi="${i}"><img src="${esc(p.url || '')}" alt="" loading="lazy"><span>${fmt(p.taken_on)}</span></button>`).join('')}</div>` : `<div class="small muted" style="margin-top:4px">${t('No site photos yet.')}</div>`);
            $$('[data-pi]', box).forEach(x => x.onclick = () => photoSheet(list[+x.dataset.pi], null, list));
          } catch (er) { if (box.isConnected) box.remove(); } });
    };
    // ---- build sequence -----------------------------------------------------------------------------------------------------
    const stopBuild = () => { if (S.m3play) { cancelAnimationFrame(S.m3play); clearInterval(S.m3play); S.m3play = null; } if ($('#m3bplay')) $('#m3bplay').textContent = '▶'; if ($('#m3play')) $('#m3play').textContent = '▶'; };
    const setBd = v => { MS.bd = Math.round(v); V.state.bdate = V.iso(MS.bd); V.buildTo(V.state.bdate); const sl = $('#m3bd'); if (sl) sl.value = (MS.bd - V.range.start) / (V.range.end - V.range.start) * 100; buildTxt(); };
    const playBuild = done => { stopBuild(); const r = V.range, from = bdn() >= r.end - 1 || MS.bd == null || MS.bd === r.today ? r.start : bdn(), s0 = performance.now(), dur = 26000 * (r.end - from) / (r.end - r.start);
      $('#m3bplay').textContent = '❚❚';
      const step = now => { if (!$('#m3bd')) { S.m3play = null; return; } const k = Math.min(1, (now - s0) / dur); setBd(from + (r.end - from) * k);
        if (k < 1) S.m3play = requestAnimationFrame(step); else { S.m3play = null; $('#m3bplay').textContent = '▶'; done && done(); } };
      S.m3play = requestAnimationFrame(step); };
    // ---- video: the canvas with a caption strip, recorded on the device -----------------------------------------------------
    const REC = { on: false };
    const recStart = () => { const src = V.canvas, w = 1280, h = 720, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
      const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], type = window.MediaRecorder && types.find(m => MediaRecorder.isTypeSupported(m));
      if (!type || !cv.captureStream) { toast(t('This browser cannot record video.'), true); return false; }
      const rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 6e6 }), chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      REC.frame = () => { const sw = src.width, sh = src.height, k = Math.max(w / sw, h / sh), dw = sw * k, dh = sh * k; x.fillStyle = '#EEF2F6'; x.fillRect(0, 0, w, h); x.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
        x.fillStyle = 'rgba(35,48,58,.78)'; x.fillRect(0, h - 54, w, 54); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = '600 22px Cairo, sans-serif'; x.textAlign = 'left'; x.direction = 'ltr';
        x.fillText(`${S.project.code}  ${S.project.name || ''}`.trim(), 24, h - 27); x.textAlign = 'right'; x.font = '500 20px Cairo, sans-serif'; x.fillText(cap || '', w - 24, h - 27);
        if (MS.mode === 'build' && MS.basis === 'split') { x.font = '700 20px Cairo, sans-serif'; x.textAlign = 'center'; for (const [lb, cx] of [[t('Planned'), w / 4], [t(bdn() > V.range.today ? 'Forecast' : 'Actual'), w * 3 / 4]]) { x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(cx - 70, 16, 140, 34); x.fillStyle = '#23303a'; x.fillText(lb, cx, 34); }
          x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(w / 2 - 1, 0, 2, h - 54); } };
      rec.onstop = () => { REC.on = false; REC.frame = null; $('#m3rec') && ($('#m3rec').textContent = '● ' + t('Record a video')); if (!chunks.length) return;
        save(new Blob(chunks, { type: type.split(';')[0] }), `${S.project.code} - 3D ${MS.mode === 'build' ? 'build sequence' : 'tour'} - ${plain(fmt(td))}.${type.includes('mp4') ? 'mp4' : 'webm'}`); toast(t('Video saved')); };
      REC.rec = rec; REC.on = true; rec.start(); $('#m3rec').textContent = '■ ' + t('Stop recording'); return true; };
    const recStop = () => { if (REC.on && REC.rec.state !== 'inactive') setTimeout(() => REC.rec.stop(), 350); };
    const TOUR = () => ['aerial', 'render', 'qibla', 'entrance', 'minaret', 'residence', 'parking', 'aerial'].filter(k => V.views[k]);
    const tour = done => { if (MS.inside) { MS.inside = false; V.inside(false); }
      V.tour(TOUR(), { ms: 3800, hold: 1100, onStep: k => { MS.view = k; if (MS.mode !== 'build') cap = t(VN[k]); ui(); }, onDone: () => { $('#m3tour').textContent = '▶ ' + t('Tour'); done && done(); } }); $('#m3tour').textContent = '■ ' + t('Stop'); };

    $('#m3w').oninput = e => { MS.wi = +e.target.value; apply(); };
    $('#m3play').onclick = () => { if (S.m3play) { stopBuild(); return; }
      if (MS.wi >= weeks.length - 1) MS.wi = 0; $('#m3play').textContent = '❚❚';
      S.m3play = setInterval(() => { if (!$('#m3w')) { clearInterval(S.m3play); S.m3play = null; return; } MS.wi++; $('#m3w').value = MS.wi; apply(); if (MS.wi >= weeks.length - 1) { clearInterval(S.m3play); S.m3play = null; $('#m3play').textContent = '▶'; } }, 700); };
    $('#m3bplay').onclick = () => { if (S.m3play) stopBuild(); else playBuild(); };
    $('#m3bd').oninput = e => { stopBuild(); setBd(V.range.start + (V.range.end - V.range.start) * e.target.value / 100); };
    $$('[data-mb]').forEach(b => b.onclick = () => { MS.basis = b.dataset.mb; $$('[data-mb]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
    $$('[data-ma]').forEach(b => b.onclick = () => { MS.area = b.dataset.ma; MS.group = ''; MS.garea = ''; $$('[data-ma]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
    $$('[data-mv]').forEach(b => b.onclick = () => { stopBuild(); V && V.stop(); MS.mode = b.dataset.mv; MS.real = MS.mode !== 'prog'; $$('[data-mv]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
    $('#m3ns').onclick = () => { MS.showNs = !MS.showNs; $('#m3ns').classList.toggle('on', MS.showNs); apply(); };
    $$('[data-ml]').forEach(b => b.onclick = () => { MS.layer = b.dataset.ml; MS.group = ''; MS.garea = ''; $$('[data-ml]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
    $('#m3hr').oninput = e => { MS.hour = +e.target.value; apply(); };
    $$('[data-hr]').forEach(b => b.onclick = () => { MS.hour = +b.dataset.hr; $('#m3hr').value = MS.hour; apply(); });
    $$('[data-ct]').forEach(b => b.onclick = () => { MS.cut = b.dataset.ct; $$('[data-ct]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
    $('#m3cp').oninput = e => { MS.cutPos = +e.target.value; if (!MS.cut) { MS.cut = 'x'; $$('[data-ct]').forEach(x => x.classList.toggle('on', x.dataset.ct === 'x')); } apply(); };
    $('#m3ex').oninput = e => { MS.explode = +e.target.value; if (MS.inside) { MS.inside = false; V.inside(false); } apply(); };
    $$('[data-wk]').forEach(b => b.onclick = () => V && V.walk(+b.dataset.wk));
    $$('[data-tn]').forEach(b => b.onclick = () => V && V.turn && V.turn(+b.dataset.tn));
    $('#m3tour').onclick = () => { if (V.moving()) { V.stop(); $('#m3tour').textContent = '▶ ' + t('Tour'); recStop(); return; } tour(); };
    $('#m3rec').onclick = () => { if (REC.on) { V.stop(); stopBuild(); recStop(); $('#m3tour').textContent = '▶ ' + t('Tour'); return; } if (!recStart()) return;
      if (MS.mode === 'build') { MS.bd = null; playBuild(recStop); } else tour(recStop); };
    $('#m3cmp').onclick = () => { const im = $('#m3ren'); im.hidden = !im.hidden; $('#m3cmp').classList.toggle('on', !im.hidden); };
    const arBusy = (b, on) => { b.disabled = on; b.classList.toggle('busy', on); };
    // 2.23.0 (test, admin): the model locked onto the printed site layout – the sheet is the AR marker
    $$('[data-ps]').forEach(b => b.onclick = () => { MS.paper = b.dataset.ps; $$('[data-ps]').forEach(x => x.classList.toggle('on', x === b)); });
    if ($('#m3snap')) $('#m3snap').onclick = async ev => { const b = ev.currentTarget, ps = MS.paper || 'A3'; arBusy(b, true);
      try { const img = await api.model3dSheet(S.project.id); if (!img) throw new Error(t('The site layout sheet is not uploaded yet.'));
        // wf = the marker's share of the sheet's long side
        const r = await V.exportFile('usdz', { snap: { m: model.sheet.m, w: PAPER[ps] / 100 * (model.sheet.wf || 1), img } }), a = document.createElement('a'), ios = a.relList && a.relList.supports && a.relList.supports('ar');
        if (ios) { a.rel = 'ar'; a.href = URL.createObjectURL(r.blob); a.appendChild(document.createElement('img')); document.body.appendChild(a); a.click(); a.remove(); }
        else { save(r.blob, `${S.project.code} - 3D model on the site layout (${ps}).usdz`); toast(t('Saved. Open the file on an iPhone or iPad to see it in AR.')); } }
      catch (e) { toast(e && e.message && /sheet/i.test(e.message) ? e.message : t('The 3D file could not be made on this device.') + (e && e.message ? ' (' + String(e.message).slice(0, 120) + ')' : ''), true); } arBusy(b, false); };
    // 2.32.0: iPhone / iPad: the ready-made high-quality file; Android: the same model in Google's AR viewer; other devices save the file. Without a ready-made file the model is exported on the phone as before
    const openAr = url => { const a = document.createElement('a'); a.rel = 'ar'; a.href = url; a.appendChild(document.createElement('img')); document.body.appendChild(a); a.click(); a.remove(); };
    $('#m3ar').onclick = async ev => { const b = ev.currentTarget, pr = document.createElement('a'), ios = !!(pr.relList && pr.relList.supports && pr.relList.supports('ar')), droid = /Android/i.test(navigator.userAgent), lab = t('View in AR');
      if (MS.arUrl && MS.arPid === pid && ios) return openAr(MS.arUrl);
      arBusy(b, true); const t0 = Date.now();
      try {
        const link = api.modelAr ? await api.modelAr(pid, droid ? 'glb' : 'usdz').catch(() => null) : null;
        if (link && droid) { location.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(link)}&mode=ar_preferred&title=${encodeURIComponent(S.project.name || S.project.code)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;end;`; arBusy(b, false); return; }
        let blob = null;
        if (link) { try { const r = await fetch(link); if (r.ok) { const n = +r.headers.get('content-length') || 0, rd = r.body && r.body.getReader ? r.body.getReader() : null, L = []; let got = 0;
          if (rd) for (;;) { const x = await rd.read(); if (x.done) break; L.push(x.value); got += x.value.length; if (n) b.textContent = `${t('Loading…')} ${Math.min(99, Math.round(got / n * 100))}%`; } else L.push(await r.arrayBuffer());
          blob = new Blob(L, { type: 'model/vnd.usdz+zip' }); } } catch (e) { console.warn('ar', e); blob = null; } }
        if (!blob) blob = (await V.exportFile('usdz')).blob;
        if (ios) { if (MS.arUrl) URL.revokeObjectURL(MS.arUrl); MS.arUrl = URL.createObjectURL(blob); MS.arPid = pid;
          if (Date.now() - t0 < 4000) { openAr(MS.arUrl); b.textContent = lab; } else { b.textContent = '▶ ' + t('Open in AR'); toast(t('The AR model is ready. Tap “Open in AR”.')); } }      // iOS opens AR only shortly after a tap: after a long download a second tap opens it
        else { save(blob, `${S.project.code} - 3D model for AR.usdz`); b.textContent = lab; toast(t('Saved. Open the file on an iPhone or iPad to see it in AR.')); }
      } catch (e) { b.textContent = lab; toast(t('The 3D file could not be made on this device.'), true); }
      arBusy(b, false); };
    $('#m3glb').onclick = async ev => { const b = ev.currentTarget; arBusy(b, true); try { const r = await V.exportFile('glb'); save(r.blob, `${S.project.code} - 3D model.glb`); toast(t('Saved')); } catch (e) { toast(t('The 3D file could not be made on this device.'), true); } arBusy(b, false); };
    try {
      V = await M3.mount($('#m3'), model, acts, { t, today: td, forecast: fcast, onPick: pick, lat: +S.project.info?.lat || undefined, lon: +S.project.info?.lon || undefined, onFrame: () => { if (REC.frame) REC.frame(); } });
      // 2.28.0: baked lighting for the realistic outside view, loaded after the model is on screen (the view works without it)
      if (api.modelBaked && localStorage.getItem('pc-hq') !== '0') api.modelBaked(pid).then(pk => { if (pk && V && V.setBaked) V.setBaked(pk); }).catch(e => console.warn('baked', e));
      // 2.31.0: design pictures under the 3D view: tap to open, swipe or arrows to move, download
      if (api.modelStills) api.modelStills(pid).then(L => { const b = $('#m3st'); if (!b || !L.length) return; b.hidden = false;
        b.innerHTML = `<div class="section-h" style="margin-top:12px"><h2>${t('Design pictures')}</h2><span class="muted small">${L.length}</span></div><div class="m3-st">${L.map((p, i) => `<button data-st="${i}"><img src="${esc(p.th)}" alt="${esc(t(p.t))}" loading="lazy"><span>${esc(t(p.t))}</span></button>`).join('')}</div>`;
        $$('[data-st]', b).forEach(x => x.onclick = () => stillSheet(L, +x.dataset.st)); }).catch(e => console.warn('stills', e));
      if (api.modelScenery) api.modelScenery(pid).then(pk => { if (pk && V && V.setScenery) V.setScenery(pk); }).catch(e => console.warn('scenery', e));      // 2.30.3
      if (location.hash.split('?')[0] !== '#/model' || !$('#m3')) { V.dispose(); return; }
      S.m3v = V; $('#m3home').onclick = () => { MS.inside = false; MS.view = ''; V.reset(); ui(); }; $('#m3top').onclick = () => { MS.inside = false; MS.view = ''; V.top(); ui(); };
      $('#m3vw').innerHTML = Object.keys(VN).filter(k => V.views[k]).map(k => chip('data-vw', k, VN[k], false)).join('') + chip('data-vw', 'inside', 'Inside the prayer hall', false);
      $$('[data-vw]').forEach(b => b.onclick = async () => { const k = b.dataset.vw; V.stop(); $('#m3tour').textContent = '▶ ' + t('Tour');
        if (k === 'inside') { if (MS.mode !== 'real') { MS.mode = 'real'; $$('[data-mv]').forEach(x => x.classList.toggle('on', x.dataset.mv === 'real')); } MS.explode = 0; $('#m3ex').value = 0; MS.inside = true; MS.view = ''; apply(); V.inside(true); ui(); return; }
        if (MS.inside) { MS.inside = false; V.inside(false); } MS.view = k; if (MS.mode !== 'build') cap = t(VN[k]); V.view(k); ui();
        if (k === 'render' && MS.mode === 'real') { try { if (S.memo.m3pic === undefined || S.memo.m3picPid !== pid) { S.memo.m3pic = await api.projPic(pid); S.memo.m3picPid = pid; } if (S.memo.m3pic && $('#m3ren') && MS.view === 'render') { $('#m3ren').src = S.memo.m3pic; $('#m3cmp').hidden = false; } } catch (e) {} } });
      MS.only = null; const fo = S.m3foc; S.m3foc = null;      // opened from a BOQ line: only its objects
      if (fo) { const ids = new Set(model.el.filter(e => e.bq && ((model.qto.boq[e.bq] || {}).ids || []).includes(fo.id)).map(e => e.id)); if (ids.size) { MS.only = { ids, ref: fo.ref, label: fo.label }; MS.mode = 'prog'; MS.real = false; MS.inside = false; $$('[data-mv]').forEach(x => x.classList.toggle('on', x.dataset.mv === 'prog')); } }
      apply(); if (MS.only) V.focus(MS.only.ids);
    } catch (e) { $('#m3').innerHTML = `<div class="empty">${t('The 3D viewer could not start on this device (it needs WebGL).')}</div>`; }
  }

  const byDate = L => { const o = {}; L.forEach(p => (o[p.taken_on] = o[p.taken_on] || []).push(p)); return o; };
  const dayAcc = (by, inner, cls = '') => { const D0 = Object.keys(by).sort().reverse(), op = S.phOpen = S.phOpen || {}, td = today(), LOC = isAr() ? 'ar-AE' : 'en-GB'; let mon = '';
    return D0.map((d, i) => { const m = String(d).slice(0, 7), dt = new Date(d + 'T00:00:00Z'), head = m !== mon ? `<div class="section-h"><h2>${isNaN(dt) ? '–' : dt.toLocaleDateString(LOC, { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2><span class="muted small">${D0.filter(x => x.startsWith(m)).reduce((a, x) => a + by[x].length, 0)}</span></div>` : ''; mon = m;
      return head + `<details class="hacc dayacc ${cls}" data-day="${d}" ${(d in op ? op[d] : i === 0) ? 'open' : ''}><summary><span class="t">${isNaN(dt) ? '–' : dt.toLocaleDateString(LOC, { weekday: 'long', timeZone: 'UTC' })} ${fmt(d)}${d === td ? ` · ${t('today')}` : ''}</span><span class="cnt">${t('{n} photos', { n: by[d].length })}</span><i class="car"></i></summary><div class="dayb">${inner(d)}</div></details>`; }).join(''); };
  document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('dayacc')) { S.phOpen = S.phOpen || {}; S.phOpen[d.dataset.day] = d.open; } }, true);
  async function renderGallery(keep) {
    if (!can('view_progress') && !can('photos') && !isAdmin()) return renderOverview();
    S.memo = S.memo || {};
    if (!(keep === true && S.memo.photos)) { shell('Site photos', `<div class="empty">${t('Loading…')}</div>`, { back: true }); S.memo.photos = await api.photos(S.project.id, S.memo.photosAll); }
    const photos = S.memo.photos;
    const areas = [...new Set(photos.map(p => p.area).filter(Boolean))];
    const G = S.gal = S.gal || { area: '', purpose: '' };
    const list = photos.filter(p => anyOf(G.area, a => p.area === a) && anyOf(G.purpose, u => purposeOf(p) === u));
    const used = PURPOSES.filter(([k]) => photos.some(p => purposeOf(p) === k));
    const byDay = {}; list.forEach(p => (byDay[p.taken_on] = byDay[p.taken_on] || []).push(p));
    shell('Site photos', `
      ${used.length > 1 || areas.length ? fPanel(`      ${used.length > 1 ? `<div class="chips" style="margin-bottom:6px"><button class="chip ${isOn(G.purpose, '') ? 'on' : ''}" data-u="">${t('All purposes')}</button>${used.map(([k, l]) => `<button class="chip ${isOn(G.purpose, k) ? 'on' : ''}" data-u="${k}">${t(l)}</button>`).join('')}</div>` : ''}
      ${areas.length ? `<div class="chips" style="margin-bottom:10px"><button class="chip ${isOn(G.area, '') ? 'on' : ''}" data-a="">${t('All')}</button>${areas.map(a => `<button class="chip ${isOn(G.area, a) ? 'on' : ''}" data-a="${esc(a)}">${esc(areaLabel(a))}</button>`).join('')}</div>` : ''}`, list.length) : ''}
      ${list.length ? dayAcc(byDay, dd => `${PURPOSES.filter(([k]) => byDay[dd].some(p => purposeOf(p) === k)).map(([k, l]) => { const g = byDay[dd].filter(p => purposeOf(p) === k);
          return `<div class="galcat"><span class="pp-tag ${k}">${t(l)}</span> <span class="muted small">${g.length}</span></div><div class="gal">${g.map(p => `<button data-p="${p.id}"><img src="${esc(p.url)}" alt="" loading="lazy"></button>`).join('')}</div>`; }).join('')}`)
      : `<div class="empty">${t('No site photos yet.')}</div>`}
      ${photos.length >= 300 && !S.memo.photosAll ? `<button class="btn ghost block" id="galmore" style="margin-top:10px">${t('Show older photos')}</button>` : ''}`, { back: true });
    if ($('#galmore')) $('#galmore').onclick = () => { S.memo.photosAll = true; renderGallery(); };
    $$('[data-a]').forEach(b => b.onclick = () => { G.area = msel(G.area, b.dataset.a); soft(renderGallery); });
    $$('[data-u]').forEach(b => b.onclick = () => { G.purpose = msel(G.purpose, b.dataset.u); soft(renderGallery); });
    $$('[data-p]').forEach(b => b.onclick = () => photoSheet(photos.find(x => String(x.id) === b.dataset.p), () => soft(renderGallery), $$('[data-p]').map(x => photos.find(y => String(y.id) === x.dataset.p))));
  }



  // ------------------------------------------------------------ COMMERCIAL charts (Overview + Compare)
  const mAED = v => '⁦' + (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e3 ? Math.round(v / 1e3) + 'k' : Math.round(v)) + '⁩';
  async function commercialHistory(reps) {
    const key = S.project.id + ':' + reps.map(r => r.id + '@' + (r.updated_at || '')).join(',');
    if (S.comHist && S.comHistKey === key) return S.comHist;
    const list = reps.filter(r => r.report_type === 'Weekly').slice().sort((a, b) => a.data_date.localeCompare(b.data_date));
    const out = [];
    for (const r of list) { const c = await api.commercial(r.id); if (c) out.push({ dd: r.data_date, c, actual: r.data.actual, ev: r.data.earned_value }); }
    S.comHist = out; S.comHistKey = key; return out;
  }
  function gauge(frac, big, small, color) {
    const R = 34, C = 2 * Math.PI * R, f = Math.max(0, Math.min(1, frac || 0));
    return `<svg viewBox="0 0 84 84" class="gauge"><circle cx="42" cy="42" r="${R}" class="trk" stroke-width="9" fill="none"/><circle cx="42" cy="42" r="${R}" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 42 42)"/>
      <text x="42" y="41" text-anchor="middle" class="g1">${big}</text><text x="42" y="55" text-anchor="middle" class="g2">${small}</text></svg>`;
  }
  function comTrend(hist, contract) {
    if (hist.length < 2) return '';
    const W = 320, H = 150, L = 38, Rr = 8, T = 10, B = 22;
    const xs = hist.map(h => new Date(h.dd).getTime()), x0 = xs[0], x1 = xs[xs.length - 1] || x0 + 1;
    const ser = [['wd', h => h.ev ?? ((h.actual || 0) * contract), 'var(--slate)', '4 3'], ['ce', h => h.c.certified || 0, 'var(--teal)', ''], ['pa', h => h.c.paid || 0, '#C9A227', '']];
    const max = Math.max(1, ...hist.flatMap(h => ser.map(s => s[1](h)))) * 1.12;
    const X = t => L + (t - x0) / (x1 - x0 || 1) * (W - L - Rr), Y = v => T + (1 - v / max) * (H - T - B);
    const ticks = [0, max / 2, max].map(v => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${L - 4}" y="${Y(v) + 3}" text-anchor="end" class="ax">${mAED(v).replace(/[⁦⁩]/g, '')}</text>`).join('');
    const xl = [hist[0], hist[Math.floor(hist.length / 2)], hist[hist.length - 1]].map((h, i) => `<text x="${X(new Date(h.dd).getTime())}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}" class="ax">${fmt(h.dd).replace(/[⁦⁩]/g, '').slice(0, 6)}</text>`).join('');
    const lines = ser.map(([k, f, c, dash]) => { const pts = hist.map((h, i) => `${X(xs[i]).toFixed(1)},${Y(f(h)).toFixed(1)}`); const last = hist[hist.length - 1];
      return `${k === 'ce' ? `<path d="M${pts[0]} L${pts.join(' L')} L${X(x1)},${Y(0)} L${X(x0)},${Y(0)} Z" fill="var(--teal)" opacity=".1"/>` : ''}<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="2.2" ${dash ? `stroke-dasharray="${dash}"` : ''}/><circle cx="${X(x1)}" cy="${Y(f(last))}" r="3.2" fill="${c}"/>`; }).join('');
    return `<div class="com-sub">${t('Trend across weekly reports')}</div><svg viewBox="0 0 ${W} ${H}" class="com-trend" dir="ltr">${ticks}${xl}${lines}</svg>
      <div class="lg"><span><i style="height:0;border-top:2px dashed var(--slate);border-radius:0;vertical-align:3px"></i>${t('Work done (by progress)')}</span><span><i style="background:var(--teal)"></i>${t('Certified')}</span><span><i style="background:#C9A227"></i>${t('Paid')}</span></div>`;
  }
  function commercialCard(com, d, hist) {
    // 2.28.8 (Amer 21-Dec: "what happened to the advanced payment gauge?"): advance % and retention % are contract terms. A report issued before the first finance update
    // was saved without them, which hid the advance gauge and showed retention 0%. Take them from the latest earlier report that has them.
    if (com.advance_pct == null || com.retention_pct == null) { const back = k => { const h = (hist || []).slice().reverse().find(x => x.c && x.c[k] != null); return h ? h.c[k] : null; };
      com = { ...com, advance_pct: com.advance_pct ?? back('advance_pct'), retention_pct: com.retention_pct ?? back('retention_pct') }; }
    const cs = com.contract_sum || 0, rev = cs + (com.vo_approved_value || 0);
    const cert = com.certified || 0, paid = Math.min(com.paid || 0, cert || com.paid || 0), wd = d.earned_value ?? ((d.actual || 0) * cs);
    const adv = cs * (com.advance_pct || 0), rec = com.advance_recovered || 0, ret = com.retention_held || 0;
    const w = v => rev ? Math.max(0, Math.min(100, v / rev * 100)) : 0;
    const gap = wd - cert;
    return `<div class="card com"><div class="ov-h">${t('Commercial')}</div>
      <div class="com-kpi">
        <div><span>${t('Contract value')}</span><b>${mAED(rev)}</b>${com.vo_approved_value ? `<em>${t('incl. variations')} ${mAED(com.vo_approved_value)}</em>` : `<em>${aed(cs)}</em>`}</div>
        <div><span>${t('Certified to date')}</span><b>${mAED(cert)}</b><em>${pctTxt(rev ? cert / rev : 0, 1)} ${t('of contract')}</em></div>
        <div><span>${t('Paid to date')}</span><b>${mAED(com.paid || 0)}</b><em>${cert ? pctTxt((com.paid || 0) / cert, 0) + ' ' + t('of certified') : (com.ipc_no ? '' : t('No IPC yet'))}</em></div>
      </div>
      <div class="com-sub">${t('Contract value')}</div>
      <div class="stack"><i class="pa" style="width:${w(paid)}%"></i><i class="ce" style="width:${w(cert - paid)}%"></i></div>
      <div class="lg"><span><i style="background:#C9A227"></i>${t('Paid')} ${mAED(paid)}</span><span><i style="background:var(--teal)"></i>${t('Certified, not paid')} ${mAED(Math.max(0, cert - paid))}</span><span><i style="background:var(--lteal)"></i>${t('Remaining')} ${mAED(Math.max(0, rev - cert))}</span></div>
      <div class="com-sub">${t('Work done vs certified')}</div><div class="small muted" style="margin:-4px 0 4px">${t('Work done = earned value at BOQ rates (P6 % complete × baseline BOQ cost), from the Progress Dashboard. Progress % itself is by physical weightage.')}</div>
      <div class="hb"><span>${t('Work done (by progress)')}</span><div><i style="width:${w(wd)}%;background:var(--slate)"></i></div><b>${mAED(wd)}</b></div>
      <div class="hb"><span>${t('Certified')}</span><div><i style="width:${w(cert)}%;background:var(--teal)"></i></div><b>${mAED(cert)}</b></div>
      ${wd > 0 ? `<div class="small ${gap > 0.02 * cs ? 'down' : 'muted'}" style="margin-top:4px">${gap > 0 ? t('Work done not yet certified: {v}', { v: mAED(gap) }) : t('Certified is ahead of work done by {v}', { v: mAED(-gap) })}</div>` : ''}
      ${comTrend(hist, cs)}
      <div class="com-g">
        ${adv ? `<div>${gauge(rec / adv, pctTxt(rec / adv, 0).replace(/[⁦⁩]/g, ''), t('recovered'), 'var(--teal)')}<b>${t('Advance payment')}</b><span>${mAED(rec)} / ${mAED(adv)}</span><span>${t('Outstanding')} ${mAED(Math.max(0, adv - rec))}</span></div>` : ''}
        <div>${gauge(rev && com.retention_pct ? ret / (rev * com.retention_pct) : 0, mAED(ret).replace(/[⁦⁩]/g, ''), t('held'), '#C9A227')}<b>${t('Retention')} ${pctTxt(com.retention_pct || 0, 0)}</b><span>${t('of {v} at completion', { v: mAED(rev * (com.retention_pct || 0)) })}</span></div>
        <div class="vo"><b>${t('Variations')}</b>
          <div class="hb sm"><span>${t('Approved')} (${com.vo_approved_no || 0})</span><div><i style="width:${rev ? Math.min(100, (com.vo_approved_value || 0) / cs * 400) : 0}%;background:var(--ok)"></i></div><b>${mAED(com.vo_approved_value || 0)}</b></div>
          <div class="hb sm"><span>${t('Pending')} (${com.vo_pending_no || 0})</span><div><i style="width:${rev ? Math.min(100, (com.vo_pending_value || 0) / cs * 400) : 0}%;background:var(--warn)"></i></div><b>${mAED(com.vo_pending_value || 0)}</b></div></div>
      </div>
      ${!cert && !com.paid ? `<div class="small muted" style="margin-top:8px">${t('No payment certified or received yet in this report.')}</div>` : ''}
    </div>`;
  }

  // ------------------------------------------------------------ COMPARE two issued reports (management)
  async function renderCompare() {
    if (!can('view_reports')) return renderOverview();
    shell('Compare reports', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const reps = await loadReports();
    if (reps.length < 2) return shell('Compare reports', `<div class="empty">${t('At least two issued reports are needed.')}</div>`, { back: true });
    const nm = r => (r.report_type === 'Monthly' ? t('Monthly report {n}', { n: String(r.report_no ?? '').padStart(2, '0') }) : t('Weekly report {n}', { n: String(r.report_no ?? '').padStart(2, '0') }));
    const C = S.cmp = S.cmp || {};
    if (!reps.some(r => r.id === C.b)) C.b = reps[0].id;
    const B = reps.find(r => r.id === C.b);
    const sameType = reps.filter(r => r.report_type === B.report_type && r.data_date < B.data_date);
    if (!reps.some(r => r.id === C.a) || C.a === C.b) C.a = (sameType[0] || reps.find(r => r.id !== B.id)).id;
    let A = reps.find(r => r.id === C.a);
    if (A.data_date > B.data_date) { [C.a, C.b] = [C.b, C.a]; return renderCompare(); }
    const a = A.data, b = B.data, seeCom = can('view_commercial') || can('payments');
    const [ca, cb] = seeCom ? await Promise.all([api.commercial(A.id), api.commercial(B.id)]) : [null, null];
    const dd = (x, y) => Math.round((new Date(y) - new Date(x)) / 864e5);
    const days = dd(A.data_date, B.data_date);
    const el = (r, d) => { if (!d.commencement || !d.completion) return null; const tot = dd(d.commencement, d.completion) + 1; return [Math.max(0, Math.min(tot, dd(d.commencement, r.data_date) + 1)), tot]; };
    const pc = v => v == null ? '–' : '⁦' + (v * 100).toFixed(1) + '%⁩';
    const pp = v => v == null ? '–' : '⁦' + (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%⁩';
    const num = (v, d = 0) => v == null ? '–' : '⁦' + (+v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }) + '⁩';
    const sg = (v, d = 0, unit = '') => v == null || isNaN(v) ? '–' : '⁦' + (v > 0 ? '+' : '') + (+v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }) + unit + '⁩';
    // good: +1 when an increase is good, -1 when an increase is bad, 0 neutral
    const cls = (delta, good) => !good || !delta ? '' : (delta * good > 0 ? 'up' : 'down');
    const row = (label, va, vb, delta, dtxt, good) => `<tr><td>${t(label)}</td><td>${va}</td><td>${vb}</td><td class="chg ${cls(delta, good)}">${dtxt}</td></tr>`;
    const var_ = d => d.actual != null && d.planned != null ? d.actual - d.planned : null;
    const ela = el(A, a), elb = el(B, b);
    const gainA = b.actual - a.actual, gainP = b.planned - a.planned;
    const opts = sel => reps.map(r => `<option value="${r.id}" ${r.id === sel ? 'selected' : ''}>${esc(nm(r))} · ${fmt(r.data_date).replace(/[⁦⁩]/g, '')}</option>`).join('');
    const pkB = b.packages || [], pkA = a.packages || [];
    const msB = b.milestones || [], msA = a.milestones || [];
    const issA = new Set(a.issues || []), issB = new Set(b.issues || []);
    const newIss = (b.issues || []).filter(x => !issA.has(x)), closedIss = (a.issues || []).filter(x => !issB.has(x));
    const stCls = st => /late/i.test(st) ? 'late' : /achieved/i.test(st) ? 'ok' : /risk/i.test(st) ? 'risk' : 'track';
    const aed = v => v == null ? '–' : '⁦' + Math.round(v).toLocaleString('en-US') + '⁩';
    shell('Compare reports', `
      <div class="cmp-pick">
        <div><label>${t('From')}</label><select class="input" id="ca">${opts(A.id)}</select></div>
        <div><label>${t('To')}</label><select class="input" id="cb">${opts(B.id)}</select></div>
      </div>
      <div class="chips" style="margin:8px 0 12px">
        <button class="chip" data-q="prev">${t('Previous report')}</button><button class="chip" data-q="4w">${t('4 weeks earlier')}</button><button class="chip" data-q="first">${t('First report')}</button>
      </div>
      <div class="card cmp-hero">
        <div class="small muted">${t('{n} days between the two data dates', { n: days })}</div>
        <div class="cmp-gain">
          <div><b>${pp(gainA)}</b><span>${t('actual progress gained')}</span></div>
          <div><b>${pp(gainP)}</b><span>${t('planned for the same period')}</span></div>
          <div><b class="${gainP > 0 ? (gainA >= gainP ? 'up' : 'down') : ''}">${gainP > 0 ? '⁦' + Math.round(gainA / gainP * 100) + '%⁩' : '–'}</b><span>${t('of planned achieved')}</span></div>
        </div>
      </div>
      <div class="card"><table class="cmp-t"><thead><tr><th></th><th>${esc(nm(A))}<br><span>${fmt(A.data_date)}</span></th><th>${esc(nm(B))}<br><span>${fmt(B.data_date)}</span></th><th>${t('Change')}</th></tr></thead><tbody>
        ${row('Planned', pc(a.planned), pc(b.planned), null, pp(gainP))}
        ${row('Actual', pc(a.actual), pc(b.actual), gainA, pp(gainA), 1)}
        ${row('Variance', pp(var_(a)), pp(var_(b)), var_(b) - var_(a), pp(var_(b) - var_(a)), 1)}
        ${row('SPI', num(a.spi, 2), num(b.spi, 2), b.spi - a.spi, sg(b.spi - a.spi, 2), 1)}
        ${row('Forecast completion', fmt(a.forecast), fmt(b.forecast), a.forecast && b.forecast ? dd(a.forecast, b.forecast) : null, a.forecast && b.forecast ? sg(dd(a.forecast, b.forecast), 0, ' ' + t('d')) : '–', -1)}
        ${row('Slippage (days)', sg(a.slippage), sg(b.slippage), b.slippage - a.slippage, sg(b.slippage - a.slippage), -1)}
        ${row('Time elapsed', ela ? `${num(ela[0])} / ${num(ela[1])}` : '–', elb ? `${num(elb[0])} / ${num(elb[1])}` : '–', null, sg(days, 0, ' ' + t('d')))}
        ${row('Manpower (avg/day)', num(a.manpower?.actual), num(b.manpower?.actual), (b.manpower?.actual ?? 0) - (a.manpower?.actual ?? 0), sg((b.manpower?.actual ?? 0) - (a.manpower?.actual ?? 0)))}
        ${row('Manpower planned', num(a.manpower?.planned), num(b.manpower?.planned), null, sg((b.manpower?.planned ?? 0) - (a.manpower?.planned ?? 0)))}
      </tbody></table></div>
      ${pkB.length ? `<div class="section-h"><h2>${t('Work packages – actual')}</h2></div><div class="card">${pkB.map(p => { const o = pkA.find(x => x.name === p.name) || {}; const d = (p.actual ?? 0) - (o.actual ?? 0);
        return `<div class="cmp-pk"><div class="nm">${esc(p.name)}<span class="chg ${cls(d, 1)}">${pp(d)}</span></div>
          <div class="bars"><i class="a" style="width:${Math.min(100, (o.actual || 0) * 100)}%"></i><i class="b" style="width:${Math.min(100, (p.actual || 0) * 100)}%"></i><em style="inset-inline-start:${Math.min(100, (p.planned || 0) * 100)}%"></em></div>
          <div class="small muted">${pc(o.actual)} → <b>${pc(p.actual)}</b> · ${t('planned')} ${pc(p.planned)}</div></div>`; }).join('')}
        <div class="cmp-key small muted"><i class="a"></i>${esc(nm(A))} <i class="b"></i>${esc(nm(B))} <em></em>${t('planned')} (${esc(nm(B))})</div></div>` : ''}
      ${msB.length ? `<div class="section-h"><h2>${t('Key milestones – forecast')}</h2></div><div class="card"><table class="cmp-t cmpms"><thead><tr><th></th><th>${esc(nm(A))}</th><th>${esc(nm(B))}</th><th>${t('Change')}</th></tr></thead><tbody>
        ${msB.map(m => { const o = msA.find(x => x.name === m.name) || {}; const d = o.forecast && m.forecast ? dd(o.forecast, m.forecast) : null;
          return `<tr><td>${esc(m.name)}</td><td>${fmt(o.forecast)}<br><span class="st ${stCls(o.status || '')}">${esc(t(o.status || '–'))}</span></td><td>${fmt(m.forecast)}<br><span class="st ${stCls(m.status || '')}">${esc(t(m.status || '–'))}</span></td><td class="chg ${cls(d, -1)}">${d == null ? '–' : d ? sg(d, 0, ' ' + t('d')) : '0'}</td></tr>`; }).join('')}
      </tbody></table></div>` : ''}
      ${seeCom && ca && cb ? `<div class="section-h"><h2>${t('Commercial (AED)')}</h2></div><div class="card">
        ${(() => { const ms = [['Work done (by progress)', a.earned_value ?? ((a.actual || 0) * (cb.contract_sum || 0)), b.earned_value ?? ((b.actual || 0) * (cb.contract_sum || 0))], ['Certified to date', ca.certified || 0, cb.certified || 0], ['Paid to date', ca.paid || 0, cb.paid || 0], ['Advance recovered', ca.advance_recovered || 0, cb.advance_recovered || 0], ['Retention held', ca.retention_held || 0, cb.retention_held || 0]];
          const mx = Math.max(1, ...ms.flatMap(m => [m[1], m[2]]));
          return ms.map(([l, x, y]) => `<div class="pair"><div class="nm">${t(l)}<span class="chg ${y - x > 0 ? 'up' : ''}">${y - x ? sg(Math.round(y - x)) : '0'}</span></div>
            <div class="pb2"><i class="a" style="width:${x / mx * 100}%"></i><b>${mAED(x)}</b></div><div class="pb2"><i class="b" style="width:${y / mx * 100}%"></i><b>${mAED(y)}</b></div></div>`).join('') + `<div class="cmp-key small muted"><i class="a"></i>${esc(nm(A))} <i class="b"></i>${esc(nm(B))}</div>`; })()}
        <table class="cmp-t" style="margin-top:12px"><thead><tr><th></th><th>${esc(nm(A))}</th><th>${esc(nm(B))}</th><th>${t('Change')}</th></tr></thead><tbody>
        ${[['Certified to date', 'certified', 1], ['Paid to date', 'paid', 1], ['Advance recovered', 'advance_recovered', 0], ['Retention held', 'retention_held', 0], ['Approved variations', 'vo_approved_value', 0], ['Pending variations', 'vo_pending_value', 0]].map(([l, k, g]) =>
          row(l, aed(ca[k]), aed(cb[k]), (cb[k] || 0) - (ca[k] || 0), (cb[k] || 0) - (ca[k] || 0) ? sg((cb[k] || 0) - (ca[k] || 0)) : '0', g)).join('')}
      </tbody></table></div>` : ''}
      ${newIss.length || closedIss.length ? `<div class="section-h"><h2>${t('Key issues')}</h2></div><div class="card">
        ${newIss.length ? `<div class="small"><b class="down">${t('New since {r}', { r: esc(nm(A)) })}</b></div><ul class="cmp-ul">${newIss.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${closedIss.length ? `<div class="small"><b class="up">${t('No longer reported')}</b></div><ul class="cmp-ul">${closedIss.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>` : ''}`, { back: true });
    $('#ca').onchange = e => { C.a = +e.target.value; renderCompare(); };
    $('#cb').onchange = e => { C.b = +e.target.value; renderCompare(); };
    $$('[data-q]').forEach(btn => btn.onclick = () => {
      const q = btn.dataset.q, older = reps.filter(r => r.report_type === B.report_type && r.data_date < B.data_date);
      const pick = q === 'prev' ? older[0] : q === 'first' ? older[older.length - 1] : older.find(r => dd(r.data_date, B.data_date) >= 28) || older[older.length - 1];
      if (!pick) return toast(t('No earlier {t} report.', { t: t(B.report_type).toLowerCase() }), true);
      C.a = pick.id; renderCompare();
    });
  }

  // ------------------------------------------------------------ REPORTS (issued list)
  async function renderReports() {
    if (!can('view_reports')) return renderOverview();
    shell('Issued reports', `<div class="empty">${t('Loading…')}</div>`);
    const reps = await loadReports();
    const nm = r => r.report_type === 'Monthly' ? t('Monthly report {n}', { n: String(r.report_no ?? '').padStart(2, '0') }) : t('Weekly report {n}', { n: String(r.report_no ?? '').padStart(2, '0') });
    const row = r => `<div class="item" data-r="${r.id}" style="cursor:pointer"><div class="main"><div class="nm">${nm(r)}</div><div class="meta">${t('data date')} ${fmt(r.data_date)}</div></div>
      <div class="rnums"><span dir="ltr">${pctTxt(r.data.planned)} / ${pctTxt(r.data.actual)}</span><div class="small muted">${t('planned / actual')}</div></div></div>`;
    shell('Issued reports', reps.length ? `<div class="list">${reps.map(row).join('')}</div>` : `<div class="empty">${t('No issued report yet.')}</div>`, { back: true });
    $$('[data-r]').forEach(el => el.onclick = () => { location.hash = '#/overview?id=' + el.dataset.r; });
  }

  // ------------------------------------------------------------ Overview cards: Engineering and QA/QC summaries (latest submittal log)
  // same rules as the Engineering page: one per reference; overdue = not submitted by the baseline date (unless P6 shows it complete)
  // + late with the consultant (submitted + 7 working days on the 6-day site calendar)
  // Engineering / QA-QC figures for an issued report: from Roma's log as at the report's cut-off, frozen in the report (2.8.8).
  // A newer log upload changes the Engineering page, never an issued report.
  async function engSnap(pid, asOf) {
    const ups = await api.subUploadsAll(pid); if (!ups.length) return null;
    const ld = u => u.log_date || String(u.uploaded_at).slice(0, 10);
    const up = ups.filter(u => ld(u) <= asOf).sort((a, b) => ld(b).localeCompare(ld(a)) || String(b.uploaded_at).localeCompare(String(a.uploaded_at)))[0];
    if (!up) return { none: true };
    let items;
    if (up.id === ups[0].id) items = await api.subItems(pid);
    else { const XLSX = await loadXLSX(), blob = await api.fileBlob('logs', up.file_path);
      const pz = window.SubLog.fromWorkbook(XLSX, XLSX.read(await blob.arrayBuffer(), { type: 'array' })); SubLog.link(pz.items, await api.docLinks(pid).catch(() => []));   // same P6 linking as at upload
      items = pz.items.map(i => ({ log_name: i.log_name, sn: i.sn, ref: i.ref, description: i.description, sub_activity_id: i.sub_activity_id || null, revisions: i.revisions, status: i.status, extra: { ...i.extra, kind: i.kind } })); }
    const [cals, acts] = await Promise.all([api.calendars(pid).catch(() => []), api.activities(pid).catch(() => [])]);
    const TF = Object.fromEntries(acts.filter(a => a.total_float != null).map(a => [a.activity_id, +a.total_float]));
    const asAt = ld(up), D6 = new Set(acts.filter(a => a.status === 'Complete' && (!a.act_finish || a.act_finish <= asOf)).map(a => a.activity_id)), all = items.map(i => ({ ...i, kind: i.extra?.kind || 'submittal' }));
    const key = i => i.log_name + '|' + (i.ref || '#' + i.sn);
    const CAL = (cals || []).find(c => /6 day site/i.test(c.name)) || (cals || []).find(c => (c.workdays || []).length === 6) || { workdays: [1, 2, 3, 4, 6, 7], holidays: [] };
    const isWd = d => { const w = new Date(d + 'T00:00:00Z').getUTCDay() || 7; return CAL.workdays.includes(w) && !(CAL.holidays || []).includes(d); };
    const wdAdd = (d, n) => { let x = d; while (n > 0) { x = addDays(x, 1); if (isWd(x)) n--; } return x; };
    const lateL = all.filter(i => i.kind !== 'inspection' && i.status === 'NS' && !D6.has(i.sub_activity_id) && i.extra?.planned_submission && i.extra.planned_submission < asAt).filter((i, k, A) => A.findIndex(x => key(x) === key(i)) === k);
    const fl = { yes: 0, no: 0, unk: 0 }; lateL.forEach(i => { const f = TF[i.sub_activity_id]; if (f == null) fl.unk++; else if (f > 0) fl.yes++; else fl.no++; });
    const conLate = new Set(all.filter(i => { if (i.status !== 'UR' || i.kind === 'inspection') return false; const r = (i.revisions || []).filter(x => x.submitted && !x.returned).pop(); return r && wdAdd(r.submitted, window.PC_RULES.review) < asOf; }).map(key)).size;
    const ins = n => { const L = all.filter(i => i.log_name === n); return { n: L.length, ok: L.filter(i => ['A', 'B'].includes(i.status)).length, ur: L.filter(i => i.status === 'UR').length, cd: L.filter(i => ['C', 'D'].includes(i.status)).length }; };
    const reg = L => L ? { n: L.length, open: L.filter(x => x.open).length, closed: L.filter(x => !x.open).length } : null;
    const sm = SubLog.summary(all, asAt), qa = up.data?.qa || {};
    return { v: 1, log_date: asAt, upload_id: up.id, sum: { total: sm.total, approved: sm.approved, review: sm.review, C: sm.C, D: sm.D }, subLate: lateL.length, conLate, fl,
      wir: ins('WIR Log'), mir: ins('MIR Log'), ncr: reg(qa.ncr), sor: reg(qa.sor) };
  }
  // the report's frozen figures; reports issued before 2.8.8 are filled once from the log of their cut-off (planner's session)
  async function engFor(pick) {
    if (pick.data?.eng) return pick.data.eng;
    S.engCache = S.engCache || {}; if (S.engCache[pick.id]) return S.engCache[pick.id];
    const e = await engSnap(S.project.id, pick.data_date); if (!e) return null;
    S.engCache[pick.id] = e;
    if (can('review') && !e.none) api.setSnapEng(pick.id, e).then(() => { pick.data = { ...(pick.data || {}), eng: e }; }).catch(() => {});
    return e;
  }
  async function engQaCards(pick) {
    const F = await engFor(pick); if (!F) return '';
    if (F.none) return `<div class="card"><div class="ov-h">${t('Engineering')} · ${t('QA/QC')}</div><div class="small muted">${t('No submittal log in the app on or before this report date ({d}).', { d: fmt(pick.data_date) })}</div></div>`;
    const { sum } = F, lk = h => (can('submittal_upload') || can('view_status') || isAdmin()) ? `<a class="more" href="${h}">${t('Details')} ›</a>` : '';
    const go = can('submittal_upload') || can('view_status') || isAdmin();
    const st = (v, l, cls, k, tk) => `<${go ? `a href="#/engineering?st=${k}"` : 'div'} class="ovst has-tip ${cls || ''}">${tip(tk, 'abs', k === 'overdue' ? floatLine(F.subLate, F.fl, F.conLate) : '')}<b>${ltr(String(v ?? 0))}</b><span>${t(l)}</span></${go ? 'a' : 'div'}>`;
    const W = F.wir, M = F.mir, N = F.ncr, R = F.sor, od = F.subLate + F.conLate;
    const row = (l, x) => `<tr class="${go ? 'go' : ''}" ${go ? `data-href="#/qaqc?v=${l.toLowerCase()}"` : ''}><td>${tip('qa_' + l.toLowerCase())}${t(l)}</td>${x ? x.map(v => `<td>${v === null ? '–' : ltr(String(v))}</td>`).join('') : `<td colspan="3" class="muted small">${t('No sheet in the log yet')}</td>`}</tr>`;
    const asTxt = t('log as at {d}', { d: fmt(F.log_date) });
    return `<div class="card"><div class="ov-h" style="display:flex;align-items:center">${t('Engineering')}<span class="muted small" style="margin-inline-start:6px">${asTxt}</span>${lk('#/engineering')}</div>
        <div class="ovst-g">${st(sum.total, 'Total submittals', '', 'all', 'eng_total')}${st(sum.approved, 'Approved (A+B)', 'ok', 'AB', 'eng_ab')}${st(sum.review, 'Under review', '', 'UR', 'eng_ur')}${st(sum.C, 'Revise & resubmit', sum.C ? 'warn' : '', 'C', 'eng_c')}${st(sum.D, 'Rejected', sum.D ? 'bad' : '', 'D', 'eng_d')}${st(od, 'Overdue', od ? 'bad' : '', 'overdue', 'eng_overdue')}</div>
        <div class="bar2" title="${t('Approved (A+B)')}"><i style="width:${sum.total ? Math.round(sum.approved / sum.total * 100) : 0}%"></i></div>
        <div class="small muted" style="margin-top:6px">${t('{p} approved · overdue = {a} not submitted by the baseline date + {b} late with the consultant', { p: pctTxt(sum.total ? sum.approved / sum.total : 0, 0), a: F.subLate, b: F.conLate })}</div>
        ${go ? `<div class="small muted" style="margin-top:4px">${t('Figures as issued with this report. Tapping a box opens the Engineering page with the latest log.')}</div>` : ''}</div>
      <div class="card"><div class="ov-h" style="display:flex;align-items:center">${t('QA/QC')}<span class="muted small" style="margin-inline-start:6px">${asTxt}</span>${lk('#/qaqc')}</div>
        <table class="ovqa"><thead><tr><th></th><th>${t('Total')}</th><th>${t('Approved / Closed')}</th><th>${t('Under review / Open')}</th></tr></thead><tbody>
          ${row('WIR', [W.n, W.ok, W.ur])}${row('MIR', [M.n, M.ok, M.ur])}${row('NCR', N && [N.n, N.closed, N.open])}${row('SOR', R && [R.n, R.closed, R.open])}</tbody></table>
        ${W.cd + M.cd ? `<div class="small" style="margin-top:6px;color:var(--late)">${t('{n} inspection requests returned C / D', { n: W.cd + M.cd })}</div>` : ''}</div>`;
  }


  // ------------------------------------------------------------ QA/QC (reads Roma's submittal log: WIR, MIR, NCR, SOR)
  async function renderQAQC() {
    if (!can('submittal_upload') && !can('view_status') && !isAdmin()) return renderOverview();
    shell('QA/QC', `<div class="empty">${t('Loading…')}</div>`);
    const pid = S.project.id;
    const [up, items] = await Promise.all([api.subLatest(pid).catch(() => null), api.subItems(pid).catch(() => [])]);
    if (!up) { shell('QA/QC', `<div class="empty">${t('Waiting for the first submittal log upload by document control.')}</div>`); return; }
    const Q = S.memo.qa = S.memo.qa || { v: 'wir', f: 'all' };
    const qv = new URLSearchParams(location.hash.split('?')[1] || '').get('v');
    if (['wir', 'mir', 'ncr', 'sor'].includes(qv)) { Q.v = qv; Q.f = 'all'; history.replaceState(null, '', '#/qaqc'); }
    const qa = up.data?.qa || {}, asAt = up.log_date;
    const insp = n => items.filter(i => i.log_name === n).sort((a, b) => a.sn - b.sn);
    const W = insp('WIR Log'), M = insp('MIR Log'), N = qa.ncr || null, R = qa.sor || null;
    const SL = { A: ['A – Approved', 'qs-ok'], B: ['B – Approved as noted', 'qs-ok'], C: ['C – Revise & resubmit', 'qs-warn'], D: ['D – Rejected', 'qs-bad'], UR: ['Under review', 'qs-rev'], NS: ['Not submitted', 'qs-ns'] };
    const iSum = L => ({ total: L.length, ok: L.filter(i => ['A', 'B'].includes(i.status)).length, ur: L.filter(i => i.status === 'UR').length, cd: L.filter(i => ['C', 'D'].includes(i.status)).length });
    const rSum = L => L ? { total: L.length, open: L.filter(x => x.open).length, closed: L.filter(x => !x.open).length, over: L.filter(x => x.open && x.target && x.target < (asAt || today())).length } : null;
    const card = (k, title, body) => `<div class="card ${Q.v === k ? 'on' : ''}" data-qv="${k}"><div class="ov-h" style="margin:0">${tip('qa_' + k)}${t(title)}</div>${body}</div>`;
    const kk = pairs => `<div class="qa-k">${pairs.filter(Boolean).map(([l, v, cls]) => `<span>${t(l)}</span><b class="${cls || ''}">${ltr(String(v))}</b>`).join('')}</div>`;
    const iCard = (k, title, L) => { const x = iSum(L); return card(k, title, kk([['Total', x.total], ['Approved (A+B)', x.ok, 'good'], ['Under review', x.ur], x.cd ? ['Revise / rejected', x.cd, 'bad'] : null])); };
    const rCard = (k, title, L) => { const x = rSum(L); return card(k, title, x ? kk([['Total', x.total], ['Open', x.open, x.open ? 'bad' : ''], ['Closed', x.closed, 'good'], x.over ? ['Open past target', x.over, 'bad'] : null]) : `<div class="small muted" style="margin-top:4px">${t('No sheet in the log yet')}</div>`); };
    const lastRev = i => (i.revisions || []).slice(-1)[0] || {};
    const iRow = (i, wir) => { const s0 = SL[i.status] || [i.status, 'qs-ns'], e = i.extra || {}, r0 = (i.revisions || [])[0] || {}, rl = lastRev(i);
      const meta = wir ? [e.category, e.detail].filter(Boolean).join(' · ') : [e.detail, e.supplier].filter(Boolean).join(' · ');
      return `<div class="qa-row"><div class="top"><div class="d"><div class="ref">${esc(i.ref || '#' + i.sn)}</div><div>${esc(i.description)}</div></div><span class="qs ${s0[1]}">${t(s0[0])}</span></div>
        <div class="meta">${meta ? esc(meta) + ' · ' : ''}${r0.submitted ? t('Submitted {d}', { d: fmt(r0.submitted) }) : ''}${e.planned_approval ? ' · ' + t('Inspection {d}', { d: fmt(e.planned_approval) }) : ''}${rl.returned ? ' · ' + t('Returned {d}', { d: fmt(rl.returned) }) : ''}${(i.revisions || []).length > 1 ? ' · Rev.' + String((i.revisions || []).length - 1).padStart(2, '0') : ''}</div>
        ${e.remarks ? `<div class="meta">${esc(e.remarks)}</div>` : ''}</div>`; };
    const rRow = x => { const over = x.open && x.target && x.target < (asAt || today());
      return `<div class="qa-row"><div class="top"><div class="d"><div class="ref">${esc(x.ref || '#' + x.sn)}</div><div>${esc(x.description)}</div></div><span class="qs ${x.open ? (over ? 'qs-bad' : 'qs-warn') : 'qs-ok'}">${t(x.open ? (over ? 'Open – past target' : 'Open') : 'Closed')}</span></div>
        <div class="meta">${[x.discipline, x.location, x.by].filter(Boolean).map(esc).join(' · ')}${x.issued ? ' · ' + t('Issued {d}', { d: fmt(x.issued) }) : ''}${x.target ? ' · ' + t('Target {d}', { d: fmt(x.target) }) : ''}${x.closed_on ? ' · ' + t('Closed {d}', { d: fmt(x.closed_on) }) : ''}</div>
        ${x.remarks ? `<div class="meta">${esc(x.remarks)}</div>` : ''}${x.open && can('submittal_upload') && up.file_path ? `<button class="btn ghost sm" data-qcl="${x.sn}" style="margin-top:8px">${t('Close')}</button>` : ''}</div>`; };
    const FI = { wir: [['all', 'All'], ['ok', 'Approved'], ['ur', 'Under review'], ['cd', 'Revise / rejected']], ncr: [['all', 'All'], ['open', 'Open'], ['closed', 'Closed']] };
    FI.mir = FI.wir; FI.sor = FI.ncr;
    const fI = i => anyOf(Q.f, k => (k === 'ok' && ['A', 'B'].includes(i.status)) || (k === 'ur' && i.status === 'UR') || (k === 'cd' && ['C', 'D'].includes(i.status)));
    const fR = x => anyOf(Q.f, k => (k === 'open' && x.open) || (k === 'closed' && !x.open));
    const NAME = { wir: 'Work Inspection Requests (WIR)', mir: 'Material Inspection Requests (MIR)', ncr: 'Non-Conformance Reports (NCR)', sor: 'Site Observation Reports (SOR)' };
    const qEvI = (i, k, w) => k === 'sub' ? revIn(i, w, r => inWin(r.submitted, w)) : k === 'appr' ? revIn(i, w, r => inWin(r.returned, w) && ['A', 'B'].includes(r.code)) : false;
    const qEvR = (x, k, w) => k === 'iss' ? inWin(x.issued, w) : k === 'clo' ? inWin(x.closed_on, w) : false;
    let list;
    if (Q.v === 'wir' || Q.v === 'mir') { const L = (Q.v === 'wir' ? W : M).filter(i => fI(i) && evPass(Q, (k, w) => qEvI(i, k, w))); list = L.length ? L.map(i => iRow(i, Q.v === 'wir')).join('') : `<div class="small muted">${t('None in this view.')}</div>`; }
    else { const L = Q.v === 'ncr' ? N : R;
      const fR2 = x => fR(x) && evPass(Q, (k, w) => qEvR(x, k, w));
      list = L ? (L.filter(fR2).length ? L.filter(fR2).sort((a, b) => (b.open - a.open) || a.sn - b.sn).map(rRow).join('') : `<div class="small muted">${t('None in this view.')}</div>`)
        : `<div class="small">${t('Roma’s log has no {s} sheet yet. When she adds a sheet named “{n}” (columns: S/N, Ref. No., Description, Date Issued, Target Date, Status Open / Closed, Date Closed, Remarks), it shows here after her next log upload.', { s: Q.v.toUpperCase(), n: Q.v === 'ncr' ? 'NCR Log' : 'SOR Log' })}</div>`; }
    shell('QA/QC', `
      <div class="small muted" style="margin:-2px 2px 10px">${t('From the submittal log as at {d} (document control).', { d: fmt(asAt) })}</div>
      <div class="qa-grid">${iCard('wir', 'WIR', W)}${iCard('mir', 'MIR', M)}${rCard('ncr', 'NCR', N)}${rCard('sor', 'SOR', R)}</div>
      <div class="card"><div class="ov-h">${t(NAME[Q.v])}</div>
        <div class="chips" style="margin-bottom:6px">${FI[Q.v].map(([k, l]) => `<button class="chip ${isOn(Q.f, k) ? 'on' : ''}" data-qf="${k}">${t(l)}</button>`).join('')}</div>
        ${whenRow(Q, Q.v === 'wir' || Q.v === 'mir' ? [['sub', 'Submitted'], ['appr', 'Approved']] : [['iss', 'Issued'], ['clo', 'Closed']], 'q')}
        ${list}</div>`);
    $$('[data-qcl]').forEach(b => b.onclick = () => qaClose(Q.v === 'ncr' ? 'NCR Log' : 'SOR Log', (Q.v === 'ncr' ? N : R).find(x => String(x.sn) === b.dataset.qcl)));
    $$('[data-qv]').forEach(b => b.onclick = () => { if (Q.v !== b.dataset.qv) { Q.v = b.dataset.qv; Q.f = 'all'; Q.ev = []; } renderQAQC(); });
    $$('[data-qf]').forEach(b => b.onclick = () => { Q.f = msel(Q.f, b.dataset.qf); renderQAQC(); });
    bindWhen(Q, 'q', renderQAQC);
  }

  // ------------------------------------------------------------ PROJECT (general information, everyone)
  async function renderProject() {
    shell('Project', `<div class="empty">${t('Loading…')}</div>`);
    const p = S.project, inf = p.info || {};
    const seeAmt = can('view_commercial') || can('payments');
    const [terms, team, fin] = await Promise.all([seeAmt ? api.terms(p.id).catch(() => null) : null, api.team(p.id).catch(() => []), api.financeLatest(p.id).catch(() => null)]);
    const vo = fin?.summary || null, csum = terms?.contract_sum ?? null;
    const tel = n => 'tel:' + String(n || '').replace(/[^\d+]/g, '');
    let dayTxt = '', pc = 0;
    if (p.commencement && p.completion) {
      const tot = daysBetween(p.commencement, p.completion) + 1, el = Math.max(0, Math.min(tot, daysBetween(p.commencement, today()) + 1));
      pc = el / tot; dayTxt = t('Today: day {a} of {b}', { a: ltr(el), b: ltr(tot) });
    }
    const revised = p.completion && inf.eot_days ? addDays(p.completion, inf.eot_days) : p.completion;
    const person = (name, sub, phone, email) => `<div class="pp"><div><b>${esc(name)}</b><div class="small muted">${esc(sub)}</div></div><div class="acts">
      ${phone ? `<a class="ib" href="${tel(phone)}" aria-label="${t('Call')}">${I.phone}</a>` : ''}${email ? `<a class="ib" href="mailto:${esc(email)}" aria-label="${t('Email')}">${I.mail}</a>` : ''}</div></div>`;
    shell('Project', `
      <div class="pj-hero"><div class="code">${esc(p.code)}</div><div class="ttl">${esc(inf.title || p.name)}</div>
        ${inf.location ? `<div class="loc">${I.pin}<span>${esc(inf.location)}</span></div>` : ''}
        <div class="tags">${(inf.tags || []).map(x => `<span>${esc(x)}</span>`).join('')}</div></div>
      <div id="pjpic"></div>${isAdmin() ? `<div style="margin:-4px 0 12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" id="pjedit">${t('Edit project details')}</button><label class="btn ghost sm">${t('Replace project picture')}<input type="file" id="pjpicup" accept="image/*" hidden></label></div>` : ''}
      ${inf.description ? `<div class="card"><div class="ov-h">${t('About the project')}</div>${isAr() && inf.description_ar ? `<p class="pj-desc">${esc(inf.description_ar)}</p>` : `<p class="pj-desc" dir="ltr">${esc(inf.description)}</p>`}
        ${(inf.facts || []).length ? `<div class="facts">${inf.facts.map(f => `<div><b>${esc(isAr() && f.v_ar ? f.v_ar : f.v)}</b><span>${esc(t(f.l))}</span></div>`).join('')}</div>` : ''}</div>` : ''}
      <div class="card"><div class="ov-h">${t('Key dates')}</div>
        <div class="kd"><span>${t('Commencement')}</span><span>${t('Completion')}</span><b>${fmt(p.commencement)}</b><b>${fmt(p.completion)}</b></div>
        <div class="bar" style="margin:8px 0 4px"><i style="width:${Math.round(pc * 100)}%;background:var(--slate)"></i></div>
        <div class="kd small muted"><span>${dayTxt}</span><span>${inf.duration_months ? t('{n} months', { n: inf.duration_months }) : ''}</span></div>
        <div class="kv" style="margin-top:10px"><span>${t('Approved EOT')}</span><b>${t('{n} days', { n: inf.eot_days || 0 })}</b>
          <span>${t('Revised completion')}</span><b>${fmt(revised)}</b>${inf.baseline ? `<span>${t('Baseline')}</span><b>${esc(inf.baseline)}</b>` : S.hasProg === false ? `<span>${t('Baseline')}</span><b>${t('Not approved yet')}</b>` : ''}</div></div>
      <div class="card"><div class="ov-h">${t('Variations')}</div>
        ${vo ? `<div class="kv"><span>${t('Approved variations')}</span><b>${ltr(String(vo.vo_approved_no ?? 0))}${seeAmt ? ` · ${aed(vo.vo_approved_value ?? 0)}` : ''}</b>
          <span>${t('Pending variations')}</span><b>${ltr(String(vo.vo_pending_no ?? 0))}${seeAmt ? ` · ${aed(vo.vo_pending_value ?? 0)}` : ''}</b>
          ${seeAmt && csum !== null ? `<span>${t('Revised contract sum')}</span><b>${aed(csum + (vo.vo_approved_value || 0))} <span class="small muted">${t('excl. VAT')}</span></b>` : ''}</div>
          <div class="small muted" style="margin-top:6px">${t('From the finance update of {d}.', { d: fmt(fin.as_of || String(fin.uploaded_at || '').slice(0, 10)) })}${seeAmt ? ` <a href="#/payments">${t('Variation register')} ›</a>` : ''}</div>`
        : `<div class="small muted">${t('Shown here after the first finance update (Payments).')}</div>`}</div>
      <div class="card"><div class="ov-h">${t('Contract')}</div><div class="kv">
        ${inf.contract_no ? `<span>${t('Contract No.')}</span><b dir="ltr">${esc(inf.contract_no)}</b>` : ''}
        ${inf.form_of_contract ? `<span>${t('Form of contract')}</span><b>${esc(inf.form_of_contract)}</b>` : ''}
        ${terms ? `<span>${t('Contract sum')}</span><b>${aed(terms.contract_sum)} <span class="small muted">${t('excl. VAT')}</span></b>
          <span>${t('Advance payment')}</span><b>${pctTxt(terms.advance_pct, 0)} · ${aed((terms.contract_sum || 0) * (terms.advance_pct || 0))}</b>
          <span>${t('Retention')}</span><b>${pctTxt(terms.retention_pct, 0)}</b>` : ''}</div></div>
      <div class="card"><div class="ov-h">${t('Parties')}</div>
        ${inf.employer ? `<div class="party">${inf.employer_logo ? `<img src="${esc(inf.employer_logo)}" alt="">` : ''}<div><div class="small muted">${t('Employer')}</div><b>${esc(inf.employer)}</b></div></div>` : ''}
        ${inf.consultant ? `<div class="party">${inf.consultant_logo ? `<img src="${esc(inf.consultant_logo)}" alt="">` : ''}<div><div class="small muted">${t('Consultant (Engineer)')}</div><b>${esc(inf.consultant)}</b></div></div>` : ''}
        <div class="party"><img src="img/logo-dark.svg" alt="" style="padding:6px"><div><div class="small muted">${t('Contractor')}</div><b>${esc(inf.contractor || 'Rapid Building General Contracting (Mabani) L.L.C.')}</b></div></div></div>
      ${(inf.contacts || []).length ? `<div class="card"><div class="ov-h">${t('Consultant contact')}</div>${inf.contacts.map(c => person(c.name, [c.title, c.company].filter(Boolean).join(' · '), c.phone, c.email)).join('')}</div>` : ''}
      ${team.length ? `<div class="card"><div class="ov-h">${t('Project team')}</div>${team.map(m => person(m.name, t(m.role), m.mobile, m.email)).join('')}</div>` : ''}
      ${inf.map_url ? `<a class="card maplink" href="${esc(inf.map_url)}" target="_blank" rel="noopener">${I.pin}<span>${t('Site location')}</span><b>${t('Open in Maps')} ›</b></a>` : ''}`);
    api.projPic(p.id).then(u => { const el = $('#pjpic'); if (u && el) el.innerHTML = `<img src="${u}" alt="${esc(inf.title || p.name)}" style="width:100%;border-radius:14px;display:block;margin:0 0 12px">`; }).catch(() => {});
    if ($('#pjedit')) $('#pjedit').onclick = () => projectSheet(p, terms);
    const pu = $('#pjpicup'); if (pu) pu.onchange = async () => { const f = pu.files[0]; if (!f) return; try { await api.projPicPut(p.id, f); toast(t('Saved')); renderProject(); } catch (e) { toast(e.message, true); } };
  }

  // ------------------------------------------------------------ 2.44.0 (Amer 26-Dec): concrete casting register
  const POUR = [['start', 'Start time'], ['finish', 'Finish time'], ['trucks', 'Trucks'], ['dn', 'Delivery note nos.'], ['wir', 'Inspection ref. (WIR no.)'], ['slump', 'Slump (mm)'], ['temp', 'Concrete temperature (°C)'], ['cubes', 'Cubes taken'], ['lab_ref', 'Lab report ref.'], ['r7', '7-day result (N/mm²)'], ['r28', '28-day result (N/mm²)']];
  const m3 = v => v === null || v === undefined || v === '' ? '–' : ltr((+v).toLocaleString('en', { maximumFractionDigits: 2 }) + ' m³');
  // cube results still to come: only for pours with cubes taken
  const cubeDue = x => { const d = x.details || {}, out = []; if (!(+d.cubes > 0)) return out; for (const [k, n] of [['r7', 7], ['r28', 28]]) if (d[k] == null || d[k] === '') out.push({ n, on: addDays(x.cast_date, n), late: addDays(x.cast_date, n) <= today() }); return out; };
  async function renderPours() {
    if (!can('daily') && !can('view_progress') && !can('view_reports')) return renderHome();
    shell('Concrete casting register', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    let L; try { L = await api.pours(S.project.id); } catch (e) { if (!/concrete_pours/.test(e.message)) throw e; shell('Concrete casting register', `<div class="card">${t('The register is not ready yet. The administrator must run the database update.')}</div>`, { back: true }); return; }
    const ed = can('daily'), F = S.pourF = S.pourF && S.pourF.pid === S.project.id ? S.pourF : { pid: S.project.id, area: '' }, A = window.PC_AREAS;
    const V = L.filter(x => !F.area || x.area === F.area), sum = V.reduce((a, x) => a + (+x.qty || 0), 0), due = V.filter(x => cubeDue(x).some(c => c.late)).length;
    const areas = [...new Set(L.map(x => x.area).filter(Boolean))];
    shell('Concrete casting register', `
      ${ed ? `<button class="btn block mb" id="padd">+ ${t('Add pour')}</button>` : ''}
      <div class="card"><div class="kv"><span>${t('Pours')}</span><b>${ltr(V.length)}</b><span>${t('Concrete placed')}</span><b>${m3(sum)}</b><span>${t('Cube results due')}</span><b ${due ? 'style="color:var(--late)"' : ''}>${ltr(due)}</b></div></div>
      ${areas.length > 1 ? `<div class="chips" style="margin:0 0 10px"><button class="chip ${F.area ? '' : 'on'}" data-pa="">${t('All')}</button>${areas.map(a => `<button class="chip ${F.area === a ? 'on' : ''}" data-pa="${esc(a)}">${esc(t(A[a] || a))}</button>`).join('')}</div>` : ''}
      ${V.length ? `<div class="list">${V.map(x => { const c = cubeDue(x), lt = c.filter(k => k.late), d = x.details || {}; return `<div class="item" data-pour="${x.id}"><div class="main"><div class="nm">${esc(x.element)}${x.location ? ` · <span dir="ltr">${esc(x.location)}</span>` : ''}</div>
        <div class="meta">${fmt(x.cast_date)}${x.area ? ' · ' + esc(t(A[x.area] || x.area)) : ''} · <b>${m3(x.qty)}</b>${x.grade ? ` · <span dir="ltr">${esc(x.grade)}</span>` : ''}</div>
        <div class="meta">${lt.length ? lt.map(k => `<span class="badge late">${t('{n}-day result due', { n: k.n })}</span>`).join(' ') : c.length ? `<span class="small muted">${t('Next cube result: {d}', { d: fmt(c[0].on) })}</span>` : d.r28 ? `<span class="badge ok">${t('28-day: {v} N/mm²', { v: ltr(d.r28) })}</span>` : ''}</div></div>${I.chev}</div>`; }).join('')}</div>
        <button class="btn ghost block" id="pxl" style="margin-top:12px">${t('Download Excel')}</button>` : `<div class="empty">${t('No pours recorded yet.')}</div>`}`, { back: true });
    if ($('#padd')) $('#padd').onclick = () => pourSheet(null, L);
    $$('[data-pa]').forEach(b => b.onclick = () => { F.area = b.dataset.pa; soft(renderPours); });
    $$('[data-pour]').forEach(r => r.onclick = () => pourSheet(L.find(x => String(x.id) === r.dataset.pour), L));
    if ($('#pxl')) $('#pxl').onclick = async () => { try { const X = await loadXLSX(), num = v => v === '' || v == null ? null : +v;
      const H = ['S/N', 'Casting date', 'Area', 'Element', 'Location', 'P6 activity', 'Grade', 'Supplier', 'Planned (m³)', 'Actual (m³)', ...POUR.map(p => p[1]), 'Remarks'], rows = V.slice().reverse().map((x, i) => { const d = x.details || {}; return [i + 1, Date.parse(x.cast_date + 'T00:00:00Z') / 864e5 + 25569, A[x.area] || x.area || '', x.element, x.location || '', x.activity_id || '', x.grade || '', x.supplier || '', num(x.qty_plan), num(x.qty), ...POUR.map(([k]) => ['trucks', 'slump', 'temp', 'cubes', 'r7', 'r28'].includes(k) ? num(d[k]) : d[k] || ''), x.remarks || '']; });
      const n = rows.length, ws = X.utils.aoa_to_sheet([[`${S.project.code} – ${S.project.name}`], [`Concrete Casting Register – as at ${fmt(today()).replace(/[⁦⁩]/g, '')}`], [], H, ...rows, ['', '', '', '', '', '', '', 'Total', null, null]], {});
      for (let i = 0; i < n; i++) { const c = ws['B' + (5 + i)]; if (c) c.z = 'dd-mmm-yy'; } for (const c of ['I', 'J']) ws[c + (5 + n)] = { t: 'n', f: `SUM(${c}5:${c}${4 + n})`, v: V.reduce((a, x) => a + (+(c === 'I' ? x.qty_plan : x.qty) || 0), 0), z: '#,##0.00' };
      ws['!cols'] = [5, 12, 16, 34, 22, 20, 12, 22, 12, 12, 10, 10, 8, 22, 22, 11, 14, 11, 16, 14, 14, 36].map(w => ({ wch: w })); ws['!autofilter'] = { ref: `A4:V${4 + n}` };
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Casting register'); X.writeFile(wb, `${S.project.code} - Concrete Casting Register.xlsx`); } catch (e) { toast(e.message, true); } };
  }
  async function pourSheet(x, L) {
    const isNew = !x, d = x?.details || {}, ed = can('daily'), dis = ed ? '' : 'disabled', A = window.PC_AREAS, acts = (S.hasProg === false ? [] : await loadActs().catch(() => [])).filter(a => /concrete casting|blinding|pcc|pil(e|ing)/i.test(a.name) && !/formwork|reinforcement|test/i.test(a.name));
    const uniq = k => [...new Set(L.map(y => y[k]).filter(Boolean))], dl = (id, a) => `<datalist id="${id}">${a.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
    const f = (n, l, v, a = '') => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(v ?? '')}" ${a} ${dis}></div>`, num = 'inputmode="decimal" dir="ltr"';
    const due = x ? cubeDue(x) : [];
    sheet(`<h2>${t(isNew ? 'Add pour' : 'Concrete pour')}</h2><form id="pof" style="margin-top:12px">
      <div class="two">${f('cast_date', 'Casting date', x?.cast_date || workDay(), `type="date" required max="${today()}"`)}<div class="field"><label>${t('Area')}</label><select class="input" name="area" ${dis}><option value=""></option>${Object.entries(A).map(([k, n]) => `<option value="${esc(k)}" ${x?.area === k ? 'selected' : ''}>${esc(t(n))}</option>`).join('')}</select></div></div>
      ${f('element', 'Element', x?.element, `required maxlength="120" list="pel" placeholder="${t('e.g. Pile caps and tie beams')}"`)}${dl('pel', uniq('element'))}
      ${f('location', 'Location (grid, level, mark)', x?.location, 'maxlength="160" dir="ltr"')}
      ${acts.length ? `<div class="field"><label>${t('P6 activity')}</label><select class="input" name="activity_id" ${dis}><option value=""></option>${acts.map(a => `<option value="${esc(a.activity_id)}" ${x?.activity_id === a.activity_id ? 'selected' : ''}>${esc(a.activity_id)} – ${esc(a.name)}</option>`).join('')}</select></div>` : ''}
      <div class="two">${f('grade', 'Concrete grade', x?.grade, 'maxlength="60" list="pgr" dir="ltr"')}${f('supplier', 'Supplier', x?.supplier, 'maxlength="80" list="psu" dir="ltr"')}</div>${dl('pgr', uniq('grade'))}${dl('psu', uniq('supplier'))}
      <div class="two">${f('qty_plan', 'Planned quantity (m³)', x?.qty_plan, num)}${f('qty', 'Actual quantity (m³)', x?.qty, num)}</div>
      <div class="two">${f('start', 'Start time', d.start, 'type="time"')}${f('finish', 'Finish time', d.finish, 'type="time"')}</div>
      <div class="two">${f('trucks', 'Trucks', d.trucks, num)}${f('dn', 'Delivery note nos.', d.dn, 'dir="ltr"')}</div>
      ${f('wir', 'Inspection ref. (WIR no.)', d.wir, 'dir="ltr"')}
      <div class="section-h"><h2>${t('Tests')}</h2></div>
      <div class="two">${f('slump', 'Slump (mm)', d.slump, num)}${f('temp', 'Concrete temperature (°C)', d.temp, num)}</div>
      <div class="two">${f('cubes', 'Cubes taken', d.cubes, num)}${f('lab_ref', 'Lab report ref.', d.lab_ref, 'dir="ltr"')}</div>
      <div class="two">${f('r7', '7-day result (N/mm²)', d.r7, num)}${f('r28', '28-day result (N/mm²)', d.r28, num)}</div>
      ${due.length ? `<p class="small muted">${due.map(k => t('{n}-day result due {d}', { n: k.n, d: fmt(k.on) })).join(' · ')}</p>` : ''}
      <div class="field"><label>${t('Remarks')}</label><textarea class="input" name="remarks" rows="2" maxlength="400" ${dis}>${esc(x?.remarks || '')}</textarea></div>
      <div class="err" id="poe"></div>${ed ? `<button class="btn block">${t('Save')}</button>` : ''}
      ${x && (isAdmin() || (x.entered_by === S.me.id && Date.now() - new Date(x.entered_at) < 864e5)) ? `<button type="button" class="btn ghost block" id="pod" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}</form>`, (el, close) => { el.guard = ed;
      if ($('#pod', el)) $('#pod', el).onclick = async () => { if (!confirm(t('Delete this pour?'))) return; try { await api.delPour(x.id); close(); toast(t('Deleted')); quiet(renderPours); } catch (e) { toast(e.message, true); } };
      $('#pof', el).onsubmit = async ev => { ev.preventDefault(); if (!ed) return; const fd = new FormData(ev.target), v = k => String(fd.get(k) || '').trim(), err = m => { $('#poe', el).textContent = m; };
        const N = {}; for (const k of ['qty_plan', 'qty', 'trucks', 'slump', 'temp', 'cubes', 'r7', 'r28']) { const y = v(k).replace(',', '.'); if (y && !(Number.isFinite(+y) && +y >= 0)) return err(t('Check the numbers entered.')); N[k] = y ? +y : null; }
        if (v('cast_date') > today()) return err(t('The casting date cannot be in the future.'));
        const det = { ...d }; for (const [k] of POUR) det[k] = k in N ? N[k] : v(k) || null;
        if (!await askCheck(pourCheck({ cast_date: v('cast_date'), area: v('area') || null, element: v('element'), location: v('location') || null, qty: N.qty, qty_plan: N.qty_plan, details: det }, L, x?.id))) return;
        const b = $('button.btn.block', ev.target); b.disabled = true;
        try { await api.savePour(S.project.id, x?.id || null, { cast_date: v('cast_date'), area: v('area') || null, element: v('element'), location: v('location') || null, activity_id: acts.length ? v('activity_id') || null : x?.activity_id || null, grade: v('grade') || null, supplier: v('supplier') || null, qty_plan: N.qty_plan, qty: N.qty, remarks: v('remarks') || null, details: det }); close(); toast(t('Saved')); quiet(renderPours); }
        catch (e) { b.disabled = false; err(e.message); } };
    });
  }

  // ------------------------------------------------------------ 2.51.0 (Amer 27-Dec): correspondence register – who has not replied, and for how many days
  const dGap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), daysT = n => t(n === 1 ? '1 day' : '{n} days', { n: ltr(n) });
  // state of one letter: nr (no reply needed), done (replied in n days), wait (n days without reply; late = past the reply date)
  function letterState(x, L) {
    if (!x.reply_needed) return { s: 'nr' };
    const from = (x.dir === 'in' && x.received_date) || x.letter_date, r = L.filter(y => y.answers_id === x.id).sort((a, b) => a.letter_date < b.letter_date ? -1 : 1)[0], on = r ? (r.dir === 'in' && r.received_date) || r.letter_date : x.replied_on;
    if (on) return { s: 'done', n: Math.max(0, dGap(from, on)), on, by: r || null, late: !!x.reply_due && on > x.reply_due };
    return { s: 'wait', n: Math.max(0, dGap(from, today())), us: x.dir === 'in', late: !!x.reply_due && x.reply_due < today(), over: x.reply_due && x.reply_due < today() ? dGap(x.reply_due, today()) : 0 };
  }
  const nextLetterRef = L => { const o = L.filter(x => x.dir === 'out' && /\d+\D*$/.test(x.ref || '')).sort((a, b) => a.letter_date === b.letter_date ? b.id - a.id : a.letter_date < b.letter_date ? 1 : -1)[0]; return o ? o.ref.replace(/(\d+)(\D*)$/, (m, n, z) => String(+n + 1).padStart(n.length, '0') + z) : ''; };
  const canLetters = () => can('submittal_upload') || isAdmin();
  async function renderLetters() {
    shell('Correspondence', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    let L; try { L = await api.letters(S.project.id); } catch (e) { if (!/letters/.test(e.message)) throw e; shell('Correspondence', `<div class="card">${t('The register is not ready yet. The administrator must run the database update.')}</div>`, { back: true }); return; }
    const F = S.letF = S.letF && S.letF.pid === S.project.id ? S.letF : { pid: S.project.id, k: 'all', q: '', ev: '' }, X = L.map(x => ({ x, z: letterState(x, L) })), avg = d => { const a = X.filter(q => q.z.s === 'done' && q.x.dir === d).map(q => q.z.n); return a.length ? ltr((a.reduce((s, n) => s + n, 0) / a.length).toFixed(1)) : '–'; };
    const K = { all: () => true, us: q => q.z.s === 'wait' && q.z.us, them: q => q.z.s === 'wait' && !q.z.us, late: q => q.z.s === 'wait' && q.z.late, done: q => q.z.s === 'done', nr: q => q.z.s === 'nr' }, n = k => X.filter(K[k]).length, evs = [...new Set(L.map(x => x.event).filter(Boolean))].sort();
    const q = F.q.toLowerCase(), V = X.filter(K[F.k] || K.all).filter(({ x }) => (!F.ev || x.event === F.ev) && (!q || [x.ref, x.their_ref, x.subject, x.party, x.event, x.remarks].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => (b.z.s === 'wait') - (a.z.s === 'wait') || (a.z.s === 'wait' ? (!!b.z.late - !!a.z.late) || b.z.n - a.z.n : a.x.letter_date < b.x.letter_date ? 1 : -1));
    const tile = (k, l, bad) => `<button class="lk ${F.k === k ? 'on' : ''} ${bad && n(k) ? 'bad' : ''}" data-lk="${k}"><b>${ltr(n(k))}</b><span>${t(l)}</span></button>`, longest = Math.max(0, ...X.filter(a => a.z.s === 'wait').map(a => a.z.n));
    const right = z => z.s === 'wait' ? `<div class="ld ${z.late ? 'bad' : ''}"><b>${ltr(z.n)}</b><span>${t(z.n === 1 ? 'day without reply' : 'days without reply')}</span></div>` : z.s === 'done' ? `<div class="ld ok"><b>${ltr(z.n)}</b><span>${t(z.n === 1 ? 'day to reply' : 'days to reply')}</span></div>` : '';
    shell('Correspondence', `${letTabs('l')}${canLetters() ? `<button class="btn block mb" id="ladd">+ ${t('Add letter')}</button>` : ''}
      <div class="lks">${tile('us', 'We must reply', true)}${tile('them', 'They must reply')}${tile('late', 'Reply overdue', true)}${tile('done', 'Replied')}</div>
      ${L.length ? `<div class="card"><div class="kv"><span>${t('Letters in / out')}</span><b>${ltr(L.filter(x => x.dir === 'in').length + ' / ' + L.filter(x => x.dir === 'out').length)}</b><span>${t('Longest without reply')}</span><b>${longest ? daysT(longest) : '–'}</b><span>${t('Our average reply (days)')}</span><b>${avg('in')}</b><span>${t('Their average reply (days)')}</span><b>${avg('out')}</b></div></div>
      <input class="input" id="lq" type="search" data-nodraft placeholder="${t('Search reference, subject, party')}" value="${esc(F.q)}" style="margin-bottom:8px">
      ${evs.length ? `<label class="dd" style="display:block;margin-bottom:12px"><span>${t('Topic / delay event')}</span><select id="lev"><option value="">${t('All')}</option>${evs.map(e => `<option ${F.ev === e ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select></label>` : ''}
      <div class="chips" style="margin:0 0 10px"><button class="chip ${F.k === 'all' ? 'on' : ''}" data-lk="all">${t('All')} ${ltr(L.length)}</button><button class="chip ${F.k === 'nr' ? 'on' : ''}" data-lk="nr">${t('No reply needed')} ${ltr(n('nr'))}</button></div>` : ''}
      ${V.length ? `<div class="list">${V.map(({ x, z }) => `<div class="item" data-let="${x.id}"><div class="main"><div class="nm">${esc(x.subject)}</div>
        <div class="meta"><span class="badge">${t(x.dir === 'in' ? 'Received' : 'Sent')}</span> <span dir="ltr">${esc(x.ref || '–')}</span> · ${esc(x.party)} · ${fmt((x.dir === 'in' && x.received_date) || x.letter_date)}</div>
        <div class="meta">${z.s === 'wait' ? `<span class="badge ${z.late ? 'late' : 'warn'}">${t(z.us ? 'We must reply' : 'Waiting for their reply')}</span> ${z.late ? `<span style="color:var(--late)">${t('{n} overdue', { n: daysT(z.over) })}</span>` : x.reply_due ? t('reply by {d}', { d: fmt(x.reply_due) }) : ''}` : z.s === 'done' ? `<span class="badge ok">${t('Replied')}</span> ${fmt(z.on)}${z.by?.ref ? ` · <span dir="ltr">${esc(z.by.ref)}</span>` : ''}${z.late ? ` · ${t('after the due date')}` : ''}` : `<span class="small muted">${t('No reply needed')}</span>`}${x.event ? ` · ${esc(x.event)}` : ''}</div></div>${right(z)}</div>`).join('')}</div>
        <button class="btn ghost block" id="lxl" style="margin-top:12px">${t('Download Excel')}</button>` : `<div class="empty">${t(L.length ? 'Nothing in this filter' : 'No letters recorded yet.')}</div>`}`, { back: true });
    if ($('#ladd')) $('#ladd').onclick = () => letterSheet(null, L);
    $$('[data-lk]').forEach(b => b.onclick = () => { F.k = F.k === b.dataset.lk && b.dataset.lk !== 'all' ? 'all' : b.dataset.lk; soft(renderLetters); });
    if ($('#lev')) $('#lev').onchange = e => { F.ev = e.target.value; soft(renderLetters); };
    if ($('#lq')) $('#lq').onchange = e => { F.q = e.target.value.trim(); soft(renderLetters); };
    $$('[data-let]').forEach(r => r.onclick = () => letterCard(L.find(x => String(x.id) === r.dataset.let), L));
    if ($('#lxl')) $('#lxl').onclick = async () => { try { const X2 = await loadXLSX(), dn = d => d ? Date.parse(d + 'T00:00:00Z') / 864e5 + 25569 : null;
      const H = ['S/N', 'In / Out', 'Our / letter ref.', 'Their ref.', 'Date', 'Received', 'Party', 'Subject', 'Topic / delay event', 'Reply needed', 'Reply by', 'Status', 'Replied on', 'Reply ref.', 'Days without reply', 'Days to reply', 'Days overdue', 'Remarks'];
      const rows = V.map(({ x, z }, i) => [i + 1, x.dir === 'in' ? 'In' : 'Out', x.ref || '', x.their_ref || '', dn(x.letter_date), dn(x.received_date), x.party, x.subject, x.event || '', x.reply_needed ? 'Yes' : 'No', dn(x.reply_due), z.s === 'wait' ? (z.us ? 'We must reply' : 'Waiting for their reply') : z.s === 'done' ? 'Replied' : 'No reply needed', dn(z.on), z.by?.ref || '', z.s === 'wait' ? z.n : null, z.s === 'done' ? z.n : null, z.s === 'wait' && z.over ? z.over : null, x.remarks || '']);
      const ws = X2.utils.aoa_to_sheet([[`${S.project.code} – ${S.project.name}`], [`Correspondence Register – as at ${fmt(today()).replace(/[⁦⁩]/g, '')}`], [], H, ...rows]);
      for (let i = 0; i < rows.length; i++) for (const c of ['E', 'F', 'K', 'M']) { const y = ws[c + (5 + i)]; if (y && y.v != null) y.z = 'dd-mmm-yy'; }
      ws['!cols'] = [5, 8, 24, 20, 11, 11, 26, 46, 28, 9, 11, 22, 11, 22, 11, 10, 10, 36].map(w => ({ wch: w })); ws['!autofilter'] = { ref: `A4:R${4 + rows.length}` };
      const wb = X2.utils.book_new(); X2.utils.book_append_sheet(wb, ws, 'Correspondence'); X2.writeFile(wb, `${S.project.code} - Correspondence Register.xlsx`); } catch (e) { toast(e.message, true); } };
  }
  function letterCard(x, L) {
    const z = letterState(x, L), ed = canLetters(), prev = x.answers_id && L.find(y => y.id === x.answers_id), kv = (a, b) => b ? `<span>${t(a)}</span><b>${b}</b>` : '';
    sheet(`<h2 style="margin:0 0 4px" dir="auto">${esc(x.subject)}</h2><div class="small muted">${t(x.dir === 'in' ? 'Received' : 'Sent')} · <span dir="ltr">${esc(x.ref || '–')}</span></div>
      ${z.s === 'wait' ? `<div class="lbig ${z.late ? 'bad' : ''}"><b>${ltr(z.n)}</b> ${t(z.n === 1 ? 'day without reply' : 'days without reply')}<div class="small">${t(z.us ? 'We must reply' : 'Waiting for their reply')}${x.reply_due ? ` · ${t('reply by {d}', { d: fmt(x.reply_due) })}` : ''}${z.over ? ` · ${t('{n} overdue', { n: daysT(z.over) })}` : ''}</div></div>` : z.s === 'done' ? `<div class="lbig ok"><b>${ltr(z.n)}</b> ${t(z.n === 1 ? 'day to reply' : 'days to reply')}<div class="small">${t('Replied')} ${fmt(z.on)}${z.by ? ` · <span dir="ltr">${esc(z.by.ref || '')}</span>` : ''}</div></div>` : ''}
      <div class="kv" style="margin-top:10px">${kv('Party', esc(x.party))}${kv('Their reference', esc(x.their_ref || ''))}${kv('Letter date', fmt(x.letter_date))}${kv('Received on', x.received_date ? fmt(x.received_date) : '')}${kv('Topic / delay event', esc(x.event || ''))}${kv('Reply to', prev ? `<span dir="ltr">${esc(prev.ref || prev.subject)}</span>` : '')}${kv('Remarks', esc(x.remarks || ''))}</div>
      ${x.file_path ? `<button class="btn block" id="lfo" style="margin-top:12px">${I.doc} ${t('Open the file')}</button>` : ''}
      ${ed && z.s === 'wait' ? `<button class="btn ${x.file_path ? 'ghost ' : ''}block" id="lrp" style="margin-top:8px">${t(z.us ? 'Record our reply' : 'Record their reply')}</button><button class="btn ghost block" id="lrd" style="margin-top:8px">${t('Answered without a letter')}</button>` : ''}
      ${ed ? `<button class="btn ghost block" id="led" style="margin-top:8px">${t('Edit')}</button>` : ''}`, (el, close) => {
      if ($('#lfo', el)) $('#lfo', el).onclick = () => openFile('reports', x.file_path, x.ref || x.subject);
      if ($('#lrp', el)) $('#lrp', el).onclick = () => { close(); letterSheet(null, L, x); };
      if ($('#led', el)) $('#led', el).onclick = () => { close(); letterSheet(x, L); };
      if ($('#lrd', el)) $('#lrd', el).onclick = () => { close(); sheet(`<h2 style="margin:0 0 10px">${t('Answered without a letter')}</h2><div class="field"><label>${t('Answered on')}</label><input class="input" type="date" id="lro" max="${today()}" min="${esc(x.letter_date)}" value="${today()}"></div><div class="field"><label>${t('How (call, meeting, email)')}</label><input class="input" id="lrh" maxlength="200"></div><button class="btn block" id="lrs">${t('Save')}</button>`, (e2, c2) => { $('#lrs', e2).onclick = async () => { const d = $('#lro', e2).value, h = $('#lrh', e2).value.trim(); if (!d || d > today() || d < x.letter_date) return toast(t('Check the date.'), true); if (!h) return toast(t('Write how it was answered.'), true);
        try { await api.saveLetter(S.project.id, x.id, { replied_on: d, remarks: [x.remarks, h].filter(Boolean).join(' · ').slice(0, 400) }); c2(); toast(t('Saved')); quiet(renderLetters); } catch (e) { toast(e.message, true); } }; }); };
    });
  }
  function letterSheet(x, L, ans) {
    const isNew = !x, dir0 = x?.dir || (ans ? (ans.dir === 'in' ? 'out' : 'in') : 'in'), info = S.project.info || {}, parties = [...new Set([info.consultant, info.employer, ...L.map(y => y.party)].filter(Boolean))], evs = [...new Set(L.map(y => y.event).filter(Boolean))], sug = nextLetterRef(L), prev = ans || (x?.answers_id && L.find(y => y.id === x.answers_id));
    const f = (n, l, v, a = '') => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(v ?? '')}" ${a}></div>`;
    sheet(`<h2>${t(isNew ? (ans ? (dir0 === 'out' ? 'Our reply' : 'Their reply') : 'Add letter') : 'Edit letter')}</h2>${prev ? `<p class="small muted" style="margin:4px 0 0">${t('Reply to')} <span dir="ltr">${esc(prev.ref || '')}</span> – ${esc(prev.subject)}</p>` : ''}<form id="lef" style="margin-top:12px">
      <div class="field"><label>${t('Received or sent')}</label><select class="input" name="dir" ${ans ? 'disabled' : ''}><option value="in" ${dir0 === 'in' ? 'selected' : ''}>${t('Received')}</option><option value="out" ${dir0 === 'out' ? 'selected' : ''}>${t('Sent')}</option></select></div>
      ${f('ref', 'Letter reference', x?.ref || (isNew && dir0 === 'out' ? sug : ''), 'required maxlength="80" dir="ltr"')}${f('party', 'Party', x?.party || ans?.party, 'required maxlength="120" list="lpa"')}<datalist id="lpa">${parties.map(p => `<option value="${esc(p)}">`).join('')}</datalist>
      ${f('subject', 'Subject', x?.subject || (ans ? ans.subject : ''), 'required maxlength="240"')}
      <div class="two">${f('letter_date', 'Letter date', x?.letter_date || today(), `type="date" required max="${today()}"`)}<div id="lrw">${f('received_date', 'Received on', x?.received_date || (dir0 === 'in' && isNew ? today() : ''), `type="date" max="${today()}"`)}</div></div>
      <label class="lpi" style="margin:4px 0 10px"><input type="checkbox" name="reply_needed" ${x ? (x.reply_needed ? 'checked' : '') : ans ? '' : 'checked'}><span>${t('A reply is needed')}</span></label>
      <div id="ldw">${f('reply_due', 'Reply by (if the letter gives a date)', x?.reply_due, 'type="date"')}</div>
      ${f('event', 'Topic / delay event', x?.event || ans?.event, `maxlength="120" list="lev2" placeholder="${t('optional')}"`)}<datalist id="lev2">${evs.map(e => `<option value="${esc(e)}">`).join('')}</datalist>
      <div class="field"><label>${t('Remarks')}</label><textarea class="input" name="remarks" rows="2" maxlength="400">${esc(x?.remarks || '')}</textarea></div>
      <label class="drop" for="lfi">${I.upload}<div><b id="lfn">${t(x?.file_path ? 'Replace the file' : 'Attach the letter (PDF or photos)')}</b></div></label><input type="file" id="lfi" accept="application/pdf,image/*" multiple class="hidden">
      <div class="err" id="lee"></div><button class="btn block">${t('Save')}</button>${x && mine(x.entered_by) ? `<button type="button" class="btn ghost block" id="led2" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}</form>`, (el, close) => { el.guard = true; const F = $('#lef', el); let files = [];
      const sync = () => { $('#lrw', el).style.display = F.dir.value === 'in' ? '' : 'none'; $('#ldw', el).style.display = F.reply_needed.checked ? '' : 'none'; }; sync(); F.reply_needed.onchange = sync;
      F.dir.onchange = () => { sync(); if (isNew && F.dir.value === 'out' && !F.ref.value) F.ref.value = sug; if (F.dir.value === 'in' && F.ref.value === sug) F.ref.value = ''; if (F.dir.value === 'in' && !F.received_date.value) F.received_date.value = today(); };
      $('#lfi', el).onchange = e => { files = [...e.target.files]; if (files.length) $('#lfn', el).textContent = files.length === 1 ? files[0].name : t('{n} pages / photos', { n: files.length }); };
      if ($('#led2', el)) $('#led2', el).onclick = async () => { if (!confirm(t('Delete this letter from the register?'))) return; try { await api.delLetter(x); close(); toast(t('Deleted')); quiet(renderLetters); } catch (e) { toast(e.message, true); } };
      F.onsubmit = async ev => { ev.preventDefault(); const v = k => F[k].value.trim(), dir = F.dir.value, err = m => { $('#lee', el).textContent = m; }, need = F.reply_needed.checked, rd = dir === 'in' ? v('received_date') || null : null;
        if (v('letter_date') > today() || (rd && rd > today())) return err(t('The date cannot be in the future.')); if (rd && rd < v('letter_date')) return err(t('The received date is before the letter date.')); if (need && v('reply_due') && v('reply_due') < v('letter_date')) return err(t('The reply date is before the letter date.'));
        if (ans && v('letter_date') < ans.letter_date) return err(t('The reply is dated before the letter it answers.'));
        const w = []; if (L.some(y => y.id !== x?.id && y.dir === dir && squashRef(y.ref) === squashRef(v('ref')))) w.push(t('This reference is already in the register.')); if (!files.length && !x?.file_path) w.push(t('No file is attached.')); if (!await askCheck(w, ['Go back and correct', 'Save anyway'])) return;
        const b = $('button.btn.block', F); b.disabled = true; b.textContent = t('Saving…');
        try { const blob = files.length ? await docFromFiles(files) : null; await api.saveLetter(S.project.id, x?.id || null, { dir, ref: v('ref'), party: v('party'), subject: v('subject'), letter_date: v('letter_date'), received_date: rd, reply_needed: need, reply_due: need ? v('reply_due') || null : null, event: v('event') || null, remarks: v('remarks') || null, ...(ans ? { answers_id: ans.id } : {}) }, blob, x); close(); toast(t('Saved')); quiet(renderLetters); }
        catch (e) { b.disabled = false; b.textContent = t('Save'); err(e.message); } }; });
  }

  // ------------------------------------------------------------ 2.51.0 (Amer 27-Dec): entries checked against each other
  // returns { key, bad, by, day, what, msg, h, sel }: key is stable, so a line accepted once stays away until the entry changes
  function crossCheck(D) {
    const O = [], sk = supKey, first = s => sk(String(s || '').split(/\s+/)[0]), refs = Object.fromEntries(D.lpos.map(l => [squashRef(l.po_number).replace(/^PO/, ''), l])), lpoOf = r => refs[squashRef(r).replace(/^PO/, '')], it = Object.fromEntries(D.items.map(i => [i.id, i])), mix = d => /ready.?mix|concrete/i.test(it[d.procurement_item_id]?.material || '') && /m/i.test(d.unit || '');
    const add = (k, e, bad, what, msg, h, sel) => O.push({ key: k, by: e.entered_by, day: e.received_date || e.cast_date, bad, what, msg, h, sel });
    D.dns.forEach(d => { const w = `${t('Delivery note')} ${d.dn_number ? ltr(d.dn_number) : ''} · ${d.supplier || '–'}`, l = lpoOf(d.order_ref), A = (c, bad, m) => add(`dn|${d.id}|${c}`, d, bad, w, m, '#/procurement'), own = D.lpos.filter(x => sk(x.supplier) === sk(d.supplier) || (first(d.supplier).length > 3 && first(x.supplier) === first(d.supplier)));
      if (l && d.supplier && first(l.supplier) !== first(d.supplier)) A('lpo|' + squashRef(d.order_ref), true, t('LPO {n} belongs to {s}.', { n: ltr(esc(l.po_number)), s: esc(l.supplier) }));
      else if (!d.order_ref && own.length) A('noref', false, t('No LPO reference. This supplier has LPO {n}.', { n: ltr(esc(own[0].po_number)) }));
      else if (d.order_ref && !l) A('unk|' + squashRef(d.order_ref), false, t('LPO {n} is not in the app.', { n: ltr(esc(d.order_ref)) }));
      if (l && first(l.supplier) === first(d.supplier) && (l.item_ids || []).length && d.procurement_item_id && !l.item_ids.includes(d.procurement_item_id)) A('item|' + d.procurement_item_id, false, t('“{m}” is not on this LPO.', { m: esc(it[d.procurement_item_id]?.material || '–') }));
      if (!l && !d.order_ref && own.length && d.procurement_item_id && !own.some(x => (x.item_ids || []).includes(d.procurement_item_id))) A('item|' + d.procurement_item_id, false, t('“{m}” is not on any LPO of this supplier.', { m: esc(it[d.procurement_item_id]?.material || '–') }));
      if (d.printed_date && d.printed_date > d.received_date) A('date|' + d.printed_date, true, t('Printed {a}, received {b}.', { a: fmt(d.printed_date), b: fmt(d.received_date) })); else if (d.printed_date && dGap(d.printed_date, d.received_date) > 7) A('date|' + d.printed_date, true, t('Printed {a}, received {b}.', { a: fmt(d.printed_date), b: fmt(d.received_date) }));
      if (!d.dn_number) A('nodn', false, t('The delivery note number is empty.')); if (d.qty == null) A('noqty', false, t('The quantity is empty.'));
      const nm = own.find(x => sk(x.supplier) !== sk(d.supplier)); if (nm && !own.some(x => sk(x.supplier) === sk(d.supplier))) A('name|' + sk(d.supplier), false, t('The supplier is “{s}” on the LPO.', { s: esc(nm.supplier) }));
      const tw = d.dn_number && D.dns.find(y => y.id < d.id && squashRef(y.dn_number) === squashRef(d.dn_number) && first(y.supplier) === first(d.supplier)); if (tw) A('dup|' + tw.id, true, t('The same number is already entered on {d}.', { d: fmt(tw.received_date) })); });
    const days = {}; D.pours.forEach(p => (days[p.cast_date] = days[p.cast_date] || []).push(p));
    Object.entries(days).forEach(([day, P]) => { const N = D.dns.filter(d => mix(d) && d.received_date === day), q = P.reduce((s, p) => s + (+p.qty || 0), 0), n = N.reduce((s, d) => s + (+d.qty || 0), 0), w = `${t('Concrete')}`;
      if (!N.length) { if (dGap(day, today()) >= 1) add(`day|${day}|nodn`, P[0], true, w, t('{q} m³ cast, no ready-mix delivery note.', { q: ltr(q) }), '#/procurement'); } else if (q && Math.abs(q - n) >= 0.5) add(`day|${day}|${q}|${n}`, N[0], true, w, t('Casting register {a} m³, delivery notes {b} m³.', { a: ltr(q), b: ltr(n) }), '#/pours');
      const k = (D.work || []).filter(x => x.day === day && /concret|cast|pour/i.test(x.description || '') && /m3|m³/i.test(x.unit || '')), s = k.reduce((a, x) => a + (+x.qty || 0), 0); if (k.length && q && Math.abs(s - q) >= 0.5) add(`dsr|${day}|${s}|${q}`, P[0], true, w, t('Casting register {a} m³, daily report {b} m³.', { a: ltr(q), b: ltr(s) }), '#/dsr');
      const cu = P.some(p => +p.details?.cubes > 0); if (!cu) add(`day|${day}|cubes`, P[0], true, w, t('No cubes are recorded for this day.'), '#/pours');
      if (!P.some(p => p.details?.wir) && !D.wir.some(x => x.d && dGap(x.d, day) >= 0 && dGap(x.d, day) <= 10 && /reinforc|formwork|cast|concret|pour|steel/i.test(x.t))) add(`day|${day}|wir`, P[0], true, w, t('No inspection request (WIR) before casting in the log.'), '#/qaqc'); });
    D.pours.forEach(p => { const w = `${t('Concrete pour')} · ${p.element}${p.area ? ' · ' + t(window.PC_AREAS[p.area] || p.area) : ''}`, sl = p.details?.slump; if (sl != null && (+sl < 40 || +sl > 280)) add(`pour|${p.id}|slump|${sl}`, p, false, w, t('Slump {n} mm. Was it entered in cm?', { n: ltr(sl) }), '#/pours'); if (!p.activity_id) add(`pour|${p.id}|act`, p, false, w, t('No P6 activity is chosen.'), '#/pours'); });
    return O.sort((a, b) => a.day === b.day ? (b.bad - a.bad) : a.day < b.day ? 1 : -1);
  }
  async function loadChecks() {
    const pid = S.project.id, from = addDays(today(), -30), [dns, lpos, items, pours, subs, ok] = await Promise.all([api.dns(pid), api.lpos(pid), api.procItems(pid), api.pours(pid), api.subItems(pid).catch(() => []), api.accepted(pid).catch(() => [])]);
    const P = pours.filter(p => p.cast_date >= from), work = (await Promise.all([...new Set(P.map(p => p.cast_date))].slice(0, 12).map(d => api.dailyWork(pid, d).then(l => l.map(x => ({ ...x, day: d }))).catch(() => [])))).flat(), done = new Set(ok.map(x => x.key));
    // earlier delivery notes are kept for the duplicate check, only the last 30 days are listed
    const all = crossCheck({ dns, lpos: lpos.filter(l => !isSC(l)), items, pours: P, work, wir: subs.filter(s => /^WIR/i.test(s.log_name || '')).map(s => ({ t: s.description || '', d: (s.revisions || []).map(r => r.submitted).filter(Boolean).sort()[0] || null })) }).filter(x => x.day >= from);
    return { open: all.filter(x => !done.has(x.key)).filter(x => isAdmin() || x.by === S.me.id), ok };
  }
  async function renderChecks() {
    shell('Entries to check', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const [{ open, ok }, who] = await Promise.all([loadChecks(), api.names ? api.names(S.project.id).catch(() => ({})) : {}]), G = {}; open.forEach(x => (G[x.what] = G[x.what] || []).push(x));
    shell('Entries to check', `<p class="small muted" style="margin:0 2px 10px">${t('The app compares delivery notes, LPOs, the casting register, the daily report and the inspection log of the last 30 days.')}</p>
      ${open.length ? Object.entries(G).map(([w, A]) => `<div class="card"><div class="nm" style="font-weight:700" dir="auto">${esc(w)}</div><div class="small muted">${fmt(A[0].day)}${isAdmin() && who[A[0].by] ? ' · ' + t('entered by {n}', { n: esc(who[A[0].by]) }) : ''}</div>${A.map(x => `<div class="xck"><span class="xcd ${x.bad ? 'bad' : ''}"></span><div>${x.msg}<div class="xca"><button class="linkbtn" data-cg="${esc(x.h)}">${t('Open and correct')}</button><button class="linkbtn" data-cok="${esc(x.key)}">${t('It is correct')}</button></div></div></div>`).join('')}</div>`).join('') : `<div class="empty">${t('All entries agree. Nothing to check.')}</div>`}
      ${isAdmin() && ok.length ? `<details class="card"><summary>${t('Accepted as correct ({n})', { n: ltr(ok.length) })}</summary>${ok.slice(0, 40).map(x => `<div class="small" style="margin-top:8px">${esc(x.msg || x.key)}<br><span class="muted">${esc(x.note || '')} · ${esc(who[x.by_user] || '')} · ${fmt(String(x.at).slice(0, 10))}</span></div>`).join('')}</details>` : ''}`, { back: true });
    $$('[data-cg]').forEach(b => b.onclick = () => { location.hash = b.dataset.cg; });
    $$('[data-cok]').forEach(b => b.onclick = () => { const x = open.find(y => y.key === b.dataset.cok); sheet(`<h2 style="margin:0 0 6px">${t('It is correct')}</h2><p style="margin:0 0 10px">${x.msg}</p><div class="field"><label>${t('Reason')}</label><input class="input" id="ckn" maxlength="200"></div><button class="btn block" id="cks">${t('Save')}</button>`, (el, close) => { $('#cks', el).onclick = async () => { const n = $('#ckn', el).value.trim(); if (!n) return toast(t('Write the reason.'), true); try { const d = document.createElement('div'); d.innerHTML = x.msg; await api.acceptCheck(S.project.id, x.key, `${x.what}: ${d.textContent}`.slice(0, 300), n); close(); toast(t('Saved')); quiet(renderChecks); } catch (e) { toast(e.message, true); } }; }); });
  }

  // ------------------------------------------------------------ 2.52.0 (Amer 27 / 28-Dec): early warning, what-if, rates and lead time, delay events
  // engine js/cpm.js: forward / backward pass in whole working days, P6 retained logic; checked against P6 on three updates (2,779 open activities)
  const cpmLib = () => loadScriptOnce('js/cpm.js', () => window.CPM), med = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : null; }, isoD = n => window.CPM.ds(n), IDLE = /curing|strength|retention period|\bage\b|\btest/i;
  const AREAW = / - (Mosque|Residence|Imam[^-]*|External Works)$/i, areaN = id => { const c = /^CON-([A-Z]+)/.exec(id || '')?.[1]; return c ? areasOf(S.project).find(a => a.c === c)?.n || c : ''; };
  function netOf(text) {      // P6 export -> network
    const T = window.XER.parseXER(text), c = {}, cals = {}, d = s => s ? s.slice(0, 10) : null, pr = T.PROJECT.rows[0]; T.CALENDAR.rows.forEach(r => cals[r.clndr_id] = window.XER.parseCalendar(r)); T.TASK.rows.forEach(r => c[r.task_id] = r.task_code);
    return { must: d(pr.plan_end_date), dd: d(pr.last_recalc_date), cals, acts: T.TASK.rows.map(r => ({ id: r.task_code, n: r.task_name, cal: r.clndr_id, st: { TK_Complete: 'C', TK_Active: 'A', TK_NotStart: 'N' }[r.status_code], rem: +r.remain_drtn_hr_cnt / 8 || 0, od: +r.target_drtn_hr_cnt / 8 || 0, as: d(r.act_start_date), af: d(r.act_end_date),
        type: r.task_type === 'TT_LOE' ? 'LOE' : /Mile/.test(r.task_type) ? 'M' : 'T', bs: d(r.target_start_date), bf: d(r.target_end_date), p6: d(r.early_end_date) })),
      links: (T.TASKPRED?.rows || []).filter(r => c[r.task_id] && c[r.pred_task_id]).map(r => ({ s: c[r.task_id], p: c[r.pred_task_id], t: r.pred_type.slice(3), lag: +r.lag_hr_cnt / 8 || 0 })) }; }
  async function netLoad() { const pid = S.project.id; if (S.net?.pid === pid) return S.net; await cpmLib(); const x = await api.latestP6Export(pid); if (!x) return null;
    const P = netOf(new TextDecoder('latin1').decode(x.bytes)), B = window.CPM.run(P); if (B.loop) throw new Error(t('The programme has a loop of links. Check it in P6.')); return S.net = { pid, name: x.name, P, B, A: Object.fromEntries(P.acts.map(a => [a.id, a])) }; }
  const catOf = a => { const m = /^(PQ Submission|PQ Approval|Material Submission|Material Approval|Shop Drawings Submission|Shop Drawings Approval|Purchase Order|Fabrication|Delivery) - /.exec(a.n); return m ? m[1] : a.id.startsWith('CON-') ? IDLE.test(a.n) ? null : 'Site work' : null; };
  const ownerOf = a => { const c = catOf(a); return /Approval$/.test(c || '') ? 'cons' : /Submission$/.test(c || '') ? 'doc' : /^(Purchase|Fabr|Deliv)/.test(c || '') ? 'proc' : a.id.startsWith('CON-') ? 'site' : /^(PRE|HO)-.*(ADM|ADA|AUT|TEL|SWD|ADC|EST)/.test(a.id) ? 'auth' : 'plan'; };
  const OWN = { doc: 'Document control', cons: 'Consultant', proc: 'Procurement', auth: 'Authorities', site: 'Site', plan: 'Planning' };
  const mineOwn = o => ({ doc: can('submittal_upload'), cons: can('submittal_upload'), proc: can('po_dates'), auth: can('authority'), site: can('site_progress'), plan: isAdmin() })[o] && !isAdmin();
  // our real pace: median of actual / planned working days per kind of work, from the completed activities (5 or more). Slower than planned counts, faster does not.
  function paceOf(P) { const G = {}, C = {}; P.acts.forEach(a => { if (a.st !== 'C' || a.type !== 'T' || !a.as || !a.af || !(a.od > 0)) return; const k = catOf(a); if (!k) return; const c = C[a.cal] = C[a.cal] || window.CPM.cal(P.cals[a.cal]); (G[k] = G[k] || []).push(Math.max(1, c.diff(window.CPM.di(a.as), window.CPM.di(a.af) + 1)) / a.od); });
    return Object.entries(G).map(([k, l]) => ({ k, n: l.length, r: Math.round(med(l) * 100) / 100 })); }
  function aheadOf(N) {
    const { P, B, A } = N, X = window.CPM, dd = X.di(P.dd) + 1, to = dd + 42, pace = paceOf(P), F = Object.fromEntries(pace.filter(x => x.n >= 5 && x.r > 1).map(x => [x.k, Math.min(2, x.r)])), ch = {};
    P.acts.forEach(a => { const f = a.st !== 'C' && a.type === 'T' && F[catOf(a)]; if (f) ch[a.id] = { rem: Math.ceil(a.rem * f) }; }); const R = X.run(P, ch), pr = {}; P.links.forEach(l => (pr[l.s] = pr[l.s] || []).push(l.p));
    const site = P.acts.filter(a => a.id.startsWith('CON-') && a.type === 'T' && a.st !== 'C' && B.R[a.id].rs < to).sort((a, b) => B.R[a.id].rs - B.R[b.id].rs || B.R[a.id].ef - B.R[b.id].ef), todo = {};
    const out = site.map(a => { const b = B.R[a.id], r = R.R[a.id], seen = new Set(), st = [...(pr[a.id] || [])], hold = [];
      while (st.length) { const id = st.pop(); if (seen.has(id)) continue; seen.add(id); const p = A[id]; if (!p || p.st === 'C') continue; if (!id.startsWith('CON-') && p.type === 'T') hold.push(id); st.push(...(pr[id] || [])); }
      hold.forEach(id => { const x = todo[id] = todo[id] || { id, blk: [] }; x.blk.push(a.id); });
      return { id: a.id, n: a.n, st: a.st, s: X.ds(b.rs), f: X.ds(b.ef - 1), tf: b.tf, rs: X.ds(r.rs), rf: X.ds(r.ef - 1), late: r.ef - b.ef, bl: a.bs, hold: hold.sort((x, y) => B.R[x].ef - B.R[y].ef).slice(0, 12) }; });
    const T = Object.values(todo).map(x => { const a = A[x.id], b = B.R[x.id]; return { id: x.id, n: a.n, o: ownerOf(a), st: a.st, s: X.ds(b.rs), f: X.ds(b.ef - 1), last: X.ds(b.lf - 1), tf: b.tf, bl: a.bf, blk: x.blk.length, first: x.blk[0] }; }).sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.tf - b.tf);
    return { v: 1, dd: P.dd, to: X.ds(to - 1), end: X.ds(B.end - 1), endReal: X.ds(R.end - 1), must: P.must, pace, site: out, todo: T };
  }
  async function aheadGet(force) {      // everyone reads the kept result; the planner's app renews it when a newer P6 export is loaded
    const row = await api.ahead(S.project.id); if (!can('review')) return row; const x = await api.latestP6Name(S.project.id); if (!x || (row && row.source === x && row.data?.v === 1 && !force)) return row;
    const N = await netLoad(); if (!N) return row; const { endReal, ...pub } = aheadOf(N); return api.saveAhead(S.project.id, N.name, pub); }      // the completion at our real pace is shown to planners only and is not stored
  async function doneNow() {      // submitted, returned, ordered or delivered after the P6 data date
    const [L, I, D] = await Promise.all([api.subItems(S.project.id).catch(() => []), api.procItems(S.project.id).catch(() => []), api.dns(S.project.id).catch(() => [])]), m = {}, dn = {}; D.forEach(d => { if (d.procurement_item_id && !(dn[d.procurement_item_id] < d.received_date)) dn[d.procurement_item_id] = d.received_date; });
    L.forEach(i => { const r = (i.revisions || []).slice(-1)[0]; if (i.sub_activity_id && r?.submitted) m[i.sub_activity_id] = r.submitted; if (i.app_activity_id && ['A', 'B'].includes(i.status) && r?.returned) m[i.app_activity_id] = r.returned; });
    I.forEach(i => { if (i.po_activity_id && i.po_date) m[i.po_activity_id] = i.po_date; const d = dn[i.id] || i.sub_delivery; if (i.del_activity_id && d) { m[i.del_activity_id] = d; if (i.fab_activity_id) m[i.fab_activity_id] = d; } }); return m; }
  const shortA = n => String(n || '').replace(AREAW, '');
  async function renderAhead() {
    shell('Next six weeks', `<div class="empty">${t('Loading…')}</div>`, { back: true }); let row, done; try { [row, done] = await Promise.all([aheadGet(), doneNow()]); if (row && can('review')) { const N = await netLoad().catch(() => null); if (N) row = { ...row, data: { ...row.data, endReal: aheadOf(N).endReal } }; } } catch (e) { shell('Next six weeks', `<div class="card">${esc(/programme_ahead/.test(e.message) ? t('The administrator must run the database update.') : e.message)}</div>`, { back: true }); return; }
    if (!row) { shell('Next six weeks', `<div class="card">${t(can('review') ? 'Load the P6 update export in Programme (P6) first.' : 'Not calculated yet. It appears after the planner loads the next P6 update.')}</div>`, { back: true }); return; }
    const D = row.data, F = S.ahF = S.ahF || { o: '' }, td = today(), T = D.todo.filter(x => !done[x.id]), due = x => x.f < td ? 'bad' : x.f <= addDays(td, 7) ? 'warn' : '', own = Object.keys(OWN).filter(o => T.some(x => x.o === o)), first = own.find(mineOwn), o = F.o || first || 'all', V = T.filter(x => o === 'all' || x.o === o), S0 = Object.fromEntries(D.site.map(x => [x.id, x]));
    const near = V.filter(x => x.f <= addDays(td, 14)), rest = V.filter(x => x.f > addDays(td, 14)), slow = D.pace.filter(x => x.n >= 5 && x.r > 1.05), gap = D.endReal ? daysBetween(D.end, D.endReal) : 0, W0 = addDays(D.dd, 1), pos = d => Math.max(0, Math.min(100, daysBetween(W0, d) / 42 * 100));
    const tl = x => `<div class="item" data-td="${esc(x.id)}" style="cursor:pointer"><div class="main"><div class="nm">${esc(x.n)}</div><div class="meta">${o === 'all' ? `<span class="badge">${t(OWN[x.o])}</span> ` : ''}${t('needed for {n}', { n: esc(shortA(S0[x.first]?.n)) })}${areaN(x.first) ? `, ${esc(t(areaN(x.first)))}` : ''}${x.blk > 1 ? ` ${t('and {n} more', { n: ltr(x.blk - 1) })}` : ''}</div></div><div class="ld ${due(x) === 'bad' ? 'bad' : ''}" style="width:88px"><b style="font-size:15px">${fmt(x.f)}</b><span>${x.f < td ? t('{n} overdue', { n: daysT(daysBetween(x.f, td)) }) : x.tf > 0 ? t('{n} spare', { n: daysT(Math.round(x.tf)) }) : t('no spare time')}</span></div></div>`;
    const sl = x => { const h = x.hold.filter(i => !done[i]), k = h.some(i => (D.todo.find(z => z.id === i)?.f || '9') < td), c = x.st === 'A' ? 'run' : k ? 'bad' : x.late > 0 ? 'warn' : 'ok'; return `<div class="item ahs" data-as="${esc(x.id)}" style="cursor:pointer;display:block"><div class="nm">${esc(shortA(x.n))} <span class="small muted">${esc(t(areaN(x.id)))}</span></div><div class="ahb"><i class="${c}" style="inset-inline-start:${pos(x.s)}%;width:${Math.max(2.5, pos(addDays(x.f, 1)) - pos(x.s))}%"></i></div>
      <div class="meta">${x.st === 'A' ? t('in progress, finishes {d}', { d: fmt(x.f) }) : `${fmt(x.s)} – ${fmt(x.f)}`}${h.length ? ` · <span style="color:var(${k ? '--late' : '--warn'})">${t('{n} still open before it', { n: ltr(h.length) })}</span>` : ''}${x.late > 0 ? ` · ${t('at our real pace: {d}', { d: fmt(x.rf) })}` : ''}</div></div>`; };
    shell('Next six weeks', `<div class="card"><div class="kv"><span>${t('Completion in P6')}</span><b>${fmt(D.end)}</b>${D.endReal ? `<span>${t('At our real pace so far')}</span><b style="color:var(${D.endReal > D.must ? '--late' : '--ok'})">${fmt(D.endReal)}${gap ? ` (${ltr((gap > 0 ? '+' : '') + gap)} ${t('days')})` : ''} <span class="small muted">${t('planners only')}</span></b>` : ''}<span>${t('Contract completion')}</span><b>${fmt(D.must)}</b></div>
        <p class="small muted" style="margin:8px 0 0">${t('From the P6 update of {d}.', { d: fmt(D.dd) })} ${slow.length ? t('Slower than planned so far: {l}.', { l: slow.map(x => `${esc(t(x.k))} × ${ltr(x.r)}`).join(', ') }) : ''}</p></div>
      ${can('review') ? `<button class="btn ghost block mb" onclick="location.hash='#/whatif'">${t('What if something comes late?')}</button>` : ''}
      <div class="section-h"><h2>${t('Who must act')}</h2><span class="muted small">${ltr(T.length)}</span></div><div class="chips" style="margin:0 0 10px">${['all', ...own].map(k => `<button class="chip ${o === k ? 'on' : ''}" data-ao="${k}">${t(k === 'all' ? 'All' : OWN[k])} ${ltr(k === 'all' ? T.length : T.filter(x => x.o === k).length)}</button>`).join('')}</div>
      ${near.length ? `<div class="list">${near.map(tl).join('')}</div>` : `<div class="card">${t('Nothing due in the next two weeks.')}</div>`}${rest.length ? `<details class="fdet" style="margin-top:8px"><summary>${t('Later: {n}', { n: ltr(rest.length) })}</summary><div class="list">${rest.map(tl).join('')}</div></details>` : ''}
      <div class="section-h"><h2>${t('Site work until {d}', { d: fmt(D.to) })}</h2><span class="muted small">${ltr(D.site.length)}</span></div><div class="list">${D.site.map(sl).join('')}</div>
      <p class="small muted" style="margin-top:10px">${t('Red: something needed before it is already overdue. Amber: it moves if we continue at our real pace. Green: as in P6. P6 stays the official programme.')}</p>`, { back: true });
    $$('[data-ao]').forEach(b => b.onclick = () => { F.o = b.dataset.ao; soft(renderAhead); });
    $$('[data-td]').forEach(b => b.onclick = () => { const x = D.todo.find(z => z.id === b.dataset.td); sheet(`<h2 style="margin:0 0 4px">${esc(x.n)}</h2><div class="small muted" dir="ltr">${esc(x.id)}</div><div class="kv" style="margin-top:12px"><span>${t('Who')}</span><b>${t(OWN[x.o])}</b><span>${t('Finish needed in P6')}</span><b>${fmt(x.f)}</b><span>${t('Latest date without moving completion')}</span><b>${fmt(x.last)}</b><span>${t('Baseline finish')}</span><b class="pl">${fmt(x.bl)}</b></div>
      <div class="cardsec">${t('Site work waiting for it')}</div><div class="list">${D.site.filter(z => z.hold.includes(x.id)).map(z => `<div class="item"><div class="main"><div class="nm">${esc(z.n)}</div><div class="meta">${fmt(z.s)} – ${fmt(z.f)}</div></div></div>`).join('') || `<p class="small muted">–</p>`}</div><button class="btn block" style="margin-top:12px" id="tdo">${t(x.o === 'proc' ? 'Open Procurement' : x.o === 'auth' ? 'Open Authorities' : 'Open Engineering')}</button>`, (el, close) => { $('#tdo', el).onclick = () => { close(); location.hash = x.o === 'proc' ? '#/procurement' : x.o === 'auth' ? '#/authorities' : '#/engineering'; }; }); });
    $$('[data-as]').forEach(b => b.onclick = () => { const x = S0[b.dataset.as]; sheet(`<h2 style="margin:0 0 4px">${esc(x.n)}</h2><div class="small muted" dir="ltr">${esc(x.id)}</div><div class="kv" style="margin-top:12px"><span>${t('P6 forecast')}</span><b>${fmt(x.s)} – ${fmt(x.f)}</b><span>${t('At our real pace so far')}</span><b>${fmt(x.rs)} – ${fmt(x.rf)}</b><span>${t('Baseline start')}</span><b class="pl">${fmt(x.bl)}</b><span>${t('Float')}</span><b>${ltr(Math.round(x.tf))} ${t('working days')}</b></div>
      <div class="cardsec">${t('Needed before it')}</div><div class="list">${x.hold.map(i => D.todo.find(z => z.id === i)).filter(Boolean).map(z => `<div class="item"><div class="main"><div class="nm">${esc(z.n)}</div><div class="meta">${t(OWN[z.o])} · ${done[z.id] ? `<span style="color:var(--ok)">${t('done {d}', { d: fmt(done[z.id]) })}</span>` : `<span ${z.f < td ? 'style="color:var(--late)"' : ''}>${t('needed by {d}', { d: fmt(z.f) })}</span>`}</div></div></div>`).join('') || `<p class="small muted">${t('Only site work comes before it.')}</p>`}</div>`); });
  }
  // ---- what if
  async function renderWhatIf() {
    if (!can('review')) return renderHome(); shell('What if', `<div class="empty">${t('Loading…')}</div>`, { back: true }); let N; try { N = await netLoad(); } catch (e) { shell('What if', `<div class="card">${esc(e.message)}</div>`, { back: true }); return; }
    if (!N) { shell('What if', `<div class="card">${t('Load the P6 update export in Programme (P6) first.')}</div>`, { back: true }); return; }
    const { P, B, A } = N, X = window.CPM, W = S.wif = S.wif?.name === N.name ? S.wif : { name: N.name, l: [], pc: 100 }, open = P.acts.filter(a => a.st !== 'C' && a.type === 'T').sort((a, b) => byName(a.n, b.n)), lab = a => `${a.n}${a.id.startsWith('CON-') && !AREAW.test(a.n) ? ` (${areaN(a.id)})` : ''}`, byLab = new Map(open.map(a => [`${lab(a)} · ${a.id}`, a.id]));
    shell('What if', `<div class="card" id="wfr" aria-live="polite"></div>
      <div class="card"><div class="ov-h">${t('Add a delay')}</div><div class="field"><label>${t('Activity')}</label><input class="input" id="wfa" list="wfl" data-nodraft placeholder="${t('Type a material, drawing or site activity')}"><datalist id="wfl">${[...byLab.keys()].map(k => `<option value="${esc(k)}">`).join('')}</datalist></div>
        <div class="two"><div class="field"><label>${t('Late by (weeks)')}</label><input class="input num" id="wfw" type="number" min="1" max="52" step="1" value="2" inputmode="numeric"></div><div class="field"><label>&nbsp;</label><button class="btn block" id="wfg">${t('Add')}</button></div></div><div class="err" id="wfe"></div><div id="wfx"></div></div>
      <div class="card"><label for="wfp"><b>${t('Site work takes')} <span id="wfv"></span></b> ${t('of the planned duration')}</label><input type="range" id="wfp" min="100" max="200" step="5" value="${W.pc}" style="width:100%;height:40px"><button class="btn ghost block" id="wfz">${t('Reset')}</button></div>
      <div class="section-h"><h2>${t('Site work that moves')}</h2></div><div id="wfh"></div><p class="small muted" style="margin-top:10px">${t('Calculated in the app with P6 logic and calendars, from the P6 update of {d}. Nothing is saved and P6 is not changed.', { d: fmt(P.dd) })}</p>`, { back: true });
    const calc = () => { const ch = {}; if (W.pc > 100) P.acts.forEach(a => { if (a.st !== 'C' && a.type === 'T' && a.id.startsWith('CON-') && !IDLE.test(a.n)) ch[a.id] = { rem: Math.ceil(a.rem * W.pc / 100) }; }); W.l.forEach(x => { const a = A[x.id]; if (a) ch[x.id] = { rem: (ch[x.id]?.rem ?? a.rem) + x.w * P.cals[a.cal].workdays.length }; });
      const R = X.run(P, ch), d = R.end - B.end, k = X.di(P.must) + 1 - R.end, sg = n => `${ltr((n > 0 ? '+' : '') + n)} ${t(Math.abs(n) === 1 ? 'day' : 'days')}`;
      $('#wfv').textContent = W.pc + '%'; $('#wfr').innerHTML = `<div class="small muted">${t('Project completion')}</div><div style="font-size:30px;font-weight:800;line-height:1.2">${fmt(X.ds(R.end - 1))}</div><div class="kv" style="margin-top:6px"><span>${t('Against P6 now ({d})', { d: fmt(X.ds(B.end - 1)) })}</span><b style="color:var(${d > 0 ? '--late' : '--ok'})">${d ? sg(d) : t('No change')}</b><span>${t('Against the contract date ({d})', { d: fmt(P.must) })}</span><b style="color:var(${k < 0 ? '--late' : '--ok'})">${k < 0 ? t('{n} late', { n: daysT(-k) }) : t('{n} before', { n: daysT(k) })}</b></div>`;
      $('#wfx').innerHTML = W.l.length ? `<div class="list" style="margin-top:8px">${W.l.map((x, i) => `<div class="item"><div class="main"><div class="nm">${esc(lab(A[x.id]))}</div><div class="meta">${t('{n} week(s) late', { n: ltr(x.w) })}</div></div><button class="linkbtn" data-wx="${i}" aria-label="${t('Delete')}" style="padding:12px">×</button></div>`).join('')}</div>` : '';
      const h = P.acts.filter(a => a.id.startsWith('CON-') && a.type === 'T' && a.st !== 'C' && R.R[a.id].ef > B.R[a.id].ef).sort((a, b) => R.R[a.id].ef - R.R[b.id].ef), li = a => `<div class="item"><div class="main"><div class="nm">${esc(lab(a))}</div><div class="meta">${t('finishes {d}', { d: fmt(X.ds(R.R[a.id].ef - 1)) })}</div></div><b style="color:var(--late)">${sg(R.R[a.id].ef - B.R[a.id].ef)}</b></div>`;
      $('#wfh').innerHTML = h.length ? `<div class="list">${h.slice(0, 8).map(li).join('')}</div>${h.length > 8 ? `<details class="fdet" style="margin-top:8px"><summary>${t('{n} more', { n: h.length - 8 })}</summary><div class="list">${h.slice(8, 120).map(li).join('')}</div></details>` : ''}` : `<div class="card">${t(W.l.length || W.pc > 100 ? 'The float absorbs it. No site activity moves.' : 'Add a delay to see its effect.')}</div>`;
      $$('[data-wx]').forEach(b => b.onclick = () => { W.l.splice(+b.dataset.wx, 1); calc(); }); return R; };
    $('#wfg').onclick = () => { const v = $('#wfa').value.trim(), id = byLab.get(v) || (open.filter(a => a.n.toLowerCase().includes(v.toLowerCase())).length === 1 && v ? open.find(a => a.n.toLowerCase().includes(v.toLowerCase())).id : null), w = Math.round(+$('#wfw').value); $('#wfe').textContent = !id ? t('Choose an activity from the list.') : !(w >= 1 && w <= 52) ? t('Enter 1 to 52 weeks.') : ''; if ($('#wfe').textContent) return; const o = W.l.find(x => x.id === id); if (o) o.w = w; else W.l.push({ id, w }); $('#wfa').value = ''; calc(); };
    $('#wfp').oninput = e => { W.pc = +e.target.value; $('#wfv').textContent = W.pc + '%'; }; $('#wfp').onchange = calc; $('#wfz').onclick = () => { W.l = []; W.pc = 100; $('#wfp').value = 100; calc(); }; calc();
  }
  // ---- rates and lead time (construction only, plus LPO to delivery)
  async function ratesOf(p) {
    await cpmLib(); const pid = p.id, [acts, cals, items, lpos, dns, up, pours, work] = await Promise.all([api.activities(pid, ['Construction']), api.calendars(pid), api.procItems(pid).catch(() => []), api.lpos(pid).catch(() => []), api.dns(pid).catch(() => []), api.subLatest(pid).catch(() => null), api.pours(pid).catch(() => []), api.workRates(pid).catch(() => [])]);
    const C = Object.fromEntries(cals.map(c => [c.id, window.CPM.cal(c)])), any = Object.values(C)[0] || window.CPM.cal({ workdays: [1, 2, 3, 4, 6, 7], holidays: [] }), dd = p.data_date || today(), dur = (a, to) => Math.max(1, (C[a.calendar_id] || any).diff(window.CPM.di(a.act_start), window.CPM.di(to) + 1));
    const site = acts.filter(a => +a.orig_dur > 0 && a.act_start && !IDLE.test(a.name)).map(a => ({ code: p.code, id: a.activity_id, n: shortA(a.name), ar: areasOf(p).find(z => z.c === /^CON-([A-Z]+)/.exec(a.activity_id)?.[1])?.n || '', pl: +a.orig_dur, s: a.act_start, f: a.act_finish, done: a.status === 'Complete' && !!a.act_finish, ac: dur(a, a.act_finish || dd) }));
    const LG = {}, nk = x => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); (up?.data?.procurement || []).forEach(r => LG[nk(r.material)] = r);
    const lead = []; lpos.filter(l => !isSC(l) && l.po_date).forEach(l => (l.item_ids || []).forEach(id => { const it = items.find(i => i.id === id); if (!it) return; const g = LG[nk(it.material)], d = dns.filter(x => x.procurement_item_id === id && (x.order_ref ? squashRef(x.order_ref) === squashRef(l.po_number) : supKey(x.supplier) === supKey(l.supplier))).map(x => x.received_date).sort()[0] || null;
      lead.push({ code: p.code, m: it.material, sup: l.supplier || '', no: l.po_number, po: l.po_date, d, n: daysBetween(l.po_date, d || today()), pl: g?.po_latest && g?.delivery_latest ? daysBetween(g.po_latest, g.delivery_latest) : null }); }));
    return { site, lead, pours: pours.filter(x => +x.qty > 0).map(x => ({ code: p.code, d: x.cast_date, q: +x.qty, e: x.element })), work: work.filter(w => +w.workers > 0 && +w.qty > 0).map(w => ({ code: p.code, d: w.day, n: shortA(w.description), q: +w.qty, u: w.unit || '', w: +w.workers })) };
  }
  async function renderRates() {
    const F = S.rtF = S.rtF || { v: 'site', all: false }, PJ = F.all ? S.projects : [S.project]; shell('Rates and lead time', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const key = PJ.map(p => p.id).join(), L = S.memo.rates?.key === key ? S.memo.rates.L : (S.memo.rates = { key, L: await Promise.all(PJ.map(p => ratesOf(p))) }).L, all = k => L.flatMap(x => x[k]), G = {}; all('site').filter(x => x.done).forEach(x => (G[x.n] = G[x.n] || []).push(x));
    const av = (l, k) => l.reduce((s, x) => s + x[k], 0) / l.length, n1 = v => ltr(Number.isInteger(v) ? v : v.toFixed(1)), rows = Object.entries(G).map(([n, l]) => ({ n, l, pl: av(l, 'pl'), ac: av(l, 'ac') })).sort((a, b) => b.ac / b.pl - a.ac / a.pl), run = all('site').filter(x => !x.done && x.ac > x.pl).sort((a, b) => b.ac / b.pl - a.ac / a.pl), tp = rows.reduce((s, r) => s + r.pl * r.l.length, 0), ta = rows.reduce((s, r) => s + r.ac * r.l.length, 0);
    const pd = {}; all('pours').forEach(x => pd[x.code + x.d] = (pd[x.code + x.d] || 0) + x.q); const days = Object.values(pd), WG = {}; all('work').forEach(x => { const k = x.n + '|' + x.u; (WG[k] = WG[k] || []).push(x); });
    const del = all('lead').filter(x => x.d && x.n >= 0), wait = all('lead').filter(x => !x.d).sort((a, b) => b.n - a.n), bad = all('lead').filter(x => x.d && x.n < 0), num = 'style="text-align:end;white-space:nowrap"';
    const siteV = `${rows.length ? `<div class="card"><div class="kv"><span>${t('Completed site activities')}</span><b>${ltr(rows.reduce((s, r) => s + r.l.length, 0))}</b><span>${t('Planned / actual working days')}</span><b>${n1(tp)} / ${n1(ta)}</b><span>${t('Actual against planned')}</span><b style="color:var(${ta > tp * 1.05 ? '--late' : '--ok'})">× ${ltr((ta / tp).toFixed(2))}</b><span>${t('Typical activity')}</span><b>× ${ltr(med(all('site').filter(x => x.done).map(x => x.ac / x.pl)).toFixed(2))}</b></div><p class="small muted" style="margin:8px 0 0">${t('The typical figure (median) is used in Next six weeks, so one long delay does not distort the forecast.')}</p></div>
      <div class="card" style="overflow-x:auto"><table class="cmp-t"><thead><tr><th>${t('Activity')}</th><th ${num}>${t('Planned')}</th><th ${num}>${t('Actual')}</th><th ${num}>${t('Ratio')}</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-rr="${i}" style="cursor:pointer"><td>${esc(r.n)} <span class="small muted">${ltr(r.l.length)}</span></td><td ${num} class="pl">${n1(r.pl)}</td><td ${num}><b style="color:var(${r.ac > r.pl ? '--late' : '--ok'})">${n1(r.ac)}</b></td><td ${num}>${ltr((r.ac / r.pl).toFixed(1))}</td></tr>`).join('')}</tbody></table><p class="small muted" style="margin:8px 0 0">${t('Average working days per activity. The small number is how many were completed. Tap a line for the activities behind it. Curing and test periods are left out.')}</p></div>` : `<div class="card">${t('No completed site activities yet.')}</div>`}
      ${run.length ? `<div class="section-h"><h2>${t('Running longer than planned')}</h2></div><div class="list">${run.map(x => `<div class="item"><div class="main"><div class="nm">${esc(x.n)}</div><div class="meta">${esc([F.all && x.code, t(x.ar)].filter(Boolean).join(' · '))} · ${t('started {d}', { d: fmt(x.s) })}</div></div><b style="color:var(--late)">${n1(x.ac)} / ${n1(x.pl)}</b></div>`).join('')}</div>` : ''}
      <div class="section-h"><h2>${t('Concrete')}</h2></div><div class="card">${days.length ? `<div class="kv"><span>${t('Best day')}</span><b>${fq(Math.max(...days), 'm³')}</b><span>${t('Average per casting day')}</span><b>${fq(days.reduce((a, b) => a + b, 0) / days.length, 'm³')}</b><span>${t('Casting days recorded')}</span><b>${ltr(days.length)}</b></div>` : t('No pours recorded yet.')}</div>
      <div class="section-h"><h2>${t('Output per worker per day')}</h2></div>${Object.keys(WG).length ? `<div class="card"><table class="cmp-t"><thead><tr><th>${t('Work')}</th><th ${num}>${t('Output')}</th><th ${num}>${t('Days')}</th></tr></thead><tbody>${Object.values(WG).map(l => `<tr><td>${esc(l[0].n)}</td><td ${num}><b>${fq(l.reduce((s, x) => s + x.q, 0) / l.reduce((s, x) => s + x.w, 0), l[0].u)}</b></td><td ${num}>${ltr(l.length)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="card">${t('It starts when the daily report has a quantity and the number of workers for a work item.')}</div>`}`;
    const leadV = `${del.length ? `<div class="card"><div class="kv"><span>${t('Average from LPO to first delivery')}</span><b>${n1(Math.round(av(del, 'n') * 10) / 10)} ${t('days')}</b><span>${t('Orders delivered / waiting')}</span><b>${ltr(del.length + ' / ' + wait.length)}</b></div></div>` : ''}
      ${wait.length ? `<div class="section-h"><h2>${t('Ordered, waiting for delivery')}</h2></div><div class="list">${wait.map(x => `<div class="item"><div class="main"><div class="nm">${esc(x.m)}</div><div class="meta">${esc(x.sup)} · <span dir="ltr">${esc(x.no)}</span> · ${fmt(x.po)}${x.pl != null ? ` · ${t('planned {n} days', { n: ltr(x.pl) })}` : ''}</div></div><div class="ld ${x.pl != null && x.n > x.pl ? 'bad' : ''}"><b>${ltr(x.n)}</b><span>${t('days so far')}</span></div></div>`).join('')}</div>` : ''}
      ${del.length ? `<div class="section-h"><h2>${t('Delivered')}</h2></div><div class="card" style="overflow-x:auto"><table class="cmp-t"><thead><tr><th>${t('Material')}</th><th ${num}>${t('Planned')}</th><th ${num}>${t('Actual')}</th></tr></thead><tbody>${del.sort((a, b) => b.n - a.n).map(x => `<tr><td>${esc(x.m)}<div class="small muted">${esc(x.sup)} · <span dir="ltr">${esc(x.no)}</span></div></td><td ${num} class="pl">${x.pl == null ? '–' : ltr(x.pl)}</td><td ${num}><b style="color:var(${x.pl != null && x.n > x.pl ? '--late' : '--ok'})">${ltr(x.n)}</b></td></tr>`).join('')}</tbody></table><p class="small muted" style="margin:8px 0 0">${t('Calendar days from the LPO date to the first delivery note of that LPO. Planned = latest LPO date to latest delivery date in the Procurement Log.')}</p></div>` : `<div class="card">${t('No LPO with a delivery note yet.')}</div>`}
      ${bad.length ? `<div class="warnline">${t('Delivery before the LPO date, please check: {l}', { l: bad.map(x => `${esc(x.m)} (${esc(x.no)})`).join(', ') })}</div>` : ''}`;
    shell('Rates and lead time', `<div class="seg" style="margin-bottom:10px"><button class="${F.v === 'site' ? 'on' : ''}" data-rv="site">${t('Site work')}</button><button class="${F.v === 'lead' ? 'on' : ''}" data-rv="lead">${t('LPO to delivery')}</button></div>
      ${S.projects.length > 1 ? `<div class="chips" style="margin:0 0 10px"><button class="chip ${F.all ? '' : 'on'}" data-ra="">${t('This project')}</button><button class="chip ${F.all ? 'on' : ''}" data-ra="1">${t('All projects')} ${ltr(S.projects.length)}</button></div>` : ''}${F.v === 'site' ? siteV : leadV}<button class="btn ghost block" id="rxl" style="margin-top:12px">${t('Download Excel')}</button>`, { back: true });
    $$('[data-rv]').forEach(b => b.onclick = () => { F.v = b.dataset.rv; soft(renderRates); }); $$('[data-ra]').forEach(b => b.onclick = () => { F.all = !!b.dataset.ra; renderRates(); });
    $$('[data-rr]').forEach(b => b.onclick = () => { const r = rows[+b.dataset.rr]; sheet(`<h2 style="margin:0 0 8px">${esc(r.n)}</h2><div class="list">${r.l.map(x => `<div class="item"><div class="main"><div class="nm">${esc([x.code, t(x.ar)].filter(Boolean).join(' · '))}</div><div class="meta">${fmt(x.s)} – ${fmt(x.f)} · <span dir="ltr">${esc(x.id)}</span></div></div><b>${n1(x.ac)} / ${n1(x.pl)}</b></div>`).join('')}</div><p class="small muted">${t('Actual / planned working days.')}</p>`); });
    $('#rxl').onclick = async () => { try { const X = await loadXLSX(), wb = X.utils.book_new(), ad = (n, h, l) => { const ws = X.utils.aoa_to_sheet([h, ...l]); ws['!cols'] = h.map((x, i) => ({ wch: i === 1 || i === 2 ? 42 : 15 })); X.utils.book_append_sheet(wb, ws, n); }; ad('Site work', ['Project', 'Activity', 'Activity ID', 'Area', 'Planned (wd)', 'Actual (wd)', 'Ratio', 'Actual start', 'Actual finish', 'Completed'], all('site').map(x => [x.code, x.n, x.id, x.ar, x.pl, x.ac, Math.round(x.ac / x.pl * 100) / 100, x.s, x.f || '', x.done ? 'Yes' : 'No']));
        ad('LPO to delivery', ['Project', 'Material', 'Supplier', 'LPO', 'LPO date', 'First delivery', 'Actual (days)', 'Planned (days)'], all('lead').map(x => [x.code, x.m, x.sup, x.no, x.po, x.d || 'waiting', x.n, x.pl ?? ''])); ad('Output', ['Project', 'Work', 'Unit', 'Day', 'Quantity', 'Workers', 'Per worker'], all('work').map(x => [x.code, x.n, x.u, x.d, x.q, x.w, Math.round(x.q / x.w * 100) / 100])); X.writeFile(wb, `${F.all ? 'MABANI' : S.project.code} - Rates and lead time.xlsx`); } catch (e) { toast(e.message, true); } };
  }
  // ---- delay events: everything about one delay in one place, and the notice clock
  const CAUSE = { employer: 'Employer', consultant: 'Consultant', instruction: 'Instruction we consider a variation', ground: 'Unforeseen ground conditions', authority: 'Authority', nominated: 'Nominated subcontractor / supplier', weather: 'Weather', other: 'Other', own: 'Our own / subcontractor' }, DST = { open: 'Open', notice: 'Notice sent', claimed: 'Claim submitted', closed: 'Closed' };
  const clockOf = (e, L) => { const T = { n: 28, c: 42, ...(S.project.info?.claim || {}) }; if (T.short && ['instruction', 'ground'].includes(e.cause)) T.n = T.short; else T.short = 0; if (e.cause === 'own') return { s: 'na' }; if (!e.aware_on) return { s: 'no' }; const nd = addDays(e.aware_on, T.n), cd = addDays(e.aware_on, T.c); return { s: e.status === 'open' ? 'n' : e.status === 'notice' ? 'c' : 'ok', nd, cd, left: daysBetween(today(), e.status === 'open' ? nd : cd), T }; };
  const letTabs = cur => `<div class="seg" style="margin-bottom:12px"><button class="${cur === 'l' ? 'on' : ''}" onclick="location.hash='#/letters'">${t('Letters')}</button><button class="${cur === 'd' ? 'on' : ''}" onclick="location.hash='#/delays'">${t('Delay events')}</button></div>`;
  const clockH = c => c.s === 'no' ? `<div class="lbig bad">${t('Enter the date we became aware of it. The clock starts then.')}</div>` : c.s === 'na' || c.s === 'ok' ? '' : `<div class="lbig ${c.left < 0 ? 'bad' : c.left <= 7 ? 'bad' : ''}"><b>${ltr(Math.abs(c.left))}</b> ${t(c.left < 0 ? (c.s === 'n' ? 'days past the last day for the notice' : 'days past the last day for the detailed claim') : (c.s === 'n' ? 'days left to send the notice' : 'days left to send the detailed claim'))}<div class="small">${t('Last day {d}', { d: fmt(c.s === 'n' ? c.nd : c.cd) })}. ${c.T.short ? t('Our contract gives only {a} days for this type of event.', { a: ltr(c.T.short) }) : t(c.T.ok ? 'FIDIC 1999 clause 20.1: {a} / {b} days, checked against our contract.' : 'FIDIC 1999 clause 20.1: {a} / {b} days. Check our particular conditions.', { a: ltr(c.T.n), b: ltr(c.T.c) })}</div></div>`;
  async function delayFacts(e) {
    const pid = S.project.id, [L, I, R, K, A] = await Promise.all([api.letters(pid), api.subItems(pid).catch(() => []), api.dailyReports(pid).catch(() => []), api.issues(pid).catch(() => []), e.activities.length ? api.activitiesBy(pid, e.activities).catch(() => []) : []]), F = [], add = (d, k, x, go) => d && F.push({ d, k, x, go });
    const W = String(e.words || '').split(/[,\n;]+/).map(w => w.trim().toLowerCase()).filter(w => w.length > 2), hit = s => { const v = String(s || '').toLowerCase(); return W.some(w => v.includes(w)); };
    if (e.aware_on) add(e.aware_on, 'Event', 'We became aware of the event'); if (e.notice_on) add(e.notice_on, 'Notice', `Notice sent${e.notice_ref ? ', ' + e.notice_ref : ''}`);
    L.filter(l => l.event === e.title).forEach(l => { const z = letterState(l, L); add((l.dir === 'in' && l.received_date) || l.letter_date, 'Letter', `${l.dir === 'in' ? 'Received from' : 'Sent to'} ${l.party}: ${l.subject} (${l.ref})${z.s === 'wait' ? `. No reply for ${z.n} days` : z.s === 'done' ? `. Replied after ${z.n} days` : ''}`, '#/letters'); });
    I.filter(i => e.submittals.includes(subK(i))).forEach(i => (i.revisions || []).forEach((r, k) => { const nm = `${i.description}${i.ref ? ` (${i.ref})` : ''} Rev.0${k}`; add(r.submitted, 'Submittal', `${nm} submitted`, '#/engineering'); add(r.returned, 'Submittal', `${nm} returned: ${{ A: 'Approved', B: 'Approved as noted', C: 'Revise and resubmit', D: 'Rejected' }[r.code] || r.code || '–'}${r.submitted ? `, after ${daysBetween(r.submitted, r.returned)} days` : ''}`, '#/engineering'); }));
    if (W.length) { R.forEach(r => { const c = r.content || {}, L2 = [...(c.issues || []), ...(c.work || [])].map(x => typeof x === 'string' ? x : x?.text || x?.description || '').filter(hit); if (L2.length) add(r.day, 'Daily report', `${r.report_no}: ${L2[0]}`, '#/dsr'); }); K.filter(k => hit(k.text)).forEach(k => add(String(k.entered_at).slice(0, 10), 'Key issue', k.text, '#/issues')); }
    F.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); return { F, A, L, I };
  }
  async function delayEffect(e) {      // completion with the linked activities as they are now, against completion if they had finished on their baseline dates
    const N = await netLoad(); if (!N) throw new Error(t('Load the P6 update export in Programme (P6) first.')); const { P, B, A } = N, X = window.CPM, dd = X.di(P.dd) + 1, ch = {}, l = [], P2 = { ...P, acts: P.acts.map(a => ({ ...a })) }, A2 = Object.fromEntries(P2.acts.map(a => [a.id, a]));
    e.activities.forEach(id => { const a = A2[id]; if (!a) return; const bf = X.di(a.bf) + 1, f = a.st === 'C' ? X.di(a.af) + 1 : B.R[id].ef; l.push({ id, n: a.n, b: a.bf, f: X.ds(f - 1), st: a.st }); if (f <= bf) return;
      if (a.st === 'C') return; const c = X.cal(P.cals[a.cal]); ch[id] = { rem: bf <= dd ? 0 : Math.max(0, Math.min(a.rem, c.diff(dd, bf))) }; });
    const R = X.run(P2, ch); return { dd: P.dd, now: X.ds(B.end - 1), without: X.ds(R.end - 1), days: B.end - R.end, l, at: today() }; }
  async function renderDelays() {
    shell('Delay events', `<div class="empty">${t('Loading…')}</div>`, { back: true }); let E, L; try { [E, L] = await Promise.all([api.delays(S.project.id), api.letters(S.project.id)]); } catch (e) { shell('Delay events', `<div class="card">${esc(/delay_events/.test(e.message) ? t('The administrator must run the database update.') : e.message)}</div>`, { back: true }); return; }
    const ord = { open: 0, notice: 1, claimed: 2, closed: 3 }; E.sort((a, b) => ord[a.status] - ord[b.status] || (a.aware_on || '9') < (b.aware_on || '9') ? -1 : 1); const used = new Set(E.map(e => e.title)), loose = [...new Set(L.map(l => l.event).filter(x => x && !used.has(x)))];
    shell('Delay events', `${letTabs('d')}${can('review') ? `<button class="btn block mb" id="dea">+ ${t('Add delay event')}</button>` : ''}${E.length ? `<div class="list">${E.map(e => { const c = clockOf(e, L), n = L.filter(l => l.event === e.title).length; return `<div class="item" data-de="${e.id}" style="cursor:pointer"><div class="main"><div class="nm">${esc(e.title)}</div><div class="meta"><span class="badge ${e.status === 'closed' ? 'ok' : e.status === 'open' ? 'warn' : ''}">${t(DST[e.status])}</span> ${t(CAUSE[e.cause])} · ${t('{n} letters', { n: ltr(n) })}${e.effect ? ` · ${e.effect.days > 0 ? t('completion +{n} days', { n: ltr(e.effect.days) }) : t('no effect on completion')}` : ''}</div></div>${c.left != null && c.s !== 'ok' && e.status !== 'closed' ? `<div class="ld ${c.left <= 7 ? 'bad' : ''}"><b>${ltr(Math.abs(c.left))}</b><span>${t(c.left < 0 ? 'days past the limit' : c.s === 'n' ? 'days to the notice' : 'days to the claim')}</span></div>` : c.s === 'no' ? `<span class="badge warn">${t('date needed')}</span>` : ''}</div>`; }).join('')}</div>` : `<div class="empty">${t('No delay events recorded yet.')}</div>`}
      ${loose.length && can('review') ? `<div class="card" style="margin-top:12px"><b>${t('Topics used in letters, not opened as an event')}</b><div class="chips" style="margin-top:8px;flex-wrap:wrap">${loose.map(x => `<button class="chip" data-dl="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div></div>` : ''}`, { back: true });
    if ($('#dea')) $('#dea').onclick = () => delayForm(null, {}); $$('[data-dl]').forEach(b => b.onclick = () => delayForm(null, { title: b.dataset.dl })); $$('[data-de]').forEach(b => b.onclick = () => delayCard(E.find(e => e.id === +b.dataset.de)));
  }
  async function delayCard(e) { toast(t('Loading…')); const D = await delayFacts(e), c = clockOf(e, D.L), ed = can('review');
    const kv = `<div class="kv" style="margin-top:12px"><span>${t('Cause')}</span><b>${t(CAUSE[e.cause])}</b><span>${t('We became aware on')}</span><b>${fmt(e.aware_on)}</b>${e.notice_on || e.notice_ref ? `<span>${t('Notice')}</span><b>${esc(e.notice_ref || '')} ${e.notice_on ? fmt(e.notice_on) : ''}</b>` : ''}${e.remarks ? `<span>${t('Remarks')}</span><b>${esc(e.remarks)}</b>` : ''}</div>`;
    sheet(`<h2 style="margin:0 0 4px">${esc(e.title)}</h2><span class="badge">${t(DST[e.status])}</span>${e.status === 'closed' ? '' : clockH(c)}${kv}
      <div class="cardsec">${t('Effect on completion')}</div>${e.effect ? `<div class="kv"><span>${t('Completion now')}</span><b>${fmt(e.effect.now)}</b><span>${t('Without this delay')}</span><b>${fmt(e.effect.without)}</b><span>${t('Difference')}</span><b style="color:var(${e.effect.days > 0 ? '--late' : '--ok'})">${ltr(e.effect.days)} ${t('calendar days')}</b></div><p class="small muted">${t('Calculated {a} from the P6 update of {d}.', { a: fmt(e.effect.at), d: fmt(e.effect.dd) })}</p>` : `<p class="small muted">${t(e.activities.length ? 'Not calculated yet.' : 'Link the P6 activities that were delayed, then calculate.')}</p>`}
      ${ed && e.activities.length ? `<button class="btn ghost block" id="dcf">${t(e.effect ? 'Calculate again' : 'Calculate the effect')}</button>` : ''}${D.A.length ? `<div class="list" style="margin-top:8px">${D.A.map(a => `<div class="item"><div class="main"><div class="nm">${esc(a.name)}</div><div class="meta"><span dir="ltr">${esc(a.activity_id)}</span> · ${t('baseline finish {d}', { d: fmt(a.bl_finish) })} · ${a.act_finish ? t('finished {d}', { d: fmt(a.act_finish) }) : t('not finished')}</div></div></div>`).join('')}</div>` : ''}
      <div class="cardsec">${t('What happened, in order')}</div>${D.F.length ? `<div class="list">${D.F.map(f => `<div class="item"><div class="main"><div class="small muted">${fmt(f.d)} · ${t(f.k)}</div><div class="nm" style="font-weight:400" dir="auto">${esc(f.x)}</div></div></div>`).join('')}</div>` : `<p class="small muted">${t('Nothing linked yet. Give letters this topic, choose submittals, or add search words for the daily reports.')}</p>`}
      <button class="btn block" id="dcp" style="margin-top:12px">${t('Download the evidence file (PDF)')}</button>${ed ? `<button class="btn ghost block" id="dce" style="margin-top:8px">${t('Edit')}</button>` : ''}${isAdmin() ? `<button class="btn ghost block" id="dcd" style="margin-top:8px;color:var(--late)">${t('Delete')}</button>` : ''}`, (el, close) => {
      if ($('#dce', el)) $('#dce', el).onclick = () => { close(); delayForm(e, e, D); };
      if ($('#dcf', el)) $('#dcf', el).onclick = async ev => { ev.target.disabled = true; ev.target.textContent = t('Calculating…'); try { const f = await delayEffect(e), r = await api.saveDelay(S.project.id, e.id, { effect: f }); close(); quiet(renderDelays); delayCard(r); } catch (x) { toast(x.message, true); ev.target.disabled = false; ev.target.textContent = t('Calculate the effect'); } };
      if ($('#dcd', el)) $('#dcd', el).onclick = async () => { if (!confirm(t('Delete this delay event? The letters stay.'))) return; try { await api.delDelay(e.id); close(); quiet(renderDelays); } catch (x) { toast(x.message, true); } };
      $('#dcp', el).onclick = async () => { try { await delayPdf(e, D, c); } catch (x) { toast(x.message, true); } }; }); }
  async function delayForm(e, p, D) { const pid = S.project.id, [I, A] = await Promise.all([D?.I || api.subItems(pid).catch(() => []), api.activities(pid).catch(() => [])]), sb = new Set(p.submittals || []), ac = new Set(p.activities || []), aL = new Map(A.map(a => [`${a.name} · ${a.activity_id}`, a.activity_id])), aN = Object.fromEntries(A.map(a => [a.activity_id, a.name])), sL = I.slice().sort((a, b) => sb.has(subK(b)) - sb.has(subK(a)) || byName(a.description, b.description));
    const opt = (o, v) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t(l)}</option>`).join(''), dt = (n, l, v) => `<div class="field"><label>${t(l)}</label><input class="input" type="date" name="${n}" max="${today()}" value="${v || ''}"></div>`;
    sheet(`<h2 style="margin:0 0 10px">${t(e ? 'Edit delay event' : 'Add delay event')}</h2><form id="def"><div class="field"><label>${t('Event')}</label><input class="input" name="title" maxlength="160" required value="${esc(p.title || '')}" placeholder="${t('e.g. Late approval of the nominated ELV specialist')}"></div>
      <div class="two"><div class="field"><label>${t('Cause')}</label><select class="input" name="cause">${opt(CAUSE, p.cause || 'employer')}</select></div><div class="field"><label>${t('Status')}</label><select class="input" name="status">${opt(DST, p.status || 'open')}</select></div></div>${dt('aware_on', 'We became aware on', p.aware_on)}<p class="small muted" style="margin:-6px 0 12px">${t('This date starts the notice clock. Leave it empty if you are not sure.')}</p>
      <div class="two"><div class="field"><label>${t('Notice reference')}</label><input class="input" name="notice_ref" dir="ltr" value="${esc(p.notice_ref || '')}"></div>${dt('notice_on', 'Notice sent on', p.notice_on)}</div>
      <div class="field"><label>${t('P6 activities delayed')}</label><input class="input sm" id="dfa" list="dfl" data-nodraft placeholder="${t('Search activity')}"><datalist id="dfl">${[...aL.keys()].map(k => `<option value="${esc(k)}">`).join('')}</datalist><div id="dfs"></div></div>
      <div class="field"><label>${t('Submittals')}</label><input class="input sm" id="dfq" data-nodraft placeholder="${t('Search')}" style="margin-bottom:6px"><div class="lpo-items" id="dfi">${sL.map(i => `<label class="lpi" data-m="${esc((i.description + ' ' + (i.ref || '')).toLowerCase())}"><input type="checkbox" value="${esc(subK(i))}" ${sb.has(subK(i)) ? 'checked' : ''}><span>${esc(i.description || '')}<em>${esc(LSHORT(i.log_name))}${i.ref ? ' · ' + esc(i.ref) : ''} · ${t(sBadge(i.status)[1])}</em></span></label>`).join('')}</div></div>
      <div class="field"><label>${t('Words to find in daily reports and key issues')}</label><input class="input" name="words" value="${esc(p.words || '')}" placeholder="${t('e.g. ELV, nominated')}"></div><div class="field"><label>${t('Remarks')}</label><textarea class="input" name="remarks" rows="2" maxlength="600">${esc(p.remarks || '')}</textarea></div><div class="err" id="dfe"></div><button class="btn block">${t('Save')}</button></form>`, (el, close) => { el.guard = true; const f = $('#def', el);
      const da = () => { $('#dfs', el).innerHTML = [...ac].map(a => `<div class="qrow"><div class="small" style="flex:1;min-width:0">${esc(aN[a] || a)} <span class="muted" dir="ltr">${esc(a)}</span></div><button type="button" class="linkbtn" data-dx="${esc(a)}" style="padding:10px" aria-label="${t('Delete')}">×</button></div>`).join(''); $$('[data-dx]', el).forEach(b => b.onclick = () => { ac.delete(b.dataset.dx); da(); }); }; da();
      $('#dfa', el).oninput = x => { const id = aL.get(x.target.value); if (id) { ac.add(id); x.target.value = ''; da(); el.touch?.(); } }; $('#dfq', el).oninput = x => { const q = x.target.value.toLowerCase(); $$('#dfi .lpi', el).forEach(z => z.classList.toggle('hidden', !!q && !z.dataset.m.includes(q))); };
      f.onsubmit = async x => { x.preventDefault(); const v = k => f[k].value.trim() || null, er = m => { $('#dfe', el).textContent = m; }; if (!v('title') || v('title').length < 3) return er(t('Enter the event.')); for (const k of ['aware_on', 'notice_on']) if (v(k) > today()) return er(t('The date cannot be in the future.')); if (v('notice_on') && v('aware_on') && v('notice_on') < v('aware_on')) return er(t('The notice is before the event.')); if (['notice', 'claimed'].includes(v('status')) && !v('notice_on')) return er(t('Enter the date the notice was sent.'));
        const r = { title: v('title'), cause: v('cause'), status: v('status'), aware_on: v('aware_on'), notice_ref: v('notice_ref'), notice_on: v('notice_on'), words: v('words'), remarks: v('remarks'), activities: [...ac], submittals: $$('#dfi input:checked', el).map(c => c.value) }; if (e && JSON.stringify([...ac].sort()) !== JSON.stringify([...(e.activities || [])].sort())) r.effect = null;
        const b = $('button.btn.block', f); b.disabled = true; try { const s = await api.saveDelay(pid, e?.id || null, r); close(); toast(t('Saved')); quiet(renderDelays); delayCard(s); } catch (q) { er(/duplicate|unique/i.test(q.message) ? t('An event with this name exists already.') : q.message); b.disabled = false; } }; }); }
  async function delayPdf(e, D, c) {
    await loadScriptOnce(LIBS.pdf[0], () => window.jspdf, LIBS.pdf[1]); const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), M0 = 18, W = 174; let y = 20; const cl = s => String(s ?? '').replace(/[\u2066-\u2069\u200e\u200f]/g, '').replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/³/g, '3').replace(/²/g, '2'), fd = d => d ? cl(fmt(d)) : '-', pg = h => { if (y + h > 280) { pdf.addPage(); y = 20; } };
    const tx = (s, z = 10, b = false, col = [35, 48, 58], x = M0, w = W) => { pdf.setFont('helvetica', b ? 'bold' : 'normal'); pdf.setFontSize(z); pdf.setTextColor(...col); const l = pdf.splitTextToSize(cl(s), w), lh = z * 0.42; l.forEach(q => { pg(lh); pdf.text(q, x, y); y += lh; }); }, hd = s => { y += 5; pg(14); pdf.setFillColor(60, 77, 87); pdf.rect(M0, y - 4.5, W, 7, 'F'); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10.5); pdf.setTextColor(255); pdf.text(s, M0 + 2, y + 0.4); y += 8; };
    const row = (a, b, w0 = 48) => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10); const l = pdf.splitTextToSize(cl(b), W - w0 - 2); pg(l.length * 4.4 + 1); pdf.setTextColor(110); pdf.text(cl(a), M0, y); pdf.setTextColor(35, 48, 58); pdf.text(l, M0 + w0, y); y += l.length * 4.4 + 1.2; };
    tx('Delay event record', 17, true, [60, 77, 87]); y += 1; tx(`${S.project.code} ${S.project.name || ''}`, 10.5, false, [110, 110, 110]); y += 3; tx(e.title, 13, true); hd('1. Event'); row('Cause', CAUSE[e.cause]); row('We became aware on', fd(e.aware_on)); row('Status', DST[e.status]); if (e.notice_ref || e.notice_on) row('Notice', `${e.notice_ref || ''} ${fd(e.notice_on)}`); if (c.nd) row('Notice / claim limits', `${fd(c.nd)} / ${fd(c.cd)} (${c.T.n} / ${c.T.c} days; FIDIC 1999${c.T.ok ? ' and particular conditions' : ' clause 20.1; subject to the particular conditions'})`); if (e.remarks) row('Remarks', e.remarks);
    hd('2. Programme'); if (D.A.length) D.A.forEach(a => row(a.activity_id, `${a.name}. Baseline finish ${fd(a.bl_finish)}, ${a.act_finish ? 'actual finish ' + fd(a.act_finish) : 'not finished'}`)); else tx('No P6 activities linked.'); if (e.effect) { row('Completion now', fd(e.effect.now)); row('Without this delay', fd(e.effect.without)); row('Difference', `${e.effect.days} calendar days, from the P6 update of ${fd(e.effect.dd)}. Indicative calculation; the time impact analysis is to be made in P6.`); }
    hd('3. What happened, in order'); if (D.F.length) D.F.forEach(f => row(fd(f.d), `${f.k}: ${f.x}`, 26)); else tx('Nothing linked yet.');
    const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(120); pdf.text(`Prepared from MABANI PMCS on ${fd(today())} by ${cl(S.me.known_as || S.me.full_name || '')}. Internal working record, not a notice.`, M0, 290); pdf.text(`${i} / ${n}`, M0 + W, 290, { align: 'right' }); }
    pdf.save(`${S.project.code} - Delay event - ${e.title.replace(/[^\w -]+/g, '').slice(0, 60)}.pdf`); }

  // ------------------------------------------------------------ PAYMENTS (Finance Manager uploads the Finance Update workbook)
  async function loadXLSX() { if (!window.XLSX) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'js/vendor/xlsx.mini.min.js'; sc.onload = ok; sc.onerror = () => no(new Error('Could not load the Excel reader.')); document.head.appendChild(sc); }); return window.XLSX; }
  const FIN_ROWS = [['vo_approved_no', 'Approved variations – number', 'n'], ['vo_approved_value', 'Approved variations – value', 'a'], ['vo_pending_no', 'Pending variations – number', 'n'],
    ['vo_pending_value', 'Pending variations – value', 'a'], ['ipc_no', 'Latest IPC No.', 'n'], ['certified', 'Certified to date', 'a'], ['paid', 'Paid to date', 'a'],
    ['advance_pct', 'Advance payment %', 'p'], ['advance_recovered', 'Advance recovered to date', 'a'], ['retention_pct', 'Retention %', 'p'], ['retention_held', 'Retention held to date', 'a']];
  const finVal = (v, k) => v === null || v === undefined ? '–' : k === 'a' ? aed(v) : k === 'p' ? pctTxt(v, 0) : ltr(String(v));
  const finTable = sm => `<div class="kv">${FIN_ROWS.map(([key, label, k]) => `<span>${t(label)}</span><b>${finVal(sm[key], k)}</b>`).join('')}</div>`;
  async function renderPayments() {
    if (!can('payments') && !can('view_commercial') && !isAdmin()) return renderOverview();
    shell('Payments', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const last = await api.financeLatest(S.project.id);
    const canUp = can('payments'), canDl = (isAdmin() || can('view_commercial')) && last?.file_path;
    shell('Payments', `
      ${canUp && last?.file_path ? `<div id="finb"><div class="empty">${t('Loading…')}</div></div>` : ''}
      ${canUp ? `<details class="card xls" ${last?.file_path ? '' : 'open'}><summary>${t(last?.file_path ? 'Use Excel instead' : 'Upload finance file')}</summary>
        <p class="small muted" style="margin-top:0">${t('Upload the updated Finance Update workbook (Excel). The app reads it – nothing to type.')}</p>
        <label class="drop" for="ff">${I.upload}<div><b>${t('Choose Finance Update (.xlsx)')}</b></div><div class="small muted">${esc(S.project.code)} - Finance Update.xlsx</div></label>
        <input type="file" id="ff" accept=".xlsx,.xlsm" class="hidden"><div id="fr"></div></details>` : ''}
      <div class="card"><div class="ov-h">${t('Latest finance update')}</div>
        ${last ? `<div class="small muted" style="margin-bottom:8px">${t('As of')} ${fmt(last.as_of)} · ${t('uploaded')} ${fmt(String(last.uploaded_at).slice(0, 10))} · <span dir="ltr">${esc(last.file_name || '')}</span>${mine(last.uploaded_by) ? ` · <button class="linkbtn" id="fdel">${t('Delete this update')}</button>` : ''}</div>${finTable(last.summary)}
          ${canDl ? `<button class="btn block" id="dl" style="margin-top:14px">${t('Download for dashboard')}</button><p class="small muted">${t('Save it in "7- Finance Updates" (next to the Progress Dashboard), then click "5. Get commercial from app" in the dashboard.')}</p>` : ''}`
        : `<p class="muted">${t('No finance update uploaded yet.')}</p>`}</div>`, { back: true });
    if (canUp && last?.file_path) finBox(last);
    if ($('#fdel')) $('#fdel').onclick = async () => { if (!confirm(t('Delete the finance update as of {d}? The previous update becomes the latest again.', { d: fmt(last.as_of).replace(/[⁦⁩]/g, '') }))) return;
      try { await api.delFinance(last); toast(t('Deleted')); quiet(renderPayments); } catch (err) { toast(err.message, true); } };
    if (canDl) $('#dl').onclick = async () => {
      const name = `${S.project.code} - Finance Update - ${last.as_of || 'latest'}.xlsx`;
      try {
        const blob = await api.financeFile(last.file_path);
        if (window.showSaveFilePicker) {   // Chrome / Edge on the laptop: Save dialog that remembers the last folder (7- Finance Updates)
          let h; try { h = await window.showSaveFilePicker({ id: 'pmcs-finance', suggestedName: name, types: [{ description: 'Excel workbook', accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } }] }); }
          catch (e) { if (e.name === 'AbortError') return; throw e; }
          const w = await h.createWritable(); await w.write(blob); await w.close(); toast(t('Saved')); return;
        }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      } catch (err) { toast(err.message, true); }
    };
    if (canUp) $('#ff').onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      $('#fr').innerHTML = `<p class="muted">${t('Reading…')}</p>`;
      try {
        const XLSX = await loadXLSX();
        const parsed = window.Finance.read(XLSX, XLSX.read(await file.arrayBuffer(), { type: 'array' }));
        try { e.target.value = ''; } catch (x) { /* the same file can be chosen again after a correction */ }
        // 2.44.2 (Amer 27-Dec): no date in Summary B5 → ask for it here instead of refusing the file
        if (!parsed.asOf) await new Promise(ok => {
          $('#fr').innerHTML = `<div class="field" style="margin-top:12px"><label>${t('These figures are up to which date?')}</label><input class="input" type="date" id="fasof"><div class="hint">${t('The date is missing in the file (Summary sheet, cell B5).')}</div></div><button class="btn block" id="fasok">${t('Continue')}</button>`;
          $('#fasok').onclick = () => { const v = $('#fasof').value; if (!v) return $('#fasof').focus(); parsed.asOf = v; parsed.summary.as_of = v; ok(); };
        });
        if (last?.as_of && parsed.asOf < last.as_of) throw new Error(t('This file is older than the last update ({d}).', { d: last.as_of }));
        $('#fr').innerHTML = `<div class="small muted" style="margin:10px 0 6px">${t('As of')} ${fmt(parsed.asOf)} · ${t('{n} payments in the register', { n: parsed.register.length })}</div>${finTable(window.Finance.paidNet(parsed).summary)}<p class="small muted" style="margin:8px 0 0">${t('Paid to date is shown without VAT: the certified amount of the payments received.')}</p>
          <button class="btn block" id="fconf" style="margin-top:14px">${t('Confirm and submit')}</button>`;
        $('#fconf').onclick = async () => {
          $('#fconf').disabled = true;
          try { await api.saveFinance(S.project.id, file, parsed); toast(t('Finance update submitted')); quiet(renderPayments); }
          catch (err) { $('#fconf').disabled = false; toast(err.message, true); }
        };
      } catch (err) { $('#fr').innerHTML = `<p class="err">${esc(err.message)}</p>`; }
    };
  }

  // ------------------------------------------------------------ PROGRESS
  const P = { view: 'period', area: '', level: '', disc: '', q: '' };
  async function renderProgress(keep) {
    if (!can('site_progress') && !can('view_progress')) return renderHome();
    const ro = !can('site_progress');
    if (!(keep === true && S.acts)) shell('Construction progress', `<div class="empty">${t('Loading…')}</div>`);
    const acts = await loadActs();
    const names = S.project.code_names || {};
    const td = today(), horizon = addDays(td, 7 * (S.project.lookahead_weeks || 3));
    const inPeriod = a => !a.done && (a.started || a.late || (a.bl_start && a.bl_start <= horizon));
    const inView = a => anyOf(P.view, k => k === 'late' ? a.late : k === 'done' ? a.done : k === 'period' ? inPeriod(a) : true);
    const base = acts.filter(inView);
    const cnt = (k, v) => base.filter(a => (a.codes || {})[k] === v).length;
    const vals = k => [...new Set(acts.map(a => (a.codes || {})[k]).filter(Boolean))].sort();
    const list = base.filter(a => anyOf(P.area, v => a.codes?.Area === v) && anyOf(P.level, v => a.codes?.['Location / Level'] === v)
      && anyOf(P.disc, v => a.codes?.Discipline === v) && evPass(P, (k, w) => k === 'start' ? inWin(a.entry?.act_start || a.act_start, w) : k === 'fin' ? inWin(a.entry?.act_finish || a.act_finish, w) : false) && (!P.q || (a.name + ' ' + a.activity_id).toLowerCase().includes(P.q.toLowerCase())))
      .sort((x, y) => (y.late - x.late) || (y.started - x.started) || String(x.bl_start).localeCompare(String(y.bl_start)));
    const views = [['period', 'This period', acts.filter(inPeriod).length], ['late', 'Overdue', acts.filter(a => a.late).length],
      ['done', 'Complete', acts.filter(a => a.done).length], ['all', 'All', acts.length]];
    const chipRow = (key, k, label) => `<div class="chips"><button class="chip ${isOn(P[key], '') ? 'on' : ''}" data-f="${key}" data-v="">${t(label)}</button>${vals(k).filter(v => cnt(k, v) || isOn(P[key], v)).map(v =>
      `<button class="chip ${isOn(P[key], v) ? 'on' : ''}" data-f="${key}" data-v="${esc(v)}">${esc(t((names[k] || {})[v] || v))}<span class="n">${cnt(k, v)}</span></button>`).join('')}</div>`;
    const filters = `<div class="filters" style="margin-bottom:12px">
        <div class="seg" style="margin:0">${views.map(([k, l, n]) => `<button class="${isOn(P.view, k) ? 'on' : ''}" data-view="${k}">${t(l)} ${n}</button>`).join('')}</div>
        ${fPanel(`${chipRow('area', 'Area', 'All areas')}${chipRow('level', 'Location / Level', 'All levels')}${chipRow('disc', 'Discipline', 'All disciplines')}
        ${whenRow(P, [['start', 'Started'], ['fin', 'Finished']], 'g')}`, list.length)}
        <input class="search" placeholder="${t('Search activity name or ID')}" value="${esc(P.q)}" id="q"></div>`;
    const body = list.length ? `<div class="list">${list.map(a => `
      <div class="item" data-id="${esc(a.activity_id)}">
        <div class="main"><div class="nm" dir="ltr">${esc(a.name)}</div>
          <div class="id" dir="ltr">${esc(a.activity_id)} · ${esc((names.Area || {})[a.codes?.Area] || a.codes?.Area || '')} · ${esc((names['Location / Level'] || {})[a.codes?.['Location / Level']] || '')}</div>
          <div class="meta">${t('Plan')} ${fmt(a.bl_start)} ${isAr() ? '←' : '→'} ${fmt(a.bl_finish)} ${a.late ? `<span class="badge late">${t(a.lateWhy)}</span>` : ''} ${a.entry ? (a.entry.review === 'returned' ? `<span class="badge late">${t('Returned by the planner')}</span>` : a.entry.review === 'approved' ? '' : `<span class="badge draft">${t('Submitted – awaiting approval')}</span>`) : ''}</div></div>
        <div class="right"><div class="pct">${a.pct}%</div><div class="bar"><i style="width:${a.pct}%"></i></div>
          <div class="small muted" style="margin-top:4px">${t(a.done ? 'Complete' : a.started ? 'In progress' : 'Not started')}</div></div>
      </div>`).join('')}</div>` : `<div class="empty">${t('No activities match these filters.')}</div>`;
    shell('Construction progress', `${ro ? `<p class="small" style="margin:0 0 8px"><span class="badge">${t('View only')}</span></p>` : ''}${filters}<p class="small muted" style="margin:0 0 10px">${t('{n} activities · data date {d}', { n: list.length, d: fmt(S.project.data_date) })}</p>${body}`);
    $$('[data-view]').forEach(b => b.onclick = () => { P.view = msel(P.view, b.dataset.view, 'period'); soft(renderProgress); });
    bindWhen(P, 'g', () => soft(renderProgress));
    $$('[data-f]').forEach(b => b.onclick = () => { P[b.dataset.f] = msel(P[b.dataset.f], b.dataset.v); soft(renderProgress); });
    const q = $('#q'); q.oninput = () => { clearTimeout(q._t); q._t = setTimeout(() => { P.q = q.value; renderProgress().then(() => { const n = $('#q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 350); };
    $$('.item[data-id]').forEach(el => el.onclick = () => (ro ? viewSheet : progressSheet)(acts.find(a => a.activity_id === el.dataset.id)));
  }

  function viewSheet(a) {
    const row = (k, v) => `<div class="kvrow"><span>${t(k)}</span><b>${v}</b></div>`;
    sheet(`<h2 dir="ltr" style="text-align:start">${esc(a.name)}</h2><div class="small muted" dir="ltr" style="text-align:start">${esc(a.activity_id)}</div>
      <div class="card" style="margin-top:12px">${row('Progress', a.pct + '%')}${row('Plan start', fmt(a.bl_start))}${row('Plan finish', fmt(a.bl_finish))}
      ${row('Actual start', fmt(a.act_start))}${row('Actual finish', fmt(a.act_finish))}${row('Duration', a.orig_dur + ' ' + t('d'))}</div>
      ${a.late ? `<p><span class="badge late">${t(a.lateWhy)}</span></p>` : ''}<p class="small muted">${t('View only')}</p>`);
  }
  function progressSheet(a) {
    const prevPct = a.pct, td = today(), e0 = a.entry || {};
    sheet(`
      <h2 dir="ltr" style="text-align:start">${esc(a.name)}</h2><div class="small muted" dir="ltr" style="text-align:start">${esc(a.activity_id)}</div>
      <div class="facts"><div><span>${t('Plan start')}</span><b>${fmt(a.bl_start)}</b></div><div><span>${t('Plan finish')}</span><b>${fmt(a.bl_finish)}</b></div><div><span>${t('Duration')}</span><b>${a.orig_dur} ${t('d')}</b></div></div>
      ${a.late ? `<p><span class="badge late">${t(a.lateWhy)}</span> <span class="small muted">${t('Overdue against plan – a remark is required.')}</span></p>` : ''}
      ${e0.review === 'returned' ? `<div class="warnline"><b>${t('Returned by the planner')}:</b> ${esc(e0.review_comment || '')}<br>${t('Correct the entry and submit it again.')}</div>` : ''}
      <form id="pf">
        <div class="field"><label>${t('Actual start')}</label><input class="input" type="date" name="as" max="${td}" value="${e0.act_start || a.act_start || ''}"></div>
        <div class="field"><label>${t('Progress')}</label>
          <div class="pct-row"><input type="range" min="0" max="100" step="5" name="pr" value="${a.pct}"><input class="input pct-box" type="number" min="0" max="100" name="pct" value="${a.pct}"></div>
          <div class="steps">${[0, 10, 25, 50, 75, 90, 100].map(v => `<button type="button" data-p="${v}">${v}%</button>`).join('')}</div>
          <div class="hint">${t('Last value: {p}%. Converted to remaining duration in P6 (Duration % type).', { p: prevPct })}</div></div>
        <div class="field" id="aff"><label>${t('Actual finish')}</label><input class="input" type="date" name="af" max="${td}" value="${e0.act_finish || a.act_finish || ''}"></div>
        <div class="field"><label>${t('Remark / constraint')}</label><textarea class="input" name="rm" placeholder="${t('e.g. waiting for steel delivery, consultant inspection pending…')}">${esc(e0.remark || '')}</textarea></div>
        <div class="err" id="perr"></div>
        <button class="btn block" style="margin-top:6px">${t('Submit for approval')}</button>
      </form>`, (el, close) => { el.guard = true;
      const f = $('#pf', el), pr = f.pr, pct = f.pct, aff = $('#aff', el);
      const sync = v => { pr.value = v; pct.value = v; aff.style.display = +v === 100 ? '' : 'none'; };
      sync(a.pct);
      pr.oninput = () => sync(pr.value); pct.oninput = () => sync(Math.max(0, Math.min(100, +pct.value || 0)));
      $$('[data-p]', el).forEach(b => b.onclick = () => sync(b.dataset.p));
      f.onsubmit = async ev => {
        ev.preventDefault();
        const v = +pct.value, as = f.as.value || null, af = v === 100 ? (f.af.value || null) : null, rm = f.rm.value.trim();
        const errs = [];
        if (v > 0 && !as) errs.push(t('Enter the actual start date (progress above 0%).'));
        if (v === 100 && !af) errs.push(t('Enter the actual finish date (100%).'));
        if (as && as > td) errs.push(t('Actual start cannot be in the future.'));
        if (af && af > td) errs.push(t('Actual finish cannot be in the future.'));
        if (as && af && af < as) errs.push(t('Actual finish is before actual start.'));
        if (v < prevPct && !rm) errs.push(t('Progress went down from {p}% – add a remark.', { p: prevPct }));
        if (a.late && !rm) errs.push(t('This activity is overdue against plan – add a remark (reason / constraint).'));
        if (v === prevPct && a.started && !a.done && !rm) errs.push(t('Progress has not moved since the last update – add a remark.'));
        if (errs.length) { const pe = $('#perr', el); pe.innerHTML = errs.map(esc).join('<br>'); pe.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        if (!await askCheck(progCheck(a, v, as, af))) return;
        try {
          await api.saveProgress({ project_id: S.project.id, activity_id: a.activity_id, pct: v, act_start: as, act_finish: af, remark: rm || null });
          S.acts = null; close(); toast(t('Submitted – the administrator will review it'));
          await quiet(renderProgress);   // stay at the same place in the list for the next activity
        } catch (err) { toast(err.message, true); }
      };
    });
  }

  // ------------------------------------------------------------ WEATHER for a site day (Open-Meteo, free, no key)
  const WX = { 0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Fog', 48: 'Fog', 51: 'Drizzle', 53: 'Drizzle', 55: 'Drizzle', 61: 'Rain', 63: 'Rain', 65: 'Heavy rain', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm' };
  // 2.16.0: site coordinates (projects.info lat / lon), gusts, and adverse-weather flags against the Abu Dhabi limits
  const WXL = () => ({ wind: +(S.project.info?.wx_wind ?? 38), rain: +(S.project.info?.wx_rain ?? 10) });   // km/h (Abu Dhabi directive: review work at height / lifting above 38 km/h); mm per day (Amer 17-Dec)
  async function wxFetch(from, to) {
    const info = S.project.info || {}, lat = info.lat ?? 24.45, lon = info.lon ?? 54.38, place = info.weather_place || 'Abu Dhabi';
    const cut = new Date(Date.now() - 80 * 864e5).toISOString().slice(0, 10), parts = [], out = {};
    if (from <= cut) parts.push(['archive-api', 'archive', from, to < cut ? to : cut]);
    if (to > cut) { const a = from > cut ? from : new Date(Date.parse(cut) + 864e5).toISOString().slice(0, 10); parts.push(['api', 'forecast', a, to]); }
    for (const [h, ep, a, b] of parts) {
      const j = await (await fetch(`https://${h}.open-meteo.com/v1/${ep}?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max&timezone=Asia%2FDubai&start_date=${a}&end_date=${b}`)).json(), d = j.daily;
      (d?.time || []).forEach((day, i) => { if (d.temperature_2m_max[i] === null) return;
        out[day] = { place, tmax: Math.round(d.temperature_2m_max[i]), tmin: Math.round(d.temperature_2m_min[i]), wind: Math.round(d.wind_speed_10m_max[i]), gust: d.wind_gusts_10m_max?.[i] == null ? null : Math.round(d.wind_gusts_10m_max[i]), rain: Math.round((d.precipitation_sum[i] || 0) * 10) / 10, code: d.weather_code[i], desc: WX[d.weather_code[i]] || '' }; });
    }
    return out;
  }
  async function weatherFor(day) {
    const k = 'wx2:' + S.project.id + ':' + (S.project.info?.lat ?? '') + ':' + day; try { const c = sessionStorage.getItem(k); if (c) return JSON.parse(c); } catch (e) {}
    try { const w = (await wxFetch(day, day))[day] || null; if (w) try { sessionStorage.setItem(k, JSON.stringify(w)); } catch (e) {} return w; } catch (e) { return null; }
  }
  const fillT = (x, o) => String(x).replace(/\{(\w+)\}/g, (_, k) => o?.[k] ?? '');
  const wxFlags = (w, tr = t) => { if (!w) return []; const L = WXL(), f = [];
    if (w.wind > L.wind) f.push(tr('High wind {w} km/h (limit {l})', { w: w.wind, l: L.wind }));
    if (w.rain >= L.rain) f.push(tr('Heavy rain {r} mm (limit {l} mm)', { r: w.rain, l: L.rain }));
    if (w.code >= 95) f.push(tr('Thunderstorm'));
    return f; };
  const wxFlagsEn = w => wxFlags(w, fillT);
  const IMPACT = { none: 'No impact on site', partial: 'Partial stoppage', full: 'Full stoppage' };
  const impTxt = (wi, tr = t) => wi?.impact ? tr(IMPACT[wi.impact]) + (wi.hours ? ' · ' + tr('{h} h lost', { h: wi.hours }) : '') + (wi.acts ? ' · ' + wi.acts : '') : '';

  // ------------------------------------------------------------ DAILY
  const D = { day: null, tab: 'labour' };
  async function renderDaily() {
    if (!can('daily') && !can('view_progress')) return renderHome();
    const ro = !can('daily');
    D.day = D.day || workDay();
    shell('Daily manpower & equipment', `<div class="empty">${t('Loading…')}</div>`);
    S.res = S.res || await api.resources(S.project.id);
    const cur = await api.daily(S.project.id, D.day);
    // copy from the last entered day: automatic for an empty day, or on request with the "Copy previous day" button
    const prev = D.copy || ((!ro && !cur.manpower.length && !cur.equipment.length) ? await api.lastDailyBefore(S.project.id, D.day) : null); D.copy = null;
    const src = prev || cur;
    const val = (arr, code, k) => (arr.find(r => r.resource_code === code) || {})[k] || 0;
    const lab = S.res.filter(r => r.kind === 'labour'), eq = S.res.filter(r => r.kind === 'equipment').slice();
    // equipment not in the P6 list: saved as "X:<name>", kept in the list on the next days and counted under its own name in the reports
    D.extra = D.extra || [];
    const extraCodes = [...new Set([...(src.equipment || []).map(r => r.resource_code).filter(c => c.startsWith('X:')), ...D.extra])];
    extraCodes.forEach(c => { if (!eq.some(r => r.code === c)) eq.push({ code: c, name: c.slice(2), extra: true }); });
    const offDow = new Date(D.day + 'T00:00:00Z').getUTCDay() || 7, isFri = !(await siteCal()).workdays.includes(offDow);
    // this report week (Monday – Sunday cut-off): average per working day that has an entry, as used in the reports
    const dow = new Date(D.day + 'T00:00:00Z').getUTCDay(), wkFrom = addDays(D.day, -((dow + 6) % 7)), wkTo = addDays(wkFrom, 6);
    const wk = await api.dailyRange(S.project.id, wkFrom, wkTo).catch(() => []);
    const byDay = {}; wk.forEach(r => { const d = byDay[r.day] = byDay[r.day] || { m: 0, s: 0 }; d.m += +r.mabani || 0; d.s += +r.subcontractor || 0; });
    const wd = Object.values(byDay).filter(d => d.m + d.s > 0), avg = k => wd.length ? Math.round(wd.reduce((a, d) => a + d[k], 0) / wd.length) : 0;
    const weekCard = `<div class="card flat" style="margin-bottom:12px"><div class="kvrow"><span>${t('This week')} <span class="small muted" dir="ltr">${fmt(wkFrom)} – ${fmt(wkTo)}</span></span><b>${wd.length ? t('{n} per day', { n: avg('m') + avg('s') }) : '–'}</b></div>
      ${wd.length ? `<div class="kvrow"><span>${t('Mabani / Subcontractor')}</span><b>${avg('m')} / ${avg('s')}</b></div><div class="small muted">${t('Average of {n} day(s) with manpower entered.', { n: wd.length })}</div>` : `<div class="small muted">${t('No manpower entered this week yet.')}</div>`}</div>`;
    const rowsL = lab.map(r => `<tr><td>${esc(t(r.name))}</td>
      <td><input class="num" inputmode="numeric" aria-label="${esc(r.name)} – ${t('Mabani')}" data-c="${esc(r.code)}" data-k="mabani" value="${val(src.manpower, r.code, 'mabani')}"></td>
      <td><input class="num" inputmode="numeric" aria-label="${esc(r.name)} – ${t('Sub')}" data-c="${esc(r.code)}" data-k="subcontractor" value="${val(src.manpower, r.code, 'subcontractor')}"></td>
      <td><span class="tot" data-t="${esc(r.code)}"></span></td></tr>`).join('');
    const rowsE = eq.map(r => `<tr><td>${esc(r.extra ? r.name : t(r.name))}${r.extra ? ` <span class="badge">${t('Not in list')}</span>` : ''}</td><td><input class="num" inputmode="numeric" aria-label="${esc(r.name)} – ${t('Qty')}" data-c="${esc(r.code)}" data-k="qty" value="${val(src.equipment, r.code, 'qty')}"></td></tr>`).join('');
    const note = isFri ? t(offDow === 5 ? 'Friday – non-working day on the site calendar' : 'Non-working day on the site calendar') : prev ? t('Pre-filled from {d} – check and save', { d: fmt(prev.day) }) : (cur.manpower.length ? `<span class="badge ok">${t('Saved')}</span>` : '');
    shell('Daily manpower & equipment', `
      <div class="two" style="margin-bottom:12px"><input class="input" type="date" id="day" aria-label="${t('Date')}" value="${D.day}" max="${today()}"><div class="small muted" style="align-self:center">${note}</div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:-4px 2px 10px"><div class="small muted" id="wx"></div>${!ro && !prev && !isFri ? `<button class="linkbtn" id="cpy" style="flex:none">${t('Copy previous day')}</button>` : ''}</div>
      ${weekCard}
      <div class="seg"><button data-tab="labour" class="${D.tab === 'labour' ? 'on' : ''}">${t('Manpower')}</button><button data-tab="equip" class="${D.tab === 'equip' ? 'on' : ''}">${t('Equipment')}</button></div>
      <div id="tl" class="${D.tab === 'labour' ? '' : 'hidden'}"><table class="grid-table"><thead><tr><th>${t('Trade')}</th><th>${t('Mabani')}</th><th>${t('Sub')}</th><th>${t('Total')}</th></tr></thead>
        <tbody>${rowsL}<tr class="total"><td>${t('Total')}</td><td id="tm"></td><td id="ts"></td><td id="tt"></td></tr></tbody></table></div>
      <div id="te" class="${D.tab === 'equip' ? '' : 'hidden'}"><table class="grid-table"><thead><tr><th>${t('Equipment')}</th><th>${t('Qty')}</th></tr></thead><tbody>${rowsE}</tbody></table>
        ${ro ? '' : `<div class="row2" style="margin-top:10px"><input class="input" id="xeq" maxlength="60" placeholder="${t('Equipment not in the list, e.g. Lighting tower')}"><button class="btn ghost" id="xadd" style="flex:none">${t('Add')}</button></div>
        <p class="small muted" style="margin:6px 0 0">${t('It stays in the list for the next days and is counted under its own name in the reports.')}</p>`}</div>
      <div style="height:84px"></div>
      ${ro ? `<p class="small muted" style="margin-top:10px">${t('View only – the site engineer enters the daily manpower.')}</p>` : `<div class="savebar"><div class="inner"><div class="small" style="flex:1"><b id="sum"></b></div><button class="btn" id="save">${t('Save day')}</button></div></div>`}`);
    if (ro) $$('main input.num').forEach(i => { i.readOnly = true; i.tabIndex = -1; });
    weatherFor(D.day).then(w => { if (w && $('#wx')) $('#wx').innerHTML = `${t('Weather')} (${esc(w.place)}): <b>${w.tmax}° / ${w.tmin}°C</b> · ${t('wind {w} km/h', { w: w.wind })}${w.gust != null ? ' · ' + t('gusts {g} km/h', { g: w.gust }) : ''}${w.rain ? ' · ' + t('rain {r} mm', { r: w.rain }) : ''}${w.desc ? ' · ' + t(w.desc) : ''}${wxFlags(w).map(f => ` <span class="badge bad">${esc(f)}</span>`).join('')} · <a href="#/weather">${t('Weather register')}</a>`; });
    const recalc = () => {
      let m = 0, s = 0;
      lab.forEach(r => {
        const a = +($(`[data-c="${r.code}"][data-k=mabani]`).value || 0), b = +($(`[data-c="${r.code}"][data-k=subcontractor]`).value || 0);
        m += a; s += b; $(`[data-t="${r.code}"]`).textContent = a + b || '–';
      });
      $('#tm').textContent = m; $('#ts').textContent = s; $('#tt').textContent = m + s;
      if ($('#sum')) $('#sum').textContent = t('{t} workers (Mabani {m} · Sub {s})', { t: m + s, m, s });
      $$('.num').forEach(i => i.classList.toggle('zero', !+i.value));
    };
    $$('.num').forEach(i => { i.onfocus = () => i.select(); i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 4); recalc(); }; });
    recalc();
    $('#day').onchange = e => { D.day = e.target.value; quiet(renderDaily); };
    if ($('#cpy')) $('#cpy').onclick = async () => { const p0 = await api.lastDailyBefore(S.project.id, D.day).catch(() => null);
      if (!p0 || (!p0.manpower.length && !p0.equipment.length)) return toast(t('No earlier day with entries.'), true);
      if (cur.manpower.length && !confirm(t('Replace the numbers on this day with {d}? Nothing is saved until you tap Save day.', { d: fmt(p0.day).replace(/[⁦⁩]/g, '') }))) return;
      D.copy = p0; quiet(renderDaily); };
    if ($('#xadd')) $('#xadd').onclick = () => {
      const n = $('#xeq').value.trim().replace(/\s+/g, ' '); if (!n) return;
      const same = eq.find(r => r.name.toLowerCase() === n.toLowerCase()); if (same) { toast(t('Already in the list: {n}', { n: same.name }), true); return; }
      D.extra.push('X:' + n); D.tab = 'equip'; quiet(renderDaily);
    };
    $$('[data-tab]').forEach(b => b.onclick = () => { D.tab = b.dataset.tab; $('#tl').classList.toggle('hidden', D.tab !== 'labour'); $('#te').classList.toggle('hidden', D.tab !== 'equip'); $$('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); });
    if ($('#save')) $('#save').onclick = async () => {
      const mp = lab.map(r => ({ resource_code: r.code, mabani: +$(`[data-c="${r.code}"][data-k=mabani]`).value || 0, subcontractor: +$(`[data-c="${r.code}"][data-k=subcontractor]`).value || 0 }));
      const eqp = eq.map(r => ({ resource_code: r.code, qty: +$(`[data-c="${r.code}"][data-k=qty]`).value || 0 }));
      if (!await askCheck(await manCheck(D.day, mp.reduce((s, r) => s + r.mabani + r.subcontractor, 0)))) return;
      try { await api.saveDaily(S.project.id, D.day, mp, eqp); toast(t('Saved for {d}', { d: fmt(D.day) })); quiet(renderDaily); } catch (err) { toast(err.message, true); }
    };
  }

  // ------------------------------------------------------------ PHOTOS
  async function shrink(file, max = 1600, q = 0.82) {
    const img = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, 'image/jpeg', q));
  }
  const photoSeg = on => isAdmin() ? `<div class="seg" style="margin-bottom:12px"><button class="${on === 'take' ? 'on' : ''}" onclick="location.hash='#/photos'">${t('Take photos')}</button><button class="${on === 'report' ? 'on' : ''}" onclick="location.hash='#/reportphotos'">${t('Report photos')}</button></div>` : '';
  async function renderPhotos(keep) {
    if (!can('photos')) return renderHome();
    S.memo = S.memo || {};
    if (!(keep === true && S.memo.photos)) { shell('Site photos', `<div class="empty">${t('Loading…')}</div>`); S.memo.photos = await api.photos(S.project.id, S.memo.photosAll); }
    const photos = S.memo.photos;
    const areas = Object.entries(photoAreas());
    const items = S.project.info?.closeout_items || ['Other'];
    const U = S.up = S.up || { purpose: 'progress' };
    const capHint = { progress: 'e.g. Pile caps formwork – Mosque', closeout: 'e.g. Membrane on pile caps PC-12 to PC-18 before PCC', safety: 'e.g. Barricade around pile cap pits', qaqc: 'e.g. Rebar inspection approved' }[U.purpose];
    shell('Site photos', `
      ${photoSeg('take')}
      <div class="card">
        <div class="field"><label>${t('Purpose')}</label><div class="chips">${PURPOSES.map(([k, l]) => `<button class="chip ${U.purpose === k ? 'on' : ''}" data-pu="${k}">${t(l)}</button>`).join('')}</div></div>
        ${U.purpose === 'closeout' ? `<div class="field"><label>${t('Closeout item')}</label><select class="input" id="item">${items.map(i => `<option ${U.item === i ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select></div>` : ''}
        ${U.purpose === 'qaqc' ? `<div class="field"><label>${t('Inspection ref. (WIR no.)')}</label><input class="input" id="item" dir="ltr" placeholder="${esc(S.project.code)}-WIR-STR-012" value="${esc(U.ref || '')}"></div>` : ''}
        <div class="field"><label>${t('Area')}</label><select class="input" id="area">${areas.map(([k, v]) => `<option value="${esc(k)}" ${U.area === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('Caption')}</label><input class="input" id="cap" placeholder="${t(capHint)}" value="${esc(U.cap || '')}"></div>
        <label class="drop" for="pf">${I.cam}<div><b>${t(U.pending?.length ? 'Add more photos' : 'Take or choose photos')}</b></div><div class="small muted">${t('Check them below, then tap Upload')}</div></label>
        <input type="file" id="pf" accept="image/*" multiple class="hidden">
        <div id="pend"></div>
      </div>
      <div class="section-h"><h2>${t('Recent')}</h2><span class="small muted">${t('{n} photos', { n: photos.length })}</span></div>
      ${photos.length ? (() => { const F = S.phf = S.phf || { area: '', purpose: '' };
        const pAreas = [...new Set(photos.map(p => p.area).filter(Boolean))], pUsed = PURPOSES.filter(([k]) => photos.some(p => purposeOf(p) === k));
        const fl = photos.filter(p => anyOf(F.area, a => p.area === a) && anyOf(F.purpose, u => purposeOf(p) === u));
        const chips = `${pUsed.length > 1 ? `<div class="chips" style="margin-bottom:6px"><button class="chip ${isOn(F.purpose, '') ? 'on' : ''}" data-fu="">${t('All purposes')}</button>${pUsed.map(([k, l]) => `<button class="chip ${isOn(F.purpose, k) ? 'on' : ''}" data-fu="${k}">${t(l)}</button>`).join('')}</div>` : ''}
          ${pAreas.length > 1 ? `<div class="chips" style="margin-bottom:10px"><button class="chip ${isOn(F.area, '') ? 'on' : ''}" data-fa="">${t('All')}</button>${pAreas.map(a => `<button class="chip ${isOn(F.area, a) ? 'on' : ''}" data-fa="${esc(a)}">${esc(areaLabel(a))}</button>`).join('')}</div>` : ''}`;
        const chipsP = chips.trim() ? fPanel(chips, fl.length) : '';
        const byD = {}; fl.forEach(p => (byD[p.taken_on] = byD[p.taken_on] || []).push(p));
        if (!fl.length) return chipsP + `<div class="empty">${t('Nothing in this filter.')}</div>`;
        return chipsP + 
dayAcc(byD, dd => `${PURPOSES.filter(([k]) => byD[dd].some(p => purposeOf(p) === k)).map(([k, l]) => { const g = byD[dd].filter(p => purposeOf(p) === k);
            return `<div class="galcat"><span class="pp-tag ${k}">${t(l)}</span> <span class="muted small">${g.length}</span></div><div class="photo-grid">${g.map(p => `<div class="ph" data-ph="${p.id}" style="cursor:pointer"><img src="${esc(p.url)}" loading="lazy" alt=""><span>${esc(p.item ? p.item + ' – ' : '')}${esc(p.caption || '')}</span></div>`).join('')}</div>`; }).join('')}`); })() : `<div class="empty">${t('No photos yet.')}</div>`}`);
    $$('[data-pu]').forEach(b => b.onclick = () => { U.purpose = b.dataset.pu; soft(renderPhotos); });
    $$('[data-fu]').forEach(b => b.onclick = () => { S.phf.purpose = msel(S.phf.purpose, b.dataset.fu); soft(renderPhotos); });
    $$('[data-fa]').forEach(b => b.onclick = () => { S.phf.area = msel(S.phf.area, b.dataset.fa); soft(renderPhotos); });
    if ($('#item')) $('#item').onchange = $('#item').oninput = () => { if (U.purpose === 'closeout') U.item = $('#item').value; else U.ref = $('#item').value; };
    $$('[data-ph]').forEach(el => el.onclick = () => photoSheet(photos.find(x => String(x.id) === el.dataset.ph), () => soft(renderPhotos), $$('[data-ph]').map(x => photos.find(y => String(y.id) === x.dataset.ph))));
    // photos wait here until "Upload" is tapped
    U.pending = U.pending || [];
    $('#area').onchange = e => { U.area = e.target.value; };
    $('#cap').oninput = e => { U.cap = e.target.value; };
    const drawPend = () => {
      const P = U.pending, el = $('#pend'); if (!el) return;
      el.innerHTML = P.length ? `<div class="pend-grid">${P.map((f, i) => `<div class="pg"><img src="${f.url}" alt=""><button class="x" data-x="${i}" aria-label="${t('Remove')}">×</button></div>`).join('')}</div>
        <div class="two" style="margin-top:10px"><button class="btn ghost" id="pclr">${t('Clear')}</button><button class="btn" id="pup">${t('Upload {n} photo(s)', { n: P.length })}</button></div><p class="small muted" id="pst" style="margin:6px 0 0"></p>` : '';
      $$('[data-x]', el).forEach(b => b.onclick = () => { const [f] = P.splice(+b.dataset.x, 1); URL.revokeObjectURL(f.url); drawPend(); });
      if (!P.length) return;
      $('#pclr').onclick = () => { P.forEach(f => URL.revokeObjectURL(f.url)); U.pending = []; soft(renderPhotos); };
      $('#pup').onclick = async () => {
        const area = $('#area').value, caption = $('#cap').value.trim(), item = $('#item')?.value.trim() || null;
        if (U.purpose === 'closeout' && !item) return toast(t('Choose the closeout item.'), true);
        $('#pup').disabled = $('#pclr').disabled = true; let n = 0;
        for (const [i, f] of P.entries()) {
          $('#pst').textContent = t('Uploading {a} of {b}…', { a: i + 1, b: P.length });
          // site photo: 2560 px high quality (kept in the archive) + a small preview for the lists
          try { const blob = await shrink(f.file, 2560, 0.9), thumb = await shrink(f.file, 480, 0.75); await api.uploadPhoto(S.project.id, blob, { area, caption: caption || null, taken_on: workDay(), purpose: U.purpose, item }, thumb); n++; f.done = true; } catch (err) { toast(err.message, true); }
        }
        const left = P.filter(f => !f.done); P.filter(f => f.done).forEach(f => URL.revokeObjectURL(f.url)); U.pending = left;
        if (n) { toast(t('{n} photo(s) uploaded', { n })); U.cap = ''; }
        quiet(renderPhotos);
      };
    };
    drawPend();
    $('#pf').onchange = e => { for (const f of e.target.files) U.pending.push({ file: f, url: URL.createObjectURL(f) }); e.target.value = ''; soft(renderPhotos); };
  }

  // ------------------------------------------------------------ ACCOUNT & SETTINGS
  function permSummary(a) { return a ? (a.perms || []).map(p => t(PERM_LABEL[p])).join(' · ') : ''; }
  function renderAccount() {
    const u = S.me;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const projRows = S.projects.map(p => { const a = accessFor(p.id); return `
      <div class="item" data-p="${p.id}"><div class="main"><div class="nm">${esc(p.code)} – ${esc(p.name)}</div>
        <div class="meta"><b>${esc(t(a?.preset || (isAdmin() ? 'Administrator' : '')))}</b>${a?.project_id === null ? ` · ${t('All projects')}` : ''}</div>
        <div class="meta small">${isAdmin() ? '' : permSummary(a)}</div></div>
        ${p.id === S.project?.id ? `<span class="badge ok">${t('Current')}</span>` : ''}</div>`; }).join('');
    const row = (k, v, ltr) => `<div class="kvrow"><span>${t(k)}</span><b ${ltr ? 'dir="ltr"' : ''}>${esc(v || '–')}</b></div>`;
    shell('Account', `
      <div class="card"><h3 class="card-h">${t('My details')}</h3>
        ${row('Employee ID', u.employee_id, true)}${row('Name', isAr() && u.full_name_ar ? u.full_name_ar : u.full_name)}${row('Designation', tp('job', u.designation || ''))}${row('Department', t(u.department || ''))}${row('Work email', u.email, true)}</div>
      <div class="card"><h3 class="card-h">${t('Email signature')}</h3>
        <p class="small muted" style="margin:0 0 8px">${t('Added at the end of emails the app prepares for you (e.g. daily reports to the consultant).')}</p>
        ${u.email_sig ? `<img src="${esc(u.email_sig)}" alt="" style="max-width:100%;border:1px solid var(--line,#ddd);border-radius:6px;margin-bottom:8px">` : ''}
        <div class="${u.email_sig ? 'two' : ''}"><label class="btn ghost block" style="margin:0">${u.email_sig ? t('Replace') : t('Upload signature image')}<input type="file" id="esig" accept="image/*" hidden></label>${u.email_sig ? `<button class="btn ghost block" id="esigx">${t('Remove')}</button>` : ''}</div></div>
      <div class="section-h"><h2>${t('My projects')}</h2></div>
      <div class="list" style="margin-bottom:14px">${projRows}</div>
      ${isAdmin() ? `<button class="btn ghost block mb" id="addproj">+ ${t('Add project')}</button>` : ''}
      <button class="btn ghost block mb" id="lang">${isAr() ? 'English' : 'العربية'}</button>
      <button class="btn ghost block mb" id="cpw">${t('Change password')}</button>
      <button class="btn ghost block mb" onclick="location.hash='#/settings'">${t('Settings')}</button>
      ${isAdmin() ? `<button class="btn ghost block mb" onclick="location.hash='#/admin/users'">${t('Users & permissions')}</button>` : ''}
      <button class="btn ghost block mb" onclick="location.hash='#/problems'">${t('Reported problems')}</button>
      <a class="btn ghost block mb" href="mailto:${esc(CFG.adminEmail || '')}?subject=${encodeURIComponent('MABANI Project Control')}">${t('Contact administrator')}</a>
      ${!standalone ? `<div class="card flat"><h3>${t('Install on this device')}</h3><p class="small muted" style="margin:6px 0 0">${/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? `${t('iPhone: open in Safari → Share → Add to Home Screen.')}<br>${t('Android: open in Chrome → ⋮ menu → Install app.')}` : t('Laptop / PC: in Chrome or Edge, click the install icon at the right of the address bar → Install. Then right-click the PMCS icon on the taskbar → Pin to taskbar.')}</p></div>` : ''}
      <button class="btn dark block" id="so">${t('Sign out')}</button>
      <p class="small muted" style="text-align:center;margin-top:14px">${t('Last sign-in')}: ${u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–'} · ${t('Version')} ${CFG.version}</p>`);
    $$('.item[data-p]').forEach(r => r.onclick = () => { if (r.dataset.p !== S.project?.id) openProject(S.projects.find(p => p.id === r.dataset.p)); });
    if ($('#addproj')) $('#addproj').onclick = () => projectSheet(null);
    bindLang(renderAccount);
    $('#esig').onchange = async e => { const f = e.target.files[0]; if (!f) return;
      try { const img = await createImageBitmap(f), w = Math.min(650, img.width), c = document.createElement('canvas'); c.width = w; c.height = Math.round(img.height * w / img.width);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL('image/jpeg', 0.8); await api.updateMe({ email_sig: url }); S.me.email_sig = url; toast(t('Saved')); renderAccount(); } catch (err) { toast(err.message, true); } };
    if ($('#esigx')) $('#esigx').onclick = async () => { try { await api.updateMe({ email_sig: null }); S.me.email_sig = null; renderAccount(); } catch (err) { toast(err.message, true); } };
    $('#cpw').onclick = () => { const [html, bind] = passwordForm('Change password', null, () => document.querySelector('.sheet-bg')?.remove()); sheet(html, el => bind(el)); };
    $('#so').onclick = async () => { await api.signOut(); S.me = null; location.hash = ''; boot(); };
  }
  // ---------------------------------------------------------- phone notifications (Web Push)
  const b64u = k => { const p = '='.repeat((4 - k.length % 4) % 4); const r = atob((k + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  async function currentSub() { if (!pushSupported()) return null; const r = await navigator.serviceWorker.getRegistration(); return r ? r.pushManager.getSubscription() : null; }
  async function enablePush() {
    if (!pushSupported()) throw new Error(isIOS() && !standalone() ? t('On iPhone, first add the app to the Home Screen (Share › Add to Home Screen), open it from there, then turn this on.') : t('This browser does not support notifications.'));
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error(t('Notifications are blocked for this app. Allow them in the phone or browser settings, then try again.'));
    const key = await api.pushKey(); if (!key) throw new Error(t('Notifications are not set up on the server yet.'));
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey) { const a = new Uint8Array(sub.options.applicationServerKey), b = b64u(key); if (a.length !== b.length || a.some((x, i) => x !== b[i])) { await sub.unsubscribe(); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) });
    await api.savePushSub(sub);
  }
  async function disablePush() { const sub = await currentSub(); if (sub) { await api.deletePushSub(sub.endpoint).catch(() => {}); await sub.unsubscribe().catch(() => {}); } }

  async function renderSettings() {
    const st = S.me.settings || {};
    const sub = await currentSub().catch(() => null);
    const on = !!sub && Notification.permission === 'granted';
    const note = !pushSupported() ? (isIOS() && !standalone() ? t('On iPhone, first add the app to the Home Screen (Share › Add to Home Screen), open it from there, then turn this on.') : t('This browser does not support notifications.'))
      : Notification.permission === 'denied' ? t('Notifications are blocked for this app. Allow them in the phone or browser settings, then try again.') : '';
    shell('Settings', `
      <div class="card">
        <label class="switch-row"><div><b>${t('Notifications on this device')}</b><div class="small muted">${t('An alert on this phone or computer when someone updates the project, even when the app is closed.')}</div></div><input type="checkbox" id="s1" ${on ? 'checked' : ''}></label>
        ${note ? `<div class="warnline" style="margin-top:8px">${note}</div>` : ''}
        <div class="field" style="margin-top:12px"><label>${t('Send me')}</label><select class="input" id="s4">
          <option value="all" ${st.push_scope !== 'key' ? 'selected' : ''}>${t('All project updates')}</option>
          <option value="key" ${st.push_scope === 'key' ? 'selected' : ''}>${t('Reports, approvals, logs and finance only')}</option></select></div>
        <p class="small muted" style="margin:8px 0 0">${t('Turn this on separately on each phone or computer you use. Your own updates do not send you an alert.')}</p>
      </div>
      <button class="btn block" id="ss">${t('Save')}</button>
      ${on ? `<button class="btn ghost block" id="tst" style="margin-top:10px">${t('Send a test alert to this device')}</button>` : ''}`, { back: true });
    $('#ss').onclick = async () => {
      const btn = $('#ss'); btn.disabled = true;
      try {
        const want = $('#s1').checked;
        if (want && !on) await enablePush(); else if (!want && on) await disablePush();
        const settings = { ...st, push: want, push_scope: $('#s4').value };
        await api.updateMe({ settings }); S.me.settings = settings; toast(t('Settings saved')); renderSettings();
      } catch (err) { toast(err.message, true); btn.disabled = false; }
    };
    if ($('#tst')) $('#tst').onclick = async () => {
      const reg = await navigator.serviceWorker.ready;
      reg.showNotification('MABANI PMCS', { body: t('Notifications are working on this device.'), icon: 'img/icon-192.png' });
    };
  }

  // ------------------------------------------------------------ ADMIN: USERS & PERMISSIONS
  async function renderUsers() {
    if (!isAdmin()) return renderHome();
    shell('Users & permissions', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const [users, act] = await Promise.all([api.users(), api.lastActive ? api.lastActive().catch(() => []) : []]);
    const seen = {}; (act || []).forEach(r => seen[r.user_id] = r.last_active);
    const ago = d => { if (!d) return t('Never used the app'); const h = (Date.now() - new Date(d)) / 36e5; return t('Last active {d}', { d: h < 1 ? t('within the hour') : h < 24 ? t('{n} h ago', { n: Math.round(h) }) : fmt(String(d).slice(0, 10)) }); };
    const projName = id => id === null ? t('All projects') : (S.projects.find(p => p.id === id)?.code || '?');
    shell('Users & permissions', `
      <p class="small muted" style="margin-top:0">${t('Accounts are created here. Each person receives a temporary password and sets his own at first sign-in.')}</p>
      <button class="btn block mb" id="add">+ ${t('Add user')}</button>
      <div class="list">${users.map(u => `<div class="item" data-u="${u.id}"><div class="main">
        <div class="nm">${esc(displayName(u))} ${u.status === 'inactive' ? `<span class="badge late">${t('Inactive')}</span>` : ''}</div>
        <div class="id">${esc(tp('job', u.designation || ''))} · <span dir="ltr">${esc(u.email || '')}</span></div>
        ${act?.length ? `<div class="meta" style="${seen[u.id] ? '' : 'color:var(--late)'}">${ago(seen[u.id])}</div>` : ''}
        <div class="meta">${u.is_admin ? `<b>${t('Administrator')}</b>` : (u.access || []).length ? (u.access || []).map(a => `${esc(projName(a.project_id))}: ${esc(t(a.preset || 'Custom'))}`).join(' · ') : t('No access yet')}</div></div>${I.chev}</div>`).join('')}</div>`, { back: true });
    $('#add').onclick = () => userSheet(null);
    $$('.item[data-u]').forEach(r => r.onclick = () => userSheet(users.find(u => u.id === r.dataset.u)));
  }

  function userSheet(u) {
    const isNew = !u; u = u || { language: 'en', status: 'active', access: [] };
    let access = (u.access || []).map(a => ({ project_id: a.project_id, preset: a.preset || 'Custom', perms: [...(a.perms || [])] }));
    if (!access.length) access.push({ project_id: S.project?.id || null, preset: 'Project Manager', perms: window.PRESETS['Project Manager'].slice() });
    const f = (name, label, val, attrs = '') => `<div class="field"><label>${t(label)}</label><input class="input" name="${name}" value="${esc(val || '')}" ${attrs}></div>`;
    const accHtml = () => access.map((a, i) => `<div class="acc card flat" data-i="${i}">
        <div class="two"><div class="field"><label>${t('Project')}</label><select class="input" data-k="project_id">
          <option value="" ${a.project_id === null ? 'selected' : ''}>${t('All projects')}</option>
          ${S.projects.map(p => `<option value="${p.id}" ${a.project_id === p.id ? 'selected' : ''}>${esc(p.code)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('Preset')}</label><select class="input" data-k="preset">
          ${[...Object.keys(window.PRESETS), 'Custom'].map(k => `<option value="${k}" ${a.preset === k ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></div></div>
        <div class="perm-grid">${window.PERMS.map(p => `<label class="perm"><input type="checkbox" data-p="${p}" ${a.perms.includes(p) ? 'checked' : ''}><span>${t(PERM_LABEL[p])}</span></label>`).join('')}</div>
        ${access.length > 1 ? `<button type="button" class="btn ghost small" data-rm="${i}">${t('Remove')}</button>` : ''}</div>`).join('');
    sheet(`<h2>${t(isNew ? 'Add user' : 'Edit user')}</h2>
      <form id="uf" style="margin-top:12px">
        ${f('employee_id', 'Employee ID', u.employee_id, 'dir="ltr"')}
        ${f('full_name', 'Full name (English)', u.full_name, 'dir="ltr" required')}
        ${f('full_name_ar', 'Full name (Arabic)', u.full_name_ar, 'dir="rtl"')}
        <div class="two">${f('known_as', 'Known as', u.known_as)}${f('designation', 'Designation', u.designation)}</div>
        <div class="two">${f('department', 'Department', u.department)}${f('mobile', 'Mobile', u.mobile, 'dir="ltr" inputmode="tel"')}</div>
        ${f('email', 'Work email', u.email, `dir="ltr" type="email" required ${isNew ? '' : 'disabled'}`)}
        <div class="two"><div class="field"><label>${t('Language')}</label><select class="input" name="language"><option value="en" ${u.language !== 'ar' ? 'selected' : ''}>English</option><option value="ar" ${u.language === 'ar' ? 'selected' : ''}>العربية</option></select></div>
          <div class="field"><label>${t('Status')}</label><select class="input" name="status"><option value="active">${t('Active')}</option><option value="inactive" ${u.status === 'inactive' ? 'selected' : ''}>${t('Inactive')}</option></select></div></div>
        <div class="section-h"><h2>${t('Project access')}</h2></div>
        <div id="accs">${u.is_admin ? `<div class="card flat"><b>${t('Administrator')}</b> – ${t('All projects')}</div>` : accHtml()}</div>
        ${u.is_admin ? '' : `<button type="button" class="btn ghost block small mb" id="addacc">+ ${t('Add another project')}</button>`}
        <div class="err" id="ue"></div>
        <button class="btn block">${t(isNew ? 'Create account' : 'Save changes')}</button>
        ${isNew ? '' : `<button type="button" class="btn ghost block" id="rpw" style="margin-top:10px">${t('Reset password')}</button>`}
      </form>`, (el, close) => { el.guard = true;
      const bindAcc = () => {
        $$('.acc', el).forEach(box => {
          const i = +box.dataset.i;
          $('[data-k=project_id]', box).onchange = e => access[i].project_id = e.target.value || null;
          $('[data-k=preset]', box).onchange = e => { access[i].preset = e.target.value; if (window.PRESETS[e.target.value]) access[i].perms = window.PRESETS[e.target.value].slice(); redraw(); };
          $$('[data-p]', box).forEach(c => c.onchange = () => {
            const set = new Set(access[i].perms); c.checked ? set.add(c.dataset.p) : set.delete(c.dataset.p);
            access[i].perms = window.PERMS.filter(p => set.has(p));
            const match = Object.entries(window.PRESETS).find(([, v]) => v.length === access[i].perms.length && v.every(p => set.has(p)));
            access[i].preset = match ? match[0] : 'Custom'; $('[data-k=preset]', box).value = access[i].preset;
          });
          const rm = $('[data-rm]', box); if (rm) rm.onclick = () => { access.splice(i, 1); redraw(); };
        });
      };
      const redraw = () => { if (!u.is_admin) { $('#accs', el).innerHTML = accHtml(); bindAcc(); } };
      bindAcc();
      const add = $('#addacc', el); if (add) add.onclick = () => { access.push({ project_id: null, preset: 'Management', perms: window.PRESETS.Management.slice() }); redraw(); };
      const rpw = $('#rpw', el); if (rpw) rpw.onclick = async () => { try { const r = await api.resetUserPassword(u.id); close(); showTempPassword(u.known_as || u.full_name, r.tempPassword); } catch (err) { toast(err.message, true); } };
      $('#uf', el).onsubmit = async ev => {
        ev.preventDefault(); const fd = new FormData(ev.target);
        const profile = Object.fromEntries(['employee_id', 'full_name', 'full_name_ar', 'known_as', 'designation', 'department', 'mobile', 'language', 'status'].map(k => [k, (fd.get(k) || '').trim() || null]));
        const keys = access.map(a => a.project_id ?? 'ALL');
        if (new Set(keys).size !== keys.length) return $('#ue', el).textContent = 'Each project only once.';
        try {
          if (isNew) { const r = await api.createUser(profile, fd.get('email').trim(), access); close(); if (r.tempPassword) showTempPassword(profile.known_as || profile.full_name, r.tempPassword); else toast(t('Account created')); }
          else { await api.updateUser(u.id, profile, u.is_admin ? undefined : access); close(); toast(t('Saved')); }
          renderUsers();
        } catch (err) { $('#ue', el).textContent = err.message; }
      };
    });
  }
  function showTempPassword(name, pw) {
    sheet(`<h2>${t('Temporary password')}</h2><p class="muted small">${t('Give this password to {n}. They will be asked to choose their own password at first sign-in.', { n: esc(name) })}</p>
      <div class="pw-box" dir="ltr">${esc(pw)}</div><button class="btn block" id="cp">${t('Copy')}</button>`, (el) => {
      $('#cp', el).onclick = async () => { try { await navigator.clipboard.writeText(pw); toast(t('Copied')); } catch (e) {} };
    });
  }

  // ------------------------------------------------------------ PLAN SET-UP: planned manpower (dashboard workbook) and planned equipment (Baseline Rev.01, sheet Equipment)
  async function renderPlanBox() {
    const box = $('#planbox'); if (!box) return;
    const row = await api.dashSetup(S.project.id).catch(() => null), su = row?.data; if (!$('#planbox')) return;
    const MN = m => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m.slice(5, 7) - 1] + '-' + m.slice(2, 4);
    const mp = su?.manpower_plan || [], E = su?.equipment_plan;
    const tbl = (hd, cells) => `<div style="overflow-x:auto"><table class="grid-table"><thead><tr>${hd.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody><tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr></tbody></table></div>`;
    box.innerHTML = `<div class="section-h" style="margin-top:22px"><h2>${t('Planned manpower and equipment')}</h2></div>
      <div class="card"><b>${t('Planned manpower')}</b><p class="small muted" style="margin:4px 0 8px">${t('From the dashboard workbook (Input › Monthly data, Baseline Rev.01 histogram). Updated each time the dashboard is published.')}</p>
        ${mp.length ? tbl([t('Month'), ...mp.map(x => MN(x[0]))], [t('Avg daily'), ...mp.map(x => x[1])]) : `<p class="small muted">${t('Not loaded yet.')}</p>`}</div>
      <div class="card"><b>${t('Planned equipment')}</b><p class="small muted" style="margin:4px 0 8px">${t('From the Baseline Supporting Data Rev.01, sheet Equipment (maximum units per month). The reports and the equipment histogram read it from here.')}</p>
        ${E ? tbl([t('Month'), ...E.months.map(MN)], [t('Total units'), ...E.months.map(m => E.total[m] ?? 0)]) + `<p class="small muted" style="margin:6px 0 0">${E.items.length} ${t('items')}</p>` : `<p class="small muted">${t('Not loaded yet.')}</p>`}
        ${isAdmin() || can('review') ? `<label class="drop" for="eqf" style="margin-top:10px;padding:10px">${I.upload}<div class="small"><b>${t('Load from Baseline Supporting Data (.xlsx)')}</b></div></label><input type="file" id="eqf" accept=".xlsx,.xlsm" class="hidden">` : ''}</div>`;
    if ($('#eqf')) $('#eqf').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        if (!su) throw new Error(t('The plan set-up is missing. Publish the dashboard workbook once (Programme (P6) page).'));
        const XLSX = await loadXLSX(); const ep = window.Registers.equipmentPlan(XLSX, XLSX.read(await f.arrayBuffer(), { type: 'array' }));
        ep.source = f.name; await api.saveDashSetup(S.project.id, { ...su, equipment_plan: ep }); toast(t('Saved')); renderPlanBox();
      } catch (err) { toast(err.message, true); }
    };
  }

  // ------------------------------------------------------------ ADMIN: IMPORT
  async function renderImport() {
    if (!isAdmin()) return renderHome();
    shell('Programme (P6 import)', `
      <div class="section-h"><h2>${t('P6 programme (XER)')}</h2></div>
      <div class="card"><h2 style="margin-top:0">${t('P6 programme')}</h2><div id="pst" class="small muted">${t('Loading…')}</div>
      <div class="seg" style="margin:12px 0"><button class="chip on" data-m="update">${t('P6 update')}</button><button class="chip" data-m="baseline">${t('Baseline programme')}</button></div>
      <p class="small muted" id="mdesc"></p>
      <label class="drop" for="xf">${I.upload}<div><b>${t('Choose XER file')}</b></div><div class="small muted" id="xhint"></div></label>
      <input type="file" id="xf" accept=".xer" class="hidden"></div><div id="xr"></div>
      <div id="dashbox"><div class="section-h" style="margin-top:22px"><h2>${t('Issued reports – separate from P6')}</h2></div>
      <div class="card"><h2 style="margin-top:0">${t('Dashboard workbook for the next report')}</h2><p class="small muted" style="margin-top:0">${t('The app fills the last issued dashboard with the latest P6 export (same as macro "0. Import P6"), the data date and this week’s manpower from Daily. All formulas and macros stay as they are. Open it in Excel, then: photos, issues, "Save to log", "Export PDF", and upload it below.')}</p>
      <div id="dwst" class="small muted">${t('Loading…')}</div><button class="btn block" id="dwgo" style="margin-top:10px" disabled>${t('Prepare the dashboard workbook')}</button></div>
      <div class="card"><h2 style="margin-top:0">${t('Overview – issued reports')}</h2><p class="small muted" style="margin-top:0">${t('Upload the Progress Dashboard workbook after "Save to log". Every row of its Log sheet becomes an issued report in the app (existing dates are updated).')}</p>
      <label class="drop" for="df">${I.upload}<div><b>${t('Choose Progress Dashboard (.xlsm)')}</b></div><div class="small muted">${esc(S.project.code)} - ${esc((S.project.name || '').split(' with ')[0])} - Progress Dashboard.xlsm</div></label>
      <input type="file" id="df" accept=".xlsm,.xlsx" class="hidden">
      <label class="drop" for="dpf" style="margin-top:8px;padding:10px">${I.upload}<div class="small"><b id="dpfn">${t('Issued PDF of the latest report (optional)')}</b></div></label><input type="file" id="dpf" accept=".pdf" class="hidden">
      <div id="dr"></div></div></div><div id="planbox"></div>`, { back: true });
    prepDashWorkbook(); renderPlanBox();
    let issuedPdf = null; $('#dpf').onchange = e => { issuedPdf = e.target.files[0] || null; $('#dpfn').textContent = issuedPdf ? issuedPdf.name : t('Issued PDF of the latest report (optional)'); };
    $('#df').onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      $('#dr').innerHTML = `<p class="muted">${t('Reading…')}</p>`;
      try {
        if (!window.XLSX) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'js/vendor/xlsx.mini.min.js'; sc.onload = ok; sc.onerror = () => no(new Error('Could not load the Excel reader.')); document.head.appendChild(sc); });
        const buf = await file.arrayBuffer();
        const wb = window.XLSX.read(buf, { type: 'array' });
        const { snapshots, curve, input } = window.DashLog.fromWorkbook(window.XLSX, wb);
        const pics = await window.XlsxMedia.sitePhotos(buf).catch(() => []);
        if (!snapshots.length) throw new Error(t('No saved reports found in the Log sheet.'));
        const last = snapshots[snapshots.length - 1];
        $('#dr').innerHTML = `<div class="kv" style="margin:10px 0"><span>${t('Reports found')}</span><b>${snapshots.length}</b><span>${t('Latest')}</span><b>${esc(last.report_type)} ${esc(last.report_no)} · ${fmt(last.data_date)}</b>
          <span>${t('Planned / actual')}</span><b>${pctTxt(last.data.planned)} / ${pctTxt(last.data.actual)}</b>
          <span>${t('Site photos')}</span><b>${pics.length ? t('{n} photos for {d}', { n: pics.length, d: fmt(input.data_date) }) : '–'}</b></div><button class="btn block" id="dsave">${t('Publish to Overview')}</button><p class="small muted" id="dstep"></p>`;
        $('#dsave').onclick = async () => {
          $('#dsave').disabled = true;
          try { const n = await api.saveReports(S.project.id, snapshots); await api.saveCurve(S.project.id, curve);
            try { const ns0 = window.DashCalc.setupFromWorkbook(window.XLSX, wb), old = await api.dashSetup(S.project.id).catch(() => null);
              if (old?.data?.equipment_plan) ns0.equipment_plan = old.data.equipment_plan;
              await api.saveDashSetup(S.project.id, ns0); } catch (e) { console.warn('dashboard set-up', e); }
            if (input.frames?.length) { await api.saveFrames(S.project.id, input.frames); S.project.info = { ...(S.project.info || {}), photo_frames: input.frames }; } S.reports = null; S.curve = null;
            const snap = snapshots.find(x => x.data_date === input.data_date && x.report_type === 'Weekly') || snapshots.find(x => x.data_date === input.data_date);
            if (pics.length && snap) for (const [i, ph] of pics.entries()) {
              $('#dstep').textContent = t('Uploading {a} of {b}…', { a: i + 1, b: pics.length });
              const meta = (snap.data.photos || [])[ph.slot - 1] || {};
              await api.saveReportPhoto(S.project.id, input.data_date, ph.slot, await shrink(ph.blob, 1600), { area: meta.area || null, caption: meta.caption || null, taken_on: meta.date || input.data_date });
            }
            // keep the workbook as issued (all formulas and macros) and the PDF with the report(s) of this data date
            const fresh = await api.reports(S.project.id), mine = fresh.filter(r => r.data_date === input.data_date), main = mine.find(r => r.report_type === 'Weekly') || mine[0];
            if (main) { $('#dstep').textContent = t('Keeping the workbook…');
              await api.saveIssuedFile(S.project.id, mine.map(r => r.id), 'xlsm', file, issuedName(main, file.name.toLowerCase().endsWith('.xlsx') ? 'xlsx' : 'xlsm'));
              if (issuedPdf) await api.saveIssuedFile(S.project.id, mine.map(r => r.id), 'pdf', issuedPdf, issuedName(main, 'pdf')); }
            S.reports = null; toast(t('{n} reports published', { n })); location.hash = '#/overview'; }
          catch (err) { $('#dsave').disabled = false; toast(err.message, true); }
        };
      } catch (err) { $('#dr').innerHTML = `<p class="err">${esc(err.message)}</p>`; }
    };
    const st = await api.programmeStatus(S.project.id).catch(() => ({ activities: 0, dataDate: null }));
    let mode = st.activities ? 'update' : 'baseline';
    $('#pst').innerHTML = st.activities ? t('Loaded: {n} activities · data date {d}', { n: st.activities, d: fmt(st.dataDate) }) : `<b class="err">${t('No programme loaded yet – load the baseline first.')}</b>`;
    const setMode = m => { mode = m; $$('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      $('#mdesc').textContent = m === 'baseline' ? t('Baseline: activity list, baseline dates, calendars, trades and equipment, logic. Use once per project, or for a new approved baseline revision.') : t('P6 update: actual start/finish, remaining duration and status from the latest updated P6 programme. Baseline dates are never changed.');
      $('#xhint').textContent = m === 'baseline' ? t('e.g. {f}', { f: `${esc(S.project.code)} - Baseline Programme Rev.01.xer` }) : t('The latest P6 update XER, e.g. {f}', { f: `${esc(S.project.code)} - Updated Programme - <cut-off date>.xer` }); $('#xr').innerHTML = ''; $('#xf').value = ''; $('#dashbox').classList.toggle('hidden', m === 'baseline'); };
    $$('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m)); setMode(mode);
    $('#xf').onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      let prog; try { prog = window.XER.programmeFromXER(await file.text()); } catch (err) { return toast(err.message, true); }
      const byKind = {}; prog.activities.forEach(a => byKind[a.kind] = (byKind[a.kind] || 0) + 1);
      const withActual = prog.activities.filter(a => a.act_start).length;
      let warn = prog.projectCode && !prog.projectCode.startsWith(S.project.code) ? `<p class="err">P6 project code "${esc(prog.projectCode)}" does not start with ${esc(S.project.code)} – check you chose the right file.</p>` : '';
      if (warn) { $('#xr').innerHTML = `<div class="card"><h2 dir="ltr">${esc(file.name)}</h2>${warn}<p class="small muted">${t('This file belongs to another project. It was not loaded.')}</p></div>`; return; }   // 2.44.0
      let upd = null;
      if (mode === 'baseline') {
        if (withActual > prog.activities.length * 0.05) warn += `<p class="err">${t('{n} activities have actual dates – this looks like a P6 update, not a baseline.', { n: withActual })}</p>`;
        if (st.activities) warn += `<p class="err">${t('A programme is already loaded. Loading a baseline replaces the baseline dates of all activities.')}</p>`;
      } else {
        if (!st.activities) { $('#xr').innerHTML = `<div class="card"><p class="err">${t('Load the baseline programme first.')}</p></div>`; return; }
        const have = new Set(await api.activityIds(S.project.id));
        const unmatched = prog.activities.filter(a => !have.has(a.activity_id)).map(a => a.activity_id);
        upd = { matched: prog.activities.length - unmatched.length, unmatched };
        if (st.dataDate && prog.dataDate && prog.dataDate < st.dataDate) warn += `<p class="err">${t('Data date {a} is earlier than the one already loaded ({b}).', { a: fmt(prog.dataDate), b: fmt(st.dataDate) })}</p>`;
        if (!withActual) warn += `<p class="err">${t('No activity has an actual date – this looks like a baseline, not an update.')}</p>`;
        if (unmatched.length) warn += `<p class="err">${t('{n} activity IDs are not in the loaded baseline and will be skipped:', { n: unmatched.length })} <span dir="ltr">${esc(unmatched.slice(0, 15).join(', '))}${unmatched.length > 15 ? ' …' : ''}</span></p>`;
      }
      if (mode === 'update') {
        const cnt = s2 => prog.activities.filter(a => a.status === s2).length;
        $('#xr').innerHTML = `<div class="card" dir="ltr"><h2>${esc(file.name)}</h2>${warn}<div class="kv" style="margin-top:10px"><span>P6 project</span><b>${esc(prog.projectCode || '–')}</b><span>Data date</span><b>${fmt(prog.dataDate)}</b>
          <span>Complete</span><b>${cnt('Complete')}</b><span>In progress</span><b>${cnt('In Progress')}</b><span>Not started</span><b>${cnt('Not Started')}</b><span>Matched IDs</span><b>${upd.matched}</b><span>Unmatched IDs</span><b>${upd.unmatched.length}</b></div>
          <button class="btn block" id="load" style="margin-top:16px">${t('Load P6 update')}</button><p class="small muted" id="step"></p></div>`;
        $('#load').onclick = async () => {
          $('#load').disabled = true;
          try { const r = await api.importProgramme(S.project.id, prog, s2 => $('#step').textContent = s2 + '…', 'update'); await api.saveP6Export(S.project.id, file, prog.dataDate); if (api.p6ForecastPut) await api.p6ForecastPut(S.project.id, { dataDate: prog.dataDate, act: prog.forecast }).catch(e => console.warn('forecast', e)); RV.pid = null; RV.xer = null; prepDashWorkbook(); $('#step').textContent = t('{n} activities updated.', { n: r.updated }) + ' ' + t('The file is kept for Review & approve.'); S.acts = null; toast(t('P6 update loaded')); }
          catch (err) { toast(err.message, true); $('#load').disabled = false; }
        };
        return;
      }
      $('#xr').innerHTML = `<div class="card" dir="ltr"><h2>${esc(file.name)}</h2>${warn}
        <div class="kv" style="margin-top:10px"><span>P6 project</span><b>${esc(prog.projectCode || '–')}</b><span>Data date</span><b>${fmt(prog.dataDate)}</b>
        <span>Activities</span><b>${prog.activities.length}</b><span>Calendars</span><b>${prog.calendars.map(c => `${esc(c.name)} (${c.holidays.length} holidays)`).join('<br>')}</b>
        <span>Resources</span><b>${prog.resources.filter(r => r.kind === 'labour').length} trades · ${prog.resources.filter(r => r.kind === 'equipment').length} equipment</b>
        <span>Logic links</span><b>${prog.links.length}</b><span>Activity codes</span><b>${Object.keys(prog.codeNames).length} types</b></div>
        <div class="section-h"><h2>By type</h2></div><div class="kv">${Object.entries(byKind).map(([k, v]) => `<span>${esc(k)}</span><b>${v}</b>`).join('')}</div>
        <button class="btn block" id="load" style="margin-top:16px">${t('Load into {p}', { p: esc(S.project.code) })}</button><p class="small muted" id="step"></p></div>`;
      $('#load').onclick = async () => {
        $('#load').disabled = true;
        try { if (st.activities && !confirm(t('Replace the baseline dates of all activities?'))) { $('#load').disabled = false; return; } await api.importProgramme(S.project.id, prog, s => $('#step').textContent = s + '…', 'baseline'); await api.saveP6Export(S.project.id, file, prog.dataDate); if (api.p6ForecastPut) await api.p6ForecastPut(S.project.id, { dataDate: prog.dataDate, act: prog.forecast }).catch(e => console.warn('forecast', e)); RV.pid = null; RV.xer = null; S.hasProg = null; S.cal6 = null; $('#step').textContent = 'Done.'; S.acts = null; S.res = null; toast(t('Programme loaded')); }
        catch (err) { toast(err.message, true); $('#load').disabled = false; }
      };
    };
  }

  // ------------------------------------------------------------ 2.44.0: project without a baseline yet
  // Site records, documents, procurement, BOQ and payments work from the first day; planned %, delays and reports wait for the approved baseline.
  const NEEDS_BASE = { '#/overview': 'Overview', '#/progress': 'Construction progress', '#/review': 'Review & approve', '#/issue': 'Issue the report', '#/compare': 'Compare reports' };
  const noBaseCard = () => `<div class="card" id="nobase"><b>${t('Baseline not approved yet')}</b><p class="small muted" style="margin:6px 0 0">${t('Planned %, delays, S-curve, milestones and the weekly report start after the approved baseline is loaded. Daily reports, HSE, photos, submittals, procurement, BOQ and payments can be used now.')}</p>${isAdmin() ? `<button class="btn ghost sm" style="margin-top:10px" onclick="location.hash='#/admin/import'">${t('Load the approved baseline')}</button>` : ''}</div>`;
  function renderNoBase(h) { shell(NEEDS_BASE[h], noBaseCard(), { back: h !== '#/overview' }); }

  // ------------------------------------------------------------ ADMIN: ADD PROJECT / PROJECT DETAILS (2.44.0)
  const WD = [[6, 'Sat'], [7, 'Sun'], [1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri']];
  function projectSheet(p, terms) {
    const isNew = !p, inf = p?.info || {}, con = (inf.contacts || []).find(c => /consult/i.test(c.company || '')) || (inf.contacts || [])[0] || {}, wd = inf.workdays || [6, 7, 1, 2, 3, 4], from = S.project;
    const pc = v => v === null || v === undefined ? '' : +(v * 100).toFixed(4);
    const f = (n, l, v, a = '') => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(v ?? '')}" ${a}></div>`;
    const num = 'inputmode="decimal" dir="ltr"';
    sheet(`<h2>${t(isNew ? 'Add project' : 'Edit project details')}</h2><p class="small muted" style="margin:4px 0 0">${t('Leave a field empty when it is not known yet. It can be added later.')}</p>
      <form id="pf" style="margin-top:12px">
        <div class="two">${f('code', 'Project code', p?.code, `dir="ltr" required placeholder="P000" ${isNew ? '' : 'disabled'}`)}${f('name', 'Short name', p?.name, 'dir="ltr" required')}</div>
        ${f('title', 'Full project title', inf.title, 'dir="ltr"')}${f('location', 'Location', inf.location, 'dir="ltr"')}
        <div class="section-h"><h2>${t('Contract')}</h2></div>
        <div class="two">${f('commencement', 'Commencement', p?.commencement, 'type="date"')}${f('completion', 'Completion', p?.completion, 'type="date"')}</div>
        <div class="two">${f('contract_no', 'Contract No.', inf.contract_no, 'dir="ltr"')}${f('form_of_contract', 'Form of contract', inf.form_of_contract, 'dir="ltr"')}</div>
        ${f('contract_sum', 'Contract sum (AED, excl. VAT)', terms?.contract_sum, num)}
        <div class="two">${f('advance_pct', 'Advance payment %', pc(terms?.advance_pct), num)}${f('advance_recovery_pct', 'Advance recovery %', pc(terms?.advance_recovery_pct), num)}</div>
        ${f('retention_pct', 'Retention %', pc(terms?.retention_pct), num)}
        ${f('employer', 'Employer', inf.employer, 'dir="ltr"')}${f('consultant', 'Consultant (Engineer)', inf.consultant, 'dir="ltr"')}
        <div class="two">${f('c_name', 'Consultant contact', con.name, 'dir="ltr"')}${f('c_title', 'Job title', con.title, 'dir="ltr"')}</div>
        <div class="two">${f('c_email', 'Email', con.email, 'dir="ltr" type="email"')}${f('c_phone', 'Mobile', con.phone, 'dir="ltr" inputmode="tel"')}</div>
        <div class="section-h"><h2>${t('Site and reports')}</h2></div>
        <div class="field"><label>${t('Buildings and areas')}</label><textarea class="input" name="areas" rows="4" dir="ltr" placeholder="BLD = Main Building&#10;EXT = External Works">${esc(areasOf(p).map(x => `${x.c} = ${x.n}`).join('\n'))}</textarea><div class="hint">${t('One per line: area code = name. Use the same codes as the WBS and activity IDs in P6.')}</div></div>
        <div class="field"><label>${t('Working days')}</label><div class="chips">${WD.map(([k, l]) => `<label class="chip" style="cursor:pointer"><input type="checkbox" name="wd" value="${k}" ${wd.includes(k) ? 'checked' : ''} style="margin-inline-end:5px">${t(l)}</label>`).join('')}</div><div class="hint">${t('Used until the baseline is loaded. After that the P6 site calendar is used.')}</div></div>
        <div class="two">${f('dsr_start', 'First day of daily reports', inf.dsr_start, 'type="date"')}${f('review_days', 'Consultant review (working days)', inf.review_days ?? 7, num)}</div>
        <div class="two">${f('shift_start', 'Working hours: start', inf.shift_start, 'type="time"')}${f('shift_end', 'Working hours: finish', inf.shift_end || inf.dsr_day_end, 'type="time"')}</div>
        <p class="small muted" style="margin:-4px 0 10px">${t('The daily report opens when the working hours finish. A finish after midnight counts for the day the shift started.')}</p>
        ${f('day_hours', 'Man-hours per man-day', inf.day_hours ?? 8, num)}
        <div class="two">${f('lat', 'Site latitude (weather)', inf.lat, num)}${f('lon', 'Site longitude (weather)', inf.lon, num)}</div>
        ${f('weather_place', 'Weather location name', inf.weather_place, 'dir="ltr"')}
        ${isNew && from ? `<label class="perm" style="margin:6px 0 4px"><input type="checkbox" name="copy" checked><span>${t('Copy the trade and equipment lists and public holidays from {p}', { p: esc(from.code) })}</span></label>` : ''}
        <p class="small muted">${t('The weekly cut-off is Sunday for all projects.')}</p>
        <div class="err" id="pe"></div><button class="btn block">${t(isNew ? 'Create project' : 'Save changes')}</button></form>`, (el, close) => { el.guard = true;
      $('#pf', el).onsubmit = async ev => { ev.preventDefault();
        const fd = new FormData(ev.target), v = k => String(fd.get(k) || '').trim() || null, err = m => { $('#pe', el).textContent = m; $('#pe', el).scrollIntoView({ block: 'center' }); }, bt = $('button.btn.block', ev.target);
        const n = k => { const x = v(k); if (x === null) return null; const y = +x.replace(/[,\s]/g, ''); return Number.isFinite(y) ? y : NaN; };
        const code = isNew ? (v('code') || '').toUpperCase() : p.code;
        if (isNew && !/^P\d{3}[A-Z0-9-]*$/.test(code)) return err(t('The project code is P and three digits, e.g. P123.'));
        if (isNew && S.projects.some(x => x.code === code)) return err(t('Project {p} already exists.', { p: code }));
        if (v('commencement') && v('completion') && v('completion') <= v('commencement')) return err(t('Completion must be after commencement.'));
        const nums = {}; for (const k of ['contract_sum', 'advance_pct', 'advance_recovery_pct', 'retention_pct', 'lat', 'lon', 'review_days', 'day_hours']) { nums[k] = n(k); if (Number.isNaN(nums[k])) return err(t('Check the numbers entered.')); }
        for (const k of ['advance_pct', 'advance_recovery_pct', 'retention_pct']) { if (nums[k] !== null && (nums[k] < 0 || nums[k] > 100)) return err(t('Percentages are between 0 and 100.')); if (nums[k] !== null) nums[k] = +(nums[k] / 100).toFixed(4); }
        if (v('shift_start') && !v('shift_end')) return err(t('Enter the finish time too.'));
        if (nums.review_days !== null && nums.review_days < 1 || nums.day_hours !== null && (nums.day_hours <= 0 || nums.day_hours > 24)) return err(t('Check the numbers entered.'));
        const areas = [], bad = []; (v('areas') || '').split('\n').map(x => x.trim()).filter(Boolean).forEach(x => { const m = /^([A-Za-z0-9]{2,5})\s*[=:–-]\s*(.+)$/.exec(x); if (m && !areas.some(a => a.c === m[1].toUpperCase())) areas.push({ c: m[1].toUpperCase(), n: m[2].trim() }); else bad.push(x); });
        if (bad.length) return err(t('Check this area line: {x}', { x: bad[0] }));
        const wds = fd.getAll('wd').map(Number); if (!wds.length) return err(t('Select the working days.'));
        const info = { title: v('title'), location: v('location'), contract_no: v('contract_no'), form_of_contract: v('form_of_contract'), employer: v('employer'), consultant: v('consultant'), dsr_start: v('dsr_start'), shift_start: v('shift_start'), shift_end: v('shift_end'), review_days: nums.review_days, day_hours: nums.day_hours, lat: nums.lat, lon: nums.lon, weather_place: v('weather_place'), workdays: wds };
        Object.keys(info).forEach(k => { if (info[k] === null && (isNew || inf[k] === undefined || inf[k] === null)) delete info[k]; });   // nothing empty is written for a field that was empty before
        if (areas.length || inf.areas) info.areas = areas;
        const c0 = { name: v('c_name'), title: v('c_title') || '', email: v('c_email') || '', phone: v('c_phone') || '' };
        if (c0.name) { const list = (inf.contacts || []).slice(), i = list.indexOf(con), row = { ...con, ...c0, company: con.company || `${v('consultant') || ''} (Consultant)`.trim() }; if (i >= 0) list[i] = row; else list.push(row); info.contacts = list; }
        const tm = { contract_sum: nums.contract_sum, advance_pct: nums.advance_pct, advance_recovery_pct: nums.advance_recovery_pct, retention_pct: nums.retention_pct };
        const row = { name: v('name'), commencement: v('commencement'), completion: v('completion') }; if (isNew) row.code = code;
        bt.disabled = true;
        try {
          const copy = isNew && fd.get('copy') && from ? from.id : null;
          if (copy) { const cs = await api.calendars(copy).catch(() => []), c = cs.find(x => /6 day site/i.test(x.name)) || cs[0]; if (c?.holidays?.length) info.holidays = c.holidays; }
          const r = await api.saveProject(p?.id || null, row, info, Object.values(tm).some(x => x !== null) || terms ? tm : null, copy);
          S.projects = await api.projects(); const np = S.projects.find(x => x.id === r.id) || r; close();
          if (!isNew) { S.project = np; setAreas(np); toast(t('Saved')); return renderProject(); }
          const all = (await api.users().catch(() => [])).filter(u => !u.is_admin && u.status !== 'inactive' && (u.access || []).some(a => a.project_id === null));
          sheet(`<h2>${t('Project {p} is created', { p: esc(np.code) })}</h2><p class="small muted">${all.length ? t('These people have access to all projects, so they see it now:') : t('Only the administrator sees it now.')}</p>${all.length ? `<div class="list" style="margin-bottom:12px">${all.map(u => `<div class="item"><div class="main"><div class="nm">${esc(displayName(u))}</div><div class="meta">${esc(t(u.access.find(a => a.project_id === null).preset || 'Custom'))}</div></div></div>`).join('')}</div>` : ''}
            <p class="small muted">${t('Give the project team access under Users & permissions.')}</p><button class="btn block" id="pgo">${t('Open {p}', { p: esc(np.code) })}</button><button class="btn ghost block" id="pus" style="margin-top:10px">${t('Users & permissions')}</button>`,
            (e2, c2) => { $('#pgo', e2).onclick = () => { c2(); openProject(np); }; $('#pus', e2).onclick = () => { c2(); location.hash = '#/admin/users'; }; });
        } catch (e) { bt.disabled = false; err(e.message); }
      };
    });
  }

  // ============================================================ 2.48.0 (Amer 27-Dec-2026): less typing, fewer mistakes, Excel only as a download
  // ---- check before saving: a friendly question, never a block
  function askCheck(list, lab) {
    if (!list.length) return Promise.resolve(true);
    return new Promise(ok => { const a = document.createElement('div'); a.className = 'ask askf';
      a.innerHTML = `<div class="ask-c"><b>${t('Please check')}</b><ul class="askl">${list.map(x => `<li>${x}</li>`).join('')}</ul><button type="button" class="btn block" id="akk">${t(lab ? lab[0] : 'Go back and correct')}</button><button type="button" class="btn ghost block" id="akd" style="margin-top:8px">${t(lab ? lab[1] : 'It is correct – save')}</button></div>`;
      document.body.appendChild(a); const end = v => { a.remove(); ok(v); }; $('#akk', a).onclick = () => end(false); $('#akd', a).onclick = () => end(true); });
  }
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function pourCheck(f, L, id) { const o = [], d = f.details || {};
    if (f.cast_date === today() && d.finish && d.finish > nowHM()) o.push(t('The finish time {t} has not come yet. Was the pour yesterday?', { t: `<bdi>${esc(d.finish)}</bdi>` }));
    if (f.qty && f.qty_plan && Math.abs(f.qty - f.qty_plan) / f.qty_plan > 0.2) o.push(t('Actual quantity {a} m³, planned {b} m³.', { a: ltr(f.qty), b: ltr(f.qty_plan) }));
    if (L.some(x => x.id !== id && x.cast_date === f.cast_date && x.area === f.area && x.element === f.element && (x.location || '') === (f.location || ''))) o.push(t('The same pour is already in the register for this day.'));
    if (f.qty && d.trucks && f.qty / d.trucks > 12) o.push(t('{q} m³ in {n} trucks is more than 12 m³ per truck.', { q: ltr(f.qty), n: ltr(d.trucks) }));
    if (d.slump != null && (d.slump < 40 || d.slump > 280)) o.push(t('Slump {n} mm. Was it entered in cm?', { n: ltr(d.slump) }));
    if (!f.qty) o.push(t('The actual quantity is empty.')); return o; }
  function progCheck(a, v, as, af) { const o = [], days = as && af ? Math.round((Date.parse(af) - Date.parse(as)) / 864e5) + 1 : null, od = +a.orig_dur || 0;
    if (v === 100 && days && od >= 4 && days < od * 0.5) o.push(t('This activity is planned for {a} days and is entered as finished in {b}.', { a: ltr(od), b: ltr(days) }));
    if (v - (a.pct || 0) >= 60 && v < 100) o.push(t('Progress goes from {a}% to {b}% in one step.', { a: ltr(a.pct || 0), b: ltr(v) })); return o; }
  async function manCheck(day, tot) { if (!tot) return [t('No workers are entered for this day.')]; const p = await api.lastDailyBefore(S.project.id, day).catch(() => null), b = p ? p.manpower.reduce((s, r) => s + (+r.mabani || 0) + (+r.subcontractor || 0), 0) : 0;
    return b >= 5 && (tot > b * 1.6 || tot < b * 0.5) ? [t('{a} workers today, {b} on {d}.', { a: ltr(tot), b: ltr(b), d: fmt(p.day) })] : []; }
  const dnCheck = (dn, sup, dt, D) => { const o = []; if (dn && D.dns.some(x => squashRef(x.dn_number) === squashRef(dn) && supKey(x.supplier || '') === supKey(sup || ''))) o.push(t('Delivery note {n} of this supplier is already in the app.', { n: `<bdi>${esc(dn)}</bdi>` }));
    if (dt && Date.parse(today()) - Date.parse(dt) > 14 * 864e5) o.push(t('The date received is more than two weeks ago.')); return o; };
  const LSHORT = n => t(String(n).replace(/ Submittal Log$| Log$/, ''));
  const logWarn = L => L.length ? `<div class="warnline"><b>${t('Please check before uploading:')}</b>${L.slice(0, 10).map(x => `<div style="margin-top:4px">${esc(LSHORT(x.log))} · ${t('row {n}', { n: x.sn })} – ${esc(x.d || '')}: <b>${t(x.m, { v: x.v })}</b></div>`).join('')}${L.length > 10 ? `<div>+${L.length - 10}</div>` : ''}</div>` : '';

  // ---- phone alerts: one card on Home until they are on
  async function alertCard() {
    if (api.mode !== 'demo' && location.protocol !== 'https:') return; let off = 0; try { off = +localStorage.getItem('pc-alert-later') || 0; } catch (e) {} if (Date.now() - off < 5 * 864e5 || !$('main .hello')) return;
    const ios = isIOS() && !standalone(); if (!isTouch() && !pushSupported()) return; if (!ios && (!pushSupported() || await currentSub().catch(() => null))) return; if ($('#alc') || !$('main .hello')) return;
    $('main .hello').insertAdjacentHTML('afterend', `<div class="card alc" id="alc"><span class="ic">${I.bell}</span><div style="flex:1;min-width:0"><b>${t('Turn on alerts')}</b><div class="small muted">${ios ? t('On iPhone, first add the app to the Home Screen (Share › Add to Home Screen), open it from there, then turn this on.') : t('So the app can remind you when something of yours is missing.')}</div></div>
      <div class="alb">${ios ? '' : `<button class="btn sm" id="alon">${t('Turn on')}</button>`}<button class="linkbtn" id="alno">${t('Later')}</button></div></div>`);
    if ($('#alon')) $('#alon').onclick = async () => { const b = $('#alon'); b.disabled = true; try { await enablePush(); $('#alc').remove(); toast(t('Alerts are on')); } catch (e) { b.disabled = false; toast(e.message, true); } };
    $('#alno').onclick = () => { try { localStorage.setItem('pc-alert-later', Date.now()); } catch (e) {} $('#alc').remove(); };
  }

  // ---- who still has something open, with a Remind button (planner)
  const TASKT = { daily: r => t('Daily manpower: {n} days missing', { n: r.n }), dsr: r => t('Daily site report: {n} missing', { n: r.n }), hse: () => t('Weekly HSE report: not issued yet'), progress: () => t('Construction progress: no update this week'), photos: () => t('Site photos: none this week'), log: () => t('Submittal log: not updated'), lpo: r => t('LPO dates: {n} overdue', { n: r.n }), dn: r => t('Delivery notes: {n} missing', { n: r.n }), finance: () => t('Finance update: not updated this month') };
  const TASKH = { daily: '#/daily', dsr: '#/dsr', hse: '#/makereports', progress: '#/progress', photos: '#/photos', log: '#/engineering', lpo: '#/procurement', dn: '#/procurement', finance: '#/payments' };
  async function openTasksBox(cut) {
    const box = $('#optk'); if (!box || !api.openTasks) return; let L; try { L = await api.openTasks(S.project.id, cut); } catch (e) { console.warn(e); return; } if (!$('#optk')) return;
    const by = new Map(); L.forEach(r => { if (!by.has(r.user_id)) by.set(r.user_id, { ...r, tasks: [] }); by.get(r.user_id).tasks.push(r); });
    box.innerHTML = `<div class="section-h"><h2>${t('Still open')}</h2></div>` + (by.size ? `<div class="list">${[...by.values()].map(p => `<div class="item"><div class="main"><div class="nm">${esc(p.name)}</div><div class="meta">${p.tasks.map(x => TASKT[x.kind] ? TASKT[x.kind](x) : x.kind).join('<br>')}</div>${p.phones ? '' : `<div class="small" style="color:var(--late)">${t('Phone alerts are off')}</div>`}</div>
      <button class="btn sm ${p.phones ? '' : 'ghost'}" data-rm="${p.user_id}">${p.phones ? t('Remind') : t('Copy message')}</button></div>`).join('')}</div>` : `<div class="card small muted">${t('Nobody has anything open.')}</div>`);
    $$('[data-rm]', box).forEach(b => b.onclick = async () => { const p = by.get(b.dataset.rm), body = p.tasks.map(x => (TASKT[x.kind] ? TASKT[x.kind](x) : x.kind).replace(/[⁦⁩]/g, '')).join('\n'); b.disabled = true;
      try { if (!p.phones) { await navigator.clipboard.writeText(`${S.project.code} – ${t('still open for the weekly report')}:\n${body}\n${location.origin + location.pathname}`); toast(t('Copied – paste it in WhatsApp')); b.disabled = false; return; }
        const n = await api.remind(S.project.id, p.user_id, `${S.project.code} · ${t('Reminder')}`, body, TASKH[p.tasks[0].kind] || '#/home'); b.textContent = '✓ ' + t('Sent'); toast(t('Reminder sent to {n}', { n: p.name })); }
      catch (e) { b.disabled = false; toast(e.message, true); } });
  }

  // ---- "Close my day": the five things of the day on one page, then the daily report
  const CD = { day: '', none: {} };
  const cdKey = () => `pc-cd-${S.project.id}-${CD.day}`, cdGet = () => { try { return JSON.parse(localStorage.getItem(cdKey())) || {}; } catch (e) { return {}; } }, cdSet = o => { try { localStorage.setItem(cdKey(), JSON.stringify(o)); } catch (e) {} };
  async function renderCloseDay() {
    if (!can('daily')) return renderHome(); CD.day = workDay(); const pid = S.project.id, day = CD.day;
    shell('Close my day', `<div class="empty">${t('Loading…')}</div>`, { back: true });
    const [M, pours, list, C] = await Promise.all([dsrModel(day), api.pours ? api.pours(pid).catch(() => []) : [], api.dailyReports(pid).catch(() => []), siteCal()]), none = cdGet(), tot = M.mTot + M.sTot, today1 = pours.filter(x => x.cast_date === day), issued = list.some(r => r.day === day), off = !calWd(C, day);
    const Y = tot ? null : await api.lastDailyBefore(pid, day).catch(() => null), yT = Y ? Y.manpower.reduce((s, r) => s + (+r.mabani || 0) + (+r.subcontractor || 0), 0) : 0;
    const steps = [['man', 'Manpower', tot > 0, tot ? t('{t} workers (Mabani {m} · Sub {s})', { t: tot, m: M.mTot, s: M.sTot }) : t('Not entered'), '#/daily', tot ? 'Change' : 'Enter', yT ? ['same', t('Same as {d} ({n} workers)', { d: fmt(Y.day), n: yT })] : null],
      ['work', 'Work done today – quantities', M.work.length > 0 || none.work, M.work.length ? M.work.slice(0, 3).map(w => esc(w.description)).join(' · ') + (M.work.length > 3 ? ' +' + (M.work.length - 3) : '') : none.work ? t('Nothing to report') : t('Nothing yet.'), '#/dsr|#dwa', 'Add', M.work.length || none.work ? null : ['none', t('Nothing to report')]],
      ['pour', 'Concrete casting', today1.length > 0 || none.pour, today1.length ? today1.map(x => `${esc(x.element)} ${m3(x.qty)}`).join(' · ') : none.pour ? t('No casting today') : t('Was there any casting today?'), '#/pours|#padd', 'Add', today1.length || none.pour ? null : ['none', t('No casting today')]],
      ['photos', 'Site photos', M.photos.length > 0 || none.photos, M.photos.length ? t('{n} photo(s) taken today', { n: M.photos.length }) : none.photos ? t('No photos today') : t('Nothing yet.'), '#/photos', 'Take photos', M.photos.length || none.photos ? null : ['none', t('No photos today')]],
      ['hse', 'HSE', M.hse.length > 0 || none.hse, M.hse.length ? t('HSE: {n} entry(ies) today', { n: M.hse.length }) : none.hse ? t('No incident today (NIL)') : t('Any incident, observation or toolbox talk?'), '#/hselog', 'Add', M.hse.length || none.hse ? null : ['none', t('No incident today (NIL)')]]];
    const n = steps.filter(s => s[2]).length, all = n === steps.length;
    shell('Close my day', `<div class="card cdh"><div class="kvrow"><b>${fmt(day)}</b><span class="small muted">${t('{a} of {n} done', { a: n, n: steps.length })}</span></div><div class="cdb"><i style="width:${n / steps.length * 100}%"></i></div></div>
      ${off ? `<div class="warnline" style="margin-bottom:12px">${t('Today is an off day on the site calendar. No daily report is needed.')}</div>` : ''}
      ${steps.map(([k, l, ok, s, h, go, q]) => `<div class="card cds ${ok ? 'ok' : ''}"><span class="wk ${ok ? 'ok' : ''}">${ok ? '✓' : '!'}</span><div class="cdm"><b>${t(l)}</b><div class="small muted">${s}</div><div class="cda">${q ? `<button class="btn sm" data-cq="${k}|${q[0]}">${q[1]}</button>` : ''}<button class="btn ghost sm" data-cg="${h}">${t(go)}</button></div></div></div>`).join('')}
      <button class="btn block" id="cdi" ${tot || off ? '' : 'disabled'}>${issued ? t('Daily report issued ✓ – open it') : all ? t('Check and issue the daily report') : t('Continue to the daily report')}</button>${!dayOver() && !issued ? `<p class="small muted" style="text-align:center">${t('Today’s report can be issued from {t}, when the working day is over.', { t: dsrDayEnd() })}</p>` : ''}`, { back: true });
    $$('[data-cg]').forEach(b => b.onclick = () => { const [h, sel] = b.dataset.cg.split('|'); DSR.day = day; D.day = day; if (sel) goClick(h, sel); else location.hash = h; });
    $$('[data-cq]').forEach(b => b.onclick = async () => { const [k, w] = b.dataset.cq.split('|'); b.disabled = true;
      try { if (w === 'none') { const o = cdGet(); o[k] = true; cdSet(o); } else { await api.saveDaily(pid, day, Y.manpower.map(r => ({ resource_code: r.resource_code, mabani: r.mabani, subcontractor: r.subcontractor })), Y.equipment.map(r => ({ resource_code: r.resource_code, qty: r.qty }))); toast(t('Saved for {d}', { d: fmt(day) })); } await quiet(renderCloseDay); }
      catch (e) { b.disabled = false; toast(e.message, true); } });
    $('#cdi').onclick = () => { DSR.day = day; location.hash = '#/dsr'; };
  }

  // ---- entries waiting for the signal
  function offBar() { const O = window.Offline; if (!O) return; let b = $('#offb'); const n = O.count, off = navigator.onLine === false || O.stale; if (!S.me || (!n && !off)) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'offb'; document.body.appendChild(b); b.onclick = waitSheet; }
    b.className = 'offb' + (off ? '' : ' on'); b.innerHTML = off ? `<i></i>${n ? t('No signal – {n} waiting on this phone', { n }) : t('No signal – you can keep working')}` : `<i></i>${t('Sending {n}…', { n })}`; }
  async function waitSheet() { const O = window.Offline, L = await O.list();
    sheet(`<h2 style="margin:0 0 6px">${t('Saved on this phone')}</h2><p class="small muted" style="margin:0 0 10px">${t('These entries are sent by themselves when the signal is back. Keep the app installed and do not sign out before that.')}</p>${L.length ? `<div class="list">${L.map(x => `<div class="item"><div class="main"><div class="nm">${t(x.l)}</div><div class="meta">${esc(x.d)} · ${new Date(x.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>${x.err ? `<div class="small" style="color:var(--late)">${esc(x.err)}</div>` : ''}</div>${x.err ? `<button class="btn ghost sm" data-wd="${x.id}">${t('Delete')}</button>` : ''}</div>`).join('')}</div><button class="btn block" id="wgo" style="margin-top:12px">${t('Send now')}</button>` : `<div class="empty">${t('Nothing is waiting.')}</div>`}`, (el, close) => {
      if ($('#wgo', el)) $('#wgo', el).onclick = async () => { const n = await O.flush().catch(() => 0); close(); if (!n) toast(t('Still no signal'), true); }; $$('[data-wd]', el).forEach(b => b.onclick = async () => { if (!confirm(t('Delete this entry? It was not sent.'))) return; await O.drop(+b.dataset.wd); close(); }); }); }
  if (window.Offline) { const O = window.Offline; O.listeners.push(offBar); addEventListener('offline', offBar); addEventListener('online', offBar); O.onSent = n => { toast(t('{n} waiting entries were sent', { n })); S.acts = null; S.entries = null; const h = location.hash.split('?')[0]; if (!$('.sheet-bg') && ['#/home', '#/closeday', '#/pours', '#/daily', '#/progress', '#/dsr', '#/hselog'].includes(h) && routes[h]) quiet(routes[h]); }; }

  // ---- Roma: the submittal log is updated in the app; the Excel log is written by the app
  const leKey = () => 'pc-logedit-' + S.project.id, leGet = () => { try { return JSON.parse(localStorage.getItem(leKey())) || []; } catch (e) { return []; } }, leSet = L => { try { L.length ? localStorage.setItem(leKey(), JSON.stringify(L)) : localStorage.removeItem(leKey()); } catch (e) {} };
  const CODEL = { A: 'Approved', B: 'Approved as noted', C: 'Revise & resubmit', D: 'Rejected' }, revN = k => 'Rev.' + String(k).padStart(2, '0');
  function leApplyView(all) { leGet().forEach(e => all.filter(i => i.log_name === e.log && i.sn === e.sn && i.description === e.description).forEach(i => { i.pend = e; })); }
  // a new item: she chooses what it is, the app proposes the next reference of that log; the row is written into the Excel log (Amer 27-Dec 20:39)
  const leRefs = (items, log, skip) => [...items.filter(i => i.log_name === log).map(i => i.ref), ...(S.memo.qaL?.[log] || []).map(x => x.ref), ...leGet().filter(e => e.log === log && e !== skip && e.id !== skip?.id).map(e => e.ref || e.fix?.ref)].filter(Boolean), leNext = (items, log, skip) => window.LogEdit ? window.LogEdit.nextRef(leRefs(items, log, skip)) : null;
  const NTY = { 'Material Submittal Log': ['Material', { e: 'Brand', f: 'Supplier / subcontractor' }], 'Shop Drawing Log': ['Shop drawing', { e: 'BOQ / drawing ref.', f: 'Supplier / subcontractor' }], 'Document Submittal Log': ['Document', { f: 'Prepared by' }], 'Method Statement Log': ['Method statement', { d: 'Discipline', f: 'Prepared by' }], 'PQ Log': ['Pre-qualification (PQ)', { d: 'Category', e: 'Scope', f: 'Company' }], 'Samples & Mock-ups Log': ['Sample / mock-up', { f: 'Supplier / subcontractor' }],
    'WIR Log': ['Work inspection (WIR)', { d: 'Discipline', e: 'Location / area', f: 'Requested by' }], 'MIR Log': ['Material inspection (MIR)', { d: 'Approved material', e: 'Supplier / manufacturer', f: 'Quantity delivered' }], 'NCR Log': ['Non-conformance (NCR)', {}], 'SOR Log': ['Site observation (SOR)', {}] };
  const mostOf = L => { const n = {}; L.filter(Boolean).forEach(x => n[x] = (n[x] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || ''; }, nrm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
  function newForm(items, e0) {
    const e1 = e0 || {}, V = { ...e1 }, has = l => items.some(i => i.log_name === l) || /^(NCR|SOR|Samples|MIR|WIR)/.test(l), own = {};
    sheet(`<h2 style="margin:0 0 10px">${t(e0 ? 'New item – edit' : 'Add a new item')}</h2><form id="nwf"><div class="field"><label>${t('What is it?')}</label><select class="input" name="log"><option value="">${t('Choose…')}</option>${Object.entries(NTY).filter(([l]) => has(l)).map(([l, [n]]) => `<option value="${esc(l)}" ${l === e1.log ? 'selected' : ''}>${t(n)}</option>`).join('')}</select></div><div id="nwb"></div><div class="err" id="nwe"></div><button class="btn block" id="nwg" disabled>${t('Add to the log')}</button></form>`, (el, close) => { el.guard = true; const f = $('#nwf', el), B = $('#nwb', el);
      const keep = () => ['description', 'ref', 'submitted', 'inspect', 'target', 'remark', 'd', 'e', 'f', 'section'].forEach(k => { if (f[k]) V[k] = f[k].value; });
      const draw = () => { const log = f.log.value, qa = /^(NCR|SOR) Log$/.test(log), insp = /^(MIR|WIR) Log$/.test(log), F = NTY[log]?.[1] || {}, L = items.filter(i => i.log_name === log), secs = (window.LogEdit ? window.LogEdit.sections : (l, h) => h)(log, [...new Set(L.map(i => i.extra?.section).filter(Boolean))]); $('#nwg', el).disabled = !log; if (!log) { B.innerHTML = ''; return; }
        const nx = leNext(items, log, e0), mats = log === 'MIR Log' ? items.filter(i => i.log_name === 'Material Submittal Log' && ['A', 'B'].includes(i.status) && i.ref) : [], cats = F.d ? [...new Set([...L.map(i => i.extra?.category), ...(F.d === 'Discipline' ? ['Structural', 'Architectural', 'MEP'] : [])].filter(Boolean))] : [];
        if (!own.ref) V.ref = e0 && e0.log === log ? e0.ref || '' : nx || ''; if (V.submitted === undefined) V.submitted = e0 ? '' : today(); if (F.f && !V.f && /Prepared by|Requested by/.test(F.f)) V.f = mostOf(L.map(i => i.extra?.supplier)); if (log === 'WIR Log' && !V.e) V.e = mostOf(L.map(i => i.extra?.detail)); if (F.d === 'Discipline' && !V.d) V.d = mostOf(L.map(i => i.extra?.category));
        const inp = (n, l, a = '') => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(V[n] || '')}" ${a}></div>`, sel = (n, l, O) => `<div class="field"><label>${t(l)}</label><select class="input" name="${n}" required><option value="">${t('Choose…')}</option>${O.map(([v, x]) => `<option value="${esc(v)}" ${v === V[n] ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>`;
        B.innerHTML = `${secs.length ? sel('section', 'Section in the log', secs.map(x => [x, x])) : ''}${mats.length ? sel('d', F.d, mats.map(i => [i.ref, `${i.ref.split('-').slice(-2).join('-')} · ${i.description}`])) : ''}
          <div class="field"><label>${t('Description')}</label><textarea class="input" name="description" rows="2" maxlength="250" required>${esc(V.description || '')}</textarea></div>
          <div class="field"><label>${t('Reference number')}</label><input class="input" name="ref" dir="ltr" value="${esc(V.ref || '')}"><div class="small muted" style="margin-top:4px" id="nwh">${nx ? t('Proposed: the next number after the last one. Change it if needed.') : t('No reference in this log yet. Type the first one; the app continues from it.')}</div></div>
          ${F.d && !mats.length ? sel('d', F.d, cats.map(x => [x, t(x)])) : ''}${F.e ? inp('e', F.e, 'maxlength="150"') : ''}${F.f ? inp('f', F.f, 'maxlength="120"') : ''}
          <div class="${insp || qa ? 'two' : ''}">${inp('submitted', qa ? 'Issued on' : 'Submitted on', `type="date" max="${today()}"`)}${insp ? inp('inspect', 'Inspection date', 'type="date"') : qa ? inp('target', 'Target date', 'type="date"') : ''}</div>${qa ? '' : `<p class="small muted" style="margin:-6px 0 12px">${t('Leave the date empty if it is not submitted yet.')}</p>`}
          <div class="field"><label>${t('Remarks')}</label><textarea class="input" name="remark" rows="2" maxlength="400" placeholder="${t('Internal – not printed in the PDF logs')}">${esc(V.remark || '')}</textarea></div>`;
        f.ref.oninput = () => { own.ref = true; V.ref = f.ref.value; }; if (mats.length) f.d.onchange = () => { const m = mats.find(i => i.ref === f.d.value); if (!m) return; if (!f.description.value.trim()) f.description.value = m.description; if (!f.e.value.trim()) f.e.value = m.extra?.supplier || ''; }; };
      f.log.onchange = () => { keep(); delete V.d; delete V.e; delete V.f; delete V.section; own.ref = false; draw(); }; draw();
      f.onsubmit = async ev => { ev.preventDefault(); keep(); const log = f.log.value, qa = /^(NCR|SOR) Log$/.test(log), F = NTY[log][1], ds = V.description.replace(/\s+/g, ' ').trim(), ref = V.ref.trim(), err = m => { $('#nwe', el).textContent = m; }, L = leGet(), P = L.filter(x => x.log === log && x.add && x.id !== e1.id);
        if (!ds) return err(t('Enter the description.')); if ((V.submitted || qa) && !ref) return err(t('Enter the reference number.')); if (qa && !V.submitted) return err(t('Enter the date.')); if (V.submitted > today()) return err(t('The date cannot be in the future.')); if (V.inspect && V.submitted && V.inspect < V.submitted) return err(t('The inspection date is before the submission.'));
        const w = [], same = [...items.filter(i => i.log_name === log), ...P].find(i => nrm(i.description) === nrm(ds)), dup = ref && [...items.filter(i => i.log_name === log), ...(S.memo.qaL?.[log] || []), ...P].find(i => String(i.ref || '').toUpperCase() === ref.toUpperCase()), nx = leNext(items, log, e0);
        if (same) w.push(same.sn && same.status === 'NS' ? t('“{d}” is already in the log, not submitted yet. Open it and tap Submitted instead.', { d: ds }) : t('“{d}” is already in this log.', { d: ds })); if (dup) w.push(t('{r} is already used for “{d}”. Correct only if both go in one submittal.', { r: ref, d: dup.description })); else if (ref && nx && ref !== nx && window.LogEdit.nextRef([...leRefs(items, log, e0), ref]) === nx) w.push(t('The next number is {n}. You entered {r}.', { n: nx, r: ref })); if (/\bAED\b|\bprice\b/i.test(V.remark || '')) w.push(t('The remark shows a price. The log is seen by others.'));
        if (!await askCheck(w)) return; const sib = items.filter(i => i.log_name === log && i.extra?.section === V.section), e = { add: 1, id: e1.id || 'n' + Date.now(), log, section: V.section || undefined, description: ds, ref: ref || undefined, d: F.d ? V.d : mostOf(sib.map(i => i.extra?.category)) || undefined, e: F.e ? (V.e || '').trim() || undefined : undefined, f: F.f ? (V.f || '').trim() || undefined : undefined, submitted: V.submitted || undefined, inspect: V.inspect || undefined, target: qa && V.target || undefined, remark: (V.remark || '').trim() || undefined, at: Date.now() };
        const k = L.findIndex(x => x.id && x.id === e.id); if (k >= 0) L[k] = e; else L.push(e); leSet(L); close(); toast(t('Added – save the log when you are finished')); await soft(renderEngineering); scrollTo(0, 0); }; });
  }
  // a wrong entry in the log is corrected in the app
  function fixForm(items, i) { const x = i.extra || {}, F = NTY[i.log_name]?.[1] || {}, R = [0, 1, 2].filter(k => k <= (i.revisions || []).length - 1), inp = (n, l, v, a = '') => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(v ?? '')}" ${a}></div>`, dt = `type="date" max="${today()}"`;
    sheet(`<h2 style="margin:0 0 4px">${t('Correct this item')}</h2><div class="small muted">${esc(LSHORT(i.log_name))} · #${i.sn}</div><form id="fxf" style="margin-top:12px"><div class="field"><label>${t('Description')}</label><textarea class="input" name="description" rows="2" maxlength="250" required>${esc(i.description)}</textarea></div>${inp('ref', 'Reference number', i.ref, 'dir="ltr"')}${F.e ? inp('e', F.e, x.detail, 'maxlength="150"') : ''}${F.f ? inp('f', F.f, x.supplier, 'maxlength="120"') : ''}
      ${R.map(k => { const v = i.revisions[k]; return `<div class="card flat" style="margin-bottom:10px"><b dir="ltr">${revN(k)}</b><div class="two" style="margin-top:6px">${inp('s' + k, 'Submitted on', v.submitted, dt)}${inp('r' + k, 'Returned on', v.returned, dt)}</div><div class="field" style="margin:0"><label>${t('Consultant’s code')}</label><select class="input" name="c${k}"><option value="">${t('Not returned yet')}</option>${Object.entries(CODEL).map(([c, l]) => `<option value="${c}" ${c === v.code ? 'selected' : ''}>${c} – ${t(l)}</option>`).join('')}</select></div></div>`; }).join('')}
      <div class="field"><label>${t('Remarks')}</label><textarea class="input" name="remark" rows="2" maxlength="600">${esc(x.remarks || '')}</textarea></div><div class="err" id="fxe"></div><button class="btn block">${t('Add to the log')}</button></form>`, (el, close) => { el.guard = true; const f = $('#fxf', el);
      f.onsubmit = async ev => { ev.preventDefault(); const err = m => { $('#fxe', el).textContent = m; }, X = {}, put = (k, a, b) => { if ((a || '') !== (b || '')) X[k] = a || ''; }, ds = f.description.value.replace(/\s+/g, ' ').trim(); if (!ds) return err(t('Enter the description.')); put('description', ds, i.description); put('ref', f.ref.value.trim(), i.ref); if (f.e) put('e', f.e.value.trim(), x.detail); if (f.f) put('f', f.f.value.trim(), x.supplier); put('remark', f.remark.value.trim(), x.remarks);
        const revs = []; for (const k of R) { const v = { submitted: f['s' + k].value || null, returned: f['r' + k].value || null, code: f['c' + k].value || null }, o = i.revisions[k]; if (v.returned && v.submitted && v.returned < v.submitted) return err(revN(k) + ': ' + t('returned before it was submitted')); if (!!v.returned !== !!v.code) return err(revN(k) + ': ' + t('Enter both the returned date and the code.')); if (k < R.length - 1 && !v.submitted) return err(revN(k) + ': ' + t('Enter the date.')); if (['submitted', 'returned', 'code'].some(q => (v[q] || null) !== (o[q] || null))) revs[k] = v; }
        if (R.length && (revs[R.length - 1] || i.revisions[R.length - 1]).submitted && !f.ref.value.trim()) return err(t('Enter the reference number.')); if (revs.length) X.revs = revs; if (!Object.keys(X).length) return err(t('Nothing was changed.')); if (/\bAED\b|\bprice\b/i.test(X.remark || '') && !await askCheck([t('The remark shows a price. The log is seen by others.')])) return;
        const L = leGet().filter(e => !(e.fix && e.log === i.log_name && e.sn === i.sn && e.description === i.description)); L.push({ log: i.log_name, sn: i.sn, description: i.description, fix: X, at: Date.now() }); leSet(L); close(); toast(t('Added – save the log when you are finished')); await soft(renderEngineering); scrollTo(0, 0); }; }); }
  function qaClose(name, x) { sheet(`<h2 style="margin:0 0 4px">${t('Close {r}', { r: esc(x.ref || '#' + x.sn) })}</h2><div class="small muted">${esc(x.description)}</div><form id="qcf" style="margin-top:12px"><div class="field"><label>${t('Closed on')}</label><input class="input" type="date" name="d" required max="${today()}" value="${today()}"></div><div class="field"><label>${t('Remarks')}</label><textarea class="input" name="r" rows="2" maxlength="400">${esc(x.remarks || '')}</textarea></div><div class="err"></div><button class="btn block">${t('Add to the log')}</button></form>`, (el, close) => { el.guard = true; $('#qcf', el).onsubmit = ev => { ev.preventDefault(); const f = ev.target; if (x.issued && f.d.value < x.issued) return $('.err', el).textContent = t('Closed before it was issued.'); const L = leGet().filter(e => !(e.closed && e.log === name && e.sn === x.sn)); L.push({ log: name, sn: x.sn, description: x.description, closed: f.d.value, remark: f.r.value.trim() || undefined, at: Date.now() }); leSet(L); close(); toast(t('Added – save the log when you are finished')); location.hash = '#/engineering'; }; }); }
  // kind: 'sub' = submitted to the consultant, 'ret' = returned with a code
  function logForm(items, i, kind, pre = {}) {
    const R = (i.revisions || []), last = R[R.length - 1], ret = kind === 'ret', rev = ret ? R.length - 1 : R.length, same = i.ref ? items.filter(x => x.log_name === i.log_name && x.ref === i.ref) : [i];
    if (ret && !(last && last.submitted)) return toast(t('It was not submitted yet.'), true); if (rev > 2) return toast(t('The log has room for Rev.00 to Rev.02 only.'), true);
    if (!ret && last && !last.returned && !last.code) return toast(t('{r} is still with the consultant.', { r: revN(R.length - 1) }), true);
    sheet(`<h2 style="margin:0 0 4px">${t(ret ? 'Returned by the consultant' : 'Submitted to the consultant')}</h2><div class="small muted">${esc(LSHORT(i.log_name))} · ${esc(i.description)} · <b dir="ltr">${revN(rev)}</b></div>
      <form id="lgf" style="margin-top:12px">${i.ref ? `<div class="kv"><span>${t('Reference')}</span><b dir="ltr">${esc(i.ref)}</b></div><div style="height:12px"></div>` : `<div class="field"><label>${t('Reference number')}</label><input class="input" name="ref" dir="ltr" required value="${esc(pre.ref || leNext(items, i.log_name) || '')}"><div class="small muted" style="margin-top:4px">${leNext(items, i.log_name) ? t('Proposed: the next number after the last one. Change it if needed.') : t('No reference in this log yet. Type the first one; the app continues from it.')}</div></div>`}
      <div class="field"><label>${t(ret ? 'Returned on' : 'Submitted on')}</label><input class="input" type="date" name="d" max="${today()}" value="${pre.date || today()}" required></div>
      ${ret ? `<div class="field"><label>${t('Consultant’s code')}</label><div class="cdg" id="lgc">${Object.entries(CODEL).map(([k, l]) => `<button type="button" class="c${k} ${pre.code === k ? 'on' : ''}" data-c="${k}"><b>${k}</b><span>${t(l)}</span></button>`).join('')}</div></div>` : ''}
      <div class="field"><label>${t('Remarks')}</label><textarea class="input" name="rem" rows="2" maxlength="400" placeholder="${t('Internal – not printed in the PDF logs')}">${esc(i.extra?.remarks || '')}</textarea></div>
      ${same.length > 1 ? `<div class="field"><label>${t('Rows with the same reference')}</label>${same.map(x => `<label class="lpi"><input type="checkbox" data-sr="${x.sn}" checked><span>#${x.sn} ${esc(x.description)}</span></label>`).join('')}</div>` : ''}
      <div class="err" id="lge"></div><button class="btn block">${t('Add to the log')}</button></form>`, (el, close) => { el.guard = true; let code = pre.code || '';
      $$('[data-c]', el).forEach(b => b.onclick = () => { code = b.dataset.c; $$('[data-c]', el).forEach(x => x.classList.toggle('on', x === b)); el.touch(); });
      $('#lgf', el).onsubmit = async ev => { ev.preventDefault(); const f = ev.target, d = f.d.value, err = m => { $('#lge', el).textContent = m; }; if (ret && !code) return err(t('Choose the consultant’s code.')); if (d > today()) return err(t('The date cannot be in the future.')); if (ret && d < last.submitted) return err(t('It was submitted on {d}.', { d: fmt(last.submitted).replace(/[⁦⁩]/g, '') }));
        const rem = f.rem.value.trim(), pick = same.length > 1 ? same.filter(x => $(`[data-sr="${x.sn}"]`, el).checked) : [i]; if (!pick.length) return err(t('Tick at least one item.')); if (/\bAED\b|\bprice\b/i.test(rem) && !await askCheck([t('The remark shows a price. The log is seen by others.')])) return;
        const L = leGet(); pick.forEach(x => { const k = L.findIndex(e => e.log === x.log_name && e.sn === x.sn && e.description === x.description && e.rev === rev), e = { ...(k >= 0 ? L[k] : {}), log: x.log_name, sn: x.sn, description: x.description, rev, ref: f.ref ? f.ref.value.trim() : undefined, at: Date.now() }; if (ret) { e.returned = d; e.code = code; } else e.submitted = d; if (rem !== (x.extra?.remarks || '')) e.remark = rem; if (k >= 0) L[k] = e; else L.push(e); });
        leSet(L); close(); toast(t('Added – save the log when you are finished')); await soft(renderEngineering); scrollTo(0, 0); }; });
  }
  function leBox(up, items) { const h = $('#lebox'); if (!h) return; const L = leGet();
    h.innerHTML = `<div class="card"><div class="ov-h">${t('Update the log in the app')}</div>
      ${L.length ? `<div class="list" style="margin-bottom:10px">${L.map((e, n) => `<div class="item"><div class="main" ${e.add ? `data-le="${n}" style="cursor:pointer"` : ''}><div class="nm">${esc(e.fix?.description || e.description)}</div><div class="meta">${e.add ? `<b style="color:var(--ok)">${t('New')}</b> · ` : ''}${esc(LSHORT(e.log))} · ${e.add ? `<span dir="ltr">${esc(e.ref || t('no reference yet'))}</span>${e.submitted ? ' · ' : ''}` : e.fix ? t('Correction') : e.closed ? t('Closed') + ' ' + fmt(e.closed) : `<span dir="ltr">${revN(e.rev)}</span> · `}${[e.submitted && (/^(NCR|SOR)/.test(e.log) ? t('Issued on') : t('Submitted')) + ' ' + fmt(e.submitted), e.returned && t('Returned') + ' ' + fmt(e.returned), e.code && `<b>${e.code}</b>`].filter(Boolean).join(' · ')}</div></div><button class="linkbtn" data-lx="${n}" aria-label="${t('Delete')}" style="padding:12px">×</button></div>`).join('')}</div>
        <button class="btn block" id="lesv">${t('Save the log ({n} changes)', { n: L.length })}</button><p class="small muted" style="margin:8px 0 0">${t('The app writes them into the Excel log and dates it today. Everyone sees the new log, and you can download it.')}</p>`
      : `<p class="small muted" style="margin:0 0 10px">${t('Find the submittal below and tap Submitted or Returned. If it is not in the log, add it. No Excel needed.')}</p>`}
      <button class="btn ${L.length ? 'ghost' : ''} block" id="lenw" style="margin-top:8px">+ ${t('Add a new item')}</button><button class="btn ghost block" id="lesc" style="margin-top:8px">${I.cam} ${t('Photo of a returned submittal')}</button><div id="lemsg"></div></div>`;
    $$('[data-lx]', h).forEach(b => b.onclick = () => { const q = leGet(); q.splice(+b.dataset.lx, 1); leSet(q); soft(renderEngineering); });
    S.memo.qaL = { 'NCR Log': up.data?.qa?.ncr || [], 'SOR Log': up.data?.qa?.sor || [] }; $('#lenw').onclick = async () => { await heavy(); newForm(items); }; $$('[data-le]', h).forEach(b => b.onclick = async () => { await heavy(); newForm(items, leGet()[+b.dataset.le]); });
    $('#lesc').onclick = () => scanDoc((fs, cs) => retRead(fs, cs, items), t('Returned submittal'));
    if ($('#lesv')) $('#lesv').onclick = async () => { const b = $('#lesv'); b.disabled = true; b.textContent = t('Saving…');
      try { const { ch, day } = await logWrite(leGet());
        leSet([]); toast(t('The log is saved')); await quiet(renderEngineering); chgSheet(ch, t('Saved. Log of {d} compared with {p}', { d: fmt(day), p: fmt(ch.vs) })); }
      catch (e) { b.disabled = false; b.textContent = t('Save the log ({n} changes)', { n: leGet().length }); $('#lemsg').innerHTML = `<div class="warnline">${esc(e.message)}</div>`; } };
  }
  // ------------------------------------------------------------ 2.54.0 (Amer 28/29-Dec): submittals through the app. The Excel log is written by the app, also for the consultant's replies
  const packExtra = async items => { const P = await api.packs(S.project.id), E = [], done = [], sn = x => String(x ?? ''), rem = (p, s) => `${revN(p.rev)} Code ${p.code}: ${s.k === 'ap' ? `approval sent to ${s.to} ${dmyx(s.d)}` : `sent for revision to ${s.to} ${dmyx(s.d)}${s.by ? `, needed by ${dmyx(s.by)}` : ''}`}.`;
    [...P].filter(p => p.status !== 'withdrawn').sort((a, b) => a.rev - b.rev || a.id - b.id).forEach(p => { const RM = (p.sends || []).filter(s => !s.x), n0 = E.length;
      (p.rows || []).forEach(w => { const L = items.filter(i => i.log_name === p.log_name && i.description === w.d), i = L.find(x => sn(x.sn) === sn(w.sn)) || L.find(x => x.ref === p.ref) || L[0], b = { log: p.log_name, description: w.d, rev: p.rev, at: Date.now() };
        if (!i) { if (w.new && !p.xl_sub && !p.rev) { const e = { add: 1, id: 'p' + p.id, log: p.log_name, description: w.d, ref: p.ref, submitted: p.submitted_on, ...w.new }; const sib = items.filter(x => x.log_name === p.log_name && (!e.section || x.extra?.section === e.section)); if (!e.d) e.d = mostOf(sib.map(x => x.extra?.category)) || undefined; E.push(e); } return; }
        const r = (i.revisions || [])[p.rev]; b.sn = i.sn; if (!p.xl_sub || !r?.submitted) { E.push({ ...b, ref: p.ref, submitted: p.submitted_on }); const x = i.extra || {}, f = p.fields || {}, fx = {}; if (!x.supplier && f.supplier) fx.f = f.supplier; if (p.kind === 'MAT' && !x.detail && f.brand) fx.e = f.brand; if (Object.keys(fx).length) E.push({ ...b, fix: fx }); }
        if (p.status === 'returned' && (!p.xl_ret || !r?.returned)) E.push({ ...b, returned: p.returned_on, code: p.code }); if (RM.length) { const k = E.find(e => e.fix && e.fix.remark !== undefined && e.log === b.log && e.sn === b.sn && e.description === b.description), t0 = RM.map(s => rem(p, s)).join(' '); if (k) k.fix.remark += ' ' + t0; else E.push({ ...b, fix: { remark: [i.extra?.remarks, t0].filter(Boolean).join(' ') } }); } });
      if (E.length > n0 || !p.xl_sub || !p.xl_ret) done.push(p); }); return { E, done }; };
  const dmyx = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'UTC' }).replace(/ /g, '-').replace('Sept', 'Sep');
  // one save of the Excel log: the given changes and everything the submittals still have to write. Nothing is lost when two people save at the same time: the newest file is read again
  async function logWrite(edits, o = {}) {
    await heavy(); await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]); const XLSX = await loadXLSX(), pid = S.project.id;
    for (let turn = 0; ; turn++) {
      const cur = await api.subLatest(pid), items = await api.subItems(pid); if (!cur?.file_path) throw new Error(t('No submittal log uploaded yet.')); const pk = api.packs ? await packExtra(items).catch(() => ({ E: [], done: [] })) : { E: [], done: [] }; if (o.only && !pk.E.length && !edits.length) { for (const p of pk.done) await api.packUpdate(p.id, { xl_sub: true, xl_ret: true }); return null; }
      const ed = [...pk.E, ...edits], day = cur.log_date > today() ? cur.log_date : today(), r = await window.LogEdit.apply(window.JSZip, await (await api.fileBlob('logs', cur.file_path)).arrayBuffer(), ed, day), miss = r.missing.filter(e => edits.includes(e)); if (miss.length) throw new Error(t('Not found in the log: {m}. Nothing was saved.', { m: miss.map(e => e.description).join(', ') }));
      const lost = p => r.missing.some(e => !edits.includes(e) && e.log === p.log_name && (p.rows || []).some(w => w.d === e.description)); if (!r.done && !edits.length) return null;      // a submittal whose row was not found stays marked as not written
      const file = new File([r.blob], `${S.project.code}-SUBMITTAL_LOG_${fmt(day).replace(/[⁦⁩]/g, '')}.xlsx`, { type: r.blob.type }), parsed = SubLog.fromWorkbook(XLSX, XLSX.read(await file.arrayBuffer(), { type: 'array' })); parsed.as_at = day;
      const links = await api.docLinks(pid), lk = SubLog.link(parsed.items, links), p6 = new Set(links.map(l => l.log_name)), unl = lk.unmatched.filter(i => p6.has(i.log_name) || i.log_sub_id === null), ch = { vs: cur.log_date, ...logDiff(items.map(i => { const x = edits.find(e => e.fix?.description && e.log === i.log_name && e.sn === i.sn && e.description === i.description); return x ? { ...i, description: x.fix.description } : i; }), parsed.items, cur.data?.procurement, parsed.procurement) };
      if (turn < 3 && (await api.subLatest(pid))?.id !== cur.id) continue;      // someone else saved in between
      await api.saveSubLog(pid, file, parsed, { file_name: file.name, logs: parsed.logs, summary: SubLog.summary(parsed.items, day), procurement: parsed.procurement, long_lead: parsed.long_lead, qa: parsed.qa, unlinked: unl.map(i => ({ log: i.log_name, sn: i.sn, description: i.description })), changes: ch, ...(o.auto || (o.only && !ch.list.length) ? { auto: true } : {}) });
      for (const p of pk.done) { if (lost(p)) continue; const rows = (p.rows || []).map(w => { const L = parsed.items.filter(i => i.log_name === p.log_name && i.description === w.d), i = L.find(x => String(x.sn) === String(w.sn)) || L.find(x => x.ref === p.ref); return i ? { sn: i.sn, d: w.d } : w; }); await api.packUpdate(p.id, { xl_sub: true, xl_ret: true, rows, sends: (p.sends || []).map(s => ({ ...s, x: 1 })) }).catch(e => console.warn(e)); }
      S.memo.eng = null; return { day, ch, kept: r.kept || [], n: pk.E.length };
    }
  }
  const packSync = async id => { if (!can('submittal_upload') || !api.packs) return false; const r = await logWrite([], { only: true, auto: !id }); return !!r; };
  // replies of the consultant go into the Excel log when Document Control opens the app; the administrator's app does it only when that did not happen for an hour
  async function packAuto() { if (S.pauto === S.project?.id || !S.project || !can('submittal_upload') || !api.packs) return; S.pauto = S.project.id; try { const P = (await api.packs(S.project.id)).filter(p => p.status !== 'withdrawn' && (!p.xl_sub || !p.xl_ret)), old = p => Date.now() - Date.parse(p.returned_at || p.created_at) > 36e5; if (P.some(p => !isAdmin() || old(p))) await packSync(); } catch (e) { console.warn('log', e); } }
  // a submittal taken back: its dates and, for a first submission, its reference leave the log
  async function packUndo(p) { const items = await api.subItems(S.project.id), E = (p.rows || []).map(w => { const i = items.find(x => x.log_name === p.log_name && x.description === w.d && x.ref === p.ref); if (!i) return null; const revs = []; revs[p.rev] = { submitted: null, returned: null, code: null }; return { log: p.log_name, sn: i.sn, description: i.description, fix: { revs, ...(p.rev ? {} : { ref: '' }) } }; }).filter(Boolean); if (E.length) await logWrite(E); }
  async function renderSubmit() { shellOnce('Submittals'); await loadScriptOnce('js/submit.js', () => window.Submit); return window.Submit.render({ S, api, t, esc, ltr, fmt, $, $$, toast, shell, can, subDisc, askCheck, loadPdfJs, heavy, script: loadScriptOnce, plib: LIBS.plib, packSync, packUndo, nextRef: (items, log, more) => window.LogEdit.nextRef([...leRefs(items, log), ...more]) }); }
  const shellOnce = h => { if (!window.Submit) shell(h, `<div class="empty">${t('Loading…')}</div>`, { back: true }); };
  // files of an item in its Engineering sheet: every revision sent through the app, for everybody
  // 2.57.1: the reference stands once in the file name (the merged PDF already starts with it)
  const bare = (p, n) => { const s = String(n), r = p.ref; return s.toLowerCase().startsWith(r.toLowerCase()) ? s.slice(r.length).replace(/^(?:[-_ ]*R(?:ev\.?)?\s*\d{1,2}\b)?[-_ ]+/i, '') || s : s; };
  async function packFiles(host, i) { try { const L = (await api.packs(S.project.id)).filter(p => p.log_name === i.log_name && p.ref === i.ref && p.status !== 'withdrawn').sort((a, b) => a.rev - b.rev); if (!L.length || !host.isConnected) return; host.innerHTML = `<div class="cardsec">${t('Submittal files')}</div>${L.map(p => `<div class="kv" style="margin-bottom:6px"><span dir="ltr">${revN(p.rev)}${p.code ? ' · ' + p.code : ''}</span><b>${[p.signed_path && ['Signed form', p.signed_path], ['Form', p.form_path], ...(p.files || []).map(f => [bare(p, f.n), f.path])].filter(Boolean).map(([n, f]) => `<button class="linkbtn" data-pf="${esc(f)}" data-n="${esc(p.ref + ' ' + revN(p.rev) + ' - ' + n)}"><bdi>${esc(t(n))}</bdi></button>`).join('<br>')}</b></div>`).join('')}`; $$('[data-pf]', host).forEach(b => b.onclick = () => openFile('submittals', b.dataset.pf, b.dataset.n.replace(/(\.pdf)?$/i, '.pdf'))); } catch (e) {} }
  // a row leaves the log, or is closed as Not Required when P6 or the Procurement Log uses it
  async function rowOff(i, close) { const planned = !!(i.sub_activity_id || i.app_activity_id); if (!await askCheck([planned ? t('“{d}” is linked to a P6 activity. Its row stays in the log and is marked Not Required.', { d: esc(i.description) }) : t('Remove the row “{d}” from the log?', { d: esc(i.description) }) + (i.revisions?.length ? ' ' + t('It was submitted; its files stay in the app.') : '')], ['Keep it', planned ? 'Mark as Not Required' : 'Remove the row'])) return;
    toast(t('Working…')); try { const b = { log: i.log_name, sn: i.sn, description: i.description }; let r = await logWrite([{ ...b, ...(planned ? { notRequired: 1 } : { remove: 1 }) }]); if (r.kept.length) { r = await logWrite([{ ...b, notRequired: 1 }]); toast(t('The Procurement Log uses this row. It is marked Not Required.')); } else toast(t(planned ? 'Marked as Not Required' : 'The row was removed')); close(); await quiet(renderEngineering); } catch (e) { toast(e.message, true); } }
  // photo of a returned submittal: the reference, revision and date are read; the code is always chosen by the person
  async function retRead(fs, cs, items) { const m = $('#lemsg'); if (m) m.innerHTML = `<p class="muted">${t('Reading the page…')}</p>`;
    try { const r = await readDoc(fs, cs, {}), known = [...new Set(items.filter(i => i.kind !== 'inspection' && i.status === 'UR' && i.ref).map(i => i.ref))], flat = squashRef(r.text).replace(/O/g, '0'), hit = known.filter(k => { const q = squashRef(k).replace(/O/g, '0'); return flat.includes(q) || flat.includes(q.slice(-9)); }); if (m) m.innerHTML = '';
      const wait = items.filter(i => i.kind !== 'inspection' && i.status === 'UR').filter((i, k, A) => A.findIndex(x => (x.ref || x.id) === (i.ref || i.id)) === k), one = hit.length === 1 ? wait.find(i => i.ref === hit[0]) : null;
      if (one) { toast(t('Found {r} – please check', { r: one.ref })); return logForm(items, one, 'ret', { date: r.date }); }
      sheet(`<h2 style="margin:0 0 4px">${t('Which submittal is it?')}</h2><p class="small muted">${t('The reference could not be read. Choose from the submittals with the consultant.')}</p><div class="list">${wait.map((i, n) => `<div class="item" data-w="${n}" style="cursor:pointer"><div class="main"><div class="nm">${esc(i.description)}</div><div class="meta" dir="ltr">${esc(i.ref || '#' + i.sn)}</div></div><span class="chev">›</span></div>`).join('') || `<div class="empty">${t('Nothing is with the consultant.')}</div>`}</div>`, (el, close) => $$('[data-w]', el).forEach(x => x.onclick = () => { close(); logForm(items, wait[+x.dataset.w], 'ret', { date: r.date }); })); }
    catch (e) { if (m) m.innerHTML = `<div class="warnline">${esc(e.message)}</div>`; } }

  // ---- LPO: number, date, supplier and items read from the photo or PDF (only empty fields are filled)
  function parseLPO(text, ctx) { const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean), r = Scan.parseDN(text, ctx), o = { supplier: r.supplier, date: null, no: null, items: [] };
    for (const l of lines) { const m = l.match(/(?:\bl\.?\s*p\.?\s*o\.?|purchase\s*order|\bp\.?o\.?)\s*(?:no|n0|number|ref|#)?[\s.:#-]*([A-Z]{0,6}[A-Z0-9]*\d[A-Z0-9\-\/]{2,})/i); if (m && !/^\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}$/.test(m[1])) { o.no = m[1]; break; } }
    const dl = lines.find(l => /date/i.test(l) && !/delivery|required|valid|print|expir/i.test(l) && Scan.dates(l).length); o.date = (dl ? Scan.dates(dl) : lines.flatMap(l => Scan.dates(l))).find(d => d <= today()) || null;
    const n = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), tx = ' ' + n(text) + ' '; o.items = (ctx.items || []).filter(i => { const w = n(i.material).split(' ').filter(x => x.length > 3); return w.length && w.every(x => tx.includes(' ' + x)); }).map(i => i.id).slice(0, 6); return o; }

  // ---- Dunia: NOC and permit stages are updated in the app; the Excel matrix is written by the app
  const AST = ['Not Started', 'Submitted', 'Approved', 'Approved with Comments', 'Rejected', 'Expired', 'N/A'];
  // one edit of one item, written into the latest file (somebody else may have saved in the meantime)
  async function authSave(it, ed) { const A = (await api.registers(S.project.id)).authority?.data; if (!A?.file) throw new Error('No Authority Matrix file'); await heavy(); await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]); const blob = await window.LogEdit.authority(window.JSZip, await (await api.fileBlob('logs', A.file.path)).arrayBuffer(), { ref: it.ref, ...ed });
    await saveAuthFile(new File([blob], `${S.project.code} - Authority Matrix Rev.01 - Updated ${fmt(today()).replace(/[⁦⁩]/g, '')}.xlsx`, { type: blob.type }), A); }
  const authWhy = c => t(c.why, { s: `“${t(c.st)}”` }), authLine = c => `${esc(c.ref.replace(/^P\d+-/, ''))} · ${esc(c.item)}, ${t((STAGES.find(([k]) => k === c.k) || [])[1] || '')}`;
  // statuses that follow from the dates, written into the Excel matrix; dates and everything else stay as they are
  async function authFix(buf, L) { await heavy(); await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]); for (const c of L.filter(c => c.fix)) buf = await (await window.LogEdit.authority(window.JSZip, buf, { ref: c.ref, stages: { [c.k]: { status: c.fix } } })).arrayBuffer(); return buf; }
  async function authFixAll() { const A = (await api.registers(S.project.id)).authority?.data; if (!A?.file) throw new Error('No Authority Matrix file'); const buf = await authFix(await (await api.fileBlob('logs', A.file.path)).arrayBuffer(), window.Registers.authorityCheck(A.items, today()));
    await saveAuthFile(new File([buf], `${S.project.code} - Authority Matrix Rev.01 - Updated ${fmt(today()).replace(/[⁦⁩]/g, '')}.xlsx`, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), A); }
  const authRem = it => it.remarks !== undefined ? it.remarks || '' : window.Registers.splitGate(it.gate).remarks || '';
  function authRemarks(it) {
    sheet(`<h2 style="margin:0 0 4px">${esc(it.item)}</h2><div class="small muted">${esc(it.authority)} · <span dir="ltr">${esc(it.ref)}</span></div><form id="arf" style="margin-top:12px"><div class="field"><label>${t('Remarks')}</label><textarea class="input" name="r" rows="5" maxlength="600" dir="auto">${esc(authRem(it))}</textarea></div><div class="err" id="are"></div><button class="btn block">${t('Save')}</button></form>`, (el, close) => { el.guard = true; const f = $('#arf', el); f.r.focus();
      f.onsubmit = async ev => { ev.preventDefault(); const v = f.r.value.replace(/\r\n?/g, '\n').trim(); if (v === authRem(it)) return close(); const b = $('button.btn.block', f); b.disabled = true; b.textContent = t('Saving…'); try { await authSave(it, { remarks: v }); close(); toast(t('Saved')); quiet(renderAuthorities); } catch (e) { b.disabled = false; b.textContent = t('Save'); $('#are', el).textContent = e.message; } }; });
  }
  async function saveAuthFile(file, A, note) { const pid = S.project.id, XLSX = await loadXLSX(), reg = window.Registers.authority(XLSX, XLSX.read(await file.arrayBuffer(), { type: 'array' })), su = await api.dashSetup(pid).catch(() => null); if (su?.data?.baseline?.length) window.Registers.linkAuthority(reg, su.data.baseline);
    const path = await api.uploadAuthority(pid, file); reg.file = { path, name: file.name, at: new Date().toISOString(), by: S.me.id, by_name: S.me.full_name || S.me.email || '' }; if (A) { const { prev, ...old } = A; reg.prev = old; } await api.saveRegister(pid, 'authority', reg, note || `${file.name} – updated in the app by ${reg.file.by_name}`); }
  function authForm(A, it) { const K = STAGES.filter(([k]) => it[k]);
    sheet(`<h2 style="margin:0 0 4px">${esc(it.item)}</h2><div class="small muted">${esc(it.authority)} · <span dir="ltr">${esc(it.ref)}</span></div><form id="atf" style="margin-top:12px">${K.map(([k, l]) => { const s = it[k], c0 = window.Registers.stageCheck(s, today()); return `<div class="card flat" style="margin-bottom:10px"><b>${t(l)}</b><div class="small muted" style="margin:2px 0 8px">${t('plan')}: ${s.sub_plan ? t('Submitted') + ' ' + fmt(s.sub_plan) + ' · ' : ''}${t('Approved')} ${fmt(s.app_plan)}</div>
        <div class="two"><div class="field"><label>${t('Submitted on')}</label><input class="input" type="date" name="${k}_s" max="${today()}" value="${s.sub_act || ''}"></div><div class="field"><label>${t('Approved on')}</label><input class="input" type="date" name="${k}_a" max="${today()}" value="${s.app_act || ''}"></div></div>
        ${c0 ? `<div class="small achk" style="margin:0 0 8px">${t('Please check')}: ${authWhy(c0)}.${c0.fix ? ' ' + t('The status below is now {s}. Press Save to keep it.', { s: `<b>${t(c0.fix)}</b>` }) : ''}</div>` : ''}<div class="field" style="margin:0"><label>${t('Status')}</label><select class="input" name="${k}_t">${[...new Set([...AST, s.status])].map(x => `<option value="${esc(x)}" ${x === (c0?.fix || s.status) ? 'selected' : ''}>${t(x)}</option>`).join('')}</select></div></div>`; }).join('')}
      <div class="field"><label>${t('Validity / expiry')}</label><input class="input" name="v" maxlength="60" value="${esc(it.validity || '')}"></div><div class="field"><label>${t('Remarks')}</label><textarea class="input" name="r" rows="3" maxlength="600" dir="auto">${esc(authRem(it))}</textarea></div><div class="err" id="ate"></div><button class="btn block">${t('Save')}</button></form>`, (el, close) => { el.guard = true; const f = $('#atf', el);
      K.forEach(([k]) => { const s = f[k + '_s'], a = f[k + '_a'], x = f[k + '_t']; s.onchange = a.onchange = () => { x.value = a.value ? (/^Approved/.test(x.value) ? x.value : 'Approved') : s.value ? 'Submitted' : /^(Approved|Submitted)/.test(x.value) ? 'Not Started' : x.value; }; });
      f.onsubmit = async ev => { ev.preventDefault(); const st = {}, w = []; for (const [k, l] of K) { const s = f[k + '_s'].value || null, a = f[k + '_a'].value || null, x = f[k + '_t'].value; if (s && a && a < s) return $('#ate', el).textContent = t(l) + ': ' + t('approved before it was submitted'); if (/^Approved/.test(x) && !a) w.push(`${t(l)}: ${t('approved, but no approval date')}`); if (a && !/^Approved/.test(x)) w.push(`${t(l)}: ${t('has an approval date, but the status is {s}', { s: t(x) })}`); st[k] = { sub_act: s, app_act: a, status: x }; }
        const same = K.every(([k]) => ['sub_act', 'app_act', 'status'].every(q => (st[k][q] || null) === (it[k][q] || null))), ed = {}, rm = f.r.value.replace(/\r\n?/g, '\n').trim(); if (!same) ed.stages = st; if (f.v.value.trim() !== (it.validity || '')) ed.validity = f.v.value.trim(); if (rm !== authRem(it)) ed.remarks = rm; if (!Object.keys(ed).length) return close();
        if (!same && !await askCheck(w)) return; const b = $('button.btn.block', f); b.disabled = true; b.textContent = t('Saving…');
        try { await authSave(it, ed); close(); toast(t('Saved')); quiet(renderAuthorities); }
        catch (e) { b.disabled = false; b.textContent = t('Save'); $('#ate', el).textContent = e.message; } }; });
  }

  // ---- Ahmed: payments and variations are entered in the app; the Finance Update workbook is written by the app
  async function finOpen(last) { await heavy(); await loadScriptOnce(JSZIP[0], () => window.JSZip, JSZIP[1]); return window.LogEdit.financeOpen(window.JSZip, await (await api.financeFile(last.file_path)).arrayBuffer()); }
  async function finBox(last) { const h = $('#finb'); if (!h) return; let F; try { F = await finOpen(last); } catch (e) { h.innerHTML = `<div class="warnline">${esc(e.message)}</div>`; return; } if (!$('#finb')) return; const Q = window.LogEdit.financeCalc(F); S.fin = F;
    const used = F.pays.filter(p => p.type === 'Adv. Payment' || p.on || p.submitted), next = F.pays.find(p => p.type !== 'Adv. Payment' && !p.on && !p.submitted), vo = F.vos.filter(v => v.no || v.description), cls = { Paid: 'ok', Certified: 'info', Submitted: 'warn' };
    h.innerHTML = `<div class="card"><div class="ov-h">${t('Payments')}</div><div class="list">${used.map(p => `<div class="item" data-py="${p.r}" style="cursor:pointer"><div class="main"><div class="nm">${p.type === 'Adv. Payment' ? t('Advance payment') : esc(p.type)}</div><div class="meta">${p.net !== null ? aed(p.net) : ''}${p.paid ? ' · ' + t('paid') + ' ' + fmt(p.paid) : p.certified ? ' · ' + t('certified') + ' ' + fmt(p.certified) : p.submitted ? ' · ' + t('submitted') + ' ' + fmt(p.submitted) : ''}</div></div><span class="badge ${cls[p.status] || ''}">${t(p.status || 'Draft')}</span><span class="chev">›</span></div>`).join('')}</div>
      ${next ? `<button class="btn block" data-py="${next.r}" style="margin-top:10px">+ ${t('Add {n}', { n: esc(next.type) })}</button>` : ''}</div>
      <div class="card"><div class="ov-h">${t('Variations')}</div>${vo.length ? `<div class="list">${vo.map(v => `<div class="item" data-vo="${v.r}" style="cursor:pointer"><div class="main"><div class="nm">${esc(v.no || '')} ${esc(v.description || '')}</div><div class="meta">${aed(v.status === 'Approved' ? v.approvedValue : v.value)}</div></div><span class="badge ${v.status === 'Approved' ? 'ok' : 'warn'}">${t(v.status || 'Pending')}</span></div>`).join('')}</div>` : `<p class="small muted" style="margin:0">${t('No variation yet.')}</p>`}<button class="btn ghost block" id="voa" style="margin-top:10px">+ ${t('Add variation')}</button></div>`;
    $$('[data-py]', h).forEach(b => b.onclick = () => payForm(F, F.pays.find(p => p.r === +b.dataset.py), last)); $$('[data-vo]', h).forEach(b => b.onclick = () => voForm(F, F.vos.find(v => v.r === +b.dataset.vo), last)); $('#voa').onclick = () => { const v = F.vos.find(x => !x.no && !x.description); v ? voForm(F, v, last) : toast(t('The variations sheet is full.'), true); };
  }
  async function finSave(F, last, el, b, close) { const as = today(); b.disabled = true; b.textContent = t('Saving…');
    try { const blob = await window.LogEdit.financeSave(F, as), file = new File([blob], `${S.project.code} - Finance Update.xlsx`, { type: blob.type }), XLSX = await loadXLSX(), parsed = window.Finance.read(XLSX, XLSX.read(await file.arrayBuffer(), { type: 'array' })); if (!parsed.asOf) { parsed.asOf = as; parsed.summary.as_of = as; } await api.saveFinance(S.project.id, file, parsed); close(); toast(t('Finance update submitted')); quiet(renderPayments); }
    catch (e) { b.disabled = false; b.textContent = t('Save'); $('.err', el).textContent = e.message; } }
  const nm0 = s => { const v = String(s || '').replace(/[, ]/g, ''); return v === '' ? null : Number(v); };
  const finCopy = F => ({ ...F, pays: F.pays.map(x => ({ ...x })), vos: F.vos.map(x => ({ ...x })) });      // a form that is closed without saving changes nothing
  function payForm(F0, p0, last) { const F = finCopy(F0), p = F.pays.find(x => x.r === p0.r), adv = p.type === 'Adv. Payment', f0 = (n, l, v, a) => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(v ?? '')}" ${a}></div>`, dt = `type="date" max="${today()}"`, mon = 'inputmode="decimal" dir="ltr"';
    sheet(`<h2 style="margin:0">${adv ? t('Advance payment') : esc(p.type)}</h2><form id="pyf" style="margin-top:12px">${adv ? '' : `<div class="two">${f0('from', 'Period from', p.from, 'type="date"')}${f0('to', 'Period to', p.to, 'type="date"')}</div>${f0('work', 'Value of work done (AED, excl. VAT)', p.work, mon)}`}
      <div class="card flat" id="pyc" style="margin-bottom:12px"></div>
      <div class="two">${f0('submitted', 'Submitted on', p.submitted, dt)}${f0('certified', 'Certified on', p.certified, dt)}</div><div class="two">${f0('paid', 'Received on', p.paid, dt)}${f0('amount', 'Amount received (incl. VAT)', p.amount, mon)}</div>
      <div class="field"><label>${t('Remarks')}</label><textarea class="input" name="remarks" rows="2" maxlength="400">${esc(p.remarks || '')}</textarea></div><div class="err"></div><button class="btn block">${t('Save')}</button></form>`, (el, close) => { el.guard = true; const f = $('#pyf', el), old = { ...p };
      const read = () => { if (!adv) { p.from = f.from.value || null; p.to = f.to.value || null; p.work = nm0(f.work.value); p.date = p.to || p.date; } ['submitted', 'certified', 'paid'].forEach(k => p[k] = f[k].value || null); p.amount = nm0(f.amount.value); p.remarks = f.remarks.value.trim() || null; window.LogEdit.financeCalc(F);
        $('#pyc', el).innerHTML = `<div class="kv">${adv ? '' : `<span>${t('Advance recovery ({p}%)', { p: ltr(F.terms.rec * 100) })}</span><b>${p.recovery === null ? '–' : '− ' + aed(p.recovery)}</b><span>${t('Retention ({p}%)', { p: ltr(F.terms.ret * 100) })}</span><b>${p.retention === null ? '–' : '− ' + aed(p.retention)}</b>`}<span>${t('Net amount (excl. VAT)')}</span><b>${p.net === null ? '–' : aed(p.net)}</b><span>${t('With 5% VAT')}</span><b>${p.net === null ? '–' : aed(Math.round(p.net * 105) / 100)}</b></div>`; };
      f.oninput = read; read(); const cl = close;
      f.onsubmit = async ev => { ev.preventDefault(); read(); const err = m => { $('.err', el).textContent = m; }; if ((p.work !== null && p.work !== undefined && isNaN(p.work)) || (p.amount !== null && isNaN(p.amount))) return err(t('Check the numbers entered.')); if (!adv && p.work === null) return err(t('Enter the value of work done.')); if (p.certified && p.submitted && p.certified < p.submitted) return err(t('Certified before it was submitted.')); if (p.paid && !p.certified) return err(t('Enter the certified date first.')); if (!!p.paid !== !!p.amount) return err(t('Enter both the date and the amount received.')); if (p.from && p.to && p.to < p.from) return err(t('The period ends before it starts.'));
        const w = []; if (p.amount && p.net) { const v = p.net * 1.05; if (Math.abs(p.amount - v) > 1) w.push(Math.abs(p.amount - p.net) <= 1 ? t('The amount received equals the net amount without VAT.') : t('Amount received {a}. Net amount with VAT is {b}.', { a: aed(p.amount), b: aed(v) })); } if (p.work > F.terms.sum) w.push(t('The value of work done is more than the contract sum.')); if (!await askCheck(w)) return;
        finSave(F, last, el, $('button.btn.block', f), cl); }; });
  }
  function voForm(F0, v0, last) { const F = finCopy(F0), v = F.vos.find(x => x.r === v0.r), ne = !v.no && !v.description, f0 = (n, l, x, a = '') => `<div class="field"><label>${t(l)}</label><input class="input" name="${n}" value="${esc(x ?? '')}" ${a}></div>`;
    sheet(`<h2 style="margin:0">${t(ne ? 'Add variation' : 'Variation')}</h2><form id="vof" style="margin-top:12px"><div class="two">${f0('no', 'VO no.', v.no || 'VO-' + String(F.vos.filter(x => x.no).length + 1).padStart(2, '0'), 'required dir="ltr"')}${f0('submitted', 'Submitted on', v.submitted, `type="date" max="${today()}"`)}</div>${f0('description', 'Description', v.description, 'required maxlength="200"')}${f0('value', 'Value submitted (AED)', v.value, 'inputmode="decimal" dir="ltr"')}
      <div class="field"><label>${t('Status')}</label><select class="input" name="status">${['Pending', 'Approved', 'Rejected'].map(x => `<option value="${x}" ${x === (v.status || 'Pending') ? 'selected' : ''}>${t(x)}</option>`).join('')}</select></div><div class="two">${f0('approved', 'Approved on', v.approved, `type="date" max="${today()}"`)}${f0('approvedValue', 'Value approved (AED)', v.approvedValue, 'inputmode="decimal" dir="ltr"')}</div><div class="err"></div><button class="btn block">${t('Save')}</button></form>`, (el, close) => { el.guard = true; const f = $('#vof', el);
      f.onsubmit = ev => { ev.preventDefault(); const a = nm0(f.value.value), b = nm0(f.approvedValue.value), err = m => { $('.err', el).textContent = m; }; if (isNaN(a ?? 0) || isNaN(b ?? 0)) return err(t('Check the numbers entered.')); if (f.status.value === 'Approved' && (!f.approved.value || b === null)) return err(t('Enter the approval date and the approved value.'));
        Object.assign(v, { no: f.no.value.trim(), description: f.description.value.trim(), submitted: f.submitted.value || null, value: a, status: f.status.value, approved: f.approved.value || null, approvedValue: b }); finSave(F, last, el, $('button.btn.block', f), close); }; });
  }

  // ------------------------------------------------------------ ROUTER / BOOT
  // ============================================================ 2.58.0 (Amer 31-Dec-2026): "Report a problem" – every page has the link; the page, version, device and time are recorded by the app
  const PRST = { new: ['late', 'New'], fixing: ['rev', 'Being fixed'], solved: ['ok', 'Solved'] };
  function problemForm() {
    const page = location.hash || '#/home', title = ($('.subbar h1') || {}).textContent || t('Home'), shots = [];
    sheet(`<h2 style="margin:0 0 4px">${t('Report a problem')}</h2><p class="small muted" style="margin:0">${t('It goes to Eng. Amer. You get an alert when it is solved.')}</p><form id="prf" style="margin-top:12px"><div class="field"><label for="prt">${t('What went wrong, and what did you expect?')}</label><textarea class="input" id="prt" name="t" rows="5" maxlength="2000" dir="auto"></textarea></div>
      <div class="field"><label class="btn ghost block" for="pri" style="margin:0">${I.cam} ${t('Add a screenshot')}</label><input type="file" id="pri" accept="image/*" multiple class="hidden"><div id="prs" class="prs"></div><div class="small muted" style="margin-top:6px">${t('Up to 3 pictures. On a computer you can also paste one with Ctrl + V.')}</div></div>
      <p class="small muted">${t('Sent with it: page “{p}”, version {v}, your name, the device and the time.', { p: esc(title), v: `<bdi>${esc(CFG.version)}</bdi>` })}</p><div class="err" id="pre" role="alert"></div><button class="btn block">${t('Send')}</button></form>`, (el, close) => { el.guard = true;
      const draw = () => { $('#prs', el).innerHTML = shots.map((s, k) => `<span><img src="${s}" alt=""><button type="button" data-k="${k}" aria-label="${t('Remove')}">×</button></span>`).join(''); $$('[data-k]', $('#prs', el)).forEach(b => b.onclick = () => { shots.splice(+b.dataset.k, 1); draw(); }); };
      const add = async fs => { for (const f of fs) { if (shots.length >= 3) { $('#pre', el).textContent = t('Up to 3 pictures.'); break; } if (!/^image\//.test(f.type)) continue; try { let q = .8, m = 1600, b = await shrink(f, m, q); while (b.size > 550e3 && m > 700) { m -= 250; q = .7; b = await shrink(f, m, q); } shots.push(await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); })); draw(); } catch (e) { $('#pre', el).textContent = t('This picture could not be read.'); } } };
      $('#pri', el).onchange = e => { const f = [...e.target.files]; e.target.value = ''; add(f); }; el.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); add(f); } });
      $('#prf', el).onsubmit = async ev => { ev.preventDefault(); const v = $('#prt', el).value.trim(); if (v.length < 5) { $('#pre', el).textContent = t('Please describe the problem.'); return $('#prt', el).focus(); } const b = $('#prf button.btn.block:last-child', el); b.disabled = true; b.textContent = t('Sending…');
        try { await api.problemAdd({ project_id: S.project?.id || null, text: v, page: `${title} ${page}`.slice(0, 280), version: CFG.version, device: navigator.userAgent.slice(0, 280), shots }); close(); toast(t('Sent. Thank you.')); if (location.hash.startsWith('#/problems')) quiet(renderProblems); } catch (e) { b.disabled = false; b.textContent = t('Send'); $('#pre', el).textContent = t('It was not sent: {m}', { m: e.message }); } }; });
  }
  async function renderProblems() {
    shell('Reported problems', `<div class="empty">${t('Loading…')}</div>`, { back: true }); const L = await api.problems(), adm = isAdmin(), F = S.prF || (S.prF = 'open'), V = L.filter(x => F === 'all' || (F === 'open') === (x.status !== 'solved')), n = k => L.filter(x => k === 'all' || (k === 'open') === (x.status !== 'solved')).length, at = d => `<bdi>${new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</bdi>`;
    shell('Reported problems', `<button class="btn block mb" id="prn">${t('Report a problem')}</button><div class="chips" style="margin:0 0 10px">${[['open', 'Open'], ['solved', 'Solved'], ['all', 'All']].map(([k, l]) => `<button class="chip ${F === k ? 'on' : ''}" data-f="${k}">${t(l)} ${n(k)}</button>`).join('')}</div>
      ${V.length ? `<div class="list">${V.map(x => `<div class="item" data-pr="${x.id}" style="cursor:pointer"><div class="main"><div class="nm" dir="auto">${esc(x.text.length > 140 ? x.text.slice(0, 138) + '…' : x.text)}</div><div class="meta">${adm ? esc(x.by || '') + ' · ' : ''}${at(x.reported_at)}</div><div style="margin-top:4px"><span class="badge ${PRST[x.status][0]}">${t(PRST[x.status][1])}</span></div></div>${I.chev}</div>`).join('')}</div>` : `<div class="empty">${t('No problems in this list.')}</div>`}`, { back: true });
    $('#prn').onclick = problemForm; $$('[data-f]').forEach(b => b.onclick = () => { S.prF = b.dataset.f; soft(renderProblems); }); $$('[data-pr]').forEach(r => r.onclick = async () => { const x = L.find(q => q.id === +r.dataset.pr); let sh = []; try { sh = await api.problemShots(x.id); } catch (e) {}
      sheet(`<h2 style="margin:0 0 6px">${t('Problem {n}', { n: ltr(x.id) })}</h2><span class="badge ${PRST[x.status][0]}">${t(PRST[x.status][1])}</span><p dir="auto" style="white-space:pre-wrap;margin:12px 0">${esc(x.text)}</p>${sh.map(s => /^data:image\/(jpeg|png|webp);base64,/.test(s) ? `<img src="${esc(s)}" alt="" style="max-width:100%;border:1px solid var(--line,#ddd);border-radius:8px;margin-bottom:8px">` : '').join('')}
        <div class="kv" style="margin-top:8px">${kvi('Reported by', esc(x.by || ''))}${kvi('Date', at(x.reported_at))}${kvi('Page', `<bdi>${esc(x.page || '')}</bdi>`)}${kvi('Version', `<bdi>${esc(x.version || '')}</bdi>`)}${adm ? kvi('Device', `<bdi class="small">${esc(x.device || '')}</bdi>`) : ''}${x.solved_at ? kvi('Solved', at(x.solved_at)) : ''}</div>
        ${adm ? `<form id="pru" style="margin-top:14px"><div class="field"><label>${t('Status')}</label><select class="input" name="s">${Object.entries(PRST).map(([k, l]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${t(l[1])}</option>`).join('')}</select></div><div class="field"><label>${t('Answer to the person (optional)')}</label><textarea class="input" name="a" rows="2" maxlength="900" dir="auto">${esc(x.answer || '')}</textarea></div><div class="err"></div><button class="btn block">${t('Save')}</button></form>` : x.answer ? `<div class="card flat" style="margin-top:12px"><b class="small">${t('Answer')}</b><div dir="auto" style="white-space:pre-wrap">${esc(x.answer)}</div></div>` : ''}`, (el, close) => {
        if ($('#pru', el)) $('#pru', el).onsubmit = async ev => { ev.preventDefault(); const f = ev.target, b = $('button', f); b.disabled = true; try { await api.problemSet(x.id, { status: f.s.value, answer: f.a.value.trim() || null }); close(); toast(t('Saved')); quiet(renderProblems); } catch (e) { b.disabled = false; $('.err', f).textContent = e.message; } }; }); });
  }

  const routes = { '#/closeday': renderCloseDay, '#/pours': renderPours, '#/letters': renderLetters, '#/checks': renderChecks, '#/ahead': renderAhead, '#/whatif': renderWhatIf, '#/rates': renderRates, '#/delays': renderDelays, '#/model': renderModel, '#/boq': renderBoq, '#/dsr': renderDsr, '#/weekly': renderWeekly, '#/email': renderEmail, '#/weather': renderWeather, '#/hselog': renderHseLog, '#/home': renderHome, '#/progress': renderProgress, '#/daily': renderDaily, '#/photos': renderPhotos, '#/account': renderAccount,
    '#/settings': renderSettings, '#/overview': renderOverview, '#/reports': renderReports, '#/compare': renderCompare, '#/engineering': renderEngineering, '#/submit': renderSubmit, '#/qaqc': renderQAQC, '#/procurement': renderProcurement, '#/delivery': renderDelivery, '#/project': renderProject, '#/payments': renderPayments, '#/gallery': renderGallery, '#/reportphotos': renderReportPhotos, '#/safety': renderSafety, '#/makereports': renderMakeReports, '#/review': renderReview, '#/activity': renderActivity, '#/problems': renderProblems, '#/issues': renderIssues, '#/issue': renderIssue, '#/registers': renderIssues, '#/authorities': renderAuthorities, '#/admin/import': renderImport, '#/admin/users': renderUsers };
  // 2.47.0 (Amer 27-Dec: "make the user feel the application faster without losing anything")
  // (1) the last Home / Overview is shown at once, marked with its time, while the new figures load; kept on this device only, deleted at sign-out
  const SNAP = ['#/home', '#/overview'], curH = () => location.hash.split('?')[0] || '#/overview', lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { try { localStorage.removeItem(k); } catch (x) {} } };
  const snapDrop = () => { S.snapOn = null; $('#app').classList.remove('snap'); try { localStorage.removeItem('pc-snap'); } catch (e) {} };
  function snapUser() { if (api.mode === 'demo') return lsGet('pc-demo-u'); try { const k = Object.keys(localStorage).find(x => /^sb-.*-auth-token$/.test(x)); return k ? JSON.parse(localStorage.getItem(k)).user.id : null; } catch (e) { return null; } }
  function snapShow() {
    const s = lsGet('pc-snap'), h = curH(), p = s && s.h && s.h[h]; if (!p || location.hash.includes('?') || /[?&]n=1/.test(location.search) || s.v !== window.PC_CONFIG.version || s.l !== window.I18N.lang || !s.u || s.u !== snapUser() || Date.now() - p.t > 3 * 864e5) return;
    let pid = null; try { pid = localStorage.getItem('pc-project'); } catch (e) {} if (pid !== s.p) return;
    const d = new Date(p.t), same = d.toDateString() === new Date().toDateString(), hm = two2(d.getHours()) + ':' + two2(d.getMinutes());
    $('#app').innerHTML = p.b; $('#app').classList.add('snap'); S.snapOn = h; S.snapAt = same ? hm : fmt(isoOf(d)) + ' ' + hm;
    $('#app').insertAdjacentHTML('beforeend', `<div class="snapbar" id="snapb"><i></i><span>${t('As of {d} – updating…', { d: `<bdi>${S.snapAt}</bdi>` })}</span></div>`);
  }
  const two2 = n => String(n).padStart(2, '0'), isoOf = d => `${d.getFullYear()}-${two2(d.getMonth() + 1)}-${two2(d.getDate())}`;
  function snapSave(h) { setTimeout(() => { if (curH() !== h || location.hash.includes('?') || S.snapOn || !S.me || !S.project || $('.sheet-bg') || !$('main')) return;
    const c = $('#app').cloneNode(true); c.querySelectorAll('img[src^="blob:"], canvas, .snapbar').forEach(x => x.remove()); const b = c.innerHTML; if (b.length > 5e5) return;
    let s = lsGet('pc-snap'); if (!s || s.u !== S.me.id || s.p !== S.project.id || s.v !== window.PC_CONFIG.version || s.l !== window.I18N.lang) s = { u: S.me.id, p: S.project.id, v: window.PC_CONFIG.version, l: window.I18N.lang, h: {} };
    s.h[h] = { t: Date.now(), b }; lsSet('pc-snap', s); if (api.mode === 'demo') lsSet('pc-demo-u', S.me.id); }, 1200); }
  // (2) the page's data is asked for together at the start: the app remembers which reads each page made last time (names only, no data)
  const READS = ['calendars', 'activities', 'progressEntries', 'pours', 'letters', 'ahead', 'delays', 'workRates', 'accepted', 'registers', 'dailyDays', 'subLatest', 'subItems', 'subsDoneInP6', 'periods', 'issues', 'changes', 'seen', 'dailyReports', 'reports', 'programmeStatus', 'planCurve', 'procItems', 'dns'], WARM = {}; let REC = null;
  READS.forEach(n => { const f = api[n]; if (typeof f !== 'function') return; api[n] = function (...a) { const k = n + JSON.stringify(a), w = WARM[k]; if (REC && a[0] === REC.pid && !/\d{4}-\d\d-\d\d/.test(k) && !REC.m.has(k)) REC.m.set(k, [n, ...a.slice(1)]);
    if (w) { delete WARM[k]; if (Date.now() - w.at < 12000) return w.p; } return f.apply(api, a); }; });
  function warmUp(uid) { let pid = null; try { pid = localStorage.getItem('pc-project'); } catch (e) {} const h = curH(), w = lsGet('pc-warm'); if (!pid || !w || w.u !== uid || w.p !== pid || !w.h[h]) return;
    w.h[h].forEach(([n, ...a]) => { if (!READS.includes(n) || !api[n]) return; const p = api[n](pid, ...a); p.catch(() => {}); WARM[n + JSON.stringify([pid, ...a])] = { p, at: Date.now() }; }); }
  function warmSave(h) { const r = REC; REC = null; if (!r || !S.me || !S.project || r.pid !== S.project.id || curH() !== h) return; let w = lsGet('pc-warm'); if (!w || w.u !== S.me.id || w.p !== r.pid) w = { u: S.me.id, p: r.pid, h: {} }; w.h[h] = [...r.m.values()].slice(0, 24); lsSet('pc-warm', w); }
  // (3) the heavy parts (3D model, HSE report, PowerPoint, log PDFs) load right after the first page, or when a page needs them
  let HV = null; const heavy = () => HV || (HV = Promise.all(['xlsxmedia', 'dashxlsx', 'deckfill', 'deckreports', 'logpdf', 'logedit', 'model3d'].map(m => loadScriptOnce(`js/${m}.js`, () => false))).then(() => loadScriptOnce('js/hsereport.js', () => window.HseReport)).catch(e => { HV = null; throw e; }));
  async function route() {
    $$('.sheet-bg').forEach(x => x.remove());
    if (S.newVer) return location.reload();      // a new version is waiting: open the next page with it
    if (!S.me) { if (S.snapOn && S.snapOn !== curH()) { S.snapOn = null; $('#app').classList.remove('snap'); if ($('main')) $('main').innerHTML = `<div class="empty">${t('Loading…')}</div>`; } return; }
    if (S.me.must_change_password) return renderForcePassword();
    if (!S.project && !isAdmin()) { shell(null, `<div class="card">${t('Your account is ready. The administrator will give you access to a project.')}</div>`); return; }
    const h = location.hash.split('?')[0] || '#/overview';
    if (h !== '#/model' && S.m3v) { try { S.m3v.dispose(); } catch (e) {} S.m3v = null; if (S.m3play) { clearInterval(S.m3play); S.m3play = null; } }
    if (/[?&]n=1/.test(location.search)) { S.goNew = true; history.replaceState(null, '', location.pathname + location.hash); }   // opened from a phone notification
    if (h !== '#/dsr') DSR.fresh = null;
    const lp = loadNew().catch(() => {}); if (S.project && S.hasProg == null) S.hasProg = await api.programmeStatus(S.project.id).then(x => x.activities > 0).catch(() => true); await lp;
    try { if (!SNAP.includes(h)) await heavy(); await (NEEDS_BASE[h] && S.hasProg === false ? () => renderNoBase(h) : routes[h] || renderHome)();
      if (S.goNew && (location.hash.split('?')[0] || '#/overview') === h) { S.goNew = false; setTimeout(goToNew, 300); }
      if (REC) warmSave(h); if (SNAP.includes(h)) snapSave(h); setTimeout(() => heavy().catch(() => {}), 400); setTimeout(packAuto, 6000);
      if (AUTO.includes(h)) setTimeout(() => { if ((location.hash.split('?')[0]) === h) markSeen(NEWK[h].map(k => [k, '*'])); }, 1500);
    } catch (err) { if ((location.hash.split('?')[0] || '#/overview') !== h) return; console.error(err); toast(err.message, true); }
  }
  async function boot() {
    try {
      snapShow();
      let ses = await api.session().catch(e => { if (window.Offline && window.Offline.noNet(e)) return null; throw e; });
      if (!ses && window.Offline && snapUser()) { const c = await window.Offline.cachedMe(); if (c && c.id === snapUser() && (navigator.onLine === false || await fetch(window.PC_CONFIG.url, { mode: 'no-cors', cache: 'no-store' }).then(() => false).catch(() => true))) ses = { user: { id: c.id }, offline: true }; }      // no signal: the app opens with what is kept on the phone
      if (!ses) { snapDrop(); return renderLogin(); } if (window.Offline) window.Offline.uid = ses.user.id;
      warmUp(ses.user.id);
      const pjP = api.projects(); pjP.catch(() => {}); S.me = await api.me();
      if (!S.me) { snapDrop(); return renderLogin(); }
      if (S.me.language && S.me.language !== window.I18N.lang) window.I18N.setLang(S.me.language);
      if (/type=(invite|recovery)/.test(location.hash)) S.me.must_change_password = true;
      S.projects = await pjP;
      let saved = null; try { saved = localStorage.getItem('pc-project'); } catch (e) {}
      const p = S.projects.find(x => x.id === saved) || S.projects[0];
      if (window.Offline) window.Offline.recount().then(() => window.Offline.flush()).catch(() => {});
      if (p) { selectProject(p); REC = { pid: p.id, m: new Map() }; }
      route();
    } catch (err) { console.error(err);
      if (S.snapOn && (!navigator.onLine || /fetch|network|load failed/i.test(err.message))) { S.me = null; const b = $('#snapb'); if (b) { b.classList.add('off'); b.innerHTML = `<span>${t('No connection – figures as of {d}', { d: `<bdi>${S.snapAt}</bdi>` })}</span><button onclick="location.reload()">${t('Try again')}</button>`; } return; }
      toast(err.message, true); renderLogin(); }
  }
  window.addEventListener('hashchange', route);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadSW) return;   // a new version was installed in the background
      // 2.16.9: never reload under someone who is reading or working – only on Home, at the top, with nothing open
      const busy = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector('.sheet-bg') || !/^#\/home/.test(location.hash || '#/home') || window.scrollY > 50;
      if (!busy) location.reload(); else S.newVer = true, toast(t('A new version is ready – it opens the next time you start the app.')); });
  }
  boot();
})();
