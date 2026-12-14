/* MABANI PMCS – fill a PowerPoint report from the last issued deck (App 2.6).
   The issued deck is the template: only texts, table cells, chart data and photos are replaced,
   so fonts, colours, layout, logos and slide masters stay exactly as issued.
   Works in the browser and in Node (JSZip passed in). */
(function (root) {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const unesc = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const NOF = { createFolders: false };

  // ---------------------------------------------------------------- shapes inside a slide
  // top-level shapes: <p:sp>, <p:graphicFrame>, <p:pic> (group shapes are searched inside too)
  function shapes(xml) {
    const out = [], re = /<p:(sp|graphicFrame|pic)>([\s\S]*?)<\/p:\1>/g; let m;
    while ((m = re.exec(xml))) {
      const nv = /<p:cNvPr id="(\d+)" name="([^"]*)"/.exec(m[2]);
      out.push({ kind: m[1], id: nv ? +nv[1] : 0, name: nv ? unesc(nv[2]) : '', start: m.index, end: m.index + m[0].length, xml: m[0] });
    }
    return out;
  }
  function find(xml, test) {
    const f = typeof test === 'string' ? (s => s.name === test) : typeof test === 'number' ? (s => s.id === test) : test;
    const s = shapes(xml).find(f);
    if (!s) throw new Error('Shape not found in the template: ' + (typeof test === 'function' ? 'by rule' : test));
    return s;
  }
  const textOf = sx => (sx.match(/<a:p>[\s\S]*?<\/a:p>/g) || []).map(p => (p.match(/<a:t>([^<]*)<\/a:t>/g) || []).map(t => unesc(t.slice(5, -6))).join('')).join('\n');
  const findByText = (xml, re) => find(xml, s => re.test(textOf(s.xml)));
  const put = (xml, s, nx) => xml.slice(0, s.start) + nx + xml.slice(s.end);

  // ---------------------------------------------------------------- paragraphs
  const paras = sx => sx.match(/<a:p>[\s\S]*?<\/a:p>|<a:p\/>/g) || [];
  // a paragraph with the same pPr and the first run's rPr as the template paragraph, carrying new text
  function para(tpl, text) {
    const ppr = (/<a:pPr(?: [^>]*)?\/>|<a:pPr(?: [^>]*)?>[\s\S]*?<\/a:pPr>/.exec(tpl) || [''])[0];
    const rpr = (/<a:rPr(?: [^>]*)?\/>|<a:rPr(?: [^>]*)?>[\s\S]*?<\/a:rPr>/.exec(tpl) || ['<a:rPr lang="en-US" dirty="0"/>'])[0];
    const end = (/<a:endParaRPr(?: [^>]*)?\/>|<a:endParaRPr(?: [^>]*)?>[\s\S]*?<\/a:endParaRPr>/.exec(tpl) || [''])[0];
    return `<a:p>${ppr}${text === '' ? '' : `<a:r>${rpr}<a:t>${esc(text)}</a:t></a:r>`}${end}</a:p>`;
  }
  // replace all paragraphs of a shape: items = [{ tpl: <paragraph xml>, text }]
  function setParas(sx, items) {
    const body = /<p:txBody>([\s\S]*?)<\/p:txBody>/.exec(sx);
    if (!body) throw new Error('Shape has no text');
    const head = (body[1].match(/^\s*(?:<a:bodyPr(?: [^>]*)?\/>|<a:bodyPr(?: [^>]*)?>[\s\S]*?<\/a:bodyPr>)\s*(<a:lstStyle\/>|<a:lstStyle>[\s\S]*?<\/a:lstStyle>)?/) || [''])[0];
    return sx.replace(body[0], `<p:txBody>${head}${items.map(i => para(i.tpl, i.text)).join('')}</p:txBody>`);
  }
  // replace text inside runs, keeping each run's format (for "Report No : 09" style lines split across runs)
  function replaceInRuns(sx, from, to) {
    return sx.replace(/<a:t>([^<]*)<\/a:t>/g, (m, t) => { const u = unesc(t); return u.includes(from) ? `<a:t>${esc(u.split(from).join(to))}</a:t>` : m; });
  }
  // set the text of paragraph no. k (0-based) as one run with its first run's format
  function setPara(sx, k, text) { const ps = paras(sx); if (!ps[k]) throw new Error('Paragraph ' + k + ' not found'); return sx.replace(ps[k], para(ps[k], text)); }

  // ---------------------------------------------------------------- tables
  const rows = gx => gx.match(/<a:tr [\s\S]*?<\/a:tr>/g) || [];
  const cells = rx => rx.match(/<a:tc(?: [^>]*)?>[\s\S]*?<\/a:tc>|<a:tc(?: [^>]*)?\/>/g) || [];
  function setCell(cx, text, sz) {
    const lines = String(text ?? '').split('\n');
    const ps = paras(cx); let tpl = ps[0] || '<a:p/>';
    if (sz) { tpl = /<a:rPr/.test(tpl) ? tpl.replace(/<a:rPr([^>]*?)(\/?)>/, (m, a, sl) => `<a:rPr${a.replace(/ sz="\d+"/, '')} sz="${sz}"${sl}>`) : tpl.replace(/<a:p>/, `<a:p><a:r><a:rPr lang="en-US" sz="${sz}" dirty="0"/><a:t></a:t></a:r>`); tpl = tpl.replace(/<a:endParaRPr([^>]*?)(\/?)>/, (m, a, sl) => `<a:endParaRPr${a.replace(/ sz="\d+"/, '')} sz="${sz}"${sl}>`); }
    const nps = lines.map(l => para(tpl, l)).join('');
    return cx.replace(/(<a:txBody>[\s\S]*?(?:<a:lstStyle\/>|<\/a:lstStyle>))[\s\S]*?(<\/a:txBody>)/, (m, a, b) => a + nps + b);
  }
  // write values into a table; data = array of rows (arrays) starting at row `from` (0-based).
  // Rows are added by copying the row `like` (default: the last data row) and removed when not needed (`keep` rows after the data are left as they are, e.g. a total row).
  function setTable(gx, data, { from = 1, like = null, keep = 0, cols = null, sz = null } = {}) {
    const rs = rows(gx); const fixedTail = keep ? rs.slice(rs.length - keep) : [];
    const body = rs.slice(from, rs.length - keep);
    const proto = like !== null ? rs[like] : body[body.length - 1] || rs[rs.length - 1];
    const out = data.map((vals, i) => {
      let r = body[i] || proto;
      r = r.replace(/<a16:rowId [^>]*\/>/, m => i < body.length ? m : m.replace(/val="\d+"/, `val="${Math.floor(1e9 + Math.random() * 3e9)}"`));
      let k = 0; return r.replace(/<a:tc(?: [^>]*)?>[\s\S]*?<\/a:tc>/g, cx => { const c = cols ? cols[k] : k; k++; return c === undefined || c === null || vals[c] === undefined ? cx : setCell(cx, vals[c], sz); });
    });
    const start = gx.indexOf(rs[from] || fixedTail[0] || '</a:tbl>');
    const tail = fixedTail.length ? gx.indexOf(fixedTail[0]) : gx.indexOf('</a:tbl>');
    // keep the header rows, write the data rows, keep the tail
    const pre = gx.slice(0, rs[from] ? gx.indexOf(rs[from]) : gx.indexOf('</a:tbl>'));
    void start;
    // total height: graphicFrame ext cy follows the row heights
    let nx = pre + out.join('') + gx.slice(fixedTail.length ? tail : gx.indexOf('</a:tbl>'));
    const hs = rows(nx).map(r => +(/h="(\d+)"/.exec(r) || [0, 0])[1]).reduce((a, b) => a + b, 0);
    nx = nx.replace(/(<p:xfrm>\s*<a:off [^>]*\/>\s*<a:ext cx="\d+" cy=")(\d+)(")/, (m, a, b, c) => a + hs + c);
    return nx;
  }
  const tableText = gx => rows(gx).map(r => cells(r).map(c => textOf(c)));
  // one cell: row r, column c (0-based)
  function setTableCell(gx, r, c, text) {
    const rr = rows(gx)[r]; if (!rr) throw new Error('Table row ' + r + ' not found');
    let k = 0; const nr = rr.replace(/<a:tc(?: [^>]*)?>[\s\S]*?<\/a:tc>/g, cx => (k++ === c ? setCell(cx, text) : cx));
    return gx.replace(rr, nr);
  }

  // ---------------------------------------------------------------- the deck
  async function open(JSZip, buf) {
    const zip = await JSZip.loadAsync(buf);
    const pres = await zip.file('ppt/presentation.xml').async('string');
    const prel = await zip.file('ppt/_rels/presentation.xml.rels').async('string');
    const target = {}; (prel.match(/<Relationship [^>]*>/g) || []).forEach(r => { const id = /Id="([^"]+)"/.exec(r)[1], t = /Target="([^"]+)"/.exec(r)[1]; target[id] = t; });
    const order = (pres.match(/<p:sldId [^>]*>/g) || []).map(s => 'ppt/' + target[/r:id="([^"]+)"/.exec(s)[1]].replace(/^\//, '').replace(/^ppt\//, ''));
    const cache = {};
    const d = {
      zip, count: order.length,
      path: n => order[n - 1],
      async get(n) { const p = order[n - 1]; if (!p) throw new Error('Slide ' + n + ' not in the template'); return cache[p] ?? (cache[p] = await zip.file(p).async('string')); },
      set(n, xml) { cache[order[n - 1]] = xml; },
      async rels(n) { const p = order[n - 1].replace('slides/', 'slides/_rels/') + '.rels'; return zip.file(p) ? zip.file(p).async('string') : ''; },
      // edit one shape on slide n: fn(shapeXml) → new shapeXml
      async shape(n, test, fn) { let x = await d.get(n); const s = typeof test === 'function' || typeof test === 'number' || typeof test === 'string' ? find(x, test) : test; x = put(x, s, fn(s.xml)); d.set(n, x); },
      async text(n) { return shapes(await d.get(n)).map(s => ({ name: s.name, kind: s.kind, text: textOf(s.xml) })); },
      // replace a chart's data (categories + one array per series) in the chart caches and the embedded workbook
      async chart(n, cats, series, { which = 0, labelIdx = null } = {}) {
        const x = await d.get(n), rel = await d.rels(n);
        const ids = (x.match(/<c:chart [^>]*r:id="([^"]+)"/g) || []).map(m => /r:id="([^"]+)"/.exec(m)[1]);
        const rid = ids[which]; if (!rid) throw new Error('Chart not found on slide ' + n);
        const cp = 'ppt/' + /Target="\.\.\/([^"]+)"/.exec(new RegExp(`<Relationship [^>]*Id="${rid}"[^>]*>`).exec(rel)[0])[1];
        let cx = await zip.file(cp).async('string');
        const strCache = arr => `<c:strCache><c:ptCount val="${arr.length}"/>${arr.map((v, i) => `<c:pt idx="${i}"><c:v>${esc(v)}</c:v></c:pt>`).join('')}</c:strCache>`;
        const numCache = (arr, fmt) => `<c:numCache><c:formatCode>${fmt}</c:formatCode><c:ptCount val="${arr.length}"/>${arr.map((v, i) => v === null || v === undefined || Number.isNaN(v) ? '' : `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numCache>`;
        const last = cats.length + 1;
        let si = 0;
        cx = cx.replace(/<c:ser>[\s\S]*?<\/c:ser>/g, s => {
          const vals = series[si]; const col = String.fromCharCode(66 + si); si++;
          if (!vals) return s;
          s = s.replace(/<c:cat>[\s\S]*?<\/c:cat>/, `<c:cat><c:strRef><c:f>Sheet1!$A$2:$A$${last}</c:f>${strCache(cats)}</c:strRef></c:cat>`);
          const fmt = (/<c:val>[\s\S]*?<c:formatCode>([^<]*)<\/c:formatCode>/.exec(s) || [0, 'General'])[1];
          s = s.replace(/<c:val>[\s\S]*?<\/c:val>/, `<c:val><c:numRef><c:f>Sheet1!$${col}$2:$${col}$${last}</c:f>${numCache(vals, fmt)}</c:numRef></c:val>`);
          // data labels on single points (dLbl idx=…) refer to old positions: keep only labels for the last actual point
          const li = labelIdx !== null ? labelIdx : vals.reduce((a, v, k) => (v !== null && v !== undefined ? k : a), -1);
          return s.replace(/<c:dLbl>\s*<c:idx val="(\d+)"\/>/g, () => `<c:dLbl><c:idx val="${li}"/>`);
        });
        zip.file(cp, cx, NOF);
        // the embedded workbook (so "Edit Data" in PowerPoint shows the same numbers)
        const crel = cp.replace('charts/', 'charts/_rels/') + '.rels';
        if (zip.file(crel)) {
          const er = await zip.file(crel).async('string'); const em = /Target="\.\.\/(embeddings\/[^"]+\.xlsx)"/.exec(er);
          if (em) {
            const ep = 'ppt/' + em[1], wb = await JSZip.loadAsync(await zip.file(ep).async('uint8array'));
            const names = (cx.match(/<c:ser>[\s\S]*?<c:tx>[\s\S]*?<c:v>([^<]*)<\/c:v>/g) || []).map(m => unesc(/<c:v>([^<]*)<\/c:v>(?![\s\S]*<c:v>)/.exec(m)[1]));
            const cell = (r, c, v) => v === null || v === undefined ? '' : typeof v === 'number' ? `<c r="${c}${r}"><v>${v}</v></c>` : `<c r="${c}${r}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
            const cols = series.map((_, i) => String.fromCharCode(66 + i));
            const sd = `<sheetData><row r="1">${cols.map((c, i) => cell(1, c, names[i] || '')).join('')}</row>${cats.map((ct, k) => `<row r="${k + 2}">${cell(k + 2, 'A', ct)}${cols.map((c, i) => cell(k + 2, c, series[i][k])).join('')}</row>`).join('')}</sheetData>`;
            let sh = await wb.file('xl/worksheets/sheet1.xml').async('string');
            sh = sh.replace(/<sheetData>[\s\S]*?<\/sheetData>|<sheetData\/>/, sd).replace(/<dimension ref="[^"]*"\/>/, `<dimension ref="A1:${cols[cols.length - 1]}${last}"/>`);
            wb.file('xl/worksheets/sheet1.xml', sh, NOF);
            zip.file(ep, await wb.generateAsync({ type: 'uint8array', compression: 'DEFLATE' }), NOF);
          }
        }
      },
      // replace the picture of a <p:pic> shape (found by test) with new JPEG bytes; the frame keeps its size, the photo is centre-cropped to fit
      async picture(n, test, bytes, w, h, descr) {
        let x = await d.get(n); const s = find(x, test);
        const relPath = order[n - 1].replace('slides/', 'slides/_rels/') + '.rels';
        let rel = await zip.file(relPath).async('string');
        const rid = /r:embed="([^"]+)"/.exec(s.xml)[1];
        const name = `ppt/media/app-${n}-${s.id}-${Date.now() % 1e8}.jpeg`;
        zip.file(name, bytes, NOF);
        rel = rel.replace(new RegExp(`(<Relationship [^>]*Id="${rid}"[^>]*Target=")[^"]+(")`), `$1../media/${name.split('/').pop()}$2`)
                 .replace(new RegExp(`(<Relationship [^>]*Target=")[^"]+("[^>]*Id="${rid}")`), `$1../media/${name.split('/').pop()}$2`);
        zip.file(relPath, rel, NOF);
        const ext = /<a:ext cx="(\d+)" cy="(\d+)"\/>/.exec(s.xml), fa = ext ? +ext[1] / +ext[2] : w / h, pa = w / h;
        let src = '';
        if (pa > fa * 1.002) { const cut = Math.round((1 - fa / pa) / 2 * 100000); src = `<a:srcRect l="${cut}" r="${cut}"/>`; }
        else if (pa < fa / 1.002) { const cut = Math.round((1 - pa / fa) / 2 * 100000); src = `<a:srcRect t="${cut}" b="${cut}"/>`; }
        let nx = s.xml.replace(/<a:srcRect[^>]*\/>/, '').replace(/(<a:blip [^>]*(?:\/>|>[\s\S]*?<\/a:blip>))/, `$1${src}`);
        if (descr !== undefined) nx = nx.replace(/(<p:cNvPr [^>]*?)( descr="[^"]*")?(\/?>)/, (m, a, b, c) => `${a} descr="${esc(descr)}"${c}`);
        x = put(x, s, nx); d.set(n, x);
      },
      // add a picture (PNG / JPEG bytes) on slide n at x, y, cx, cy (EMU); a picture with the same name is replaced
      async addPicture(n, bytes, ext, x, y, cx, cy, name) {
        let xml = await d.get(n);
        const old = shapes(xml).find(s => s.kind === 'pic' && s.name === name); if (old) xml = put(xml, old, '');
        const relPath = order[n - 1].replace('slides/', 'slides/_rels/') + '.rels';
        let rel = zip.file(relPath) ? await zip.file(relPath).async('string') : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
        const nums = (rel.match(/Id="rId(\d+)"/g) || []).map(m => +/\d+/.exec(m)[0]); const rid = 'rId' + (Math.max(0, ...nums) + 1);
        const file = `app-${n}-${(name || 'pic').replace(/\W+/g, '')}-${Date.now() % 1e8}.${ext}`;
        zip.file('ppt/media/' + file, bytes, NOF);
        rel = rel.replace('</Relationships>', `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${file}"/></Relationships>`);
        zip.file(relPath, rel, NOF);
        const id = Math.max(0, ...(xml.match(/<p:cNvPr id="(\d+)"/g) || []).map(m => +/\d+/.exec(m)[0])) + 1;
        const pic = `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${esc(name || 'Picture')}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.round(cx)}" cy="${Math.round(cy)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
        xml = xml.replace('</p:spTree>', pic + '</p:spTree>'); d.set(n, xml);
      },
      // delete slide n (e.g. a photo slide not needed this period)
      async remove(n) {
        const p = order[n - 1]; if (!p) return;
        let pres = await zip.file('ppt/presentation.xml').async('string'), prel = await zip.file('ppt/_rels/presentation.xml.rels').async('string');
        const rid = Object.keys(target).find(k => 'ppt/' + target[k].replace(/^\/?(ppt\/)?/, '') === p);
        pres = pres.replace(new RegExp(`<p:sldId [^>]*r:id="${rid}"[^>]*/>`), '');
        prel = prel.replace(new RegExp(`<Relationship [^>]*Id="${rid}"[^>]*/>`), '');
        zip.file('ppt/presentation.xml', pres, NOF); zip.file('ppt/_rels/presentation.xml.rels', prel, NOF);
        let ct = await zip.file('[Content_Types].xml').async('string'); ct = ct.replace(new RegExp(`<Override PartName="/${p}"[^>]*/>`), ''); zip.file('[Content_Types].xml', ct, NOF);
        const rp = p.replace('slides/', 'slides/_rels/') + '.rels';
        const rels = zip.file(rp) ? await zip.file(rp).async('string') : '';
        // notes slide of the removed slide goes too
        const nm = /Target="\.\.\/notesSlides\/([^"]+)"/.exec(rels); if (nm) { zip.remove('ppt/notesSlides/' + nm[1]); zip.remove('ppt/notesSlides/_rels/' + nm[1] + '.rels'); ct = ct.replace(new RegExp(`<Override PartName="/ppt/notesSlides/${nm[1]}"[^>]*/>`), ''); zip.file('[Content_Types].xml', ct, NOF); }
        zip.remove(p); zip.remove(rp); delete cache[p];
        order.splice(n - 1, 1); d.count = order.length;
      },
      async save() {
        // slide-number fields: write the real number into each field's stored text (previews and PDF tools show the stored text)
        for (let n = 1; n <= order.length; n++) {
          const x = await d.get(n);
          const y = x.replace(/(<a:fld [^>]*type="slidenum"[^>]*>[\s\S]*?<a:t>)[^<]*(<\/a:t>)/g, `$1${n}$2`);
          if (y !== x) d.set(n, y);
        }
        for (const [p, xml] of Object.entries(cache)) zip.file(p, xml, NOF);
        // media and embeddings no longer referenced by any part are dropped (keeps the file small)
        const used = new Set();
        for (const f of Object.keys(zip.files)) if (f.endsWith('.rels')) { const r = await zip.file(f).async('string'); (r.match(/Target="([^"]+)"/g) || []).forEach(t => used.add(t.slice(8, -1).split('/').pop())); }
        for (const f of Object.keys(zip.files)) if (/^ppt\/media\//.test(f) && !used.has(f.split('/').pop())) zip.remove(f);
        return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      },
    };
    return d;
  }

  const api = { open, shapes, find, findByText, textOf, paras, para, setParas, setPara, replaceInRuns, rows, cells, setCell, setTable, setTableCell, tableText, esc };
  if (typeof module !== 'undefined') module.exports = api; else root.DeckFill = api;
})(this);
