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

    // ---- Input: data date, manpower, % scale
    const iPath = await sheetPath(zip, 'Input');
    let ix = await zip.file(iPath).async('string');
    ix = setCell(ix, 'C7', serial(opts.dataDate), 'n');
    if (opts.manpower !== null && opts.manpower !== undefined) ix = setCell(ix, 'C12', opts.manpower, 'n');
    ix = setCell(ix, 'C48', 'Auto', 's');
    zip.file(iPath, ix, NOF);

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

  const api = { fill, pasteRows };
  if (typeof module !== 'undefined') module.exports = api; else root.DashXlsx = api;
})(this);
