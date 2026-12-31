/* 2.61.0 (Amer 31-Dec-2026): the daily data check. Compares the logs, delivery notes, LPOs, inspections, casting register, HSE log, Authority Matrix and risks.
   The same code runs in the app (page "Entries to check") and in the server function push-send (alert at 08:00), so both always find the same points.
   run(D, H) -> [{ key, by, own, day, bad, what, msg, h }]   key: stable, a point accepted once stays away until the entry changes
   by = the person who entered it; own = whose part it is, when the entry has no person (doc, proc, site, auth, plan) */
(function (root) {
  const supKey = x => String(x || '').toLowerCase().replace(/\b(l\.?l\.?c|sole|co|est|fze|fzc|trading)\b/g, '').replace(/[^a-z0-9\u0600-\u06ff]/g, ''), squashRef = x => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const dGap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), unitK = u => String(u || '').toLowerCase().replace(/²/g, '2').replace(/³/g, '3').replace(/[.\s]/g, '').replace(/^(nos?|pcs?|pieces?|each|ea|number)$/, 'pcs').replace(/^(m2|sqm)$/, 'm2').replace(/^(m3|cum|cbm)$/, 'm3').replace(/^(ton|tons|tonnes?|mt|t)$/, 't');
  const NEED = { doc: 'submittal_upload', proc: 'plan_cards', site: 'daily', auth: 'authority', plan: 'review' };
  // whose part is it: the same rule as the cut-off reminders. The Authority Matrix belongs to the coordinator, not to the project manager who may also edit it
  const mine = (own, perms) => { const p = perms || []; return !!own && p.includes(NEED[own]) && !(own === 'auth' && p.includes('daily')); };
  function run(D, H) {
    const { t, ltr, esc, fmt } = H, today = () => H.today, O = [], sk = supKey, first = s => sk(String(s || '').split(/\s+/)[0]), LP = D.lpos.filter(l => !['subcontract', 'supplier'].includes(l.doc_type));
    const refs = Object.fromEntries(LP.map(l => [squashRef(l.po_number).replace(/^PO/, ''), l])), lpoOf = r => refs[squashRef(r).replace(/^PO/, '')], it = Object.fromEntries(D.items.map(i => [i.id, i])), mix = d => /ready.?mix|concrete/i.test(it[d.procurement_item_id]?.material || '') && /m/i.test(d.unit || '');
    const add = (k, e, bad, what, msg, h) => O.push({ key: k, by: e.entered_by, day: e.received_date || e.cast_date, bad, what, msg, h });
    D.dns.forEach(d => { const w = `${t('Delivery note')} ${d.dn_number ? ltr(d.dn_number) : ''} · ${d.supplier || '–'}`, l = lpoOf(d.order_ref), A = (c, bad, m) => add(`dn|${d.id}|${c}`, d, bad, w, m, '#/procurement'), own = LP.filter(x => sk(x.supplier) === sk(d.supplier) || (first(d.supplier).length > 3 && first(x.supplier) === first(d.supplier)));
      if (l && d.supplier && first(l.supplier) !== first(d.supplier)) A('lpo|' + squashRef(d.order_ref), true, t('LPO {n} belongs to {s}.', { n: ltr(esc(l.po_number)), s: esc(l.supplier) }));
      else if (!d.order_ref && own.length) A('noref', false, t('No LPO reference. This supplier has LPO {n}.', { n: ltr(esc(own[0].po_number)) }));
      else if (d.order_ref && !l && !it[d.procurement_item_id]?.subcontract_id) A('unk|' + squashRef(d.order_ref), false, t('LPO {n} is not in the app.', { n: ltr(esc(d.order_ref)) }));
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
    D.pours.forEach(p => { const w = `${t('Concrete pour')} · ${p.element}${p.area ? ' · ' + t(H.areas[p.area] || p.area) : ''}`, sl = p.details?.slump; if (sl != null && (+sl < 40 || +sl > 280)) add(`pour|${p.id}|slump|${sl}`, p, false, w, t('Slump {n} mm. Was it entered in cm?', { n: ltr(sl) }), '#/pours'); if (!p.activity_id) add(`pour|${p.id}|act`, p, false, w, t('No P6 activity is chosen.'), '#/pours'); });

    { const from = new Date(Date.parse(today()) - 30 * 864e5).toISOString().slice(0, 10); for (let i = O.length - 1; i >= 0; i--) if (O[i].day < from) O.splice(i, 1); }      // the rules above: last 30 days
    // ---- 2.61.0
    const T0 = today(), say = (k, own, bad, day, what, msg, h, by) => O.push({ key: k, own, by: by || null, bad, day: day || T0, what, msg, h }), sr = r => String(r || '').replace(/^.*?(?=(?:MAT|SD|PQD?|DS|MIR|WIR|MOS|DOC|TR)[-\d])/i, ''), nm = i => `${i.ref ? ltr(esc(sr(i.ref))) + ' · ' : ''}${esc(i.description)}`;
    // the submittal and inspection logs
    const S = (D.subs || []).filter(i => i.status !== 'NR'), EN = '#/engineering', QA = '#/qaqc', byRef = {};
    S.forEach(i => { const ins = i.kind === 'inspection' || i.extra?.kind === 'inspection' || /^(MIR|WIR) Log$/.test(i.log_name || ''), h = ins ? QA : EN, w = `${esc(String(i.log_name).replace(/ Log$/, ''))} · ${nm(i)}`, R = i.revisions || [], last = R[R.length - 1], id = `${i.log_name}|${i.sn}|${i.ref || ''}`;
      R.forEach((r, k) => { const v = `Rev.0${k}`, z = `${id}|${k}|${r.submitted}|${r.returned}|${r.code}`;
        if ((r.submitted && r.submitted > T0) || (r.returned && r.returned > T0)) say('sub|fut|' + z, 'doc', true, T0, w, t('{v}: a date is in the future.', { v }), h);
        if (r.submitted && r.returned && r.returned < r.submitted) say('sub|ord|' + z, 'doc', true, r.returned, w, t('{v}: returned {a}, before it was submitted {b}.', { v, a: fmt(r.returned), b: fmt(r.submitted) }), h);
        if (r.returned && !r.code) say('sub|code|' + z, 'doc', true, r.returned, w, t('{v}: returned {a}, but no code.', { v, a: fmt(r.returned) }), h);
        if (!r.returned && /^[ABCD]$/.test(r.code || '')) say('sub|ret|' + z, 'doc', true, r.submitted, w, t('{v}: Code {c}, but no return date.', { v, c: r.code }), h); });
      const insD = ins ? i.extra?.planned_approval : null, ret = ins && last?.returned;
      if (insD && ret && ret < insD) say(`ins|ord|${id}|${ret}|${insD}`, 'doc', true, ret, w, t('Returned {a}, before the inspection {b}.', { a: fmt(ret), b: fmt(insD) }), h);
      if (ins && last?.submitted && !insD && dGap(last.submitted, T0) >= 1) say(`ins|date|${id}`, 'doc', false, last.submitted, w, t('No inspection date.'), h);
      if (ins && i.status === 'UR' && last?.submitted && dGap(last.submitted, T0) > 7) { const steel = /reinforc|rebar|steel bar/i.test(i.description), p = steel && (D.allPours || D.pours).filter(q => q.cast_date >= last.submitted && !/pcc|blinding|pile(?! cap)/i.test(q.element)).sort((a, b) => a.cast_date < b.cast_date ? -1 : 1)[0];
        say(`ins|ur|${id}|${p ? p.cast_date : ''}`, 'doc', !!p, last.submitted, w, p ? t('No result since {a}, but concrete was cast on {b}.', { a: fmt(last.submitted), b: fmt(p.cast_date) }) : t('Under review since {a}. No result entered.', { a: fmt(last.submitted) }), h); }
      if (!ins && /^(PQ|Material Submittal) Log$/.test(i.log_name) && last?.submitted && !i.extra?.supplier) say(`sub|sup|${id}`, 'doc', false, last.submitted, w, t('Submitted without the name of the supplier or subcontractor.'), h);
      if (i.ref && !ins) { const k = squashRef(i.ref); (byRef[k] = byRef[k] || []).push(i); } });
    // one reference may cover several rows of the same log when they went out together: same dates and same code
    Object.values(byRef).forEach(A => { if (A.length < 2) return; const g = i => JSON.stringify((i.revisions || []).map(r => [r.submitted, r.returned, r.code])), logs = new Set(A.map(i => i.log_name)); if (logs.size === 1 && new Set(A.map(g)).size === 1) return;
      say(`sub|dup|${squashRef(A[0].ref)}|${A.map(i => i.log_name + i.sn).sort().join()}`, 'doc', true, null, `${t('Reference')} ${ltr(esc(sr(A[0].ref)))}`, t('The same reference is on: {l}.', { l: A.slice(0, 4).map(i => `“${esc(i.description)}” (${i.status})`).join(', ') }), EN); });
    // LPOs
    const PR = '#/procurement', num = l => squashRef(l.po_number).replace(/^[A-Z]+/, ''), paper = D.lpos.filter(l => !l.planned && l.po_number);
    paper.forEach((l, n) => { const w = `LPO ${ltr(esc(l.po_number))} · ${esc(l.supplier || '–')}`, a = num(l), d = /(?:^|\D)(20\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)/.exec(l.po_number), dd = d && `${d[1]}-${d[2]}-${d[3]}`, sc = ['subcontract', 'supplier'].includes(l.doc_type);
      const tw = a.length >= 5 && paper.slice(0, n).find(x => { const b = num(x); return b.length >= 5 && (a === b || (sk(x.supplier) !== sk(l.supplier) && Math.min(a.length, b.length) >= 5 && (a.endsWith(b) || b.endsWith(a)))); }); if (tw) say(`lpo|dup|${[l.id, tw.id].sort().join('|')}|${a}`, 'proc', true, l.po_date, w, t('The same number is on the LPO of {s} ({n}).', { s: esc(tw.supplier || '–'), n: ltr(esc(tw.po_number)) }), PR, l.entered_by);
      if (!sc && dd && l.po_date && !isNaN(Date.parse(dd)) && Math.abs(dGap(dd, l.po_date)) > 14) say(`lpo|date|${l.id}|${l.po_date}|${dd}`, 'proc', false, l.po_date, w, t('The number says {a}, the date is {b}.', { a: fmt(dd), b: fmt(l.po_date) }), PR, l.entered_by);
      if (l.po_date && l.po_date > T0) say(`lpo|fut|${l.id}|${l.po_date}`, 'proc', true, T0, w, t('The date is in the future.'), PR, l.entered_by); });
    // quantities per item: units that do not agree, more delivered than ordered
    D.items.forEach(i => { const N = D.dns.filter(d => d.procurement_item_id === i.id && d.qty != null), q = LP.filter(l => (l.item_ids || []).includes(i.id)).map(l => l.details?.qty?.[i.id]), known = q.filter(x => x && x.q != null), U = [...new Set([...known.map(x => unitK(x.u)), unitK(D.boqUnit?.[i.id])].filter(Boolean))], w = `${t('Quantities')} · ${esc(i.material)}`;
      N.forEach(d => { if (d.unit && U.length && !U.includes(unitK(d.unit))) say(`dn|${d.id}|unit|${unitK(d.unit)}`, 'proc', false, d.received_date, w, t('Delivery note {n} is in “{a}”, the order or BOQ is in “{b}”.', { n: ltr(esc(d.dn_number || '–')), a: esc(d.unit), b: esc(U.join(' / ')) }), PR, d.entered_by); });
      if (known.length && known.length === q.length && U.length === 1 && N.every(d => unitK(d.unit) === U[0])) { const o = known.reduce((s, x) => s + +x.q, 0), g = N.reduce((s, d) => s + +d.qty, 0); if (g > o * 1.05) say(`item|${i.id}|over|${o}|${g}`, 'proc', true, N[N.length - 1]?.received_date, w, t('Delivered {a}, ordered {b}.', { a: ltr(Math.round(g * 100) / 100), b: ltr(Math.round(o * 100) / 100) }), PR); } });
    // casting register
    D.pours.forEach(p => { const d = p.details || {}, w = `${t('Concrete pour')} · ${esc(p.element)}${p.area ? ' · ' + t(H.areas[p.area] || p.area) : ''}`; if (!d.wir) say(`pour|${p.id}|wir`, 'site', false, p.cast_date, w, t('No inspection number (WIR).'), '#/pours', p.entered_by);
      if (+d.cubes > 0) for (const [k, n] of [['r7', 7], ['r28', 28]]) if ((d[k] == null || d[k] === '') && dGap(p.cast_date, T0) > n + 2) say(`pour|${p.id}|${k}`, 'site', true, p.cast_date, w, t('The {n}-day cube result is missing.', { n }), '#/pours'); });
    // site
    (D.work || []).forEach(x => { if (x.kind === 'delivery' && dGap(x.day, T0) >= 3) say(`work|${x.id}|dn`, 'site', false, x.day, `${t('Daily report')} · ${esc(x.description || '')}`, t('Delivered on {d} without a delivery note. Upload the note, then press “It is correct”.', { d: fmt(x.day) }), '#/dsr', x.created_by); });
    if (D.hseLast !== undefined && D.siteOpen && (!D.hseLast || dGap(D.hseLast, T0) > 7)) say(`hse|${D.hseLast || 'none'}`, 'site', true, D.hseLast, t('HSE log'), D.hseLast ? t('No entry since {d}.', { d: fmt(D.hseLast) }) : t('No entry yet.'), '#/hselog');
    // Authority Matrix
    if (root.Registers?.authorityCheck || H.authorityCheck) (H.authorityCheck || root.Registers.authorityCheck)(D.auth || [], T0).forEach(c => say(`aut|${c.ref}|${c.k}|${c.why}|${c.st}`, 'auth', true, null, `${t('Authority Matrix')} · ${ltr(esc(c.ref.replace(/^P\d+-/, '')))} · ${esc(c.item)}`, t(c.why, { s: `“${t(c.st)}”` }) + '.', '#/authorities'));
    // a risk still open after its key issue was closed
    const cl = (D.issues || []).filter(i => i.status === 'closed'); (D.risks || []).forEach(r => { if (r.status !== 'Open') return; const x = cl.find(i => supKey(i.text).length > 12 && supKey(i.text) === supKey(r.description)); if (x) say(`risk|${r.id}|${x.id}`, 'plan', false, null, `${t('Risk')} · ${esc(r.description)}`, t('The key issue is closed, the risk is still open.'), '#/issues'); });
    return O.sort((a, b) => a.day === b.day ? (b.bad - a.bad) : a.day < b.day ? 1 : -1);
  }
  // raw tables -> what run() needs: pours of the last 30 days, the unit of the linked BOQ lines, is the site working
  function prep(x, now) {
    const from = new Date(Date.parse(now) - 30 * 864e5).toISOString().slice(0, 10), wk = new Date(Date.parse(now) - 7 * 864e5).toISOString().slice(0, 10), B = new Map((x.boq || []).map(b => [b.id, b])), U = {}, boqUnit = {};
    (x.links || []).forEach(l => { const b = B.get(l.boq_id); if (b) (U[l.item_id] = U[l.item_id] || []).push(b); }); Object.entries(U).forEach(([k, L]) => { const u = [...new Set(L.map(b => unitK(b.unit)))]; if (u.length === 1 && !['ls', 'item', 'na', ''].includes(u[0]) && L.every(b => b.qty != null)) boqUnit[k] = L[0].unit; });
    x.items.forEach(i => { if (i.boq_qty != null && i.boq_unit) boqUnit[i.id] = i.boq_unit; });
    return { ...x, allPours: x.pours, pours: x.pours.filter(p => p.cast_date >= from), boqUnit, siteOpen: (x.work || []).some(w => w.day >= wk), wir: (x.subs || []).filter(s => /^WIR/i.test(s.log_name || '')).map(s => ({ t: s.description || '', d: (s.revisions || []).map(r => r.submitted).filter(Boolean).sort()[0] || null })), auth: x.auth || [], risks: x.risks || [], issues: x.issues || [] };
  }
  const api = { run, prep, mine, supKey, squashRef }; root.Checks = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
