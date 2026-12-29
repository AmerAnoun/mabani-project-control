/* MABANI PMCS 2.54.2 (Amer 29-Dec) – one PDF per submittal: the form is the first page, the attachments follow. */
(function () {
  const pause = () => new Promise(r => setTimeout(r)), blob = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q)), u8 = async b => new Uint8Array(await b.arrayBuffer());
  const draw = async (d, n, side) => { const g = await d.getPage(n), v0 = g.getViewport({ scale: 1 }), v = g.getViewport({ scale: side / Math.max(v0.width, v0.height) }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); const x = c.getContext('2d', { alpha: false }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await g.render({ canvasContext: x, viewport: v }).promise; g.cleanup(); return { c, w: v0.width, h: v0.height }; };
  const put = async (P, j, w, h) => { const im = await P.embedJpg(j); P.addPage([w, h]).drawImage(im, { x: 0, y: 0, width: w, height: h }); }, side = async (d, n) => { const v = (await d.getPage(n)).getViewport({ scale: 1 }), m = Math.max(v.width, v.height); return m > 1000 ? Math.min(3400, m * 2.1) : 1700; };
  // list: [form, attachment, …] as bytes. A protected file cannot be copied page by page: its pages are put in as pictures
  async function merge(L, pdfjs, list, tell = () => {}) {
    const P = await L.PDFDocument.load(list[0]);
    for (const b of list.slice(1)) {
      let A = null; try { A = await L.PDFDocument.load(b, { ignoreEncryption: true, updateMetadata: false }); if (A.isEncrypted) A = null; } catch (e) {} await pause();
      if (A) { (await P.copyPages(A, A.getPageIndices())).forEach(p => P.addPage(p)); continue; }
      const d = await pdfjs.getDocument({ data: b.slice(), isEvalSupported: false }).promise; for (let n = 1; n <= d.numPages; n++) { tell(n, d.numPages); const r = await draw(d, n, Math.max(2000, await side(d, n))); await put(P, await u8(await blob(r.c, .82)), r.w, r.h); r.c.width = 0; } await d.destroy();
    }
    return { bytes: await P.save(), pages: P.getPageCount() };
  }
  window.Submerge = { merge };
})();
