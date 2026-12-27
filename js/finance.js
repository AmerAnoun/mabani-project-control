/* Reads the Finance Update workbook (P241 - Finance Update.xlsx) uploaded by the Finance Manager.
   Summary sheet = the 11 dashboard fields (Input rows 72-82) + contract terms; Payment Register = one row per payment. */
(function (root) {
  const SUMMARY = [   // [label in column A, key]
    ['Update as of (month-end cut-off)', 'as_of'], ['Contract sum (AED, excl. VAT)', 'contract_sum'],
    ['Approved variations – number', 'vo_approved_no'], ['Approved variations – value', 'vo_approved_value'],
    ['Pending variations – number', 'vo_pending_no'], ['Pending variations – value', 'vo_pending_value'],
    ['Latest IPC No.', 'ipc_no'], ['Certified to date', 'certified'], ['Paid to date', 'paid'],
    ['Advance payment %', 'advance_pct'], ['Advance recovered to date', 'advance_recovered'],
    ['Retention %', 'retention_pct'], ['Retention held to date', 'retention_held'],
    ['Advance payment amount', 'advance_amount'], ['Advance outstanding', 'advance_outstanding'], ['Revised contract sum', 'revised_contract_sum'],
  ];
  const DASH_KEYS = ['vo_approved_no', 'vo_approved_value', 'vo_pending_no', 'vo_pending_value', 'ipc_no', 'certified', 'paid', 'advance_pct', 'advance_recovered', 'retention_pct', 'retention_held'];
  const num = v => (v === null || v === undefined || v === '' || isNaN(Number(v))) ? null : Number(v);
  const iso = v => { if (v === null || v === undefined || v === '') return null; if (typeof v === 'number') return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10); const s = String(v).trim(); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    // 2.44.2: a date typed as text, day first: 27/12/2026, 27-12-26, 27-Dec-2026, 27 December 2026
    const m = /^(\d{1,2})[\s\/.-]+(\d{1,2}|[A-Za-z]{3,9})[\s\/.,-]+(\d{4}|\d{2})$/.exec(s); if (!m) return null;
    const mo = /^\d/.test(m[2]) ? +m[2] : ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[2].slice(0, 3).toLowerCase()) + 1, y = m[3].length === 2 ? 2000 + +m[3] : +m[3], d = new Date(Date.UTC(y, mo - 1, +m[1]));
    return mo >= 1 && mo <= 12 && d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : null; };

  function read(XLSX, wb) {
    const need = ['Summary', 'Payment Register'];
    for (const n of need) if (!wb.Sheets[n]) throw new Error(`This is not the Finance Update file: sheet "${n}" is missing.`);
    const rows = XLSX.utils.sheet_to_json(wb.Sheets['Summary'], { header: 1, raw: true, defval: null, range: 0 });
    const summary = {}, missing = [];
    for (const [label, key] of SUMMARY) {
      const r = rows.find(x => x && String(x[0] || '').trim() === label);
      if (!r) { missing.push(label); continue; }
      summary[key] = key === 'as_of' ? iso(r[1]) : num(r[1]);
    }
    if (missing.length) throw new Error('Summary sheet changed – not found: ' + missing.join(', '));
    const blanks = DASH_KEYS.filter(k => summary[k] === null);
    if (blanks.length === DASH_KEYS.length) throw new Error('The Summary sheet has no values. Open the file in Excel, let it calculate, save it, then upload again.');
    const pr = XLSX.utils.sheet_to_json(wb.Sheets['Payment Register'], { header: 1, raw: true, defval: null, range: 0 });
    const hi = pr.findIndex(r => r && r[0] === 'S No' && r[1] === 'Payment Type'); if (hi < 0) throw new Error('Payment Register header row not found.');
    const H = pr[hi], col = n => H.indexOf(n);
    const dateCols = ['Date', 'Period From', 'Period To', 'Submitted On', 'Certified On', 'Paid On'];
    const register = pr.slice(hi + 1).filter(r => r && /^(Adv\. Payment|IPA \d+)$/.test(String(r[1] || '').trim())).map(r => {
      const o = {}; H.forEach((h, i) => { if (!h) return; o[h] = dateCols.includes(h) ? iso(r[i]) : (typeof r[i] === 'number' ? r[i] : (r[i] ?? null)); }); return o;
    }).filter(o => o['Payment Type'] === 'Adv. Payment' || o['Value of Workdone'] !== null || o['Submitted On'] || o['Certified On']);
    let variations = [];
    if (wb.Sheets['Variations']) {
      const vr = XLSX.utils.sheet_to_json(wb.Sheets['Variations'], { header: 1, raw: true, defval: null, range: 0 });
      const vh = vr.findIndex(r => r && r[0] === 'VO No.');
      if (vh >= 0) variations = vr.slice(vh + 1).filter(r => r && (r[0] || r[1])).map(r => ({ no: r[0], description: r[1], submitted: iso(r[2]), value_submitted: num(r[3]), status: r[4], approved: iso(r[5]), value_approved: num(r[6]) }));
    }
    if (col('Value of Workdone') < 0) throw new Error('Payment Register column "Value of Workdone" not found.');
    return { asOf: summary.as_of, summary, register, variations, blanks };
  }
  // 2.44.3 (Amer 27-Dec): Finance enters the money received incl. 5% VAT; the app and the reports show the certified amount (excl. VAT) of the payments received.
  // A certified payment that is not received yet stays unpaid; a part payment counts without its VAT.
  function paidNet(u) {
    if (!u || !u.summary) return u;
    let received = 0, sum = 0; const isN = v => typeof v === 'number' && v > 0;
    const register = (u.register || []).map(r => { const p = r['Paid Amount'], c = r['Certified Amount']; if (!isN(p)) return r; received += p;
      const n = isN(c) ? (p >= c ? c : Math.round(p / 1.05 * 100) / 100) : Math.round(p / 1.05 * 100) / 100; sum += n; return { ...r, 'Paid Amount': n }; });
    if (!received) return u;
    return { ...u, register, summary: { ...u.summary, paid: Math.round(sum * 100) / 100 } };
  }
  const api = { read, paidNet, SUMMARY, DASH_KEYS };
  if (typeof module !== 'undefined') module.exports = api; else root.Finance = api;
})(this);
