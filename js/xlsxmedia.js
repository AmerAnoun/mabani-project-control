/* Takes the 6 site photos (pictures named SitePhoto1 … SitePhoto6 on the "Dashboard" sheet) out of the
   Progress Dashboard workbook. Small zip reader – uses the browser's built-in DecompressionStream. */
(function (root) {
  async function unzipIndex(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf);
    let e = buf.byteLength - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('Not a valid Excel file.');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const files = {};
    const dec = new TextDecoder();
    for (let i = 0; i < n; i++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      files[dec.decode(u8.subarray(p + 46, p + 46 + nl))] = { method, csize, off }; p += 46 + nl + xl + cl;
    }
    return {
      names: () => Object.keys(files),
      has: name => !!files[name],
      async bytes(name) {
        const f = files[name]; if (!f) return null;
        const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
        const raw = u8.subarray(start, start + f.csize);
        if (f.method === 0) return raw.slice();
        const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(ds).arrayBuffer());
      },
      async text(name) { const b = await this.bytes(name); return b ? new TextDecoder().decode(b) : null; },
    };
  }
  const dir = p => p.slice(0, p.lastIndexOf('/') + 1);
  const join = (base, rel) => { const parts = (base + rel).split('/'); const out = []; for (const s of parts) { if (s === '..') out.pop(); else if (s !== '.') out.push(s); } return out.join('/'); };
  const rels = async (z, part) => { const x = await z.text(dir(part) + '_rels/' + part.slice(dir(part).length) + '.rels'); const m = {}; if (x) for (const r of x.matchAll(/<Relationship\b[^>]*>/g)) { const id = /Id="([^"]+)"/.exec(r[0])[1], tg = /Target="([^"]+)"/.exec(r[0])[1]; m[id] = join(dir(part), tg); } return m; };

  // returns [{ slot: 1..6, name, type, blob }]
  async function sitePhotos(buf, sheetName = 'Dashboard') {
    const z = await unzipIndex(buf);
    const wb = await z.text('xl/workbook.xml'); const wbr = await rels(z, 'xl/workbook.xml');
    const sh = [...wb.matchAll(/<sheet\b[^>]*>/g)].map(m => m[0]).find(s => /name="([^"]+)"/.exec(s)[1] === sheetName);
    if (!sh) return [];
    const sheetPart = wbr[/r:id="([^"]+)"/.exec(sh)[1]]; const sr = await rels(z, sheetPart);
    const sx = await z.text(sheetPart); const dm = /<drawing\b[^>]*r:id="([^"]+)"/.exec(sx || ''); if (!dm) return [];
    const drawPart = sr[dm[1]]; const dx = await z.text(drawPart); const dr = await rels(z, drawPart);
    const out = [];
    for (const pic of (dx || '').matchAll(/<xdr:pic>[\s\S]*?<\/xdr:pic>/g)) {
      const name = (/<xdr:cNvPr\b[^>]*name="([^"]+)"/.exec(pic[0]) || [])[1] || '', emb = (/r:embed="([^"]+)"/.exec(pic[0]) || [])[1];
      const m = /^SitePhoto(\d+)$/i.exec(name); if (!m || !emb || !dr[emb]) continue;
      const media = dr[emb], bytes = await z.bytes(media); if (!bytes) continue;
      const type = /\.png$/i.test(media) ? 'image/png' : 'image/jpeg';
      out.push({ slot: +m[1], name, type, blob: new Blob([bytes], { type }) });
    }
    return out.sort((a, b) => a.slot - b.slot);
  }
  const api = { sitePhotos, unzipIndex };
  if (typeof module !== 'undefined') module.exports = api; else root.XlsxMedia = api;
})(this);
