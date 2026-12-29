/* reads the attached PDFs before they go out: expired certificates, repeated pages, size. Text only; scanned pages cannot be read */
(function (root) {
  const M = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const TY = [[/licence details[^]*licence no|economic licence/i, 'Trade licence'], [/غرفة|membership certificate/i, 'Chamber of Commerce certificate'], [/surveillance system works/i, 'Surveillance systems licence'], [/in-country value|\bICV\b/i, 'In-Country Value certificate'], [/taqa/i, 'Client registration (TAQA)'], [/trade licen[cs]e/i, 'Trade licence'], [/security license/i, 'Security licence'], [/management system|ISO \d/i, 'ISO certificate'], [/registration certi/i, 'Registration certificate']];
  const iso = (d, m, y) => { m = isNaN(m) ? M[String(m).slice(0, 3).toLowerCase()] : +m; y = +y < 100 ? 2000 + +y : +y; return m >= 1 && m <= 12 && +d >= 1 && +d <= 31 && y > 2000 && y < 2060 ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null; };
  function dates(raw) {
    const t = raw.normalize('NFKC').replace(/ـ/g, '').replace(/\s+/g, ' '), out = [], D = '(\\d{1,2})\\s?[\\/.\\- ]\\s?(\\d{1,2}|[A-Za-z]{3,9})\\s?[\\/.\\- ]\\s?(\\d{4}|\\d{2})(?!\\d)'; let m;
    const re = new RegExp('(?:expiry|expires?|expiration|valid (?:until|till|to|up to))[^0-9]{0,40}' + D, 'gi'); while ((m = re.exec(t))) { const x = iso(m[1], m[2], m[3]); if (x) out.push(x); }
    if (!out.length && /حتى|ﺣﺘﻰ/.test(t) && /غرفة|العضوية/.test(t)) { const r2 = new RegExp(D, 'g'); while ((m = r2.exec(t))) { const x = iso(m[1], m[2], m[3]); if (x) out.push(x); } if (out.length) return { t, d: [out.sort().pop()] }; }
    return { t, d: [...new Set(out)] };
  }
  const lines = it => { const R = []; it.filter(i => i.str.trim()).forEach(i => { const y = i.transform[5], q = R.find(l => Math.abs(l.y - y) < 3); if (q) q.i.push(i); else R.push({ y, i: [i] }); }); return R.sort((a, b) => b.y - a.y).map(l => l.i.sort((a, b) => a.transform[4] - b.transform[4]).map(i => i.str).join(' ')).join(' \n '); };
  async function run(L, pdfjs, files, today, tell) {
    const res = { exp: [], dup: [], pages: 0, size: files.reduce((n, f) => n + f.b.length, 0) };
    for (const f of files) {
      const T = [], d = await pdfjs.getDocument({ data: f.b.slice(), isEvalSupported: false }).promise; res.pages += d.numPages;
      for (let n = 1; n <= d.numPages; n++) { const p = await d.getPage(n), c = await p.getTextContent(), s = lines(c.items); p.cleanup(); if (n % 10 === 0) { tell(`Reading ${f.n}: page ${n} of ${d.numPages}`); await new Promise(r => setTimeout(r)); } T[n - 1] = s; if (s.length < 12) continue; const q = dates(s); q.d.forEach(x => { if (x < soon(today)) res.exp.push({ f: f.n, p: n, d: x, old: x < today, what: (TY.find(k => k[0].test(q.t)) || [0, 'Certificate'])[1] }); }); }
      await d.destroy();
      // repeated pages: same picture and text data in a run of 5 pages or more
      tell(`Looking for repeated pages in ${f.n}`); await new Promise(r => setTimeout(r)); const P = await L.PDFDocument.load(f.b, { ignoreEncryption: true }), N = L.PDFName, sig = P.getPages().map((g, gi) => { const h = []; const add = o => { o = P.context.lookup(o); if (o && o.contents) { const b = o.contents; let k = b.length; for (let i = 0; i < b.length; i += Math.max(1, b.length >> 7)) k = (k * 31 + b[i]) >>> 0; h.push(k); } }; const R = g.node.Resources(), X = R && P.context.lookup(R.get(N.of('XObject'))); if (X && X.entries) X.entries().forEach(([, v]) => add(v)); if (h.length) return h.sort().join('-') + '|' + T[gi]; const C = P.context.lookup(g.node.get(N.of('Contents'))); if (C && C.asArray) C.asArray().forEach(add); else add(g.node.get(N.of('Contents'))); return h.sort().join('-'); });
      const at = new Map(); let run = null; const end = () => { if (run && run.n >= 5) res.dup.push({ f: f.n, a: run.a, b: run.b, n: run.n }); run = null; }; sig.forEach((s, i) => { const L0 = at.get(s) || []; if (run && s && sig[run.a - 1 + run.n] === s && run.a - 1 + run.n < i) run.n++; else { end(); if (s && L0.length) run = { a: L0[0] + 1, b: i + 1, n: 1 }; } at.set(s, [...L0, i]); }); end();
    }
    const seen = new Map(); res.exp.sort((a, b) => a.d < b.d ? -1 : 1).forEach(e => { const k = e.what + e.d; if (seen.has(k)) seen.get(k).at.push(e); else seen.set(k, { ...e, at: [e] }); }); res.exp = [...seen.values()]; return res;
  }
  const soon = t => new Date(+new Date(t) + 30 * 864e5).toISOString().slice(0, 10);
  root.FileCheck = { run, dates };
})(typeof window !== 'undefined' ? window : globalThis);
