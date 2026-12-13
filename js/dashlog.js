/* Reads the issued-report Log of a MABANI Progress Dashboard workbook (.xlsm/.xlsx)
   and turns each row into an Overview snapshot (+ a separate commercial part).
   Used by the app (admin upload) and by the planner's data-load script. */
(function (root) {
  const pct = v => (v === null || v === undefined || v === '') ? null : Math.round(Number(v) * 1e6) / 1e6;
  const num = v => (v === null || v === undefined || v === '' || isNaN(Number(v))) ? null : Number(v);
  const txt = v => (v === null || v === undefined) ? '' : String(v).replace(/^\s+|\s+$/g, '');
  function iso(v) {
    if (v === null || v === undefined || v === '') return null;
    if (v instanceof Date) return new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate())).toISOString().slice(0, 10);
    if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 86400000)); return d.toISOString().slice(0, 10); }
    const s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
  }

  function fromRows(header, rows, input) {
    const col = name => header.indexOf(name);
    const g = (r, name) => { const i = col(name); return i < 0 ? null : r[i]; };
    const pkgNames = header.filter(h => typeof h === 'string' && h.startsWith('Actual % – ')).map(h => h.slice('Actual % – '.length));
    const out = [];
    for (const r of rows) {
      const dd = iso(g(r, 'Data date')); if (!dd) continue;
      const milestones = [];
      for (let k = 1; k <= 12; k++) {
        const name = txt(g(r, `Milestone ${k} – name`)); if (!name) continue;
        milestones.push({ name, baseline: iso(g(r, `Milestone ${k} – baseline`)), forecast: iso(g(r, `Milestone ${k} – fcst`)),
          slip: num(g(r, `Milestone ${k} – slip`)), status: txt(g(r, `Milestone ${k} – status`)) });
      }
      const list = prefix => header.map((h, i) => (typeof h === 'string' && h.startsWith(prefix)) ? txt(r[i]) : '').filter(Boolean);
      out.push({
        data_date: dd,
        report_type: txt(g(r, 'Report type')) || 'Weekly',
        report_no: num(g(r, 'Report No.')),
        saved_on: g(r, 'Saved on') ? String(iso(g(r, 'Saved on'))) : null,
        data: {
          planned: pct(g(r, 'Planned cum %')), actual: pct(g(r, 'Actual cum %')),
          planned_period: pct(g(r, 'Planned this period')), actual_period: pct(g(r, 'Actual this period')),
          spi: num(g(r, 'SPI')), slippage: num(g(r, 'Slippage (days)')), earned_value: num(g(r, 'Earned value (AED)')),
          forecast: iso(g(r, 'Forecast completion')),
          commencement: input.commencement || null, completion: input.completion || null,
          manpower: { actual: num(g(r, 'Manpower actual')), planned: num(g(r, 'Manpower planned')) },
          packages: pkgNames.map(n => ({ name: n, planned: pct(g(r, 'Planned % – ' + n)), actual: pct(g(r, 'Actual % – ' + n)) })),
          milestones, issues: list('Key issue'), lookahead: list('Look-ahead'),
          photos: header.map((h, i) => (typeof h === 'string' && h.startsWith('Photo caption – ')) ? h.slice('Photo caption – '.length) : null).filter(Boolean)
            .map(area => ({ area, caption: txt(g(r, 'Photo caption – ' + area)), date: iso(g(r, 'Photo date – ' + area)), file: txt(g(r, 'Photo file – ' + area)) })),
        },
        commercial: {
          contract_sum: input.contract_sum || null,
          ipc_no: num(g(r, 'IPC No.')), certified: num(g(r, 'Certified to date')), paid: num(g(r, 'Paid to date')),
          advance_pct: num(g(r, 'Advance %')), advance_recovered: num(g(r, 'Advance recovered')),
          retention_pct: num(g(r, 'Retention %')), retention_held: num(g(r, 'Retention held')),
          vo_approved_no: num(g(r, 'Approved VOs – no.')), vo_approved_value: num(g(r, 'Approved VOs – value')),
          vo_pending_no: num(g(r, 'Pending VOs – no.')), vo_pending_value: num(g(r, 'Pending VOs – value')),
        },
      });
    }
    return out;
  }

  // wb = SheetJS workbook (read WITHOUT cellDates, so dates stay Excel serial numbers – no time-zone shift)
  function fromWorkbook(XLSX, wb) {
    const log = wb.Sheets['Log']; if (!log) throw new Error('This file has no "Log" sheet. Choose the Progress Dashboard workbook.');
    const aoa = XLSX.utils.sheet_to_json(log, { header: 1, raw: true, defval: null, range: 0 });
    const hi = aoa.findIndex(r => r && r[0] === 'Data date'); if (hi < 0) throw new Error('Log header row ("Data date") not found.');
    const input = {};
    const inp = wb.Sheets['Input'];
    if (inp) {
      const rows = XLSX.utils.sheet_to_json(inp, { header: 1, raw: true, defval: null });
      const find = label => { for (const x of rows) { const i = x ? x.indexOf(label) : -1; if (i >= 0) return x[i + 1]; } return null; };
      input.commencement = iso(find('Commencement date'));
      input.completion = iso(find('Revised completion date')) || iso(find('Completion date (incl. approved EOT)'));
      input.contract_sum = num(find('Contract sum (AED, excl. VAT)'));
      input.data_date = iso(find('Data date (cut-off)'));
      // photo frames of the dashboard (Input: 'Area (frame title)' table, 6 rows) – the dashboard macro matches photo files to these names
      const fi = rows.findIndex(x => x && x.some(c => c === 'Area (frame title)'));
      if (fi >= 0) { const c0 = rows[fi].indexOf('Area (frame title)'); input.frames = rows.slice(fi + 1, fi + 7).map(r => ({ area: txt(r && r[c0]), caption: txt(r && r[c0 + 1]) })).filter(f => f.area); }
    }
    // fixed planned curve (sheet Plan_Baseline: column "Date" + "Planned cum % (total, PW)")
    let curve = [];
    const pb = wb.Sheets['Plan_Baseline'];
    if (pb) {
      const rows = XLSX.utils.sheet_to_json(pb, { header: 1, raw: true, defval: null, range: 0 });
      const h = rows.findIndex(r => r && r.includes('Date') && r.some(c => typeof c === 'string' && c.startsWith('Planned cum %')));
      if (h >= 0) {
        const cd = rows[h].indexOf('Date'), cp = rows[h].findIndex(c => typeof c === 'string' && c.startsWith('Planned cum %'));
        for (const r of rows.slice(h + 1)) { const d = iso(r && r[cd]); if (!d) continue; const v = pct(r[cp]); if (v !== null) curve.push([d, Math.round(v * 1e5) / 1e5]); }
      }
    }
    return { input, curve, snapshots: fromRows(aoa[hi], aoa.slice(hi + 1), input) };
  }

  const api = { fromWorkbook, fromRows, iso };
  if (typeof module !== 'undefined') module.exports = api; else root.DashLog = api;
})(this);
