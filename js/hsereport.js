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
    return { report_no: g('F4'), week: g('F5'), cutoff: fromSerial(cut), prepared_by: g('B8'), open_obs, layoutOK };
  }

  const nextNo = s => String(s || '').replace(/(\d+)(?!.*\d)/, d => String(+d + 1).padStart(d.length, '0'));
  const SLOTS = [['A5', 'B19', 'B20', 'B21'], ['F5', 'G19', 'G20', 'G21'], ['A24', 'B38', 'B39', 'B40'], ['F24', 'G38', 'G39', 'G40'], ['A43', 'B57', 'B58', 'B59'], ['F43', 'G57', 'G58', 'G59']];

  // photos: [{ bytes: Uint8Array (jpeg), description, location, date: 'yyyy-mm-dd' }] up to 6
  async function build(buf, { cutoff, photos = [] }) {
    const R = await open(buf), prev = await read(buf);
    if (!prev.layoutOK) throw new Error('The Site Photos sheet layout has changed (PHOTO 1…6 labels not found).');
    const w = R.sh['Weekly Report'];
    const no = nextNo(prev.report_no), week = (+prev.week || 0) + 1;
    w.set('F4', no); w.set('F5', week); w.set('F7', toSerial(cutoff));
    // previous cumulative = last week's project-to-date (cached values)
    for (let r = 20; r <= 36; r++) {
      const d = w.get('D' + r); if (!d) continue;
      if (typeof d.value !== 'number') throw new Error('Open last week\'s report in Excel, save it, then try again (totals in column D are not calculated).');
      w.set('C' + r, d.value);
      const b = w.get('B' + r); if (b && !b.formula) w.set('B' + r, 0);   // this-week counts typed by hand → 0
    }
    // incident log: one NIL line for the new period
    const il = R.sh['Incident Log']; il.clearRows(4, 33, 'ABCDEFGHIJKL'.split(''));
    const from = addDays(cutoff, -6);
    il.set('A4', 'NIL'); il.set('B4', toSerial(cutoff)); il.set('F4', `No accidents, incidents or near misses reported during the period ${dmy(from).slice(0, 6).replace('-', ' ')} – ${dmy(cutoff).replace(/-/g, ' ')}`);
    il.set('H4', 'None'); il.set('L4', 'Closed');
    R.sh['Observations'].clearRows(4, 33, 'ABCDEFGHIJK'.split(''));
    R.sh['Inspections & TBT'].clearRows(4, 33, 'ABCDEFG'.split(''));
    // site photos
    const ps = R.sh['Site Photos'];
    const a1 = String(ps.get('A1')?.value || '');
    ps.set('A1', /\(WEEK ENDING [^)]*\)/i.test(a1) ? a1.replace(/\(WEEK ENDING [^)]*\)/i, `(WEEK ENDING ${dmy(cutoff).toUpperCase()})`) : a1);
    const media = await mediaForVm(R);
    const used = new Set();
    SLOTS.forEach(([pic, dsc, loc, dt], i) => {
      const p = photos[i], cell = ps.get(pic);
      if (p && cell?.vm && media[+cell.vm]) { R.files[media[+cell.vm]] = p.bytes; used.add(media[+cell.vm]); }
      else if (p) throw new Error(`Photo ${i + 1} frame in last week's file has no picture to replace. Put any picture in it with Excel (Insert › Pictures › Place in Cell) and save.`);
      else if (cell) ps.set(pic, null);
      ps.set(dsc, p ? p.description || '' : null); ps.set(loc, p ? p.location || '' : null); ps.set(dt, p ? toSerial(p.date) : null);
    });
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
    return { blob, report_no: no, week, name: `P241-Weekly HSE Report ${String(week).padStart(2, '0')}.xlsx`, prev };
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

  const api = { read, build, nextNo, addDays };
  if (typeof module !== 'undefined') module.exports = api; else root.HseReport = api;
})(this);
