/* MABANI PMCS – document scanner (2.9.2)
   Delivery notes and other papers photographed on site: find the page edges, crop and straighten it,
   clean it to black and white, and read its text on the phone (free, no server) to pre-fill the form.
   Page edges, straightening and clean-up are plain JavaScript; Tesseract.js (text) loads only when first used. */
window.SCAN_SRI = window.SCAN_SRI || { ts: 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F' };
window.Scan = (() => {
  const CDN = () => window.SCAN_BASE || 'https://cdn.jsdelivr.net/npm/';
  const TS = () => CDN() + 'tesseract.js@5.1.1/dist/';
  let cvP = null, tsP = null, worker = null;
  const addScript = (src, integrity) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true;
    if (integrity && !window.SCAN_BASE) { s.integrity = integrity; s.crossOrigin = 'anonymous'; }
    s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s); });

  // page detection is plain JavaScript (no OpenCV: it would need 'unsafe-eval' in the security policy and a 10 MB download)
  const loadCV = () => Promise.resolve({});
  function loadTess() {
    if (tsP) return tsP;
    tsP = (async () => {
      if (!window.Tesseract) await addScript(TS() + 'tesseract.min.js', window.SCAN_SRI?.ts);
      worker = await window.Tesseract.createWorker('eng', 1, { workerPath: TS() + 'worker.min.js', corePath: CDN() + 'tesseract.js-core@5.1.1', langPath: CDN() + '@tesseract.js-data/eng@1.0.0/4.0.0_best_int', workerBlobURL: true });
      return worker;
    })().catch(e => { tsP = null; throw e; });
    return tsP;
  }

  // image file → canvas (longest side ≤ max), honouring the photo's rotation
  async function toCanvas(file, max = 2200) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.(); return c;
  }
  const order = p => { const s = p.map(q => q.x + q.y), d = p.map(q => q.y - q.x);
    return [p[s.indexOf(Math.min(...s))], p[d.indexOf(Math.min(...d))], p[s.indexOf(Math.max(...s))], p[d.indexOf(Math.max(...d))]]; };   // tl, tr, br, bl
  const lum = (d, i) => (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
  // the page's four corners: the largest bright region (paper) against a darker background; null when unclear
  function detect(_cv, canvas) {
    const k = Math.min(1, 420 / Math.max(canvas.width, canvas.height)), w = Math.max(8, Math.round(canvas.width * k)), h = Math.max(8, Math.round(canvas.height * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.filter = 'blur(2px)'; x.drawImage(canvas, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), hist = new Array(256).fill(0);
    for (let i = 0; i < w * h; i++) { g[i] = lum(d, i * 4); hist[g[i] | 0]++; }
    // Otsu threshold between paper and background
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i]; let sb = 0, wb = 0, best = 0, th = 128;
    for (let i = 0; i < 256; i++) { wb += hist[i]; if (!wb) continue; const wf = w * h - wb; if (!wf) break; sb += i * hist[i]; const mb = sb / wb, mf = (sum - sb) / wf, v = wb * wf * (mb - mf) ** 2; if (v > best) { best = v; th = i; } }
    // largest bright connected region
    const lab = new Int32Array(w * h), st = []; let bestN = 0, bestL = 0, L = 0;
    for (let i = 0; i < w * h; i++) { if (lab[i] || g[i] <= th) continue; L++; let n = 0; st.push(i); lab[i] = L;
      while (st.length) { const j = st.pop(); n++; const xx = j % w, yy = (j / w) | 0; for (const q of [xx > 0 ? j - 1 : -1, xx < w - 1 ? j + 1 : -1, yy > 0 ? j - w : -1, yy < h - 1 ? j + w : -1]) if (q >= 0 && !lab[q] && g[q] > th) { lab[q] = L; st.push(q); } }
      if (n > bestN) { bestN = n; bestL = L; } }
    if (bestN < w * h * 0.15 || bestN > w * h * 0.97) return null;   // no page, or the page fills the whole photo (nothing to crop)
    // corners = extreme points of the region along the two diagonals
    let p = [null, null, null, null], e = [Infinity, -Infinity, Infinity, -Infinity], touch = 0;
    for (let i = 0; i < w * h; i++) { if (lab[i] !== bestL) continue; const xx = i % w, yy = (i / w) | 0, s1 = xx + yy, s2 = yy - xx;
      if (xx === 0 || yy === 0 || xx === w - 1 || yy === h - 1) touch++;
      if (s1 < e[0]) { e[0] = s1; p[0] = { x: xx, y: yy }; } if (s1 > e[1]) { e[1] = s1; p[2] = { x: xx, y: yy }; } if (s2 < e[2]) { e[2] = s2; p[1] = { x: xx, y: yy }; } if (s2 > e[3]) { e[3] = s2; p[3] = { x: xx, y: yy }; } }
    if (touch > (w + h) * 0.6) return null;   // the bright region runs along the photo edges – not a clear page outline
    const quad = p.map(q => ({ x: (q.x + 0.5) / k, y: (q.y + 0.5) / k }));
    const area = Math.abs(quad.reduce((a, q, i) => { const n = quad[(i + 1) % 4]; return a + q.x * n.y - n.x * q.y; }, 0)) / 2;
    return area > canvas.width * canvas.height * 0.15 ? quad : null;
  }
  // homography mapping the output rectangle onto the four corners (8×8 linear solve)
  function homography(src, dst) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) { const { x, y } = src[i], { x: u, y: v } = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v); }
    for (let c = 0; c < 8; c++) { let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; [B[c], B[m]] = [B[m], B[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; } }
    return B.map((b, i) => b / A[i][i]).concat(1);
  }
  // crop + straighten to the four corners; bw = black-and-white clean-up (adaptive threshold, Bradley)
  function process(_cv, canvas, quad, bw) {
    let out = canvas;
    if (quad) {
      const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), [tl, tr, br, bl] = quad;
      let W = Math.round(Math.max(dist(tl, tr), dist(bl, br))), H = Math.round(Math.max(dist(tl, bl), dist(tr, br))); const k = Math.min(1, 1800 / Math.max(W, H)); W = Math.round(W * k); H = Math.round(H * k);
      const Hm = homography([{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }], quad);
      const sd = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height), S = sd.data, sw = canvas.width, sh = canvas.height;
      out = document.createElement('canvas'); out.width = W; out.height = H; const ox = out.getContext('2d'), od = ox.createImageData(W, H), O = od.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const z = Hm[6] * x + Hm[7] * y + 1, u = (Hm[0] * x + Hm[1] * y + Hm[2]) / z, v = (Hm[3] * x + Hm[4] * y + Hm[5]) / z;
        const x0 = Math.min(sw - 2, Math.max(0, u | 0)), y0 = Math.min(sh - 2, Math.max(0, v | 0)), fx = Math.min(1, Math.max(0, u - x0)), fy = Math.min(1, Math.max(0, v - y0)), o = (y * W + x) * 4;
        for (let c = 0; c < 3; c++) { const i = (y0 * sw + x0) * 4 + c; O[o + c] = (S[i] * (1 - fx) + S[i + 4] * fx) * (1 - fy) + (S[i + sw * 4] * (1 - fx) + S[i + sw * 4 + 4] * fx) * fy; }
        O[o + 3] = 255; }
      ox.putImageData(od, 0, 0);
    }
    if (!bw) return out;
    const w = out.width, h = out.height, ctx = out.getContext('2d', { willReadFrequently: true }), im = ctx.getImageData(0, 0, w, h), D = im.data, I = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += lum(D, (y * w + x) * 4); I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
    const r = Math.max(8, Math.round(Math.min(w, h) / 24)), res = document.createElement('canvas'); res.width = w; res.height = h; const rx = res.getContext('2d'), rd = rx.createImageData(w, h), R = rd.data;
    for (let y = 0; y < h; y++) { const y1 = Math.max(0, y - r), y2 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const x1 = Math.max(0, x - r), x2 = Math.min(w, x + r + 1), n = (x2 - x1) * (y2 - y1);
      const s = I[y2 * (w + 1) + x2] - I[y1 * (w + 1) + x2] - I[y2 * (w + 1) + x1] + I[y1 * (w + 1) + x1], o = (y * w + x) * 4, ratio = lum(D, o) * n / Math.max(1, s), v = ratio > 0.93 ? 255 : Math.max(0, Math.round(255 * (ratio - 0.55) / 0.38)); R[o] = R[o + 1] = R[o + 2] = v; R[o + 3] = 255; } }
    rx.putImageData(rd, 0, 0); return res;
  }
  const rotate = c => { const r = document.createElement('canvas'); r.width = c.height; r.height = c.width; const x = r.getContext('2d'); x.translate(r.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); return r; };
  const toFile = (c, name, q = 0.72) => new Promise(r => { const k = Math.min(1, 1800 / Math.max(c.width, c.height)); let s = c;
    if (k < 1) { s = document.createElement('canvas'); s.width = Math.round(c.width * k); s.height = Math.round(c.height * k); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); }
    s.toBlob(b => r(new File([b], name, { type: 'image/jpeg' })), 'image/jpeg', q); });

  async function ocr(canvases) { const w = await loadTess(); let txt = ''; for (const c of canvases) { const r = await w.recognize(c); txt += r.data.text + '\n'; } return txt; }

  // ---- reading a delivery note's text: DN number, printed date, order / LPO ref, supplier
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const iso = (d, m, y) => { y = +y; if (y < 100) y += 2000; d = +d; m = +m; if (!(y >= 2024 && y <= 2030 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null; return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };
  function dates(line) {
    const out = [];
    for (const m of line.matchAll(/\b(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{2,4})\b/g)) { const v = iso(m[1], m[2], m[3]); if (v) out.push(v); }
    for (const m of line.matchAll(/\b(\d{1,2})[\-\/ .]?([A-Za-z]{3})[A-Za-z]*[\-\/ .,]*(\d{2,4})\b/g)) { const mo = MON[m[2].toLowerCase()]; if (mo) { const v = iso(m[1], mo, m[3]); if (v) out.push(v); } }
    for (const m of line.matchAll(/\b(20\d{2})[\-\/.](\d{1,2})[\-\/.](\d{1,2})\b/g)) { const v = iso(m[3], m[2], m[1]); if (v) out.push(v); }
    return out;
  }
  const squash = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const lev = (a, b) => { const m = a.length, n = b.length; if (!m || !n) return m || n; let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
  // does `hay` contain `needle` with at most `tol` character mistakes (OCR noise)?
  const fuzzyIn = (hay, needle, tol) => { if (!needle) return false; if (hay.includes(needle)) return true; const n = needle.length;
    for (let i = 0; i + n - 1 <= hay.length; i++) { for (const L of [n - 1, n, n + 1]) { if (i + L > hay.length || L < 1) continue; if (lev(hay.substr(i, L), needle) <= tol) return true; } } return false; };
  function parseDN(text, ctx = {}) {
    const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean), out = {}, today = new Date().toISOString().slice(0, 10);
    // date: a line saying Date / DO Date / Delivery Date first, else the first date on the page (never in the future)
    for (const l of lines) { if (/date/i.test(l) && !/print|expir|po date|lpo date|order date/i.test(l)) { const d = dates(l).find(x => x <= today); if (d) { out.date = d; break; } } }
    if (!out.date) out.date = lines.flatMap(dates).find(x => x <= today) || null;
    // DN / delivery number (OCR often reads "DO No" as "QO No", "D0 No"…)
    for (const l of lines) { const m = l.match(/(?:delivery\s*(?:note\s*)?(?:no|number|#)|\b[DQO0][O0N]\s*\.?\s*(?:No|N0|#)|\bdn\s*(?:no|#)|\bnote\s*no)[\s.:#-]*((?:[A-Z0-9]+[\- \/]?){1,4})/i); if (m) { const v = m[1].trim().replace(/\s+/g, ' '); if ((v.match(/\d/g) || []).length >= 4) { const tk = v.replace(/^(DO|DN|D0)\s+/i, '').split(/\s+/), keep = []; for (const x of tk) { if (!/\d/.test(x)) break; keep.push(x); } out.dn = keep.join(' '); break; } } }
    // LPO / PO ref: a known LPO number (allowing a couple of misread characters), else the number after LPO / PO / Customer PO
    const flat = squash(text), known = (ctx.lpos || []).filter(n => n && squash(n).length >= 5).sort((a, b) => b.length - a.length);
    out.lpo = known.find(n => flat.includes(squash(n))) || null;
    if (!out.lpo) { const cand = []; for (const l of lines) { const m = l.match(/(?:l\.?p\.?o|customer\s*p\.?o|\bp\.?o|order)\s*(?:no|n0|number|#|ref)?[\s.:#-]*([A-Z0-9][A-Z0-9\-\/]{2,})/i); if (m && /\d/.test(m[1])) cand.push(m[1]); }
      for (const c of cand) { const k = known.find(n => lev(squash(c), squash(n)) <= Math.max(1, Math.floor(squash(n).length / 4))); if (k) { out.lpo = k; break; } }
      if (!out.lpo && cand.length) out.lpo = cand[0]; }
    // supplier: one already known to the app whose name appears on the page (small misreads allowed)
    const sk = s => String(s || '').toLowerCase().replace(/\b(l\.?l\.?c|sole|co|est|fze|fzc|trading|building|materials|international|contracting|general)\b/g, '').replace(/[^a-z0-9]/g, '');
    const tl = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    out.supplier = (ctx.suppliers || []).filter(n => sk(n).length >= 4).find(n => tl.includes(sk(n))) || (ctx.suppliers || []).filter(n => sk(n).length >= 6).find(n => fuzzyIn(tl, sk(n), Math.floor(sk(n).length / 6))) || null;
    return out;
  }
  return { loadCV, loadTess, toCanvas, detect, process, rotate, toFile, ocr, parseDN, dates };
})();
