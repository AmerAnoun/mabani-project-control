/* Weekly HSE report: builds next week's workbook from last week's file (same format, styles kept).
   Edits the sheet XML directly so formatting, formulas and in-cell pictures survive. */
(function (root) {
  const XM = root.XlsxMedia || (typeof require !== 'undefined' ? require('./xlsxmedia.js') : null);
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const colNum = c => c.split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
  const splitRef = r => { const m = /^([A-Z]+)(\d+)$/.exec(r); return [m[1], +m[2]]; };
  const toSerial = iso => Math.round((Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5);
  const fromSerial = n => new Date(Date.UTC(1899, 11, 30) + n * 864e5).toISOString().slice(0, 10);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dmy = iso => `${iso.slice(8, 10)}-${MON[+iso.slice(5, 7) - 1]}-${iso.slice(0, 4)}`;
  const addDays = (iso, d) => fromSerial(toSerial(iso) + d);

  // ---------- one worksheet held as XML text
  function Sheet(xml, sst) {
    const cellRe = ref => new RegExp(`<c r="${ref}"(?=[\\s>/])[^>]*?(?:/>|>[\\s\\S]*?</c>)`);
    const api = {
      xml,
      get(ref) {
        const m = cellRe(ref).exec(api.xml); if (!m) return null;
        const c = m[0], t = (/\bt="([^"]+)"/.exec(c.slice(0, c.indexOf('>'))) || [])[1];
        const f = (/<f\b[^>]*>([\s\S]*?)<\/f>/.exec(c) || [])[1] || (/<f\b[^>]*\/>/.test(c) ? '(shared)' : null);
        const v = (/<v>([\s\S]*?)<\/v>/.exec(c) || [])[1];
        let value = null;
        if (t === 's' && v != null) value = sst[+v]; else if (t === 'inlineStr') value = unesc([...c.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join(''));
        else if (t === 'str') value = v != null ? unesc(v) : null; else if (v != null && t !== 'e') value = +v;
        return { value, formula: f, vm: (/\bvm="(\d+)"/.exec(c) || [])[1] || null, raw: c };
      },
      // value: string | number | null (clears). Keeps the cell style.
      set(ref, value) {
        const m = cellRe(ref).exec(api.xml);
        const s = m ? (/\bs="(\d+)"/.exec(m[0].slice(0, m[0].indexOf('>') + 1)) || [])[1] : null;
        const sa = s ? ` s="${s}"` : '';
        const cell = value === null || value === undefined || value === '' ? `<c r="${ref}"${sa}/>`
          : typeof value === 'number' ? `<c r="${ref}"${sa}><v>${value}</v></c>`
          : `<c r="${ref}"${sa} t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
        if (m) { api.xml = api.xml.slice(0, m.index) + cell + api.xml.slice(m.index + m[0].length); return; }
        if (value === null || value === undefined || value === '') return;
        const [col, row] = splitRef(ref);
        const rm = new RegExp(`<row r="${row}"[^>]*?(?:/>|>([\\s\\S]*?)</row>)`).exec(api.xml);
        if (!rm) throw new Error(`Row ${row} is missing in the report sheet.`);
        if (rm[0].endsWith('/>')) { const open = rm[0].slice(0, -2) + '>'; api.xml = api.xml.slice(0, rm.index) + open + cell + '</row>' + api.xml.slice(rm.index + rm[0].length); return; }
        const inner = rm[1], start = rm.index + rm[0].indexOf('>') + 1;
        let pos = inner.length;
        for (const cm of inner.matchAll(/<c r="([A-Z]+)\d+"/g)) if (colNum(cm[1]) > colNum(col)) { pos = cm.index; break; }
        api.xml = api.xml.slice(0, start + pos) + cell + api.xml.slice(start + pos);
      },
      // formula with its result, so the file is complete without opening it in Excel (Excel recalculates on open anyway)
      setF(ref, f, v) {
        api.set(ref, typeof v === 'number' ? v : 0);
        const m = cellRe(ref).exec(api.xml), sa = (/\bs="(\d+)"/.exec(m[0]) || [])[0];
        const cell = typeof v === 'string' ? `<c r="${ref}"${sa ? ' ' + sa : ''} t="str"><f>${esc(f)}</f><v>${esc(v)}</v></c>` : `<c r="${ref}"${sa ? ' ' + sa : ''}><f>${esc(f)}</f><v>${+v || 0}</v></c>`;
        api.xml = api.xml.slice(0, m.index) + cell + api.xml.slice(m.index + m[0].length);
      },
      clearRows(r1, r2, cols) { for (let r = r1; r <= r2; r++) for (const c of cols) if (cellRe(c + r).test(api.xml)) api.set(c + r, null); },
    };
    return api;
  }

  async function open(buf) {
    const z = await XM.unzipIndex(buf);
    const files = {}; for (const n of z.names()) files[n] = await z.bytes(n);
    const txt = n => files[n] ? new TextDecoder().decode(files[n]) : null;
    const wb = txt('xl/workbook.xml'); if (!wb) throw new Error('Not a valid Excel file.');
    const rels = {}; for (const r of txt('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)) rels[/Id="([^"]+)"/.exec(r[0])[1]] = 'xl/' + /Target="([^"]+)"/.exec(r[0])[1].replace(/^\/?xl\//, '');
    const sheets = {}; for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) sheets[unesc(/name="([^"]+)"/.exec(m[0])[1])] = rels[/r:id="([^"]+)"/.exec(m[0])[1]];
    const sstX = txt('xl/sharedStrings.xml') || '';
    const sst = [...sstX.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => unesc([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join('')));
    const need = ['Weekly Report', 'Incident Log', 'Observations', 'Inspections & TBT', 'Site Photos'];
    const miss = need.filter(n => !sheets[n]); if (miss.length) throw new Error('This is not the weekly HSE report format (missing sheet: ' + miss.join(', ') + ').');
    const sh = {}; for (const n of need) sh[n] = Sheet(txt(sheets[n]), sst);
    return { files, txt, sheets, sh };
  }

  // the data rows of sections 5–8 and the approvals header, found by their titles (one blank row is kept before the next section)
  function secRows(w) {
    const head = {}; for (let r = 30; r <= 400; r++) { const a = String(w.get('A' + r)?.value || ''); const m = /^\s*([5-9])\.\s/.exec(a); if (m && !head[m[1]]) head[m[1]] = r; }
    if (!head[5] || !head[6] || !head[7] || !head[8] || !head[9]) throw new Error('The Weekly Report sheet sections 5–9 are not in the usual format.');
    return { equip: [head[5] + 2, head[6] - 2], signs: [head[6] + 2, head[7] - 2], risks: [head[7] + 2, head[8] - 2], plan: [head[8] + 1, head[9] - 2], appr: head[9] + 1 };
  }
  // where the Weekly Report tables are (found by their labels, so rows can be added or removed)
  const STAT_LABELS = ['Man-Hours Worked', 'Safe Man-Hours', 'Fatalities', 'Lost Time Injuries', 'Restricted Work Cases', 'Medical Treatment Cases', 'First Aid Cases', 'Near Misses',
    'Property / Equipment Damage', 'Environmental Incidents', 'Unsafe Acts', 'Observations Closed', 'Toolbox Talks', 'Inductions', 'Inspections Carried Out', 'Warning Letters', 'Emergency Drills'];
  function layout(w) {
    const A = r => String(w.get('A' + r)?.value || '').trim(), L = { s: [] };
    for (let r = 1; r <= 400; r++) { const a = A(r);
      if (!L.mpHead && /^company\s*\/\s*category/i.test(a)) L.mpHead = r;
      else if (L.mpHead && !L.mpTotal && /^total$/i.test(a)) L.mpTotal = r;
      else if (/^Man-Hours Worked/i.test(a) && !L.s0) L.s0 = r;
      else if (/^LTI Frequency Rate/i.test(a)) L.rate = r; }
    if (!L.mpHead || !L.mpTotal || !L.s0 || !L.rate) throw new Error('The Weekly Report sheet is not in the usual format (manpower table / statistics not found).');
    STAT_LABELS.forEach((lb, i) => { if (!A(L.s0 + i).toLowerCase().startsWith(lb.toLowerCase())) throw new Error(`Statistics row "${lb}" not found where expected.`); });
    L.st = i => L.s0 + i;   // i = 0 man-hours … 16 drills
    L.mp = [L.mpHead + 1, L.mpTotal - 1];
    return L;
  }
  // shift every row from "at" by delta (delta < 0 deletes rows at … at-delta-1) in the Weekly Report sheet, its merges, validations and comment
  function shiftRows(R, w, at, delta) {
    const sr = (ref) => ref.replace(/(\$?[A-Z]{1,3}\$?)(\d+)/g, (m, c, n) => +n >= at ? c + (+n + delta) : m);
    if (delta < 0) {
      const lo = at, hi = at - delta - 1;
      w.xml = w.xml.replace(/<row r="(\d+)"[^>]*?(?:\/>|>[\s\S]*?<\/row>)/g, (m, n) => +n >= lo && +n <= hi ? '' : m);
      w.xml = w.xml.replace(/<mergeCell ref="[A-Z]+(\d+):[A-Z]+(\d+)"\/>/g, (m, a, b) => +a >= lo && +b <= hi ? '' : m);
      at = hi + 1;
    }
    w.xml = w.xml.replace(/<row r="(\d+)"/g, (m, n) => +n >= at ? `<row r="${+n + delta}"` : m)
      .replace(/<c r="([A-Z]+)(\d+)"/g, (m, c, n) => +n >= at ? `<c r="${c}${+n + delta}"` : m)
      .replace(/<f>([^<]*)<\/f>/g, (m, f) => '<f>' + f.split(/('[^']+'![^,)]+|[A-Za-z_]+![^,)]+)/).map((part, i) => i % 2 ? part : sr(part)).join('') + '</f>')
      .replace(/(<mergeCell ref=")([^"]+)"/g, (m, a, r) => a + sr(r) + '"')
      .replace(/(sqref=")([^"]+)"/g, (m, a, r) => a + sr(r) + '"')
      .replace(/(<dimension ref=")([^"]+)"/, (m, a, r) => a + sr(r) + '"');
    const mc = (w.xml.match(/<mergeCell /g) || []).length; w.xml = w.xml.replace(/<mergeCells count="\d+"/, `<mergeCells count="${mc}"`);
    // the sheet's comment (if any) moves with its cell
    const rels = R.txt(R.sheets['Weekly Report'].replace(/([^/]+)$/, '_rels/$1.rels')) || '';
    for (const m of rels.matchAll(/Target="\.\.\/([^"]+)"/g)) { const path = 'xl/' + m[1], x = R.txt(path); if (!x) continue;
      if (/comments/.test(path)) R.files[path] = new TextEncoder().encode(x.replace(/ref="([A-Z]+)(\d+)"/g, (q, c, n) => +n >= at ? `ref="${c}${+n + delta}"` : q));
      if (/vmlDrawing/.test(path)) R.files[path] = new TextEncoder().encode(x.replace(/<x:Row>(\d+)<\/x:Row>/g, (q, n) => +n + 1 >= at ? `<x:Row>${+n + delta}</x:Row>` : q)
        .replace(/<x:Anchor>([^<]*)<\/x:Anchor>/g, (q, a) => { const v = a.split(',').map(s => +s); [2, 6].forEach(i => { if (v[i] + 1 >= at) v[i] += delta; }); return `<x:Anchor>${v.join(', ')}</x:Anchor>`; })); }
  }
  // make a table have exactly "want" data rows (min 1); new rows copy the first row's look (height, styles, merges)
  function resize(R, w, first, last, want) {
    want = Math.max(1, want); const cur = last - first + 1;
    if (want === cur) return;
    if (want < cur) return shiftRows(R, w, first + want, want - cur);
    const rowX = (new RegExp(`<row r="${first}"[^>]*?(?:/>|>[\\s\\S]*?</row>)`).exec(w.xml) || [''])[0];
    const merges = [...w.xml.matchAll(new RegExp(`<mergeCell ref="([A-Z]+)${first}:([A-Z]+)${first}"/>`, 'g'))].map(m => [m[1], m[2]]);
    shiftRows(R, w, last + 1, want - cur);
    let add = '', mAdd = '';
    for (let r = last + 1; r < first + want; r++) {
      add += rowX.replace(/<row r="\d+"/, `<row r="${r}"`).replace(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g, (m, c, attrs) => `<c r="${c}${r}"${attrs.replace(/\s*t="[^"]*"/, '')}/>`);
      merges.forEach(([a, b]) => { mAdd += `<mergeCell ref="${a}${r}:${b}${r}"/>`; });
    }
    const lastRow = new RegExp(`(<row r="${last}"[^>]*?(?:/>|>[\\s\\S]*?</row>))`).exec(w.xml);
    w.xml = w.xml.slice(0, lastRow.index + lastRow[0].length) + add + w.xml.slice(lastRow.index + lastRow[0].length);
    if (mAdd) { w.xml = w.xml.replace('</mergeCells>', mAdd + '</mergeCells>'); const mc = (w.xml.match(/<mergeCell /g) || []).length; w.xml = w.xml.replace(/<mergeCells count="\d+"/, `<mergeCells count="${mc}"`); }
  }

  // drop-down lists of the template – the app offers exactly these values
  const LISTS = {
    incident: ['Fatality', 'LTI', 'Restricted Work Case', 'Medical Treatment Case', 'First Aid Case', 'Near Miss', 'Property Damage', 'Environmental', 'Fire'],
    category: ['PPE', 'Housekeeping', 'Excavation', 'Working at Height', 'Lifting', 'Electrical', 'Plant & Equipment', 'Fire', 'Welfare / Heat', 'Environmental', 'Traffic', 'Other'],
    risk: ['Low', 'Medium', 'High'],
    activity: ['Toolbox Talk', 'Inspection', 'Induction', 'Training', 'Emergency Drill', 'Warning Letter / Violation', 'Audit'] };

  // reads last week's report
  async function read(buf) {
    const R = await open(buf), w = R.sh['Weekly Report'];
    const g = r => w.get(r)?.value;
    const cut = g('F7');
    if (typeof cut !== 'number') throw new Error('Cut-off date (Weekly Report F7) is empty or not a date.');
    const open_obs = [];
    const ob = R.sh['Observations'];
    for (let r = 4; r <= 33; r++) { const e = ob.get('E' + r)?.value; if (e && String(ob.get('K' + r)?.value || '').toLowerCase() !== 'closed') open_obs.push(String(e)); }
    const photos = R.sh['Site Photos'];
    const layoutOK = ['A4', 'F4', 'A23', 'F23', 'A42', 'F42'].every((c, i) => String(photos.get(c)?.value || '').toUpperCase().replace(/\s+/g, ' ').trim() === 'PHOTO ' + (i + 1));
    const num = r => { const v = g(r); return typeof v === 'number' ? v : null; };
    const Ly = layout(w), S0 = i => Ly.st(i);
    const stats = { manhours_week: num('B' + S0(0)), manhours_to_date: num('D' + S0(0)), safe_manhours_to_date: num('D' + S0(1)), lti_to_date: num('D' + S0(3)), near_miss_to_date: num('D' + S0(7)), observations_to_date: num('D' + S0(10)), toolbox_talks_to_date: num('D' + S0(12)) };
    let staff = null; for (let r = Ly.mp[0]; r <= Ly.mp[1]; r++) if (/staff|supervision/i.test(String(g('A' + r) || ''))) { staff = { label: String(g('A' + r)), staff: num('B' + r) || 0, hours: num('E' + r) || 8 }; break; }
    const sec = secRows(w), txt = r => { const v = g(r); return v == null ? '' : String(v); };
    const rows = k => { const out = []; for (let r = sec[k][0]; r <= sec[k][1]; r++) out.push(r); return out; };
    const sections = {
      equipment: rows('equip').map(r => ({ name: txt('A' + r), qty: num('B' + r), cert: txt('C' + r), lic: txt('D' + r), check: txt('E' + r), remarks: txt('F' + r) })).filter(x => x.name),
      signs: rows('signs').map(r => ({ item: txt('A' + r), avail: txt('B' + r), cond: txt('C' + r), remarks: txt('D' + r) })).filter(x => x.item),
      risks: rows('risks').map(r => ({ act: txt('A' + r), loc: txt('B' + r), haz: txt('D' + r), ctrl: txt('F' + r) })).filter(x => x.act),
      plan: rows('plan').map(r => txt('A' + r).replace(/^\s*\d+[.)]\s*/, '')).filter(Boolean) };
    const obs = [];
    for (let r = 4; r <= 33; r++) { const e = ob.get('E' + r)?.value; if (!e) continue; const v = c => ob.get(c + r)?.value, dt = x => typeof x === 'number' ? fromSerial(x) : (x ? String(x) : '');
      obs.push({ ref: String(v('A') || ''), day: dt(v('B')), location: String(v('C') || ''), category: String(v('D') || ''), text: String(e), risk: String(v('F') || ''), responsible: String(v('G') || ''), action: String(v('H') || ''), target: dt(v('I')), closed_on: dt(v('J')), status: String(v('K') || '') }); }
    return { report_no: g('F4'), week: g('F5'), cutoff: fromSerial(cut), prepared_by: g('B8'), open_obs, obs, layoutOK, stats, calculated: stats.manhours_to_date !== null,
      sections, staff, names: { prepared: txt('B8'), approved: txt('B' + (sec.appr + 2)), consultant: txt('B' + (sec.appr + 3)) } };
  }

  const nextNo = s => String(s || '').replace(/(\d+)(?!.*\d)/, d => String(+d + 1).padStart(d.length, '0'));
  const SLOTS = [['A5', 'B19', 'B20', 'B21'], ['F5', 'G19', 'G20', 'G21'], ['A24', 'B38', 'B39', 'B40'], ['F24', 'G38', 'G39', 'G40'], ['A43', 'B57', 'B58', 'B59'], ['F43', 'G57', 'G58', 'G59']];

  // photos: [{ bytes: Uint8Array (jpeg), description, location, date: 'yyyy-mm-dd' }] up to 6
  async function build(buf, { cutoff, reportDate = null, photos = [], manpower = null, entries = null, sections = null, names = null }) {
    const R = await open(buf), prev = await read(buf);
    if (!prev.layoutOK) throw new Error('The Site Photos sheet layout has changed (PHOTO 1…6 labels not found).');
    const w = R.sh['Weekly Report'];
    // shared formulas become plain cells (their formulas are written again below), so rows can move safely
    w.xml = w.xml.replace(/<f t="shared"[^>]*\/>/g, '').replace(/<f t="shared"[^>]*>([^<]*)<\/f>/g, '<f>$1</f>');
    const no = nextNo(prev.report_no), week = (+prev.week || 0) + 1;
    w.set('F4', no); w.set('F5', week); w.set('F7', toSerial(cutoff));
    // previous cumulative = last week's project-to-date (cached values)
    const L0 = layout(w);
    for (let r = L0.st(0); r <= L0.st(16); r++) {
      const d = w.get('D' + r); if (!d) continue;
      if (typeof d.value !== 'number') throw new Error('Open last week\'s report in Excel, save it, then try again (totals in column D are not calculated).');
      w.set('C' + r, d.value);
      const b = w.get('B' + r); if (b && !b.formula) w.set('B' + r, 0);   // this-week counts typed by hand → 0
    }
    // manpower table: one row per category given (2.12.1: staff row + every trade of the app's Daily list), the table grows or shrinks to fit
    if (manpower?.rows) {
      let L = layout(w); resize(R, w, L.mp[0], L.mp[1], manpower.rows.length); L = layout(w);
      manpower.rows.forEach((m, i) => { const r = L.mp[0] + i;
        w.set('A' + r, m.label); w.set('B' + r, m.staff || 0); w.set('C' + r, m.labour || 0); w.set('E' + r, m.hours || window.PC_RULES.hours); w.set('F' + r, m.days || 0); w.set('H' + r, m.remarks || null);
        w.set('G' + r, Math.round((m.manDays || 0) * (m.hours || window.PC_RULES.hours))); });
    } else if (manpower) {
      if (!/company/i.test(String(w.get('A11')?.value || '')) || !/total/i.test(String(w.get('A16')?.value || ''))) throw new Error('The manpower table in the Weekly Report sheet is not in the usual place (rows 12–15).');
      const put = (r, m) => { w.set('A' + r, m.label); w.set('C' + r, m.labour); w.set('F' + r, m.days); w.set('H' + r, m.remarks || null);
        const hrs = +(w.get('E' + r)?.value) || 8; w.set('G' + r, Math.round(m.manDays * hrs)); };
      put(12, manpower.mabani);
      if (manpower.siteDays !== undefined) w.set('F13', manpower.siteDays);
      const subs = manpower.subs || [];
      [14, 15].forEach((r, i) => { const m = subs[i]; if (m) put(r, m); else ['A', 'B', 'C', 'F', 'G', 'H'].forEach(c => w.set(c + r, c === 'G' ? 0 : null)); });
    }
    // logs: from the app's HSE log when given (finalised in the app), otherwise one NIL line for the person to complete in Excel
    const il = R.sh['Incident Log']; il.clearRows(4, 33, 'ABCDEFGHIJKL'.split(''));
    const from = addDays(cutoff, -6), sd = d => (d && /^\d{4}-\d\d-\d\d/.test(d) ? toSerial(d.slice(0, 10)) : (d || null));
    const inc = entries?.incidents || [];
    if (inc.length) inc.slice(0, 30).forEach((x, i) => { const r = 4 + i;
      [['A', x.ref || `INC-${String(week).padStart(2, '0')}-${i + 1}`], ['B', sd(x.day)], ['C', x.time], ['D', x.location], ['E', x.type], ['F', x.description], ['G', x.person], ['H', x.injury], ['I', x.action], ['J', x.root], ['K', x.corrective], ['L', x.status || 'Open']].forEach(([c, v]) => il.set(c + r, v ?? null)); });
    else { il.set('A4', 'NIL'); il.set('B4', toSerial(cutoff)); il.set('F4', `No accidents, incidents or near misses reported during the period ${dmy(from).slice(0, 6).replace('-', ' ')} – ${dmy(cutoff).replace(/-/g, ' ')}`);
      il.set('H4', 'None'); il.set('L4', 'Closed'); }
    const ob = R.sh['Observations']; ob.clearRows(4, 33, 'ABCDEFGHIJK'.split(''));
    (entries?.observations || []).slice(0, 30).forEach((x, i) => { const r = 4 + i;
      [['A', x.ref], ['B', sd(x.day)], ['C', x.location], ['D', x.category], ['E', x.text], ['F', x.risk], ['G', x.responsible], ['H', x.action], ['I', sd(x.target)], ['J', sd(x.closed_on)], ['K', x.closed_on ? 'Closed' : 'Open']].forEach(([c, v]) => ob.set(c + r, v ?? null)); });
    const it = R.sh['Inspections & TBT']; it.clearRows(4, 33, 'ABCDEFG'.split(''));
    (entries?.activities || []).slice(0, 30).forEach((x, i) => { const r = 4 + i;
      [['A', sd(x.day)], ['B', x.type], ['C', x.topic], ['D', x.by], ['E', x.attendees === '' || x.attendees == null ? null : +x.attendees], ['F', x.findings], ['G', x.status || 'Done']].forEach(([c, v]) => it.set(c + r, v ?? null)); });
    // the Inspections & TBT drop-down gains "Warning Letter / Violation" (counted in statistics row 35)
    it.xml = it.xml.replace(/"Toolbox Talk,Inspection,Induction,Training,Emergency Drill,Audit"/, '"' + LISTS.activity.join(',') + '"');
    // sections 5–8 and names, as reviewed in the app
    if (sections) {
      // bottom section first, so the rows found for the upper ones stay valid
      const want = { plan: (sections.plan || []).filter(Boolean), risks: sections.risks || [], signs: sections.signs || [], equip: sections.equipment || [] };
      for (const k of ['plan', 'risks', 'signs', 'equip']) { const sc = secRows(w); resize(R, w, sc[k][0], sc[k][1], want[k].length); }
      const sec = secRows(w), fill = (k, list, put) => { for (let r = sec[k][0], i = 0; r <= sec[k][1]; r++, i++) put(r, list[i]); };
      fill('equip', want.equip, (r, x) => { w.set('A' + r, x?.name || null); w.set('B' + r, x && x.qty != null && x.qty !== '' ? +x.qty : null); w.set('C' + r, x?.cert || null); w.set('D' + r, x?.lic || null); w.set('E' + r, x?.check || null); w.set('F' + r, x?.remarks || null); });
      fill('signs', want.signs, (r, x) => { w.set('A' + r, x?.item || null); w.set('B' + r, x?.avail || null); w.set('C' + r, x?.cond || null); w.set('D' + r, x?.remarks || null); });
      fill('risks', want.risks, (r, x) => { w.set('A' + r, x?.act || null); w.set('B' + r, x?.loc || null); w.set('D' + r, x?.haz || null); w.set('F' + r, x?.ctrl || null); });
      fill('plan', want.plan, (r, x) => w.set('A' + r, x ? `${r - sec.plan[0] + 1}. ${x}` : null));
      // drop-downs follow the tables
      w.xml = w.xml.replace(/(<dataValidation\b[^>]*?sqref=")[^"]*("[^>]*>\s*<formula1>"Yes,No,N\/A")/, `$1B${sec.signs[0]}:B${sec.signs[1]} C${sec.equip[0]}:E${sec.equip[1]}$2`)
        .replace(/(<dataValidation\b[^>]*?sqref=")[^"]*("[^>]*>\s*<formula1>"Good,Needs Repair,Replace")/, `$1C${sec.signs[0]}:C${sec.signs[1]}$2`);
    }
    if (names) { const sec = secRows(w); if (names.prepared) w.set('B8', names.prepared); if (names.approved) w.set('B' + (sec.appr + 2), names.approved); if (names.consultant) w.set('B' + (sec.appr + 3), names.consultant); }
    // site photos
    const ps = R.sh['Site Photos'];
    const a1 = String(ps.get('A1')?.value || '');
    ps.set('A1', /\(WEEK ENDING [^)]*\)/i.test(a1) ? a1.replace(/\(WEEK ENDING [^)]*\)/i, `(WEEK ENDING ${dmy(cutoff).toUpperCase()})`) : a1);
    // photos: pictures placed over each frame (works in every Excel version; in-cell pictures are removed)
    SLOTS.forEach(([pic, dsc, loc, dt], i) => {
      const p = photos[i];
      if (ps.get(pic)) ps.set(pic, null);
      ps.set(dsc, p ? p.description || '' : null); ps.set(loc, p ? p.location || '' : null); ps.set(dt, p ? dmy(p.date) : null);   // as text: the date cells are not always date-formatted (typed by hand in earlier reports)
    });
    // label columns (A and F: "Description:", "Location:", "Date:") wide enough for the bold labels
    ps.xml = ps.xml.replace(/<col\b[^>]*>/g, c => { const mn = +(/min="(\d+)"/.exec(c) || [])[1], mx = +(/max="(\d+)"/.exec(c) || [])[1], wd = +(/width="([\d.]+)"/.exec(c) || [])[1];
      return mn === mx && (mn === 1 || mn === 6) && wd < 15 ? c.replace(/width="[\d.]+"/, 'width="15"') : c; });
    placePictures(R, 'Site Photos', ps, photos);
    // drop stale cached results of formulas, so next week's run knows whether Excel has recalculated and saved this file
    for (const n of Object.keys(R.sh)) R.sh[n].xml = R.sh[n].xml.replace(/(<f\b[^>]*>[^<]*<\/f>|<f\b[^>]*\/>)<v>[^<]*<\/v>/g, '$1');
    if (entries) finalise(w, it, cutoff, il, ob, reportDate);
    for (const n of Object.keys(R.sheets)) if (R.sh[n]) R.files[R.sheets[n]] = new TextEncoder().encode(R.sh[n].xml);
    // force recalculation in Excel; drop the stale calculation chain
    delete R.files['xl/calcChain.xml'];
    const enc = s => new TextEncoder().encode(s);
    R.files['xl/_rels/workbook.xml.rels'] = enc(R.txt('xl/_rels/workbook.xml.rels').replace(/<Relationship\b[^>]*calcChain[^>]*\/>/, ''));
    R.files['[Content_Types].xml'] = enc(R.txt('[Content_Types].xml').replace(/<Override PartName="\/xl\/calcChain.xml"[^>]*\/>/, ''));
    let wb = R.txt('xl/workbook.xml');
    wb = /<calcPr\b/.test(wb) ? wb.replace(/<calcPr\b([^>]*?)\/?>/, (m, a) => `<calcPr${a.replace(/\s*fullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"/>`) : wb.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>');
    R.files['xl/workbook.xml'] = enc(wb);
    const blob = await zip(R.files);
    const v = r => +(w.get(r)?.value) || 0, LS = layout(w).st;
    const stats = entries ? { manhours_week: v('B' + LS(0)), manhours_to_date: v('D' + LS(0)), safe_manhours_to_date: v('D' + LS(1)), lti_to_date: v('D' + LS(3)), near_miss_to_date: v('D' + LS(7)), observations_to_date: v('D' + LS(10)), toolbox_talks_to_date: v('D' + LS(12)) } : null;
    return { blob, stats, model: entries ? model(R, cutoff, reportDate) : null, report_no: no, week, name: `${window.PC_CODE}-Weekly HSE Report ${String(week).padStart(2, '0')}.xlsx`, prev };
  }

  // everything on the sheets, as plain data, for the PDF made by the app (same content as the workbook)
  function model(R, cutoff, reportDate) {
    const w = R.sh['Weekly Report'], L = layout(w), sec = secRows(w);
    const val = (sh, ref) => sh.get(ref)?.value, s = (sh, ref) => { const x = val(sh, ref); return x == null ? '' : String(x); }, nm = (sh, ref) => +(val(sh, ref)) || 0;
    const dt = x => typeof x === 'number' ? dmy(fromSerial(x)) : (x || '');
    const rows = (a, b, f) => { const out = []; for (let r = a; r <= b; r++) out.push(f(r)); return out; };
    const info = rows(4, 8, r => [[s(w, 'A' + r), s(w, 'B' + r)], [s(w, 'E' + r), r >= 6 ? dt(val(w, 'F' + r)) : s(w, 'F' + r)]]);
    const log = (sh, cols, dateCols) => rows(4, 33, r => cols.map(c => dateCols.includes(c) ? dt(val(sh, c + r)) : s(sh, c + r))).filter(x => x.some(Boolean));
    return {
      title: s(w, 'A1'), info,
      manpower: rows(L.mp[0], L.mp[1], r => ({ cat: s(w, 'A' + r), staff: nm(w, 'B' + r), labour: nm(w, 'C' + r), total: nm(w, 'D' + r), hours: nm(w, 'E' + r), days: nm(w, 'F' + r), mh: nm(w, 'G' + r), remarks: s(w, 'H' + r) })),
      mpTotal: { staff: nm(w, 'B' + L.mpTotal), labour: nm(w, 'C' + L.mpTotal), total: nm(w, 'D' + L.mpTotal), mh: nm(w, 'G' + L.mpTotal) },
      stats: rows(L.st(0), L.st(16), r => ({ label: s(w, 'A' + r), week: nm(w, 'B' + r), prev: nm(w, 'C' + r), todate: nm(w, 'D' + r), notes: s(w, 'E' + r) })),
      rates: [L.rate, L.rate + 1].map(r => ({ label: s(w, 'A' + r), week: nm(w, 'B' + r), todate: nm(w, 'C' + r), formula: s(w, 'D' + r) })),
      equipment: rows(sec.equip[0], sec.equip[1], r => ({ name: s(w, 'A' + r), qty: val(w, 'B' + r) ?? '', cert: s(w, 'C' + r), lic: s(w, 'D' + r), check: s(w, 'E' + r), remarks: s(w, 'F' + r) })).filter(x => x.name),
      signs: rows(sec.signs[0], sec.signs[1], r => ({ item: s(w, 'A' + r), avail: s(w, 'B' + r), cond: s(w, 'C' + r), remarks: s(w, 'D' + r) })).filter(x => x.item),
      risks: rows(sec.risks[0], sec.risks[1], r => ({ act: s(w, 'A' + r), loc: s(w, 'B' + r), haz: s(w, 'D' + r), ctrl: s(w, 'F' + r) })).filter(x => x.act),
      plan: rows(sec.plan[0], sec.plan[1], r => s(w, 'A' + r)).filter(Boolean),
      approvals: rows(sec.appr + 1, sec.appr + 3, r => ({ role: s(w, 'A' + r), name: s(w, 'B' + r), date: dt(val(w, 'F' + r)) })),
      incidents: log(R.sh['Incident Log'], 'ABCDEFGHIJKL'.split(''), ['B']),
      observations: log(R.sh['Observations'], 'ABCDEFGHIJK'.split(''), ['B', 'I', 'J']),
      activities: log(R.sh['Inspections & TBT'], 'ABCDEFG'.split(''), ['A']),
      heads: { incidents: 'ABCDEFGHIJKL'.split('').map(c => s(R.sh['Incident Log'], c + 3)), observations: 'ABCDEFGHIJK'.split('').map(c => s(R.sh['Observations'], c + 3)), activities: 'ABCDEFG'.split('').map(c => s(R.sh['Inspections & TBT'], c + 3)) },
      photoTitle: s(R.sh['Site Photos'], 'A1'), cutoff, reportDate };
  }

  // every formula of the Weekly Report with its result: this-week counts come from the three log sheets (so Excel and the app always agree)
  function finalise(w, it, cutoff, il, ob, reportDate) {
    const n = r => { const x = w.get(r)?.value; return typeof x === 'number' ? x : 0; };
    const L = layout(w), [m0, m1] = L.mp, T = L.mpTotal, st = L.st;
    w.setF('F6', 'F7-6', toSerial(cutoff) - 6);
    // 2.16.1 (Amer 17-Dec): report date = the day it is issued (Sunday cut-off or after), not cut-off + 2
    if (reportDate) { w.set('E8', 'Report Date'); w.set('F8', toSerial(reportDate)); } else w.setF('F8', 'F7+2', toSerial(cutoff) + 2);
    for (let r = m0; r <= m1; r++) { w.setF('D' + r, `B${r}+C${r}`, n('B' + r) + n('C' + r)); if (!w.get('G' + r) || typeof w.get('G' + r).value !== 'number') w.setF('G' + r, `C${r}*E${r}*F${r}`, n('C' + r) * n('E' + r) * n('F' + r)); }
    ['B', 'C', 'D', 'G'].forEach(c => { let s = 0; for (let r = m0; r <= m1; r++) s += n(c + r); w.setF(c + T, `SUM(${c}${m0}:${c}${m1})`, s); });
    // counts from the logs (cached values computed here from the same rows)
    const IL = "'Incident Log'!$E$4:$E$33", OB = 'Observations!$B$4:$B$33', OJ = 'Observations!$J$4:$J$33', IT = "'Inspections & TBT'!$B$4:$B$33", IE = "'Inspections & TBT'!$E$4:$E$33";
    const cnt = { inc: {}, act: {}, att: {} };
    const read = (sh, col, r) => sh.get(col + r)?.value;
    for (let r = 4; r <= 33; r++) { const ty = read(il, 'E', r); if (ty) cnt.inc[ty] = (cnt.inc[ty] || 0) + 1;
      const at = read(it, 'B', r); if (at) { cnt.act[at] = (cnt.act[at] || 0) + 1; cnt.att[at] = (cnt.att[at] || 0) + (+read(it, 'E', r) || 0); } }
    const p0 = toSerial(cutoff) - 6, p1 = toSerial(cutoff); let obsN = 0, obsC = 0;
    for (let r = 4; r <= 33; r++) { const b = read(ob, 'B', r), j = read(ob, 'J', r); if (typeof b === 'number' && b >= p0 && b <= p1) obsN++; if (typeof j === 'number' && j >= p0 && j <= p1) obsC++; }
    const ci = k => `COUNTIF(${IL},"${k}")`;
    const B = { 2: [ci('Fatality'), cnt.inc['Fatality'] || 0], 3: [ci('LTI'), cnt.inc['LTI'] || 0], 4: [ci('Restricted Work Case'), cnt.inc['Restricted Work Case'] || 0],
      5: [ci('Medical Treatment Case'), cnt.inc['Medical Treatment Case'] || 0], 6: [ci('First Aid Case'), cnt.inc['First Aid Case'] || 0], 7: [ci('Near Miss'), cnt.inc['Near Miss'] || 0],
      8: [`${ci('Property Damage')}+${ci('Fire')}`, (cnt.inc['Property Damage'] || 0) + (cnt.inc['Fire'] || 0)], 9: [ci('Environmental'), cnt.inc['Environmental'] || 0],
      10: [`COUNTIFS(${OB},">="&$F$6,${OB},"<="&$F$7)`, obsN], 11: [`COUNTIFS(${OJ},">="&$F$6,${OJ},"<="&$F$7)`, obsC],
      12: [`COUNTIF(${IT},"Toolbox Talk")`, cnt.act['Toolbox Talk'] || 0], 13: [`SUMIF(${IT},"Induction",${IE})`, cnt.att['Induction'] || 0],
      14: [`COUNTIF(${IT},"Inspection")+COUNTIF(${IT},"Audit")`, (cnt.act['Inspection'] || 0) + (cnt.act['Audit'] || 0)], 15: [`COUNTIF(${IT},"Warning Letter / Violation")`, cnt.act['Warning Letter / Violation'] || 0],
      16: [`COUNTIF(${IT},"Emergency Drill")`, cnt.act['Emergency Drill'] || 0] };
    const s = st;
    w.setF('B' + s(0), 'G' + T, n('G' + T));
    for (const k in B) w.setF('B' + s(+k), B[k][0], B[k][1]);
    w.setF('B' + s(1), `IF(B${s(3)}>0,0,B${s(0)})`, n('B' + s(3)) > 0 ? 0 : n('B' + s(0)));
    for (let i = 0; i <= 16; i++) w.setF('D' + s(i), `B${s(i)}+C${s(i)}`, n('B' + s(i)) + n('C' + s(i)));
    const R0 = L.rate, R1 = L.rate + 1, mh = c => n(c + s(0)), rec = c => n(c + s(2)) + n(c + s(3)) + n(c + s(4)) + n(c + s(5)), rate = (k, h) => h ? k * 200000 / h : 0;
    w.setF('B' + R0, `IF(B${s(0)}=0,0,(B${s(3)})*200000/B${s(0)})`, rate(n('B' + s(3)), mh('B'))); w.setF('C' + R0, `IF(D${s(0)}=0,0,(D${s(3)})*200000/D${s(0)})`, rate(n('D' + s(3)), mh('D')));
    w.setF('B' + R1, `IF(B${s(0)}=0,0,(B${s(2)}+B${s(3)}+B${s(4)}+B${s(5)})*200000/B${s(0)})`, rate(rec('B'), mh('B'))); w.setF('C' + R1, `IF(D${s(0)}=0,0,(D${s(2)}+D${s(3)}+D${s(4)}+D${s(5)})*200000/D${s(0)})`, rate(rec('D'), mh('D')));
    const sec = secRows(w), a = sec.appr;
    w.setF('B' + (a + 1), 'B8', String(w.get('B8')?.value || ''));
    for (let r = a + 1; r <= a + 3; r++) w.setF('F' + r, '$F$8', toSerial(cutoff) + 2);
  }

  // in-cell pictures: vm (1-based) → valueMetadata → futureMetadata rvb → rich value → rel index → media part
  async function mediaForVm(R) {
    const md = R.txt('xl/metadata.xml'), rv = R.txt('xl/richData/rdrichvalue.xml'), rr = R.txt('xl/richData/richValueRel.xml'), rrr = R.txt('xl/richData/_rels/richValueRel.xml.rels');
    if (!md || !rv || !rr || !rrr) return {};
    const fut = [...(/<futureMetadata name="XLRICHVALUE"[\s\S]*?<\/futureMetadata>/.exec(md) || [''])[0].matchAll(/<xlrd:rvb i="(\d+)"/g)].map(m => +m[1]);
    const val = [...(/<valueMetadata[\s\S]*?<\/valueMetadata>/.exec(md) || [''])[0].matchAll(/<rc t="\d+" v="(\d+)"/g)].map(m => +m[1]);
    const rvs = [...rv.matchAll(/<rv\b[^>]*>([\s\S]*?)<\/rv>/g)].map(m => +(/<v>(\d+)<\/v>/.exec(m[1]) || [])[1]);
    const relIds = [...rr.matchAll(/<rel r:id="([^"]+)"/g)].map(m => m[1]);
    const tgt = {}; for (const r of rrr.matchAll(/<Relationship\b[^>]*>/g)) tgt[/Id="([^"]+)"/.exec(r[0])[1]] = 'xl/' + /Target="([^"]+)"/.exec(r[0])[1].replace(/^\.\.\//, '');
    const out = {}; val.forEach((fi, i) => { const rvi = fut[fi]; const rel = rvs[rvi]; const id = relIds[rel]; if (id && tgt[id]) out[i + 1] = tgt[id]; });
    return out;
  }

  // ---------- floating pictures
  function jpegSize(b) {
    if (b[0] !== 0xFF || b[1] !== 0xD8) return null;
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
      if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
      i += 2 + len;
    }
    return null;
  }
  function geometry(xml) {
    const fmt = /<sheetFormatPr\b[^>]*>/.exec(xml)?.[0] || '';
    const defH = +(/defaultRowHeight="([\d.]+)"/.exec(fmt) || [])[1] || 15, defW = +(/defaultColWidth="([\d.]+)"/.exec(fmt) || [])[1] || 8.43;
    const cw = {}; for (const c of xml.matchAll(/<col\b[^>]*>/g)) { const a = +/min="(\d+)"/.exec(c[0])[1], b = +/max="(\d+)"/.exec(c[0])[1], wd = +(/width="([\d.]+)"/.exec(c[0]) || [])[1]; for (let k = a; k <= Math.min(b, 200); k++) cw[k] = wd; }
    const rh = {}; for (const r of xml.matchAll(/<row\b[^>]*>/g)) { const n = +/\br="(\d+)"/.exec(r[0])[1], h = /\bht="([\d.]+)"/.exec(r[0]); if (h) rh[n] = +h[1]; }
    const colPx = c => { const wd = cw[c] ?? defW; return Math.floor(((256 * wd + Math.floor(128 / 7)) / 256) * 7); };
    const rowPx = r => Math.round((rh[r] ?? defH) * 96 / 72);
    return { colPx, rowPx };
  }
  const EMU = 9525;
  function placePictures(R, sheetName, sheet, photos) {
    const part = R.sheets[sheetName], g = geometry(sheet.xml);
    const merges = [...sheet.xml.matchAll(/<mergeCell ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/g)].map(m => ({ c1: colNum(m[1]), r1: +m[2], c2: colNum(m[3]), r2: +m[4] }));
    const frames = SLOTS.map(([pic]) => { const [c, r] = splitRef(pic); return merges.find(m => m.c1 === colNum(c) && m.r1 === r) || { c1: colNum(c), r1: r, c2: colNum(c), r2: r }; });
    // sheet rels and drawing part (reuse one made last week, dropping its pictures inside the frames)
    const relsPath = part.replace(/([^/]+)$/, '_rels/$1.rels');
    let rels = R.txt(relsPath) || '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
    const enc = x => new TextEncoder().encode(x);
    let drawPath, drawXml, drawRels;
    const dm = /<drawing\b[^>]*r:id="([^"]+)"/.exec(sheet.xml);
    if (dm) {
      const t = new RegExp(`<Relationship\\b[^>]*Id="${dm[1]}"[^>]*>`).exec(rels)[0];
      drawPath = 'xl/' + /Target="([^"]+)"/.exec(t)[1].replace(/^\.\.\//, '').replace(/^\/xl\//, '');
      drawXml = R.txt(drawPath);
      drawRels = R.txt(drawPath.replace(/([^/]+)$/, '_rels/$1.rels')) || '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
      drawXml = drawXml.replace(/<xdr:(oneCellAnchor|twoCellAnchor|absoluteAnchor)\b[\s\S]*?<\/xdr:\1>/g, a => {
        const col = +(/<xdr:col>(\d+)<\/xdr:col>/.exec(a) || [])[1] + 1, row = +(/<xdr:row>(\d+)<\/xdr:row>/.exec(a) || [])[1] + 1;
        const inFrame = frames.some(f => col >= f.c1 && col <= f.c2 && row >= f.r1 && row <= f.r2) || /name="HSEPhoto\d/.test(a);
        if (!inFrame || !/<xdr:pic>/.test(a)) return a;
        const emb = (/r:embed="([^"]+)"/.exec(a) || [])[1];
        if (emb && (drawXml.match(new RegExp(`r:embed="${emb}"`, 'g')) || []).length === 1) {
          const rel = new RegExp(`<Relationship\\b[^>]*Id="${emb}"[^>]*/>`).exec(drawRels);
          if (rel) { const tg = 'xl/' + /Target="([^"]+)"/.exec(rel[0])[1].replace(/^\.\.\//, ''); if (/\/hse-photo-/.test(tg)) delete R.files[tg]; drawRels = drawRels.replace(rel[0], ''); }
        }
        return '';
      });
    } else {
      let n = 1; while (R.files[`xl/drawings/drawing${n}.xml`]) n++;
      drawPath = `xl/drawings/drawing${n}.xml`;
      drawXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"></xdr:wsDr>';
      drawRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
      let rid = 1; while (new RegExp(`Id="rId${rid}"`).test(rels)) rid++;
      rels = rels.replace('</Relationships>', `<Relationship Id="rId${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${n}.xml"/></Relationships>`);
      const tag = `<drawing r:id="rId${rid}"/>`;
      const before = /<(legacyDrawing|legacyDrawingHF|drawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b/.exec(sheet.xml);
      sheet.xml = before ? sheet.xml.slice(0, before.index) + tag + sheet.xml.slice(before.index) : sheet.xml.replace('</worksheet>', tag + '</worksheet>');
      if (!/xmlns:r=/.test(sheet.xml.slice(0, 600))) sheet.xml = sheet.xml.replace('<worksheet ', '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
      let ct = R.txt('[Content_Types].xml');
      if (!ct.includes(`/${drawPath}"`)) ct = ct.replace('</Types>', `<Override PartName="/${drawPath}" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>`);
      if (!/Extension="jpe?g"/i.test(ct)) ct = ct.replace('</Types>', '<Default Extension="jpeg" ContentType="image/jpeg"/></Types>');
      R.files['[Content_Types].xml'] = enc(ct);
    }
    let ct = R.txt('[Content_Types].xml'); if (!/Extension="jpeg"/i.test(ct)) { ct = ct.replace('</Types>', '<Default Extension="jpeg" ContentType="image/jpeg"/></Types>'); R.files['[Content_Types].xml'] = enc(ct); }
    let maxId = Math.max(1, ...[...drawXml.matchAll(/<xdr:cNvPr id="(\d+)"/g)].map(m => +m[1]));
    const stamp = Date.now().toString(36);
    photos.slice(0, 6).forEach((p, i) => {
      const f = frames[i], size = jpegSize(p.bytes) || { w: 4, h: 3 };
      let fw = 0, fh = 0; for (let c = f.c1; c <= f.c2; c++) fw += g.colPx(c); for (let r = f.r1; r <= f.r2; r++) fh += g.rowPx(r);
      const pad = 4, k = Math.min((fw - 2 * pad) / size.w, (fh - 2 * pad) / size.h), w = Math.round(size.w * k), h = Math.round(size.h * k);
      let x = Math.round((fw - w) / 2), y = Math.round((fh - h) / 2), col = f.c1, row = f.r1;
      while (x >= g.colPx(col) && col < f.c2) { x -= g.colPx(col); col++; }
      while (y >= g.rowPx(row) && row < f.r2) { y -= g.rowPx(row); row++; }
      const media = `xl/media/hse-photo-${i + 1}-${stamp}.jpeg`; R.files[media] = p.bytes;
      let rid = 1; while (new RegExp(`Id="rId${rid}"`).test(drawRels)) rid++;
      drawRels = drawRels.replace('</Relationships>', `<Relationship Id="rId${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${media.slice(9)}"/></Relationships>`);
      const id = ++maxId, cx = w * EMU, cy = h * EMU;
      drawXml = drawXml.replace('</xdr:wsDr>', `<xdr:oneCellAnchor><xdr:from><xdr:col>${col - 1}</xdr:col><xdr:colOff>${x * EMU}</xdr:colOff><xdr:row>${row - 1}</xdr:row><xdr:rowOff>${y * EMU}</xdr:rowOff></xdr:from><xdr:ext cx="${cx}" cy="${cy}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${id}" name="HSEPhoto${i + 1}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${rid}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`);
    });
    R.files[relsPath] = enc(rels); R.files[drawPath] = enc(drawXml); R.files[drawPath.replace(/([^/]+)$/, '_rels/$1.rels')] = enc(drawRels);
  }

  // ---------- zip writer (deflate for XML, stored for pictures)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function deflate(b) { const s = new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); }
  async function zip(files) {
    const order = ['[Content_Types].xml', ...Object.keys(files).filter(n => n !== '[Content_Types].xml')];
    const parts = [], central = []; let off = 0;
    for (const name of order) {
      const data = files[name]; const nb = new TextEncoder().encode(name);
      const store = /\.(jpe?g|png|gif)$/i.test(name); const body = store ? data : await deflate(data);
      const crc = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, store ? 0 : 8, true);
      h.setUint32(14, crc, true); h.setUint32(18, body.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, body);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, store ? 0 : 8, true);
      c.setUint32(16, crc, true); c.setUint32(20, body.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + body.length;
    }
    const csize = central.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, order.length, true); e.setUint16(10, order.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  const api = { read, build, nextNo, addDays, LISTS, dmy };
  if (typeof module !== 'undefined') module.exports = api; else root.HseReport = api;
})(this);
