/* MABANI PMCS – fills the Progress Dashboard workbook (.xlsm) for a new data date (App 2.4).
   Does exactly what macro "0. Import P6 (XER)" does, without Excel:
   – P6_Paste: one row per activity (ID, name, type, full WBS code, start, finish, actual start, actual finish, % complete by type)
   – Input: data date (C7, named DataDateCell), manpower on site this period (C12), P6 % scale = Auto (C48)
   Everything else (formulas, charts, macros, Log, Plan_Baseline, photos) is left as it is. Excel recalculates on opening
   (calcChain removed, fullCalcOnLoad). Works on the workbook XML directly – the file is never re-saved by a spreadsheet library. */
(function (root) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const serial = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5 + 25569;
  const col = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
  const TYPE = { TT_Task: 'Task Dependent', TT_Rsrc: 'Resource Dependent', TT_LOE: 'Level of Effort', TT_Mile: 'Start Milestone', TT_FinMile: 'Finish Milestone', TT_WBS: 'WBS Summary' };

  // the macro's P6_Paste rows from an XER (same order as the file)
  function pasteRows(XER, text) {
    const T = XER.parseXER(text);
    const W = {}; (T.PROJWBS?.rows || []).forEach(w => W[w.wbs_id] = w);
    const code = id => { let s = '', k = 0; while (W[id] && k < 50) { if (W[id].proj_node_flag === 'Y') return W[id].wbs_short_name + (s ? '.' + s : ''); s = W[id].wbs_short_name + (s ? '.' + s : ''); id = W[id].parent_wbs_id; k++; } return s; };
    const rAct = {}, rRem = {};
    (T.TASKRSRC?.rows || []).forEach(r => { rAct[r.task_id] = (rAct[r.task_id] || 0) + (+r.act_reg_qty || 0) + (+r.act_ot_qty || 0); rRem[r.task_id] = (rRem[r.task_id] || 0) + (+r.remain_qty || 0); });
    const d = s => (s && s.length >= 10 ? s.slice(0, 10) : null);
    let done = 0, active = 0;
    const rows = (T.TASK?.rows || []).map(t => {
      let pct;
      if (t.status_code === 'TK_Complete') pct = 1;
      else if (t.status_code === 'TK_NotStart') pct = 0;
      else if (t.complete_pct_type === 'CP_Phys') pct = (+t.phys_complete_pct || 0) / 100;
      else if (t.complete_pct_type === 'CP_Units') { const a = rAct[t.task_id] || 0, r = rRem[t.task_id] || 0; pct = a + r > 0 ? a / (a + r) : 0; }
      else { const od = +t.target_drtn_hr_cnt || 0, rd = +t.remain_drtn_hr_cnt || 0; pct = od > 0 ? (od - rd) / od : 0; }
      pct = Math.max(0, Math.min(1, pct));
      if (t.status_code === 'TK_Active') active++; if (t.status_code === 'TK_Complete') done++;
      return [t.task_code, t.task_name, TYPE[t.task_type] || t.task_type, code(t.wbs_id),
        d(t.act_start_date || t.early_start_date || t.restart_date), d(t.act_end_date || t.early_end_date || t.reend_date), d(t.act_start_date), d(t.act_end_date), pct];
    });
    const proj = (T.PROJECT?.rows || [])[0] || {};
    return { rows, done, active, recalc: proj.last_recalc_date || '' };
  }

  const NOF = { createFolders: false };   // no folder entries in the package (as Excel writes it)
  async function sheetPath(zip, name) {
    const wb = await zip.file('xl/workbook.xml').async('string');
    const m = new RegExp(`<sheet [^>]*name="${name}"[^>]*r:id="([^"]+)"`).exec(wb) || new RegExp(`<sheet [^>]*r:id="([^"]+)"[^>]*name="${name}"`).exec(wb);
    if (!m) throw new Error(`The workbook has no "${name}" sheet.`);
    const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const t = new RegExp(`<Relationship [^>]*Id="${m[1]}"[^>]*Target="([^"]+)"`).exec(rels) || new RegExp(`<Relationship [^>]*Target="([^"]+)"[^>]*Id="${m[1]}"`).exec(rels);
    return 'xl/' + t[1].replace(/^\/?xl\//, '');
  }

  // ---- write several cells of one row (keeps each cell's style, adds missing cells in column order, never touches formula cells)
  const colNum = c => { let n = 0; for (const ch of c) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
  function setRow(xml, rowNum, cells) {   // cells: { 'C': [value, 'n'|'s'] }
    const rre = new RegExp(`<row r="${rowNum}"([^>]*?)(/>|>([\\s\\S]*?)</row>)`); const m = rre.exec(xml);
    if (!m) throw new Error(`Row ${rowNum} not found on the sheet.`);
    const list = []; const cre = /<c r="([A-Z]+)\d+"([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g; let c;
    while ((c = cre.exec(m[3] || ''))) list.push({ col: c[1], attrs: c[2], body: c[4], xml: c[0] });
    for (const [col, [v, kind]] of Object.entries(cells)) {
      let cell = list.find(x => x.col === col);
      if (cell && /<f[ >]/.test(cell.body || '')) continue;        // formula cell (e.g. Log "Month key") – leave as is
      const attrs = cell ? cell.attrs.replace(/\s+t="[^"]*"/, '') : '';
      const x = v === null || v === undefined || v === '' ? `<c r="${col}${rowNum}"${attrs}/>`
        : kind === 's' ? `<c r="${col}${rowNum}"${attrs} t="inlineStr"><is><t>${esc(v)}</t></is></c>` : `<c r="${col}${rowNum}"${attrs}><v>${v}</v></c>`;
      if (cell) cell.xml = x; else list.push({ col, xml: x });
    }
    list.sort((p, q) => colNum(p.col) - colNum(q.col));
    const attrs = m[1].replace(/\s+spans="[^"]*"/, '');
    return xml.slice(0, m.index) + `<row r="${rowNum}"${attrs}>${list.map(x => x.xml).join('')}</row>` + xml.slice(m.index + m[0].length);
  }

  // the Log row of an issued report (same columns as the workbook's '2. Issue report' macro writes)
  function logCells(header, snap, reportType, savedOn) {
    const d = snap.data || {}, cm = snap.commercial || {}, out = {}, put = (name, v, kind = 'n') => { const i = header.indexOf(name); if (i >= 0 && v !== undefined) out[col(i)] = [v, kind]; };
    const ds = v => (v ? serial(v) : null);
    put('Data date', ds(snap.data_date)); put('Report No.', snap.report_no);
    put('Planned cum %', d.planned); put('Actual cum %', d.actual); put('Planned this period', d.planned_period); put('Actual this period', d.actual_period);
    put('SPI', d.spi); put('Slippage (days)', d.slippage); put('Earned value (AED)', d.earned_value);
    put('Manpower actual', d.manpower?.actual ?? null); put('Manpower planned', d.manpower?.planned ?? null);
    (d.packages || []).forEach(p => { put('Actual % – ' + p.name, p.actual); put('Planned % – ' + p.name, p.planned); });
    put('Saved on', savedOn); put('Forecast completion', ds(d.forecast));
    put('Approved VOs – no.', cm.vo_approved_no ?? 0); put('Approved VOs – value', cm.vo_approved_value ?? 0); put('Pending VOs – no.', cm.vo_pending_no ?? 0); put('Pending VOs – value', cm.vo_pending_value ?? 0);
    put('IPC No.', cm.ipc_no ?? 0); put('Certified to date', cm.certified ?? 0); put('Paid to date', cm.paid ?? 0); put('Advance %', cm.advance_pct ?? null);
    put('Advance recovered', cm.advance_recovered ?? 0); put('Retention %', cm.retention_pct ?? null); put('Retention held', cm.retention_held ?? 0);
    for (let k = 1; k <= 3; k++) { put('Key issue ' + k, (d.issues || [])[k - 1] || null, 's'); put('Look-ahead ' + k, (d.lookahead || [])[k - 1] || null, 's'); }
    // photo columns in their order (titles in the workbook may be older area names) – filled by frame slot
    ['Photo caption – ', 'Photo date – ', 'Photo file – '].forEach((pre, j) => {
      header.map((h, i) => (typeof h === 'string' && h.startsWith(pre)) ? i : -1).filter(i => i >= 0).forEach((i, slot) => {
        const ph = (d.photos || [])[slot] || {}; out[col(i)] = j === 1 ? [ds(ph.date), 'n'] : [j === 0 ? ph.caption || null : ph.file || null, 's'];
      });
    });
    (d.milestones || []).slice(0, 8).forEach((m, i) => { const k = i + 1; put(`Milestone ${k} – name`, m.name, 's'); put(`Milestone ${k} – baseline`, ds(m.baseline)); put(`Milestone ${k} – fcst`, ds(m.forecast)); put(`Milestone ${k} – slip`, m.slip ?? null); put(`Milestone ${k} – status`, m.status || null, 's'); });
    put('Report type', reportType, 's');
    return out;
  }

  // set one cell's value in a sheet XML (keeps its style); kind: 'n' number, 's' text
  function setCell(xml, ref, value, kind) {
    const re = new RegExp(`<c r="${ref}"([^>]*?)(/>|>[\\s\\S]*?</c>)`);
    const m = re.exec(xml); if (!m) throw new Error(`Cell ${ref} not found on the sheet.`);
    const attrs = m[1].replace(/\s+t="[^"]*"/, '');
    const cell = value === null || value === undefined || value === '' ? `<c r="${ref}"${attrs}/>`
      : kind === 's' ? `<c r="${ref}"${attrs} t="inlineStr"><is><t>${esc(value)}</t></is></c>` : `<c r="${ref}"${attrs}><v>${value}</v></c>`;
    return xml.slice(0, m.index) + cell + xml.slice(m.index + m[0].length);
  }

  // template = bytes of the last issued dashboard workbook; xerText = the P6 export (latin1 text)
  async function fill(JSZip, XER, template, xerText, opts) {
    const zip = await JSZip.loadAsync(template, { createFolders: false });
    const { rows, done, active, recalc } = pasteRows(XER, xerText);
    if (!rows.length) throw new Error('No activities found in the P6 export.');
    if (rows.length > 2000) throw new Error(rows.length + ' activities – the dashboard takes up to 2,000.');

    // ---- P6_Paste: same styles as the existing rows (date / percent), header row and titles kept
    const pPath = await sheetPath(zip, 'P6_Paste');
    let px = await zip.file(pPath).async('string');
    const sd = /<sheetData>([\s\S]*?)<\/sheetData>|<sheetData\/>/.exec(px);
    const row1 = (/<row r="1"[\s\S]*?<\/row>/.exec(sd[1] || '') || [''])[0];
    const styleOf = c => { const m = new RegExp(`<c r="${c}2"[^>]*\\ss="(\\d+)"`).exec(sd[1] || ''); return m ? ` s="${m[1]}"` : ''; };
    const sDate = styleOf('E'), sPct = styleOf('I');
    const note = `Imported ${opts.stamp || ''} by MABANI PMCS from: ${opts.fileName || 'P6 export'}  -  P6 data date ${recalc}  -  ${rows.length} activities`;
    // row 1: titles A–I as they are; O1 = import note
    const r1 = row1.replace(/<c r="O1"[\s\S]*?(<\/c>|\/>)/, '').replace('</row>', `<c r="O1" t="inlineStr"><is><t>${esc(note)}</t></is></c></row>`);
    const out = [r1];
    rows.forEach((r, i) => {
      const n = i + 2; let cells = '';
      for (let k = 0; k < 4; k++) cells += r[k] === null || r[k] === '' ? '' : `<c r="${col(k)}${n}" t="inlineStr"><is><t>${esc(r[k])}</t></is></c>`;
      for (let k = 4; k < 8; k++) cells += r[k] ? `<c r="${col(k)}${n}"${sDate}><v>${serial(r[k])}</v></c>` : `<c r="${col(k)}${n}"${sDate}/>`;
      cells += `<c r="I${n}"${sPct}><v>${r[8]}</v></c>`;
      if (n === 2) cells += `<c r="O2" t="inlineStr"><is><t>${esc(opts.fileName || '')}</t></is></c>`;
      out.push(`<row r="${n}">${cells}</row>`);
    });
    px = px.slice(0, sd.index) + `<sheetData>${out.join('')}</sheetData>` + px.slice(sd.index + sd[0].length);
    px = px.replace(/<dimension ref="[^"]*"\/>/, `<dimension ref="A1:O${rows.length + 1}"/>`);
    zip.file(pPath, px, NOF);

    const ss = zip.file('xl/sharedStrings.xml') ? await zip.file('xl/sharedStrings.xml').async('string') : '';
    const strs = []; const sre = /<si>([\s\S]*?)<\/si>/g; let q; while ((q = sre.exec(ss))) strs.push((q[1].match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'"));
    const reader = xml => (row, c) => { const m = new RegExp(`<c r="${c}${row}"([^>]*?)(?:/>|>([\\s\\S]*?)</c>)`).exec(xml); if (!m || !m[2]) return null; const v = (/<v>([\s\S]*?)<\/v>/.exec(m[2]) || [])[1]; const t = (/<t[^>]*>([\s\S]*?)<\/t>/.exec(m[2]) || [])[1]; return /t="s"/.test(m[1]) ? strs[+v] : t !== undefined ? t : v ?? null; };

    // ---- Input: data date, manpower, % scale
    const iPath = await sheetPath(zip, 'Input');
    let ix = await zip.file(iPath).async('string');
    ix = setCell(ix, 'C7', serial(opts.dataDate), 'n');
    if (opts.manpower !== null && opts.manpower !== undefined) ix = setCell(ix, 'C12', opts.manpower, 'n');
    ix = setCell(ix, 'C48', 'Auto', 's');
    // issues, look-ahead and frame captions (Input C85–C90 and the photo frame table) when the app issues the report
    if (opts.texts) {
      const T = opts.texts, rows = {};
      for (let k = 0; k < 3; k++) { rows[85 + k] = [(T.issues || [])[k] || null, 's']; rows[88 + k] = [(T.lookahead || [])[k] || null, 's']; }
      for (const [r, v] of Object.entries(rows)) ix = setRow(ix, +r, { C: v });
      const rd = reader(ix); let frameRow = 0; for (let r = 90; r <= 160 && !frameRow; r++) if (rd(r, 'B') === 'Area (frame title)') frameRow = r;
      if (frameRow) (T.captions || []).forEach((c, i) => { if (c !== undefined) ix = setRow(ix, frameRow + 1 + i, { C: [c || null, 's'] }); });
    }
    zip.file(iPath, ix, NOF);

    // the Log row (one per data date and report type) when the app issues the report
    if (opts.log) {
      const lPath = await sheetPath(zip, 'Log');
      let lx = await zip.file(lPath).async('string');
      const cellVal = reader(lx);
      let hRow = 0; for (let r = 1; r <= 10 && !hRow; r++) if (cellVal(r, 'A') === 'Data date') hRow = r;
      if (!hRow) throw new Error('Log header row ("Data date") not found.');
      const header = []; for (let i = 0; i < 120; i++) header.push(cellVal(hRow, col(i)));
      const typeCol = col(header.indexOf('Report type')), dd = serial(opts.log.data_date);
      let target = 0, firstEmpty = 0;
      for (let r = hRow + 1; r <= hRow + 400; r++) {
        if (!new RegExp(`<row r="${r}"`).test(lx)) { if (!firstEmpty) firstEmpty = r; break; }
        const a = cellVal(r, 'A');
        if ((a === null || a === '') && !firstEmpty) firstEmpty = r;
        if (a !== null && +a === dd && (cellVal(r, typeCol) || 'Weekly') === opts.log.report_type) { target = r; break; }
      }
      target = target || firstEmpty;
      if (!new RegExp(`<row r="${target}"`).test(lx)) lx = lx.replace('</sheetData>', `<row r="${target}"></row></sheetData>`);
      lx = setRow(lx, target, logCells(header, opts.log, opts.log.report_type, opts.savedOn));
      zip.file(lPath, lx, NOF);
    }

    // ---- recalculate everything when Excel opens it
    let wb = await zip.file('xl/workbook.xml').async('string');
    wb = /<calcPr[^>]*\/>/.test(wb) ? wb.replace(/<calcPr([^>]*?)\s*\/>/, (m, a) => `<calcPr${a.replace(/\s+fullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"/>`) : wb.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>');
    zip.file('xl/workbook.xml', wb, NOF);
    if (zip.file('xl/calcChain.xml')) {
      zip.remove('xl/calcChain.xml');
      zip.file('xl/_rels/workbook.xml.rels', (await zip.file('xl/_rels/workbook.xml.rels').async('string')).replace(/<Relationship [^>]*calcChain[^>]*\/>/, ''), NOF);
      zip.file('[Content_Types].xml', (await zip.file('[Content_Types].xml').async('string')).replace(/<Override [^>]*calcChain[^>]*\/>/, ''), NOF);
    }
    const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', mimeType: 'application/vnd.ms-excel.sheet.macroEnabled.12' });
    return { bytes, activities: rows.length, done, active, recalc };
  }

  const api = { fill, pasteRows, logCells, setRow };
  if (typeof module !== 'undefined') module.exports = api; else root.DashXlsx = api;
})(this);
