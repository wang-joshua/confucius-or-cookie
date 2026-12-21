/* world.js — the 3D voxel scenes (the restaurant and the philosopher's study).
   Everything is built from boxes in code, with no model files. One renderer and one fixed isometric camera. */
(function () {
 const fontsReady = document.fonts ? Promise.race([
    Promise.all([document.fonts.load('64px Ultra'), document.fonts.load('bold 30px "Courier Prime"'), document.fonts.load('62px "LXGW WenKai TC"', '千里之行始於足下道')]),
    new Promise((r) => setTimeout(r, 3000))]) : Promise.resolve();
 // wait for the fonts AND for every other script on the page to load, so their listeners are ready
 const domReady = new Promise((r) => (document.readyState === "loading" ? addEventListener("DOMContentLoaded", r, { once: true }) : r()));
 Promise.all([fontsReady.catch(() => {}), domReady]).then(safeInit, safeInit);
 // if the 3D view can't start (no WebGL, or three.js didn't load), the site still works from the list
 function safeInit() {
  if (window.WORLD) return;
  try { init(); }
  catch (err) {
    console.error("3D view could not start:", err);
    window.WORLD = {
      noGL: true, error: String(err && err.message || err).slice(0, 160), current: "restaurant", canPan: false,
      setScene(n) { this.current = n; }, pickAt() { return null; }, hover() {}, visited() {}, panBy() {},
      screenOf() { return { x: innerWidth / 2, y: innerHeight / 2 }; },
      ids: { restaurant: ["box", "table", "menu", "kitchen", "calendar", "cat", "register", "gumball", "bamboo", "painting"], study: ["shelf", "desk", "scroll", "pine", "legge", "vessel", "ox", "gate"] }
    };
    document.body.classList.add("no-gl");
    dispatchEvent(new Event("worldready"));
  }
 }
 function init() {
  if (typeof THREE === "undefined") throw new Error("three.js did not load");
  const canvas = document.getElementById("gl");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* ---------- helpers ---------- */
  const GEO = new THREE.BoxGeometry(1, 1, 1);
  const mats = {};
  const mat = (c) => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  function box(parent, x, y, z, w, h, d, c, o = {}) {
    const m = new THREE.Mesh(GEO, o.material || mat(c));
    m.scale.set(w, h, d);
    m.position.set(x + w / 2, y + h / 2, z + d / 2);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  // a flat textured plane facing +z ("z") or +x ("x")
  function plane(parent, tex, x, y, z, w, h, face = "z", o = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: !!o.transparent }));
    if (face === "z") m.position.set(x + w / 2, y + h / 2, z);
    else { m.rotation.y = Math.PI / 2; m.position.set(x, y + h / 2, z + w / 2); }
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }

  /* ---------- camera ---------- */
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
  const ISO = new THREE.Vector3(1, 0.86, 1).normalize();
  let focus = new THREE.Vector3(10, 3, 10), fitBox = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(20, 10, 20));
  function fitCamera() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.position.copy(focus).addScaledVector(ISO, 80);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    // project the room's corners into camera space and fit them with padding
    const inv = camera.matrixWorldInverse, pts = [];
    for (const x of [fitBox.min.x, fitBox.max.x]) for (const y of [fitBox.min.y, fitBox.max.y]) for (const z of [fitBox.min.z, fitBox.max.z]) pts.push(new THREE.Vector3(x, y, z).applyMatrix4(inv));
    const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
    const minY = Math.min(...pts.map((p) => p.y)), maxY = Math.max(...pts.map((p) => p.y));
    const padTop = h < 700 ? 0.16 : 0.12, pad = 0.06;
    let halfW = (maxX - minX) / 2 * (1 + pad * 2), halfH = (maxY - minY) / 2 * (1 + pad + padTop);
    const aspect = w / h;
    if (halfW / halfH > aspect) halfH = halfW / aspect; else halfW = halfH * aspect;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2 + (maxY - minY) * 0.02;
    // on narrow portrait screens, zoom in and let people drag to look around
    const zoom = aspect < 0.85 ? 1.8 : 1;
    const fullW = halfW, fullH = halfH;
    halfW /= zoom; halfH /= zoom;
    view = { cx, cy, halfW, halfH, maxX: Math.max(0, (maxX - minX) / 2 - halfW * 0.8), maxY: Math.max(0, fullH - halfH) * 0.7 };
    pan.x = Math.max(-view.maxX, Math.min(view.maxX, pan.x)); pan.y = Math.max(-view.maxY, Math.min(view.maxY, pan.y));
    applyView();
  }
  let view = null; const pan = { x: 0, y: 0 };
  function applyView() {
    camera.left = view.cx - view.halfW + pan.x; camera.right = view.cx + view.halfW + pan.x;
    camera.top = view.cy + view.halfH + pan.y; camera.bottom = view.cy - view.halfH + pan.y;
    camera.updateProjectionMatrix();
  }
  function panBy(dxPx, dyPx) {
    if (!view || (view.maxX === 0 && view.maxY === 0)) return;
    const k = (2 * view.halfW) / innerWidth;
    pan.x = Math.max(-view.maxX, Math.min(view.maxX, pan.x - dxPx * k));
    pan.y = Math.max(-view.maxY, Math.min(view.maxY, pan.y + dyPx * k));
    applyView();
  }

  /* ---------- lights (shared, added to each scene) ---------- */
  function addLights(scene, o) {
    scene.add(new THREE.HemisphereLight(o.sky, o.ground, o.hemi));
    const sun = new THREE.DirectionalLight(o.sun, o.sunI);
    sun.position.set(28, 42, 18);
    sun.target.position.set(10, 0, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 120 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    scene.add(sun, sun.target);
  }

  /* ---------- interactive objects ---------- */
  const pickables = { restaurant: [], study: [] };
  const markers = {};
  const markerMat = new THREE.MeshLambertMaterial({ color: 0xF2C14E, emissive: 0x7a5200 });
  const doneMat = new THREE.MeshLambertMaterial({ color: 0xC9C4B8, emissive: 0x222222 });
  function interactive(room, id, g, markerAt) {
    g.userData.id = id;
    g.traverse((m) => { if (m.isMesh) m.userData.pickId = id; });
    pickables[room].push(g);
    // a floating paper-slip marker
    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.08), markerMat);
    mk.position.copy(markerAt); mk.userData.base = markerAt.y; mk.castShadow = false;
    g.parent.add(mk);
    markers[id] = mk;
  }

  /* ======================= ROOM 1: THE RESTAURANT ======================= */
  const R = new THREE.Scene();
  R.background = new THREE.Color(0x24324A);
  addLights(R, { sky: 0xfff4e2, ground: 0x4a3a32, hemi: 0.82, sun: 0xffe7c4, sunI: 0.72 });
  (function buildRestaurant() {
    // floor slab and checker tiles
    box(R, -1, -1.4, -1, 21, 1.4, 21, 0x7A2A1F);
    box(R, -1, -0.02, -1, 21, 0.04, 21, 0x5c1f18, { cast: false });
    const checker = canvasTex(512, 512, (x, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? "#23201D" : "#ECE9E0"; x.fillRect(i * 64, j * 64, 64, 64); } });
    checker.wrapS = checker.wrapT = THREE.RepeatWrapping; checker.repeat.set(2.5, 2.5); checker.magFilter = THREE.NearestFilter;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ map: checker }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(10, 0.03, 10); fl.receiveShadow = true; R.add(fl);
    // walls: red wainscot, jade plaster, gold trim, dark caps
    box(R, -1, 0, -1, 21, 3, 1, 0x9B1B1E); box(R, -1, 3, -1, 21, 6.5, 1, 0xC7DCCB); box(R, -1, 9.5, -1, 21, 0.4, 1, 0x3A1512);
    box(R, -1, 0, 0, 1, 3, 20, 0x9B1B1E); box(R, -1, 3, 0, 1, 6.5, 20, 0xBFD5C3); box(R, -1, 9.5, 0, 1, 0.4, 20, 0x3A1512);
    box(R, 0, 2.85, 0, 20, 0.3, 0.14, 0xD9A93A); box(R, 0, 2.85, 0, 0.14, 0.3, 20, 0xD9A93A);
    // restaurant sign on the back wall
    const sign = canvasTex(1024, 192, (x, w, h) => { x.fillStyle = "#9B1B1E"; x.fillRect(0, 0, w, h); x.strokeStyle = "#E8B23A"; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = "#F2C14E"; x.font = "92px Ultra, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("GOLDEN LUCKY", w / 2, h / 2 + 6); });
    plane(R, sign, 1.2, 8.1, 0.05, 6.4, 1.2, "z");

    /* history wall: framed photos + red calendar */
    const hist = group(R);
    const photo = (label, sub, tone) => canvasTex(256, 200, (x, w, h) => {
      x.fillStyle = tone; x.fillRect(0, 0, w, h);
      x.fillStyle = "rgba(0,0,0,.18)"; for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      x.fillStyle = "#1b1a17"; x.font = "bold 46px 'Courier Prime', monospace"; x.textAlign = "center"; x.fillText(label, w / 2, h / 2 + 4);
      x.font = "22px 'Courier Prime', monospace"; x.fillText(sub, w / 2, h / 2 + 40);
    });
    [[1.0, 5.6, "1878", "Kyoto", "#D9C9A6"], [3.1, 6.3, "1906", "San Francisco", "#CDBE9C"], [5.2, 5.4, "1942", "Incarceration", "#B9B3A6"], [3.0, 4.0, "1983", "Mock trial", "#D3C7AE"]].forEach(([x, y, a, b, tone]) => {
      box(hist, x - 0.12, y - 0.12, 0, 1.94, 1.64, 0.14, 0x2A1E17);
      plane(hist, photo(a, b, tone), x, y, 0.16, 1.7, 1.4, "z");
    });
    box(hist, 5.6, 3.6, 0, 1.4, 1.6, 0.14, 0xC4161C);
    const cal = canvasTex(160, 180, (x, w, h) => { x.fillStyle = "#C4161C"; x.fillRect(0, 0, w, h); x.fillStyle = "#F7E7B4"; x.fillRect(14, 46, w - 28, h - 60); x.fillStyle = "#C4161C"; x.font = "bold 72px 'Courier Prime', monospace"; x.textAlign = "center"; x.fillText("42", w / 2, 140); x.fillStyle = "#F2C14E"; x.font = "bold 26px 'Courier Prime'"; x.fillText("FEB 19", w / 2, 34); });
    plane(hist, cal, 5.65, 3.65, 0.16, 1.3, 1.5, "z");
    interactive("restaurant", "calendar", hist, new THREE.Vector3(4.1, 8.0, 0.8));

    /* menu board above the counter */
    const menuG = group(R);
    box(menuG, 8.7, 4.7, 0, 10.6, 3.2, 0.3, 0x1E1A18);
    const menuTex = canvasTex(1024, 300, (x, w, h) => {
      x.fillStyle = "#14110F"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#F2C14E"; x.font = "64px Ultra, serif"; x.textAlign = "left"; x.fillText("MENU", 34, 80);
      x.font = "bold 30px 'Courier Prime', monospace"; x.fillStyle = "#F4EFE4";
      const items = [["1. The \"You\" Special", "79"], ["2. Fried Futures (\"will\")", "19.5"], ["3. Success Combo", "6.5"], ["4. Missing: Virtue", "0.9"], ["5. Missing: Government", "0.0"]];
      items.forEach(([a, b], i) => { x.fillText(a, 40 + (i > 2 ? 500 : 0), 140 + (i % 3) * 52 + (i > 2 ? 0 : 0)); x.fillStyle = "#F2C14E"; x.fillText(b, 400 + (i > 2 ? 500 : 0), 140 + (i % 3) * 52); x.fillStyle = "#F4EFE4"; });
      x.fillStyle = "#E4604B"; x.font = "italic 24px 'Courier Prime'"; x.fillText("per 1,000 words, vs. the Analects & Daodejing", 520, 80);
    });
    plane(menuG, menuTex, 8.9, 4.9, 0.32, 10.2, 2.8, "z");
    interactive("restaurant", "menu", menuG, new THREE.Vector3(14, 8.5, 0.8));

    /* counter */
    box(R, 8.6, 0, 0.6, 10.8, 3.1, 2.6, 0xA3161C); box(R, 8.6, 0.3, 3.15, 10.8, 0.2, 0.1, 0xD9A93A); box(R, 8.6, 2.6, 3.15, 10.8, 0.2, 0.1, 0xD9A93A);
    box(R, 8.4, 3.1, 0.4, 11.2, 0.35, 3.1, 0x1E1A18);

    /* register */
    const reg = group(R);
    box(reg, 16.1, 3.45, 1.0, 2.2, 0.7, 1.8, 0x3B3F45); box(reg, 16.3, 4.15, 1.1, 1.8, 0.45, 1.2, 0x2E3136);
    box(reg, 16.4, 4.6, 1.3, 1.6, 0.9, 0.18, 0x2E3136); box(reg, 16.5, 4.7, 1.5, 1.4, 0.7, 0.04, 0x7FD1AE, { cast: false });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(reg, 16.45 + i * 0.5, 4.17, 2.0 + j * 0.0, 0.36, 0.12, 0.3, 0xE8E4DA);
    box(reg, 16.4, 3.5, 2.8, 1.6, 0.4, 0.06, 0x24272B);
    const rcp = box(reg, 18.4, 3.45, 1.4, 0.5, 0.06, 1.6, 0xFBFBF6);
    interactive("restaurant", "register", reg, new THREE.Vector3(17.2, 6.3, 1.9));

    /* maneki-neko with a waving paw */
    const cat = group(R, 13.2, 3.45, 1.4);
    const W = 0xF6F4EE, RED = 0xC4161C, GOLD = 0xE8B23A, BLK = 0x1b1a17;
    box(cat, 0, 0, 0, 1.4, 1.1, 1.2, W); box(cat, 0.05, 1.1, 0.05, 1.3, 1.05, 1.1, W);
    box(cat, 0.05, 2.15, 0.25, 0.35, 0.35, 0.5, W); box(cat, 0.95, 2.15, 0.25, 0.35, 0.35, 0.5, W);
    box(cat, 0.12, 2.18, 0.6, 0.2, 0.22, 0.17, 0xF2A7A0); box(cat, 1.02, 2.18, 0.6, 0.2, 0.22, 0.17, 0xF2A7A0);
    box(cat, 0.3, 1.6, 1.16, 0.2, 0.12, 0.02, BLK); box(cat, 0.85, 1.6, 1.16, 0.2, 0.12, 0.02, BLK); box(cat, 0.62, 1.38, 1.16, 0.16, 0.1, 0.02, 0xE8857C);
    box(cat, 0, 1.0, 0, 1.4, 0.16, 1.24, RED); box(cat, 0.58, 0.84, 1.2, 0.26, 0.26, 0.1, GOLD);
    box(cat, 0.3, 0.2, 1.18, 0.8, 0.55, 0.08, GOLD);
    const arm = group(cat, 1.42, 1.05, 0.62); box(arm, 0, 0, -0.24, 0.38, 1.05, 0.48, W); box(arm, 0, 0.95, -0.24, 0.38, 0.22, 0.48, 0xF2A7A0);
    cat.userData.arm = arm;
    box(cat, -0.1, 0.0, -0.1, 0.25, 0.25, 0.6, W);
    interactive("restaurant", "cat", cat, new THREE.Vector3(13.9, 7.0, 2.0));
    R.userData.cat = cat;

    /* the giant takeout box (the quiz) */
    const tb = group(R, 9.4, 3.45, 0.9);
    box(tb, 0, 0, 0, 2.6, 2.2, 2.2, 0xFBFAF6); box(tb, -0.1, 2.2, -0.1, 2.8, 0.25, 2.4, 0xECE9E1);
    const flap1 = box(tb, 0, 2.4, 0.1, 2.6, 0.12, 1.0, 0xECE9E1); flap1.rotation.x = -0.7; flap1.position.set(1.3, 2.75, 0.1);
    const flap2 = box(tb, 0, 2.4, 1.1, 2.6, 0.12, 1.0, 0xECE9E1); flap2.rotation.x = 0.7; flap2.position.set(1.3, 2.75, 2.1);
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; box(tb, 1.25 + Math.cos(a) * 1.05, 2.45 + Math.sin(a) * 1.0, 1.05, 0.1, 0.1, 0.1, 0xB9BDC2); }
    [[0.5, 2.3, 0.7], [1.2, 2.45, 1.0], [1.7, 2.3, 0.6]].forEach(([x, y, z]) => { box(tb, x, y, z, 0.7, 0.4, 0.5, 0xD69C45); box(tb, x + 0.1, y + 0.38, z + 0.05, 0.5, 0.12, 0.4, 0xEDC277); });
    const pag = canvasTex(256, 220, (x, w, h) => { x.fillStyle = "#FBFAF6"; x.fillRect(0, 0, w, h); x.fillStyle = "#B5161E"; const c = w / 2;
      x.fillRect(c - 40, 150, 80, 8); x.fillRect(c - 28, 120, 56, 30); x.beginPath(); x.moveTo(c - 52, 122); x.quadraticCurveTo(c, 100, c + 52, 122); x.fill();
      x.fillRect(c - 20, 86, 40, 20); x.beginPath(); x.moveTo(c - 36, 90); x.quadraticCurveTo(c, 70, c + 36, 90); x.fill(); x.fillRect(c - 10, 58, 20, 18); x.beginPath(); x.moveTo(c - 24, 62); x.quadraticCurveTo(c, 46, c + 24, 62); x.fill();
      x.font = "28px Ultra, serif"; x.textAlign = "center"; x.fillText("THANK YOU", c, 198); });
    plane(tb, pag, 0.15, 0.15, 2.21, 2.3, 1.95, "z");
    plane(tb, pag, 2.61, 0.15, 0.1, 2.0, 1.95, "x");
    tb.scale.setScalar(0.62); tb.position.set(8.9, 3.45, 1.45);
    interactive("restaurant", "box", tb, new THREE.Vector3(9.7, 6.1, 2.2));
    R.userData.box = tb;

    /* kitchen door on the left wall */
    const kd = group(R);
    box(kd, 0, 0, 1.6, 0.25, 6.2, 3.6, 0x3A1512); box(kd, 0.05, 0, 1.8, 0.3, 5.9, 3.2, 0x7A1E1E);
    box(kd, 0.3, 3.6, 2.85, 0.08, 1.1, 1.1, 0xA9D8E6, { cast: false });
    box(kd, 0.3, 2.6, 2.0, 0.1, 0.2, 0.8, 0xD9A93A);
    const ks = canvasTex(512, 128, (x, w, h) => { x.fillStyle = "#1E1A18"; x.fillRect(0, 0, w, h); x.fillStyle = "#F2C14E"; x.font = "64px Ultra, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("KITCHEN", w / 2, h / 2 + 4); });
    plane(kd, ks, 0.06, 6.5, 1.8, 3.2, 0.8, "x");
    interactive("restaurant", "kitchen", kd, new THREE.Vector3(0.9, 8.1, 3.4));

    /* the painting (portal) on the left wall */
    const pt = group(R);
    box(pt, 0, 3.9, 7.4, 0.3, 4.4, 8.2, 0x2A1E17);
    const land = canvasTex(820, 440, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#EEE7D6"); g.addColorStop(1, "#D9CFB8"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const ridge = (y0, amp, col, seed) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y0 - Math.abs(Math.sin(i / 90 + seed)) * amp - Math.sin(i / 23 + seed * 3) * amp * 0.12); x.lineTo(w, h); x.fill(); };
      ridge(250, 150, "rgba(90,100,98,.35)", 1); ridge(300, 120, "rgba(60,70,68,.55)", 2.2); ridge(370, 90, "rgba(30,34,33,.8)", 4);
      x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(0, 280, w, 26);
      x.strokeStyle = "#2b2a26"; x.lineWidth = 9; x.beginPath(); x.moveTo(640, 440); x.lineTo(650, 260); x.stroke();
      x.fillStyle = "#2f3d33"; [[620, 270, 70], [660, 240, 60], [600, 300, 55], [690, 285, 50]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b, r, r * 0.35, -0.1, 0, Math.PI * 2); x.fill(); });
      x.fillStyle = "#B8321E"; x.fillRect(60, 360, 40, 40); x.fillStyle = "#F3E9D2"; x.font = "30px 'LXGW WenKai TC', serif"; x.fillText("道", 64, 392);
    });
    plane(pt, land, 0.32, 4.1, 7.6, 7.8, 4.0, "x");
    R.userData.landImg = land.image.toDataURL("image/png");
    interactive("restaurant", "painting", pt, new THREE.Vector3(0.9, 9.2, 11.5));

    /* lucky bamboo (clickable) */
    const bb = group(R);
    box(bb, 18.8, 0, 5.0, 0.9, 0.9, 0.9, 0x2E5E4E); box(bb, 18.7, 0.85, 4.9, 1.1, 0.12, 1.1, 0x244A3D);
    [[19.0, 5.2, 3.2], [19.3, 5.4, 2.6], [19.1, 5.6, 3.8]].forEach(([x, z, h]) => { box(bb, x, 0.9, z, 0.14, h, 0.14, 0x6E9B3E); box(bb, x - 0.2, 0.9 + h - 0.4, z - 0.1, 0.5, 0.3, 0.3, 0x5D8C35); box(bb, x - 0.02, 0.9 + h * 0.45, z - 0.02, 0.18, 0.08, 0.18, 0x55803A); });
    box(bb, 18.85, 0.4, 5.9, 0.8, 0.3, 0.02, 0xD42A20, { cast: false });
    interactive("restaurant", "bamboo", bb, new THREE.Vector3(19.2, 6.0, 5.4));

    /* red gumball fortune machine, next to the painting */
    const gm = group(R, 1.5, 0, 17.4);
    const GR = 0xC4161C, GRD = 0x8E1015, SIL = 0xC9CDD2;
    box(gm, -0.9, 0, -0.9, 1.8, 0.35, 1.8, GRD); box(gm, -0.3, 0.35, -0.3, 0.6, 2.0, 0.6, GR);
    box(gm, -0.8, 2.35, -0.8, 1.6, 1.5, 1.6, GR); box(gm, -0.85, 3.85, -0.85, 1.7, 0.18, 1.7, SIL);
    box(gm, 0.8, 2.95, -0.35, 0.06, 0.7, 0.7, SIL); box(gm, 0.86, 3.12, -0.15, 0.22, 0.3, 0.3, 0x8A8F96);
    box(gm, 0.8, 2.45, -0.32, 0.2, 0.36, 0.64, 0x2a1e17); box(gm, 0.8, 2.42, -0.36, 0.26, 0.06, 0.72, SIL);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.08, 28, 20), new THREE.MeshPhongMaterial({ color: 0xE8F2FF, transparent: true, opacity: 0.3, shininess: 120, specular: 0xffffff, depthWrite: false }));
    glass.position.set(0, 5.0, 0); gm.add(glass);
    const ballGeo = new THREE.SphereGeometry(0.21, 12, 10), ballCols = [0xE53935, 0xF2C14E, 0x2A6FDB, 0x3BA55D, 0xF6F4EE, 0xF08A24];
    let bi = 0;
    for (let y = -0.85; y <= 0.15; y += 0.36) for (let x = -0.8; x <= 0.8; x += 0.38) for (let z = -0.8; z <= 0.8; z += 0.38) {
      if (x * x + y * y + z * z > 0.72) continue;
      const m = new THREE.Mesh(ballGeo, mat(ballCols[bi++ % ballCols.length])); m.position.set(x + (bi % 3) * 0.04, 5.0 + y, z); m.castShadow = true; gm.add(m);
    }
    box(gm, -0.42, 6.02, -0.42, 0.84, 0.28, 0.84, GR); box(gm, -0.12, 6.3, -0.12, 0.24, 0.2, 0.24, SIL);
    interactive("restaurant", "gumball", gm, new THREE.Vector3(1.6, 7.9, 17.4));
    R.userData.gumball = gm;

    /* the philosophers' table */
    const tbl = group(R);
    box(tbl, 10.0, 2.0, 9.4, 5.0, 0.3, 6.0, 0xF2EEE5); box(tbl, 9.4, 2.0, 10.0, 6.2, 0.3, 4.8, 0xF2EEE5);
    box(tbl, 9.35, 1.6, 9.95, 6.3, 0.45, 4.9, 0xB5161E, { cast: false }); box(tbl, 9.95, 1.6, 9.35, 5.1, 0.45, 6.1, 0xB5161E, { cast: false });
    box(tbl, 12.1, 0, 12.0, 0.8, 2.0, 0.8, 0x2a1e17); box(tbl, 11.2, 0, 11.1, 2.6, 0.2, 2.6, 0x2a1e17);
    // food: takeout boxes, bowls, plate of cookies, teapot
    const mini = (x, z) => { box(tbl, x, 2.3, z, 0.8, 0.8, 0.7, 0xFBFAF6); box(tbl, x + 0.1, 2.5, z + 0.7, 0.6, 0.35, 0.02, 0xB5161E, { cast: false }); box(tbl, x + 0.35, 3.1, z + 0.1, 0.1, 0.4, 0.5, 0xB9BDC2, { cast: false }); };
    mini(12.6, 10.4); mini(11.0, 13.6);
    box(tbl, 10.6, 2.3, 11.6, 0.9, 0.35, 0.9, 0x2A6F97); box(tbl, 13.4, 2.3, 13.4, 0.9, 0.35, 0.9, 0x2A6F97);
    box(tbl, 10.7, 2.62, 11.7, 0.7, 0.06, 0.7, 0xF4EFE4, { cast: false }); box(tbl, 13.5, 2.62, 13.5, 0.7, 0.06, 0.7, 0xF4EFE4, { cast: false });
    box(tbl, 12.0, 2.3, 12.6, 1.4, 0.1, 1.4, 0xFBFBF6); box(tbl, 12.2, 2.4, 12.8, 0.5, 0.3, 0.35, 0xD69C45); box(tbl, 12.75, 2.4, 13.1, 0.5, 0.3, 0.35, 0xD69C45);
    box(tbl, 14.0, 2.3, 11.0, 0.8, 0.7, 0.8, 0x2F5F55); box(tbl, 14.15, 3.0, 11.15, 0.5, 0.2, 0.5, 0x2F5F55); box(tbl, 14.8, 2.5, 11.3, 0.4, 0.12, 0.12, 0x2F5F55);
    // chopsticks
    box(tbl, 10.4, 2.35, 12.7, 1.1, 0.05, 0.06, 0x2a1e17, { cast: false }); box(tbl, 13.2, 2.35, 12.4, 0.06, 0.05, 1.1, 0x2a1e17, { cast: false });

    // a seated person, facing +z by default
    function person(o) {
      const p = group(tbl, o.x, 0, o.z); p.rotation.y = o.rot;
      const SK = 0xE6BD94;
      // stool
      box(p, -0.8, 0, -0.9, 1.6, 1.2, 1.6, 0x5a2e1c);
      // legs and robe
      box(p, -0.75, 1.2, -0.4, 1.5, 0.7, 1.8, o.robe); box(p, -0.7, 0, 0.9, 0.6, 1.3, 0.5, o.robe); box(p, 0.1, 0, 0.9, 0.6, 1.3, 0.5, o.robe);
      box(p, -0.7, 0, 1.3, 0.6, 0.2, 0.3, 0x1b1a17); box(p, 0.1, 0, 1.3, 0.6, 0.2, 0.3, 0x1b1a17);
      box(p, -0.8, 1.8, -0.55, 1.6, 2.0, 1.1, o.robe); box(p, -0.35, 2.4, 0.5, 0.7, 1.3, 0.08, o.trim);
      box(p, -0.85, 3.55, -0.5, 1.7, 0.3, 1.0, o.trim);
      // arms reaching toward the table
      box(p, -1.15, 2.4, -0.2, 0.45, 1.3, 0.7, o.robe); box(p, 0.7, 2.4, -0.2, 0.45, 1.3, 0.7, o.robe);
      box(p, -1.1, 2.3, 0.4, 0.45, 0.45, 1.2, o.robe); box(p, 0.7, 2.3, 0.4, 0.45, 0.45, 1.2, o.robe);
      box(p, -1.05, 2.35, 1.5, 0.35, 0.35, 0.35, SK); box(p, 0.75, 2.35, 1.5, 0.35, 0.35, 0.35, SK);
      // head
      box(p, -0.6, 3.85, -0.45, 1.2, 1.25, 1.1, SK);
      box(p, -0.38, 4.5, 0.66, 0.2, 0.14, 0.02, 0x1b1a17); box(p, 0.18, 4.5, 0.66, 0.2, 0.14, 0.02, 0x1b1a17);
      box(p, -0.45, 4.7, 0.66, 0.32, 0.08, 0.03, o.brow); box(p, 0.13, 4.7, 0.66, 0.32, 0.08, 0.03, o.brow);
      // beard and mustache
      box(p, -0.5, 3.2, 0.5, 1.0, 0.9, 0.25, o.beard); box(p, -0.32, 2.6, 0.55, 0.64, 0.7, 0.2, o.beard);
      box(p, -0.5, 4.08, 0.62, 1.0, 0.14, 0.08, o.beard);
      o.hair(p);
      return p;
    }
    const kong = person({ x: 8.3, z: 12.6, rot: Math.PI / 2, robe: 0x2C3A63, trim: 0xC9A04A, beard: 0x1f1b18, brow: 0x1f1b18,
      hair: (p) => { box(p, -0.65, 5.1, -0.5, 1.3, 0.25, 1.2, 0x1f1b18); box(p, -0.25, 5.35, -0.3, 0.5, 0.55, 0.7, 0x1f1b18); box(p, -0.55, 5.6, -0.15, 1.1, 0.12, 0.4, 0x1f1b18); box(p, -0.65, 4.0, -0.5, 1.3, 1.1, 0.25, 0x1f1b18); } });
    const lao = person({ x: 12.4, z: 8.2, rot: 0, robe: 0xD9D4C7, trim: 0x8C7A52, beard: 0xF5F3EE, brow: 0xF5F3EE,
      hair: (p) => { box(p, -0.65, 4.0, -0.5, 1.3, 1.0, 0.25, 0xF5F3EE); box(p, -0.25, 5.05, -0.3, 0.5, 0.4, 0.5, 0xF5F3EE); box(p, -0.12, 5.45, -0.17, 0.24, 0.12, 0.24, 0x6b5a3a); } });
    // staff leaning on the table
    box(tbl, 13.8, 0, 8.3, 0.14, 5.2, 0.14, 0x6b4a2a);
    interactive("restaurant", "table", tbl, new THREE.Vector3(11.9, 6.1, 11.9));
    R.userData.people = [kong, lao];
  })();

  /* ======================= ROOM 2: THE PHILOSOPHER'S STUDY ======================= */
  const S = new THREE.Scene();
  S.background = new THREE.Color(0xC9CDBF);
  S.fog = new THREE.Fog(0xC9CDBF, 120, 200);
  addLights(S, { sky: 0xf3f1e8, ground: 0x5e5446, hemi: 0.85, sun: 0xfff1d8, sunI: 0.62 });
  (function buildStudy() {
    box(S, -1, -1.4, -1, 21, 1.4, 21, 0x4B3527);
    const planks = canvasTex(512, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? "#7A5638" : "#6E4C31"; x.fillRect(0, i * 32, w, 32); x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(0, i * 32, w, 2); x.fillRect(((i * 137) % 400) + 40, i * 32, 2, 32); } });
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(1, 1.3);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ map: planks })); fl.rotation.x = -Math.PI / 2; fl.position.set(10, 0.03, 10); fl.receiveShadow = true; S.add(fl);
    // plaster walls with dark timber frame
    box(S, -1, 0, -1, 21, 9.5, 1, 0xE3DED2); box(S, -1, 0, 0, 1, 9.5, 20, 0xDAD5C8);
    box(S, -1, 9.5, -1, 21, 0.5, 1, 0x2E2119); box(S, -1, 9.5, 0, 1, 0.5, 20, 0x2E2119);
    box(S, 0, 0, 0, 20, 0.5, 0.15, 0x2E2119); box(S, 0, 0, 0, 0.15, 0.5, 20, 0x2E2119);
    [0, 10, 19.6].forEach((x) => box(S, x, 0, 0, 0.4, 9.5, 0.3, 0x2E2119));
    [0, 19.6].forEach((z) => box(S, 0, 0, z, 0.3, 9.5, 0.4, 0x2E2119));
    box(S, 0, 8.6, 0, 20, 0.35, 0.3, 0x2E2119); box(S, 0, 8.6, 0, 0.3, 0.35, 20, 0x2E2119);

    /* bamboo slip library */
    const sh = group(S);
    // open shelving: back panel, two sides, top
    box(sh, 1.0, 0, 0.2, 7.6, 7.4, 0.3, 0x2A1E17);
    box(sh, 1.0, 0, 0.2, 0.25, 7.4, 1.9, 0x3B2A1F); box(sh, 8.35, 0, 0.2, 0.25, 7.4, 1.9, 0x3B2A1F);
    box(sh, 0.9, 7.4, 0.1, 7.8, 0.3, 2.1, 0x3B2A1F);
    for (let r = 0; r < 4; r++) {
      box(sh, 1.2, 0.4 + r * 1.75, 0.5, 7.2, 0.15, 1.6, 0x3B2A1F);
      for (let i = 0; i < 6; i++) {
        const x = 1.4 + i * 1.15, y = 0.55 + r * 1.75;
        if ((r * 6 + i) % 5 === 3) { box(sh, x, y, 0.8, 0.95, 0.5, 1.1, 0xCDBE93); box(sh, x + 0.4, y, 0.78, 0.12, 0.52, 1.14, 0x6E5B34, { cast: false }); }
        else { box(sh, x, y, 0.7, 0.9, 1.2, 1.0, i % 2 ? 0xCDBE93 : 0xC2B184); box(sh, x - 0.02, y + 0.3, 0.68, 0.94, 0.1, 1.04, 0x6E5B34, { cast: false }); box(sh, x - 0.02, y + 0.8, 0.68, 0.94, 0.1, 1.04, 0x6E5B34, { cast: false }); }
      }
    }
    interactive("study", "shelf", sh, new THREE.Vector3(4.8, 8.6, 1.6));

    /* hanging scroll with calligraphy */
    const sc = group(S);
    box(sc, 11.2, 8.0, 0.1, 3.0, 0.2, 0.25, 0x2A1E17); box(sc, 11.2, 2.4, 0.1, 3.0, 0.2, 0.25, 0x2A1E17);
    const cal = canvasTex(256, 600, (x, w, h) => {
      x.fillStyle = "#F3EBD9"; x.fillRect(0, 0, w, h); x.strokeStyle = "#9E8A57"; x.lineWidth = 8; x.strokeRect(18, 18, w - 36, h - 36);
      x.fillStyle = "#1E1B17"; x.font = "62px 'LXGW WenKai TC', serif"; x.textAlign = "center";
      "千里之行始於足下".split("").forEach((c, i) => x.fillText(c, i < 4 ? 168 : 88, 110 + (i % 4) * 118));
      x.fillStyle = "#B8321E"; x.fillRect(66, 520, 42, 42);
    });
    plane(sc, cal, 11.4, 2.6, 0.16, 2.6, 5.4, "z");
    interactive("study", "scroll", sc, new THREE.Vector3(12.7, 9.0, 0.9));

    /* moon gate (exit) */
    const gt = group(S);
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; box(gt, 16.6 + Math.cos(a) * 2.2, 4.0 + Math.sin(a) * 2.6, 0.05, 0.6, 0.6, 0.5, 0x2E2119); }
    const door = canvasTex(256, 320, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 170); g.addColorStop(0, "#FFF4DA"); g.addColorStop(1, "#E7A55C"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(181,22,30,.85)"; x.fillRect(w / 2 - 30, h - 120, 60, 70); });
    const dm = plane(gt, door, 14.8, 1.5, 0.06, 4.4, 5.0, "z"); dm.material.emissive = new THREE.Color(0x553311);
    interactive("study", "gate", gt, new THREE.Vector3(17.1, 8.3, 0.9));

    /* moon window + pine on the left wall */
    const win = canvasTex(400, 400, (x, w, h) => {
      x.fillStyle = "#2E2119"; x.fillRect(0, 0, w, h);
      x.save(); x.beginPath(); x.arc(w / 2, h / 2, 170, 0, Math.PI * 2); x.clip();
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#E9EEE6"); g.addColorStop(1, "#C3CDBF"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = "rgba(60,72,66,.55)"; x.beginPath(); x.moveTo(0, 300); for (let i = 0; i <= w; i += 10) x.lineTo(i, 250 - Math.abs(Math.sin(i / 60)) * 90); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.restore(); x.strokeStyle = "#5a4330"; x.lineWidth = 6; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(30 + i * 57, 30); x.lineTo(30 + i * 57, 370); x.stroke(); }
    });
    plane(S, win, 0.06, 3.2, 5.0, 5.0, 5.0, "x");
    /* potted pine under the moon window */
    const pn = group(S, 0, 0, -3);
    box(pn, 1.0, 0, 9.6, 1.8, 1.1, 1.8, 0x4A5F6E); box(pn, 0.9, 1.1, 9.5, 2.0, 0.2, 2.0, 0x3B4E5C);
    box(pn, 1.7, 1.3, 10.3, 0.3, 2.6, 0.3, 0x4a3426); box(pn, 1.9, 3.5, 10.4, 0.25, 0.25, 1.2, 0x4a3426); box(pn, 1.2, 2.6, 10.3, 0.6, 0.22, 0.22, 0x4a3426);
    [[0.4, 3.6, 10.6, 2.0], [1.4, 3.9, 10.9, 1.9], [0.6, 2.6, 9.6, 1.6], [1.6, 4.5, 10.0, 1.5]].forEach(([x, y, z, sz]) => { box(pn, x, y, z, sz, 0.55, sz * 0.9, 0x2F4B37); box(pn, x + 0.2, y + 0.45, z + 0.15, sz - 0.4, 0.35, sz * 0.6, 0x3D5E45); });
    interactive("study", "pine", pn, new THREE.Vector3(1.8, 6.6, 7.6));

    /* a woven rug that anchors the room */
    box(S, 5.5, 0.04, 8.0, 9.0, 0.06, 7.0, 0x8E3B2C, { cast: false }); box(S, 5.8, 0.06, 8.3, 8.4, 0.05, 6.4, 0xB04A36, { cast: false });
    box(S, 6.4, 0.08, 8.9, 7.2, 0.04, 5.2, 0x9C4030, { cast: false });

    /* low writing desk with brush and ink, centered on the rug */
    const dk = group(S, 0, 0, -0.4);
    box(dk, 7.5, 1.3, 9.8, 5.0, 0.3, 2.6, 0x3B2A1F);
    [[7.6, 9.9], [12.2, 9.9], [7.6, 12.1], [12.2, 12.1]].forEach(([x, z]) => box(dk, x, 0.1, z, 0.3, 1.2, 0.3, 0x2E2119));
    box(dk, 8.2, 1.6, 10.2, 2.2, 0.04, 1.6, 0xF6F1E3, { cast: false });
    box(dk, 10.9, 1.6, 10.3, 0.9, 0.18, 1.2, 0x1E1C1A); box(dk, 11.0, 1.7, 10.4, 0.5, 0.06, 0.5, 0x0c0b0a, { cast: false });
    box(dk, 9.0, 1.75, 10.9, 1.8, 0.08, 0.08, 0x8a6a3f); box(dk, 8.8, 1.72, 10.9, 0.25, 0.12, 0.12, 0x1b1a17);
    box(dk, 12.0, 1.6, 11.2, 0.4, 0.6, 0.4, 0x5E7D6A);
    box(dk, 9.4, 0.1, 13.0, 1.8, 0.35, 1.5, 0x2C3A63);
    interactive("study", "desk", dk, new THREE.Vector3(10, 4.2, 10.6));

    /* James Legge's books: a Victorian side table along the left wall */
    const lg = group(S, 0.7, 0, 11.9);
    box(lg, 0, 0, 0, 2.4, 0.12, 2.4, 0x4A2418); box(lg, 0.1, 0, 0.1, 0.18, 2.2, 0.18, 0x3A1C12); box(lg, 2.12, 0, 0.1, 0.18, 2.2, 0.18, 0x3A1C12); box(lg, 0.1, 0, 2.12, 0.18, 2.2, 0.18, 0x3A1C12); box(lg, 2.12, 0, 2.12, 0.18, 2.2, 0.18, 0x3A1C12);
    box(lg, -0.1, 2.2, -0.1, 2.6, 0.2, 2.6, 0x5A2C1C);
    [[0x2F4A3A, 0.42], [0x6B1E22, 0.36], [0x23304F, 0.4], [0x4A3A22, 0.32]].forEach(([c, h], i) => { const y = 2.4 + [0, 0.42, 0.78, 1.18][i]; box(lg, 0.4 + i * 0.06, y, 0.45 - i * 0.04, 1.5, h, 1.15, c); box(lg, 0.38 + i * 0.06, y + h * 0.35, 0.44 - i * 0.04, 0.04, h * 0.3, 1.17, 0xC9A04A, { cast: false }); });
    box(lg, 1.6, 2.4, 1.7, 0.4, 0.3, 0.4, 0x1b1a17); box(lg, 1.85, 2.7, 1.85, 0.04, 0.7, 0.04, 0xEDE6D3, { cast: false });
    interactive("study", "legge", lg, new THREE.Vector3(1.9, 5.3, 13.1));

    /* bronze ritual ding on a stand, last in the row along the left wall */
    const dg = group(S, 0.5, 0, 16.6);
    box(dg, 0, 0, 0, 2.2, 0.6, 2.2, 0x3B2A1F);
    [[0.4, 0.4], [1.5, 0.4], [0.95, 1.5]].forEach(([x, z]) => box(dg, x, 0.6, z, 0.3, 0.8, 0.3, 0x55705F));
    box(dg, 0.2, 1.4, 0.2, 1.8, 1.1, 1.8, 0x5E7D6A); box(dg, 0.1, 2.4, 0.1, 2.0, 0.2, 2.0, 0x6C8B76);
    box(dg, 0.5, 2.6, 0.9, 0.18, 0.6, 0.4, 0x55705F); box(dg, 1.5, 2.6, 0.9, 0.18, 0.6, 0.4, 0x55705F);
    box(dg, 0.25, 1.75, 2.0, 1.7, 0.12, 0.04, 0x9FB8A4, { cast: false });
    interactive("study", "vessel", dg, new THREE.Vector3(1.6, 4.8, 17.7));

    /* Lao Zi's ox, on the right, facing the moon gate as if waiting to head west */
    const ox = group(S, 16.4, 0, 15.6); ox.rotation.y = Math.PI / 2;
    const OX = 0x4A4A48, OXD = 0x333331;
    box(ox, 0, 0, 0, 4.2, 1.6, 2.2, OX); box(ox, 0.2, 1.6, 0.2, 3.6, 0.6, 1.8, OX);
    box(ox, 3.6, 0.6, 0.45, 1.6, 1.5, 1.3, OXD); box(ox, 4.9, 0.6, 0.6, 0.6, 0.8, 1.0, 0x5A5550);
    box(ox, 3.8, 2.0, 0.1, 0.3, 0.3, 0.6, 0xD8CFB8); box(ox, 3.8, 2.0, 1.6, 0.3, 0.3, 0.6, 0xD8CFB8); box(ox, 3.8, 2.3, -0.2, 0.3, 0.3, 0.4, 0xD8CFB8); box(ox, 3.8, 2.3, 2.0, 0.3, 0.3, 0.4, 0xD8CFB8);
    box(ox, 4.75, 1.5, 0.55, 0.12, 0.15, 0.15, 0x111111); box(ox, 4.75, 1.5, 1.4, 0.12, 0.15, 0.15, 0x111111);
    box(ox, -0.3, 1.2, 1.0, 0.4, 0.15, 0.15, OXD); box(ox, -0.4, 0.6, 1.0, 0.15, 0.7, 0.15, OXD);
    box(ox, 0.3, 0, -0.2, 1.2, 0.4, 0.4, OXD); box(ox, 2.6, 0, -0.2, 1.2, 0.4, 0.4, OXD);
    box(ox, 1.2, 2.2, 0.5, 1.6, 0.25, 1.2, 0x8C2F24);
    interactive("study", "ox", ox, new THREE.Vector3(17.6, 4.4, 12.6));
    S.userData.smoke = [];
  })();

  /* ======================= rendering + interaction ======================= */
  const scenes = { restaurant: R, study: S };
  let current = "restaurant", hovered = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pickAt(clientX, clientY) {
    ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables[current], true);
    for (const h of hits) if (h.object.userData.pickId) return h.object.userData.pickId;
    // markers count too
    const mk = Object.entries(markers).filter(([id]) => pickables[current].some((g) => g.userData.id === id));
    const mh = ray.intersectObjects(mk.map(([, m]) => m));
    if (mh.length) return mk.find(([, m]) => m === mh[0].object)[0];
    return null;
  }
  const groupsById = {};
  Object.values(pickables).flat().forEach((g) => (groupsById[g.userData.id] = g));

  let t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;
    {
      if (!reduce) {
        const cat = R.userData.cat; cat.userData.arm.rotation.x = Math.sin(t * 3.6) * 0.45 - 0.15;
        S.userData.smoke.forEach((m, i) => { const k = ((t * 0.35 + i / 6) % 1); m.position.y = 1.8 + k * 3.2; m.position.x = 4.82 + Math.sin(k * 6 + i) * 0.25; m.material.opacity = 0.55 * (1 - k); });
        Object.values(markers).forEach((m, i) => { m.position.y = m.userData.base + Math.sin(t * 2 + i) * 0.18; m.rotation.y = t * 1.2 + i; });
      }
      Object.entries(groupsById).forEach(([id, g]) => { const target = hovered === id ? 0.18 : 0; g.position.y += ((g.userData.baseY ?? (g.userData.baseY = g.position.y)) + target - g.position.y) * 0.25; });
      renderer.render(scenes[current], camera);
    }
    requestAnimationFrame(frame);
  }

  function setScene(name) { current = name; pan.x = pan.y = 0; fitCamera(); }
  addEventListener("resize", fitCamera);
  fitCamera();

  /* profile pictures: render each philosopher's head once, for the dinner chat */
  function avatar(p, bg) {
    R.updateMatrixWorld(true);
    const head = p.localToWorld(new THREE.Vector3(0, 4.55, 0.1));
    const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(p.getWorldQuaternion(new THREE.Quaternion()));
    const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
    cam.position.copy(head).addScaledVector(dir, 5.2).add(new THREE.Vector3(0, 0.35, 0));
    cam.lookAt(head);
    const prev = R.background; R.background = new THREE.Color(bg);
    const hidden = Object.values(markers).filter((m) => m.visible); hidden.forEach((m) => (m.visible = false));
    renderer.setSize(240, 240, false); renderer.render(R, cam);
    const url = canvas.toDataURL("image/png");
    R.background = prev; hidden.forEach((m) => (m.visible = true));
    return url;
  }
  const avatars = { kong: avatar(R.userData.people[0], "#F3E2B5"), lao: avatar(R.userData.people[1], "#DCE5D6") };
  fitCamera();

  /* camera zoom toward an object (for walking into the painting / through the gate) */
  function zoom(id, from, to, ms) {
    return new Promise((done) => {
      if (reduce || !view) return done();
      const target = markers[id].position.clone().applyMatrix4(camera.matrixWorldInverse);
      const base = { cx: view.cx + pan.x, cy: view.cy + pan.y, hw: view.halfW, hh: view.halfH };
      const t0 = performance.now();
      (function step(now) {
        const k = Math.min(1, (now - t0) / ms), e0 = from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        const sc = 1 - 0.86 * e0, cx = base.cx + (target.x - base.cx) * e0, cy = base.cy + (target.y - 1.5 - base.cy) * e0;
        camera.left = cx - base.hw * sc; camera.right = cx + base.hw * sc; camera.top = cy + base.hh * sc; camera.bottom = cy - base.hh * sc;
        camera.updateProjectionMatrix();
        if (k < 1) requestAnimationFrame(step); else done();
      })(performance.now());
    });
  }

  window.WORLD = {
    avatars, zoom, landImg: R.userData.landImg,
    setScene, pickAt, panBy,
    get canPan() { return !!view && view.maxX > 0; },
    get current() { return current; },
    hover(id) { hovered = id; },
    visited(id) { if (markers[id]) { markers[id].material = doneMat; markers[id].scale.setScalar(0.7); } },
    ids: { restaurant: pickables.restaurant.map((g) => g.userData.id), study: pickables.study.map((g) => g.userData.id) },
    // screen position of an object's marker (for the "zoom into painting" transition)
    screenOf(id) { const v = markers[id].position.clone().project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
    start() { requestAnimationFrame(frame); }
  };
  window.WORLD.start();
  dispatchEvent(new Event("worldready"));
 }
})();
