/* 3D progress model – model elements coloured by P6 / site progress status.
   three.js r160 (MIT, js/vendor) is loaded only when the 3D tab opens. The model file itself is project data:
   it is kept in private storage (never in this repository) and is passed in by the app. */
(function () {
  const V = f => new URL('js/vendor/' + f, document.baseURI).href;
  let libP = null;
  const lib = () => libP || (libP = Promise.all([import(V('three.module.min.js')), import(V('OrbitControls.js'))])
    .then(([T, O]) => ({ T, OrbitControls: O.OrbitControls })).catch(e => { libP = null; throw e; }));

  const libX = k => import(V(k));   // exporters for AR / 3D file, loaded only when asked for
  const COL = { done: 0x2E7D5B, prog: 0x2F6DB5, late: 0xB3412E, ns: 0xFFFFFF, nl: 0xB9C0C9 };
  const GROUPS = { PIL: 'Piles', FDN: 'Pile caps & ground beams', GS: 'Ground floor slab', COL: 'Columns', RF: 'Roof slab', TR: 'Top roof slab', PAR: 'Parapets', MIN: 'Minaret', BLK: 'Blockwork',
    DW: 'Doors & windows', CLD: 'Stone cladding', WFN: 'Wall finishes', FLR: 'Floor finishes', CLG: 'False ceilings',
    HVC: 'HVAC', PLB: 'Plumbing & drainage', ELE: 'Electrical', FAL: 'Fire alarm', FFG: 'Fire fighting', LPS: 'Lightning protection',
    GRD: 'Site grading', PAV: 'Paving', KRB: 'Kerbs', LSC: 'Landscaping', SHD: 'Car sheds' };
  const ORDER = ['PIL', 'FDN', 'GS', 'COL', 'RF', 'TR', 'PAR', 'MIN', 'BLK', 'DW', 'CLD', 'WFN', 'FLR', 'CLG', 'HVC', 'PLB', 'ELE', 'FAL', 'FFG', 'LPS', 'GRD', 'PAV', 'KRB', 'LSC', 'SHD'];
  const ARCH = new Set(['DW', 'CLD', 'WFN', 'FLR', 'CLG']);   // 2.19.0 architecture layer
  const isLt = e => e.g === 'ELE' && /^(Light F\d|Emergency light|Exit light)/.test(e.n || '');      // 2.31.0: light fittings
  const isCam = e => e.g === 'ELE' && !!e.cam, isFx = e => isLt(e) || e.fx && e.fx.length && /^(sock|sw|data|vol|ext|heat|det|cass|db|rack|onu|tv|exit|pump|split|cdu|pkg|vrf|fcu|louv|lt|gtank|grl|ftr|cleo|mmf|penc|uvs)$/.test(e.fx[0].k) || e.g === 'ELE' && /camera|speaker/i.test(e.n || '');      // 2.31.0: CCTV cameras carry their tag and the coverage area of sheet CCTV100
  const MEP = new Set(['HVC', 'PLB', 'ELE', 'FAL', 'FFG', 'LPS']);   // 2.20.0 MEP layer
  const LAYER = g => MEP.has(g) ? 'mep' : ARCH.has(g) ? 'arc' : 'str';
  const CONTEXT = { arc: new Set(['GS', 'RF', 'TR']), mep: new Set(['GS', 'RF', 'TR', 'BLK', 'COL', 'DW']) };   // shown faint as context
  const AREAS = window.PC_AREAS;

  // status of one activity at date d (d >= today: live status as on the Progress page)
  function actAt(a, d, td) {
    if (!a) return null;
    if (d >= td) return { done: a.done, started: a.started || a.done, late: a.late, pct: a.pct };
    const sta = a.entry?.act_start || a.act_start, fin = a.entry?.act_finish || a.act_finish;
    const done = !!(fin && fin <= d);
    const started = done || !!(sta && sta <= d);
    const late = !done && ((!started && a.bl_start && a.bl_start <= d) || (a.bl_finish && a.bl_finish < d));
    return { done, started, late: !!late, pct: done ? 100 : started ? null : 0 };
  }
  function elAt(e, A, d, td) {
    const st = (e.act || []).map(c => actAt(A[c], d, td)).filter(Boolean);
    if (!st.length) return 'nl';
    if (st.every(s => s.done)) return 'done';
    if (st.some(s => s.late)) return 'late';
    if (st.some(s => s.started)) return 'prog';
    return 'ns';
  }


  /* Realistic view (19-Dec-2026): finish materials from the design (renders A001-A006 / finishing schedule), sky, ground,
     sun shadows, curtain-wall mullions, window frames, mashrabiya screens, stone joints, trees. Drawn by the viewer from the
     element type, so the model file stays light. */
  function realKit(T, renderer, scene, sun) {
    const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
    const tex = (c, rx, ry) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    let rnd = 12345; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    // stone (one tile = 2.4 x 1.2 m): travertine in 1.20 x 0.60 m panels with soft horizontal veins; white stone in large 2.40 x 1.20 m panels, stack bond,
    // with faint joints and a slight tone difference from panel to panel (ADM perspective: plain white planes, not coursed masonry)
    const stoneC = vein => cv(512, 256, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      if (vein) for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(150,120,80,${0.05 + rand() * 0.09})`; x.lineWidth = 1 + rand() * 2.5; const y = rand() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + (rand() - .5) * 8, w * .6, y + (rand() - .5) * 8, w, y + (rand() - .5) * 6); x.stroke(); }
      else for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(0,0,0,${rand() * 0.02})`; x.fillRect(rand() * w, rand() * h, 2, 2); }
      if (!vein) { x.strokeStyle = 'rgba(105,100,92,.20)'; x.lineWidth = 1.5; x.strokeRect(0, 0, w, h); return; }      // 2.28.4: no tone patches (they read as stains)
      x.strokeStyle = 'rgba(90,80,65,.32)'; x.lineWidth = 2;
      for (let r = 0; r <= 2; r++) { x.beginPath(); x.moveTo(0, r * h / 2); x.lineTo(w, r * h / 2); x.stroke(); }
      for (let r = 0; r < 2; r++) for (let k = 0; k <= 2; k++) { const xx = k * w / 2 + (r % 2) * w / 4; x.beginPath(); x.moveTo(xx, r * h / 2); x.lineTo(xx, (r + 1) * h / 2); x.stroke(); } });
    const tTrav = tex(stoneC(true), 1 / 2.4, 1 / 1.2), tWhite = tex(stoneC(false), 1 / 2.4, 1 / 1.2);
    // mashrabiya: interlocking diamonds / chevrons cut out (alpha), tile 0.60 m
    const mashC = cv(256, 256, (x, w) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, w); x.strokeStyle = '#fff'; x.fillStyle = '#fff';      // 2.28.1: floral lattice of overlapping circles (ADM perspectives)
      x.lineWidth = 9; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { x.beginPath(); x.arc(i * w / 4, j * w / 4, w / 4, 0, Math.PI * 2); x.stroke(); }
      for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { x.beginPath(); x.arc(i * w / 4, j * w / 4, 9, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc((i + 0.5) * w / 4, (j + 0.5) * w / 4, 6, 0, Math.PI * 2); x.fill(); }
      x.lineWidth = 10; x.strokeRect(0, 0, w, w); });
    const tMash = tex(mashC, 1 / 0.6, 1 / 0.6); tMash.colorSpace = T.NoColorSpace;
    // interlock paving
    const pavC = col => cv(256, 256, (x, w) => { x.fillStyle = col; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2;
      for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(0, i * w / 8); x.lineTo(w, i * w / 8); x.stroke(); }
      for (let r = 0; r < 8; r++) for (let k = 0; k <= 4; k++) { const xx = k * w / 4 + (r % 2) * w / 8; x.beginPath(); x.moveTo(xx, r * w / 8); x.lineTo(xx, (r + 1) * w / 8); x.stroke(); } });
    const tPavV = tex(pavC('#8f8b84'), 1 / 1.6, 1 / 1.6), tPavP = tex(pavC('#c2beb6'), 1 / 1.6, 1 / 1.6);      // 2.29.2: pedestrian paving light grey as on the perspectives (the stamped site layout gives no colour)
    // sky (background + reflections in the glass)
    const skyC = cv(16, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5b8fd6'); g.addColorStop(0.45, '#a9c9ef'); g.addColorStop(0.5, '#e9eef2'); g.addColorStop(0.52, '#cdbf9f'); g.addColorStop(1, '#b9a982'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const sky = new T.CanvasTexture(skyC); sky.mapping = T.EquirectangularReflectionMapping; sky.colorSpace = T.SRGBColorSpace;
    const bg = new T.CanvasTexture(cv(16, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6f9fdf'); g.addColorStop(1, '#dfe9f3'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); bg.colorSpace = T.SRGBColorSpace;
    const ground = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshStandardMaterial({ color: 0xEBD0A4, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.32; ground.receiveShadow = true; ground.visible = false; scene.add(ground);
    const S = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o));
    const MAT = {
      trav: S({ color: 0xE2D3B3, map: tTrav }), white: S({ color: 0xF1EEE7, map: tWhite }), plaster: S({ color: 0xEEEBE4 }),
      roof: S({ color: 0xD4D2CC, roughness: 0.95 }), conc: S({ color: 0xB8B5AE }), floor: S({ color: 0xE9E2D3, roughness: 0.6 }),
      glass: S({ color: 0x51697A, metalness: 0.8, roughness: 0.07, transparent: true, opacity: 0.9, envMapIntensity: 1.7 }),   // 2.28.7: lighter blue-grey, as on the stamped perspectives
      frame: S({ color: 0x3E4449, metalness: 0.6, roughness: 0.4 }), wood: S({ color: 0x7A4E31, roughness: 0.6 }),
      screen: S({ color: 0x2E3033, metalness: 0.35, roughness: 0.55, alphaMap: tMash, alphaTest: 0.5, side: T.DoubleSide }),   // 2.28.6: dark metal lattice as on the stamped perspectives
      gold: S({ color: 0xE0B85A, metalness: 0.75, roughness: 0.3, emissive: 0x3a2a08 }),
      grass: S({ color: 0x7FA257, roughness: 1 }), sand: S({ color: 0xEBD0A4, roughness: 1 }), pavV: S({ color: 0xffffff, map: tPavV }), pavP: S({ color: 0xffffff, map: tPavP }),
      bin0: S({ color: 0x2f6e3f, roughness: 0.6 }), bin1: S({ color: 0x2c5f95, roughness: 0.6 }), bin2: S({ color: 0x5c6166, roughness: 0.6 }), binS: S({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.35 }), binD: S({ color: 0x1f2326, roughness: 0.7 }),
      signW: S({ color: 0xf4f4f1, roughness: 0.5 }), signR: S({ color: 0xc2201c, roughness: 0.5 }),
      kerb: S({ color: 0xC7C4BE }), paint: S({ color: 0xF2F1EC, roughness: 0.8 }), asph: S({ color: 0x4a4b4d, roughness: 0.95 }), fabric: S({ color: 0xEFEAE0, roughness: 0.7, side: T.DoubleSide }), steel: S({ color: 0x8E959C, metalness: 0.5, roughness: 0.5 }),
      mep: S({ color: 0xB3B8BB, metalness: 0.35, roughness: 0.5 })
    };
    const isTrav = e => (e.col || '').toUpperCase() === '#D8C8A8';
    let mat = function (e) {
      const g = e.g, n = e.n || '';
      // 2.30.6: waste bins and signs (Amer 24-Dec: full look audit): own colours, not the kerb or plaster colour of their group
      if (/^Waste bin 240/i.test(n)) return MAT['bin' + ((+String(e.id || '').replace(/\D/g, '') || 0) % 3)];
      if (/^Waste bin/i.test(n)) return MAT.binS; if (/^No-smoking sign on post/i.test(n)) return MAT.steel; if (/^No-smoking sign/i.test(n)) return MAT.signW;
      if (g === 'CLD') return isTrav(e) ? MAT.trav : MAT.white;
      if (g === 'MIN') return /crescent/i.test(n) ? MAT.gold : MAT.white;
      if (g === 'DW') return /decorative/i.test(n) ? MAT.screen : /wooden|external door/i.test(n) ? MAT.wood : /handrail/i.test(n) ? MAT.rail : /ladder|staircase/i.test(n) ? MAT.steel : e.op ? MAT.glassOp : e.a === 'MSQ' && /^(Curtain wall|Glazed screen & doors W)/.test(n) ? MAT.glassC : MAT.glass;   // 2.29.3: e.op = glass that must not be seen through
      if (g === 'PAR') return e.z[1] > 11 ? MAT.trav : MAT.white;
      if (g === 'RF' || g === 'TR') return MAT.roof;
      if (g === 'BLK' || g === 'COL' || g === 'WFN' || g === 'CLG') return MAT.plaster;
      if (g === 'FLR' || g === 'GS') return MAT.floor;
      if (g === 'PIL' || g === 'FDN') return MAT.conc;
      if (g === 'LSC') return MAT.grass; if (g === 'GRD') return MAT.sand; if (g === 'KRB') return /marking|\(paint\)/i.test(n) ? MAT.paint : MAT.kerb;
      if (g === 'PAV') return /vehicular/i.test(n) ? MAT.pavV : MAT.pavP;
      if (g === 'SHD') return /column|steel/i.test(n) ? MAT.steel : MAT.fabric;
      if (/\(cover\)/i.test(n)) return MAT.cover;      // 2.30.5: manhole, gully and pit covers in a cast iron grey (were the plain services colour)
      return MAT.mep;
    };
    // mullions / frames: boxes along the long side of a glazing element (curtain wall 1.25 m x 1.60 m grid, windows / screens frame + one transom)
    const unit = new T.BoxGeometry(1, 1, 1);
    let detail = function (e) {
      if (e.g !== 'DW' || !e.p || /decorative|wooden|external door|handrail|ladder|staircase|casing/i.test(e.n || '')) return null;
      const P = e.p; let best = null;
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = { a, b, L }; }
      if (!best || best.L < 0.4) return null;
      const dx = (best.b[0] - best.a[0]) / best.L, dy = (best.b[1] - best.a[1]) / best.L, nx = -dy, ny = dx;
      let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9;
      for (const p of P) { const s = (p[0] - best.a[0]) * dx + (p[1] - best.a[1]) * dy, t = (p[0] - best.a[0]) * nx + (p[1] - best.a[1]) * ny; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      const L = s1 - s0, th = Math.max(0.08, (t1 - t0) + 0.04), tm = (t0 + t1) / 2, z0 = e.z[0], z1 = e.z[1], H = z1 - z0;
      // 2.28.6: curtain wall grid as on stamped A200 / A201: bays of about 2.05 m, transoms 1.20, 3.60, 6.00 and 8.16 m above the floor (+1.95, +4.35, +6.75, +8.91 in the mosque)
      const cw = /curtain/i.test(e.n || ''), mw = cw ? 2.05 : 1.0, fw = cw ? 0.055 : 0.07, zb = z0 < 3 ? z0 : 0.75;
      const nv = Math.max(1, Math.round(L / mw)), lv = cw ? [z0].concat([1.2, 3.6, 6.0, 8.16].map(d => zb + d).filter(z => z > z0 + 0.4 && z < z1 - 0.4), [z1]) : [z0, z0 + H / 2, z1];
      const boxes = [];
      for (let i = 0; i <= nv; i++) boxes.push([s0 + L * i / nv, z0 + H / 2, fw, H]);
      for (const z of lv) boxes.push([s0 + L / 2, z, L, fw]);
      const im = new T.InstancedMesh(unit, MAT.frame, boxes.length), M4 = new T.Matrix4(), q = new T.Quaternion(), ang = Math.atan2(dy, dx);
      q.setFromAxisAngle(new T.Vector3(0, 1, 0), ang);
      boxes.forEach(([s, z, w, h], k) => { const x = best.a[0] + dx * s + nx * tm, y = best.a[1] + dy * s + ny * tm;
        M4.compose(new T.Vector3(x, z, -y), q, new T.Vector3(w, h, cw ? 0.11 : th)); im.setMatrixAt(k, M4); });
      im.castShadow = true; return im;
    };
    // 2.28.1 (Amer 20-Dec: "all objects … realistic shapes"): roof water tanks, AC outdoor units, exhaust fans. One merged mesh per element, added to its plinth / casing.
    const mergeDet = (parts, material) => { let n = 0; parts.forEach(g => n += g.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
      parts.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); });
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); const m = new T.Mesh(G, material); m.userData.own = material; m.castShadow = true; return m; };
    const primDet = (g, pos, quat, scl) => { const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose(); q.applyMatrix4(new T.Matrix4().compose(pos, quat || new T.Quaternion(), scl || new T.Vector3(1, 1, 1))); return q; };
    const rectOf = e => { const P = e.p; let best = null; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = { a, b, L }; }
      let cx = 0, cy = 0; P.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= P.length; cy /= P.length; const dx = (best.b[0] - best.a[0]) / best.L, dy = (best.b[1] - best.a[1]) / best.L;
      let w = 0; P.forEach(q => { w = Math.max(w, Math.abs((q[0] - cx) * -dy + (q[1] - cy) * dx)); }); return { cx, cy, dx, dy, L: best.L, W: w * 2 }; };
    MAT.tank = S({ color: 0xE6E3D8, roughness: 0.55 }); MAT.grille = S({ color: 0x2B2F33, roughness: 0.7, metalness: 0.3 });
    const detailBase = detail;
    detail = function (e) { const n = e.n || '';
      if (e.p && e.p.length >= 3 && e.tank) { const r = rectOf(e), D = e.tank.d || 1.2, z = e.z[1], ax = new T.Vector3(r.dx, 0, -r.dy), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), ax), parts = [];
        parts.push(primDet(new T.CylinderGeometry(D / 2, D / 2, r.L * 0.86, 28), new T.Vector3(r.cx, z + 0.22 + D / 2, -r.cy), q));
        for (const s of [-1, 1]) { parts.push(primDet(new T.SphereGeometry(D / 2, 20, 12), new T.Vector3(r.cx + r.dx * s * r.L * 0.43, z + 0.22 + D / 2, -(r.cy + r.dy * s * r.L * 0.43)), q, new T.Vector3(1, 0.28, 1)));
          parts.push(primDet(new T.BoxGeometry(0.18, 0.5, D * 0.8), new T.Vector3(r.cx + r.dx * s * r.L * 0.28, z + 0.25, -(r.cy + r.dy * s * r.L * 0.28)), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(r.dy, r.dx)))); }
        parts.push(primDet(new T.CylinderGeometry(0.22, 0.22, 0.12, 16), new T.Vector3(r.cx, z + 0.22 + D + 0.04, -r.cy)));
        return mergeDet(parts, MAT.tank); }
      if (e.horn && e.p && e.p.length >= 3) { const r = rectOf(e), z = (e.z[0] + e.z[1]) / 2, ax = new T.Vector3(e.horn[0], -0.25, -e.horn[1]).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), ax);      // 2.28.2: horn speaker, mouth facing out and slightly down
        const c = new T.Vector3(r.cx, z, -r.cy);
        return mergeDet([primDet(new T.CylinderGeometry(0.24, 0.05, 0.42, 20, 1, true), c.clone().addScaledVector(ax, 0.16), q), primDet(new T.CylinderGeometry(0.07, 0.07, 0.2, 12), c.clone().addScaledVector(ax, -0.12), q),
          primDet(new T.BoxGeometry(0.06, 0.3, 0.06), new T.Vector3(r.cx - e.horn[0] * 0.14, z - 0.05, -(r.cy - e.horn[1] * 0.14)))], MAT.grille); }
      const PP = e.pp || (e.p && e.p.length >= 3 ? [e.p] : []);      // 2.28.2: an element may hold several units (pp)
      if (e.g === 'HVC' && PP.length && /outdoor|package/i.test(n)) { const parts = [], H = e.z[1] - e.z[0];
        for (const pl of PP) { const r = rectOf({ p: pl }), k = Math.max(1, Math.round(r.L / Math.max(0.5, r.W))), rad = Math.min(r.W, r.L / k) * 0.4;
          for (let i = 0; i < k; i++) { const t = (i + 0.5) / k - 0.5; parts.push(primDet(new T.CylinderGeometry(rad, rad, 0.06, 24), new T.Vector3(r.cx + r.dx * t * r.L, e.z[1] + 0.03, -(r.cy + r.dy * t * r.L)))); }
          const qy = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(r.dy, r.dx));
          for (let j = 1; j <= 5; j++) for (const s of [-1, 1]) parts.push(primDet(new T.BoxGeometry(r.L * 0.9, 0.03, 0.02), new T.Vector3(r.cx - r.dy * s * (r.W / 2 + 0.01), e.z[0] + H * j / 6, -(r.cy + r.dx * s * (r.W / 2 + 0.01))), qy)); }
        return mergeDet(parts, MAT.grille); }
      if (e.g === 'HVC' && PP.length && /exhaust fan/i.test(n)) { const parts = [], z = e.z[1];
        for (const pl of PP) { const r = rectOf({ p: pl }), rad = Math.min(r.W, r.L) * 0.5;
          parts.push(primDet(new T.CylinderGeometry(rad * 0.55, rad * 0.55, 0.22, 20), new T.Vector3(r.cx, z + 0.11, -r.cy))); parts.push(primDet(new T.CylinderGeometry(rad * 0.35, rad * 1.05, 0.16, 24), new T.Vector3(r.cx, z + 0.30, -r.cy))); }
        return mergeDet(parts, MAT.steel); }
      return detailBase(e); };
    const detMat = () => MAT.frame;
    // trees: round-crown shade trees and date palms on a jittered grid inside the landscape areas
    function trees(list, phone, keep) {
      const pts = [], shr = [];
      const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      for (const e of list) { const P = e.p; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
        const sp = 6.5; for (let x = x0 + sp / 2; x < x1; x += sp) for (let y = y0 + sp / 2; y < y1; y += sp) { const jx = x + (rand() - .5) * 2.4, jy = y + (rand() - .5) * 2.4;
          if (inside(P, jx, jy) && inside(P, jx + 1.2, jy) && inside(P, jx - 1.2, jy) && inside(P, jx, jy + 1.2) && inside(P, jx, jy - 1.2)) pts.push([jx, jy, rand(), e.z ? e.z[1] : 0]); } }
      if (!pts.length) return null;
      // 2.30.3: low shrubs between the trees (drawn only when the scenery pictures are there)
      for (const e of list) { const P = e.p; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
        const sp = 3.3; for (let x = x0 + sp / 2; x < x1; x += sp) for (let y = y0 + sp / 2; y < y1; y += sp) { const jx = x + (rand() - .5) * 1.6, jy = y + (rand() - .5) * 1.6;
          if (inside(P, jx, jy) && inside(P, jx + 0.7, jy) && inside(P, jx - 0.7, jy) && inside(P, jx, jy + 0.7) && inside(P, jx, jy - 0.7) && !pts.some(t => Math.hypot(t[0] - jx, t[1] - jy) < 2.4)) shr.push([jx, jy, rand(), e.z ? e.z[1] : 0]); } }
      const clear = (q, d) => !(keep || []).some(k => Math.hypot(k[0] - q[0], k[1] - q[1]) < d), lim = pts.filter(q => clear(q, 1.6)).slice(0, phone ? 220 : 400), G = new T.Group();      // 2.31.0: no tree or shrub on top of a light pole, bollard or sign
      // 2.30.6: date palm crown as arched fronds (was an upturned cone that read as a flat slab). One crown geometry, used for every palm.
      const palmCrown = () => { const P = [], nF = phone ? 15 : 27, nS = phone ? 4 : 6;
        for (let f = 0; f < nF; f++) { const tier = f % 3, an = f / nF * Math.PI * 2 + (tier ? 0.17 : 0), ca = Math.cos(an), sa = Math.sin(an), Lf = tier === 0 ? 1.0 : tier === 1 ? 0.92 : 0.8, up = tier === 0 ? 0.25 : tier === 1 ? 0.62 : 1.0, dr = tier === 0 ? 0.95 : tier === 1 ? 0.75 : 0.45;
          const at = t => { const r = Lf * (t * (1 - 0.18 * t)), y = up * t - dr * t * t, wd = (0.015 + 0.105 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08))) * (1 - 0.6 * t * t); return [r, y, wd]; };
          for (let i = 0; i < nS; i++) { const [r0, y0, w0] = at(i / nS), [r1, y1, w1] = at((i + 1) / nS), k = 0.35;      // two leaflet planes folded down from the rib
            const rib0 = [ca * r0, y0, sa * r0], rib1 = [ca * r1, y1, sa * r1], L0 = [ca * r0 - sa * w0, y0 - w0 * k, sa * r0 + ca * w0], L1 = [ca * r1 - sa * w1, y1 - w1 * k, sa * r1 + ca * w1], R0 = [ca * r0 + sa * w0, y0 - w0 * k, sa * r0 - ca * w0], R1 = [ca * r1 + sa * w1, y1 - w1 * k, sa * r1 - ca * w1];
            P.push(...rib0, ...L0, ...L1, ...rib0, ...L1, ...rib1, ...rib0, ...rib1, ...R1, ...rib0, ...R1, ...R0); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
      const trunkG = new T.CylinderGeometry(0.12, 0.2, 1, 6), crownG = new T.IcosahedronGeometry(1, 1), frondG = palmCrown();
      const trunkM = S({ color: 0x7a6248 }), leafM = S({ color: 0x5f8a3c, flatShading: true }), palmM = S({ color: 0x4f7f36, side: T.DoubleSide, flatShading: true, roughness: 0.9 });
      const tr = new T.InstancedMesh(trunkG, trunkM, lim.length), cr = new T.InstancedMesh(crownG, leafM, lim.length), fr = new T.InstancedMesh(frondG, palmM, lim.length);
      const M4 = new T.Matrix4(), q = new T.Quaternion(), V3 = T.Vector3;
      let nc = 0, nf = 0;
      lim.forEach(([x, y, r], k) => { const palm = r > 0.55, h = palm ? 5 + r * 2 : 2.2 + r;
        M4.compose(new V3(x, h / 2, -y), q, new V3(palm ? 1.55 : 1.3, h, palm ? 1.55 : 1.3)); tr.setMatrixAt(k, M4);
        if (palm) { const sc = 2.5 + r * 0.9; M4.compose(new V3(x, h - 0.05, -y), new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), r * 40), new V3(sc, sc, sc)); fr.setMatrixAt(nf++, M4); }
        else { const s = 1.6 + r * 1.2; M4.compose(new V3(x, h + s * 0.6, -y), q, new V3(s, s * 0.85, s)); cr.setMatrixAt(nc++, M4); } });
      tr.count = lim.length; cr.count = nc; fr.count = nf;
      [tr, cr, fr].forEach(m => { m.castShadow = true; G.add(m); });
      G.userData.sc = { lim, shr: shr.filter(q => clear(q, 1.1)).slice(0, phone ? 70 : 160), tr, cr, fr }; treeG = G;
      return G;
    }
    // ---- 2.23.0: finer detail -------------------------------------------------------------------------------------------
    // interior finishes (15-FINISHING SCHEDULE, 06-INTERIOR DETAILS). Floor textures repeat in plan metres.
    const gridC = (px, col, joint, speck) => cv(256, 256, (x, w) => { x.fillStyle = col; x.fillRect(0, 0, w, w);
      for (let i = 0; i < speck; i++) { x.fillStyle = `rgba(${rand() < .5 ? '255,255,255' : '0,0,0'},${0.04 + rand() * 0.08})`; x.fillRect(rand() * w, rand() * w, 1 + rand() * 2, 1 + rand() * 2); }
      x.strokeStyle = joint; x.lineWidth = px; x.strokeRect(0, 0, w, w); });
    // carpet: one prayer place 0.60 m wide in a row 1.20 m deep (rows across the qibla direction), a light band between rows and a small arch
    const carpetC = cv(128, 256, (x, w, h) => { x.fillStyle = '#3f93a6'; x.fillRect(0, 0, w, h);      // colours sampled from the interior perspectives of the tender drawings
      for (let i = 0; i < 700; i++) { x.strokeStyle = `rgba(${rand() < .5 ? '255,255,255' : '0,40,60'},${0.03 + rand() * 0.07})`; x.lineWidth = 1; const y = rand() * h, x0 = rand() * w; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + 10 + rand() * 40, y); x.stroke(); }
      x.fillStyle = '#e4e1d6'; x.fillRect(0, 0, w, 50); x.fillStyle = 'rgba(40,90,100,.35)'; x.fillRect(0, 50, w, 2); });
    // square-kufic style meander (a geometric texture, not a text), tile 0.65 m
    const kuficC = (bg, fg) => cv(256, 256, (x, w) => { x.fillStyle = bg; x.fillRect(0, 0, w, w); x.strokeStyle = fg; x.lineWidth = 12; x.lineCap = 'square'; const u = w / 8;
      const L = (...p) => { x.beginPath(); x.moveTo(p[0] * u, p[1] * u); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i] * u, p[i + 1] * u); x.stroke(); };
      L(0.5, 0.5, 7.5, 0.5, 7.5, 7.5, 0.5, 7.5, 0.5, 2); L(2, 2, 6, 2, 6, 6, 2, 6, 2, 3.5); L(3.5, 3.5, 4.5, 3.5, 4.5, 4.5); L(0.5, 2, 0.5, 0.5); L(2, 7.5, 2, 6); L(6, 0.5, 6, 2); });
    MAT.carpet = S({ color: 0xffffff, map: tex(carpetC, 1 / 0.6, 1 / 1.2), roughness: 1 }); MAT.clg = S({ color: 0xF7F6F2, roughness: 1 });
    MAT.tile = S({ color: 0xffffff, map: tex(gridC(3, '#dfe2e2', 'rgba(120,125,125,.7)', 300), 1 / 0.6, 1 / 0.6), roughness: 0.45 });
    MAT.granite = S({ color: 0xffffff, map: tex(gridC(2, '#cfcac0', 'rgba(95,90,82,.6)', 2600), 1 / 1.2, 1 / 1.2), roughness: 0.4 });
    MAT.porc = S({ color: 0xffffff, map: tex(gridC(3, '#e6dfd0', 'rgba(140,130,112,.6)', 200), 1 / 0.6, 1 / 0.6), roughness: 0.4 });
    MAT.terr = S({ color: 0xffffff, map: tex(gridC(4, '#d9d5cb', 'rgba(120,115,105,.5)', 3200), 1 / 0.6, 1 / 0.6), roughness: 0.55 });
    MAT.stucco = S({ color: 0xF3EEE2, roughness: 0.95 });
    MAT.kufic = S({ color: 0xffffff, map: tex(kuficC('#b8923d', '#f0d68a'), 1 / 0.65, 1 / 0.65), metalness: 0.7, roughness: 0.35, emissive: 0x2a1f06 });
    MAT.kufw = S({ color: 0xffffff, map: tex(kuficC('#e4dccb', '#cfc5ae'), 1 / 0.65, 1 / 0.65), roughness: 0.9 });
    MAT.cove = S({ color: 0xFFF8F0, emissive: 0xFFF2E2, emissiveIntensity: 1.6, roughness: 1 });
    MAT.cryst = S({ color: 0xFFFFFF, emissive: 0xFFF6EA, emissiveIntensity: 0.9, roughness: 0.15, transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false });
    MAT.coping = S({ color: 0xCFC7B6, roughness: 0.8 }); MAT.rail = S({ color: 0xCFE3EA, metalness: 0.3, roughness: 0.08, transparent: true, opacity: 0.24 });   // clear glass handrails
    MAT.xray = new T.MeshLambertMaterial({ color: 0x8FA3B0, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide });      // 2.43.0: building seen through in the MEP layer
    MAT.behind = new T.MeshLambertMaterial({ color: 0xB3412E, transparent: true, opacity: 0.3, depthWrite: false });
    MAT.pavV.userData.flat = 0x8f8b84; MAT.pavP.userData.flat = 0xc2beb6;
    MAT.glassC = S({ color: 0x51697A, metalness: 0.8, roughness: 0.07, transparent: true, opacity: 0.9, envMapIntensity: 1.7 });      // 2.42.1 (Amer 25-Dec): prayer hall glass and main entrance: the hall is seen through it from outside
    MAT.glassOp = S({ color: 0x51697A, metalness: 0.8, roughness: 0.07, envMapIntensity: 1.7 });   // 2.29.3: opaque glass (ladies' prayer room), same tint and grid as the clear glass
    // 2.29.9 (Amer 21-Dec "yes": both prayer hall entrances as per the tender schedules): black frames and steel pull handles of the hall screen W 06, carved teak leaf of the door D 01
    MAT.ceram = S({ color: 0xF6F7F7, metalness: 0.05, roughness: 0.2 });   // 2.29.10: sanitary ware
    MAT.frameBk = S({ color: 0x1B1D20, metalness: 0.55, roughness: 0.42 }); MAT.pull = S({ color: 0xC9CED2, metalness: 0.9, roughness: 0.28 });
    // leaf 1.30 x 3.00 m in the left 448 px (six-pointed stars on a triangular grid of 0.867 m with hexagons, bars and Y pieces between them, as drawn on the schedule); right strip: plain teak (frame) over steel (handle)
    const starC = bump => cv(512, 1024, (x, W, H) => { const kx = 448 / 1.3, ky = H / 3, a = 1.3 / 1.5, h = 0.75, bd = 0.075; let sd = 4711; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;   // own random numbers, so the other textures and the trees stay as they were
      const path = pts => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] * kx, p[1] * ky) : x.moveTo(p[0] * kx, p[1] * ky)); x.closePath(); };
      const piece = (pts, c) => { path(pts); x.fillStyle = bump ? '#ffffff' : '#93603A'; x.fill(); x.lineWidth = 3; x.strokeStyle = bump ? '#000000' : '#36200F'; x.stroke();
        path(pts.map(p => [c[0] + (p[0] - c[0]) * 0.5, c[1] + (p[1] - c[1]) * 0.5])); x.lineWidth = 2; x.strokeStyle = bump ? '#707070' : '#5E3A20'; x.stroke(); };
      x.fillStyle = bump ? '#000000' : '#7A4E31'; x.fillRect(448, 0, 64, 512); x.fillStyle = bump ? '#000000' : '#C9CED2'; x.fillRect(448, 512, 64, 512);
      x.fillStyle = bump ? '#ffffff' : '#93603A'; x.fillRect(0, 0, 448, H); x.fillStyle = bump ? '#000000' : '#623D22'; x.fillRect(bd * kx, bd * ky, (1.3 - 2 * bd) * kx, (3 - 2 * bd) * ky);
      x.save(); x.beginPath(); x.rect(bd * kx, bd * ky, (1.3 - 2 * bd) * kx, (3 - 2 * bd) * ky); x.clip();
      const dirs = [[a, 0], [a / 2, h], [-a / 2, h]];
      for (let r = -1; r <= 5; r++) for (let k = -2; k <= 3; k++) { const p = [0.65 + (k + (r & 1 ? 0.5 : 0)) * a, 0.375 + r * h];
        piece(Array.from({ length: 12 }, (_, i) => { const R = i % 2 ? 0.081 : 0.14, t = -Math.PI / 2 + i * Math.PI / 6; return [p[0] + R * Math.cos(t), p[1] + R * Math.sin(t)]; }), p);
        for (const d of dirs) { const u = [d[0] / a, d[1] / a], n = [-u[1], u[0]], at = (t, s, w) => [p[0] + d[0] * t + u[0] * s + n[0] * w, p[1] + d[1] * t + u[1] * s + n[1] * w];
          for (const t of [0.315, 0.685]) piece([at(t, 0.1, 0), at(t, 0.045, 0.062), at(t, -0.045, 0.062), at(t, -0.1, 0), at(t, -0.045, -0.062), at(t, 0.045, -0.062)], at(t, 0, 0));
          piece([at(0.5, 0.022, 0.062), at(0.5, -0.022, 0.062), at(0.5, -0.022, -0.062), at(0.5, 0.022, -0.062)], at(0.5, 0, 0)); }
        for (const sg of [1, -1]) { const g = [p[0] + a / 2, p[1] + sg * h / 3], Y = [];      // Y piece in the middle of each triangle, arms towards the middles of its sides
          for (let i = 0; i < 3; i++) { const t = -sg * Math.PI / 2 + i * 2 * Math.PI / 3, dx = Math.cos(t), dy = Math.sin(t), L = 0.2, w = 0.042, tb = t + Math.PI / 3, cr = w / Math.sin(Math.PI / 3);
            Y.push([g[0] + dx * L + dy * w, g[1] + dy * L - dx * w], [g[0] + dx * L - dy * w, g[1] + dy * L + dx * w], [g[0] + Math.cos(tb) * cr, g[1] + Math.sin(tb) * cr]); }
          piece(Y, g); } }
      x.restore(); x.lineWidth = 3; x.strokeStyle = bump ? '#000000' : '#36200F'; x.strokeRect(bd * kx, bd * ky, (1.3 - 2 * bd) * kx, (3 - 2 * bd) * ky);
      if (!bump) for (let i = 0; i < 420; i++) { x.strokeStyle = `rgba(${rr() < .5 ? '255,214,160' : '24,10,0'},${0.03 + rr() * 0.06})`; x.lineWidth = 1; const gx = rr() * 448, gy = rr() * H; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (rr() - .5) * 3, gy + 30 + rr() * 90); x.stroke(); } });
    MAT.teak = S({ color: 0xffffff, map: (t => { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; })(tex(starC(false), 1, 1)), bumpMap: new T.CanvasTexture(starC(true)), bumpScale: 1.5, roughness: 0.5 });
    Object.values(MAT).forEach(m => { if (m !== MAT.glass && m !== MAT.glassC) m.side = T.DoubleSide; });   // so a section cut does not look hollow
    // 2.31.0: the light fittings F1 to F20 of the stamped electrical sheets: a trim or body from the model, the lens drawn here
    MAT.lens = S({ color: 0xffffff, emissive: 0xFFE3BF, emissiveIntensity: 0.2, roughness: 0.3 }); MAT.trim = S({ color: 0xF4F3EF, roughness: 0.5 }); MAT.exitL = S({ color: 0x0E8A3E, emissive: 0x0E8A3E, emissiveIntensity: 0.6, roughness: 0.5 });
    // 2.36.0 (Amer 25-Dec: "also the tiles … texture, colour, size"): tile sizes and joints of the finishing schedule: ASP and PFT 600 x 600, PTW-1 600 x 1200 upright from the floor, PTW-2 600 x 600, EMT marble 800 x 1200, MTF travertine 600 x 600, CMT x 1200, TTF terrazzo 300 x 300.
    // Colours of the porcelain, marble and terrazzo are not fixed in the documents: a light neutral stone is shown.
    { let sd = 9241; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647, stone = (W, H, base, vein, o) => cv(W, H, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 26; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), k = rr() < 0.5 ? '255,255,255' : vein, r = w * (0.12 + rr() * 0.3); g.addColorStop(0, `rgba(${k},${0.05 + rr() * 0.08})`); g.addColorStop(1, `rgba(${k},0)`); x.save(); x.translate(rr() * w, rr() * h); x.rotate(rr() * 3); x.scale(r * (1 + rr()), r * 0.5); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }
        for (let i = 0; i < (o.veins || 0); i++) { let px = rr() * w, py = rr() * h, an = 0.5 + rr() * 0.6; x.strokeStyle = `rgba(${vein},${0.14 + rr() * 0.22})`; x.lineWidth = 0.6 + rr() * 2; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 22; k++) { an += (rr() - 0.5) * 0.7; px += Math.cos(an) * w * 0.05; py += Math.sin(an) * w * 0.05; x.lineTo(px, py); } x.stroke(); }
        for (let i = 0; i < (o.band || 0); i++) { const y = rr() * h; x.fillStyle = `rgba(${rr() < 0.5 ? '255,250,238' : vein},${0.05 + rr() * 0.13})`; x.fillRect(0, y, w, 1 + rr() * 7); }
        for (let i = 0; i < (o.pit || 0); i++) { x.fillStyle = `rgba(${vein},${0.12 + rr() * 0.2})`; x.fillRect(rr() * w, rr() * h, 3 + rr() * 12, 1 + rr() * 1.4); }
        for (let i = 0; i < (o.speck || 0); i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : vein},${0.06 + rr() * 0.1})`; x.fillRect(rr() * w, rr() * h, 1 + rr(), 1 + rr()); }
        for (let i = 0; i < (o.chip || 0); i++) { x.fillStyle = ['#8f8a80', '#b9b2a4', '#f4f1ea', '#6f6b63', '#c9b99c'][Math.floor(rr() * 5)]; const cx = rr() * w, cy = rr() * h, q = 1.5 + rr() * 5; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.257 + rr() * 0.6; x.lineTo(cx + Math.cos(a) * q * (0.6 + rr() * 0.5), cy + Math.sin(a) * q * (0.6 + rr() * 0.5)); } x.closePath(); x.fill(); }
        x.strokeStyle = o.joint || 'rgba(120,116,108,.85)'; x.lineWidth = o.jw || 2; x.strokeRect(0, 0, w, h); });
      const mk = (c, u, v, ro, wall) => { const m = tex(c, 1 / u, 1 / v); if (wall) m.offset.set(0, -1 / v % 1); m.anisotropy = 8; return S({ color: 0xffffff, map: m, roughness: ro, side: T.DoubleSide }); };
      MAT.ptw1 = mk(stone(512, 1024, '#e9e5dc', '176,166,150', { speck: 900, veins: 3 }), 0.6, 1.2, 0.32, true); MAT.ptw2 = mk(stone(512, 512, '#efece5', '188,180,166', { speck: 500 }), 0.6, 0.6, 0.3, true);
      MAT.asp = mk(stone(512, 512, '#cbc5b8', '128,119,104', { speck: 5200 }), 0.6, 0.6, 0.82); MAT.pft = mk(stone(512, 512, '#e3dccd', '178,165,142', { speck: 900, veins: 2 }), 0.6, 0.6, 0.38);
      MAT.emt = mk(stone(640, 960, '#f3f1ec', '142,138,132', { veins: 16 }), 0.8, 1.2, 0.16, true); MAT.mtf = mk(stone(512, 512, '#ddcbaa', '158,130,92', { band: 60, pit: 260, joint: 'rgba(130,108,78,.8)' }), 0.6, 0.6, 0.45); MAT.cmt = mk(stone(512, 1024, '#dbc8a6', '158,130,92', { band: 90, pit: 420, joint: 'rgba(130,108,78,.8)' }), 0.6, 1.2, 0.45);
      MAT.terr = mk(stone(256, 256, '#d8d3c7', '150,142,128', { chip: 520, jw: 2 }), 0.3, 0.3, 0.42); }
    const mat0 = mat;
    mat = function (e) {
      if (e.g === 'FLR' && /travertine/i.test(e.n)) return /ntrance|ids|inbar|obby/.test(e.room || '') ? MAT.mtf : MAT.cmt; if (e.g === 'FLR' && /wet|tiling|anti-slip/i.test(e.n)) return MAT.asp; if (e.g === 'FLR' && /porcelain/i.test(e.n)) return MAT.pft;
      if (e.g === 'WFN' && /porcelain wall/i.test(e.n) && !(e.fx && e.fx.length)) return /itchen|aundry/.test(e.room || '') ? MAT.ptw2 : MAT.ptw1; if (e.g === 'WFN' && /marble wall/i.test(e.n)) return MAT.emt;
      if (e.g === 'WFN' && /^Chequer plate/.test(e.n)) return MAT.steel;      // 2.41.0
      if (e.g === 'WFN' && /skirting/i.test(e.n)) return /porcelain/i.test(e.n) ? MAT.pft : /terrazzo/i.test(e.n) ? MAT.terr : /granite/i.test(e.n) ? MAT.granite : MAT.cmt;
      if (e.g === 'HVC' && /outdoor|package units/i.test(e.n || '')) return MAT.tank; if (isCam(e) || e.g === 'ELE' && /^Wall speaker/.test(e.n || '')) return MAT.trim; if (isLt(e)) return /^Light F(4|10|16|18) /.test(e.n) ? MAT.grille : /^Light F13 /.test(e.n) ? MAT.gold : /^Light F11 /.test(e.n) ? MAT.cove : /^Exit/.test(e.n) ? MAT.exitL : MAT.trim;      // 2.28.5: external wall lights      // 2.28.2: light casing for the roof AC units
      if (e.g === 'FLR') return /carpet/i.test(e.n) ? MAT.carpet : /travertine/i.test(e.n) ? MAT.trav : /granite/i.test(e.n) ? MAT.granite : /wet|tiling/i.test(e.n) ? MAT.tile : /porcelain/i.test(e.n) ? MAT.porc : /terrazzo/i.test(e.n) ? MAT.terr : MAT.floor;
      if (e.g === 'CLG') return /crystal/i.test(e.n) ? MAT.cryst : /hidden light/i.test(e.n) ? MAT.cove : /gold/i.test(e.n) ? MAT.gold : /travertine/i.test(e.n) ? MAT.trav : MAT.clg;
      if (e.g === 'GS' && /^Entrance/.test(e.n || '')) return MAT.granite;
      if (e.g === 'WFN' && e.obj) return /^(WC|Wash basin|Ablution station|Shower)/.test(e.n) ? MAT.ceram : /shoe rack|wardrobe|cabinet/i.test(e.n) ? MAT.wood : /drinking|cooler|grating|sink/i.test(e.n) ? MAT.steel : MAT.stucco;   // 2.29.10: sanitary ware, joinery and fittings
      if (e.g === 'WFN' && /skirting/i.test(e.n)) return /granite/i.test(e.n) ? MAT.granite : /terrazzo/i.test(e.n) ? MAT.terr : /marble/i.test(e.n) ? MAT.trav : MAT.tile;   // 2.29.10: skirtings of the finishing schedule
      if (e.g === 'WFN') return /gold/i.test(e.n) ? MAT.kufic : /kufic|wallpaper/i.test(e.n) ? MAT.kufw : /travertine/i.test(e.n) ? MAT.trav : /porcelain/i.test(e.n) ? MAT.tile : /stucco|inner frame|quran/i.test(e.n) ? MAT.stucco : mat0(e);
      return mat0(e);
    };
    const frameOf = e => {   // long side, thickness and extents of a wall-like element
      const P = e.p; if (!P || P.length < 3) return null; let best = null;
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = { a, b, L }; }
      if (!best || best.L < 0.3) return null;
      const dx = (best.b[0] - best.a[0]) / best.L, dy = (best.b[1] - best.a[1]) / best.L, nx = -dy, ny = dx;
      let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9, ar = 0;
      for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1];
        const s = (p[0] - best.a[0]) * dx + (p[1] - best.a[1]) * dy, t = (p[0] - best.a[0]) * nx + (p[1] - best.a[1]) * ny; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      return { a: best.a, dx, dy, nx, ny, s0, s1, t0, t1, L: s1 - s0, th: t1 - t0, rect: Math.abs(Math.abs(ar) / 2 - (s1 - s0) * (t1 - t0)) < 0.12 * (s1 - s0) * (t1 - t0) };
    };
    // glazing drawn as a thin pane in the middle of the wall, so the frames and the wall give it a reveal
    function pane(e) {
      if (e.g !== 'DW' || e.pp || e.hl && e.hl.length || /decorative|wooden|external door|handrail|ladder|staircase|casing/i.test(e.n || '')) return null;
      const f = frameOf(e); if (!f || !f.rect || f.th < 0.12) return null;
      const h = Math.max(0.02, e.z[1] - e.z[0]), g = new T.BoxGeometry(f.L, h, 0.05), tm = (f.t0 + f.t1) / 2, sm = (f.s0 + f.s1) / 2;
      g.rotateY(Math.atan2(f.dy, f.dx)); g.translate(f.a[0] + f.dx * sm + f.nx * tm, e.z[0] + h / 2, -(f.a[1] + f.dy * sm + f.ny * tm));
      return g;
    }
    const detail0 = detail;
    detail = function (e) {
      if (e.g === 'PAR' && e.p && !e.pp) {   // coping stone on the parapet
        const shp = new T.Shape(e.p.map(p => new T.Vector2(p[0], p[1]))); for (const hl of e.hl || []) shp.holes.push(new T.Path(hl.map(p => new T.Vector2(p[0], p[1]))));
        const g = new T.ExtrudeGeometry(shp, { depth: 0.06, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, e.z[1], 0);
        const m = new T.Mesh(g, MAT.coping); m.userData.own = MAT.coping; m.castShadow = true; return m;
      }
      if (e.g === 'DW' && e.p && e.lf) {   // 2.29.9: door with one carved teak leaf (D 01): teak architrave, carved leaf on both faces, lever handles
        const f = frameOf(e); if (!f) return null;
        const z0 = e.z[0], lf = e.lf, sm = (f.s0 + f.s1) / 2, tm = (f.t0 + f.t1) / 2, th = f.th, ang = Math.atan2(f.dy, f.dx), jw = (lf.fw - lf.w) / 2, parts = [];
        const add = (g, sx, z, t, u, v) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) u == null ? uv.setX(i, uv.getX(i) * 0.875) : uv.setXY(i, u, v);
          g.rotateY(ang); g.translate(f.a[0] + f.dx * sx + f.nx * (tm + t), z, -(f.a[1] + f.dy * sx + f.ny * (tm + t))); parts.push(g.index ? g.toNonIndexed() : g); };
        add(new T.PlaneGeometry(lf.w, lf.h), sm, z0 + lf.h / 2, -(th / 2 + 0.004)); add(new T.PlaneGeometry(lf.w, lf.h).rotateY(Math.PI), sm, z0 + lf.h / 2, th / 2 + 0.004);
        for (const sg of [-1, 1]) add(new T.BoxGeometry(jw, lf.fh, th + 0.06), sm + sg * (lf.w + jw) / 2, z0 + lf.fh / 2, 0, 0.94, 0.75);
        add(new T.BoxGeometry(lf.fw, lf.fh - lf.h, th + 0.06), sm, z0 + (lf.h + lf.fh) / 2, 0, 0.94, 0.75);
        for (const sg of [-1, 1]) { add(new T.BoxGeometry(0.055, 0.055, 0.03), sm + lf.w / 2 - 0.09, z0 + 1.05, sg * (th / 2 + 0.018), 0.94, 0.25); add(new T.BoxGeometry(0.15, 0.024, 0.024), sm + lf.w / 2 - 0.14, z0 + 1.05, sg * (th / 2 + 0.05), 0.94, 0.25); }
        let n = 0; parts.forEach(g => n += g.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
        parts.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); });
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('uv', new T.BufferAttribute(U, 2));
        const m = new T.Mesh(G, MAT.teak); m.userData.own = MAT.teak; m.castShadow = true; return m;
      }
      if (e.hr && e.p && e.p.length === 4) {      // 2.37.0: glass balustrade of the window schedule: round powder coated top rail, base shoe; follows the slope on the ramps
        const P = e.p, L = i => Math.hypot(P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]), k = L(0) >= L(1) ? 1 : 0, md = i => [(P[i][0] + P[(i + 1) % 4][0]) / 2, (P[i][1] + P[(i + 1) % 4][1]) / 2], A = md(k), B = md((k + 2) % 4), th = Math.min(L(0), L(1));
        const dz = p => { if (!e.sl) return 0; const [x0, y0, x1, y1, h] = e.sl, d2 = (x1 - x0) ** 2 + (y1 - y0) ** 2; return h * Math.min(1, Math.max(0, ((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / d2)); }, V = (p, z) => new T.Vector3(p[0], z + dz(p), -p[1]), parts = [];
        const bar = (z, g0) => { const a = V(A, z), b = V(B, z), d = b.clone().sub(a), len = d.length(); const g = g0(len), X = d.normalize(), Z = new T.Vector3().crossVectors(X, new T.Vector3(0, 1, 0)).normalize(), Y = new T.Vector3().crossVectors(Z, X); g.applyMatrix4(new T.Matrix4().makeBasis(X, Y, Z).setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)); parts.push(g.index ? g.toNonIndexed() : g); };
        if (e.hr & 1) bar(e.z[1] + 0.01, len => new T.CylinderGeometry(0.025, 0.025, len + 0.02, 12).rotateZ(Math.PI / 2)); if (e.hr & 2) bar(e.z[0] + 0.05, len => new T.BoxGeometry(len, 0.1, Math.max(0.07, th + 0.03)));
        if (!parts.length) return null; const m = new T.Mesh(joinG(parts, null), MAT.frameBk); m.userData.own = MAT.frameBk; m.castShadow = true; return m;
      }
      if (e.g === 'DW' && e.p && e.fr && e.fr.g) {   // 2.37.0: windows to the window schedule: outer frame, mullions, transoms, opening sash with its handle
        const f = frameOf(e); if (!f) return null;
        const fr = e.fr, z0 = e.z[0], z1 = e.z[1], tm = (f.t0 + f.t1) / 2, w = 0.055, d = 0.1, H = z1 - z0, bx = [], hd = [], si = fr.in || 1;
        bx.push([f.s0 + w / 2, z0 + H / 2, w, H, d, 0], [f.s1 - w / 2, z0 + H / 2, w, H, d, 0], [f.s0 + f.L / 2, z0 + w / 2, f.L, w, d, 0], [f.s0 + f.L / 2, z1 - w / 2, f.L, w, d, 0]);
        for (const x of fr.v || []) bx.push([f.s0 + x, z0 + H / 2, w, H, d, 0]); for (const y of fr.h || []) bx.push([f.s0 + f.L / 2, z0 + y, f.L, w, d, 0]);
        for (const [a, b, y0, y1] of fr.op || []) { const c = f.s0 + (a + b) / 2, i = 0.045, W = b - a - 2 * i, h = y1 - y0 - 2 * i, sw = 0.05, t = si * 0.025; bx.push([c - W / 2 + sw / 2, z0 + (y0 + y1) / 2, sw, h, 0.09, t], [c + W / 2 - sw / 2, z0 + (y0 + y1) / 2, sw, h, 0.09, t], [c, z0 + y0 + i + sw / 2, W, sw, 0.09, t], [c, z0 + y1 - i - sw / 2, W, sw, 0.09, t]);
          hd.push([c, z0 + y0 + i + sw / 2, 0.05, 0.022, 0.03, t + si * 0.055], [c + 0.05, z0 + y0 + i + sw / 2, 0.13, 0.016, 0.012, t + si * 0.075]); }
        if (e.a === 'RES' || z0 > 1) bx.push([f.s0 + f.L / 2, z0 - 0.012, f.L, 0.024, f.th + 0.03, 0]);
        const M4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(f.dy, f.dx));
        const fill = (im, L) => { L.forEach(([sx, z, bw, bh, bd, t], k) => { M4.compose(new T.Vector3(f.a[0] + f.dx * sx + f.nx * (tm + t), z, -(f.a[1] + f.dy * sx + f.ny * (tm + t))), q, new T.Vector3(bw, bh, bd)); im.setMatrixAt(k, M4); }); im.castShadow = true; return im; };
        const im = fill(new T.InstancedMesh(unit, MAT.frameBk, bx.length), bx); im.userData.own = MAT.frameBk; if (hd.length) im.add(fill(new T.InstancedMesh(unit, MAT.pull, hd.length), hd)); return im;
      }
      if (e.g === 'DW' && e.p && e.fr) {   // 2.29.9: glazed screen with its real frame layout (hall entrance W 06): mullions, transom at the door head, double doors with pull handles
        const f = frameOf(e); if (!f) return null;
        const fr = e.fr, z0 = e.z[0], z1 = e.z[1], zt = z0 + fr.tr, tm = (f.t0 + f.t1) / 2, w = 0.06, d = 0.16, bx = [], hd = [], drs = fr.dr || [];
        bx.push([f.s0 + w / 2, (z0 + z1) / 2, w, z1 - z0, d, 0], [f.s1 - w / 2, (z0 + z1) / 2, w, z1 - z0, d, 0], [f.s0 + f.L / 2, z1 - w / 2, f.L, w, d, 0], [f.s0 + f.L / 2, zt, f.L, w, d, 0]);
        for (const s of fr.v || []) bx.push([f.s0 + s, (z0 + zt) / 2, w, zt - z0, d, 0]);
        for (const s of fr.vt || []) bx.push([f.s0 + s, (zt + z1) / 2, w, z1 - zt, d, 0]);
        const cuts = [0].concat(...drs, [f.L]);   // the fixed panels between the doors get a bottom rail
        for (let i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.1) bx.push([f.s0 + (cuts[i] + cuts[i + 1]) / 2, z0 + w / 2, cuts[i + 1] - cuts[i], w, d, 0]);
        for (const [a, b] of drs) { const c = f.s0 + (a + b) / 2, hz = (z0 + zt) / 2, hh = zt - z0;
          bx.push([c, hz, 0.1, hh, 0.06, 0], [f.s0 + a + w / 2 + 0.025, hz, 0.05, hh, 0.06, 0], [f.s0 + b - w / 2 - 0.025, hz, 0.05, hh, 0.06, 0], [c, z0 + 0.06, b - a, 0.12, 0.06, 0], [c, zt - w / 2 - 0.03, b - a, 0.06, 0.06, 0]);
          for (const s of [c - 0.1, c + 0.1]) for (const t of [-1, 1]) hd.push([s, z0 + 1.25, 0.03, 0.9, 0.03, t * 0.08], [s, z0 + 0.95, 0.02, 0.02, 0.05, t * 0.055], [s, z0 + 1.55, 0.02, 0.02, 0.05, t * 0.055]); }
        const M4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(f.dy, f.dx)), fm = fr.bk ? MAT.frameBk : MAT.frame;
        const fill = (im, L) => { L.forEach(([sx, z, bw, bh, bd, t], k) => { M4.compose(new T.Vector3(f.a[0] + f.dx * sx + f.nx * (tm + t), z, -(f.a[1] + f.dy * sx + f.ny * (tm + t))), q, new T.Vector3(bw, bh, bd)); im.setMatrixAt(k, M4); }); im.castShadow = true; return im; };
        const im = fill(new T.InstancedMesh(unit, fm, bx.length), bx); im.userData.own = fm;
        if (hd.length) im.add(fill(new T.InstancedMesh(unit, MAT.pull, hd.length), hd));
        return im;
      }
      if (e.g === 'DW' && e.p && /wooden|external door/i.test(e.n || '')) {   // door: frame, meeting stile, handles
        const f = frameOf(e); if (!f) return null;
        const z0 = e.z[0], H = e.z[1] - e.z[0], th = Math.max(0.1, f.th + 0.05), tm = (f.t0 + f.t1) / 2, dbl = f.L > 1.3, bx = [];
        bx.push([f.s0, z0 + H / 2, 0.06, H, th], [f.s1, z0 + H / 2, 0.06, H, th], [f.s0 + f.L / 2, z0 + H, f.L, 0.06, th]);
        if (dbl) bx.push([f.s0 + f.L / 2, z0 + H / 2, 0.025, H, th + 0.01]);
        for (const s of dbl ? [f.s0 + f.L / 2 - 0.12, f.s0 + f.L / 2 + 0.12] : [f.s1 - 0.14]) bx.push([s, z0 + 1.05, 0.03, 0.3, th + 0.1]);
        const im = new T.InstancedMesh(unit, MAT.frame, bx.length), M4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(f.dy, f.dx));
        bx.forEach(([sx, z, w, h, d], k) => { M4.compose(new T.Vector3(f.a[0] + f.dx * sx + f.nx * tm, z, -(f.a[1] + f.dy * sx + f.ny * tm)), q, new T.Vector3(w, h, d)); im.setMatrixAt(k, M4); });
        im.castShadow = true; return im;
      }
      return detail0(e);
    };
    // people and cars for scale
    // 2.30.3 (Amer 23-Dec: "the people around and the cars … can they be of more quality"): figures and cars with real shapes, drawn here (no outside files).
    // Men in kandura and ghutra, a few in shirt and trousers; cars with a shaped body, glass, wheels and lamps, two sizes.
    const partG = (g, x, y, z, rx, ry, rz, sx, sy, sz) => { const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose();
      q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx || 1, sy || 1, sz || 1))); return q; };
    const joinG = (parts, groups) => { let n = 0; parts.forEach(p => n += p.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; const G = new T.BufferGeometry();
      parts.forEach((p, i) => { P.set(p.attributes.position.array, o * 3); N.set(p.attributes.normal.array, o * 3); if (groups) G.addGroup(o, p.attributes.position.count, groups[i]); o += p.attributes.position.count; p.dispose(); });
      G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); return G; };
    let carSet = null;
    // 2.38.0 (Amer 25-Dec): cars seen every day in the UAE from the private scenery pack (4x4s, pick-up, van) and one small company saloon with the MABANI logo on both sides
    function realCars(P) { const Y = new T.Vector3(0, 1, 0), q = new T.Quaternion(), M4 = new T.Matrix4(), C = new T.Color(), one = new T.Vector3(1, 1, 1), G = new T.Group(), kinds = [...new Set(P.map(p => p.k))];
      const W = 0xf6f6f4, SI = 0xc9cdd1, K = 0x1d1e20, col = { patrol: [W, W, K, SI], lc200: [W, 0xf1eee6, W, 0x8c8f93], t2: [0x6f7a78, 0xb9a98c, W], hilux: [W, SI, W], hiace: [W], sunny: [W], asx: [W] }, seq = ['patrol', '4x4', 'lc200', 'hilux', 't2', 'hiace', 'asx', 'lc200'];
      const ms = { glass: S({ color: 0x18222a, metalness: 0.85, roughness: 0.05, envMapIntensity: 1.8 }), black: S({ color: 0x141517, roughness: 0.7 }), chrome: S({ color: 0xC8CCD0, metalness: 0.75, roughness: 0.28 }), tail: S({ color: 0xA01212, roughness: 0.25 }), lamp: S({ color: 0xE9EEF2, metalness: 0.3, roughness: 0.12 }), matt: S({ color: 0x1B1C1D, roughness: 0.62 }), rim: S({ color: 0x4a4e52, metalness: 0.6, roughness: 0.35 }) }, paint = S({ color: 0xffffff, metalness: 0.2, roughness: 0.22, envMapIntensity: 1.2 });
      const by = kinds.map(() => []), cnt = {}, at = kinds.includes('sunny') ? SUN(carSet.l) : -1; let j = 0;
      const to = at >= 0 && CARV ? carSet.l.reduce((b, c, i) => Math.hypot(c[0] - CARV[0], c[1] - CARV[1]) < Math.hypot(carSet.l[b][0] - CARV[0], carSet.l[b][1] - CARV[1]) ? i : b, 0) : at;
      carSet.l.forEach((c, i) => { let k = i === at ? 'sunny' : seq[j++ % seq.length]; if (!kinds.includes(k)) k = kinds[0]; const n = cnt[k] = (cnt[k] || 0) + 1, pal = col[k] || [W]; by[kinds.indexOf(k)].push([i === at ? carSet.l[to] : i === to ? carSet.l[at] : c, pal[(n - 1) % pal.length]]); });
      for (const p of P) { const L = by[kinds.indexOf(p.k)]; if (!L.length) continue; const lg = p.m === 'logo'; if (lg && !ms.logo) { ms.logo = S({ color: 0xffffff, roughness: 0.4, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); ms.logo.visible = false; logoTex(t => { ms.logo.map = t; ms.logo.visible = true; ms.logo.needsUpdate = true; on2.redraw(); }); }
        if (lg) { const A = p.g.attributes.position, N = p.g.attributes.normal, U = new Float32Array(A.count * 2); p.g.computeBoundingBox(); const b = p.g.boundingBox; for (let i = 0; i < A.count; i++) { const u = (A.getX(i) - b.min.x) / (b.max.x - b.min.x); U[i * 2] = N.getZ(i) < 0 ? 1 - u : u; U[i * 2 + 1] = (A.getY(i) - b.min.y) / (b.max.y - b.min.y); } p.g.setAttribute('uv', new T.BufferAttribute(U, 2)); }
        const im = new T.InstancedMesh(p.g, p.m === 'paint' ? paint : ms[p.m] || ms.black, L.length);
        L.forEach(([[x, y, z, a], cl], i) => { M4.compose(new T.Vector3(x, z, -y), q.setFromAxisAngle(Y, a), one); im.setMatrixAt(i, M4); if (p.m === 'paint') im.setColorAt(i, C.setHex(cl)); }); im.castShadow = p.m === 'paint' || p.m === 'matt' || p.m === 'glass'; im.receiveShadow = true; G.add(im); }
      // soft shade under every car: without it the wheels seem to float under the shed
      const sh = new T.CanvasTexture(cv(128, 64, (c, w, h) => { const I = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.max(0, Math.abs(x - 63.5) / 64 - 0.72) / 0.28, dy = Math.max(0, Math.abs(y - 31.5) / 32 - 0.6) / 0.4, d = Math.min(1, Math.hypot(dx, dy)); I.data[(y * w + x) * 4 + 3] = 255 * Math.pow(1 - d, 1.6); } c.putImageData(I, 0, 0); }));
      const sg = new T.PlaneGeometry(5.5, 2.5); sg.rotateX(-Math.PI / 2); const sm = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0x000000, map: sh, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), carSet.l.length);
      carSet.l.forEach(([x, y, z, a], i) => { M4.compose(new T.Vector3(x, z + 0.012, -y), q.setFromAxisAngle(Y, a), new T.Vector3(i === to ? 0.86 : 1, 1, i === to ? 0.86 : 1)); sm.setMatrixAt(i, M4); }); G.add(sm);
      carSet.g.visible = false; carSet.g.parent.add(G); }
    const on2 = { redraw: () => {} };
    let CARV = null;      // 2.42.2 (Amer 25-Dec): the company car stands in the open bay seen in the Car park view (point given in the model file)
    const SUN = l => { let b = 0, v = 1e9; l.forEach((c, i) => { const d = c[1]; if (d < v) { v = d; b = i; } }); return b; };      // the bay at the front of the car park
    const logoTex = f => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 173; c.getContext('2d').drawImage(i, 0, 0, 1024, 173); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; f(t); }; i.src = 'img/logo-dark.svg'; };
    function props(els, phone) {
      const G = new T.Group(), M4 = new T.Matrix4(), q = new T.Quaternion(), V3 = T.Vector3, C = new T.Color(), Y = new V3(0, 1, 0);
      const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const cars = [];
      for (const e of els) if (e.g === 'SHD' && e.n === 'Car shed' && (e.fp || e.p) && (e.fp || e.p).length === 4) {      // fp: the whole shed on plan when its shade is drawn in parts (curved shade)
        // 2.30.8: the row runs along the side that gives bays of about 2.7 m (it was the longer side: in sheds of 1 and 2 bays, deeper than wide, the cars stood across the bays); fewer cars, about a quarter of the bays
        const P = e.fp || e.p, nb = +(/(\d+) bay/.exec(e.lv || '') || [0, 0])[1], sd = i => [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], ln = v => Math.hypot(v[0], v[1]), u = sd(0), w = sd(1);
        const off = v => nb ? Math.abs(ln(v) / nb - 2.7) : -ln(v), [r, d] = off(u) <= off(w) ? [u, w] : [w, u], k = nb || Math.max(1, Math.round(ln(r) / 2.7));
        const cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cy = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
        for (let i = 0; i < k; i++) { const t = (i + 0.5) / k - 0.5; if (rand() < 0.25) cars.push([cx + r[0] * t, cy + r[1] * t, Math.atan2(d[1], d[0]) + (rand() < 0.5 ? Math.PI : 0), rand(), rand()]); }
      }
      if (cars.length) {
        const ext = (pts, w, bv, spl) => { const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]);
          if (spl) s.splineThru(pts.slice(1).map(p => new T.Vector2(p[0], p[1]))); else for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 3) s.absarc(p[0], p[1], p[2], Math.PI, 0, true); else s.lineTo(p[0], p[1]); } s.closePath();
          const g = new T.ExtrudeGeometry(s, { depth: w - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.8, bevelSegments: phone ? 2 : 3, curveSegments: phone ? 6 : 10 }); g.translate(0, 0, -(w - 2 * bv) / 2); return g; };
        const lean = g => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = Math.max(0, Math.min(1, (P.getY(i) - 0.9) / 0.55)); P.setZ(i, P.getZ(i) * (1 - 0.2 * k)); } g.computeVertexNormals(); return g; };      // the cabin narrows towards the roof
        const box = (w, h, d, x, y, z, rz) => partG(new T.BoxGeometry(w, h, d), x, y, z, 0, 0, rz || 0), cyl = (r, w, n, x, y, z) => partG(new T.CylinderGeometry(r, r, w, n), x, y, z, Math.PI / 2, 0, 0);
        const top = [[1.12, 0.9], [0.78, 1.19], [0.46, 1.36], [0.1, 1.43], [-0.6, 1.44], [-1.05, 1.38], [-1.4, 1.16], [-1.66, 0.94]];      // roof line, front to back
        const bodyG = joinG([ext([[-2.2, 0.3], [-1.73, 0.3], [-1.35, 0.3, 0.38], [0.97, 0.3], [1.35, 0.3, 0.38], [2.2, 0.3], [2.27, 0.45], [2.24, 0.62], [2.1, 0.74], [1.6, 0.85], [1.08, 0.92], [-1.5, 0.95], [-2.05, 0.93], [-2.24, 0.84], [-2.28, 0.6], [-2.23, 0.4]], 1.8, 0.1),
          lean(ext([[0.5, 1.33], [0.1, 1.415], [-0.6, 1.425], [-1.08, 1.36], [-1.08, 1.4], [-0.6, 1.47], [0.1, 1.46], [0.5, 1.375]], 1.5, 0.03)), lean(box(0.09, 0.52, 1.6, -0.28, 1.17, 0)),
          lean(box(0.08, 0.66, 0.08, 0.8, 1.14, 0.75, 0.85)), lean(box(0.08, 0.66, 0.08, 0.8, 1.14, -0.75, 0.85)), lean(box(0.11, 0.62, 0.08, -1.36, 1.16, 0.75, -0.78)), lean(box(0.11, 0.62, 0.08, -1.36, 1.16, -0.75, -0.78))]);
        const glassG = lean(ext(top.concat([[-1.66, 0.9], [1.12, 0.86]]), 1.56, 0.04));
        const wh = [[1.35, 0.8], [1.35, -0.8], [-1.35, 0.8], [-1.35, -0.8]];
        const darkG = joinG(wh.map(([x, z]) => cyl(0.34, 0.22, phone ? 10 : 16, x, 0.34, z)).concat([box(0.04, 0.13, 1.0, 2.255, 0.5, 0), box(4.3, 0.05, 1.6, 0, 0.3, 0), box(0.03, 0.1, 1.5, -2.265, 0.47, 0)]));
        const liteG = joinG(wh.map(([x, z]) => cyl(0.21, 0.235, 10, x, 0.34, z)).concat([box(0.07, 0.1, 0.38, 2.17, 0.7, 0.6, -0.5), box(0.07, 0.1, 0.38, 2.17, 0.7, -0.6, -0.5)]));
        const tailG = joinG([box(0.05, 0.1, 0.36, -2.25, 0.8, 0.62), box(0.05, 0.1, 0.36, -2.25, 0.8, -0.62)]);
        const n = cars.length, body = new T.InstancedMesh(bodyG, S({ color: 0xffffff, metalness: 0.25, roughness: 0.38 }), n), glass = new T.InstancedMesh(glassG, S({ color: 0x3a4b58, metalness: 0.9, roughness: 0.06, envMapIntensity: 2 }), n),
          dark = new T.InstancedMesh(darkG, S({ color: 0x17181a, roughness: 0.8 }), n), lite = new T.InstancedMesh(liteG, S({ color: 0xd9dcde, metalness: 0.6, roughness: 0.3 }), n), tail = new T.InstancedMesh(tailG, S({ color: 0x9c1414, roughness: 0.4 }), n);
        const pal = [0xf4f4f2, 0xf4f4f2, 0xf4f4f2, 0xf4f4f2, 0xd3d7da, 0xd3d7da, 0x3a3f45, 0x9aa1a6, 0x8a2a2a, 0x3b5a80, 0xc4bdac, 0x2a2c30];
        const road = els.filter(e => e.g === 'PAV' && e.p && e.z && /vehicular/i.test(e.n || ''));      // 2.30.2: cars stand on the road under them (was a fixed level)
        cars.forEach(([x, y, a, r, r2], i) => { q.setFromAxisAngle(Y, a); const rd = road.find(e => inside(e.p, x, y)), g0 = rd ? rd.z[1] : 0.05, suv = r2 > 0.6;
          M4.compose(new V3(x, g0, -y), q, suv ? new V3(1.04, 1.17, 1.05) : new V3(0.98 + r2 * 0.06, 1, 1)); [body, glass, dark, lite, tail].forEach(m => m.setMatrixAt(i, M4)); body.setColorAt(i, C.setHex(pal[Math.floor(r * pal.length)])); });
        body.castShadow = glass.castShadow = dark.castShadow = true; const cg = new T.Group(); cg.add(body, glass, dark, lite, tail); G.add(cg);
        CARV = (els.find(e => e.g === 'KRB' && e.cv) || {}).cv; carSet = { g: cg, l: cars.map(([x, y, a, r, r2]) => { const rd = road.find(e => inside(e.p, x, y)); return [x, y, rd ? rd.z[1] : 0.05, a, r, r2]; }) };
      }
      const pav = els.filter(e => e.g === 'PAV' && e.p && !/vehicular/i.test(e.n || '')), ppl = [];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of els) if (e.a === 'MSQ' && e.g === 'GS' && e.p) for (const p of e.p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
      const slabs = els.filter(e => e.g === 'GS' && e.p);
      const lad = els.filter(e => e.g === 'FLR' && /female|ladies|kids/i.test(e.room || '') && e.p).map(e => e.p), nearL = (x, y) => lad.some(P => P.some(q => Math.hypot(q[0] - x, q[1] - y) < 7) || inside(P, x, y));      // 2.31.0: fewer people, none beside the ladies' rooms
      for (let i = 0; i < 4000 && ppl.length < (phone ? 5 : 8); i++) { const x = x0 - 9 + rand() * (x1 - x0 + 18), y = y0 - 9 + rand() * (y1 - y0 + 18);
        const pe = pav.find(e => inside(e.p, x, y) && !(e.hl || []).some(h => inside(h, x, y)));      // 2.30.2: people stand on the paving under them (was a fixed level)
        if (pe && !nearL(x, y) && !slabs.some(e => inside(e.p, x, y)) && !ppl.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.2)) ppl.push([x, y, rand(), pe.z ? pe.z[1] : 0.05, rand(), rand()]); }
      if (ppl.length) {
        const lathe = (pts, sz) => partG(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), phone ? 9 : 12), 0, 0, 0, 0, 0, 0, 1, 1, sz), sph = (r, x, y, z, sx, sy, sz, th) => partG(new T.SphereGeometry(r, 10, 7, 0, Math.PI * 2, 0, th || Math.PI), x, y, z, 0, 0, 0, sx || 1, sy || 1, sz || 1);
        const tube = (r0, r1, h, x, y, z, rz) => partG(new T.CylinderGeometry(r0, r1, h, 7), x, y, z, 0, 0, rz || 0), bx = (w, h, d, x, y, z) => partG(new T.BoxGeometry(w, h, d), x, y, z);
        const head = () => sph(0.102, 0, 1.6, 0.005, 0.95, 1.12, 1), hands = y => [sph(0.042, 0.262, y, 0), sph(0.042, -0.262, y, 0)];
        // kandura: robe, sleeves, ghutra (cap and drape, open at the face) · skin · agal and sandals
        const aCloth = joinG([lathe([[0.205, 0.04], [0.2, 0.45], [0.175, 0.95], [0.18, 1.15], [0.215, 1.36], [0.2, 1.43], [0.08, 1.475], [0.06, 1.5]], 0.62), tube(0.056, 0.046, 0.6, 0.222, 1.1, 0.01, 0.07), tube(0.056, 0.046, 0.6, -0.222, 1.1, 0.01, -0.07),
          sph(0.123, 0, 1.615, -0.005, 1, 1.05, 1.02, Math.PI * 0.55), partG(new T.CylinderGeometry(0.118, 0.19, 0.3, 10, 1, true, 0.87, 4.54), 0, 1.5, -0.01)]);
        const aSkin = joinG([head(), sph(0.04, 0.243, 0.78, 0.01), sph(0.04, -0.243, 0.78, 0.01)]), aDark = joinG([partG(new T.TorusGeometry(0.108, 0.013, 5, 12), 0, 1.69, -0.005, Math.PI / 2 - 0.12), bx(0.09, 0.04, 0.2, 0.08, 0.02, 0.06), bx(0.09, 0.04, 0.2, -0.08, 0.02, 0.06)]);
        // shirt and trousers
        const bShirt = joinG([lathe([[0.15, 0.86], [0.165, 1.0], [0.2, 1.36], [0.185, 1.43], [0.07, 1.475], [0.058, 1.5]], 0.6), tube(0.05, 0.055, 0.28, 0.24, 1.27, 0, 0.05), tube(0.05, 0.055, 0.28, -0.24, 1.27, 0, -0.05)]);
        const bLegs = joinG([tube(0.08, 0.062, 0.84, 0.085, 0.46, 0), tube(0.08, 0.062, 0.84, -0.085, 0.46, 0), bx(0.3, 0.1, 0.19, 0, 0.86, 0)]);
        const bSkin = joinG([head(), tube(0.042, 0.036, 0.4, 0.252, 0.95, 0), tube(0.042, 0.036, 0.4, -0.252, 0.95, 0)].concat(hands(0.74)));
        const bDark = joinG([sph(0.107, 0, 1.615, -0.008, 1, 1.05, 1.03, Math.PI * 0.5), bx(0.09, 0.07, 0.24, 0.085, 0.035, 0.05), bx(0.09, 0.07, 0.24, -0.085, 0.035, 0.05)]);
        const A = ppl.filter(p => p[4] < 0.72), Bp = ppl.filter(p => p[4] >= 0.72), skin = S({ color: 0xB98B66, roughness: 0.8 }), darkM = S({ color: 0x1b1a1c, roughness: 0.8 });
        const mk = (g, m, list, tint) => { if (!list.length) return; const im = new T.InstancedMesh(g, m, list.length);
          list.forEach(([x, y, r, g0, , r3], i) => { const k = 0.95 + r * 0.1; q.setFromAxisAngle(Y, r3 * 6.283); M4.compose(new V3(x, g0, -y), q, new V3(k, k * 1.045, k)); im.setMatrixAt(i, M4); if (tint) im.setColorAt(i, C.setHex(tint[Math.floor(r * tint.length)])); });
          im.castShadow = true; G.add(im); };
        mk(aCloth, S({ color: 0xffffff, roughness: 0.9, side: T.DoubleSide }), A, [0xf8f7f3, 0xf8f7f3, 0xf8f7f3, 0xefece4, 0xe6e2d8]); mk(aSkin, skin, A); mk(aDark, darkM, A);
        mk(bShirt, S({ color: 0xffffff, roughness: 0.9 }), Bp, [0xdfe6ee, 0x6b7785, 0xb9c4a8, 0xf0efe9, 0x8a4f45, 0x39506b]); mk(bLegs, S({ color: 0x2c3440, roughness: 0.9 }), Bp); mk(bSkin, skin, Bp); mk(bDark, darkM, Bp);
      }
      return G;
    }
    // ---- 2.30.3: scenery taken from the consultant's 3D scene (Amer 23-Dec "1. yes, 2. change") ----------------------------------
    // The pictures and meshes are project data: they come from private storage (reports/<project>/model/scenery/), never from the app's files.
    // Tree and shrub picture cards (three crossed pictures each, made from the scene's own trees), a grass picture on the lawns, Quran stands in the prayer hall.
    // Drawn here: the lamp head on the 3.5 m light poles and the pendants of the hall chandelier (their positions are in the model).
    MAT.cover = S({ color: 0x4a4f54, roughness: 0.75, metalness: 0.35 });
    MAT.led = S({ color: 0xf3f3ee, emissive: 0xfff1e0, emissiveIntensity: 0, roughness: 0.4 });
    MAT.pend = S({ color: 0xfff3dc, emissive: 0xffd9a0, emissiveIntensity: 1.1, roughness: 0.25 });
    let aim = null, treeG = null, cardM = null;
    // 2.30.6: shape for the waste bins and the no-smoking signs (objects of the model, drawn so far as plain boxes)
    { const detail0b = detail;
      detail = function (e) {
        const n = e.n || '';
        if (!e.fx && /^Waste bin|^No-smoking sign/i.test(n) && e.p && e.p.length > 2 && e.z) {
          let cx = 0, cy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; e.p.forEach(p => { cx += p[0]; cy += p[1]; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); cx /= e.p.length; cy /= e.p.length;
          const V = (x, y, z) => new T.Vector3(x, y, z), zb = e.z[0], zt = e.z[1], w = x1 - x0, d = y1 - y0, qx = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2), qz = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
          if (/^Waste bin 240/i.test(n)) {      // wheeled bin: lid with a front lip, handle bar, two wheels, a label
            const dark = [primDet(new T.BoxGeometry(w + 0.05, 0.05, d + 0.07), V(cx, zt + 0.025, -cy - 0.01)), primDet(new T.BoxGeometry(w + 0.05, 0.03, 0.03), V(cx, zt - 0.015, -cy + d / 2 + 0.035)),
              primDet(new T.CylinderGeometry(0.014, 0.014, w * 0.8, 6), V(cx, zt - 0.03, -cy - d / 2 - 0.045), qx), primDet(new T.CylinderGeometry(0.1, 0.1, 0.05, 12), V(cx - w / 2 - 0.01, zb + 0.1, -cy - d / 2 + 0.06), qx), primDet(new T.CylinderGeometry(0.1, 0.1, 0.05, 12), V(cx + w / 2 + 0.01, zb + 0.1, -cy - d / 2 + 0.06), qx)];
            const lab = [primDet(new T.BoxGeometry(w * 0.5, 0.22, 0.006), V(cx, zb + (zt - zb) * 0.62, -cy + d / 2 + 0.004))];
            const m = new T.Mesh(joinG(dark.concat(lab), dark.map(() => 0).concat([1])), [MAT.binD, MAT.signW]); m.userData.own = m.material; m.castShadow = true; return m; }
          if (/^Waste bin/i.test(n)) {      // round bin: dark rim and opening
            const r = Math.max(w, d) / 2, m = new T.Mesh(joinG([primDet(new T.CylinderGeometry(r + 0.012, r + 0.012, 0.05, 20), V(cx, zt - 0.02, -cy)), primDet(new T.CylinderGeometry(r * 0.7, r * 0.7, 0.012, 16), V(cx, zt + 0.008, -cy))]), MAT.binD); m.userData.own = MAT.binD; return m; }
          // sign: white disc, red ring and bar; on a post it sits at the top, on a wall on its face (both faces drawn)
          const post = /on post/i.test(n), r = post ? 0.19 : Math.min(0.14, Math.max(w, d) / 2), zc = post ? zt - 0.2 : (zb + zt) / 2, alongX = post ? true : w >= d, th = post ? 0.036 : Math.min(w, d) / 2 + 0.004;
          const q = alongX ? qz : qx, wh = [], rd = [];
          for (const sgn of [1, -1]) { const o = alongX ? V(cx, zc, -cy + sgn * th) : V(cx + sgn * th, zc, -cy);
            if (post) wh.push(primDet(new T.CylinderGeometry(r, r, 0.004, 24), o, q));
            rd.push(primDet(new T.TorusGeometry(r * 0.86, r * 0.1, 5, 24), alongX ? V(o.x, o.y, o.z + sgn * 0.004) : V(o.x + sgn * 0.004, o.y, o.z), alongX ? null : new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)));
            rd.push(primDet(new T.BoxGeometry(alongX ? r * 1.6 : 0.006, r * 0.16, alongX ? 0.006 : r * 1.6), alongX ? V(o.x, o.y, o.z + sgn * 0.004) : V(o.x + sgn * 0.004, o.y, o.z), new T.Quaternion().setFromAxisAngle(alongX ? V(0, 0, 1) : V(1, 0, 0), Math.PI / 4))); }
          const m = new T.Mesh(joinG(wh.concat(rd), wh.map(() => 0).concat(rd.map(() => 1))), [MAT.signW, MAT.signR]); m.userData.own = m.material; return m;
        }
        return detail0b(e); }; }
    const setAim = (x, y) => { aim = [x, y]; };
    // 2.31.0: a bullet camera (housing, sunshield, bracket) aimed at the middle of its coverage area, or a dome under the ceiling; the lens is a detail
    const camAxis = e => { let cx = 0, cy = 0, tx = 0, ty = 0; e.p.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= e.p.length; cy /= e.p.length; let A = 0; const C = e.cov; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], w = a[0] * b[1] - b[0] * a[1]; A += w; tx += (a[0] + b[0]) * w; ty += (a[1] + b[1]) * w; } tx /= 3 * A; ty /= 3 * A;
      const L = Math.hypot(tx - cx, ty - cy) || 1, d = new T.Vector3((tx - cx) / L, -0.28, -(ty - cy) / L).normalize(); return { cx, cy, tx, ty, d, q: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(d, new T.Vector3().crossVectors(new T.Vector3().crossVectors(d, new T.Vector3(0, 1, 0)).normalize(), d).normalize(), new T.Vector3().crossVectors(d, new T.Vector3(0, 1, 0)).normalize())) }; };
    const camGeo = e => { const a = camAxis(e), P = [], bul = /bullet/i.test(e.n);
      if (bul) { const o = new T.Vector3(a.cx, (e.z[0] + e.z[1]) / 2, -a.cy).addScaledVector(a.d, 0.05), at = (x, y, z) => o.clone().add(new T.Vector3(x, y, z).applyQuaternion(a.q)), ax = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2);
        P.push(primDet(new T.CylinderGeometry(0.05, 0.05, 0.26, 16), at(0, 0, 0), a.q.clone().multiply(ax)), primDet(new T.BoxGeometry(0.33, 0.01, 0.12), at(0.035, 0.056, 0), a.q));
        if (e.wm) {      // 2.47.1 (Amer 27-Dec: "flying camera"): plate on the wall face (wm), arm out from the wall, short neck up to the housing
          const n = new T.Vector3(a.cx - e.wm[0], 0, -(a.cy - e.wm[1])), nl = n.length() || 1; n.divideScalar(nl); const u = at(-0.05, -0.03, 0), y1 = u.y - 0.07, w = new T.Vector3(e.wm[0], y1, -e.wm[1]), k = new T.Vector3(u.x, y1, u.z), yA = new T.Vector3(0, 1, 0), v = k.clone().sub(w), L = v.length() || 0.01;
          P.push(primDet(new T.CylinderGeometry(0.05, 0.05, 0.02, 18), w.clone().addScaledVector(n, 0.01), new T.Quaternion().setFromUnitVectors(yA, n)), primDet(new T.CylinderGeometry(0.017, 0.017, L, 10), w.clone().add(k).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(yA, v.divideScalar(L))), primDet(new T.SphereGeometry(0.024, 12, 8), k), primDet(new T.CylinderGeometry(0.017, 0.017, 0.07, 10), new T.Vector3(u.x, u.y - 0.035, u.z))); }
        else P.push(primDet(new T.CylinderGeometry(0.016, 0.016, 0.16, 8), at(-0.12, -0.06, 0)), primDet(new T.CylinderGeometry(0.045, 0.045, 0.03, 12), at(-0.12, -0.14, 0))); }
      else { P.push(primDet(new T.CylinderGeometry(0.085, 0.085, 0.045, 20), new T.Vector3(a.cx, e.z[1] - 0.0225, -a.cy)), primDet(new T.CylinderGeometry(0.075, 0.066, 0.02, 20), new T.Vector3(a.cx, e.z[1] - 0.055, -a.cy))); }
      return joinG(P, P.map(() => 0)); };
    { const detail1 = detail;
      detail = function (e) {
        if (e.g === 'ELE' && e.fn && /^Wall speaker/.test(e.n || '')) { let cx = 0, cy = 0; e.p.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= e.p.length; cy /= e.p.length;      // cloth front of the speaker
          const m = new T.Mesh(primDet(new T.BoxGeometry(0.008, (e.z[1] - e.z[0]) * 0.86, 0.185), new T.Vector3(cx + e.fn[0] * 0.077, (e.z[0] + e.z[1]) / 2, -(cy + e.fn[1] * 0.077)), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(e.fn[1], e.fn[0]))), MAT.grille); m.userData.own = m.material; return m; }
        if (isCam(e)) { const a = camAxis(e); let g;
          if (/bullet/i.test(e.n)) { const o = new T.Vector3(a.cx, (e.z[0] + e.z[1]) / 2, -a.cy).addScaledVector(a.d, 0.183); g = primDet(new T.CylinderGeometry(0.04, 0.04, 0.012, 16), o, a.q.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2))); }
          else g = primDet(new T.SphereGeometry(0.06, 18, 9, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new T.Vector3(a.cx, e.z[1] - 0.064, -a.cy));
          const m = new T.Mesh(g, MAT.camLens = MAT.camLens || S({ color: 0x0B0D10, roughness: 0.12, metalness: 0.5 })); m.userData.own = m.material; return m; }
        if (isLt(e) && e.p && !/^(Light F11 |Exit)/.test(e.n)) {
          let cx = 0, cy = 0; e.p.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= e.p.length; cy /= e.p.length; const P = [], k = +(/^Light F(\d+)/.exec(e.n) || [0, 0])[1], zb = e.z[0], yq = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), e.fn ? Math.atan2(e.fn[1], e.fn[0]) : 0);
          const x0 = Math.min(...e.p.map(p => p[0])), x1 = Math.max(...e.p.map(p => p[0])), y0 = Math.min(...e.p.map(p => p[1])), y1 = Math.max(...e.p.map(p => p[1])), lens = (x, y, R, z) => P.push(primDet(new T.CylinderGeometry(R, R, 0.006, 14), new T.Vector3(x, z, -y)));
          if (k === 4) { const h = x1 - x0 > y1 - y0; for (let i = -1; i < 2; i++) lens(cx + (h ? i * 0.115 : 0), cy + (h ? 0 : i * 0.115), 0.042, zb - 0.002); }
          else if (k === 10) { lens(cx, cy, 0.036, zb - 0.002); lens(cx, cy, 0.036, e.z[1] + 0.002); }
          else if (k === 13 || k === 17 && e.fn || k === 18) { const fx = e.fn || [1, 0]; P.push(primDet(new T.BoxGeometry(0.012, (e.z[1] - e.z[0]) * 0.72, k === 13 ? 0.1 : 0.13), new T.Vector3(cx + fx[0] * (k === 13 ? 0.045 : 0.05), (e.z[0] + e.z[1]) / 2, -(cy + fx[1] * (k === 13 ? 0.045 : 0.05))), yq)); }
          else if (k === 16) P.push(primDet(new T.BoxGeometry(0.22, 0.01, 0.18), new T.Vector3(cx, e.z[1] + 0.004, -cy)));
          else if (k === 19 || !k) P.push(primDet(new T.BoxGeometry(k ? 1.1 : 0.22, 0.008, k ? 0.08 : 0.06), new T.Vector3(cx, zb - 0.003, -cy), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(e.p[1][1] - e.p[0][1], e.p[1][0] - e.p[0][0]) + (k ? 0 : 0))));
          else lens(cx, cy, (x1 - x0) / 2 * (k === 8 || k === 3 || k === 15 ? 0.88 : 0.7), zb - 0.002);
          if (P.length) { const m = new T.Mesh(P.length > 1 ? joinG(P, P.map(() => 0)) : P[0], P.length > 1 ? [MAT.lens] : MAT.lens); m.userData.own = m.material; return m; }
        }
        if (e.g === 'ELE' && /^Light pole/i.test(e.n || '') && e.p && e.p.length > 2) {      // arm and flat LED head, as the street lamp of the scene (one head: the BOQ item is one luminaire)
          let cx = 0, cy = 0; e.p.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= e.p.length; cy /= e.p.length; const yt = e.z[1], pr = (g2, y) => primDet(g2, new T.Vector3(cx, y, -cy));      // 2.36.0: post-top lantern of the light legend (F20): neck, flared body, round cap with the LED plate below it
          const g = joinG([pr(new T.CylinderGeometry(0.06, 0.06, 0.12, 14), yt + 0.02), pr(new T.CylinderGeometry(0.17, 0.062, 0.3, 22, 1, true), yt + 0.22), pr(new T.CylinderGeometry(0.3, 0.17, 0.05, 28), yt + 0.4), pr(new T.CylinderGeometry(0.24, 0.31, 0.035, 28), yt + 0.442), pr(new T.CylinderGeometry(0.285, 0.285, 0.008, 28), yt + 0.372)], [0, 0, 0, 0, 1]);
          const m = new T.Mesh(g, [MAT.steel, MAT.led]); m.userData.own = m.material; m.castShadow = true; return m;
        }
        if (e.pd && e.pd.length && e.p) {      // chandelier: glass pendants with gold caps on wires from the ceiling plate
          let cx = 0, cy = 0; e.p.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= e.p.length; cy /= e.p.length; const z0 = e.z[0], gold = [], glob = [], yA = new T.Vector3(0, 1, 0), d = new T.Vector3();
          for (const [x, y, z] of e.pd) { const r = Math.hypot(x - cx, y - cy) || 1, k = Math.min(0.42, r * 0.12) / r, a = new T.Vector3(cx + (x - cx) * k, z0, -(cy + (y - cy) * k)), b = new T.Vector3(x, z + 0.155, -y); d.subVectors(b, a); const L = d.length();
            gold.push(primDet(new T.CylinderGeometry(0.004, 0.004, 1, 3), a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(yA, d.clone().normalize()), new T.Vector3(1, L, 1)), primDet(new T.CylinderGeometry(0.025, 0.025, 0.11, 6), new T.Vector3(x, z + 0.1, -y)));
            glob.push(primDet(new T.SphereGeometry(0.075, 10, 7), new T.Vector3(x, z, -y), null, new T.Vector3(1, 0.67, 1))); }
          const g = joinG(gold.concat(glob), gold.map(() => 0).concat(glob.map(() => 1))), m = new T.Mesh(g, [MAT.gold, MAT.pend]); m.userData.own = m.material; return m;
        }
        return detail1(e);
      };
    }
    function setScenery(pk, on) {   // pk = { man, bin: ArrayBuffer (per part: n × xyz then n × normal, float32, model axes), urls }
      const man = pk.man, TL = new T.TextureLoader(); on2.redraw = on.redraw;
      if (man.grass && pk.urls[man.grass]) TL.load(pk.urls[man.grass], tx => { tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1 / (man.grassM || 2), 1 / (man.grassM || 2)); tx.anisotropy = 4;
        MAT.grass.map = tx; MAT.grass.color.set(0xffffff); MAT.grass.needsUpdate = true; on.grass(tx); });
      // 2.31.0: stone, paving, lattice and asphalt pictures (real scale), a sky-and-garden picture for the reflections, and the road beside the plot (from the site layout)
      const px = (name, m, use, lin) => { const f = man.tex && man.tex[name]; if (f && pk.urls[f]) TL.load(pk.urls[f], tx => { tx.colorSpace = lin ? T.NoColorSpace : T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1 / m, 1 / m); tx.anisotropy = 8; use(tx); on.redraw(); }); };
      const skin = k => tx => { MAT[k].map = tx; MAT[k].color.set(0xffffff); MAT[k].needsUpdate = true; on.skin(k, tx); };
      px('trav', 4.8, skin('trav')); px('white', 4.8, skin('white')); px('pavP', 3.2, skin('pavP')); px('pavV', 3.2, skin('pavV')); px('asph', 4, tx => { MAT.asph.map = tx; MAT.asph.color.set(0xffffff); MAT.asph.needsUpdate = true; });
      px('lattice', 0.82, tx => { MAT.screen.alphaMap = tx; MAT.screen.color.set(0x8f9398); MAT.screen.metalness = 0.6; MAT.screen.needsUpdate = true; }, true);
      if (man.env && pk.urls[man.env]) TL.load(pk.urls[man.env], tx => { tx.mapping = T.EquirectangularReflectionMapping; tx.colorSpace = T.SRGBColorSpace; envDay = tx; cur = null; on.redraw(true); });
      if (man.ctx) { const G = new T.Group(), c = man.ctx, flat = (rg, z, m, rec) => { const sh = new T.Shape(rg[0].map(p => new T.Vector2(p[0], p[1]))); (rg[1] || []).forEach(h => sh.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1]))))); const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, z, 0); const o = new T.Mesh(g, m); o.receiveShadow = true; G.add(o); };
        c.road.forEach(q => flat(q, 0.22, MAT.asph)); MAT.verge = MAT.verge || MAT.sand.clone(); c.verge.forEach(q => flat(q, 0.29, MAT.verge)); c.dash.forEach(q => flat([q, []], 0.232, MAT.paint));
        c.kerb.forEach(q => { const sh = new T.Shape(q[0].map(p => new T.Vector2(p[0], p[1]))); (q[1] || []).forEach(h => sh.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1]))))); const g = new T.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, 0.14, 0); const o = new T.Mesh(g, MAT.kerb); o.receiveShadow = true; G.add(o); });
        on.ctx(G); }
      if (man.atlas && pk.urls[man.atlas] && treeG && man.trees) TL.load(pk.urls[man.atlas], tx => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
        const u = treeG.userData.sc, M4 = new T.Matrix4(), q = new T.Quaternion(), V3 = T.Vector3, side = { P: [], U: [], C: [], I: [] }, top = { P: [], U: [], C: [], I: [] }; let nc = 0, B = side;
        const quad = (pts, c, t) => { const P = B.P, U = B.U, Cc = B.C, I = B.I, o = P.length / 3; pts.forEach(p => P.push(p[0], p[1], p[2])); U.push(c[0], c[1], c[2], c[1], c[2], c[3], c[0], c[3]); for (let i = 0; i < 4; i++) Cc.push(t, t, t); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
        const put = (x, y, z0, kind, H, yaw, tint) => { const t = man.trees[kind]; if (!t) return 0; const f = H / t.h, s = t.s * f / 2, cy = z0 + H / 2, X = x, Z = -y; B = side;
          for (let a = 0; a < 2; a++) { const an = yaw + a * Math.PI / 2, dx = Math.cos(an) * s, dz = Math.sin(an) * s; quad([[X - dx, cy - s, Z - dz], [X + dx, cy - s, Z + dz], [X + dx, cy + s, Z + dz], [X - dx, cy + s, Z - dz]], t.c[a], tint); }
          if (t.c[2]) { B = top; const ty = z0 + H * (t.top || 0.6), c = Math.cos(yaw) * s, n = Math.sin(yaw) * s; quad([[X - c + n, ty, Z - n - c], [X + c + n, ty, Z + n - c], [X + c - n, ty, Z + n + c], [X - c - n, ty, Z - n + c]], t.c[2], tint); }
          return t.s * f; };
        let np = 0; const palmK = ['palm', 'palm2'].filter(k => man.trees[k]);
        u.lim.forEach(([x, y, r, z0], k) => {
          if (r > 0.55) { if (!palmK.length) return; const kd = palmK[Math.floor(r * 997) % palmK.length], t = man.trees[kd]; np++; put(x, y, z0 || 0, kd, t.h * (0.95 + (r * 577) % 1 * 0.25), r * 40, 1); M4.makeScale(0, 0, 0); u.tr.setMatrixAt(k, M4); return; }      // 2.31.0: date palms as pictures of a full palm (drawn fronds stay when the pack has none)
          const kind = r < 0.3 || !man.trees.oak ? 'holm' : 'oak', H = kind === 'holm' ? 5 + r * 5 : 5.6 + (r - 0.3) * 6, w = put(x, y, z0 || 0, kind, H, r * 40, 0.9 + ((r * 977) % 1) * 0.14);
          if (!w) return; M4.compose(new V3(x, (z0 || 0) + H * 0.11, -y), q, new V3(0.9, H * 0.22, 0.9)); u.tr.setMatrixAt(k, M4);
          M4.compose(new V3(x, (z0 || 0) + H * 0.62, -y), q, new V3(w * 0.36, H * 0.33, w * 0.36)); u.cr.setMatrixAt(nc++, M4); }); if (np) u.fr.visible = false;
        u.shr.forEach(([x, y, r, z0]) => put(x, y, z0 || 0, 'lilac', 1.15 + r * 0.5, r * 40, 0.92 + ((r * 977) % 1) * 0.12));
        if (!side.I.length) return; u.tr.instanceMatrix.needsUpdate = true; u.cr.instanceMatrix.needsUpdate = true; u.cr.material.visible = false;      // the plain round crowns stay only for the AR / GLB file
        cardM = new T.MeshBasicMaterial({ map: tx, alphaTest: 0.5, side: T.DoubleSide, vertexColors: true });
        cardM.onBeforeCompile = h => {      // the crown picture seen from above is not drawn at eye level, where it would show as a flat line through the tree (its shadow stays); of the two upright pictures the one seen edge-on is left out
          h.vertexShader = 'attribute float tp;\nattribute vec3 ct;\nvarying float vTp;\nvarying vec3 vEy;\nvarying vec3 vCt;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp = tp; vEy = cameraPosition - ( modelMatrix * vec4( position, 1.0 ) ).xyz; vCt = cameraPosition - ( modelMatrix * vec4( ct, 1.0 ) ).xyz;');
          h.fragmentShader = 'varying float vTp;\nvarying vec3 vEy;\nvarying vec3 vCt;\n' + h.fragmentShader.replace('#include <map_fragment>', 'if ( vTp > 0.5 && normalize( vCt ).y < 0.3 ) discard;\nif ( vTp < 0.5 ) { vec3 nC = normalize( cross( dFdx( vEy ), dFdy( vEy ) ) ); vec2 eC = normalize( vCt.xz ); if ( abs( dot( nC.xz, eC ) ) < 0.45 ) discard; }\n#include <map_fragment>'); };
        const G = new T.Group();
        for (const b of [side, top]) { if (!b.I.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(b.C, 3)); { const ct = new Float32Array(b.P.length); for (let i = 0; i < b.P.length; i += 12) for (let k = 0; k < 3; k++) { const c = (b.P[i + k] + b.P[i + 3 + k] + b.P[i + 6 + k] + b.P[i + 9 + k]) / 4; for (let j = 0; j < 4; j++) ct[i + j * 3 + k] = c; } g.setAttribute('ct', new T.Float32BufferAttribute(ct, 3)); } g.setAttribute('tp', new T.Float32BufferAttribute(new Float32Array(b.P.length / 3).fill(b === top ? 1 : 0), 1)); g.setIndex(b.I);
          const m = new T.Mesh(g, cardM); m.castShadow = b === top || !top.I.length; G.add(m); }      // the shadow comes from the crown seen from above (upright pictures would throw a cross)
        cur = null; on.cards(G); });
      if (pk.bin && man.parts && man.put) { const f = new Float32Array(pk.bin), G = new T.Group(), M4 = new T.Matrix4(); let o = 0;
        const carP = [];
        for (const p of man.carp || []) { if (p.b + p.n * 9 > pk.bin.byteLength) break; const A = new Int16Array(pk.bin, p.b, p.n * 3), B = new Int8Array(pk.bin, p.b + p.n * 6, p.n * 3), P = new Float32Array(p.n * 3), N = new Float32Array(p.n * 3), Q = man.cq || 4000;      // cars: short numbers (0.25 mm steps), half the download
          for (let i = 0; i < p.n * 3; i += 3) { P[i] = A[i] / Q; P[i + 1] = A[i + 2] / Q; P[i + 2] = -A[i + 1] / Q; N[i] = B[i] / 127; N[i + 1] = B[i + 2] / 127; N[i + 2] = -B[i + 1] / 127; }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); carP.push({ k: p.k, m: p.m, g }); }
        for (const p of man.parts) { const n = p.n, car = /^car-/.test(p.k), list = car ? [0] : man.put[p.k] || []; if (o + n * 6 > f.length) break;
          if (list.length) { const P = new Float32Array(n * 3), N = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) { const a = o + i * 3, b = o + n * 3 + i * 3; P[i * 3] = f[a]; P[i * 3 + 1] = f[a + 2]; P[i * 3 + 2] = -f[a + 1]; N[i * 3] = f[b]; N[i * 3 + 1] = f[b + 2]; N[i * 3 + 2] = -f[b + 1]; }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3));
            if (car) { carP.push({ k: p.k, m: p.m, g }); o += n * 6; continue; }
            const im = new T.InstancedMesh(g, S({ color: (man.col || {})[p.m] ?? 0x888888, roughness: p.m === 'metal' ? 0.45 : 0.7, metalness: p.m === 'metal' ? 0.6 : 0 }), list.length);
            list.forEach(([x, y, z], i) => { M4.makeTranslation(x, z, -y); im.setMatrixAt(i, M4); }); G.add(im); }
          o += n * 6; }
        if (G.children.length) on.stands(G); if (carP.length && carSet && carSet.g.parent) { realCars(carP); on.redraw(); } }
    }
    // ---- 2.23.0: sun by date and time at the site, dusk and night -----------------------------------------------------------
    function sunAt(dateStr, hour, lat, lon) {
      const d = new Date(dateStr + 'T00:00:00Z'), n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), r = Math.PI / 180;
      const decl = 23.44 * r * Math.sin(2 * Math.PI * (284 + n) / 365), B = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
      const tz = Math.round(lon / 15), st = hour + (4 * (lon - 15 * tz) + eot) / 60, Hh = 15 * (st - 12) * r, la = lat * r;
      const el = Math.asin(Math.sin(la) * Math.sin(decl) + Math.cos(la) * Math.cos(decl) * Math.cos(Hh));
      const az = Math.atan2(Math.sin(Hh), Math.cos(Hh) * Math.sin(la) - Math.tan(decl) * Math.cos(la)) + Math.PI;
      return { el: el / r, az: az / r };
    }
    const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const mixH = (c1, c2, k) => new T.Color(c1).lerp(new T.Color(c2), k);
    const bgCv = bg.image, skyCv = sky.image;
    const stars = (() => { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rand() * 6.283, e = 0.12 + rand() * 1.4, R = 900; p[i * 3] = R * Math.cos(e) * Math.cos(a); p[i * 3 + 1] = R * Math.sin(e); p[i * 3 + 2] = R * Math.cos(e) * Math.sin(a); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; })();
    let glows = null;      // 2.31.0: light of the up/down wall lights on the wall and of the canopy spotlights on the paving, at night
    const setGlows = L => { const mk = d => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), I = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { let v; if (d) { const h = (j + 0.5) / 128, w = Math.abs(i - 63.5) / 64; const sp = 0.16 + 0.8 * Math.sqrt(h); v = Math.exp(-Math.pow(w / sp, 2) * 1.7) * Math.pow(1 - h, 1.15) * Math.min(1, h * 9 + 0.35) * Math.max(0, 1 - Math.pow(w, 6)); } else { const q = Math.hypot(i - 63.5, j - 63.5) / 64; v = Math.pow(Math.max(0, 1 - q * q), 2.2); }
        const o = (j * 128 + i) * 4; I.data[o] = 255; I.data[o + 1] = 222; I.data[o + 2] = 178; I.data[o + 3] = Math.round(255 * Math.min(1, v)); } x.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
      const A = [], B = [];
      L.forEach(e => { const k = +/^Light F(\d+)/.exec(e.n)[1]; let cx = 0, cy = 0; e.p.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= e.p.length; cy /= e.p.length;
        if (k === 10 && e.fn) { const n = e.fn, px = cx - n[0] * 0.03, py = cy - n[1] * 0.03, W = 0.95, H = 2.5, q = (s, v) => [px - n[1] * s, v, -(py + n[0] * s)]; A.push([q(-W, e.z[1]), q(W, e.z[1]), q(W, e.z[1] + H), q(-W, e.z[1] + H)], [q(-W, e.z[0]), q(W, e.z[0]), q(W, e.z[0] - 1.75), q(-W, e.z[0] - 1.75)]); }
        else if (k === 12 || k === 3 || k === 15) { const R = k === 12 ? 2.1 : 1.7, z = k === 12 ? 0.335 : 0.765, q = (a, b) => [cx + a * R, z, -(cy + b * R)]; B.push([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]); } });
      glows = new T.Group(); glows.visible = false;
      [[A, true, 0.9], [B, false, 0.55]].forEach(([Q, d, k]) => { if (!Q.length) return; const g = new T.BufferGeometry(), P = [], U = [], X = []; Q.forEach((q, i) => { q.forEach(v => P.push(...v)); U.push(0, 1, 1, 1, 1, 0, 0, 0); X.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(X);
        const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: mk(d), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.userData.k = k; m.raycast = () => {}; m.renderOrder = 3; glows.add(m); }); return glows; };
    const lamps = []; let lampsOn = null;
    function setLamps(list) { for (const [x, y, z, I, dist, col] of list) { const L = new T.PointLight(col || 0xfff0dc, 0, dist || 16, 2); L.position.set(x, y, z); L.userData.I = I; scene.add(L); lamps.push(L); } }
    const hallLamps = [];
    function setHall(list) { for (const [x, y, z, I] of list) { const L = new T.PointLight(0xfff4e6, 0, 30, 1.6); L.position.set(x, y, z); L.userData.I = I; scene.add(L); hallLamps.push(L); } }
    let cur = null, envDay = null;
    // 2.37.0: surroundings for the rooms (white ceiling with light panels, warm walls, light floor): mirrors, chrome and paint take their light from it, not from the sky and the sand
    const roomEnv = new T.CanvasTexture(cv(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dedcd8'); g.addColorStop(0.34, '#cfccc6'); g.addColorStop(0.5, '#aaa59c'); g.addColorStop(0.62, '#a39c92'); g.addColorStop(1, '#a8a197'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { x.fillRect(20 + i * 85, 34, 46, 14); } x.fillStyle = 'rgba(120,110,96,.35)'; for (let i = 0; i < 4; i++) x.fillRect(40 + i * 128, 96, 26, 74); x.fillStyle = 'rgba(210,228,240,.9)'; x.fillRect(300, 88, 60, 46); }));
    roomEnv.mapping = T.EquirectangularReflectionMapping; roomEnv.colorSpace = T.SRGBColorSpace;
    const INL = [0.55];
    function light(o) {   // o: { mode, date, hour, lat, lon, c, wdir(az, el), inside, ghost }
      const key = [o.mode, o.date, o.hour, o.inside, o.ghost].join('|'); if (key === cur) return null; cur = key;
      const real = o.mode !== 'prog', hemi = scene.children.find(x => x.isHemisphereLight);
      ground.visible = real && !o.hideGround; ground.material.transparent = !!o.ghost; ground.material.opacity = o.ghost ? 0.45 : 1; ground.material.depthWrite = !o.ghost;
      if (!real) { scene.background = null; scene.environment = null; sun.castShadow = false; sun.intensity = 1.1; sun.color.set(0xffffff); sun.position.set(-60, 90, 40); sun.target.position.set(0, 0, 0);
        hemi.intensity = 1.15; hemi.color.set(0xffffff); hemi.groundColor.set(0x8a8f98); stars.visible = false; lamps.forEach(L => L.intensity = 0); hallLamps.forEach(L => L.intensity = 0); if (glows) glows.visible = false;
        MAT.glass.emissiveIntensity = 0; MAT.glassOp.emissiveIntensity = 0; return { el: 90, night: 0 }; }
      const sp = sunAt(o.date, o.hour, o.lat, o.lon), el = sp.el, kDay = ss(-2, 12, el), nf = ss(4, -6, el);
      // sky
      const top = mixH(mixH(0x33507e, envDay ? 0x3f78c4 : 0x5b8fd6, kDay), 0x060a16, nf), hor = mixH(mixH(0xf0a35c, 0xdfe9f3, kDay), 0x18203a, nf), gnd = mixH(mixH(0x9a7f5c, 0xcdbf9f, kDay), 0x10131c, nf);
      let x = bgCv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, bgCv.height); g.addColorStop(0, '#' + top.getHexString()); g.addColorStop(1, '#' + hor.getHexString()); x.fillStyle = g; x.fillRect(0, 0, bgCv.width, bgCv.height); bg.needsUpdate = true;
      x = skyCv.getContext('2d'); g = x.createLinearGradient(0, 0, 0, skyCv.height); g.addColorStop(0, '#' + top.getHexString()); g.addColorStop(0.47, '#' + hor.getHexString()); g.addColorStop(0.52, '#' + gnd.getHexString()); g.addColorStop(1, '#' + gnd.getHexString()); x.fillStyle = g; x.fillRect(0, 0, skyCv.width, skyCv.height); sky.needsUpdate = true;
      scene.background = bg; scene.environment = o.inside ? roomEnv : envDay && el > 7 ? envDay : sky;      // 2.31.0: by day the glass mirrors the garden and the sky
      // sun (or a soft moon at night)
      const dir = el > -3 ? o.wdir(sp.az, Math.max(el, 3)) : o.wdir(140, 55);
      sun.position.copy(o.c).addScaledVector(dir, 170); sun.target.position.copy(o.c);
      sun.intensity = el > -3 ? 2.6 * ss(-3, 9, el) + 0.05 : 0.22; sun.color.copy(el > -3 ? mixH(0xffc59a, 0xffffff, ss(0, 18, el)) : new T.Color(0xc4d0ff));      // 2.29.5: softer low-sun tint, whiter moon
      sun.castShadow = true;
      const sc = sun.shadow.camera; sc.left = -75; sc.right = 75; sc.top = 75; sc.bottom = -75; sc.near = 1; sc.far = 380; sc.updateProjectionMatrix();
      const sm = o.phone ? 1024 : 2048; if (sun.shadow.mapSize.x !== sm) { sun.shadow.mapSize.set(sm, sm); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
      sun.shadow.bias = -0.0008; sun.shadow.normalBias = o.phone ? 0.22 : 0.12;      // 2.29.4: about one and a half shadow-map texels (stripes on walls and roofs at low sun)
      hemi.intensity = 0.16 + 0.74 * ss(-6, 10, el) + (o.inside ? 0.35 : 0); hemi.color.copy(mixH(0x5a6c96, 0xffffff, ss(-6, 8, el))); hemi.groundColor.copy(mixH(0x1a1d26, 0x8a8f98, ss(-6, 8, el))); if (o.inside) { hemi.intensity = INL[0]; hemi.color.set(0xffffff); hemi.color.set(0xffffff); hemi.groundColor.set(0xbfb7aa); }
      // night: lit interiors behind the glass, glowing crescent, facade lighting, stars
      MAT.glass.emissive.set(0xfff1e0); MAT.glass.emissiveIntensity = 0.9 * nf; MAT.glassOp.emissive.set(0xfff1e0); MAT.glassOp.emissiveIntensity = 0.45 * nf; MAT.gold.emissive.set(0x9a6a14); MAT.gold.emissiveIntensity = 0.4 + 2.2 * nf;
      MAT.led.emissiveIntensity = 1.6 * nf; MAT.lens.emissiveIntensity = o.inside ? 1.5 : 0.15 + 1.7 * nf; if (glows) { glows.visible = nf > 0.02; glows.children.forEach(c => { c.material.opacity = nf * c.userData.k; }); } if (cardM) cardM.color.copy(mixH(0x3c4450, 0xffffff, ss(-6, 14, el)));      // 2.30.3: lamp heads glow at night; the tree pictures darken with the sky
      if (MAT.verge) MAT.verge.color.copy(mixH(0xEBD0A4, 0x7A6C55, nf)); stars.visible = nf > 0.3; stars.material.opacity = nf;
      lamps.forEach(L => L.intensity = L.userData.I * nf); hallLamps.forEach(L => L.intensity = L.userData.I * Math.max(o.inside ? 0.55 * nf : nf, o.inside ? 0.28 : 0));
      { const cl = o.inside ? 1 : 0; if (cl) MAT.glass.emissiveIntensity = MAT.glassOp.emissiveIntensity = 0; MAT.glass.opacity = 0.9 - 0.62 * cl; MAT.glass.metalness = 0.8 - 0.6 * cl; MAT.glass.envMapIntensity = 1.7 - 1.3 * cl; MAT.glass.color.copy(mixH(0x51697A, mixH(0xA9C2CC, 0x2A3340, nf), cl)); const g = MAT.glassC; g.emissive.set(0xfff1e0); g.emissiveIntensity = cl ? 0 : 0.1 * nf; g.opacity = cl ? 0.28 : 0.4 - 0.18 * nf; g.metalness = cl ? 0.2 : 0.45; g.envMapIntensity = cl ? 0.4 : 1.5 - 0.7 * nf; if (cl) g.color.copy(MAT.glass.color); else g.color.set(0x6F8896); }      // 2.31.0: from inside the garden is seen through the glass, by day and at night
      return { el, az: sp.az, night: nf };
    }
    function dispose() { [tTrav, tWhite, tMash, tPavV, tPavP, sky, bg, roomEnv].forEach(t => t.dispose()); Object.values(MAT).forEach(m => m.dispose()); unit.dispose(); ground.geometry.dispose(); stars.geometry.dispose(); }
    let fxGeo = null;
    // 2.33.0: real shapes for sanitary ware, joinery and room equipment (drawn before as plain boxes). e.fx (from the model file) holds the kind, the point on the wall and
    // the direction into the room; 2.34.0: sizes from the stamped detail sheets A900 to A902, A1200 and A1201. Main part = the element's own mesh (it takes the progress colours), the rest = detail.
    { const V3 = T.Vector3, K = { stone: S({ color: 0xC4BBAA, roughness: 0.45 }), dwood: S({ color: 0x4A2E1D, roughness: 0.55 }), scr: S({ color: 0x0B0E12, roughness: 0.12, metalness: 0.3 }), red: S({ color: 0xB81414, roughness: 0.32 }), cab: S({ color: 0xD5D8D9, roughness: 0.45, metalness: 0.2 }), rack: S({ color: 0x24282C, roughness: 0.5, metalness: 0.3 }), gran: S({ color: 0xE6E4DE, roughness: 0.3 }), mir: S({ color: 0xE8EEF0, roughness: 0.03, metalness: 0.95 }), gcl: S({ color: 0xDCEBEA, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }), galv: S({ color: 0x9AA0A4, roughness: 0.42, metalness: 0.45 }), plq: S({ color: 0xD9DBDC, roughness: 0.3, metalness: 0.35 }), joint: S({ color: 0xB9B2A5, roughness: 0.7 }), matw: S({ color: 0xF0EFEB, roughness: 0.6 }), wenge: S({ color: 0x6B4630, roughness: 0.38 }), teakc: S({ color: 0x8A5C3A, roughness: 0.42 }), hpl: S({ color: 0xB9A88E, roughness: 0.42 }), alu: S({ color: 0x2B2E31, roughness: 0.45, metalness: 0.35 }), cush: S({ color: 0x8A6E52, roughness: 0.9 }), ssb: S({ color: 0xC4C8CA, roughness: 0.36, metalness: 0.22 }), blue: S({ color: 0x1E6FC4, roughness: 0.4 }), gls: S({ color: 0x33424C, roughness: 0.1, metalness: 0.5 }), yel: S({ color: 0xF2C230, roughness: 0.5 }), led: S({ color: 0x39D27A, emissive: 0x39D27A, emissiveIntensity: 0.9 }) };
      Object.assign(K, { cer: MAT.ceram, ch: S({ color: 0xCDD3D7, roughness: 0.28, metalness: 0.35 }), dk: MAT.frameBk, st: MAT.steel, wh: MAT.trim, wood: MAT.wood, sign: MAT.signW, exit: MAT.exitL, grid: MAT.grille, hole: S({ color: 0x3A3F42, roughness: 0.6 }) });
      const MAIN = { stair: 'galv', shwg: 'gcl', plate: 'plq', nosmk: 'sign', wc: 'cer', wcc: 'cer', wch: 'cer', wce: 'cer', basin: 'cer', basinw: 'cer', basinh: 'cer', mir: 'mir', lt: 'wh', split: 'wh', cdu: 'cab', pkg: 'cab', vrf: 'cab', fcu: 'st', louv: 'cab', door: 'wenge', trough: 'gran', cooler: 'ssb', cook: 'ssb', hood: 'ssb', dish: 'ssb', fri: 'ssb', wash: 'wh', seat: 'wood', wcab: 'matw', tray: 'cer', abl: 'mrb', shw: 'ch', tap: 'ch', sink: 'ch', shoe: 'wood', ward: 'wood', cab: 'wood', top: 'stone', rack: 'rack', db: 'cab', onu: 'cab', tv: 'scr', vol: 'wh', sock: 'wh', sw: 'wh', data: 'wh', heat: 'wh', ext: 'red', exit: 'exit', det: 'wh', cass: 'wh', pump: 'st', gtank: 'grp', grl: 'wh', ftr: 'ssb', cleo: 'ssb', mmf: 'fbl', penc: 'cab', uvs: 'ch', pipe_soil: 'pvS', pipe_waste: 'pvW', pipe_vent: 'pvV', pipe_sewer: 'pvM', pfit_soil: 'pvS', pfit_waste: 'pvW', pfit_vent: 'pvV', mhc: 'mhw' }; K.pvS = S({ color: 0x9C4A2C, roughness: 0.45 }); K.pvW = S({ color: 0x7E8A92, roughness: 0.45 }); K.pvV = S({ color: 0xC9D0D4, roughness: 0.45 }); K.pvM = S({ color: 0xC8743A, roughness: 0.5 }); K.mhw = S({ color: 0xB4B0A6, roughness: 0.9 }); K.grp = S({ color: 0x9B9B9B, roughness: 0.5 }); K.fbl = S({ color: 0x2F5F8C, roughness: 0.35 }); K.hred = S({ color: 0xB3261E, roughness: 0.5 }); K.gau = S({ color: 0xF4F4F0, roughness: 0.3 });
      const matF = mat; K.tile = S({ color: 0xE9E5DC, roughness: 0.32 }); K.mrb = S({ color: 0xF1EFE9, roughness: 0.18 }); mat = e => e.fx && e.fx.length && MAIN[e.fx[0].k] ? K[MAIN[e.fx[0].k]] : matF(e);
      const slab = (P, z0, z1) => { const g = new T.ExtrudeGeometry(new T.Shape(P.map(p => new T.Vector2(p[0], p[1]))), { depth: z1 - z0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, z0, 0); return g.index ? g.toNonIndexed() : g; };
      const slabH = (P, H, z0, z1) => { const s = new T.Shape(P.map(p => new T.Vector2(p[0], p[1]))); (H || []).forEach(h => s.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1]))))); const g = new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, z0, 0); return g.index ? g.toNonIndexed() : g; };
      // body between horizontal outlines: each section = [height, half width, back, front], round at the front and straight at the back (r = straight part)
      const loft = (L, n = 26, sq = 2) => { const P = [], I = [], m = n + 1; for (const [y, w, b, fz] of L) { const c = Math.max(b, fz - w * 1.25); for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; if (i === 0) P.push(w, y, b); else if (i === n) P.push(-w, y, b); else { const C = Math.cos(a), Z = Math.sin(a), q = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / sq); P.push(w * q(C), y, c + (fz - c) * q(Z)); } } }
        for (let k = 0; k < L.length - 1; k++) for (let i = 0; i < m; i++) { const a = k * m + i, b = k * m + (i + 1) % m, c = a + m, d = b + m; I.push(a, c, b, b, c, d); }
        const top = (L.length - 1) * m; for (let i = 1; i < m - 1; i++) { I.push(0, i, i + 1); I.push(top, top + i + 1, top + i); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); let v = 0; const V = i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]]; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [V(I[i]), V(I[i + 1]), V(I[i + 2])]; v += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
        if (v < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); } const o = g.toNonIndexed(); o.computeVertexNormals(); return o; };
      const parts = e => { const M = [], D = [], h = e.z[1] - e.z[0];
        for (const q of e.fx) { const put = (m, g, M4) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M4); if (m === MAIN[q.k]) M.push(g); else D.push([K[m], g]); };
          const frame = (o, f, z) => new T.Matrix4().makeBasis(new V3(-f[1], 0, -f[0]), new V3(0, 1, 0), new V3(f[0], 0, -f[1])).setPosition(o[0], z, -o[1]);
          // local axes: x along the wall, y up, z out of the wall
          const W = q.o ? frame(q.o, q.f, q.z) : null, at = (x, y, z) => W.clone().multiply(new T.Matrix4().makeTranslation(x, y, z));
          const box = (m, w, ht, d, x, y, z) => put(m, new T.BoxGeometry(w, ht, d), at(x, y, z)), cyl = (m, r1, r2, ht, x, y, z, ax, n) => { const g = new T.CylinderGeometry(r1, r2, ht, n || 16); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); put(m, g, at(x, y, z)); };
          const ell = (m, w, d, ht, x, y, z, k) => { const g = new T.CylinderGeometry(0.5, 0.5 * (k || 1), ht, 26); g.scale(w, 1, d); put(m, g, at(x, y, z)); }, lat = (m, L, sx, sz, x, y, z) => { const g = new T.LatheGeometry(L.map(p => new T.Vector2(p[0], p[1])), 28); g.scale(sx, 1, sz); put(m, g, at(x, y, z)); };
          const tor = (m, R0, r, arc, x, y, z, ry, rz) => { const g = new T.TorusGeometry(R0, r, 7, 18, arc); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); put(m, g, at(x, y, z)); };
          const k = q.k, none = 0;
          const lf = (m, L, y, n, sq) => put(m, loft(L, n, sq), at(0, y || 0, 0));
          const spray = (x, z, y = 0.62) => { cyl('ch', 0.018, 0.018, 0.03, x, y, z + 0.015, 'z'); cyl('ch', 0.011, 0.011, 0.13, x, y + 0.06, z + 0.04); cyl('ch', 0.02, 0.014, 0.05, x, y + 0.14, z + 0.045); cyl('ch', 0.016, 0.016, 0.03, x, 0.3, z + 0.015, 'z'); tor('grid', 0.05, 0.006, Math.PI, x + 0.05, 0.3, z + 0.035, 0, Math.PI); cyl('grid', 0.006, 0.006, y - 0.3, x + 0.1, (y + 0.3) / 2, z + 0.035); tor('grid', 0.05, 0.006, Math.PI, x + 0.05, y, z + 0.035); };
          const plate = (y, z) => { box('ch', 0.246, 0.164, 0.012, 0, y, z + 0.006); tor('hole', 0.047, 0.0018, Math.PI * 2, -0.022, y, z + 0.0125); tor('hole', 0.03, 0.0018, Math.PI * 2, 0.052, y, z + 0.0125); };
          const paper = (x, z) => { box('wh', 0.12, 0.13, 0.1, x, 0.75, z + 0.05); cyl('sign', 0.045, 0.045, 0.1, x, 0.69, z + 0.055, 'x'); };
          // tiled ledge over the concealed cistern, 1.20 m high, with its joints
          const ledge = (z0, d) => { const w = q.w1 - q.w0, c = (q.w0 + q.w1) / 2; box('tile', w, 1.2, d, c, 0.6, z0 - d / 2); box('gran', w, 0.02, d + 0.01, c, 1.21, z0 - d / 2 + 0.005); for (let x = q.w0 + 0.6; x < q.w1 - 0.1; x += 0.6) box('joint', 0.003, 1.2, 0.002, x, 0.6, z0); };
          const hung = (L, seat = true) => { lf('cer', [[0.08, 0.09, 0, L * 0.45], [0.12, 0.12, 0, L * 0.62], [0.2, 0.15, 0, L * 0.82], [0.29, 0.17, 0, L * 0.95], [0.37, 0.18, 0, L], [0.4, 0.18, 0, L]]); if (seat) { lf('hole', [[0.401, 0.172, 0.04, L - 0.008], [0.405, 0.172, 0.04, L - 0.008]]); lf('wh', [[0.406, 0.181, 0.035, L + 0.002], [0.42, 0.183, 0.03, L + 0.004], [0.432, 0.18, 0.03, L], [0.436, 0.168, 0.04, L - 0.014]]); } };
          const drain = (y, z) => { cyl('ch', 0.031, 0.031, 0.005, 0, y, z); cyl('hole', 0.018, 0.018, 0.006, 0, y + 0.001, z); };
          // single lever basin mixer: straight body, flat spout, flat lever on top
          const mono = (y, z) => { cyl('ch', 0.024, 0.026, 0.12, 0, y + 0.06, z, null, 20); box('ch', 0.03, 0.022, 0.13, 0, y + 0.1, z + 0.075); cyl('ch', 0.011, 0.011, 0.012, 0, y + 0.085, z + 0.125); cyl('ch', 0.024, 0.024, 0.022, 0, y + 0.133, z, null, 20); box('ch', 0.026, 0.009, 0.105, 0, y + 0.15, z + 0.03); };
          const bowl = (y, z, a, b, h) => { lat('cer', [[0.05, -h], [0.12, -h + 0.005], [0.2, -h * 0.62], [0.25, -0.03], [0.262, 0]].map(p => [p[0] * a / 0.25, p[1]]), 1, b / a, 0, y, z); lat('cer', [[0.255, 0], [0.247, -0.01], [0.228, -h * 0.42], [0.17, -h * 0.72], [0.08, -h * 0.86], [0, -h * 0.9]].map(p => [p[0] * a / 0.25, p[1]]), 1, b / a, 0, y, z); drain(y - h * 0.885, z); cyl('hole', 0.009, 0.009, 0.004, 0, y - h * 0.22, z - b * 0.9, 'z'); };
          const trap = (y, z) => { cyl('wh', 0.016, 0.016, 0.1, 0, y - 0.05, z); cyl('wh', 0.03, 0.026, 0.11, 0, y - 0.15, z); cyl('wh', 0.016, 0.016, z, 0, y - 0.11, z / 2, 'z'); };
          if (k === 'wc') { ledge(0, q.g); plate(1.0, 0); hung(0.56); const r = q.w1 > 0.34 ? 1 : -1; spray(r * 0.33, 0); if (-r * (r > 0 ? q.w0 : q.w1) > 0.33) paper(-r * 0.32, 0); }
          else if (k === 'wcc') {      // close coupled: pan to the floor, cistern on the pan
            lf('cer', [[0, 0.115, 0.02, 0.42], [0.1, 0.11, 0.02, 0.42], [0.22, 0.13, 0.02, 0.5], [0.33, 0.17, 0.02, 0.6], [0.4, 0.18, 0.02, 0.63]]); lf('wh', [[0.402, 0.183, 0.17, 0.635], [0.425, 0.185, 0.165, 0.64], [0.436, 0.172, 0.18, 0.625]]); box('cer', 0.37, 0.36, 0.165, 0, 0.58, 0.0875); box('cer', 0.39, 0.03, 0.18, 0, 0.775, 0.092); cyl('ch', 0.024, 0.024, 0.01, 0, 0.795, 0.09); spray(0.32, 0); }
          else if (k === 'wch') {      // accessible WC of sheet A900: long wall-hung pan, back rest, exposed cistern above, rail on the wall and folding rail on the free side
            hung(0.7); box('wh', 0.36, 0.13, 0.035, 0, 0.76, 0.12); for (const x of [-0.12, 0.12]) cyl('ch', 0.011, 0.011, 0.1, x, 0.76, 0.05, 'z'); box('cer', 0.42, 0.3, 0.17, 0, 1.04, 0.09); box('cer', 0.44, 0.03, 0.185, 0, 1.2, 0.095); cyl('ch', 0.024, 0.024, 0.01, 0, 1.22, 0.095); cyl('cer', 0.022, 0.022, 0.5, 0, 0.66, 0.035);
            const F2 = frame([q.bar[0], q.bar[1]], [q.bar[2], q.bar[3]], q.z), b2 = (g2, x, y, z) => put('ch', g2, F2.clone().multiply(new T.Matrix4().makeTranslation(x, y, z))), rod = (L, a, x, y) => { const r = new T.CylinderGeometry(0.016, 0.016, L, 14); if (a) r.rotateZ(Math.PI / 2); b2(r, x, y, 0.07); for (const t of [-1, 1]) { const X = x + (a ? t * L / 2 : 0), Y = y + (a ? 0 : t * L / 2), c = new T.CylinderGeometry(0.016, 0.016, 0.075, 12); c.rotateX(Math.PI / 2); b2(c, X, Y, 0.036); const p = new T.CylinderGeometry(0.036, 0.036, 0.01, 18); p.rotateX(Math.PI / 2); b2(p, X, Y, 0.006); } };
            const sd = Math.sign(-q.f[1] * (q.bar[0] - q.o[0]) + q.f[0] * (q.bar[1] - q.o[1])) || 1, dir = Math.sign(-q.bar[3] * q.f[0] + q.bar[2] * q.f[1]) || 1; rod(0.6, 1, 0, 0.8); rod(0.6, 0, dir * 0.34, 1.12);
            const fx = -sd * 0.36; box('ch', 0.09, 0.22, 0.008, fx, 0.75, 0.004); for (const y of [0.68, 0.82]) cyl('ch', 0.015, 0.015, 0.66, fx, y, 0.34, 'z'); { const g2 = new T.TorusGeometry(0.07, 0.015, 10, 16, Math.PI); g2.rotateZ(-Math.PI / 2); g2.rotateY(-Math.PI / 2); put('ch', g2, at(fx, 0.75, 0.67)); } spray(sd * 0.36, 0); }
          else if (k === 'wce') { ledge(0, q.g); plate(1.0, 0); const c = q.d;      // squatting pan let into the floor, ribbed foot rests
            const S2 = new T.Shape(); S2.moveTo(-0.26, -0.31); S2.lineTo(0.26, -0.31); S2.lineTo(0.26, 0.31); S2.lineTo(-0.26, 0.31); S2.closePath(); const hp = new T.Path(); hp.absellipse(0, 0.02, 0.105, 0.225, 0, Math.PI * 2); S2.holes.push(hp); const g2 = new T.ExtrudeGeometry(S2, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 20 }); g2.rotateX(-Math.PI / 2); put('cer', g2, at(0, 0.006, c));
            ell('cer', 0.21, 0.45, 0.004, 0, 0.008, c - 0.02); cyl('hole', 0.05, 0.05, 0.004, 0, 0.012, c - 0.14, null, 24); for (const x of [-0.185, 0.185]) for (let i = -6; i < 7; i++) box('cer', 0.105, 0.008, 0.011, x, 0.045, c + 0.02 + i * 0.024); box('cer', 0.22, 0.05, 0.03, 0, 0.06, c - 0.27); const r = q.w1 > 0.4 ? 1 : -1; spray(r * 0.36, 0); paper(-r * 0.33, 0); }
          else if (k === 'basin') {      // under-counter bowl in a granite counter: 30 mm top, 0.30 m apron, 0.10 m skirting; a bulge at the bowl where the counter is 0.40 m deep
            const Y = 0.9, D = q.dp || 0.5, a0 = q.w0, a1 = q.w1, bz = 0.31, F = []; if (q.bu) { const m = Math.min(0.4, -a0 - 0.01, a1 - 0.01), z1 = 0.56; F.push([a0, D]); for (let i = 0; i <= 18; i++) { const u = -1 + i / 9, sm = 1 - Math.pow(Math.abs(u), 5); F.push([u * m, D + (z1 - D) * sm]); } F.push([a1, D]); } else F.push([a0, D], [a1, D]);
            const S2 = new T.Shape(); S2.moveTo(a0, 0.001); F.forEach(p => S2.lineTo(p[0], p[1])); S2.lineTo(a1, 0.001); S2.closePath(); const ra = Math.min(0.255, -a0 - 0.04, a1 - 0.04), rb = 0.18, hp = new T.Path(); hp.absellipse(0, bz, ra, rb, 0, Math.PI * 2); S2.holes.push(hp); const ex = (sh, h, y) => { const g2 = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 30 }); g2.rotateX(-Math.PI / 2); g2.scale(1, 1, -1); const n = g2.toNonIndexed ? (g2.index ? g2.toNonIndexed() : g2) : g2, p = n.attributes.position, A = p.array; for (let i = 0; i < A.length; i += 9) for (let j = 0; j < 3; j++) { const t = A[i + 3 + j]; A[i + 3 + j] = A[i + 6 + j]; A[i + 6 + j] = t; } n.computeVertexNormals(); put('gran', n, at(0, y, 0)); };
            ex(S2, 0.03, Y - 0.03); const S3 = new T.Shape(); F.forEach((p, i) => i ? S3.lineTo(p[0], p[1]) : S3.moveTo(p[0], p[1])); F.slice().reverse().forEach(p => S3.lineTo(p[0], p[1] - 0.03)); S3.closePath(); ex(S3, 0.27, Y - 0.3); box('gran', a1 - a0, 0.1, 0.02, (a0 + a1) / 2, Y + 0.05, 0.011);
            bowl(Y - 0.029, bz, ra + 0.004, rb + 0.004, 0.17); mono(Y, 0.085); trap(Y - 0.2, bz); if (a1 > 0.36) { cyl('ch', 0.027, 0.027, 0.1, 0.33, Y + 0.05, 0.1, null, 18); cyl('ch', 0.008, 0.008, 0.04, 0.33, Y + 0.12, 0.1); box('ch', 0.014, 0.008, 0.06, 0.33, Y + 0.143, 0.12); } }
          else if (k === 'basinw' || k === 'basinh') { const one = (y, w, l, tap2) => { lf('cer', [[y - 0.15, w * 0.24, 0, l * 0.5], [y - 0.12, w * 0.36, 0, l * 0.75], [y - 0.05, w * 0.47, 0, l * 0.97], [y, w * 0.5, 0, l]], 0, 30, 2.8); const c = l * 0.56; ell('hole', w * 0.79, l * 0.67, 0.002, 0, y + 0.0005, c); ell('cer', w * 0.77, l * 0.65, 0.003, 0, y + 0.002, c); ell('cab', w * 0.5, l * 0.4, 0.002, 0, y + 0.0035, c); drain(y + 0.005, c); if (tap2) mono(y, 0.07); trap(y - 0.15, l * 0.4); };
            if (k === 'basinw') one(0.85, 0.4, 0.32, true); else { one(0.85, 0.55, 0.55, true); one(0.26, 0.5, 0.42, false); cyl('ch', 0.025, 0.025, 0.012, 0, 0.45, 0.006, 'z'); cyl('ch', 0.012, 0.012, 0.13, 0, 0.45, 0.07, 'z'); cyl('ch', 0.012, 0.01, 0.04, 0, 0.432, 0.13); box('ch', 0.014, 0.01, 0.07, 0, 0.475, 0.035); } }
          else if (k === 'abl') { const d = q.d, g = Math.min(q.g || 0.2, 0.6);      // marble panel 0.40 to 1.20 m standing out from the wall, spout with two valves on a pattern plate, square marble seat
            { const c = (q.w0 + q.w1) / 2, w = q.w1 - q.w0; box('mrb', w, 0.8, g, c, 0.8, -g / 2); for (let x = q.w0 + 0.4; x < q.w1 - 0.05; x += 0.8) box('joint', 0.003, 0.8, 0.002, x, 0.8, 0.0005); }
            const Y = 0.8, sq = (y0, y1, w, r) => { const S2 = new T.Shape(), a = w / 2; S2.moveTo(-a + r, -a); S2.lineTo(a - r, -a); S2.quadraticCurveTo(a, -a, a, -a + r); S2.lineTo(a, a - r); S2.quadraticCurveTo(a, a, a - r, a); S2.lineTo(-a + r, a); S2.quadraticCurveTo(-a, a, -a, a - r); S2.lineTo(-a, -a + r); S2.quadraticCurveTo(-a, -a, -a + r, -a); const g2 = new T.ExtrudeGeometry(S2, { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 }); g2.rotateX(-Math.PI / 2); put('mrb', g2, at(0, y0, d)); };
            sq(0, 0.4, 0.34, 0.05); sq(0.4, 0.45, 0.4, 0.07);
            box('ssb', 0.3, 0.16, 0.004, 0, Y, 0.003); for (let i = -6; i < 7; i++) for (let j = -3; j < 4; j++) if ((i + j) % 2 === 0) { const g2 = new T.BoxGeometry(0.014, 0.014, 0.002); g2.rotateZ(Math.PI / 4); put('cab', g2, at(i * 0.0225, Y + j * 0.0215, 0.0052)); }
            cyl('ch', 0.026, 0.026, 0.012, 0, Y, 0.012, 'z'); cyl('ch', 0.013, 0.013, 0.15, 0, Y, 0.085, 'z'); cyl('ch', 0.013, 0.011, 0.04, 0, Y - 0.018, 0.155); for (const x of [-0.095, 0.095]) { cyl('ch', 0.024, 0.024, 0.012, x, Y, 0.012, 'z'); cyl('ch', 0.012, 0.012, 0.05, x, Y, 0.035, 'z'); box('ch', 0.07, 0.013, 0.013, x, Y, 0.062); box('ch', 0.013, 0.07, 0.013, x, Y, 0.062); }
            if (q.w1 > 0.42) { box('wh', 0.08, 0.16, 0.07, 0.36, Y + 0.02, 0.036); box('cab', 0.05, 0.03, 0.02, 0.36, Y - 0.04, 0.08); } }
          else if (k === 'mir') { box('mir', q.w, q.h, 0.006, 0, q.h / 2, 0.006); for (const x of [-1, 1]) box('ch', 0.008, q.h, 0.009, x * (q.w / 2 - 0.004), q.h / 2, 0.0065); for (const y of [0.004, q.h - 0.004]) box('ch', q.w, 0.008, 0.009, 0, y, 0.0065); }
          else if (k === 'trough') { const w = q.w, d = q.d, Y = 0.85, h = 0.3;      // wall trough under the drinking taps: 45 mm lip, stainless steel pan and drain bars
            box('gran', w, h, 0.045, 0, Y - h / 2, d - 0.0225); for (const x of [-1, 1]) box('gran', 0.045, h, d, x * (w / 2 - 0.0225), Y - h / 2, d / 2); box('gran', w, h, 0.045, 0, Y - h / 2, 0.0225); box('gran', w, 0.04, d, 0, Y - h + 0.02, d / 2); box('st', w - 0.09, 0.004, d - 0.09, 0, Y - 0.1, d / 2); for (const x of [-1, 1]) box('st', 0.003, 0.1, d - 0.09, x * (w / 2 - 0.047), Y - 0.05, d / 2); for (const z of [0.047, d - 0.047]) box('st', w - 0.09, 0.1, 0.003, 0, Y - 0.05, z);
            const n = Math.round((w - 0.12) / 0.03); for (let i = 0; i <= n; i++) box('ch', 0.009, 0.01, d - 0.095, -w / 2 + 0.06 + (w - 0.12) * i / n, Y - 0.022, d / 2); for (const z of [0.09, d - 0.09]) box('ch', w - 0.095, 0.008, 0.012, 0, Y - 0.03, z); box('st', w, 0.42, 0.004, 0, Y + 0.23, 0.003); }
          else if (k === 'tap') { const y = 1.03, z = 0.008; cyl('ch', 0.028, 0.028, 0.012, 0, y, z, 'z', 20); cyl('ch', 0.019, 0.019, 0.075, 0, y, z + 0.04, 'z', 20); cyl('ch', 0.022, 0.022, 0.03, 0, y, z + 0.09, 'z', 20); cyl('blue', 0.009, 0.009, 0.004, 0, y, z + 0.107, 'z'); { const g2 = new T.CylinderGeometry(0.012, 0.014, 0.07, 14); g2.rotateX(-0.5); put('ch', g2, at(0, y - 0.035, z + 0.066)); } }
          else if (k === 'cooler') { const w = q.w, d = q.d, H = 1.4; box('ssb', w, H - 0.1, d - 0.14, 0, 0.1 + (H - 0.1) / 2, (d - 0.14) / 2); box('ssb', w, 0.72, 0.14, 0, 0.46, d - 0.07); box('ssb', w, 0.2, 0.14, 0, H - 0.1, d - 0.07); box('dk', w - 0.06, 0.1, d - 0.08, 0, 0.05, d / 2 - 0.02); box('hole', w - 0.06, 0.004, 0.12, 0, 0.822, d - 0.075); for (let i = 0; i < 28; i++) box('ch', 0.008, 0.006, 0.12, -w / 2 + 0.05 + i * (w - 0.1) / 27, 0.828, d - 0.075);
            for (let i = 0; i < 3; i++) { const x = (i - 1) * w * 0.3; cyl('ch', 0.014, 0.014, 0.07, x, 1.1, d - 0.105, 'z'); cyl('ch', 0.014, 0.01, 0.06, x, 1.075, d - 0.075); box('dk', 0.03, 0.012, 0.045, x, 1.118, d - 0.07); } for (let i = 0; i < 7; i++) box('hole', w * 0.5, 0.008, 0.003, 0, 0.2 + i * 0.03, d + 0.001); box('blue', 0.16, 0.05, 0.003, 0, H - 0.1, d + 0.001); }
          else if (k === 'cook') { const w = q.w, d = q.d, H = q.h; box('ssb', w, H - 0.14, d - 0.03, 0, 0.1 + (H - 0.14) / 2, (d - 0.03) / 2); for (const x of [-1, 1]) for (const z of [0.06, d - 0.08]) cyl('dk', 0.02, 0.02, 0.1, x * (w / 2 - 0.05), 0.05, z); box('ssb', w - 0.01, 0.5, 0.03, 0, 0.44, d - 0.015); box('scr', w - 0.2, 0.28, 0.004, 0, 0.45, d + 0.002); cyl('ch', 0.011, 0.011, w - 0.12, 0, 0.66, d + 0.035, 'x'); for (const x of [-1, 1]) box('ch', 0.014, 0.014, 0.035, x * (w / 2 - 0.09), 0.66, d + 0.018); for (let i = 0; i < 6; i++) { cyl('ch', 0.019, 0.022, 0.028, (i - 2.5) * w / 7.2, 0.78, d - 0.015, 'z', 18); box('dk', 0.004, 0.02, 0.004, (i - 2.5) * w / 7.2, 0.788, d + 0.001); }
            box('ssb', w, 0.02, d, 0, H - 0.03, d / 2); box('ssb', w, 0.06, 0.02, 0, H + 0.0, 0.01); for (const [x, z, r] of [[-0.3, 0.17, 0.045], [-0.3, 0.42, 0.055], [0, 0.3, 0.075], [0.3, 0.17, 0.045], [0.3, 0.42, 0.055]]) { cyl('ssb', r + 0.012, r + 0.016, 0.01, x * w / 0.9, H - 0.015, z, null, 22); cyl('dk', r, r, 0.012, x * w / 0.9, H - 0.004, z, null, 22); } for (const x of [-0.3, 0, 0.3]) { const X = x * w / 0.9; for (const z of [0.06, d - 0.06]) box('dk', 0.26, 0.01, 0.01, X, H + 0.012, z); for (const t of [-0.125, 0, 0.125]) box('dk', 0.01, 0.01, d - 0.12, X + t, H + 0.012, d / 2); for (const z of [0.17, 0.42]) box('dk', 0.26, 0.01, 0.01, X, H + 0.012, z); } }
          else if (k === 'hood') { const w = q.w, d = q.d, H = q.h; box('ssb', w, H - 0.04, 0.33, 0, 0.04 + (H - 0.04) / 2, 0.165); box('ssb', w, 0.035, d - 0.01, 0, 0.0225, (d - 0.01) / 2); box('ch', w, 0.05, 0.016, 0, 0.026, d - 0.008); box('grid', w - 0.16, 0.004, 0.24, 0, 0.003, 0.17); for (const x of [-0.3, 0.3]) box('led', 0.05, 0.003, 0.02, x * w / 0.9, 0.002, 0.36); }
          else if (k === 'dish') { const w = q.w, d = q.d, H = q.h; box('ssb', w, H - 0.1, d - 0.02, 0, 0.1 + (H - 0.1) / 2, (d - 0.02) / 2); box('dk', w - 0.02, 0.1, d - 0.06, 0, 0.05, d / 2 - 0.03); box('ssb', w - 0.006, H - 0.225, 0.02, 0, 0.1 + (H - 0.225) / 2, d - 0.01); box('scr', w - 0.006, 0.11, 0.02, 0, H - 0.062, d - 0.01); cyl('ch', 0.01, 0.01, w - 0.14, 0, H - 0.17, d + 0.03, 'x'); for (const x of [-1, 1]) box('ch', 0.012, 0.012, 0.03, x * (w / 2 - 0.1), H - 0.17, d + 0.015); box('led', 0.05, 0.012, 0.002, 0.15, H - 0.06, d + 0.001); }
          else if (k === 'fri') { const w = q.w, d = q.d, H = q.h, c = -w * 0.06; box('cab', w, H - 0.03, d - 0.07, 0, 0.03 + (H - 0.03) / 2, (d - 0.07) / 2); for (const [a, b] of [[-w / 2, c - 0.003], [c + 0.003, w / 2]]) box('ssb', b - a, H - 0.07, 0.06, (a + b) / 2, 0.06 + (H - 0.07) / 2, d - 0.03); box('dk', w - 0.02, 0.05, d - 0.09, 0, 0.03, d / 2 - 0.03); for (const x of [-0.035, 0.035]) { cyl('ch', 0.011, 0.011, 0.9, c + x, 1.05, d + 0.04); for (const y of [0.63, 1.47]) box('ch', 0.014, 0.014, 0.04, c + x, y, d + 0.02); } const X = (-w / 2 + c) / 2; box('scr', 0.18, 0.34, 0.004, X, 1.15, d + 0.002); box('hole', 0.14, 0.18, 0.003, X, 1.09, d + 0.004); box('led', 0.05, 0.012, 0.002, X, 1.27, d + 0.005); }
          else if (k === 'wash') { const w = q.w, d = q.d, H = q.h; box('wh', w, H - 0.02, d - 0.01, 0, 0.02 + (H - 0.02) / 2, (d - 0.01) / 2); box('cab', w - 0.004, 0.115, 0.012, 0, H - 0.062, d - 0.006); tor('ch', 0.17, 0.022, Math.PI * 2, 0, 0.42, d); cyl('scr', 0.155, 0.155, 0.02, 0, 0.42, d, 'z', 30); cyl('gls', 0.12, 0.05, 0.03, 0, 0.42, d + 0.012, 'z', 26); box('ch', 0.02, 0.07, 0.02, 0.18, 0.42, d + 0.014); cyl('ch', 0.026, 0.028, 0.022, 0.05, H - 0.062, d + 0.008, 'z', 20); box('scr', 0.12, 0.045, 0.003, 0.18, H - 0.062, d + 0.001); box('wh', 0.17, 0.07, 0.006, -0.19, H - 0.062, d + 0.002); box('hole', 0.1, 0.06, 0.002, -0.22, 0.08, d - 0.004); }
          else if (k === 'shw') { cyl('ch', 0.011, 0.011, 1.15, 0, 1.55, 0.06); for (const y of [1.0, 2.1]) cyl('ch', 0.012, 0.012, 0.06, 0, y, 0.03, 'z'); cyl('ch', 0.011, 0.011, 0.34, 0, 2.12, 0.22, 'z'); cyl('ch', 0.02, 0.11, 0.03, 0, 2.09, 0.38, null, 24); cyl('hole', 0.1, 0.1, 0.004, 0, 2.073, 0.38, null, 24); box('ch', 0.27, 0.05, 0.05, 0, 1.0, 0.055); for (const x of [-0.15, 0.15]) cyl('ch', 0.028, 0.028, 0.045, x, 1.0, 0.055, 'x'); cyl('ch', 0.028, 0.02, 0.17, 0.05, 1.62, 0.09); tor('ch', 0.16, 0.007, Math.PI, 0.05, 1.16, 0.08, Math.PI / 2, Math.PI); }
          else if (k === 'sink') {      // undermount double bowl 0.76 x 0.46 (the worktop has the opening), tall swivel mixer behind it
            for (const x of [-0.19, 0.19]) { box('ssb', 0.36, 0.004, 0.44, x, -0.2, 0); for (const s of [-1, 1]) { box('ssb', 0.004, 0.2, 0.44, x + s * 0.178, -0.125, 0); box('ssb', 0.36, 0.2, 0.004, x, -0.125, s * 0.22); } cyl('ch', 0.045, 0.045, 0.004, x, -0.196, 0, null, 22); cyl('hole', 0.03, 0.03, 0.005, x, -0.195, 0, null, 18); } box('ssb', 0.024, 0.006, 0.44, 0, -0.03, 0);
            const z = -0.26; cyl('ch', 0.027, 0.03, 0.06, 0, 0.03, z, null, 20); cyl('ch', 0.012, 0.012, 0.25, 0, 0.18, z); { const g2 = new T.TorusGeometry(0.095, 0.012, 10, 24, Math.PI); g2.rotateY(-Math.PI / 2); put('ch', g2, at(0, 0.305, z + 0.095)); } cyl('ch', 0.012, 0.013, 0.07, 0, 0.27, z + 0.19); cyl('ch', 0.012, 0.012, 0.04, 0.035, 0.04, z, 'x'); box('ch', 0.01, 0.075, 0.01, 0.058, 0.07, z); }
          else if (k === 'tray') { M.push(slab(e.p, e.z[0], e.z[1])); const c = 0.045; cyl('ch', c, c, 0.006, 0, h + 0.003, 0); }
          else if (k === 'shoe' || k === 'seat') { const P = q.P, z0 = q.z, z1 = q.z + q.h, t0 = 0.03, m = q.ed.slice().sort((a, b) => Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) - Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]))[0];      // 30 mm boards, cells 0.25 m high and about 0.31 m wide on a 0.10 m base; seats 0.60 m high with a cushion
            if (!m) { M.push(slab(P, z0, z1)); continue; } const top = k === 'seat' ? z1 - 0.06 : z1; M.push(slab(P, z0, z0 + 0.1)); const n = Math.max(1, Math.round((top - z0 - 0.1) / 0.25)); for (let i = 1; i <= n; i++) { const z = z0 + 0.1 + (top - z0 - 0.1) * i / n; M.push(slab(P, z - t0, z)); }
            const L = Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]), ux = (m[1][0] - m[0][0]) / L, uy = (m[1][1] - m[0][1]) / L, dep = Math.max(...P.map(p => (m[0][0] - p[0]) * m[2][0] + (m[0][1] - p[1]) * m[2][1])), nd = Math.max(1, Math.round(L / 0.31)), F = frame([(m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2], m[2], z0), H2 = top - z0;
            for (let i = 0; i <= nd; i++) put(k === 'seat' ? 'wood' : 'wood', new T.BoxGeometry(t0, H2 - 0.1, dep - 0.004), F.clone().multiply(new T.Matrix4().makeTranslation((i / nd - 0.5) * (L - t0), 0.1 + (H2 - 0.1) / 2, -dep / 2))); put('wood', new T.BoxGeometry(L, H2 - 0.1, 0.012), F.clone().multiply(new T.Matrix4().makeTranslation(0, 0.1 + (H2 - 0.1) / 2, -dep + 0.01)));
            if (k === 'seat') { const g2 = slab(P, z1 - 0.058, z1); D.push([K.cush, g2]); } }
          else if (k === 'cab' || k === 'wcab') { const b0 = k === 'cab' ? 0.1 : 0; for (const p of q.P) M.push(k === 'cab' ? slabH(p.p, p.h, q.z, q.z + 0.68) : slabH(p.p, p.h, q.z, q.z + q.h)); (q.T || []).forEach(p => { D.push([K.gran, slabH(p.p, p.h, q.z + 0.87, q.z + 0.9)]); });      // carcase and doors; worktop with the opening of the sink
            for (const r of q.ed) { const L = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), F = frame([(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2], r[2], q.z), nd = Math.max(1, Math.round(L / 0.55)), w = L / nd, m = k === 'cab' ? 'wood' : 'matw', b2 = (mm, a, b, c, x, y, z) => put(mm, new T.BoxGeometry(a, b, c), F.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)));
              if (k === 'cab') { b2('tile', L, b0, 0.012, 0, b0 / 2, -0.028); b2(m, L, 0.2, 0.012, 0, 0.77, -0.006); } for (let i = 0; i < nd; i++) { const x = -L / 2 + w * (i + 0.5), y0 = b0 + 0.003, y1 = q.h - 0.004; b2('hole', w, y1 - y0, 0.002, x, (y0 + y1) / 2, 0.0012); b2(m, w - 0.005, y1 - y0, 0.018, x, (y0 + y1) / 2, 0.011); if (w > 0.2) b2('ch', 0.13, 0.01, 0.022, x, k === 'cab' ? y1 - 0.06 : y0 + 0.05, 0.03); } } }
          else if (k === 'ward') { M.push(slab(e.p, e.z[0], e.z[1])); for (const r of q.ed) { const L = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), F = frame([(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2], r[2], e.z[0]), nd = Math.max(1, Math.round(L / 0.58)), w = L / nd, sp = 2.625, b2 = (m, a, b, c, x, y, z) => put(m, new T.BoxGeometry(a, b, c), F.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)));      // doors 0.60 x 2.70 m with a row of 0.80 m doors above (A1200)
              for (let i = 0; i < nd; i++) { const x = -L / 2 + w * (i + 0.5), side = i % 2 ? -1 : 1; for (const [y0, y1, hy, hl] of [[0.004, sp - 0.015, 0.95, 0.24], [sp + 0.015, h - 0.004, sp + 0.17, 0.2]]) { b2('hole', w, y1 - y0, 0.002, x, (y0 + y1) / 2, 0.0012); b2('wood', w - 0.006, y1 - y0, 0.018, x, (y0 + y1) / 2, 0.011); b2('ch', 0.012, hl, 0.012, x + side * (w / 2 - 0.045), hy, 0.045); for (const t of [-1, 1]) b2('ch', 0.01, 0.01, 0.03, x + side * (w / 2 - 0.045), hy + t * (hl / 2 - 0.02), 0.03); } } b2('wood', L, 0.03, 0.022, 0, sp, 0.011); } }
          else if (k === 'stair') {      // 2.37.0: spiral stair to the stamped sheet A400: centre pole, checker plate treads, balusters, two rails, landings at the roof doors, platform at the top
            const cx = q.o[0], cy = q.o[1], R0 = q.r, V = (r, a, z) => new V3(cx + r * Math.cos(a), z, -(cy + r * Math.sin(a))), cylAt = (m, r, a, b) => { const L = a.distanceTo(b), g = new T.CylinderGeometry(r, r, L, 7, 1), qn = new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize()); g.applyQuaternion(qn); const c = a.clone().add(b).multiplyScalar(0.5); g.translate(c.x, c.y, c.z); put(m, g, new T.Matrix4()); };
            const zt = q.lv[q.lv.length - 1][1]; { const g = new T.CylinderGeometry(0.075, 0.075, zt + 1 - q.z, 18); g.translate(cx, (zt + 1 + q.z) / 2, -cy); put('galv', g, new T.Matrix4()); }
            const tot = q.lv[0], rad = Math.PI / 180; let a = q.a1 * rad - tot[2] * tot[3] * rad, pv = null;
            for (const [za, zb, n, st] of q.lv) { const dz = (zb - za) / n, da = st * rad; for (let i = 1; i <= n; i++) { const a0 = a, a1 = a + da * 1.12, z = za + i * dz, sh = new T.Shape(), s = 4; for (let j = 0; j <= s; j++) { const t = a0 + (a1 - a0) * j / s; j ? sh.lineTo(cx + R0 * Math.cos(t), cy + R0 * Math.sin(t)) : sh.moveTo(cx + R0 * Math.cos(t), cy + R0 * Math.sin(t)); } for (let j = s; j >= 0; j--) { const t = a0 + (a1 - a0) * j / s; sh.lineTo(cx + 0.07 * Math.cos(t), cy + 0.07 * Math.sin(t)); } sh.closePath();
                const g = new T.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, z - 0.035, 0); put('galv', g, new T.Matrix4()); const am = a + da / 2, r = R0 - 0.02; cylAt('dk', 0.009, V(r, am, z), V(r, am, z + 0.98)); const now = [V(r, am, z + 0.98), V(r, am, z + 0.52), V(R0, am, z - 0.08)]; if (pv) { cylAt('dk', 0.021, pv[0], now[0]); cylAt('dk', 0.009, pv[1], now[1]); cylAt('dk', 0.018, pv[2], now[2]); } pv = now; a += da; } }
            const [bx0, by0, bx1, by1] = q.box, pl = (z, cut) => { const sh = new T.Shape([[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]].map(p => new T.Vector2(p[0], p[1]))), h = new T.Path(); if (cut) { h.absarc(cx, cy, R0 + 0.03, 0, Math.PI * 2, true); sh.holes.push(h); } const g = new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false, curveSegments: 28 }); g.rotateX(-Math.PI / 2); g.translate(0, z - 0.04, 0); put('grid', g, new T.Matrix4()); };
            pl(q.lv[1][1], true); pl(zt, true); { const aE = a, L = [], z = zt; for (let i = 0; i <= 22; i++) L.push(aE - 0.12 - i * (Math.PI * 2 - 0.85) / 22); for (const [h, r2] of [[1.05, 0.021], [0.55, 0.009]]) for (let i = 0; i < 22; i++) cylAt('dk', r2, V(R0 + 0.06, L[i], z + h), V(R0 + 0.06, L[i + 1], z + h)); for (let i = 0; i <= 22; i += 2) cylAt('dk', 0.014, V(R0 + 0.06, L[i], z), V(R0 + 0.06, L[i], z + 1.05)); }
            { const sh = new T.Shape([[cx + R0 * 0.96, cy - 0.52], [bx1, cy - 0.52], [bx1, cy + 0.52], [cx + R0 * 0.96, cy + 0.52]].map(p => new T.Vector2(p[0], p[1]))), z = q.lv[0][1], g = new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, z - 0.04, 0); put('grid', g, new T.Matrix4()); for (const s of [-0.5, 0.5]) for (const h of [0.52, 0.98]) cylAt('dk', h > 0.6 ? 0.021 : 0.009, new V3(cx + R0, z + h, -(cy + s)), new V3(bx1, z + h, -(cy + s))); } }
          else if (k === 'shwg') { const w = q.w, H = q.h, g = (x0, x1, y0, y1, z) => put('gcl', new T.BoxGeometry(x1 - x0, y1 - y0, 0.01), at((x0 + x1) / 2 - w / 2, (y0 + y1) / 2, z || 0));      // shower glass of sheet A902: fixed panes, head pane, sliding door 0.70 x 2.00 on a rail
            box('ch', w, 0.018, 0.022, 0, 0.009, 0); box('ch', w, 0.02, 0.022, 0, H - 0.01, 0); for (const x of [-1, 1]) box('ch', 0.018, H, 0.022, x * (w / 2 - 0.009), H / 2, 0);
            if (q.op) { const [a, b] = q.op, D2 = 2.0; if (a > 0.02) g(0, a, 0.018, H - 0.02); if (w - b > 0.02) g(b, w, 0.018, H - 0.02); g(a, b, D2, H - 0.02); g(Math.max(0.02, a - 0.45), a + 0.27, 0.022, D2 + 0.03, 0.035); cyl('ch', 0.011, 0.011, Math.min(w, b + 0.05) - Math.max(0, a - 0.55), (Math.min(w, b + 0.05) + Math.max(0, a - 0.55)) / 2 - w / 2, D2 + 0.045, 0.035, 'x'); for (const x of [a - 0.35, a + 0.17]) cyl('ch', 0.024, 0.024, 0.02, x - w / 2, D2 + 0.045, 0.045, 'z', 18); for (const x of [a, b]) box('ch', 0.012, D2, 0.014, x - w / 2, D2 / 2, 0); cyl('ch', 0.009, 0.009, 0.3, a + 0.21 - w / 2, 1.05, 0.065); }
            else g(0, w, 0.018, H - 0.02); }
          else if (k === 'plate') { box('plq', q.w, q.h, 0.006, 0, q.h / 2, 0.004); for (const x of [-1, 1]) cyl('ch', 0.006, 0.006, 0.004, x * (q.w / 2 - 0.014), q.h / 2, 0.008, 'z', 10); }
          else if (k === 'nosmk') { const r = q.w / 2, y = q.h / 2; cyl('sign', r, r, 0.004, 0, y, 0.004, 'z', 36); K.sr = K.sr || MAT.signR; { const g = new T.RingGeometry(r * 0.78, r * 0.97, 40); put('sr', g, at(0, y, 0.0066)); } box('hole', r * 0.95, r * 0.15, 0.0012, -r * 0.05, y, 0.0066); for (const x of [0.5, 0.6]) box('hole', r * 0.05, r * 0.15, 0.0012, r * x, y, 0.0066); for (const t of [0, 1]) { const g = new T.TorusGeometry(r * 0.1, r * 0.022, 5, 12, Math.PI); g.rotateZ(t ? Math.PI / 2 : -Math.PI / 2); put('hole', g, at(r * 0.52, y + r * (0.18 + t * 0.14), 0.0066)); } { const g = new T.BoxGeometry(r * 1.62, r * 0.17, 0.0016); g.rotateZ(-Math.PI / 4); put('sr', g, at(0, y, 0.0074)); } }
          else if (k === 'top') M.push(slab(e.p, e.z[0], e.z[1]));
          else if (k === 'rack') { const H = h; box('rack', 0.6, H - 0.06, 0.6, 0, H / 2 + 0.03, 0.34); for (const x of [-0.25, 0.25]) for (const z of [0.1, 0.58]) cyl('dk', 0.025, 0.025, 0.06, x, 0.03, z); box('gls', 0.5, H - 0.24, 0.008, 0, H / 2 + 0.03, 0.645); for (let i = 0; i < 9; i++) { const y = 0.3 + i * (H - 0.6) / 8; box('cab', 0.44, 0.05, 0.004, 0, y, 0.651); box('led', 0.012, 0.008, 0.003, -0.18, y, 0.6545); box('led', 0.012, 0.008, 0.003, -0.15, y, 0.6545); } box('ch', 0.014, 0.16, 0.025, 0.27, H / 2, 0.655); }
          else if (k === 'db' || k === 'onu') { const w = k === 'db' ? 0.6 : 0.54, H = h, d = k === 'db' ? 0.2 : 0.4; box('cab', w, H, d, 0, H / 2, d / 2); box('hole', w - 0.05, H - 0.05, 0.003, 0, H / 2, d + 0.001); box(k === 'db' ? 'cab' : 'gls', w - 0.062, H - 0.062, 0.008, 0, H / 2, d + 0.003); box('ch', 0.018, 0.09, 0.02, w / 2 - 0.07, H / 2, d + 0.014); if (k === 'db') { box('yel', 0.09, 0.09, 0.003, 0, H * 0.72, d + 0.009); box('dk', 0.014, 0.05, 0.003, 0, H * 0.725, d + 0.011); box('sign', 0.2, 0.05, 0.003, 0, H * 0.88, d + 0.009); } else for (let i = 0; i < 3; i++) box('hole', w * 0.6, 0.008, 0.003, 0, 0.06 + i * 0.022, d + 0.008); }
          else if (k === 'tv') { const H = h || 0.62; box('dk', 1.14, H + 0.02, 0.045, 0, H / 2, 0.04); box('scr', 1.11, H - 0.02, 0.006, 0, H / 2 + 0.004, 0.064); box('dk', 0.3, 0.3, 0.03, 0, H / 2, 0.012); }
          else if (k === 'sock') { box('wh', 0.146, 0.086, 0.01, 0, 0.05, 0.005); for (const x of [-0.036, 0.036]) { box('hole', 0.007, 0.018, 0.003, x, 0.063, 0.0105); for (const s of [-0.011, 0.011]) box('hole', 0.014, 0.006, 0.003, x + s, 0.04, 0.0105); box('cab', 0.012, 0.016, 0.006, x * 0.28, 0.076, 0.011); } }
          else if (k === 'sw') { box('wh', 0.086, 0.086, 0.01, 0, 0.05, 0.005); for (const x of [-0.017, 0.017]) box('cab', 0.03, 0.058, 0.008, x, 0.05, 0.011); }
          else if (k === 'data') { box('wh', 0.086, 0.086, 0.01, 0, 0.05, 0.005); for (const x of [-0.017, 0.017]) box('hole', 0.018, 0.015, 0.003, x, 0.045, 0.0105); }
          else if (k === 'vol') { box('wh', 0.086, 0.086, 0.01, 0, 0.05, 0.005); cyl('cab', 0.02, 0.022, 0.018, 0, 0.05, 0.018, 'z'); }
          else if (k === 'heat') { const r = 0.215; cyl('wh', r, r, 0.78, 0, 0.25, r + 0.03, 'x', 28); for (const s of [-1, 1]) { cyl('cab', s > 0 ? r : r * 0.8, s > 0 ? r * 0.8 : r, 0.05, s * 0.415, 0.25, r + 0.03, 'x', 28); box('st', 0.04, 0.3, 0.04, s * 0.25, 0.25, 0.02); } for (const x of [-0.08, 0.08]) cyl('ch', 0.011, 0.011, 0.16, x, -0.02, r + 0.03); cyl('dk', 0.03, 0.03, 0.012, 0.18, 0.3, 2 * r + 0.028, 'z'); }
          else if (k === 'ext') { const y = 0.05; cyl('red', 0.075, 0.075, 0.42, 0, y + 0.23, 0.1, null, 20); lat('red', [[0.075, 0], [0.065, 0.04], [0.03, 0.065], [0.025, 0.08]], 1, 1, 0, y + 0.44, 0.1); cyl('dk', 0.076, 0.07, 0.03, 0, y + 0.01, 0.1, null, 20); cyl('ch', 0.024, 0.024, 0.04, 0, y + 0.54, 0.1); box('dk', 0.022, 0.012, 0.13, 0, y + 0.585, 0.13); box('dk', 0.022, 0.01, 0.11, 0, y + 0.56, 0.14); tor('dk', 0.1, 0.009, Math.PI, 0.085, y + 0.46, 0.1, 0, -Math.PI / 2); cyl('dk', 0.012, 0.018, 0.12, 0.085, y + 0.3, 0.1); box('sign', 0.09, 0.13, 0.003, 0, y + 0.25, 0.175); box('dk', 0.05, 0.2, 0.03, 0, y + 0.3, 0.015); box('red', 0.2, 0.2, 0.004, 0, y + 1.05, 0.004); box('sign', 0.045, 0.1, 0.003, -0.01, y + 1.03, 0.007); box('sign', 0.06, 0.016, 0.003, 0.01, y + 1.095, 0.007); }
          else if (k === 'exit') { const H = h || 0.19; box('exit', 0.35, H, 0.03, 0, H / 2, 0); for (const s of [1, -1]) { const z = s * 0.0165, b = (w, ht, x, y, r) => { const g = new T.BoxGeometry(w, ht, 0.003); if (r) g.rotateZ(r); put('sign', g, at(x * s, H / 2 + y, z)); }; b(0.05, 0.13, 0.1, 0); b(0.022, 0.055, -0.015, 0.008, -0.35 * s); { const g = new T.CylinderGeometry(0.012, 0.012, 0.003, 14); g.rotateX(Math.PI / 2); put('sign', g, at(0, H / 2 + 0.052, z)); } b(0.055, 0.011, 0.005, 0.02, 0.5 * s); b(0.011, 0.05, 0.012, -0.034, 0.6 * s); b(0.011, 0.05, -0.04, -0.034, -0.75 * s); b(0.075, 0.013, -0.105, 0); b(0.034, 0.012, -0.132, 0.011, 0.8 * s); b(0.034, 0.012, -0.132, -0.011, -0.8 * s); } }
          else if (k === 'det') { cyl('wh', 0.055, 0.055, 0.014, 0, -0.007, 0, null, 22); cyl('wh', 0.048, 0.03, 0.03, 0, -0.029, 0, null, 22); cyl('hole', 0.046, 0.046, 0.004, 0, -0.017, 0, null, 22); }
          else if (k === 'split') { const w = q.w, h1 = q.h, d = q.d;      // wall split: body with a curved lower front, air outlet with louvre, display
            { const S2 = new T.Shape(); S2.moveTo(0, 0.03); S2.lineTo(0, h1); S2.lineTo(d * 0.72, h1); S2.quadraticCurveTo(d, h1, d, h1 * 0.86); S2.lineTo(d, h1 * 0.42); S2.quadraticCurveTo(d * 0.98, h1 * 0.12, d * 0.55, 0); S2.lineTo(0, 0); const g2 = new T.ExtrudeGeometry(S2, { depth: w, bevelEnabled: false, curveSegments: 10 }); g2.translate(0, 0, -w / 2); g2.rotateY(-Math.PI / 2); put('wh', g2, at(0, 0, 0)); }
            { const g2 = new T.BoxGeometry(w * 0.86, 0.006, 0.075); g2.rotateX(0.85); put('hole', g2, at(0, h1 * 0.115, d * 0.79)); } { const g2 = new T.BoxGeometry(w * 0.84, 0.006, 0.05); g2.rotateX(0.5); put('wh', g2, at(0, h1 * 0.105, d * 0.85)); } box('hole', w - 0.03, 0.003, 0.003, 0, h1 * 0.42, d + 0.0005); box('led', 0.03, 0.01, 0.002, w * 0.36, h1 * 0.5, d + 0.001); for (let i = 0; i < 14; i++) box('hole', w * 0.92, 0.002, 0.006, 0, h1 + 0.0005, d * 0.08 + i * d * 0.045); }
          else if (k === 'lt') { K.lens = K.lens || MAT.lens; K.gold = K.gold || MAT.gold; K.am = K.am || S({ color: 0xF3D9A0, emissive: 0xF0C678, emissiveIntensity: 0.55, roughness: 0.15 });      // light fittings to the pictures of the light legend E600; y = 0 at the ceiling, or at the bottom of a wall fitting
            const n = q.n, R = q.r || 0.1, H = q.h || 0.2, ring = (m, r, w, y) => { const g2 = new T.TorusGeometry(r - w / 2, w / 2, 6, 28); g2.rotateX(Math.PI / 2); put(m, g2, at(0, y, 0)); }, wr = (m, r, w, y, z) => put(m, new T.TorusGeometry(r - w / 2, w / 2, 7, 30), at(0, y, z));
            if (n === 3) { cyl('wh', R * 0.9, R * 0.9, 0.01, 0, -0.005, 0, null, 24); cyl('dk', R, R, 0.062, 0, -0.035, 0, null, 32); cyl('lens', R * 0.95, R * 0.95, 0.004, 0, -0.067, 0, null, 32); }
            else if (n === 8) { cyl('wh', R, R, 0.022, 0, -0.011, 0, null, 32); lat('lens', [[0.004, -0.075], [R * 0.45, -0.072], [R * 0.78, -0.058], [R * 0.94, -0.036], [R * 0.95, -0.02]], 1, 1, 0, 0, 0); }
            else if (n === 15) { cyl('wh', R, R, 0.04, 0, -0.02, 0, null, 32); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; box('cab', 0.012, 0.03, 0.012, Math.cos(a) * R, -0.028, Math.sin(a) * R); } cyl('lens', R * 0.82, R * 0.84, 0.014, 0, -0.045, 0, null, 32); }
            else if (n === 5 || n === 6 || n === 7 || n === 9 || n === 12) { const m = n === 7 || n === 12 ? 'ch' : 'wh', r2 = n === 5 ? 0.62 : 0.72; if (m !== 'wh') cyl('wh', R * 0.5, R * 0.5, 0.002, 0, 0.004, 0); { const g2 = new T.RingGeometry(R * r2, R, 32); g2.rotateX(Math.PI / 2); put(m, g2, at(0, -0.009, 0)); } cyl(m, R, R, 0.009, 0, -0.0045, 0, null, 32); { const g2 = new T.CylinderGeometry(R * r2, R * r2, 0.002, 28); put(n === 5 ? 'wh' : 'ch', g2, at(0, -0.0092, 0)); } cyl('lens', R * r2 * 0.74, R * r2 * 0.74, 0.003, 0, -0.0105, 0, null, 26); ring(n === 5 ? 'wh' : 'ch', R * r2, 0.006, -0.0105); }
            else if (n === 4) { box('wh', 0.297, 0.012, 0.105, 0, -0.006, 0); for (const x of [-0.094, 0, 0.094]) { cyl('hole', 0.044, 0.044, 0.003, x, -0.0135, 0, null, 24); { const g2 = new T.TorusGeometry(0.041, 0.005, 6, 24); g2.rotateX(Math.PI / 2); put('dk', g2, at(x, -0.014, 0)); } cyl('ch', 0.031, 0.031, 0.004, x, -0.0145, 0, null, 22); cyl('lens', 0.024, 0.024, 0.004, x, -0.0165, 0, null, 20); } }
            else if (n === 10) { box('wh', 0.06, H * 0.5, 0.006, 0, H / 2, 0.003); box('dk', 0.07, H * 0.55, 0.03, 0, H / 2, 0.02); cyl('dk', 0.05, 0.05, H, 0, H / 2, 0.075, null, 26); for (const y of [0.0005, H - 0.0005]) { cyl('hole', 0.046, 0.046, 0.003, 0, y, 0.075, null, 24); cyl('lens', 0.037, 0.037, 0.004, 0, y, 0.075, null, 22); } }
            else if (n === 13) { box('wh', 0.05, 0.05, 0.006, 0, H / 2, 0.003); box('gold', 0.17, H, 0.014, 0, H / 2, 0.011); for (const y of [0.012, H - 0.012]) box('gold', 0.17, 0.024, 0.085, 0, y, 0.055); for (let i = 0; i < 6; i++) { const x = -0.062 + i * 0.0248; cyl('am', 0.0105, 0.0105, H - 0.06, x, H / 2, 0.075, null, 8); if (i < 5) cyl('am', 0.0105, 0.0105, H - 0.06, x + 0.0124, H / 2, 0.052, null, 8); } box('gold', 0.172, 0.012, 0.088, 0, H / 2, 0.055); }
            else if (n === 14) { cyl('wh', 0.075, 0.075, 0.012, 0, 0.006, 0, null, 24); cyl('dk', 0.055, 0.055, H - 0.19, 0, (H - 0.19) / 2, 0, null, 26); cyl('lens', 0.043, 0.043, 0.13, 0, H - 0.125, 0, null, 24); for (let i = 0; i < 4; i++) cyl('dk', 0.055, 0.047, 0.008, 0, H - 0.17 + i * 0.03, 0, null, 26); cyl('dk', 0.055, 0.055, 0.06, 0, H - 0.03, 0, null, 26); }
            else if (n === 16) { const t2 = 0.62, B = (m, w2, h2, d2, y, z) => { const g2 = new T.BoxGeometry(w2, h2, d2); g2.translate(0, y, z); g2.rotateX(-t2); put(m, g2, at(0, 0.19, 0)); }; box('wh', 0.05, 0.004, 0.05, 0, 0.002, 0); box('cab', 0.2, 0.012, 0.08, 0, 0.006, 0); for (const x of [-1, 1]) box('cab', 0.008, 0.2, 0.035, x * 0.15, 0.105, 0); box('cab', 0.3, 0.01, 0.035, 0, 0.012, 0); B('cab', 0.28, 0.3, 0.05, 0, 0); B('dk', 0.25, 0.27, 0.004, 0, 0.026); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const g2 = new T.CylinderGeometry(0.023, 0.023, 0.004, 12); g2.rotateX(Math.PI / 2); g2.translate(-0.084 + i * 0.056, -0.09 + j * 0.06, 0.03); g2.rotateX(-t2); put('lens', g2, at(0, 0.19, 0)); } for (let i = -4; i < 5; i++) { const g2 = new T.BoxGeometry(0.006, 0.26, 0.03); g2.translate(i * 0.028, 0, -0.04); g2.rotateX(-t2); put('cab', g2, at(0, 0.19, 0)); } }
            else if (n === 17 || n === 18) { const y = H / 2, r = n === 17 ? 0.15 : 0.11; cyl('wh', r * 0.8, r * 0.8, 0.01, 0, y, 0.005, 'z', 26); cyl('dk', r, r, 0.05, 0, y, 0.035, 'z', 34); wr('dk', r, 0.022, y, 0.06); { const g2 = new T.SphereGeometry(r * 0.86, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2); g2.scale(1, 0.32, 1); g2.rotateX(Math.PI / 2); put('lens', g2, at(0, y, 0.058)); } if (n === 18) { const g2 = new T.SphereGeometry(r * 0.99, 24, 10, 0, Math.PI, 0, Math.PI / 2); g2.scale(1, 1, 0.55); put('dk', g2, at(0, y, 0.06)); } }
            else if (n === 19) { box('wh', 1.199, 0.035, 0.077, 0, -0.0175, 0); box('lens', 1.13, 0.03, 0.06, 0, -0.05, 0); for (const x of [-1, 1]) { box('wh', 0.035, 0.034, 0.066, x * 0.583, -0.05, 0); box('ch', 0.02, 0.02, 0.08, x * 0.38, -0.03, 0); } }
            else { box('wh', 0.32, 0.03, 0.11, 0, -0.015, 0); box('lens', 0.28, 0.03, 0.08, 0, -0.04, 0); cyl('led', 0.004, 0.004, 0.004, 0.14, -0.031, 0.045); } }
          else if (k === 'cdu' || k === 'vrf') { const w = q.w, h1 = q.h, d = q.d, fan = (x, y, r) => { cyl('hole', r, r, 0.01, x, y, d + 0.001, 'z', 28); for (let i = 1; i <= 5; i++) tor('cab', r * i / 5, 0.004, Math.PI * 2, x, y, d + 0.01); for (let i = 0; i < 6; i++) { const g2 = new T.BoxGeometry(r * 2, 0.005, 0.005); g2.rotateZ(i * Math.PI / 6); put('cab', g2, at(x, y, d + 0.011)); } cyl('cab', r * 0.16, r * 0.16, 0.012, x, y, d + 0.012, 'z'); };
            box('cab', w, h1 - 0.03, d, 0, 0.03 + (h1 - 0.03) / 2, d / 2); for (const x of [-1, 1]) box('dk', 0.06, 0.03, d + 0.04, x * w * 0.33, 0.015, d / 2); box('wh', w + 0.006, 0.02, d + 0.006, 0, h1 - 0.01, d / 2);
            if (k === 'cdu') { fan(-w * 0.12, h1 * 0.5, Math.min(h1, w) * 0.38); box('hole', 0.003, h1 * 0.8, 0.003, w * 0.31, h1 * 0.5, d + 0.001); box('ch', 0.05, 0.1, 0.03, w / 2 + 0.01, h1 * 0.25, d * 0.5); } else { for (const x of [-0.25, 0.25]) { cyl('dk', w * 0.21, w * 0.23, 0.12, x * w, h1 + 0.05, d / 2, null, 26); cyl('hole', w * 0.2, w * 0.2, 0.004, x * w, h1 + 0.112, d / 2, null, 26); for (let i = 0; i < 5; i++) { const g2 = new T.BoxGeometry(w * 0.4, 0.006, 0.006); g2.rotateY(i * Math.PI / 5); put('cab', g2, at(x * w, h1 + 0.116, d / 2)); } } for (let i = 0; i < 26; i++) box('hole', w * 0.92, 0.006, 0.003, 0, h1 * 0.42 + i * h1 * 0.021, d + 0.001); box('hole', 0.003, h1 * 0.36, 0.003, 0, h1 * 0.2, d + 0.001); } }
          else if (k === 'pkg') { const w = q.w, h1 = q.h, d = q.d; box('cab', w, h1 - 0.14, d, 0, 0.14 + (h1 - 0.14) / 2, d / 2); box('dk', w - 0.06, 0.14, 0.1, 0, 0.07, 0.1); box('dk', w - 0.06, 0.14, 0.1, 0, 0.07, d - 0.1); for (const x of [-1, 1]) box('dk', 0.1, 0.14, d - 0.1, x * (w / 2 - 0.08), 0.07, d / 2); box('wh', w + 0.02, 0.03, d + 0.02, 0, h1 - 0.015, d / 2);      // roof package unit: coil at the back, two fans on top, access panels
            for (const x of [-0.24, 0.24]) { const X = x * w, zc = d * 0.27; cyl('dk', 0.44, 0.47, 0.16, X, h1 + 0.07, zc, null, 30); cyl('hole', 0.42, 0.42, 0.004, X, h1 + 0.152, zc, null, 30); for (let i = 1; i < 5; i++) { const g2 = new T.TorusGeometry(0.42 * i / 4.4, 0.006, 5, 26); g2.rotateX(Math.PI / 2); put('cab', g2, at(X, h1 + 0.158, zc)); } for (let i = 0; i < 6; i++) { const g2 = new T.BoxGeometry(0.84, 0.008, 0.008); g2.rotateY(i * Math.PI / 6); put('cab', g2, at(X, h1 + 0.158, zc)); } }
            for (let i = 0; i < 30; i++) { const y = 0.24 + i * (h1 - 0.4) / 29; box('hole', w * 0.94, 0.012, 0.004, 0, y, -0.001); for (const x of [-1, 1]) box('hole', 0.004, 0.012, d * 0.42, x * (w / 2 + 0.001), y, d * 0.25); } for (const x of [-0.33, 0, 0.33]) { box('hole', 0.004, h1 - 0.24, 0.003, x * w, h1 * 0.55, d + 0.001); box('dk', 0.03, 0.09, 0.02, x * w + 0.12, h1 * 0.55, d + 0.008); } box('blue', 0.3, 0.12, 0.003, -w * 0.38, h1 * 0.86, d + 0.002); }
          else if (k === 'fcu') { const w = q.w, h1 = q.h, d = q.d; box('st', w, h1, d, 0, h1 / 2, d / 2); box('hole', w * 0.86, h1 * 0.72, 0.006, 0, h1 / 2, d + 0.002); box('ch', w * 0.9, 0.02, 0.05, 0, h1 * 0.9, d + 0.024); box('ch', w * 0.9, 0.02, 0.05, 0, h1 * 0.1, d + 0.024); box('cab', 0.03, h1 * 0.6, d * 0.4, w / 2 + 0.015, h1 / 2, d * 0.4); for (const x of [-1, 1]) for (const z of [0.12, d - 0.12]) cyl('ch', 0.006, 0.006, 0.35, x * (w / 2 + 0.02), h1 + 0.1, z); }
          else if (k === 'louv') { const w = q.w, h1 = q.h, d = q.d; box('cab', w, h1, d, 0, h1 / 2, d / 2); box('hole', w - 0.06, h1 - 0.06, 0.004, 0, h1 / 2, d + 0.001); for (let i = 0; i < 9; i++) { const g2 = new T.BoxGeometry(w - 0.06, 0.004, 0.07); g2.rotateX(0.6); put('cab', g2, at(0, 0.06 + i * (h1 - 0.12) / 8, d + 0.02)); } }
          else if (k === 'door') {      // door set of the schedule A1100: frame, architraves, leaf or leaves, four hinges, lever handles on back plates, closer on the fire rated doors. Hinge side and swing from the plan
            const T0 = q.t, H = q.h, W0 = q.w, th = Math.max(0.12, q.th), wd = /^D0[1-6]$/.test(T0), hp = /^D(9H|10)$/.test(T0), lo = /^D1[12]$/.test(T0), m = wd ? 'wenge' : hp ? 'hpl' : 'alu', top = hp ? 2.2 : H - (q.tr || 0), carved = /^D0[12]$/.test(T0), jw = hp ? 0.02 : 0.055, put2 = (mm, w, ht, d, x, y, z) => { if (mm === m) { const g2 = new T.BoxGeometry(w, ht, d).toNonIndexed(); g2.applyMatrix4(at(x, y, z)); (m === 'wenge' ? M : D).push(m === 'wenge' ? g2 : [K[mm], g2]); } else box(mm, w, ht, d, x, y, z); };
            const zL = th / 2 - 0.03; if (!carved) { for (const s of [-1, 1]) put2(m, jw, H, th, s * (W0 / 2 - jw / 2), H / 2, 0); put2(m, W0, jw, th, 0, H - jw / 2, 0); if (wd) for (const z of [-1, 1]) { for (const s of [-1, 1]) put2('teakc', 0.09, H + 0.06, 0.035, s * (W0 / 2 + 0.01), (H + 0.06) / 2, z * (th / 2 + 0.0125)); put2('teakc', W0 + 0.11, 0.09, 0.035, 0, H + 0.02, z * (th / 2 + 0.0125)); } if (hp) put2(m, W0 - 0.04, H - top - 0.02, 0.018, 0, (H + top) / 2, zL); if (q.tr) { put2(m, W0, jw, th, 0, top - jw / 2, 0); const n = Math.round((q.tr - jw) / 0.06); for (let i = 0; i < n; i++) { const g2 = new T.BoxGeometry(W0 - 2 * jw, 0.006, 0.055); g2.rotateX(0.75); put(m, g2, at(0, top + 0.03 + i * (q.tr - jw - 0.05) / (n - 1), zL)); } } }
            for (const [xh, xk] of q.lv) { const s = Math.sign(xk - xh), a = xh, b = xk, w = Math.abs(b - a) - 0.006, xc = (a + b) / 2, hl = top - (hp ? 0.01 : jw) - 0.012, zc = carved ? 0 : zL, lt = carved ? q.th / 2 : 0.025;
              if (!carved) { if (lo) { for (const e2 of [a + s * 0.05, b - s * 0.05]) put2(m, 0.1, hl, 0.045, e2, 0.008 + hl / 2, zc); for (const y of [0.06, hl - 0.05]) put2(m, w, 0.12, 0.045, xc, y, zc); const n = Math.round((hl - 0.24) / 0.06); for (let i = 0; i < n; i++) { const g2 = new T.BoxGeometry(w - 0.18, 0.006, 0.055); g2.rotateX(0.75); put(m, g2, at(xc, 0.15 + i * (hl - 0.26) / (n - 1), zc)); } }
                else { put2(m, w, hl, 0.05, xc, 0.008 + hl / 2, zc); if (!hp) for (const z of [-1, 1]) { const zz = zc + z * 0.0252; for (const x of [a + s * 0.002, b - s * 0.002]) box('hole', 0.006, hl, 0.002, x, hl / 2 + 0.008, zz); box('hole', w, 0.006, 0.002, xc, hl + 0.006, zz); } if (wd) for (const z of [-1, 1]) { const zz = zc + z * 0.0255; for (const [y0, y1] of [[0.14, 0.86], [1.16, hl - 0.13]]) { for (const x of [a + s * 0.13, b - s * 0.13]) box('hole', 0.006, y1 - y0, 0.002, x, (y0 + y1) / 2, zz); for (const y of [y0, y1]) box('hole', w - 0.26, 0.006, 0.002, xc, y, zz); } } else if (!hp) for (const z of [-1, 1]) { const zz = zc + z * 0.0255; for (const x of [a + s * 0.07, b - s * 0.07]) box('hole', 0.004, hl - 0.14, 0.002, x, hl / 2, zz); for (const y of [0.07, 1.0, hl - 0.07]) box('hole', w - 0.14, 0.004, 0.002, xc, y, zz); } } }
              for (const y of [top - jw - 0.1, top - jw - 0.27, top / 2, 0.13]) { cyl('ch', 0.008, 0.008, 0.1, a, y, (carved ? th / 2 : zc + 0.025) + 0.008); }
              if (Math.abs(b - a) > 0.45 || q.lv.length === 1) for (const z of [-1, 1]) { const x = b - s * 0.06, zz = zc + z * (lt + 0.004), y = 1.0; if (!carved) { box('ch', 0.045, 0.23, 0.008, x, y, zz); cyl('ch', 0.011, 0.011, 0.045, x, y + 0.05, zz + z * 0.024, 'z'); const g2 = new T.BoxGeometry(0.13, 0.02, 0.012); put('ch', g2, at(x - s * 0.055, y + 0.05, zz + z * 0.045)); cyl('hole', 0.0085, 0.0085, 0.003, x, y - 0.055, zz + z * 0.005, 'z'); box('hole', 0.006, 0.018, 0.003, x, y - 0.068, zz + z * 0.005); if (hp) cyl('red', 0.007, 0.007, 0.003, x, y - 0.02, zz + z * 0.005, 'z'); } }
              if (q.fr) { const zz = zc + (carved ? th / 2 : 0.025); box('ssb', 0.24, 0.06, 0.045, a + s * 0.2, top - jw - 0.07, zz + 0.024); const g2 = new T.BoxGeometry(0.2, 0.012, 0.02); g2.rotateY(-s * 0.35); put('ssb', g2, at(a + s * 0.27, top - jw - 0.03, zz + 0.075)); } } }
          else if (k === 'cass') { if (q.s) { const s = q.s * 0.62; box('wh', s, 0.012, s, 0, -0.006, 0); box('hole', s * 0.72, 0.003, s * 0.72, 0, -0.0135, 0); for (let i = -3; i < 4; i++) box('wh', s * 0.72, 0.004, 0.008, 0, -0.0145, i * s * 0.1); continue; } box('wh', 0.62, 0.025, 0.62, 0, -0.0125, 0); box('hole', 0.34, 0.004, 0.34, 0, -0.026, 0); for (let i = -5; i < 6; i++) box('wh', 0.34, 0.005, 0.012, 0, -0.028, i * 0.03); for (const s of [-1, 1]) { box('hole', 0.4, 0.004, 0.035, 0, -0.026, s * 0.25); box('hole', 0.035, 0.004, 0.4, s * 0.25, -0.026, 0); } }
          else if (/^pipe_/.test(k)) { const m = MAIN[k], I4 = new T.Matrix4(), V = q.P.map(p => new V3(p[0], p[2], -p[1])), r0 = q.D / 2, n = q.D > 0.1 ? 16 : 12;      // 2.43.0: round pipe along its centre line (slope and risers from the shop drawing), sockets at the joints
            for (let i = 1; i < V.length; i++) { const a = V[i - 1], b = V[i], L = a.distanceTo(b); if (L < 0.005) continue; const u = b.clone().sub(a).normalize(), Q = new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), u); const tube = (r, l, t) => { const g = new T.CylinderGeometry(r, r, l, n); g.applyQuaternion(Q); g.translate(a.x + u.x * t, a.y + u.y * t, a.z + u.z * t); put(m, g, I4); };
              tube(r0, L, L / 2); for (let t = 3; t < L - 0.3; t += 3) tube(r0 * 1.14, r0 * 1.6, t); if (i < V.length - 1) put(m, new T.SphereGeometry(r0, n, 8).translate(b.x, b.y, b.z), I4); } }
          else if (/^pfit_/.test(k)) { const m = MAIN[k], I4 = new T.Matrix4(), c = new V3(q.c[0], q.c[2], -q.c[1]), r0 = q.D / 2 * 1.12; put(m, new T.SphereGeometry(r0, 16, 10).translate(c.x, c.y, c.z), I4);
            for (const v of q.V) { const u = new V3(v[0], v[2], -v[1]).normalize(), Q = new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), u); for (const [r, l, t] of [[r0, q.D * 0.9, q.D * 0.45], [r0 * 1.14, q.D * 0.4, q.D * 0.9]]) { const g = new T.CylinderGeometry(r, r, l, 16); g.applyQuaternion(Q); g.translate(c.x + u.x * t, c.y + u.y * t, c.z + u.z * t); put(m, g, I4); } } }
          else if (k === 'mhc') { const t = q.w > 0.4 ? 0.15 : 0.05, W2 = q.w / 2 + t / 2; box('mhw', q.w + 2 * t, t, q.d + 2 * t, 0, t / 2, 0); for (const sg of [-1, 1]) { box('mhw', q.w + 2 * t, q.h - t, t, 0, t + (q.h - t) / 2, sg * W2); box('mhw', t, q.h - t, q.d, sg * W2, t + (q.h - t) / 2, 0); } }      // manhole or gully chamber, open at the top under its cover
          else if (k === 'gtank') { const w = q.w, d = q.d, h0 = 0.12, H = q.h - h0, cut = L => { const o = []; let r = L; while (r > 0.02) { const c = r > 1.02 ? 1 : r; o.push(c); r -= c; } return o; }, X = cut(w), Z = cut(d), Y = cut(H), hi = H >= 1.5;      // 2.42.0: insulated GRP sectional panel tank (specification 07105): 1 x 1 m pressed pillow panels, bolted flanges, flat covers, 600 mm manhole, vent; bracing and caged ladder from 1.5 m depth
            const nb = Math.max(2, Math.round(w / 0.75)); for (let i = 0; i <= nb; i++) box('galv', 0.07, h0, d, -w / 2 + 0.035 + i * (w - 0.07) / nb, h0 / 2, 0); box('grp', w - 0.09, H - 0.02, d - 0.09, 0, h0 + H / 2, 0);
            const pil = (pw, ph, dp, x, y, z, ax, s) => { for (const [c0, c1, o0, dd] of [[1, 0.62, 0, dp], [0.5, 0.34, dp - 0.001, dp * 0.35]]) { let g = new T.CylinderGeometry(Math.SQRT1_2 * c1, Math.SQRT1_2 * c0, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(pw - 0.07, dd, ph - 0.07); g.translate(0, o0 + dd / 2, 0); if (ax === 'z') g.rotateX(s * Math.PI / 2); else { g.rotateX(Math.PI / 2); g.rotateY(s * Math.PI / 2); } g = g.toNonIndexed(); g.computeVertexNormals(); put('grp', g, at(x, y, z)); } };
            let u = -w / 2; X.forEach(a => { let v = h0; Y.forEach(b => { for (const s of [-1, 1]) pil(a, b, 0.055, u + a / 2, v + b / 2, s * (d / 2 - 0.046), 'z', s); v += b; }); u += a; });
            u = -d / 2; Z.forEach(a => { let v = h0; Y.forEach(b => { for (const s of [-1, 1]) pil(a, b, 0.055, s * (w / 2 - 0.046), v + b / 2, u + a / 2, 'x', s); v += b; }); u += a; });
            const seams = (A, L0, f) => { let t = L0; f(t + 0.02); A.forEach((x, i) => { t += x; f(i === A.length - 1 ? t - 0.02 : t); }); };
            seams(X, -w / 2, t => { for (const s of [-1, 1]) { box('grp', 0.05, H, 0.05, t, h0 + H / 2, s * (d / 2 - 0.022)); for (let y = 0.1; y < H; y += 0.2) box('galv', 0.02, 0.02, 0.012, t, h0 + y, s * (d / 2 + 0.006)); } box('grp', 0.05, 0.035, d, t, h0 + H + 0.012, 0); });
            seams(Z, -d / 2, t => { for (const s of [-1, 1]) { box('grp', 0.05, H, 0.05, s * (w / 2 - 0.022), h0 + H / 2, t); for (let y = 0.1; y < H; y += 0.2) box('galv', 0.012, 0.02, 0.02, s * (w / 2 + 0.006), h0 + y, t); } box('grp', w, 0.035, 0.05, 0, h0 + H + 0.012, t); });
            seams(Y, h0, t => { for (const s of [-1, 1]) { box('grp', w, 0.05, 0.05, 0, t, s * (d / 2 - 0.022)); box('grp', 0.05, 0.05, d, s * (w / 2 - 0.022), t, 0); for (let x = 0.1; x < w; x += 0.2) box('galv', 0.02, 0.02, 0.012, -w / 2 + x, t, s * (d / 2 + 0.006)); for (let z = 0.1; z < d; z += 0.2) box('galv', 0.012, 0.02, 0.02, s * (w / 2 + 0.006), t, -d / 2 + z); } });
            const mx = -w / 2 + 0.5, mz = d / 2 - 0.5, top = h0 + H; cyl('grp', 0.32, 0.32, 0.1, mx, top + 0.05, mz, null, 32); cyl('grp', 0.35, 0.35, 0.03, mx, top + 0.11, mz, null, 32); box('dk', 0.1, 0.02, 0.03, mx, top + 0.135, mz + 0.24); cyl('wh', 0.03, 0.03, 0.22, w / 2 - 0.4, top + 0.11, -d / 2 + 0.4); tor('wh', 0.05, 0.03, Math.PI, w / 2 - 0.35, top + 0.22, -d / 2 + 0.4);
            if (hi) { X.slice(0, -1).reduce((t, a) => { t += a; for (const s of [-1, 1]) box('galv', 0.06, H, 0.05, t, h0 + H / 2, s * (d / 2 + 0.03)); return t; }, -w / 2); Z.slice(0, -1).reduce((t, a) => { t += a; for (const s of [-1, 1]) box('galv', 0.05, H, 0.06, s * (w / 2 + 0.03), h0 + H / 2, t); return t; }, -d / 2);
              const lx = mx, lz = d / 2 + 0.17, lh = q.h + 0.9; for (const x of [-0.2, 0.2]) { box('st', 0.02, lh, 0.05, lx + x, lh / 2, lz); for (const y of [0.5, q.h - 0.1]) box('st', 0.02, 0.03, 0.15, lx + x, y, lz - 0.08); } for (let y = 0.28; y < lh - 0.1; y += 0.28) cyl('st', 0.013, 0.013, 0.4, lx, y, lz, 'x'); for (const y of [q.h - 0.1, q.h + 0.4, q.h + 0.85]) { const g = new T.TorusGeometry(0.33, 0.014, 6, 24, Math.PI * 1.25); g.rotateX(Math.PI / 2); g.rotateY(Math.PI * 0.125); put('st', g, at(lx, y, lz + 0.27)); } for (let i = 1; i < 6; i++) { const r = -Math.PI * 0.125 + i * Math.PI * 1.25 / 6; box('st', 0.02, 0.95, 0.006, lx + 0.33 * Math.cos(r), q.h + 0.375, lz + 0.27 + 0.33 * Math.sin(r)); } }
            cyl('wh', 0.035, 0.035, 0.24, w / 2 - 0.35, h0 + 0.14, -d / 2 - 0.09, 'z'); cyl('dk', 0.07, 0.07, 0.025, w / 2 - 0.35, h0 + 0.14, -d / 2 - 0.21, 'z', 20); cyl('wh', 0.035, 0.035, 0.24, -w / 2 + 0.35, h0 + H - 0.18, -d / 2 - 0.09, 'z'); }
          else if (k === 'mmf') { box('galv', q.w, 0.08, q.d, 0, 0.04, 0); for (const s of [-1, 1]) { const x = s * q.w * 0.25, r = Math.min(q.w * 0.21, q.d * 0.4), z = q.d * 0.06; for (const c of [0.7, 2.3, 3.9, 5.5]) cyl('st', 0.022, 0.022, 0.24, x + r * 0.8 * Math.cos(c), 0.2, z + r * 0.8 * Math.sin(c)); cyl('fbl', r, r, q.h * 0.55, x, 0.32 + q.h * 0.275, z, null, 32);      // 2.42.0: multimedia filters: two pressure vessels on a skid with face piping
              for (const [y, t] of [[0.32, 1], [0.32 + q.h * 0.55, 1]]) { const g = new T.SphereGeometry(r, 28, 14); g.scale(1, 0.42, 1); put('fbl', g, at(x, y, z)); } cyl('dk', 0.09, 0.09, 0.12, x, 0.32 + q.h * 0.55 + r * 0.42 + 0.04, z, null, 24); for (const y of [0.42, 0.32 + q.h * 0.5]) cyl('wh', 0.03, 0.03, q.d * 0.3, x, y, z - r - q.d * 0.05, 'z'); cyl('gau', 0.05, 0.05, 0.02, x + 0.1, 0.32 + q.h * 0.4, z - r - 0.02, 'z', 24); }
            for (const y of [0.42, 0.32 + q.h * 0.5]) { cyl('wh', 0.03, 0.03, q.w * 0.92, 0, y, -q.d * 0.42, 'x'); for (const s of [-1, 1]) box('hred', 0.12, 0.02, 0.025, s * q.w * 0.12, y + 0.07, -q.d * 0.42); } }
          else if (k === 'penc') { const w = q.w, d = q.d, h = q.h; box('galv', w, 0.06, d, 0, 0.03, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box('galv', 0.045, h - 0.06, 0.045, sx * (w / 2 - 0.022), h / 2, sz * (d / 2 - 0.022)); box('galv', w + 0.1, 0.035, d + 0.1, 0, h, 0);      // 2.42.0: booster pump set in a louvred enclosure
            for (let y = 0.12; y < h - 0.05; y += 0.07) { for (const s of [-1, 1]) { const g = new T.BoxGeometry(w - 0.08, 0.055, 0.008); g.rotateX(-s * 0.6); put('cab', g, at(0, y, s * (d / 2 - 0.025))); const g2 = new T.BoxGeometry(0.008, 0.055, d - 0.08); g2.rotateZ(s * 0.6); put('cab', g2, at(s * (w / 2 - 0.025), y, 0)); } } box('dk', 0.02, 0.1, 0.03, w * 0.3, h * 0.5, d / 2 + 0.01); }
          else if (k === 'uvs') { box('galv', 0.5, 0.05, 0.4, 0, 0.025, 0); for (const s of [-1, 1]) { box('galv', 0.03, 1.1, 0.03, s * 0.13, 0.57, -0.06); cyl('ch', 0.055, 0.055, 0.9, s * 0.13, 0.62, 0.03, null, 24); cyl('dk', 0.06, 0.06, 0.05, s * 0.13, 1.09, 0.03, null, 24); for (const y of [0.24, 0.98]) cyl('wh', 0.02, 0.02, 0.14, s * 0.13, y, 0.13, 'z'); } for (const y of [0.24, 0.98]) cyl('wh', 0.02, 0.02, 0.44, 0, y, 0.2, 'x'); box('cab', 0.3, 0.24, 0.1, 0, 0.75, -0.13); }      // 2.42.0: two ultraviolet sterilizer tubes with control box
          else if (k === 'grl') { const w = q.w, d = q.d, b = Math.min(0.03, d * 0.18); box('wh', w, 0.014, d, 0, -0.007, 0); box('hole', w - 2 * b, 0.003, d - 2 * b, 0, -0.0155, 0);      // ceiling diffuser or slot
            if (w > 2.2 * d) for (let z = -d / 2 + b + 0.012; z < d / 2 - b; z += 0.028) box('wh', w - 2 * b, 0.006, 0.008, 0, -0.018, z); else for (const c of [0.72, 0.46, 0.2]) { const a = w * c, e2 = d * c; for (const s of [-1, 1]) { box('wh', a, 0.008, 0.02, 0, -0.019, s * e2 / 2); box('wh', 0.02, 0.008, e2, s * a / 2, -0.019, 0); } } }
          else if (k === 'ftr') { box('ssb', 0.16, 0.004, 0.16, 0, 0.003, 0); for (let i = -3; i < 4; i++) for (const s of [-1, 1]) box('hole', 0.05, 0.001, 0.008, s * 0.032, 0.0056, i * 0.018); }
          else if (k === 'cleo') { cyl('ssb', 0.06, 0.06, 0.005, 0, 0.003, 0, null, 28); tor('hole', 0.05, 0.0012, Math.PI * 2, 0, 0.0055, 0); for (const s of [-1, 1]) cyl('hole', 0.005, 0.005, 0.001, s * 0.03, 0.0062, 0); }
          else if (k === 'pump') { box('st', 0.74, 0.08, 0.5, 0, 0.04, 0); for (const x of [-0.18, 0.18]) { cyl('st', 0.07, 0.09, 0.14, x, 0.15, 0.05); cyl('ch', 0.07, 0.07, 0.38, x, 0.41, 0.05, null, 20); cyl('grid', 0.075, 0.075, 0.2, x, 0.7, 0.05, null, 20); } cyl('ch', 0.03, 0.03, 0.7, 0, 0.16, -0.14, 'x'); cyl('ch', 0.03, 0.03, 0.7, 0, 0.16, 0.2, 'x'); box('cab', 0.3, 0.36, 0.12, 0, 0.72, -0.16); } }
        return { M, D }; };
      const cache = new Map(), get = e => { let r = cache.get(e); if (!r) cache.set(e, r = parts(e)); return r; };
      fxGeo = e => { if (!e.fx) return null; if (!e.fx.length) { const p = e.p ? e.p[0] : e.pp[0][0]; return new T.BoxGeometry(0.0004, 0.0004, 0.0004).translate(p[0], e.z[0], -p[1]).toNonIndexed(); } const r = get(e); return r.M.length ? joinG(r.M, null) : e.fx[0].k === 'door' && !e.lf ? new T.BoxGeometry(0.0004, 0.0004, 0.0004).translate(e.fx[0].o[0], e.z[0] + 1, -e.fx[0].o[1]).toNonIndexed() : null; };
      const detF = detail; const plT = new Map(), plM = tx => { const key = tx.join('|'); let m = plT.get(key); if (!m) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#26323a'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#cfa35a'; x.lineWidth = 5; x.strokeRect(12, 12, 488, 232); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const fit = (t, y, sz, ff) => { do { x.font = '600 ' + sz + 'px ' + ff; sz -= 3; } while (x.measureText(t).width > 450 && sz > 18); x.fillText(t, 256, y); }; if (tx[1]) fit(tx[1], 88, 76, 'Tajawal, "Segoe UI", Tahoma, Arial, sans-serif'); fit(tx[0], tx[1] ? 176 : 128, 58, 'Titillium Web, "Segoe UI", Arial, sans-serif'); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; m = S({ map: t, roughness: 0.4 }); plT.set(key, m); } return m; };
      detail = function (e) { if (e.fx && e.fx[0] && e.fx[0].k === 'plate' && e.fx[0].tx) { const q = e.fx[0], g = new T.PlaneGeometry(q.w - 0.004, q.h - 0.004), mm = plM(q.tx); g.applyMatrix4(new T.Matrix4().makeBasis(new V3(-q.f[1], 0, -q.f[0]), new V3(0, 1, 0), new V3(q.f[0], 0, -q.f[1])).setPosition(q.o[0] + q.f[0] * 0.0075, q.z + q.h / 2, -(q.o[1] + q.f[1] * 0.0075))); const m = new T.Mesh(g, mm); m.userData.own = mm; cache.delete(e); return m; } if (!e.fx) return detF(e); if (!e.fx.length) return null; const base = e.lf ? detF(e) : null; const { D } = get(e); cache.delete(e); if (!D.length) return base; const ms = [...new Set(D.map(d => d[0]))], L = ms.flatMap(m => D.filter(d => d[0] === m)), by = ms.map(m => joinG(L.filter(d => d[0] === m).map(d => d[1]), null)); const m = new T.Mesh(joinG(by, by.map((_, i) => i)), ms); m.userData.own = ms; m.castShadow = true; if (base) { base.add(m); return base; } return m; }; }
    return { mat: e => mat(e), detail: e => detail(e), detMat, trees, light, dispose, pane, props, setLamps, setHall, MAT, frameOf, sunAt, ground, setScenery, setAim, setGlows, camGeo, camAxis, fxGeo: e => fxGeo(e) };
  }

  async function mount(box, model, acts, o) {
    const { T, OrbitControls } = await lib();
    const t = o.t || (s => s), td = o.today;
    const A = {}; for (const a of acts) A[a.activity_id] = a;
    const W = () => Math.max(200, box.clientWidth), H = () => Math.max(240, box.clientHeight);
    const phone = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || W() < 520;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2)); renderer.setSize(W(), H());
    renderer.setClearColor(0xEEF2F6);
    box.innerHTML = ''; box.appendChild(renderer.domElement);
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0x8a8f98, 1.15));
    const sun = new T.DirectionalLight(0xffffff, 1.1); sun.position.set(-60, 90, 40); scene.add(sun); scene.add(sun.target);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const camera = new T.PerspectiveCamera(40, W() / H(), 0.5, 2000);
    const root = new T.Group(); root.rotation.y = Math.PI / 2 - (model.north || 0) * Math.PI / 180; scene.add(root);
    root.updateMatrixWorld(true);
    // 2.28.0: baked lighting. The ray-traced light of the building (sun, sky, soft shadows, stone joints) is calculated once in Blender and kept in textures;
    // the realistic outside view draws these surfaces instead of the live-lit elements. Glass, gold and steel stay live. Progress, build and inside views are unchanged.
    let bakedG = null; const bakedKeys = new Set();
    const bkKey = e => { const g = e.g, l = (e.n || '').toLowerCase();
      if (e.nb) return null;      // 2.29.11: element flagged as not in the lighting package (added after the bake): never hidden behind the baked surfaces
      if (g === 'CLD') return (e.col || '').toUpperCase() === '#D8C8A8' ? 'trav' : 'white';
      if (g === 'MIN') return l.includes('crescent') ? 'gold' : 'white';
      if (g === 'DW') return e.lf ? 'teak' : l.includes('decorative') ? 'lattice' : (l.includes('wooden') || l.includes('external door')) ? 'wood' : l.includes('handrail') ? 'rail' : (l.includes('ladder') || l.includes('staircase')) ? 'steel' : 'glass';
      if (g === 'PAR') return e.z[1] > 11 ? 'trav' : 'white';
      if (g === 'RF' || g === 'TR') return 'roof';
      if (g === 'WFN') return l.includes('gold') ? 'gold' : (l.includes('kufic') || l.includes('wallpaper')) ? 'kufw' : l.includes('travertine') ? 'trav' : l.includes('porcelain') ? 'tile' : 'plaster';
      if (g === 'CLG') return l.includes('crystal') ? 'cryst' : l.includes('hidden light') ? 'cove' : l.includes('gold') ? 'gold' : l.includes('travertine') ? 'trav' : e.xl ? 'ceilx' : 'ceil';      // 2.30.7: plaster ceilings open to the air (riwaq, corridor, female entrance) carry stored light
      if (g === 'BLK' || g === 'COL') return 'plaster';
      if (g === 'FLR') return l.includes('carpet') ? 'carpet' : l.includes('granite') ? 'granite' : 'tile';
      if (g === 'GS') return l.startsWith('entrance') ? 'granite' : 'conc';
      if (g === 'LSC') return 'grass'; if (g === 'GRD') return 'sand'; if (g === 'KRB') return 'kerb';
      if (g === 'PAV') return l.includes('vehicular') ? 'pavV' : 'pavP';
      if (g === 'SHD') return (l.includes('column') || l.includes('steel')) ? 'steel' : 'fabric';
      return null; };
    function setBaked(pack) {   // pack = { man: { meshes: [{ k, n, img }] }, bin: ArrayBuffer (per mesh: n × xyz then n × uv, float32, model axes), urls: { img: url } }
      if (bakedG) { root.remove(bakedG); bakedG.traverse(o => { if (o.isMesh) { o.geometry.dispose(); const u = o.userData; if (u.mb) { u.mb.lightMap.dispose(); u.mb.dispose(); if (u.ml.aoMap) u.ml.aoMap.dispose(); u.ml.dispose(); } else { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } } }); bakedG = null; bakedKeys.clear(); }
      if (!pack || !pack.man || !pack.bin) return;
      const G = new T.Group(), f = new Float32Array(pack.bin), TL = new T.TextureLoader(); let o = 0;
      for (const m of pack.man.meshes) { const n = m.n, P = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { P[i * 3] = f[o + i * 3]; P[i * 3 + 1] = f[o + i * 3 + 2]; P[i * 3 + 2] = -f[o + i * 3 + 1]; }
        const U = f.slice(o + n * 3, o + n * 5); o += n * 5;
        if (m.k === 'ground' || m.k === 'lattice' || !pack.urls[m.img]) continue;
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3));
        let mesh = null; const tx = TL.load(pack.urls[m.img], () => { if (bakedG !== G || !mesh) return; mesh.visible = true; bakedKeys.add(m.k); paint(); }); tx.colorSpace = T.SRGBColorSpace; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter; let mt, ml = null;      // 2.28.4: no mipmaps on a light map (small copies mix neighbouring surfaces: dark edges from a distance)
        if (pack.man.light) {   // light only: the picture holds sun + sky + bounced light; the surface keeps its own sharp tile texture, laid out in metres on each face
          const UV0 = new Float32Array(n * 2);
          for (let t = 0; t + 2 < n; t += 3) { const a = t * 3, ex = P[a + 3] - P[a], ey = P[a + 4] - P[a + 1], ez = P[a + 5] - P[a + 2], fx = P[a + 6] - P[a], fy = P[a + 7] - P[a + 1], fz = P[a + 8] - P[a + 2];
            let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; const hz = Math.hypot(nx, nz);
            for (let j = 0; j < 3; j++) { const q = (t + j) * 3, x = P[q], y = P[q + 1], z = P[q + 2];
              if (Math.abs(ny) > 0.7 || hz < 1e-6) { UV0[(t + j) * 2] = x; UV0[(t + j) * 2 + 1] = z; } else { UV0[(t + j) * 2] = (z * nx - x * nz) / hz; UV0[(t + j) * 2 + 1] = y; } } }
          g.setAttribute('uv', new T.BufferAttribute(UV0, 2)); g.setAttribute('uv1', new T.BufferAttribute(U, 2)); tx.channel = 1;
          const b = R.MAT[m.k] || (m.k === 'ceilx' ? R.MAT.plaster : null); mt = new T.MeshBasicMaterial({ color: b ? b.color : 0xffffff, map: b && b.map || null, lightMap: tx, lightMapIntensity: Math.PI * (pack.man.gain || 1.3), side: T.DoubleSide });
          // 2.30.6: a floor under the stored light. The package holds daylight only, so rooms closed in (shoe rack room, female entrance, ablution corridor) and deep soffits came out black
          mt.onBeforeCompile = sh => { sh.fragmentShader = 'vec3 shLift( vec3 c ) { float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ); return mix( vec3( l * 1.02, l, l * 0.96 ), c, 0.4 + 0.6 * smoothstep( 0.1, 0.45, l ) ) * ( 1.0 + 1.15 * exp( - l / 0.17 ) ); }\n' + sh.fragmentShader.split('lightMapTexel.rgb * lightMapIntensity').join('shLift( max( lightMapTexel.rgb, vec3( ' + (pack.man.floor || 0.085).toFixed(3) + ' ) ) ) * lightMapIntensity').replace('#include <opaque_fragment>', 'vec3 hv = max( outgoingLight - vec3( 0.62 ), vec3( 0.0 ) ); outgoingLight = min( outgoingLight, vec3( 0.62 ) ) + 0.36 * ( vec3( 1.0 ) - exp( - hv / 0.36 ) );\n#include <opaque_fragment>'); };      // 2.31.0: bright stone keeps its veins (was clipped to plain white)
          // 2.29.4: the baked light holds one sun position (15:00). For every other hour the same surface is lit live (sun or moon with shadows, lamps), with the baked sky occlusion on it when the package has one
          g.computeVertexNormals(); ml = b ? b.clone() : new T.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.85 }); ml.side = T.DoubleSide;
          if (m.ao && pack.urls[m.ao]) { const ax = TL.load(pack.urls[m.ao], () => draw()); ax.channel = 1; ax.generateMipmaps = false; ax.minFilter = T.LinearFilter; ml.aoMap = ax; ml.aoMapIntensity = 1; }
        } else { g.setAttribute('uv', new T.BufferAttribute(U, 2)); mt = new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }); }
        mesh = new T.Mesh(g, mt); mesh.visible = false; mesh.userData.baked = m.k; if (ml) { mesh.userData.mb = mt; mesh.userData.ml = ml; } G.add(mesh); }      // 2.30.2: shown, and its model pieces hidden, only when the light picture has loaded
      G.userData.hour = pack.man.hour || 15; G.visible = false; root.add(G); bakedG = G; }
    const wp = a => root.localToWorld(new T.Vector3(a[0], a[2], -a[1]));                                // model [x, y, z] → world point
    const wd = a => wp(a).sub(root.localToWorld(new T.Vector3(0, 0, 0))).normalize();                   // model direction → world
    // 2.31.0: model.yb = compass bearing of the model's +y axis (qibla), read from the north arrow of the site layout. Before, the qibla was taken as north and the sun came from the wrong side
    const wdir = (az, el) => { const r = Math.PI / 180, n = (model.yb ?? model.north ?? 0) * r; return wd([Math.sin(az * r - n) * Math.cos(el * r), Math.cos(az * r - n) * Math.cos(el * r), Math.sin(el * r)]); };

    const M = {
      done: new T.MeshLambertMaterial({ color: COL.done }), prog: new T.MeshLambertMaterial({ color: COL.prog }),
      late: new T.MeshLambertMaterial({ color: COL.late, emissive: 0xff2a00, emissiveIntensity: 0 }), nl: new T.MeshLambertMaterial({ color: COL.nl }),
      ns: new T.MeshLambertMaterial({ color: COL.ns, transparent: true, opacity: 0.16, depthWrite: false }),
      off: new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false }),
      sel: new T.MeshLambertMaterial({ color: 0xF2C200, emissive: 0x332800 })
    };
    Object.values(M).forEach(m => m.side = T.DoubleSide);
    const plane = new T.Plane(new T.Vector3(0, -1, 0), 1e6);
    const nsc = {}; const NSC = c => nsc[c] || (nsc[c] = new T.MeshLambertMaterial({ color: new T.Color(c), transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide, clippingPlanes: [plane] }));
    const lineM = new T.LineBasicMaterial({ color: 0x1d2a3a, transparent: true, opacity: 0.28 });
    const lineG = new T.LineBasicMaterial({ color: 0x4a5866, transparent: true, opacity: 0.13, depthWrite: false });
    const lineDet = new T.MeshLambertMaterial({ color: 0x5b6670, transparent: true, opacity: 0.35, depthWrite: false });
    const meshes = [];
    const R = realKit(T, renderer, scene, sun);
    { let g = null; for (const e of model.el) if (e.g === 'GRD' && e.z) g = g === null ? e.z[1] : Math.min(g, e.z[1]); if (g !== null) R.ground.position.y = g - 0.03; }      // 2.30.5: the plain round the plot lies just under the plot's own ground level (was a fixed level: the plot stood on a step after the site levels were raised)
    root.add(R.setGlows(model.el.filter(e => isLt(e) && e.p && /^Light F(3|10|12|15) /.test(e.n))));
    { let sx = 0, sy = 0, n = 0; for (const e of model.el) if (e.g === 'ELE' && /^Light pole/i.test(e.n || '') && e.p) { sx += e.p[0][0]; sy += e.p[0][1]; n++; } if (n) R.setAim(sx / n, sy / n); }      // 2.30.3: lamp heads point into the site
    // element dates for the build sequence (day numbers): planned from the baseline, actual from P6 / site entries
    const dn = v => v ? Math.floor(Date.parse(String(v).slice(0, 10) + 'T00:00:00Z') / 864e5) : null, tdn = dn(td);
    // 2.40.0 (Amer 25-Dec): after today the actual side goes on with the forecast of the latest P6 update to the end of the works. Never earlier than tomorrow; without a forecast date: the baseline duration from the baseline start or tomorrow
    const FC = (o.forecast && o.forecast.act) || {};
    const fcst = as => { let fs = null, ff = null; for (const a of as) { if (a.done) continue; const f = FC[a.activity_id] || [], bs = dn(a.bl_start), bf = dn(a.bl_finish), s = Math.max(tdn + 1, dn(f[0]) ?? bs ?? 0), e = Math.max(s, dn(f[1]) ?? (bs != null && bf != null ? s + bf - bs : s)); fs = fs == null ? s : Math.min(fs, s); ff = ff == null ? e : Math.max(ff, e); } return { fs, ff }; };
    const dates = e => { const as = (e.act || []).map(c => A[c]).filter(Boolean); if (!as.length) return null;
      const ps = as.map(a => dn(a.bl_start)).filter(v => v != null), pf = as.map(a => dn(a.bl_finish)).filter(v => v != null);
      const st = as.map(a => dn(a.entry?.act_start || a.act_start)).filter(v => v != null), allDone = as.every(a => a.done);
      const fi = as.map(a => dn(a.entry?.act_finish || a.act_finish)).filter(v => v != null);
      return { ps: ps.length ? Math.min(...ps) : null, pf: pf.length ? Math.max(...pf) : null, as: st.length ? Math.min(...st) : (as.some(a => a.started || a.done) ? tdn : null),
        af: allDone ? (fi.length ? Math.max(...fi) : tdn) : null, pct: as.reduce((s, a) => s + (a.done ? 100 : +a.pct || 0), 0) / as.length, ...fcst(as) }; };
    const TIER = g => g === 'PIL' || g === 'FDN' ? -1 : g === 'RF' || g === 'TR' || g === 'PAR' ? 3 : MEP.has(g) ? 2 : ARCH.has(g) ? 1 : 0;
    for (const e of model.el) {
      let g;
      const h = Math.max(0.02, e.z[1] - e.z[0]);
      if (e.c) { g = new T.CylinderGeometry(e.r, e.r, h, 12); g.translate(e.c[0], e.z[0] + h / 2, -e.c[1]); }
      else if (e.vp && e.vx) {   // shape drawn in a vertical face (e.g. the minaret crescent): profile [along y, z], thickness along x
        g = new T.ExtrudeGeometry(new T.Shape(e.vp.map(p => new T.Vector2(p[0], p[1]))), { depth: Math.max(0.02, e.vx[1] - e.vx[0]), bevelEnabled: false, curveSegments: 24 });
        g.applyMatrix4(new T.Matrix4().set(0, 0, 1, e.vx[0], 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1));
      }
      else if (e.fx && (g = R.fxGeo(e))) { /* 2.33.0: fixture shape */ }
      else if (isCam(e)) g = R.camGeo(e);
      else if ((g = R.pane(e))) { /* thin glass pane */ }
      else {
        const shp = (e.pp || [e.p]).map(pp => new T.Shape(pp.map(p => new T.Vector2(p[0], p[1]))));
        if (!e.pp) for (const hl of e.hl || []) shp[0].holes.push(new T.Path(hl.map(p => new T.Vector2(p[0], p[1]))));
        g = new T.ExtrudeGeometry(shp, { depth: h, bevelEnabled: false, curveSegments: 6 });
        g.rotateX(-Math.PI / 2); g.translate(0, e.z[0], 0);
      }
      if (e.sl) {   // sloped solid (ramp, handrail on a ramp): rises by sl[4] from plan point (sl[0], sl[1]) to (sl[2], sl[3])
        const ax = e.sl[0], ay = e.sl[1], ux = e.sl[2] - ax, uy = e.sl[3] - ay, L2 = ux * ux + uy * uy || 1, P = g.attributes.position;
        for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + e.sl[4] * Math.max(0, Math.min(1, ((P.getX(i) - ax) * ux + (-P.getZ(i) - ay) * uy) / L2)));
        P.needsUpdate = true; g.computeVertexNormals();
      }
      const m = new T.Mesh(g, M.ns); m.userData.e = e; m.userData.d = dates(e); m.userData.tier = e.a === 'EXT' ? 0 : TIER(e.g);
      const glassy = e.g === 'DW' && !/decorative|wooden|external door/i.test(e.n || '');
      m.castShadow = !glassy; m.receiveShadow = true;
      const det = R.detail(e); if (det) { m.add(det); m.userData.det = det; }
      const big = e.g === 'GRD' || e.g === 'PAV' || e.g === 'LSC';
      if (!big) { const ln = new T.LineSegments(new T.EdgesGeometry(g, 35), lineM); m.add(ln); m.userData.ln = ln; }
      m.renderOrder = big ? -1 : 0;
      root.add(m); meshes.push(m);
    }
    // camera on the buildings (not the whole plot)
    const bb = new T.Box3();
    root.updateMatrixWorld(true);
    meshes.filter(m => m.userData.e.a !== 'EXT' && m.userData.e.z[0] > -2).forEach(m => bb.expandByObject(m));
    const c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()).length();
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = false; controls.maxPolarAngle = Math.PI * 0.495; controls.minDistance = 5; controls.maxDistance = 600;
    controls.target.copy(c); camera.position.set(c.x - sz * 0.55, c.y + sz * 0.6, c.z + sz * 0.75); controls.update();
    const home = { p: camera.position.clone(), t: controls.target.clone() };

    // model-space boxes (for views, lamps, section)
    const mbox = f => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const e of model.el) { if (!f(e)) continue; for (const q of e.pp ? e.pp.flat() : e.p || [[e.c[0] - e.r, e.c[1] - e.r], [e.c[0] + e.r, e.c[1] + e.r]]) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } z1 = Math.max(z1, e.z[1]); } return x1 < x0 ? null : { x0, y0, x1, y1, z1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
    const B = { msq: mbox(e => e.a === 'MSQ' && e.g === 'GS'), res: mbox(e => e.a === 'RES' && e.g === 'GS'), min: mbox(e => e.g === 'MIN'), park: mbox(e => e.g === 'SHD'),
      hall: mbox(e => e.g === 'FLR' && /male prayer/i.test(e.room || '') && !/female/i.test(e.room || '')) || mbox(e => e.a === 'MSQ' && e.g === 'TR'), all: mbox(e => e.a !== 'EXT') };
    // night lighting: washes along the mosque and residence walls, the minaret, the car park; lamps inside the prayer hall
    if (B.msq) { const L = [], b = B.msq, n = phone ? 2 : 3;
      for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; L.push([b.x0 + (b.x1 - b.x0) * k, b.y0 - 3.5, 4.6, 46, 20], [b.x0 + (b.x1 - b.x0) * k, b.y1 + 3.5, 4.6, 46, 20], [b.x0 - 3.5, b.y0 + (b.y1 - b.y0) * k, 4.6, 46, 20], [b.x1 + 3.5, b.y0 + (b.y1 - b.y0) * k, 4.6, 46, 20]); }      // 2.29.7: higher, further off the wall and weaker: no hot pools on the paving
      if (B.min) L.push([B.min.x0 - 5.5, B.min.y0 - 5.5, 12, 150, 42], [B.min.cx - 7, B.min.cy + 2, B.min.z1 - 6, 150, 42]);      // 2.29.7: about 7 m off the shaft (were 2 to 3 m: a burnt-out spot)
      if (B.res && !phone) L.push([B.res.x0 - 3, B.res.cy, 3.6, 30, 16], [B.res.cx, B.res.y1 + 3, 3.6, 30, 16]);
      if (B.park && !phone) L.push([B.park.cx, B.park.cy, 9, 120, 36]);
      R.setLamps(L.map(q => { const w = wp(q); return [w.x, w.y, w.z, q[3], q[4]]; }));
      for (const e of model.el) if (e.g === 'FLR' && /carpet/i.test(e.n || '') && /female/i.test(e.room || '') && e.p) { let sx = 0, sy = 0; for (const q of e.p) { sx += q[0]; sy += q[1]; } const w = wp([sx / e.p.length, sy / e.p.length, 2.9]); R.setHall([[w.x, w.y, w.z, 38]]); }
      if (B.hall) { const h = B.hall; R.setHall([[h.cx, h.cy, 4.2], [h.x0 + (h.x1 - h.x0) * 0.22, h.cy, 3.4], [h.x0 + (h.x1 - h.x0) * 0.78, h.cy, 3.4]].map(q => { const w = wp(q); return [w.x, w.y, w.z, 55]; })); }
    }

    // trees, people and cars (realistic views)
    const posts = model.el.filter(e => e.p && e.p.length > 2 && (e.a === 'EXT' && e.g === 'ELE' && /^(Light pole|LED bollard)/i.test(e.n || '') || /sign on post/i.test(e.n || ''))).map(e => [e.p.reduce((a, q) => a + q[0], 0) / e.p.length, e.p.reduce((a, q) => a + q[1], 0) / e.p.length]);
    const trees = R.trees(model.el.filter(e => e.g === 'LSC' && e.p), phone, posts); if (trees) { root.add(trees); trees.visible = false; }
    const props = R.props(model.el, phone); root.add(props); props.visible = false;
    // 2.30.3: scenery pack from private storage (tree and shrub pictures, grass picture, Quran stands). The view works without it.
    let scCards = null, scStands = null, scCtx = null;
    function setScenery(pk) { if (!pk || !pk.man || scCards || scStands) return;
      R.setScenery(pk, { cards: m => { scCards = m; m.visible = false; root.add(m); paint(); }, stands: g => { scStands = g; g.visible = false; root.add(g); paint(); }, redraw: full => full ? paint() : draw(), ctx: g => { scCtx = g; g.visible = false; root.add(g); if (R.ground.position.y < 0.17) R.ground.position.y = 0.17; paint(); },
        skin: (k, tx) => { if (bakedG) bakedG.children.forEach(ms => { if (ms.userData.baked === k) [ms.userData.mb, ms.userData.ml].forEach(m => { if (m && m.map !== tx) { m.map = tx; m.color.set(0xffffff); m.needsUpdate = true; } }); }); },
        grass: tx => { if (bakedG) bakedG.children.forEach(ms => { if (ms.userData.baked === 'grass') [ms.material, ms.userData.mb, ms.userData.ml].forEach(m => { if (m && m.map !== tx) { m.map = tx; m.color.set(0xffffff); m.needsUpdate = true; } }); }); draw(); } }); }

    const state = { date: td, area: '', group: '', showNs: true, sel: null, layer: 'all', mode: 'prog', real: false,
      basis: 'split', bdate: td, hour: 15, cut: '', cutPos: 0.5, explode: 0, inside: false };
    const allD = meshes.map(m => m.userData.d).filter(Boolean);
    const range = { start: Math.min(tdn, ...allD.flatMap(d => [d.ps, d.as]).filter(v => v != null)) - 7, end: Math.max(tdn, ...allD.flatMap(d => [d.pf, d.ff]).filter(v => v != null)) + 10, today: tdn };
    const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
    const fPlan = (d, n) => d.ps == null || d.pf == null ? 0 : n < d.ps ? 0 : n >= d.pf ? 1 : Math.max(0.03, (n - d.ps) / Math.max(1, d.pf - d.ps));
    const fAct = (d, n) => { const f0 = fAct0(d, n); if (n <= tdn || d.af != null || d.ff == null) return f0; if (n >= d.ff) return 1;
      return d.as == null ? (n < d.fs ? 0 : Math.max(0.03, (n - d.fs) / Math.max(1, d.ff - d.fs))) : f0 + (1 - f0) * (n - tdn) / Math.max(1, d.ff - tdn); };
    const fAct0 = (d, n) => { if (d.as == null) return 0; const x = Math.min(n, tdn); if (x < d.as) return 0; if (d.af != null) return x >= d.af ? 1 : Math.max(0.03, (x - d.as) / Math.max(1, d.af - d.as));
      const now = Math.max(0.06, Math.min(0.95, d.pct / 100)); return tdn <= d.as ? now : Math.max(0.03, now * Math.min(1, (x - d.as) / (tdn - d.as))); };
    const mode = () => state.mode || (state.real ? 'real' : 'prog');
    const HALL = /^(Male Prayer Hall|Minbar)$/, hallIn = e => HALL.test(e.room || '') && /^(WFN|CLG|FLR)$/.test(e.g) || HALL.test(e.room || '') && isLt(e);      // 2.42.1: seen from outside through the clear glass
    const baseShow = (e, md) => {   // which elements the realistic / build / inside views draw
      const inA = !state.area || e.a === state.area, inG = !state.group || e.g === state.group, ly = LAYER(e.g), own = state.layer === 'all' || state.layer === ly;
      let show = inA && inG && (own || (CONTEXT[state.layer] && CONTEXT[state.layer].has(e.g)));
      if (state.inside) return show && (ly !== 'mep' || isFx(e));
      if (md === 'build' || state.explode > 0 || state.cut) return show && (md === 'build' || state.explode > 0 || state.layer === 'mep' || ly !== 'mep');
      if (show && md === 'real' && !state.group && state.layer === 'all' && hallIn(e)) return true;
      if (show && !state.group && state.layer !== 'mep' && (ly === 'mep' && !/outdoor|package units|exhaust fan|roof water tank|\(roof\)|ductwork on roof|air terminal|horn speaker|detection bullet|^light f(3|10|12|15|16|18) |\(cover\)|water meter box/i.test(e.n || '') && !(state.camIn && isFx(e)) || !state.camIn && (e.g === 'CLG' || e.g === 'WFN'))) show = false;   // hidden inside, unless the camera itself is inside a building (2.29.8) (2.28.1: roof equipment stays visible) (2.30.4: manhole, gully and pit covers stay visible: the paving is open under them)
      if (show && !state.group && state.layer !== 'str' && (e.z[1] < -0.25 || e.g === 'FDN' || e.g === 'PIL')) show = false;   // below ground
      return show;
    };
    // 2.31.0: the area a camera covers, as drawn on the stamped sheet CCTV100: shown when the camera is tapped (or for all cameras)
    let covG = null; const CAMS = model.el.filter(isCam), covCol = e => /bullet/i.test(e.n) ? 0x1F4BFF : /identification/i.test(e.n) ? 0x1AA7DE : 0x2FA84A;
    const showCov = L => { if (covG) { root.remove(covG); covG.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); }); covG = null; } if (!L || !L.length) return;
      covG = new T.Group(); L.forEach(e => { const a = R.camAxis(e), z = /outdoor/i.test(e.n) ? 0.5 : 0.82, y0 = (e.z[0] + e.z[1]) / 2, c = covCol(e), o = { transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide };
        const f = new T.ShapeGeometry(new T.Shape(e.cov.map(p => new T.Vector2(p[0], p[1])))); f.rotateX(-Math.PI / 2); f.translate(0, z, 0); const m = new T.Mesh(f, new T.MeshBasicMaterial({ color: c, opacity: 0.3, ...o })); m.renderOrder = 20;
        const R1 = e.cov.map(p => new T.Vector3(p[0], z, -p[1])), ln = new T.LineLoop(new T.BufferGeometry().setFromPoints(R1), new T.LineBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthTest: false })); ln.renderOrder = 21;
        const S1 = []; const ap = new T.Vector3(a.cx, y0, -a.cy); if (L.length === 1) R1.forEach(v => { S1.push(ap, v); }); covG.add(m, ln); if (S1.length) { const rs = new T.LineSegments(new T.BufferGeometry().setFromPoints(S1), new T.LineBasicMaterial({ color: c, transparent: true, opacity: 0.45, depthTest: false })); rs.renderOrder = 21; covG.add(rs); }
        const dot = new T.Mesh(new T.SphereGeometry(L.length === 1 ? 0.16 : 0.28, 14, 10), new T.MeshBasicMaterial({ color: c, transparent: true, depthTest: false })); dot.position.copy(ap); dot.renderOrder = 22; covG.add(dot); });
      root.add(covG); };
    const SLIM = new Map(); model.el.forEach(e => { if (!/^Light pole|bollard|sign|post/i.test(e.n || '') || !(e.p && e.p.length > 2) || e.a !== 'EXT' && !/bollard|pole/i.test(e.n)) return; const X = e.p.map(q => q[0]), Y = e.p.map(q => q[1]), w = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)); if (w < 0.6 && e.z[1] - e.z[0] > w * 2) SLIM.set(e.id, [(Math.max(...X) + Math.min(...X)) / 2, (Math.max(...Y) + Math.min(...Y)) / 2, e.z[1] + (/^Light pole/.test(e.n) ? 0.35 : 0)]); });
    // 2.47.1 (Amer 27-Dec: the card of a wall light could not be opened on the phone): small fittings are taken by a tap beside them too, as the cameras
    const SMALL = new Map(); model.el.forEach(e => { if (isCam(e) || SLIM.has(e.id) || !e.p || e.p.length < 3 || !(isFx(e) || e.g === 'ELE' && /speaker|detector|switch|socket|outlet/i.test(e.n || ''))) return; const X = e.p.map(q => q[0]), Y = e.p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
      if (Math.max(x1 - x0, y1 - y0, e.z[1] - e.z[0]) < 0.7) SMALL.set(e.id, [(x0 + x1) / 2, (e.z[0] + e.z[1]) / 2, -(y0 + y1) / 2]); });
    const camNear = (ev, hit) => {      if (hit && SMALL.has(hit.object.userData.e.id)) return hit.object;      // a camera is a few centimetres wide: a tap close to one that is in sight takes it
      const b = renderer.domElement.getBoundingClientRect(), px = ev.clientX - b.left, py = ev.clientY - b.top; let best = null, bd = phone ? 26 : 16; const v = new T.Vector3();
      for (const m of meshes) { const e = m.userData.e; if (!m.visible) continue;
        if (SLIM.has(e.id)) {      // 2.42.3 (Amer 25-Dec): light poles, bollards and sign posts are a few centimetres wide too: a tap beside them, or on the lamp head, takes them
          const [sx, sy, sz] = SLIM.get(e.id), A = root.localToWorld(new T.Vector3(sx, e.z[0], -sy)), C = root.localToWorld(new T.Vector3(sx, sz, -sy)), far = Math.min(A.distanceTo(camera.position), C.distanceTo(camera.position)); A.project(camera); C.project(camera); if (A.z > 1 || C.z > 1) continue;
          const ax = (A.x + 1) / 2 * b.width, ay = (1 - A.y) / 2 * b.height, cx = (C.x + 1) / 2 * b.width, cy = (1 - C.y) / 2 * b.height, L2 = (cx - ax) ** 2 + (cy - ay) ** 2 || 1, t = Math.max(0, Math.min(1, ((px - ax) * (cx - ax) + (py - ay) * (cy - ay)) / L2)), d = Math.hypot(ax + t * (cx - ax) - px, ay + t * (cy - ay) - py) + 3;
          if (d < bd && (!hit || far < hit.distance + 0.9)) { bd = d; best = m; } continue; }
        const sm = SMALL.get(e.id); if (!isCam(e) && !sm) continue; if (sm) v.set(...sm); else { const a = R.camAxis(e); v.set(a.cx, (e.z[0] + e.z[1]) / 2, -a.cy); } root.localToWorld(v); const far = v.distanceTo(camera.position); v.project(camera); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * b.width - px, (1 - v.y) / 2 * b.height - py); if (d < bd && (!hit || far < hit.distance + (sm ? 0.3 : 0.9))) { bd = d; best = m; } } return best; };
    const place = (m, f, off) => { const e = m.userData.e; m.scale.y = f; m.position.y = e.z[0] * (1 - f) + off; };
    const EXH = [-9, 0, 13, 26, 39];   // exploded view: foundations down; architecture, MEP and roofs lifted
    const lift = m => state.explode > 0 && mode() !== 'prog' ? EXH[m.userData.tier + 1] * state.explode : 0;
    let stats = { plan: 0, act: 0, n: 0 };
    function applyBuild(basis) {
      const n = dn(state.bdate); let np = 0, na = 0, nn = 0, nt = 0;
      for (const m of meshes) {
        const e = m.userData.e, d = m.userData.d, fp = d ? fPlan(d, n) : (n >= range.end - 10 ? 1 : 0), fa = d ? fAct(d, n) : 0;
        if (d) { nn++; if (fp >= 1) np++; if (fa >= 1) na++; if (d.af != null) nt++; }
        const show = m.userData.bs, f = basis === 'plan' ? fp : fa, behind = basis !== 'plan' && fa <= 0 && fp >= 1 && e.g !== 'GRD' && e.g !== 'PAV' && e.g !== 'LSC';
        if (!show || (f <= 0 && !behind)) { m.visible = false; continue; }
        m.visible = true; m.material = behind ? R.MAT.behind : state.sel === m ? M.sel : R.mat(e); place(m, behind ? 1 : f, 0);
        if (m.userData.ln) m.userData.ln.visible = false;
        if (m.userData.det) { m.userData.det.visible = !behind && f >= 1; m.userData.det.material = m.userData.det.userData.own || R.detMat(e); }
      }
      stats = { plan: np, act: na, n: nn, now: nt };
    }
    const splitDir = () => W() >= H() * 1.05 ? 'h' : 'v';
    function render() {
      const w = W(), h = H(), md = mode();
      if (md === 'build' && state.basis === 'split') {
        const hz = splitDir() === 'h', f0 = camera.fov; renderer.setScissorTest(true);
        if (hz) camera.fov = Math.min(84, 2 * Math.atan(Math.tan(f0 * Math.PI / 360) * 1.75) * 180 / Math.PI);   // side by side: each half still shows the whole building
        for (let i = 0; i < 2; i++) { applyBuild(i ? 'actual' : 'plan');
          const vx = hz ? i * w / 2 : 0, vy = hz ? 0 : (1 - i) * h / 2, vw = hz ? w / 2 : w, vh = hz ? h : h / 2;
          renderer.setViewport(vx, vy, vw, vh); renderer.setScissor(vx, vy, vw, vh); camera.aspect = vw / vh; camera.updateProjectionMatrix(); renderer.render(scene, camera); }
        renderer.setScissorTest(false); camera.fov = f0; camera.aspect = w / h; camera.updateProjectionMatrix();
      } else { renderer.setViewport(0, 0, w, h); if (Math.abs(camera.aspect - w / h) > 1e-4) { camera.aspect = w / h; camera.updateProjectionMatrix(); } renderer.render(scene, camera); }
      o.onFrame && o.onFrame(renderer.domElement);
    }
    let raf = 0; const draw = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; render(); }); };
    controls.addEventListener('change', draw);
    // 2.29.8: when the camera is moved into a building in the outside view, show the interior finishes and ceilings and switch the hall lamps on (they were hidden there: plain walls, no mihrab frame)
    const camInNow = () => { if (state.inside || mode() !== 'real') return false; const l = root.worldToLocal(camera.position.clone()), x = l.x, y = -l.z, z = l.y;
      const inB = b => b && x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1; return z < 11 && (inB(B.msq) || inB(B.res)); };
    controls.addEventListener('change', () => { if (camInNow() !== !!state.camIn) paint(); });
    const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); draw(); });
    ro.observe(box);

    // section cut
    // (the buildings only: the ground, paving, trees and cars stay whole)
    renderer.localClippingEnabled = true;
    { const skip = new Set([R.MAT.grass, R.MAT.sand, R.MAT.pavV, R.MAT.pavP, R.MAT.kerb, R.MAT.fabric, R.MAT.steel]);
      [...Object.values(R.MAT), ...Object.values(M), lineM, lineG, lineDet].forEach(x => { if (!skip.has(x)) x.clippingPlanes = [plane]; }); }
    function applyCut() {
      const b = B.all; if (!state.cut || !b) { plane.set(new T.Vector3(0, -1, 0), 1e6); return; }
      const k = Math.max(0, Math.min(1, state.cutPos));
      const pt = state.cut === 'x' ? [b.x0 - 1 + (b.x1 - b.x0 + 2) * k, b.cy, 0] : state.cut === 'y' ? [b.cx, b.y0 - 1 + (b.y1 - b.y0 + 2) * k, 0] : [b.cx, b.cy, -1 + (b.z1 + 2) * k];
      const nrm = wd(state.cut === 'x' ? [-1, 0, 0] : state.cut === 'y' ? [0, -1, 0] : [0, 0, -1]);
      plane.setFromNormalAndCoplanarPoint(nrm, wp(pt));
    }

    let late = 0, info = null;
    function paint() {
      const cnt = {}, md = mode(), xr = md === 'real' && state.layer === 'mep' && !state.inside; late = 0; state.camIn = camInNow();
      const hqOn = !!bakedG && md === 'real' && !state.inside && state.hq !== false && !state.area && !state.group && state.layer === 'all' && !(state.explode > 0) && !state.cut;
      if (bakedG) bakedG.visible = hqOn;
      if (bakedG && hqOn) { const live = Math.abs(state.hour - bakedG.userData.hour) > 0.5;      // 2.29.4: baked sun only at its own hour
        bakedG.children.forEach(ms => { const u = ms.userData; if (!u.mb) return; const want = live ? u.ml : u.mb; if (ms.material !== want) ms.material = want; ms.castShadow = ms.receiveShadow = live; }); }
      info = R.light({ mode: md, date: td, hour: state.hour, lat: o.lat ?? 24.45, lon: o.lon ?? 54.38, c, wdir, inside: state.inside || !!state.camIn, ghost: md === 'build' || xr, hideGround: xr || state.explode > 0 || state.cut === 'z' && false, phone });
      applyCut();
      const ext = (!state.area || state.area === 'EXT') && !state.inside && state.explode === 0;
      if (trees) trees.visible = md === 'real' && !xr && ext && (!state.group || state.group === 'LSC');
      props.visible = md === 'real' && ext && !state.group && state.layer === 'all';
      if (scCards) scCards.visible = !!(trees && trees.visible);
      if (scCtx) scCtx.visible = md === 'real' && !state.area && !state.group && state.layer === 'all' && state.explode === 0;
      if (scStands) scStands.visible = md === 'real' && (state.inside || !!state.camIn) && (!state.area || state.area === 'MSQ') && !state.group && state.layer === 'all' && state.explode === 0;
      for (const m of meshes) {
        const e = m.userData.e, s = elAt(e, A, state.date, td);
        m.userData.s = s;
        const inA = !state.area || e.a === state.area, inG = !state.group || e.g === state.group;
        const k = e.a + '|' + e.g; (cnt[k] = cnt[k] || { done: 0, prog: 0, late: 0, ns: 0, nl: 0, n: 0 })[s]++; cnt[k].n++;
        if (md !== 'prog') {   // realistic / build: the building as designed, finish materials, shadows
          const show = m.userData.bs = baseShow(e, md);
          if (md === 'build') continue;
          if (xr) {      // 2.43.0 (Amer 25-Dec): MEP layer of the realistic view: the systems in their own colours, underground too, the building only as a faint shape
            const own = LAYER(e.g) === 'mep', gh = !own && /^(GS|BLK|COL|DW|RF|TR)$/.test(e.g) && e.z[1] - e.z[0] > 0.12; m.visible = inA && inG && (own || gh); m.material = state.sel === m ? M.sel : own ? R.mat(e) : R.MAT.xray; m.castShadow = false; place(m, 1, lift(m));
            if (m.userData.ln) m.userData.ln.visible = false; if (m.userData.det) { m.userData.det.visible = m.visible && own; m.userData.det.material = m.userData.det.userData.own || R.detMat(e); } continue; }
          m.visible = show && !(hqOn && e.g !== 'WFN' && bakedKeys.has(bkKey(e))); m.material = state.sel === m ? M.sel : R.mat(e); place(m, 1, lift(m));      // 2.29.8: wall finishes are not in the lighting package
          if (m.userData.ln) m.userData.ln.visible = false;
          if (m.userData.det) { m.userData.det.visible = show; m.userData.det.material = m.userData.det.userData.own || R.detMat(e); }
          continue;
        }
        place(m, 1, 0);
        const ly = LAYER(e.g), own = state.layer === 'all' || state.layer === ly;
        const inL = own || (CONTEXT[state.layer] && CONTEXT[state.layer].has(e.g));
        const on1 = !state.only || state.only.has(e.id);      // 2.39.0: only the objects of one BOQ line
        let mat = s === 'ns' && e.col ? NSC(e.col) : M[s];   // not started: faint finish colour (2.21.0)
        if (state.only) mat = on1 ? (s === 'ns' || s === 'nl' ? M.sel : M[s]) : M.off;
        else if (!inA || !inG || !inL) mat = M.off;
        else if (s === 'ns' && !state.showNs) mat = M.off;
        else if (s === 'ns' && state.layer === 'all' && !state.group && (e.g === 'CLG' || e.g === 'WFN' || e.g === 'FLR' || ly === 'mep')) mat = M.off;   // keep the view readable
        else if (!own && s !== 'ns') mat = M.ns;   // other layers as faint context
        if (mat === M.late) late++;
        if (state.sel === m) mat = M.sel;
        m.material = mat;
        m.visible = !(mat === M.off && (e.g === 'GRD' || e.g === 'PAV' || e.g === 'LSC'));
        if (m.userData.ln) { m.userData.ln.visible = mat !== M.off && !(mat === M.ns && e.z[1] < -0.3); m.userData.ln.material = mat === M.ns ? lineG : lineM; }
        if (m.userData.det) { m.userData.det.visible = m.visible && mat !== M.off; m.userData.det.material = mat === M.ns || mat === nsc[e.col] ? lineDet : mat; }
      }
      if (md === 'build') applyBuild(state.basis === 'split' ? 'actual' : state.basis);
      pulse();
      draw();
      return cnt;
    }
    // late elements pulse gently in the progress view
    let pulseT = 0;
    function pulse() {
      const on = mode() === 'prog' && late > 0 && !document.hidden;
      if (on && !pulseT) pulseT = setInterval(() => { if (!renderer.domElement.isConnected) { clearInterval(pulseT); pulseT = 0; return; } M.late.emissiveIntensity = 0.28 * (0.5 + 0.5 * Math.sin(performance.now() / 380)); draw(); }, 90);
      if (!on && pulseT) { clearInterval(pulseT); pulseT = 0; M.late.emissiveIntensity = 0; }
    }

    // camera moves: saved views, tour, inside
    let anim = 0;
    const stopAnim = () => { if (anim) cancelAnimationFrame(anim); anim = 0; };
    function fly(p, tg, ms, done, fov) {   // p, tg in world coordinates
      stopAnim(); const p0 = camera.position.clone(), t0 = controls.target.clone(), s = performance.now(), f0 = camera.fov, f1 = fov || (state.inside ? 68 : 40);
      const step = now => { const k = Math.min(1, (now - s) / ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        camera.position.lerpVectors(p0, p, e); controls.target.lerpVectors(t0, tg, e); if (f0 !== f1) { camera.fov = f0 + (f1 - f0) * e; camera.updateProjectionMatrix(); } camera.lookAt(controls.target); render();
        if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; controls.update(); done && done(); } };
      anim = requestAnimationFrame(step);
    }
    const VIEWS = (() => { const v = {}, m = B.msq, a = B.all, h = B.hall; if (!m) return v;
      const H0 = Math.max(m.x1 - m.x0, m.y1 - m.y0);
      v.aerial = { p: [a.cx + H0 * 0.75, m.y0 - H0 * 1.2, H0 * 0.9], t: [m.cx, m.cy - 2, 3] };                       // as the tender aerial render (from the car park side)
      if (h) v.render = { p: [h.x0 - 15.3, h.y1 + 12.1, 1.7], t: [h.x0 + 7.7, h.y1 - 10.9, 6.5], fov: 52 };           // as the tender render of the glass corner
      v.entrance = { p: [m.cx - 14, m.y0 - 26, 9], t: [m.cx, m.y0 + 13, 5], fov: 50 };                               // south entrance under the canopy
      if (h) v.qibla = { p: [h.cx + 9, h.y1 + 27, 3], t: [h.cx + 2, h.y1 - 7, 6], fov: 50 };                         // north facade: mihrab block, glass, screen
      if (B.min) v.minaret = { p: [B.min.cx - 15, B.min.cy - 13, 22], t: [B.min.cx, B.min.cy, 25.5] };
      if (B.res) v.residence = { p: [B.res.x0 - 16, B.res.y0 - 12, 7], t: [B.res.cx, B.res.cy, 2.5] };
      if (B.park) v.parking = { p: [B.park.cx + 24, B.park.cy + 20, 15], t: [B.park.cx, B.park.cy, 0] };
      return v; })();
    Object.assign(VIEWS, o.views || {});
    function setInside(on) {
      if (!!state.inside === !!on) return; state.inside = !!on; stopAnim();
      if (on) { const h = B.hall, eye = 0.77 + 1.62, a0 = [h.x0 + 1.6, h.y1 - 2.4], b0 = [h.x1 - 5.5, h.y0 + 3], L0 = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), p = wp([a0[0], a0[1], eye]), tg = wp([a0[0] + (b0[0] - a0[0]) / L0 * 0.1, a0[1] + (b0[1] - a0[1]) / L0 * 0.1, eye + 0.012]);
        camera.fov = 68; camera.near = 0.08; camera.updateProjectionMatrix(); controls.minDistance = 0.05; controls.maxDistance = 0.2; controls.maxPolarAngle = Math.PI * 0.92; controls.minPolarAngle = Math.PI * 0.12;
        controls.rotateSpeed = -0.45; controls.enableZoom = false; controls.enablePan = false; camera.position.copy(p); controls.target.copy(tg); controls.update(); }
      else { camera.fov = 40; camera.near = 0.5; camera.updateProjectionMatrix(); controls.minDistance = 5; controls.maxDistance = 600; controls.maxPolarAngle = Math.PI * 0.495; controls.minPolarAngle = 0;
        controls.rotateSpeed = 1; controls.enableZoom = true; controls.enablePan = true; camera.position.copy(home.p); controls.target.copy(home.t); controls.update(); }
    }
    // walking (2.26.0): anywhere a floor is, through doors and the open riwaq, stopped by walls, columns, stone and glazing; the eye follows the floor level
    const BLOCK = model.el.filter(e => e.p && !e.sl && (e.g === 'BLK' || e.g === 'COL' || e.g === 'CLD' || e.g === 'MIN' || (e.g === 'WFN' && /mihrab wall/i.test(e.n || '')) || (e.g === 'DW' && /curtain wall|window|decorative/i.test(e.n || ''))));
    const FLOORS = model.el.filter(e => e.p && (e.g === 'FLR' || e.g === 'GS' || e.g === 'PAV'));
    const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const floorAt = (x, y, feet) => { let best = null;
      for (const e of FLOORS) { if (!inPoly(e.p, x, y)) continue; let z = e.z[1];
        if (e.sl) { const ux = e.sl[2] - e.sl[0], uy = e.sl[3] - e.sl[1]; z += e.sl[4] * Math.max(0, Math.min(1, ((x - e.sl[0]) * ux + (y - e.sl[1]) * uy) / (ux * ux + uy * uy || 1))); }
        if (z <= feet + 0.6 && (best === null || z > best)) best = z; }
      return best; };
    const hitT = (ax, ay, bx, by, feet) => { let t = 1; const dx = bx - ax, dy = by - ay;      // first wall crossed on the way, as a share of the step
      for (const e of BLOCK) { if (e.z[0] > feet + 1.5 || e.z[1] < feet + 0.45) continue; const P = e.p;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const cx = P[j][0], cy = P[j][1], ex = P[i][0] - cx, ey = P[i][1] - cy, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue;
          const u = ((cx - ax) * ey - (cy - ay) * ex) / den, v = ((cx - ax) * dy - (cy - ay) * dx) / den; if (u > 0 && u < t && v >= 0 && v <= 1) t = u; } }
      return t; };
    const EYE = 1.62;
    function stepTo(wx, wz, keepDir) {   // walk towards a point given in world x / z
      const a = root.worldToLocal(camera.position.clone()), b = root.worldToLocal(new T.Vector3(wx, camera.position.y, wz)), feet = a.y - EYE;
      const L = Math.hypot(b.x - a.x, b.z - a.z); if (L < 0.05) return; const ox = -(b.z - a.z) / L * 0.35, oz = (b.x - a.x) / L * 0.35;
      let t = Math.min(hitT(a.x, -a.z, b.x, -b.z, feet), hitT(a.x + ox, -(a.z + oz), b.x + ox, -(b.z + oz), feet), hitT(a.x - ox, -(a.z - oz), b.x - ox, -(b.z - oz), feet));
      if (t < 1) t = Math.max(0, t - 0.4 / L); if (t <= 0.02) return;
      const nx = a.x + (b.x - a.x) * t, nz = a.z + (b.z - a.z) * t, f = floorAt(nx, -nz, feet); if (f === null) return;
      const p = root.localToWorld(new T.Vector3(nx, f + EYE, nz)), d = keepDir || new T.Vector3().subVectors(controls.target, camera.position);
      fly(p, p.clone().add(d), Math.min(1400, 250 + 180 * L * t));
    }
    function walk(dist) {   // inside: step forward / back at eye height
      if (!state.inside) return; const f = new T.Vector3().subVectors(controls.target, camera.position); f.y = 0; if (f.lengthSq() < 1e-9) return; f.normalize();
      stepTo(camera.position.x + f.x * dist, camera.position.z + f.z * dist);
    }

    // tap an element → details
    const ray = new T.Raycaster(), v2 = new T.Vector2(); let down = null;
    renderer.domElement.addEventListener('pointerdown', ev => { down = [ev.clientX, ev.clientY]; stopAnim(); });
    renderer.domElement.addEventListener('pointerup', ev => {
      if (!down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > (ev.pointerType === 'touch' ? 12 : 6)) return;
      const md = mode(); if (md === 'build' && state.basis === 'split') return;
      const r = renderer.domElement.getBoundingClientRect();
      v2.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v2, camera);
      const cut = h => !state.cut || !h.object.material.clippingPlanes || plane.distanceToPoint(h.point) >= 0;
      if (state.inside) {   // tap the floor to walk there
        const h = ray.intersectObjects(meshes.filter(m => m.visible), false).filter(cut)[0], cm = camNear(ev, h); if (cm) { state.sel = cm; showCov([cm.userData.e]); paint(); o.onPick && o.onPick(cm.userData.e, cm.userData.s); return; } if (!h) return; const g = h.object.userData.e.g;
        if (g === 'FLR' || g === 'GS' || g === 'PAV') stepTo(h.point.x, h.point.z);
        return;
      }
      if (md !== 'prog') { const h = ray.intersectObjects(meshes.filter(m => m.visible && m.material !== R.MAT.behind && m.material !== R.MAT.xray), false).filter(cut)[0]; state.sel = camNear(ev, h) || (h ? h.object : null); showCov(state.sel && isCam(state.sel.userData.e) ? [state.sel.userData.e] : null); paint(); o.onPick && o.onPick(state.sel ? state.sel.userData.e : null, state.sel ? state.sel.userData.s : null); return; }
      const hit = ray.intersectObjects(meshes.filter(m => m.visible && m.material !== M.off), false).filter(cut)
        .find(h => h.object.material !== M.ns || state.showNs);
      const prefer = hit ? ray.intersectObjects(meshes.filter(m => m.visible && m.material !== M.off && m.material !== M.ns), false).filter(cut)[0] || hit : null;
      state.sel = camNear(ev, prefer) || (prefer ? prefer.object : null); paint();
      o.onPick && o.onPick(state.sel ? state.sel.userData.e : null, state.sel ? state.sel.userData.s : null);
    });

    // 3D file for AR (USDZ on iPhone / iPad) or other viewers (GLB): the outside of the buildings and the site, flat finish colours, light trees, 1:100 for AR
    // opt.snap = { m: [a, b, tx, c, d, ty], w, img }: the model is locked onto a printed drawing used as an image marker.
    //   m maps model metres to the marker image, in image widths from its centre (u to the right, v down); w = printed width of the marker image in metres;
    //   img = the sheet as JPEG bytes. The paving and planting are left out: the drawing shows them.
    async function exportFile(kind, opt) {
      const snap = opt && opt.snap;
      const keep = new Set(snap ? ['CLD', 'DW', 'PAR', 'RF', 'TR', 'MIN', 'GS', 'COL', 'SHD'] : ['CLD', 'DW', 'PAR', 'RF', 'TR', 'MIN', 'GS', 'COL', 'PAV', 'LSC', 'KRB', 'SHD']), sc = snap ? 1 : kind === 'usdz' ? 0.01 : 1, buf = new Map();
      const ctr = snap ? new T.Vector3() : wp([B.all.cx, B.all.cy, 0]), v = new T.Vector3(), nrm = new T.Vector3(), nm = new T.Matrix3();
      const put = (geo, mw, mat) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal; if (!P || !N) return;
        const key = mat.uuid; let b = buf.get(key); if (!b) buf.set(key, b = { mat, p: [], n: [] }); nm.getNormalMatrix(mw);
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mw).sub(ctr).multiplyScalar(sc); b.p.push(v.x, v.y, v.z); nrm.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.n.push(nrm.x, nrm.y, nrm.z); } };
      const inst = (im, base, geo) => { const m4 = new T.Matrix4(), w = new T.Matrix4(); for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); w.multiplyMatrices(base, m4); put(geo || im.geometry, w, im.material); } };
      // no textures and no sun in these files: stronger flat colours, so roofs, stone, sheds, paving and planting read apart
      const PAL = new Map([[R.MAT.trav, 0xC6AB80], [R.MAT.white, 0xF3EFE6], [R.MAT.roof, 0x9D9B95], [R.MAT.coping, 0xEAE4D6], [R.MAT.fabric, 0xE2D6BC], [R.MAT.steel, 0x5E656C],
        [R.MAT.grass, 0x6F9B49], [R.MAT.sand, 0xE5D5AD], [R.MAT.pavP, 0xB8B4AC], [R.MAT.pavV, 0x7E7A74], [R.MAT.kerb, 0xB5B2AB], [R.MAT.floor, 0xDDD3BF], [R.MAT.rail, 0xD5E6EC], [R.MAT.granite, 0xD3CEC4]]);
      if (trees) [0x6E573F, 0x4B7632, 0x5C8A38].forEach((c, k) => trees.children[k] && PAL.set(trees.children[k].material, c));
      let rm = root.matrixWorld;
      if (snap) { const [a, b, tx, c, d, ty] = snap.m, w = snap.w, k = Math.hypot(a, b);
        // root-local (X = east, Y = up, Z = −north) → marker frame as AR Quick Look uses it: X to the right of the image, Y up the image, Z out of the image
        // (found on Amer's iPhone 20-Dec: with Y as the normal the model lay on its side)
        rm = new T.Matrix4().set(w * a, 0, -w * b, w * tx, -w * c, 0, w * d, -w * ty, 0, w * k, 0, 0, 0, 0, 0, 1); }
      for (const m of meshes) { const e = m.userData.e; if (!keep.has(e.g) || e.z[1] < -0.25) continue; put(m.geometry, rm, R.mat(e));
        const d = m.userData.det; if (d) { const dm = d.userData.own || d.material;
          if (d.isInstancedMesh) inst(d, rm);
          else if (Array.isArray(dm)) {      // 2.30.7: a detail drawn in several materials (waste bins and signs since 2.30.6) stopped the export: one part for each material
            const g0 = d.geometry.index ? d.geometry.toNonIndexed() : d.geometry, P0 = g0.attributes.position, N0 = g0.attributes.normal;
            if (P0 && N0) for (const gr of (g0.groups.length ? g0.groups : [{ start: 0, count: P0.count, materialIndex: 0 }])) { const sg = new T.BufferGeometry();
              sg.setAttribute('position', new T.BufferAttribute(P0.array.slice(gr.start * 3, (gr.start + gr.count) * 3), 3)); sg.setAttribute('normal', new T.BufferAttribute(N0.array.slice(gr.start * 3, (gr.start + gr.count) * 3), 3));
              put(sg, rm, dm[gr.materialIndex] || dm[0]); sg.dispose(); } }
          else put(d.geometry, rm, dm); } }
      // trees: low-polygon copies of the viewer's trees (30 triangles each), so the file stays light enough to build on a phone.
      // Palm crowns become closed shapes: these files have no double-sided surfaces, and an open crown would vanish from above.
      if (trees) { const lite = [new T.CylinderGeometry(0.12, 0.2, 1, 5, 1, true), new T.IcosahedronGeometry(1, 0), new T.IcosahedronGeometry(1, 0)];
        trees.children.forEach((im, k) => inst(im, rm, lite[k])); lite.forEach(g => g.dispose()); }
      props.children.forEach(im => inst(im, rm));
      const out = new T.Scene(); let tris = 0;
      for (const b of buf.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); tris += b.p.length / 9;
        const s = b.mat, glass = s === R.MAT.glass || s === R.MAT.glassC || s === R.MAT.glassOp;
        out.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: PAL.get(s) ?? s.userData.flat ?? (s.color ? s.color.getHex() : 0xcccccc), metalness: glass ? 0.85 : Math.min(0.6, s.metalness || 0), roughness: glass ? 0.12 : s.roughness ?? 0.85 }))); }
      out.updateMatrixWorld(true);
      if (kind === 'usdz') { const X = await libX('USDZExporter.js'); const u8 = await new X.USDZExporter().parse(out, snap ? { quickLookCompatible: true, ar: { anchoring: { type: 'image' }, planeAnchoring: { alignment: 'horizontal' }, image: { name: 'sheet.jpg', data: snap.img, widthCm: Math.round(snap.w * 1000) / 10 } } } : { quickLookCompatible: true }); return { blob: new Blob([u8], { type: 'model/vnd.usdz+zip' }), tris }; }
      const X = await libX('GLTFExporter.js'); const ab = await new Promise((res, rej) => new X.GLTFExporter().parse(out, res, rej, { binary: true }));
      return { blob: new Blob([ab], { type: 'model/gltf-binary' }), tris };
    }

    return {
      state, paint, A, range, iso, dn, views: VIEWS, canvas: renderer.domElement, phone,
      info: () => info, stats: () => stats, splitDir,
      setBaked(pack) { setBaked(pack); paint(); }, hasBaked: () => !!bakedG, setScenery,
      look(p, t) { setInside(false); camera.position.copy(wp(p)); controls.target.copy(wp(t)); controls.update(); draw(); },
      view(k, ms) { const v = VIEWS[k]; if (!v) return; if (state.inside) { setInside(false); paint(); } fly(wp(v.p), wp(v.t), ms ?? 1400, null, v.fov); },
      // 2.39.0: move to a set of objects
      focus(ids) { const b = new T.Box3(), q = new T.Box3(); for (const m of meshes) if (ids.has(m.userData.e.id)) { q.setFromObject(m); if (!q.isEmpty()) b.union(q); } if (b.isEmpty()) return 0; if (state.inside) { setInside(false); paint(); }
        const k = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()), r = Math.max(5, d.length() / 2), f = r / Math.tan(22 * Math.PI / 180) * (camera.aspect < 1 ? 1 / camera.aspect : 1); fly(k.clone().add(new T.Vector3(0.45, 0.72, 0.53).normalize().multiplyScalar(f)), k, 1200, null, 45); return ids.size; },
      tour(keys, opt) { const list = keys.filter(k => VIEWS[k]); let i = 0; opt = opt || {}; if (state.inside) { setInside(false); paint(); }
        const next = () => { if (i >= list.length) { opt.onDone && opt.onDone(); return; } const k = list[i++], v = VIEWS[k]; opt.onStep && opt.onStep(k);
          fly(wp(v.p), wp(v.t), opt.ms || 3600, () => { const s = performance.now(), hold = now => { if (now - s < (opt.hold || 900)) { render(); anim = requestAnimationFrame(hold); } else { anim = 0; next(); } }; anim = requestAnimationFrame(hold); }, v.fov); };
        next(); },
      stop: stopAnim, moving: () => !!anim,
      inside(on) { setInside(on); paint(); }, walk,
      turn(deg) { if (!state.inside) return; stopAnim(); const d = new T.Vector3().subVectors(controls.target, camera.position).applyAxisAngle(new T.Vector3(0, 1, 0), deg * Math.PI / 180); controls.target.copy(camera.position).add(d); controls.update(); paint(); },
      pos() { const q = root.worldToLocal(camera.position.clone()); return [+q.x.toFixed(2), +(-q.z).toFixed(2), +q.y.toFixed(2)]; },
      frame() { render(); },
      buildTo(d) { state.bdate = d; if (!(state.basis === 'split')) applyBuild(state.basis); render(); },
      // 2.31.0: camera coverage: one camera from above, all cameras, or the view of the camera itself
      cover(e) { if (state.inside) { setInside(false); paint(); } showCov([e]); const b = new T.Box2(); [...e.cov, [R.camAxis(e).cx, R.camAxis(e).cy]].forEach(p => b.expandByPoint(new T.Vector2(p[0], p[1]))); const q = b.getCenter(new T.Vector2()), w = b.getSize(new T.Vector2()).length(), h = Math.max(13, w * (phone ? 1.9 : 1.35)); fly(wp([q.x - h * 0.3, q.y + h * 0.12, h]), wp([q.x, q.y, 1]), 1200, null, 45); },
      coverAll() { if (state.inside) { setInside(false); paint(); } showCov(CAMS); fly(wp([-26, -14, phone ? 150 : 105]), wp([0, -14, 0]), 1400, null, 45); }, coverOff() { showCov(null); draw(); }, cams: CAMS,
      fromCam(e) { showCov(null); state.sel = null; const a = R.camAxis(e), y = (e.z[0] + e.z[1]) / 2, k = 0.35, x0 = a.cx + a.d.x * k, y0 = a.cy - a.d.z * k; if (state.inside) setInside(false); paint(); fly(wp([x0, y0, y - 0.1]), wp([x0 + a.d.x * 7, y0 - a.d.z * 7, y - 0.1 + a.d.y * 7]), 1400, () => paint(), 78); },
      exportFile,
      reset() { if (state.inside) { setInside(false); paint(); } stopAnim(); camera.position.copy(home.p); controls.target.copy(home.t); controls.update(); draw(); },
      top() { if (state.inside) { setInside(false); paint(); } stopAnim(); camera.position.set(c.x, c.y + sz * 1.5, c.z + 0.01); controls.target.copy(c); controls.update(); draw(); },
      dispose() { cancelAnimationFrame(raf); stopAnim(); if (pulseT) clearInterval(pulseT); ro.disconnect(); controls.dispose();
        meshes.forEach(m => { m.geometry.dispose(); m.userData.ln && m.userData.ln.geometry.dispose(); m.userData.det && m.userData.det.geometry.dispose(); }); if (scCards) scCards.children.forEach((c, i) => { c.geometry.dispose(); if (!i) { c.material.map && c.material.map.dispose(); c.material.dispose(); } }); if (scStands) scStands.children.forEach(c => { c.geometry.dispose(); c.material.dispose(); }); R.dispose(); renderer.dispose(); renderer.domElement.remove(); }
    };
  }

  window.Model3D = { mount, actAt, elAt, GROUPS, ORDER, AREAS, COL, lib, ARCH, MEP, LAYER };
})();
