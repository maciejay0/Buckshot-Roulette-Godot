/* ================= tweens ================= */
const TW = [];
let TSCALE = 1;
const ease = {inOut: k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, out: k => 1 - Math.pow(1 - k, 3), lin: k => k,
  back: k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }};
function tween(ms, fn, ez) {
  const d = D(ms * TSCALE);
  if (d <= 2) { fn(1); return Promise.resolve(); }
  return new Promise(res => TW.push({t0: performance.now(), d, fn, ez: ez || ease.inOut, res}));
}
function tickTweens(now) {
  for (let i = TW.length - 1; i >= 0; i--) {
    const w = TW[i]; const k = Math.min(1, (now - w.t0) / w.d);
    try { w.fn(k >= 1 ? 1 : w.ez(k)); } catch (e) {}
    if (k >= 1) { TW.splice(i, 1); w.res(); }
  }
}
function flushTweens() { const all = TW.splice(0); all.forEach(w => { try { w.fn(1); } catch (e) {} w.res(); }); }
const wait = ms => new Promise(r => sched(r, D(ms * TSCALE)));

/* ================= 3D scene ================= */
const SC = {cv: $('scene'), W: 340, H: 380, flashC: [1, 0.78, 0.45], hpGhost: 1, dust: [], t: 0, last: 0,
  cam: {pos: [0, 1.42, 1.75], tgt: [0, 0.98, -0.9], fov: 0.92}, base: {pos: [0, 1.42, 1.75], tgt: [0, 0.98, -0.9]},
  table: buildTable(), lamp: buildLamp(), gun: buildGun(), boss: null, bossId: null, props: [], spent: [], temp: null,
  shake: 0, flash: 0, flashPos: [0, 0, 0], hit: 0, rage: false, cuffsAnim: false, sawAnim: false, gunBusy: false};
SC.ctx = SC.cv.getContext('2d');
SC.cuffs = propMesh('cuffs'); SC.cuffs.vis = false;
SC.gun.hands.vis = false;
SC.gunShadow = buildShadow(0.36, 0.07);
for (let i = 0; i < 26; i++) SC.dust.push({x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.04, p: Math.random() * 6});
const GUN_REST = {pos: [0.02, 0.785, -0.28], rot: [Math.PI / 2, 0.38, 0]};
SC.gun.g.pos = GUN_REST.pos.slice(); SC.gun.g.rot = GUN_REST.rot.slice();
function scResize() {
  const r = $('table').getBoundingClientRect(); if (!r.width) return;
  SC.W = 340; SC.H = Math.max(180, Math.round(340 * r.height / r.width));
  SC.cv.width = SC.W; SC.cv.height = SC.H;
  // keep the demon in frame on wide or short tables
  const asp = SC.H / SC.W; SC.cam.fov = SC.base.fov = asp < 0.9 ? 0.72 : 0.92;
}
SC.base.fov = 0.92;
new ResizeObserver(scResize).observe($('table'));
const topSeat = pid => S && (S.mode === 'pvp' ? pid !== (viewer() || S.turn) : pid === 2);
const HEAD = () => [0, 1.6, -1.45];
function aimRot(p, t) { const d = V3.sub(t, p); return [0, Math.atan2(-d[2], d[0]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; }
function gunPose(kind) {
  const c = SC.base.pos;
  switch (kind) {
    case 'pEnemy': { const p = [0.2, 1.12, 0.95]; return {pos: p, rot: aimRot(p, HEAD())}; }
    case 'pSelf': { const p = [0.06, 1.33, 0.52]; return {pos: p, rot: aimRot(p, V3.add(c, [0.13, -0.06, 0]))}; }
    case 'bEnemy': { const p = [0.08, 1.22, -0.5]; return {pos: p, rot: aimRot(p, V3.add(c, [-0.16, -0.1, 0]))}; }
    case 'bSelf': { const p = [0.5, 1.27, -1.0]; return {pos: p, rot: aimRot(p, HEAD())}; }
  }
  return {pos: GUN_REST.pos.slice(), rot: GUN_REST.rot.slice()};
}
async function moveGun(to, ms) {
  const g = SC.gun.g, fp = g.pos.slice(), fr = g.rot.slice();
  await tween(ms, k => { g.pos = V3.lerp(fp, to.pos, k); g.rot = V3.lerp(fr, to.rot, k); });
}
function gunMat() { walk(SC.gun.g, IDM, [], null); return SC.gun.g.m; }
function muzzleWorld() { const m = gunMat(); return mApply(m, [0.135 + 0.63 * SC.gun.bar.scl[0], 0.012, 0]); }
function gunAxis(v) { const m = gunMat(); return V3.norm(V3.sub(mApply(m, v), mApply(m, [0, 0, 0]))); }
function toApp(P) {
  const s = project(SC.cam, P, SC.W, SC.H); if (!s) return null;
  const tr = $('table').getBoundingClientRect(), ar = $('app').getBoundingClientRect(), k = tr.width / SC.W;
  return {x: tr.left - ar.left + s[0] * k, y: tr.top - ar.top + s[1] * k, z: s[2]};
}
function setHands(pid) {
  const c = topSeat(pid) ? (SC.boss && SC.boss.handCol || [180, 140, 120]) : COL.glove;
  for (let i = 0; i < 3; i++) SC.gun.hc[i] = c[i];
}
function setBoss(id) {
  SC.dying = false; setBg(id);
  SC.nextAct = SC.t + 2.5;
  if (SC.bossId === id && SC.boss) { const B0 = SC.boss; B0.act = null; B0.stance = null; if (B0.flags) B0.flags.cleaverGone = false; setLayer(B0.root, 0.7); B0.root.rot = [0, 0, 0]; B0.root.pos = [0, 0, -1.45]; for (let i = 0; i < 3; i++) B0.eye[i] = B0.eyeBase[i]; setRage(!!(S && S.boss && S.boss.phase2)); return; }
  const B = BOSS_BUILD[id](); if (B.body) bakeShade(B.body, 0.55, 1.45, 0.4); if (B.head) bakeShade(B.head, -0.1, 0.45, 0.14); B.handCol = B.handCol || (id === 'tactician' ? [210, 210, 214] : id === 'doctor' ? [52, 46, 40] : id === 'p2' ? [60, 54, 52] : id === 'butcher' ? [178, 140, 126] : id === 'gambler' ? [216, 206, 192] : [226, 220, 208]);
  setLayer(B.root, 0.7);
  SC.boss = B; SC.bossId = id; SC.rage = false; SC.hpGhost = 1;
  { const m = mesh(); for (const x of [-0.25, 0.25]) add(m, gCyl(1, 1, 0.002, 12), X(mT(x, 0.752, -0.82), mS(0.11, 1, 0.08)), SHADOW); SC.handShadow = O(m, null, 0.5); }
  setRage(!!(S && S.boss && S.boss.phase2));
  try {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const c = cv.getContext('2d');
    c.fillStyle = '#0c0b0a'; c.fillRect(0, 0, 64, 64);
    render3D(c, 64, 64, [B.root], {pos: [0.18, 1.7, -0.62], tgt: [0, 1.6, -1.45], fov: 0.62}, {amb: [0.22, 0.2, 0.22], lights: [{pos: [0.6, 2.2, -0.6], c: [1, 0.88, 0.7], i: 2.4, k: 0.3}, {pos: [-0.8, 1.7, -2.2], c: [0.5, 0.6, 0.9], i: 1.3, k: 0.3}]});
    $('avatar').style.backgroundImage = `url(${cv.toDataURL()})`; $('avatar').textContent = '';
  } catch (e) {}
}
function setRage(on) {
  SC.rage = on; const B = SC.boss; if (!B) return;
  const c = on ? [255, 40, 30] : B.eyeBase; for (let i = 0; i < 3; i++) B.eye[i] = c[i];
}
function resetScene() { clearTable(); SC.gun.g.pos = GUN_REST.pos.slice(); SC.gun.g.rot = GUN_REST.rot.slice(); SC.gun.hands.vis = false; SC.base.pos = [0, 1.42, 1.75]; SC.base.tgt = BASE_TGT.slice(); SC.gunBusy = false; SC.sawAnim = false; SC.cuffsAnim = false; SC.noise = null; SC.flash = 0; $('app').classList.remove('tense'); }
function clearTable() { SC.spent = []; SC.props = []; SC.temp = null; SC.gun.bar.scl = [1, 1, 1]; SC.gun.pump.pos = [0.36, -0.03, 0]; }
function spawnSpent(live, pos, vel) {
  const o = buildShell(live); o.pos = pos.slice(); o.v = vel; o.spin = [(Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18]; o.rest = false;
  SC.spent.push(o); if (SC.spent.length > 12) SC.spent.shift(); return o;
}
async function rack(live, eject) {
  const p = SC.gun.pump; sfx('cock');
  await tween(110, k => { p.pos = [0.36 - 0.1 * k, -0.03, 0]; }, ease.out);
  if (eject !== false) {
    const port = mApply(gunMat(), [0.02, 0.02, 0.03]), side = gunAxis([0, 0, 1]), up = gunAxis([0, 1, 0]);
    spawnSpent(live, port, V3.add(V3.add(V3.mul(side, 1.1), V3.mul(up, 1.4)), [0, 0.8, 0]));
  }
  await tween(120, k => { p.pos = [0.26 + 0.1 * k, -0.03, 0]; }, ease.out);
}
function updateScene(dt) {
  const t = SC.t, B = SC.boss;
  if (B && SC.dying) B.root.tint = [20, 10, 10, 0.35];
  if (B && !SC.dying) {
    const tw = SC.rage ? (Math.random() - 0.5) * 0.06 : 0;
    B.head.rot[0] = Math.sin(t * 1.3) * 0.03 + (B.nod || 0) + tw;
    B.head.rot[1] = Math.sin(t * 0.55) * 0.13 + tw;
    B.body.scl[1] = 1 + Math.sin(t * 2.1) * 0.008;
    if (B.parts.dice) B.parts.dice.forEach((d, i) => { const a = t * 0.9 + i * Math.PI; d.pos = [Math.cos(a) * 0.46, 1.52 + Math.sin(t * 2 + i) * 0.05, Math.sin(a) * 0.22 + 0.05]; d.rot = [t * 1.3 + i, t * 0.9, 0]; });
    const frac = S && S.maxHp[2] ? Math.max(0, S.hp[2] / S.maxHp[2]) : 1;
    SC.hpGhost += (frac - SC.hpGhost) * Math.min(1, dt * 1.8); if (SC.hpGhost < frac) SC.hpGhost = frac;
    B.root.tint = SC.hit > 0.02 ? [255, 50, 40, Math.min(0.7, SC.hit)] : frac < 0.999 ? [60, 0, 0, (1 - frac) * 0.28] : null;
    if (frac < 0.35) B.head.rot[2] = Math.sin(t * 9) * 0.025;
    bossActs(B, dt, frac);
  }
  SC.hit *= Math.exp(-dt * 5); SC.flash *= Math.exp(-dt * 16); SC.shake *= Math.exp(-dt * 9);
  { const g = SC.gun.g, sh = SC.gunShadow, hgt = g.pos[1] - 0.75; sh.vis = hgt < 0.45; sh.pos = [g.pos[0] + Math.cos(g.rot[1]) * 0.15, 0.753, g.pos[2] - Math.sin(g.rot[1]) * 0.15]; sh.rot = [0, g.rot[1], 0]; const k = 1 + hgt * 2; sh.scl = [k, 1, k]; }
  bgTick(t);
  SC.lamp.rot[2] = Math.sin(t * 0.7) * 0.035; SC.lamp.rot[0] = Math.cos(t * 0.5) * 0.02;
  if (!SC.sawAnim) { const target = S && S.saw ? 0.56 : 1; SC.gun.bar.scl[0] += (target - SC.gun.bar.scl[0]) * Math.min(1, dt * 10); }
  if (!SC.cuffsAnim) {
    const c = SC.cuffs, who = S && S.cuffed ? (topSeat(S.cuffed) ? 'top' : 'me') : null;
    c.vis = !!who;
    if (who === 'top') { c.pos = [0, 0.815, -0.84]; c.rot = [Math.PI / 2, 0, 0]; c.scl = [1.6, 1.6, 1.6]; }
    if (who === 'me') { c.pos = [0, 1.12, 0.95]; c.rot = [0.9, 0, 0]; c.scl = [1, 1, 1]; }
  }
  for (const o of SC.spent) {
    if (o.rest) continue;
    o.v[1] -= 9.8 * dt; o.pos = V3.add(o.pos, V3.mul(o.v, dt)); o.rot = V3.add(o.rot, V3.mul(o.spin, dt));
    const onTable = Math.abs(o.pos[0]) < 1.33 && o.pos[2] < 0.93 && o.pos[2] > -1.33;
    if (onTable && o.pos[1] < 0.77 && o.v[1] < 0) {
      o.pos[1] = 0.77; o.v = [o.v[0] * 0.5, -o.v[1] * 0.28, o.v[2] * 0.5]; o.spin = V3.mul(o.spin, 0.4);
      if (Math.abs(o.v[1]) < 0.35) { o.rest = true; o.pos[1] = 0.768; o.rot = [Math.PI / 2, o.rot[1], 0]; }
    }
    if (o.pos[1] < -1) o.rest = true;
  }
  const sh = SC.shake;
  SC.cam.pos = V3.add(SC.base.pos, [(Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh, 0]);
  SC.cam.tgt = V3.add(SC.base.tgt, [(Math.random() - 0.5) * sh * 0.6, (Math.random() - 0.5) * sh * 0.6, 0]);
}
let bgGrad = null, bgKey = '';
function drawScene() {
  const c = SC.ctx, W = SC.W, H = SC.H, key = W + 'x' + H;
  if (bgKey !== key) { bgGrad = c.createRadialGradient(W / 2, H * 0.08, 4, W / 2, H * 0.4, H * 0.9); bgGrad.addColorStop(0, '#2c2318'); bgGrad.addColorStop(0.45, '#120e0b'); bgGrad.addColorStop(1, '#040303'); bgKey = key; }
  c.globalCompositeOperation = 'source-over'; c.fillStyle = bgGrad; c.fillRect(0, 0, W, H);
  const lights = [
    {pos: [0, 2.12, -0.7], c: [1, 0.86, 0.62], i: 2.2, k: 0.2},
    {pos: [0, 1.5, 2.6], c: [0.42, 0.48, 0.62], i: 0.45, k: 0.04},
    {pos: [0, 1.9, -2.7], c: SC.rage ? [1, 0.12, 0.08] : [0.7, 0.35, 0.3], i: SC.rage ? 1.6 + Math.sin(SC.t * 8) * 0.4 : 0.7, k: 0.2},
    {pos: SC.flashPos, c: SC.flashC, i: SC.flash * 7, k: 2.5}
  ];
  if (SC.temp) lights.push(SC.temp);
  if (LOWPOWER) lights.splice(1, 2);
  const roots = [SC.table, SC.lamp, SC.gunShadow];
  const env = LOWPOWER ? {amb: [0.17, 0.15, 0.17], lights, noTex: true} : {amb: [0.12, 0.11, 0.13], fog: [3.4, 7], fogC: [6, 5, 5], lights};
  /* v41: when the camera is moving, cached layers are redrawn without their textures; once it holds still for a frame they are redrawn once with them */
  const cm = SC.cam, camKey = [W, H, cm.fov, ...cm.pos.map(v => v.toFixed(3)), ...cm.tgt.map(v => v.toFixed(3))].join(), camMoving = SC.camPrev !== camKey;
  SC.camPrev = camKey;
  const plainEnv = Object.assign({}, env, {noTex: true});
  const cacheCv = (k, W, H) => { const bc = SC[k] || (SC[k] = document.createElement('canvas')); if (bc.width !== W || bc.height !== H) { bc.width = W; bc.height = H; } const bx = bc.getContext('2d'); bx.clearRect(0, 0, W, H); return bx; };
  if (SC.bg && !LOWPOWER) {
    /* v36: the static part of the backdrop is drawn once per camera position and reused; only its moving bits are drawn every frame */
    const key = SC.bgId + (SC.rage ? 'r' : '') + camKey;
    if (SC.bgKey !== key || (SC.bgPlain && !camMoving)) { render3D(cacheCv('bgCv', W, H), W, H, [SC.bg.stat], cm, camMoving ? plainEnv : env); SC.bgKey = key; SC.bgPlain = camMoving; }
    c.drawImage(SC.bgCv, 0, 0);
    roots.unshift(SC.bg.dyn);
  }
  if (SC.boss) roots.push(SC.boss.root, SC.handShadow);
  roots.push(SC.gun.g, SC.cuffs, ...SC.spent, ...SC.props);
  /* v41: the table (layers 0–0.25) is cached the same way, keyed by camera and lights; everything above it is drawn live.
     A dying demon drops to layer 0 to sort against the table, so then the table is drawn live with it. */
  if (!(SC.boss && SC.boss.root.layer < 0.5)) {
    const tk = camKey + '|' + lights.map(l => l.i.toFixed(3) + ',' + l.pos.join() + ',' + l.c.join()).join('|') + '|' + (SC.table.tw || '') + (LOWPOWER ? 'L' : '');
    if (SC.tbKey !== tk || (SC.tbPlain && !camMoving)) { render3D(cacheCv('tbCv', W, H), W, H, [SC.table], cm, camMoving ? plainEnv : env); SC.tbKey = tk; SC.tbPlain = camMoving; }
    const live = roots.filter(r => r !== SC.table);
    if (SC.bg && !LOWPOWER) { render3D(c, W, H, [SC.bg.dyn], SC.cam, env); live.shift(); }
    c.drawImage(SC.tbCv, 0, 0);
    render3D(c, W, H, live, SC.cam, env);
  } else render3D(c, W, H, roots, SC.cam, env);
  c.globalCompositeOperation = 'lighter';
  const bulb = project(SC.cam, [0, 2.18, -0.7], W, H);
  if (bulb) {
    const g = c.createRadialGradient(bulb[0], bulb[1], 0, bulb[0], bulb[1], 44); g.addColorStop(0, 'rgba(255,220,150,.38)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(bulb[0] - 44, bulb[1] - 44, 88, 88);
    const by = bulb[1], bh = H * 0.52, lg = c.createLinearGradient(0, by, 0, by + bh); lg.addColorStop(0, 'rgba(255,214,150,.10)'); lg.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(bulb[0] - 14, by); c.lineTo(bulb[0] + 14, by); c.lineTo(bulb[0] + W * 0.34, by + bh); c.lineTo(bulb[0] - W * 0.34, by + bh); c.closePath(); c.fill();
    if (!LOWPOWER) for (const d of SC.dust) { d.y += d.v * 0.016; if (d.y > 1) { d.y = 0; d.x = Math.random(); } const yy = by + d.y * bh, xx = bulb[0] + (d.x - 0.5) * (28 + d.y * W * 0.62) + Math.sin(SC.t + d.p) * 3; c.fillStyle = `rgba(255,230,190,${0.22 * (1 - d.y)})`; c.fillRect(xx, yy, 1.2, 1.2); }
  }
  if (SC.flash > 0.04) {
    const p = project(SC.cam, SC.flashPos, W, H);
    if (p) { const r = 30 + 90 * SC.flash / Math.max(0.4, p[2]), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); const fc = SC.flashC.map(v => Math.round(v * 255)).join(','); g.addColorStop(0, `rgba(255,252,235,${SC.flash})`); g.addColorStop(0.3, `rgba(${fc},${SC.flash * 0.8})`); g.addColorStop(1, `rgba(${fc},0)`); c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
  }
  if (SC.temp && SC.temp.glow) {
    const p = project(SC.cam, SC.temp.pos, W, H);
    if (p) { const r = 26, cc = SC.temp.c.map(v => Math.round(v * 255)), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(${cc},.85)`); g.addColorStop(1, `rgba(${cc},0)`); c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
  }
  if (SC.boss && S && S.maxHp[2] && !S.over) {
    const hp = SC.dying ? null : project(SC.cam, [0, 2.12, -1.45], W, H);
    if (hp) {
      const bw = 70, bh2 = 6, x0 = hp[0] - bw / 2, y0 = hp[1], frac = Math.max(0, S.hp[2] / S.maxHp[2]);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x0 - 2, y0 - 2, bw + 4, bh2 + 4);
      c.fillStyle = 'rgba(255,240,220,.85)'; c.fillRect(x0, y0, bw * SC.hpGhost, bh2);
      c.fillStyle = SC.rage ? '#ff3b2f' : frac < 0.35 ? '#ff6a3d' : '#e5383b'; c.fillRect(x0, y0, bw * frac, bh2);
      c.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 1; i < S.maxHp[2]; i++) c.fillRect(x0 + bw * i / S.maxHp[2], y0, 1, bh2);
      c.globalCompositeOperation = 'lighter';
    }
  }
  if (SC.noise) {
    const n = SC.noise, p = project(SC.cam, n.pos, W, H);
    if (p) { c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 90; i++) { const v = Math.random() * 255 | 0; c.fillStyle = `rgba(${v},${v},${v},.8)`; c.fillRect(p[0] - n.w / 2 + Math.random() * n.w, p[1] - n.h / 2 + Math.random() * n.h, 2 + Math.random() * 6, 1); } }
  }
  c.globalCompositeOperation = 'source-over';
}
const MENU = {B: null, id: null, t: 0, idx: 0};
let MENU_SHIFT = -0.6;
function drawMenu(dt) {
  const cv = $('menucv'); if (!cv || !FXON()) return;
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  const W = LOWPOWER ? 300 : Math.max(300, Math.min(640, Math.round(r.width * Math.min(window.devicePixelRatio || 1, 1.5)))), H = Math.round(W * r.height / r.width); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const wide = r.width > r.height * 1.15, shT = wide && !$('ov-menu').classList.contains('intro') ? MENU_SHIFT : 0;
  MENU.sh = MENU.sh === undefined ? shT : MENU.sh + (shT - MENU.sh) * Math.min(1, dt * 2.5); const sh = MENU.sh;
  MENU.t += dt;
  if (!MENU.B || MENU.t > 7) { MENU.t = 0; MENU.idx = (MENU.idx + 1) % BOSS_IDS.length; MENU.id = BOSS_IDS[MENU.idx]; MENU.B = BOSS_BUILD[MENU.id](); if (typeof menuPlate === 'function') menuPlate(MENU.id); }
  const c = cv.getContext('2d'), B = MENU.B, t = SC.t;
  B.head.rot[1] = Math.sin(t * 0.5) * 0.2; B.head.rot[0] = Math.sin(t * 1.2) * 0.03;
  if (B.parts.dice) B.parts.dice.forEach((d, i) => { const a = t * 0.9 + i * Math.PI; d.pos = [Math.cos(a) * 0.46, 1.52, Math.sin(a) * 0.22]; d.rot = [t + i, t * 0.9, 0]; });
  if (typeof armTick === 'function') armTick(B, dt, MENU.id);
  const g = c.createRadialGradient(W / 2, H * 0.1, 4, W / 2, H * 0.45, H); g.addColorStop(0, '#2a2117'); g.addColorStop(0.5, '#0e0b09'); g.addColorStop(1, '#030202');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const a = Math.sin(t * 0.15) * 0.35, cam = {pos: [Math.sin(a) * 2.2 + sh, 1.55, -0.35 + Math.cos(a) * 2.2], tgt: [sh, 1.25, -1.2], fov: wide ? 0.8 : 0.9};
  MENU.zm = (MENU.zm || 0) + (($('ov-menu').classList.contains('under') ? 1 : 0) - (MENU.zm || 0)) * Math.min(1, dt * 2);
  if (MENU.zm > 0.001) { const k = 0.24 * MENU.zm * (MENU.zm * (3 - 2 * MENU.zm)); for (let i = 0; i < 3; i++) cam.pos[i] += (cam.tgt[i] - cam.pos[i]) * k; }
  const fade = Math.min(1, MENU.t * 1.5, (7 - MENU.t) * 1.5);
  SC.gun.g.pos = GUN_REST.pos.slice(); SC.gun.g.rot = GUN_REST.rot.slice(); SC.gun.hands.vis = false;
  render3D(c, W, H, [SC.table, SC.lamp, SC.gun.g, B.root], cam, {amb: [0.1, 0.09, 0.1], fog: [3, 6.5], fogC: [4, 3, 3], lights: [
    {pos: [0, 2.12, -0.7], c: [1, 0.85, 0.6], i: 2.2 * fade + 0.3, k: 0.2}, {pos: [0, 1.9, -2.7], c: [0.8, 0.25, 0.2], i: 0.9, k: 0.2}]});
  c.globalCompositeOperation = 'lighter';
  const bulb = project(cam, [0, 2.18, -0.7], W, H);
  if (bulb) { const R = 50 * W / 300, gg = c.createRadialGradient(bulb[0], bulb[1], 0, bulb[0], bulb[1], R); gg.addColorStop(0, 'rgba(255,220,150,.4)'); gg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gg; c.fillRect(bulb[0] - R, bulb[1] - R, R * 2, R * 2); }
  c.globalCompositeOperation = 'source-over';
  if (typeof menuOverlay === 'function') menuOverlay(c, W, H, t);
}
function scLoop(now) {
  requestAnimationFrame(scLoop);
  tickTweens(now);
  if (BOT) return;
  const menuOn = $('ov-menu').classList.contains('show');
  if (now - SC.last < (LOWPOWER ? (menuOn ? 100 : 33) : 28)) return;
  const dt = Math.min(0.05, (now - SC.last) / 1000); SC.last = now; SC.t += dt;
  if (typeof menuMusicTick === 'function') menuMusicTick(menuOn);
  if (typeof feTick === 'function') feTick();
  if (menuOn) { drawMenu(dt); return; }
  if (!S || $('cine').classList.contains('show')) return;
  updateScene(dt); drawScene();
}
requestAnimationFrame(scLoop);

/* ================= shot sequence ================= */
function blackout(ms) {
  const b = $('blackout');
  anim(b, [{opacity: 0}, {opacity: 1, offset: 0.08}, {opacity: 1, offset: 0.45}, {opacity: 0}], ms, {fill: 'none', easing: 'linear'});
}
async function shotAnim(pid, target, onBang) {
  const top = topSeat(pid), kind = top ? (target === 'enemy' ? 'bEnemy' : 'bSelf') : (target === 'enemy' ? 'pEnemy' : 'pSelf');
  const g = SC.gun.g; SC.gunBusy = true;
  setHands(pid); SC.gun.hands.vis = true; sfx('cock');
  await moveGun(gunPose(kind), 760);
  $('app').classList.add('tense'); sfx('heart');
  const base = {pos: g.pos.slice(), rot: g.rot.slice()};
  if (kind === 'pSelf') tween(700, k => { SC.base.pos = V3.lerp([0, 1.42, 1.75], [0, 1.41, 1.68], k); });
  if (kind === 'bEnemy') tween(700, k => { SC.base.pos = V3.lerp([0, 1.42, 1.75], [0, 1.36, 1.38], k); });
  await tween(850, k => { const a = 0.014; g.rot = [base.rot[0] + (Math.random() - 0.5) * a, base.rot[1] + (Math.random() - 0.5) * a, base.rot[2] + (Math.random() - 0.5) * a]; }, ease.lin);
  g.rot = base.rot.slice();
  $('app').classList.remove('tense');
  const res = onBang();
  if (!res) { SC.gun.hands.vis = false; SC.gunBusy = false; return; }
  const mz = muzzleWorld(), fw = gunAxis([1, 0, 0]);
  if (res.misfire) {
    sfx('click'); const s = toApp(mz); if (s) blankPuff(s.x, s.y, -1);
    await wait(500);
  } else if (res.live) {
    SC.flash = 1; SC.flashPos = mz; sfx('bang');
    anim($('wf'), [{opacity: kind === 'pSelf' || kind === 'bEnemy' ? 1 : 0.75}, {opacity: 0}], kind === 'pSelf' || kind === 'bEnemy' ? 260 : 150, {fill: 'none', easing: 'ease-out'});
    const s = toApp(mz), s2 = toApp(V3.add(mz, V3.mul(fw, 0.25)));
    const ang = s && s2 && Math.hypot(s2.x - s.x, s2.y - s.y) > 6 ? Math.atan2(s2.y - s.y, s2.x - s.x) : null;
    if (s) muzzleBurst(s.x, s.y, ang, Math.min(4, res.dmg || 1));
    const back = V3.sub(base.pos, V3.mul(fw, 0.14));
    tween(80, k => { g.pos = V3.lerp(base.pos, back, k); g.rot = [base.rot[0], base.rot[1], base.rot[2] + 0.4 * k]; }, ease.out)
      .then(() => tween(320, k => { g.pos = V3.lerp(back, base.pos, k); g.rot = [base.rot[0], base.rot[1], base.rot[2] + 0.4 * (1 - k)]; }));
    SC.shake = 0.05 + 0.025 * Math.min(4, res.dmg || 1);
    retrigger($('app'), 'shake' + (res.dmg >= 3 ? 3 : res.dmg >= 2 ? 2 : 1));
    if (res.dmg > 0) {
      if (topSeat(res.victim)) {
        const B = SC.boss, h = toApp(V3.add(HEAD(), [0, 0.05, 0.1]));
        setTimeout(() => { SC.hit = 1; if (h) impactAt(h.x, h.y, Math.min(4, res.dmg)); sfx('impact'); retrigger($('boss'), 'hitshake'); retrigger($('boss'), 'hitred'); bossReact('hurt'); }, D(90));
        if (B) tween(120, k => { B.nod = -0.55 * k; }, ease.out).then(() => tween(700, k => { B.nod = -0.55 * (1 - k); }));
      } else {
        blackout(1300); buzz([60, 40, 160]); retrigger($('merow'), 'hitshake'); setTimeout(() => bossReact('gloat'), D(700));
      }
    }
    bigWord(true);
    await wait(kind === 'pSelf' || kind === 'bEnemy' ? 900 : 650);
  } else {
    sfx('click'); bigWord(false);
    const s = toApp(mz); if (s) blankPuff(s.x, s.y, -1);
    tween(90, k => { g.rot = [base.rot[0], base.rot[1], base.rot[2] + 0.06 * Math.sin(k * Math.PI)]; });
    await wait(550);
  }
  if (kind === 'pSelf') tween(400, k => { SC.base.pos = V3.lerp([0, 1.41, 1.68], [0, 1.42, 1.75], k); });
  if (kind === 'bEnemy') tween(450, k => { SC.base.pos = V3.lerp([0, 1.36, 1.38], [0, 1.42, 1.75], k); });
  await rack(res.misfire ? !!res.ejected : res.live);
  await wait(120);
  await moveGun(gunPose('rest'), 520);
  SC.gun.hands.vis = false; SC.gunBusy = false;
}

/* ================= item animations ================= */
function spawnProp(name) { const o = propMesh(name); o.bs = name === 'pill' ? 1.4 : 1.6; SC.props.push(o); return o; }
function killProp(o) { SC.props = SC.props.filter(x => x !== o); }
function faceCam(o, extra) { const d = V3.sub(SC.base.pos, o.pos); o.rot[1] = Math.atan2(d[0], d[2]) + (extra || 0); }
const userAnchor = pid => topSeat(pid) ? [0.12, 1.3, -0.95] : [0.12, 1.27, 0.92];
const mouthOf = pid => topSeat(pid) ? [0, 1.49, -1.24] : [0.02, 1.27, 1.28];
const CHAMBER = () => mApply(gunMat(), [0.02, 0.04, 0]);
async function popIn(o, at, ms) { const bs = o.bs || 1, from = V3.add(at, [0, -0.12, 0]); o.pos = from.slice(); o.scl = [0.01, 0.01, 0.01]; await tween(ms || 300, k => { const s = Math.max(0.01, k) * bs; o.scl = [s, s, s]; o.pos = V3.lerp(from, at, k); }, ease.back); }
async function popOut(o, ms) { const bs = o.bs || 1, p = o.pos.slice(); await tween(ms || 240, k => { const s = Math.max(0.01, 1 - k) * bs; o.scl = [s, s, s]; o.pos = V3.add(p, [0, 0.06 * k, 0]); }); killProp(o); }
async function flyTo(o, to, ms, spin) { const fp = o.pos.slice(), fr = o.rot.slice(); await tween(ms, k => { o.pos = V3.add(V3.lerp(fp, to, k), [0, Math.sin(k * Math.PI) * 0.18, 0]); if (spin) o.rot = [fr[0] + spin * k, fr[1] + spin * k * 0.7, fr[2]]; }); }
function sparkAt(P, n, hue) { const s = toApp(P); if (!s) return; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 260; pf({type: 'spark', x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 700, drag: 3, life: 0.2 + Math.random() * 0.25, size: 1.5, hue: hue === undefined ? 35 : hue}); } }
function smokeAt(P, n, tint) { const s = toApp(P); if (!s) return; for (let i = 0; i < n; i++) pf({type: 'smoke', x: s.x + (Math.random() - 0.5) * 6, y: s.y, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 30, drag: 0.6, life: 1.4 + Math.random() * 0.8, size: 5 + Math.random() * 5, grow: 3, alpha: 0.3, tint: tint || '200,200,205'}); }
async function fizzle(o) {
  sfx('fizzle'); const p = o.pos.slice();
  o.tint = [90, 90, 90, 0.8]; sparkAt(p, 14, 0);
  await tween(380, k => { o.pos = V3.add(p, [(Math.random() - 0.5) * 0.02, -0.25 * k * k, 0]); o.rot = [o.rot[0], o.rot[1], k * 1.4]; });
  killProp(o);
}
const BASE_TGT = [0, 0.98, -0.9];
function cosBurst(pid) {
  const kind = COSSEL.itemfx; if (kind === 'none') return;
  const s = toApp(userAnchor(pid)); if (!s) return;
  const hue = kind === 'gold' ? 45 : kind === 'flame' ? 15 : 195, n = kind === 'flame' ? 30 : 24;
  pf({type: 'ring', x: s.x, y: s.y, size: 120, tint: kind === 'gold' ? '255,220,120' : kind === 'flame' ? '255,120,40' : '120,200,255', life: 0.5});
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 280; pf({type: 'spark', x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === 'flame' ? 160 : 40), g: kind === 'flame' ? -200 : 300, drag: 2, life: 0.4 + Math.random() * 0.4, size: kind === 'volt' ? 1.4 : 2.2, hue: hue + Math.random() * 15}); }
  if (kind === 'flame') for (let i = 0; i < 6; i++) pf({type: 'smoke', x: s.x, y: s.y, vx: (Math.random() - 0.5) * 40, vy: -60, drag: 1, life: 1, size: 8, grow: 2, alpha: 0.25, tint: '80,60,50'});
}
async function itemFx(fx) {
  if (!fx || !FXON()) return;
  const t0 = SC.base.tgt.slice(), focus = V3.lerp(BASE_TGT, userAnchor(fx.pid), 0.2);
  TSCALE = BATCH_TS || 1.35;
  tween(380, k => { SC.base.tgt = V3.lerp(t0, focus, k); });
  setTimeout(() => cosBurst(fx.pid), D(420));
  if (itemAlt(fx.name)) setTimeout(() => itemAltFx(fx), D(520));
  try { await itemFxCore(fx); } finally { TSCALE = 1; }
  await tween(320, k => { SC.base.tgt = V3.lerp(focus, BASE_TGT, k); });
}
function itemAltFx(fx) {
  const s = toApp(userAnchor(fx.pid)); if (!s) return;
  const {x, y} = s, R = Math.random, burst = (n, f) => { for (let i = 0; i < n; i++) pf(f(i, R() * Math.PI * 2)); };
  const glyph = (ch, o) => pf(Object.assign({type: 'glyph', ch, x, y, size: 34, life: 1.1, vy: -60, drag: 1.5}, o || {}));
  switch (fx.name) {
    case 'magnifier': for (let i = 0; i < 3; i++) pf({type: 'ring', x, y, size: 150, tint: '255,90,80', life: 0.7, delay: i * 0.15}); glyph('👁', {size: 40}); break;
    case 'beer': burst(26, (i) => ({type: 'smoke', x: x + (R() - 0.5) * 60, y: y + 20, vx: (R() - 0.5) * 30, vy: -80 - R() * 120, drag: 0.6, life: 0.9 + R() * 0.6, size: 3 + R() * 4, grow: 0.6, alpha: 0.8, tint: '240,220,170', delay: R() * 0.4})); break;
    case 'saw': burst(46, (i, a) => ({type: 'spark', x, y, vx: Math.cos(a) * (160 + R() * 380), vy: Math.sin(a) * (160 + R() * 380), g: 380, drag: 1.8, life: 0.5 + R() * 0.4, size: 2.4, hue: 270 + R() * 30})); pf({type: 'flash', x, y, size: 160, life: 0.25}); break;
    case 'smoke': for (let i = 0; i < 4; i++) pf({type: 'ring', x: x + (R() - 0.5) * 20, y: y - i * 26, size: 40 + i * 12, tint: '200,195,185', life: 1.2, delay: i * 0.22, vy: -40}); break;
    case 'cuffs': glyph('⛓', {size: 44}); burst(24, (i, a) => ({type: 'spark', x, y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, g: 400, drag: 2, life: 0.6, size: 2.2, hue: 45 + R() * 10})); break;
    case 'inverter': pf({type: 'ring', x, y, size: 140, tint: '240,240,240', life: 0.8}); pf({type: 'ring', x, y, size: 100, tint: '120,120,140', life: 0.8, delay: 0.12}); glyph('☯', {size: 46, vr: 6}); break;
    case 'phone': for (let i = 0; i < 4; i++) pf({type: 'ring', x, y, size: 90 + i * 40, tint: '255,90,90', life: 0.6, delay: i * 0.14}); glyph('📶', {size: 30}); break;
    case 'pills': for (let i = 0; i < 7; i++) glyph(fx.good ? '♥' : '☠', {x: x + (R() - 0.5) * 120, y: y + (R() - 0.5) * 30, size: 18 + R() * 16, vy: -80 - R() * 80, color: fx.good ? '#ff6b8a' : '#b9ff7a', delay: i * 0.07, life: 1.2}); break;
    case 'jammer': burst(30, () => ({type: 'spark', x: x + (R() - 0.5) * 140, y: y + (R() - 0.5) * 80, vx: (R() - 0.5) * 600, vy: (R() - 0.5) * 600, drag: 6, life: 0.25 + R() * 0.3, size: 1.6, hue: 200 + R() * 20, delay: R() * 0.5})); break;
    case 'mirror': burst(22, (i, a) => ({type: 'chip', x, y, vx: Math.cos(a) * (120 + R() * 240), vy: Math.sin(a) * (120 + R() * 240) - 80, g: 500, drag: 1, life: 0.9, size: 8 + R() * 8, rot: R() * 6, vr: (R() - 0.5) * 16, color: R() < 0.5 ? '#c9b8ff' : '#6a3fa0'})); break;
  }
  sfx('shimmer');
}
async function itemFxCore(fx) {
  const {name, pid} = fx, A = userAnchor(pid), o = spawnProp(name);
  popItem(name);
  if (name !== 'saw' && name !== 'inverter' && name !== 'magnifier') { o.rot = [0, 0, 0]; await popIn(o, A); faceCam(o); }
  if (fx.fail) { if (name === 'saw' || name === 'inverter' || name === 'magnifier') { await popIn(o, A); faceCam(o); } return fizzle(o); }
  switch (name) {
    case 'magnifier': {
      const ch = CHAMBER(), at = V3.add(ch, [0, 0.13, 0.02]);
      await popIn(o, A); faceCam(o); o.rot[0] = -0.9;
      sfx('u_magnifier'); await flyTo(o, at, 420);
      if (fx.reveal !== undefined) SC.temp = {pos: V3.add(ch, [0, 0.05, 0.03]), c: fx.reveal ? [1, 0.15, 0.1] : [0.2, 0.5, 1], i: 2.5, k: 6, glow: true};
      else SC.temp = {pos: V3.add(ch, [0, 0.05, 0.03]), c: [1, 0.9, 0.6], i: 1.2, k: 6, glow: true};
      await tween(650, k => { o.pos = V3.add(at, [Math.sin(k * 9) * 0.012, Math.sin(k * 6) * 0.008, 0]); });
      SC.temp = null; await popOut(o); break;
    }
    case 'beer': {
      const m = mouthOf(pid); await flyTo(o, V3.add(m, [0.06, -0.04, 0.02]), 300);
      sfx('u_beer');
      await tween(520, k => { o.rot = [0, o.rot[1], (topSeat(pid) ? 1 : -1) * 1.9 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2)]; });
      const p = SC.gun.pump; await tween(110, k => { p.pos = [0.36 - 0.1 * k, -0.03, 0]; });
      sfx('u_rack');
      const port = mApply(gunMat(), [0.02, 0.03, 0.03]);
      spawnSpent(!!fx.live, port, [0.6 * (Math.random() < 0.5 ? -1 : 1), 2.4, 0.4]);
      await tween(120, k => { p.pos = [0.26 + 0.1 * k, -0.03, 0]; });
      await popOut(o); break;
    }
    case 'saw': {
      SC.sawAnim = true;
      /* v35: the saw stands upright across the barrel, teeth down, handle toward whoever is sawing, and strokes across it */
      const m = gunMat(), axis = gunAxis([1, 0, 0]), cutP = mApply(m, [0.5, 0.012, 0]), mid = V3.add(cutP, [0, 0.024, 0]);
      let p = V3.norm(V3.cross([0, 1, 0], axis)); if ((p[2] > 0) === !!topSeat(pid)) p = V3.mul(p, -1);
      const at = V3.add(V3.add(cutP, [0, 0.074, 0]), V3.mul(p, 0.06));
      o.rot = [0, Math.atan2(-p[2], p[0]), 0]; await popIn(o, at);
      sfx('u_saw');
      await tween(800, k => { o.pos = V3.add(at, V3.mul(p, Math.sin(k * Math.PI * 6) * 0.07)); if (Math.random() < 0.6) sparkAt(mid, 3, 30); });
      const cut = buildShell(true); cut.mesh = mesh(); add(cut.mesh, gCyl(0.023, 0.023, 0.26, 8), mRZ(-Math.PI / 2), COL.steel);
      cut.pos = mApply(m, [0.66, 0.012, 0]); cut.rot = SC.gun.g.rot.slice(); cut.v = [0.3, 0.6, 0.6]; cut.spin = [0, 2, 6]; cut.rest = false; SC.spent.push(cut);
      await tween(160, k => { SC.gun.bar.scl[0] = 1 - 0.44 * k; });
      SC.sawAnim = false; await popOut(o); break;
    }
    case 'smoke': {
      const m = mouthOf(pid); await flyTo(o, m, 320); o.rot = [0, o.rot[1], topSeat(pid) ? 1.35 : -1.2];
      sfx('u_smoke');
      const tip = () => V3.add(o.pos, [topSeat(pid) ? 0.05 : -0.05, 0.02, 0]);
      SC.temp = {pos: tip(), c: [1, 0.45, 0.1], i: 1.4, k: 10, glow: true};
      for (let i = 0; i < 6; i++) { smokeAt(tip(), 2); await wait(140); }
      SC.temp = null; await popOut(o); break;
    }
    case 'cuffs': {
      SC.cuffsAnim = true; SC.cuffs.vis = false;
      const to = topSeat(3 - pid) ? [0, 0.83, -0.84] : [0, 1.12, 0.95];
      sfx('u_cuffs'); await flyTo(o, to, 480, 8); sparkAt(to, 8, 50);
      SC.cuffsAnim = false; killProp(o); break;
    }
    case 'inverter': {
      const ch = CHAMBER(), at = V3.add(ch, [0, 0.14, 0]);
      await popIn(o, A); sfx('u_inverter'); await flyTo(o, at, 380);
      await tween(760, k => { o.rot = [0.4, k * 30, 0]; const red = Math.floor(k * 12) % 2 === 0; SC.temp = {pos: V3.add(ch, [0, 0.06, 0]), c: red ? [1, 0.15, 0.1] : [0.2, 0.45, 1], i: 2.2, k: 6, glow: true}; }, ease.lin);
      SC.temp = null; sparkAt(at, 10, 200); await popOut(o); break;
    }
    case 'phone': {
      sfx('u_phone');
      SC.temp = {pos: V3.add(o.pos, [0, 0.06, 0.05]), c: [0.4, 1, 0.6], i: 1, k: 12, glow: true};
      const p = o.pos.slice();
      await tween(950, k => { o.pos = V3.add(p, [(Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.008, 0]); if (k > 0.5 && !o.r2) { o.r2 = 1; sfx('u_phone2'); } }, ease.lin);
      SC.temp = null; await popOut(o); break;
    }
    case 'pills': {
      sfx('u_pills'); const p = o.pos.slice();
      await tween(450, k => { o.rot = [0, o.rot[1], Math.sin(k * 30) * 0.4]; o.pos = V3.add(p, [0, Math.abs(Math.sin(k * 15)) * 0.02, 0]); }, ease.lin);
      const pill = spawnProp('pill'); pill.pos = V3.add(p, [0, 0.06, 0]);
      await flyTo(pill, mouthOf(pid), 380, 10); killProp(pill);
      if (fx.good) { SC.temp = {pos: mouthOf(pid), c: [0.3, 1, 0.5], i: 2, k: 4, glow: true}; sfx('relic'); await wait(380); SC.temp = null; }
      else { retrigger($('app'), 'sick'); sfx('hurt'); await wait(500); }
      await popOut(o); break;
    }
    case 'jammer': {
      sfx('u_jammer');
      const tgtTop = topSeat(3 - pid);
      if (tgtTop) SC.noise = {pos: [0, 1.55, -1.4], w: 70, h: 80}; else retrigger($('hand'), 'static');
      const p = o.pos.slice();
      await tween(800, k => { o.pos = V3.add(p, [(Math.random() - 0.5) * 0.006, 0, 0]); o.tint = Math.floor(k * 10) % 2 ? [255, 60, 60, 0.25] : null; }, ease.lin);
      SC.noise = null; o.tint = null; await popOut(o); break;
    }
    case 'mirror': {
      await flyTo(o, [0, 1.2, -0.2], 360);
      sfx('u_mirror');
      await tween(500, k => { o.rot = [0, Math.PI * 2 * k, 0]; o.tint = [255, 255, 255, Math.sin(k * Math.PI) * 0.8]; });
      o.tint = null;
      if (fx.stolen) flyIcon(fx.stolen, topSeat(pid));
      await wait(380); await popOut(o); break;
    }
    default: await wait(300); await popOut(o);
  }
}
function flyIcon(item, toTop) {
  const ar = $('app').getBoundingClientRect(), a = (toTop ? $('hand') : $('oppitems')).getBoundingClientRect(), b = (toTop ? $('oppitems') : $('hand')).getBoundingClientRect();
  const e = document.createElement('div'); e.className = 'flyicon'; e.textContent = ICON[item];
  e.style.left = (a.left - ar.left + a.width / 2) + 'px'; e.style.top = (a.top - ar.top + a.height / 2) + 'px'; $('app').appendChild(e);
  anim(e, [{transform: 'translate(-50%,-50%) scale(.6)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(1.6)', opacity: 1, offset: 0.2},
    {transform: `translate(calc(-50% + ${b.left - a.left + (b.width - a.width) / 2}px), calc(-50% + ${b.top - a.top + (b.height - a.height) / 2}px)) scale(1)`, opacity: 1}], 700, {fill: 'none'});
  setTimeout(() => e.remove(), D(720));
}

/* ================= intro / enrage 3D ================= */
function bossCineLoop(cv, tok, mode) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, t0 = performance.now(), B = SC.boss;
  if (!B) return;
  const frame = now => {
    if (!tok.alive && tok.done) return;
    if (!$('cine').contains(cv)) return;
    const t = (now - t0) / 1000;
    c.clearRect(0, 0, W, H);
    const a = mode === 'rage' ? Math.sin(t * 30) * 0.03 : -0.55 + Math.min(1, t / 4) * 0.55, R = mode === 'rage' ? 0.95 : 1.15 - Math.min(1, t / 4) * 0.12;
    const ctr = [0, 1.42, -1.45], cam = {pos: [Math.sin(a) * R, 1.6 + (mode === 'rage' ? (Math.random() - 0.5) * 0.03 : 0), -1.45 + Math.cos(a) * R], tgt: [0, 1.4, -1.45], fov: 0.72};
    B.head.rot[1] = Math.sin(t * 0.8) * 0.15; B.head.rot[0] = mode === 'rage' ? (Math.random() - 0.5) * 0.1 : Math.sin(t) * 0.03;
    const key = mode === 'rage' ? {pos: [0.4, 1.9, -0.6], c: [1, 0.15, 0.1], i: 3, k: 0.4} : {pos: [0.5, 2.1, -0.5], c: [1, 0.86, 0.66], i: 2.6, k: 0.35};
    render3D(c, W, H, [B.root], cam, {amb: [0.1, 0.09, 0.1], lights: [key, {pos: [-0.7, 1.7, -2.4], c: [0.45, 0.55, 0.9], i: 1.6, k: 0.3}, {pos: [0, 0.9, -0.6], c: [0.3, 0.25, 0.2], i: 0.5, k: 0.5}]});
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}


/* boss falls when beaten */
async function bossDeathAnim() {
  const B = SC.boss; if (!B || !FXON()) return;
  SC.dying = true; SC.rage = false; sfx('hurt'); buzz([60, 40, 120]);
  setLayer(B.root, 0); // falling back behind the table: sort it against the table again
  const e0 = B.eye.slice(), dir = Math.random() < 0.5 ? -1 : 1;
  await tween(320, k => { B.root.rot = [0.1 * Math.sin(k * Math.PI), 0, dir * 0.08 * k]; B.root.pos = [0, -0.03 * k, -1.45]; });
  await wait(260);
  await tween(1000, k => {
    const kk = k * k;
    B.root.rot = [-1.3 * kk, 0, dir * (0.08 + 0.25 * k)];
    B.root.pos = [dir * 0.1 * k, -0.42 * kk, -1.45 - 0.3 * k];
    for (let i = 0; i < 3; i++) B.eye[i] = e0[i] * (1 - k) + 12 * k;
    B.head.rot = [-0.5 * k, 0, dir * 0.3 * k];
  }, ease.lin);
  sfx('thud'); SC.shake = 0.7;
  const s = toApp([0, 0.8, -1.6]);
  if (s) for (let i = 0; i < 18; i++) pf({type: 'smoke', x: s.x + (Math.random() - 0.5) * 160, y: s.y + Math.random() * 10, vx: (Math.random() - 0.5) * 120, vy: -30 - Math.random() * 40, drag: 1.4, life: 1.1 + Math.random() * 0.6, size: 10 + Math.random() * 10, grow: 1.4, alpha: 0.35, tint: '120,105,90'});
  await wait(850);
}
