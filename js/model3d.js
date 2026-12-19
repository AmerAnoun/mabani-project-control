/* 3D progress model – model elements coloured by P6 / site progress status.
   three.js r160 (MIT, js/vendor) is loaded only when the 3D tab opens. The model file itself is project data:
   it is kept in private storage (never in this repository) and is passed in by the app. */
(function () {
  const V = f => new URL('js/vendor/' + f, document.baseURI).href;
  let libP = null;
  const lib = () => libP || (libP = Promise.all([import(V('three.module.min.js')), import(V('OrbitControls.js'))])
    .then(([T, O]) => ({ T, OrbitControls: O.OrbitControls })).catch(e => { libP = null; throw e; }));

  const COL = { done: 0x2E7D5B, prog: 0x2F6DB5, late: 0xB3412E, ns: 0xFFFFFF, nl: 0xB9C0C9 };
  const GROUPS = { PIL: 'Piles', FDN: 'Pile caps & ground beams', GS: 'Ground floor slab', COL: 'Columns', RF: 'Roof slab', TR: 'Top roof slab', PAR: 'Parapets', MIN: 'Minaret', BLK: 'Blockwork',
    DW: 'Doors & windows', CLD: 'Stone cladding', WFN: 'Wall finishes', FLR: 'Floor finishes', CLG: 'False ceilings',
    HVC: 'HVAC', PLB: 'Plumbing & drainage', ELE: 'Electrical', FAL: 'Fire alarm', FFG: 'Fire fighting', LPS: 'Lightning protection',
    GRD: 'Site grading', PAV: 'Paving', KRB: 'Kerbs', LSC: 'Landscaping', SHD: 'Car sheds' };
  const ORDER = ['PIL', 'FDN', 'GS', 'COL', 'RF', 'TR', 'PAR', 'MIN', 'BLK', 'DW', 'CLD', 'WFN', 'FLR', 'CLG', 'HVC', 'PLB', 'ELE', 'FAL', 'FFG', 'LPS', 'GRD', 'PAV', 'KRB', 'LSC', 'SHD'];
  const ARCH = new Set(['DW', 'CLD', 'WFN', 'FLR', 'CLG']);   // 2.19.0 architecture layer
  const MEP = new Set(['HVC', 'PLB', 'ELE', 'FAL', 'FFG', 'LPS']);   // 2.20.0 MEP layer
  const LAYER = g => MEP.has(g) ? 'mep' : ARCH.has(g) ? 'arc' : 'str';
  const CONTEXT = { arc: new Set(['GS', 'RF', 'TR']), mep: new Set(['GS', 'RF', 'TR', 'BLK', 'COL', 'DW']) };   // shown faint as context
  const AREAS = { MSQ: 'Mosque', RES: 'Residence', EXT: 'External works' };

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

  async function mount(box, model, acts, o) {
    const { T, OrbitControls } = await lib();
    const t = o.t || (s => s), td = o.today;
    const A = {}; for (const a of acts) A[a.activity_id] = a;
    const W = () => Math.max(200, box.clientWidth), H = () => Math.max(240, box.clientHeight);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W(), H());
    renderer.setClearColor(0xEEF2F6);
    box.innerHTML = ''; box.appendChild(renderer.domElement);
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0x8a8f98, 1.15));
    const sun = new T.DirectionalLight(0xffffff, 1.1); sun.position.set(-60, 90, 40); scene.add(sun);
    const camera = new T.PerspectiveCamera(40, W() / H(), 0.5, 2000);
    const root = new T.Group(); root.rotation.y = Math.PI / 2 - (model.north || 0) * Math.PI / 180; scene.add(root);

    const M = {
      done: new T.MeshLambertMaterial({ color: COL.done }), prog: new T.MeshLambertMaterial({ color: COL.prog }),
      late: new T.MeshLambertMaterial({ color: COL.late }), nl: new T.MeshLambertMaterial({ color: COL.nl }),
      ns: new T.MeshLambertMaterial({ color: COL.ns, transparent: true, opacity: 0.16, depthWrite: false }),
      off: new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false }),
      sel: new T.MeshLambertMaterial({ color: 0xF2C200, emissive: 0x332800 })
    };
    const nsc = {}; const NSC = c => nsc[c] || (nsc[c] = new T.MeshLambertMaterial({ color: new T.Color(c), transparent: true, opacity: 0.38, depthWrite: false }));
    const lineM = new T.LineBasicMaterial({ color: 0x1d2a3a, transparent: true, opacity: 0.28 });
    const lineG = new T.LineBasicMaterial({ color: 0x4a5866, transparent: true, opacity: 0.13, depthWrite: false });
    const meshes = [];
    for (const e of model.el) {
      let g;
      const h = Math.max(0.02, e.z[1] - e.z[0]);
      if (e.c) { g = new T.CylinderGeometry(e.r, e.r, h, 12); g.translate(e.c[0], e.z[0] + h / 2, -e.c[1]); }
      else {
        const shp = (e.pp || [e.p]).map(pp => new T.Shape(pp.map(p => new T.Vector2(p[0], p[1]))));
        if (!e.pp) for (const hl of e.hl || []) shp[0].holes.push(new T.Path(hl.map(p => new T.Vector2(p[0], p[1]))));
        g = new T.ExtrudeGeometry(shp, { depth: h, bevelEnabled: false, curveSegments: 6 });
        g.rotateX(-Math.PI / 2); g.translate(0, e.z[0], 0);
      }
      const m = new T.Mesh(g, M.ns); m.userData.e = e;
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

    let raf = 0; const draw = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; renderer.render(scene, camera); }); };
    controls.addEventListener('change', draw);
    const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); draw(); });
    ro.observe(box);

    const state = { date: td, area: '', group: '', showNs: true, sel: null, layer: 'all' };
    function paint() {
      const cnt = {};
      for (const m of meshes) {
        const e = m.userData.e, s = elAt(e, A, state.date, td);
        m.userData.s = s;
        const inA = !state.area || e.a === state.area, inG = !state.group || e.g === state.group;
        const k = e.a + '|' + e.g; (cnt[k] = cnt[k] || { done: 0, prog: 0, late: 0, ns: 0, nl: 0, n: 0 })[s]++; cnt[k].n++;
        const ly = LAYER(e.g), own = state.layer === 'all' || state.layer === ly;
        const inL = own || (CONTEXT[state.layer] && CONTEXT[state.layer].has(e.g));
        let mat = s === 'ns' && e.col ? NSC(e.col) : M[s];   // not started: faint finish colour (2.21.0)
        if (!inA || !inG || !inL) mat = M.off;
        else if (s === 'ns' && !state.showNs) mat = M.off;
        else if (s === 'ns' && state.layer === 'all' && !state.group && (e.g === 'CLG' || e.g === 'WFN' || e.g === 'FLR' || ly === 'mep')) mat = M.off;   // keep the view readable
        else if (!own && s !== 'ns') mat = M.ns;   // other layers as faint context
        if (state.sel === m) mat = M.sel;
        m.material = mat;
        m.visible = !(mat === M.off && (e.g === 'GRD' || e.g === 'PAV' || e.g === 'LSC'));
        if (m.userData.ln) { m.userData.ln.visible = mat !== M.off && !(mat === M.ns && e.z[1] < -0.3); m.userData.ln.material = mat === M.ns ? lineG : lineM; }
      }
      draw();
      return cnt;
    }

    // tap an element → details
    const ray = new T.Raycaster(), v2 = new T.Vector2(); let down = null;
    renderer.domElement.addEventListener('pointerdown', ev => { down = [ev.clientX, ev.clientY]; });
    renderer.domElement.addEventListener('pointerup', ev => {
      if (!down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 6) return;
      const r = renderer.domElement.getBoundingClientRect();
      v2.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(meshes.filter(m => m.visible && m.material !== M.off), false)
        .find(h => h.object.material !== M.ns || state.showNs);
      const prefer = hit ? ray.intersectObjects(meshes.filter(m => m.visible && m.material !== M.off && m.material !== M.ns), false)[0] || hit : null;
      state.sel = prefer ? prefer.object : null; paint();
      o.onPick && o.onPick(state.sel ? state.sel.userData.e : null, state.sel ? state.sel.userData.s : null);
    });

    return {
      state, paint, A,
      reset() { camera.position.copy(home.p); controls.target.copy(home.t); controls.update(); draw(); },
      top() { camera.position.set(c.x, c.y + sz * 1.5, c.z + 0.01); controls.target.copy(c); controls.update(); draw(); },
      dispose() { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); meshes.forEach(m => { m.geometry.dispose(); m.userData.ln && m.userData.ln.geometry.dispose(); }); renderer.dispose(); renderer.domElement.remove(); }
    };
  }

  window.Model3D = { mount, actAt, elAt, GROUPS, ORDER, AREAS, COL, lib, ARCH, MEP, LAYER };
})();
