/* ================= mini 3D engine: flat-shaded, painter-sorted, low-res ================= */
const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
};
const IDM = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
function mMul(a, b) {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
    a[0] * b[9] + a[1] * b[10] + a[2] * b[11] + a[9], a[3] * b[9] + a[4] * b[10] + a[5] * b[11] + a[10], a[6] * b[9] + a[7] * b[10] + a[8] * b[11] + a[11]];
}
const mT = (x, y, z) => [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z];
const mS = (x, y, z) => [x, 0, 0, 0, y, 0, 0, 0, z, 0, 0, 0];
function mRX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c, 0, 0, 0]; }
function mRY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c, 0, 0, 0]; }
function mRZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1, 0, 0, 0]; }
const X = (...ms) => ms.reduce((a, b) => mMul(a, b));
function mApply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[9], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + m[10], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + m[11]]; }
function mLimb(p0, p1) {
  const d = V3.sub(p1, p0), y = V3.norm(d); let x = V3.cross(y, [0, 0, 1]);
  if (V3.len(x) < 1e-4) x = [1, 0, 0]; x = V3.norm(x); const z = V3.cross(x, y), o = V3.lerp(p0, p1, 0.5);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2], o[0], o[1], o[2]];
}
/* geometry (local, centred) */
function gBox(w, h, d) {
  const x = w / 2, y = h / 2, z = d / 2;
  const v = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]];
  const t = []; for (const [a, b, c, e] of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]]) t.push([a, b, c], [a, c, e]);
  return {v, t, ref: 'c'};
}
function gLathe(prof, seg) {
  const v = [], t = [];
  for (const [r, y] of prof) for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; v.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * seg + i, b = j * seg + (i + 1) % seg, c = (j + 1) * seg + (i + 1) % seg, e = (j + 1) * seg + i;
    t.push([a, b, c], [a, c, e]);
  }
  const cap = j => { if (prof[j][0] < 1e-6) return; const ci = v.length; v.push([0, prof[j][1], 0]); for (let i = 0; i < seg; i++) t.push([ci, j * seg + i, j * seg + (i + 1) % seg]); };
  cap(0); cap(prof.length - 1);
  return {v, t, ref: 'a'};
}
const gCyl = (rt, rb, h, seg) => gLathe([[rb, -h / 2], [rt, h / 2]], seg || 10);
function gSphere(r, seg, rings) { const p = []; for (let i = 0; i <= rings; i++) { const th = i / rings * Math.PI; p.push([Math.sin(th) * r, -Math.cos(th) * r]); } return gLathe(p, seg || 12); }
function gTorus(R, r, s1, s2) {
  const v = [], t = [];
  for (let i = 0; i < s1; i++) { const a = i / s1 * Math.PI * 2; for (let j = 0; j < s2; j++) { const b = j / s2 * Math.PI * 2, rr = R + Math.cos(b) * r; v.push([Math.cos(a) * rr, Math.sin(b) * r, Math.sin(a) * rr]); } }
  for (let i = 0; i < s1; i++) for (let j = 0; j < s2; j++) { const a = i * s2 + j, b = ((i + 1) % s1) * s2 + j, c = ((i + 1) % s1) * s2 + (j + 1) % s2, e = i * s2 + (j + 1) % s2; t.push([a, b, c], [a, c, e]); }
  return {v, t, ref: 't', R};
}
/* flat oval in the XY plane, split into rings so depth sorting stays close to the frame around it (v34: replaces square glass that poked out of round frames) */
function gDisc(rx, ry, n, rings) {
  const v = [[0, 0, 0]], t = [];
  for (let r = 1; r <= rings; r++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; v.push([Math.cos(a) * rx * r / rings, Math.sin(a) * ry * r / rings, 0]); }
  for (let i = 0; i < n; i++) t.push([0, 1 + i, 1 + (i + 1) % n]);
  for (let r = 1; r < rings; r++) { const b0 = 1 + (r - 1) * n, b1 = 1 + r * n; for (let i = 0; i < n; i++) { const j = (i + 1) % n; t.push([b0 + i, b1 + i, b1 + j]); t.push([b0 + i, b1 + j, b0 + j]); } }
  return {v, t, ref: 'two'};
}
function gQuad(w, h) { return {v: [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], t: [[0, 1, 2], [0, 2, 3]], ref: 'two'}; }
const mesh = () => ({v: [], t: []});
function add(m, g, xf, col, em, bias) {
  const base = m.v.length, two = g.ref === 'two';
  for (const p of g.v) m.v.push(mApply(xf || IDM, p));
  for (const tri of g.t) {
    let [a, b, c] = tri; const A = g.v[a], B = g.v[b], C = g.v[c];
    const n = V3.cross(V3.sub(B, A), V3.sub(C, A)); if (V3.len(n) < 1e-12) continue;
    if (!two) {
      const cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      let ref = [0, 0, 0];
      if (g.ref === 'a' && Math.abs(V3.norm(n)[1]) < 0.7) ref = [0, cen[1], 0];
      if (g.ref === 't') { const l = Math.hypot(cen[0], cen[2]) || 1; ref = [cen[0] / l * g.R, 0, cen[2] / l * g.R]; }
      if (V3.dot(n, V3.sub(cen, ref)) < 0) [b, c] = [c, b];
    }
    m.t.push([base + a, base + b, base + c, col, em || 0, two ? 1 : 0, bias || 0]);
  }
  return m;
}
function limb(m, p0, p1, r0, r1, col, seg) { add(m, gCyl(r1, r0, V3.len(V3.sub(p1, p0)), seg || 8), mLimb(p0, p1), col); }
function O(m, parent, layer) {
  const o = {mesh: m || null, pos: [0, 0, 0], rot: [0, 0, 0], scl: [1, 1, 1], vis: true, kids: [], tint: null, layer: layer === undefined ? 1 : layer};
  if (parent) parent.kids.push(o); return o;
}
/* draw order: table 0 → shadows 0.5 → seated demon 0.7 → gun, props, shells 1 (big table triangles must never paint over the gun) */
function setLayer(o, l) { o.layer = l; for (const k of o.kids) setLayer(k, l); }
function walk(o, pm, out, tint) {
  if (!o.vis) return;
  const m = mMul(pm, X(mT(o.pos[0], o.pos[1], o.pos[2]), mRY(o.rot[1]), mRZ(o.rot[2]), mRX(o.rot[0]), mS(o.scl[0], o.scl[1], o.scl[2])));
  o.m = m; o.tw = (o.tint && o.tint[3] > 0.001) ? o.tint : tint;
  if (o.mesh) out.push(o);
  for (const k of o.kids) walk(k, m, out, o.tw);
}
function camBasis(cam) { const f = V3.norm(V3.sub(cam.tgt, cam.pos)), r = V3.norm(V3.cross(f, [0, 1, 0])), u = V3.cross(r, f); return {f, r, u}; }
function project(cam, P, W, H) {
  const {f, r, u} = camBasis(cam), d = V3.sub(P, cam.pos), z = -V3.dot(d, f), foc = (H / 2) / Math.tan(cam.fov / 2);
  if (z > -0.01) return null;
  return [W / 2 + foc * V3.dot(d, r) / -z, H / 2 - foc * V3.dot(d, u) / -z, -z];
}
function render3D(ctx, W, H, roots, cam, env) {
  const list = []; for (const r of roots) walk(r, IDM, list, null);
  const {f, r: rg, u} = camBasis(cam), foc = (H / 2) / Math.tan(cam.fov / 2), cx = W / 2, cy = H / 2, tris = [];
  const L = env.lights.filter(l => l.i > 0.001);
  for (const o of list) {
    const m = o.m, mv = o.mesh.v, n = mv.length, wv = new Array(n), vv = new Array(n);
    for (let i = 0; i < n; i++) { const w = mApply(m, mv[i]); wv[i] = w; const d = V3.sub(w, cam.pos); vv[i] = [V3.dot(d, rg), V3.dot(d, u), -V3.dot(d, f)]; }
    for (const t of o.mesh.t) {
      const A = vv[t[0]], B = vv[t[1]], C = vv[t[2]];
      if (A[2] > -0.05 || B[2] > -0.05 || C[2] > -0.05) continue;
      const nv = V3.cross(V3.sub(B, A), V3.sub(C, A)), facing = V3.dot(nv, A);
      if (!t[5] && facing >= 0) continue;
      const WA = wv[t[0]], WB = wv[t[1]], WC = wv[t[2]];
      let nw = V3.norm(V3.cross(V3.sub(WB, WA), V3.sub(WC, WA)));
      if (t[5] && facing > 0) nw = V3.mul(nw, -1);
      const col = t[3]; let R, G, B2;
      if (t[4] > 0) { R = col[0] * t[4]; G = col[1] * t[4]; B2 = col[2] * t[4]; }
      else {
        const cen = [(WA[0] + WB[0] + WC[0]) / 3, (WA[1] + WB[1] + WC[1]) / 3, (WA[2] + WB[2] + WC[2]) / 3];
        let lr = env.amb[0], lgt = env.amb[1], lb = env.amb[2];
        for (const l of L) {
          const d = V3.sub(l.pos, cen), dl = V3.len(d) || 1, ndl = (nw[0] * d[0] + nw[1] * d[1] + nw[2] * d[2]) / dl;
          if (ndl <= 0) continue; const att = l.i / (1 + dl * dl * l.k) * ndl;
          lr += l.c[0] * att; lgt += l.c[1] * att; lb += l.c[2] * att;
        }
        R = col[0] * lr; G = col[1] * lgt; B2 = col[2] * lb;
      }
      if (o.tw) { const T = o.tw; R += (T[0] - R) * T[3]; G += (T[1] - G) * T[3]; B2 += (T[2] - B2) * T[3]; }
      /* decals (screens) sit a hair above their surface: nudge them toward the viewer from the front, away from it from behind */
      const depth = -(A[2] + B[2] + C[2]) / 3 + (t[6] ? (facing > 0 ? t[6] : -t[6]) : 0);
      if (env.fog) { const k = Math.min(1, Math.max(0, (depth - env.fog[0]) / (env.fog[1] - env.fog[0]))); R += (env.fogC[0] - R) * k; G += (env.fogC[1] - G) * k; B2 += (env.fogC[2] - B2) * k; }
      tris.push({l: o.layer, z: depth, p: [cx + foc * A[0] / -A[2], cy - foc * A[1] / -A[2], cx + foc * B[0] / -B[2], cy - foc * B[1] / -B[2], cx + foc * C[0] / -C[2], cy - foc * C[1] / -C[2]],
        c: 'rgb(' + (R > 255 ? 255 : R | 0) + ',' + (G > 255 ? 255 : G | 0) + ',' + (B2 > 255 ? 255 : B2 | 0) + ')'});
    }
  }
  tris.sort((a, b) => a.l - b.l || b.z - a.z);
  ctx.lineJoin = 'round'; ctx.lineWidth = 0.6;
  for (const T of tris) { const p = T.p; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.lineTo(p[4], p[5]); ctx.closePath(); ctx.fillStyle = T.c; ctx.strokeStyle = T.c; ctx.fill(); ctx.stroke(); }
  return tris.length;
}

/* ================= models ================= */
const COL = {
  felt: [38, 78, 54], feltDark: [28, 58, 40], wood: [92, 58, 34], woodDark: [58, 36, 22], metal: [62, 64, 70], steel: [120, 124, 132],
  black: [10, 10, 12], brass: [176, 140, 64], red: [190, 36, 36], blue: [40, 110, 190], white: [225, 222, 214], glove: [48, 42, 38]
};
function buildTable() {
  const root = O(null, null, 0), m = mesh();
  add(m, gBox(2.7, 0.06, 2.3), mT(0, 0.72, -0.2), COL.felt);
  add(m, gBox(2.86, 0.1, 0.1), mT(0, 0.73, 0.98), COL.wood);
  add(m, gBox(2.86, 0.1, 0.1), mT(0, 0.73, -1.38), COL.wood);
  add(m, gBox(0.1, 0.1, 2.46), mT(-1.4, 0.73, -0.2), COL.wood);
  add(m, gBox(0.1, 0.1, 2.46), mT(1.4, 0.73, -0.2), COL.wood);
  add(m, gBox(2.5, 0.002, 0.012), mT(0, 0.752, 0.35), COL.feltDark);
  add(m, gBox(2.5, 0.002, 0.012), mT(0, 0.752, -0.75), COL.feltDark);
  O(m, root, 0);
  return root;
}
function buildLamp() {
  const root = O(null), m = mesh(), bulb = [255, 230, 170];
  add(m, gCyl(0.004, 0.004, 1.2, 4), mT(0, 0.62, 0), COL.black);
  add(m, gLathe([[0.03, 0.03], [0.07, 0.0], [0.26, -0.16], [0.27, -0.17]], 14), IDM, [70, 66, 58]);
  add(m, gSphere(0.06, 10, 6), mT(0, -0.12, 0), bulb, 1.15);
  O(m, root); root.pos = [0, 2.3, -0.7];
  return root;
}
/* shotgun: barrel along +X, origin at the receiver */
const GUNC = {wood: [92, 58, 34], woodDark: [58, 36, 22], metal: [62, 64, 70], steel: [120, 124, 132]};
function buildGun() {
  const g = O(null), m = mesh(), rz = mRZ(-Math.PI / 2);
  add(m, gBox(0.27, 0.075, 0.046), mT(0, 0, 0), GUNC.metal);
  add(m, gBox(0.06, 0.03, 0.002), mT(0.02, 0.008, 0.024), COL.black);
  add(m, gBox(0.07, 0.11, 0.04), X(mT(-0.11, -0.07, 0), mRZ(0.35)), GUNC.woodDark);
  add(m, gTorus(0.03, 0.005, 10, 4), X(mT(-0.02, -0.05, 0), mRX(Math.PI / 2)), GUNC.metal);
  add(m, gBox(0.006, 0.03, 0.006), mT(-0.02, -0.045, 0), COL.black);
  add(m, gBox(0.44, 0.075, 0.042), X(mT(-0.34, -0.035, 0), mRZ(0.1)), GUNC.wood);
  add(m, gBox(0.02, 0.1, 0.046), X(mT(-0.56, -0.058, 0), mRZ(0.1)), COL.black);
  O(m, g);
  const bar = O(mesh(), g); bar.pos = [0.135, 0.012, 0];
  add(bar.mesh, gCyl(0.023, 0.023, 0.62, 10), X(mT(0.31, 0, 0), rz), GUNC.steel);
  add(bar.mesh, gCyl(0.017, 0.017, 0.5, 8), X(mT(0.25, -0.042, 0), rz), GUNC.metal);
  add(bar.mesh, gCyl(0.024, 0.024, 0.006, 12), X(mT(0.62, 0, 0), rz), [150, 154, 162]); add(bar.mesh, gCyl(0.014, 0.014, 0.004, 10), X(mT(0.624, 0, 0), rz), COL.black, 0.4);
  add(bar.mesh, gSphere(0.007, 6, 4), mT(0.6, 0.026, 0), COL.brass);
  const pump = O(mesh(), g); pump.pos = [0.36, -0.03, 0];
  add(pump.mesh, gCyl(0.031, 0.031, 0.2, 10), rz, GUNC.wood);
  for (const x of [-0.06, -0.02, 0.02, 0.06]) add(pump.mesh, gCyl(0.0315, 0.0315, 0.006, 10), X(mT(x, 0, 0), rz), GUNC.woodDark);
  const hands = O(null, g), hc = [180, 140, 120];
  const rear = mesh(); add(rear, gBox(0.09, 0.07, 0.07), X(mT(-0.12, -0.08, 0), mRZ(0.35)), hc); add(rear, gBox(0.03, 0.03, 0.06), mT(-0.05, -0.04, 0.012), hc);
  const front = mesh(); add(front, gBox(0.1, 0.05, 0.075), mT(0, -0.04, 0), hc);
  O(rear, hands); const fh = O(front, pump);
  return {g, bar, pump, hands, fh, hc};
}
const SHADOW = [20, 40, 28];
function buildShadow(rx, rz) { const m = mesh(); add(m, gCyl(1, 1, 0.002, 14), mS(rx, 1, rz), SHADOW); const o = O(m, null, 0.5); return o; }
function buildShell(live) {
  const m = mesh();
  add(m, gCyl(0.017, 0.017, 0.06, 8), mT(0, 0.008, 0), live ? COL.red : COL.blue);
  add(m, gCyl(0.019, 0.019, 0.016, 8), mT(0, -0.03, 0), COL.brass);
  return O(m);
}

/* bosses: torso starts at table height; head pivot at the neck */
function bodyParts(m, c) {
  const W = c.w || 1;
  add(m, gLathe([[0, 0.74], [0.3 * W, 0.75], [0.34 * W, 0.92], [0.38 * W, 1.12], [0.33 * W, 1.25], [0.14, 1.33], [0, 1.34]], 12), mS(1, 1, 0.62), c.coat);
  add(m, gCyl(0.07, 0.085, 0.14, 8), mT(0, 1.37, 0), c.neck || c.skin);
  for (const s of [-1, 1]) {
    const sh = [s * 0.33 * W, 1.18, 0], el = [s * 0.42 * W, 0.9, 0.2], wr = [s * 0.25, 0.8, 0.56];
    add(m, gSphere(0.085 * W, 8, 6), mT(sh[0], sh[1], sh[2]), c.coat);
    limb(m, sh, el, 0.08 * W, 0.07 * W, c.coat); limb(m, el, wr, 0.065 * W, 0.055 * W, c.sleeve || c.coat);
    add(m, gBox(0.1, 0.045, 0.13), mT(wr[0], 0.79, wr[2] + 0.07), c.hand || c.skin);
  }
}
function bossShell(c) { const root = O(null); root.pos = [0, 0, -1.45]; const body = O(mesh(), root); bodyParts(body.mesh, c); const head = O(mesh(), root); head.pos = [0, 1.4, 0]; return {root, body, head, eye: c.eye.slice(), eyeBase: c.eye.slice(), parts: {}}; }
function eyes(m, eye, x, y, z, r) { for (const s of [-1, 1]) add(m, gSphere(r, 8, 5), mT(s * x, y, z), eye, 1.25); }
function bButcher() {
  const skin = [178, 140, 126], c = {w: 1.32, coat: [74, 64, 58], skin, eye: [255, 205, 70]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  add(bm, gBox(0.52, 0.4, 0.02), mT(0, 1.0, 0.3), [116, 30, 26]);
  add(bm, gBox(0.12, 0.08, 0.004), mT(-0.1, 1.06, 0.312), [80, 16, 14]); add(bm, gBox(0.07, 0.12, 0.004), mT(0.12, 0.92, 0.312), [80, 16, 14]);
  add(bm, gBox(0.04, 0.3, 0.02), mT(-0.2, 1.28, 0.2), [116, 30, 26]); add(bm, gBox(0.04, 0.3, 0.02), mT(0.2, 1.28, 0.2), [116, 30, 26]);
  add(bm, gBox(0.24, 0.006, 0.13), mT(0.52, 0.776, -0.62), [176, 178, 184]); add(bm, gCyl(0.016, 0.016, 0.12, 6), X(mT(0.69, 0.78, -0.62), mRZ(-Math.PI / 2)), [60, 40, 28]);
  add(hm, gSphere(0.21, 12, 9), X(mT(0, 0.19, 0), mS(1.15, 1, 1)), skin);
  add(hm, gBox(0.32, 0.032, 0.09), mT(0, 0.258, 0.15), [150, 116, 104]);
  add(hm, gBox(0.27, 0.13, 0.17), mT(0, 0.06, 0.08), skin);
  add(hm, gBox(0.15, 0.016, 0.02), mT(0, 0.08, 0.168), [40, 18, 16]);
  for (const x of [-0.05, -0.016, 0.018, 0.052]) add(hm, gBox(0.006, 0.04, 0.012), mT(x, 0.08, 0.172), [60, 30, 26]);
  for (const s of [-1, 1]) add(hm, gSphere(0.045, 6, 4), mT(s * 0.235, 0.18, 0), [160, 122, 110]);
  add(hm, gBox(0.012, 0.11, 0.02), X(mT(0.12, 0.3, 0.13), mRZ(0.5)), [120, 70, 64]);
  eyes(hm, B.eye, 0.075, 0.205, 0.185, 0.022);
  return B;
}
function bGambler() {
  const skin = [216, 206, 192], c = {w: 0.95, coat: [72, 30, 92], sleeve: [62, 26, 80], skin, eye: [120, 255, 240]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  add(bm, gBox(0.12, 0.3, 0.02), mT(0, 1.15, 0.2), COL.white);
  add(bm, gCyl(0, 0.045, 0.08, 6), X(mT(-0.04, 1.3, 0.2), mRZ(-Math.PI / 2)), [200, 30, 40]); add(bm, gCyl(0, 0.045, 0.08, 6), X(mT(0.04, 1.3, 0.2), mRZ(Math.PI / 2)), [200, 30, 40]);
  add(hm, gSphere(0.17, 12, 9), X(mT(0, 0.21, 0), mS(0.92, 1.15, 0.95)), skin);
  add(hm, gCyl(0.29, 0.29, 0.02, 14), mT(0, 0.37, 0), COL.black);
  add(hm, gCyl(0.15, 0.16, 0.3, 12), mT(0, 0.53, 0), COL.black);
  add(hm, gCyl(0.162, 0.162, 0.05, 12), mT(0, 0.42, 0), [190, 30, 40]);
  add(hm, gBox(0.2, 0.05, 0.03), mT(0, 0.1, 0.13), [30, 10, 14]);
  for (let i = 0; i < 7; i++) { const x = -0.09 + i * 0.03; add(hm, gBox(0.024, 0.03, 0.012), mT(x, 0.1 + Math.abs(x) * 0.5, 0.15), COL.white); }
  add(hm, gTorus(0.042, 0.007, 12, 4), X(mT(0.065, 0.24, 0.15), mRX(Math.PI / 2)), COL.brass);
  add(hm, gCyl(0.003, 0.003, 0.16, 4), mT(0.1, 0.15, 0.15), COL.brass);
  eyes(hm, B.eye, 0.065, 0.24, 0.145, 0.018);
  const dice = [];
  for (const s of [-1, 1]) { const d = O(mesh(), B.root); add(d.mesh, gBox(0.09, 0.09, 0.09), IDM, COL.white); for (const [x, y, z] of [[0, 0, 0.046], [0.046, 0.02, 0.02], [0.046, -0.02, -0.02], [0, 0.046, 0], [-0.02, 0.046, -0.02], [0.02, 0.046, 0.02]]) add(d.mesh, gBox(0.016, 0.016, 0.016), mT(x, y, z), [20, 20, 20]); d.pos = [s * 0.45, 1.5, 0.1]; dice.push(d); }
  B.parts.dice = dice;
  return B;
}
function bDoctor() {
  const c = {w: 1.05, coat: [34, 34, 32], skin: [34, 34, 32], hand: [52, 46, 40], eye: [130, 255, 150]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  add(bm, gLathe([[0.36, 1.1], [0.3, 1.3], [0.18, 1.42], [0, 1.45]], 10), mS(1.05, 1, 0.7), [28, 28, 26]);
  add(hm, gSphere(0.2, 12, 9), mT(0, 0.18, -0.02), [30, 30, 28]);
  add(hm, gSphere(0.16, 12, 8), X(mT(0, 0.18, 0.06), mS(1, 1, 0.9)), [150, 118, 78]);
  add(hm, gCyl(0, 0.07, 0.34, 10), X(mT(0, 0.1, 0.3), mRX(Math.PI / 2 + 0.35)), [210, 198, 172]);
  for (const s of [-1, 1]) add(hm, gTorus(0.045, 0.01, 12, 4), X(mT(s * 0.068, 0.22, 0.17), mRX(Math.PI / 2)), COL.brass);
  eyes(hm, B.eye, 0.068, 0.22, 0.168, 0.036);
  add(hm, gCyl(0.33, 0.33, 0.02, 16), mT(0, 0.34, 0), [22, 22, 22]);
  add(hm, gCyl(0.16, 0.18, 0.16, 12), mT(0, 0.43, 0), [22, 22, 22]);
  add(hm, gCyl(0.182, 0.182, 0.03, 12), mT(0, 0.36, 0), [90, 60, 30]);
  add(bm, gCyl(0.012, 0.012, 0.16, 6), X(mT(-0.45, 0.79, -0.6), mRZ(Math.PI / 2), mRX(0.4)), [200, 220, 210]);
  add(bm, gCyl(0.003, 0.003, 0.06, 4), X(mT(-0.36, 0.79, -0.6), mRZ(Math.PI / 2)), COL.steel);
  return B;
}
function bTactician() {
  const c = {w: 1.0, coat: [30, 40, 66], skin: [205, 208, 216], hand: [210, 210, 214], eye: [110, 190, 255]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  for (const s of [-1, 1]) { add(bm, gBox(0.16, 0.03, 0.12), mT(s * 0.3, 1.27, 0), [196, 158, 60]); for (let i = 0; i < 4; i++) add(bm, gCyl(0.008, 0.008, 0.06, 4), mT(s * (0.24 + i * 0.035), 1.23, 0.05), [196, 158, 60]); }
  for (let i = 0; i < 3; i++) add(bm, gCyl(0.02, 0.02, 0.006, 8), X(mT(-0.13 + i * 0.045, 1.1, 0.24), mRX(Math.PI / 2)), [[200, 40, 40], [196, 158, 60], [60, 120, 200]][i]);
  add(bm, gCyl(0.1, 0.12, 0.12, 10), mT(0, 1.38, 0), [30, 40, 66]);
  add(hm, gSphere(0.19, 12, 10), X(mT(0, 0.22, 0), mS(0.86, 1.28, 0.95)), [206, 210, 220]);
  add(hm, gBox(0.24, 0.022, 0.06), mT(0, 0.25, 0.155), [110, 190, 255], 1.2);
  add(hm, gBox(0.03, 0.12, 0.34), mT(0, 0.44, -0.02), [150, 30, 36]);
  const ch = O(mesh(), B.root);
  add(ch.mesh, gBox(0.36, 0.01, 0.36), mT(-0.42, 0.757, 0.5), [30, 30, 30]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) add(ch.mesh, gBox(0.09, 0.012, 0.09), mT(-0.555 + i * 0.09, 0.759, 0.365 + j * 0.09), [200, 196, 184]);
  add(ch.mesh, gLathe([[0.03, 0.765], [0.026, 0.78], [0.014, 0.82], [0.024, 0.84], [0.0, 0.87]], 8), mT(-0.48, 0, 0.42), [230, 226, 214]);
  add(ch.mesh, gLathe([[0.034, 0.765], [0.03, 0.78], [0.016, 0.86], [0.03, 0.88], [0.0, 0.9]], 8), mT(-0.36, 0, 0.56), [26, 26, 28]);
  add(ch.mesh, gBox(0.008, 0.04, 0.008), mT(-0.36, 0.92, 0.56), [26, 26, 28]); add(ch.mesh, gBox(0.026, 0.008, 0.008), mT(-0.36, 0.925, 0.56), [26, 26, 28]);
  return B;
}
function bDealer() {
  const c = {w: 0.98, coat: [24, 62, 42], sleeve: [225, 222, 214], skin: [226, 220, 208], eye: [255, 196, 70]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  add(bm, gBox(0.12, 0.34, 0.02), mT(0, 1.12, 0.205), COL.white);
  add(bm, gBox(0.1, 0.035, 0.02), mT(0, 1.3, 0.21), COL.black);
  for (const s of [-1, 1]) add(bm, gCyl(0.07, 0.07, 0.03, 8), X(mT(s * 0.4, 0.94, 0.14), mRX(0.9)), [170, 30, 36]);
  add(hm, gSphere(0.18, 12, 9), X(mT(0, 0.2, 0), mS(0.95, 1.08, 1)), [226, 220, 208]);
  add(hm, gSphere(0.185, 12, 6), X(mT(0, 0.25, -0.03), mS(1, 0.8, 1)), [26, 22, 20]);
  add(hm, gCyl(0.188, 0.188, 0.04, 14), mT(0, 0.3, 0), [36, 120, 70]);
  add(hm, gCyl(0.2, 0.2, 0.008, 12), X(mT(0, 0.3, 0.13), mS(1, 1, 0.75)), [50, 160, 90]);
  for (const s of [-1, 1]) add(hm, gBox(0.05, 0.012, 0.02), X(mT(s * 0.07, 0.27, 0.165), mRZ(s * 0.25)), [40, 30, 28]);
  for (let i = 0; i < 9; i++) { const x = -0.08 + i * 0.02; add(hm, gBox(0.02, 0.006, 0.01), mT(x, 0.11 + x * x * 3, 0.168), [60, 20, 24]); if (i % 2 === 0) add(hm, gBox(0.004, 0.024, 0.01), mT(x, 0.11 + x * x * 3, 0.17), [60, 20, 24]); }
  eyes(hm, B.eye, 0.07, 0.22, 0.155, 0.02);
  const cards = O(mesh(), B.root);
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; add(cards.mesh, gQuad(0.07, 0.1), X(mT(-0.25, 0.86, 0.6), mRZ(a), mT(0, 0.05, 0), mRX(-0.5)), i % 2 ? [236, 232, 220] : [220, 210, 196]); add(cards.mesh, gQuad(0.02, 0.02), X(mT(-0.25, 0.86, 0.6), mRZ(a), mT(0, 0.075, 0.003), mRX(-0.5)), [180, 30, 36]); }
  return B;
}
function bHooded() {
  const c = {w: 1.0, coat: [42, 40, 48], skin: [42, 40, 48], hand: [60, 54, 52], eye: [235, 235, 245]}, B = bossShell(c), hm = B.head.mesh;
  add(hm, gLathe([[0.0, -0.02], [0.2, 0.0], [0.23, 0.15], [0.2, 0.32], [0.1, 0.42], [0, 0.44]], 12), IDM, [40, 38, 46]);
  add(hm, gSphere(0.15, 10, 7), X(mT(0, 0.16, 0.08), mS(1, 1.1, 0.8)), [8, 8, 10]);
  eyes(hm, B.eye, 0.055, 0.2, 0.215, 0.016);
  return B;
}
function bCollector() {
  const skin = [204, 186, 160], c = {w: 1.05, coat: [70, 48, 66], sleeve: [58, 40, 56], skin, hand: [150, 120, 96], eye: [255, 170, 230]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  B.handCol = c.hand;
  for (let i = 0; i < 6; i++) add(bm, gBox(0.11, 0.08, 0.025), mT(-0.27 + (i % 3) * 0.27, 0.92 + Math.floor(i / 3) * 0.2, 0.22), [92, 64, 86]);
  add(bm, gBox(0.66, 0.04, 0.44), mT(0, 1.36, 0), [120, 96, 60]);
  add(bm, gTorus(0.05, 0.008, 10, 4), X(mT(0.2, 1.22, 0.23), mRX(Math.PI / 2)), [210, 170, 70]);
  add(bm, gCyl(0.003, 0.003, 0.16, 4), X(mT(0.13, 1.28, 0.23), mRZ(0.8)), [210, 170, 70]);
  add(hm, gSphere(0.17, 12, 9), X(mT(0, 0.22, 0), mS(0.92, 1.22, 0.95)), skin);
  add(hm, gSphere(0.172, 12, 6), X(mT(0, 0.33, -0.02), mS(0.94, 0.55, 0.97)), [228, 214, 190]);
  for (const sx of [-1, 1]) {
    add(hm, gTorus(0.045, 0.009, 14, 4), X(mT(sx * 0.065, 0.22, 0.16), mRX(Math.PI / 2)), [210, 170, 70]);
    add(hm, gDisc(0.041, 0.041, 12, 2), mT(sx * 0.065, 0.22, 0.162), [255, 210, 240], 0.55);
  }
  add(hm, gBox(0.05, 0.008, 0.01), mT(0, 0.225, 0.168), [210, 170, 70]);
  add(hm, gBox(0.1, 0.01, 0.012), mT(0, 0.09, 0.15), [90, 40, 50]);
  eyes(hm, B.eye, 0.065, 0.22, 0.172, 0.016);
  const jars = O(mesh(), B.root);
  const jc = [[120, 220, 160], [255, 140, 90], [140, 170, 255], [240, 220, 90]];
  for (let i = 0; i < 4; i++) {
    const x = -0.5 + i * 0.11, z = 0.46 + (i % 2) * 0.06;
    add(jars.mesh, gCyl(0.035, 0.035, 0.12, 8), mT(x, 0.82, z), [200, 210, 220]);
    add(jars.mesh, gSphere(0.026, 6, 4), mT(x, 0.81, z), jc[i], 1.2);
    add(jars.mesh, gCyl(0.038, 0.038, 0.02, 8), mT(x, 0.89, z), [120, 90, 60]);
  }
  B.parts.jars = jars;
  return B;
}
function bPale() {
  const skin = [236, 236, 240], c = {w: 0.95, coat: [214, 214, 222], sleeve: [196, 196, 206], skin, hand: [228, 228, 234], eye: [170, 210, 255]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  B.handCol = c.hand;
  add(bm, gLathe([[0.4, 0.75], [0.36, 1.0], [0.3, 1.25], [0.22, 1.38], [0, 1.42]], 12), mS(1.1, 1, 0.75), [226, 226, 234]);
  for (let i = 0; i < 5; i++) add(bm, gBox(0.012, 0.5, 0.012), mT(-0.24 + i * 0.12, 1.0, 0.26), [180, 180, 196]);
  add(hm, gSphere(0.16, 12, 9), X(mT(0, 0.2, 0), mS(0.9, 1.3, 0.92)), skin);
  add(hm, gSphere(0.055, 10, 7), mT(0, 0.24, 0.13), [20, 24, 40]);
  add(hm, gSphere(0.036, 10, 7), mT(0, 0.24, 0.165), B.eye, 1.6);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, r = 0.15;
    add(hm, gCyl(0.004, 0.018, 0.12 + (i % 2) * 0.06, 4), X(mT(Math.cos(a) * r, 0.42, Math.sin(a) * r * 0.9), mRZ(-Math.cos(a) * 0.25), mRX(Math.sin(a) * 0.25)), [250, 248, 255], 0.35);
  }
  add(hm, gTorus(0.155, 0.012, 16, 4), mT(0, 0.39, 0), [250, 248, 255], 0.35);
  return B;
}
function bDigger() {
  const skin = [192, 188, 168], c = {w: 0.9, coat: [58, 50, 40], sleeve: [50, 42, 33], skin, hand: [112, 98, 78], eye: [170, 225, 255]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  B.handCol = c.hand;
  add(bm, gBox(0.62, 0.05, 0.42), mT(0, 0.98, 0), [92, 74, 46]);
  add(bm, gBox(0.06, 0.06, 0.02), mT(0.08, 0.98, 0.215), [150, 130, 70]);
  for (const [x, y] of [[-0.18, 1.12], [0.14, 0.86], [0.22, 1.2], [-0.1, 0.84]]) add(bm, gBox(0.09, 0.05, 0.006), mT(x, y, 0.22), [72, 58, 40]);
  limb(bm, [-0.42, 0.82, 0.32], [0.3, 1.72, -0.18], 0.022, 0.022, [96, 70, 44]);
  add(bm, gBox(0.2, 0.26, 0.018), X(mT(0.36, 1.86, -0.24), mRZ(-0.68), mRX(0.2)), [84, 88, 92]);
  add(bm, gBox(0.12, 0.03, 0.03), X(mT(-0.44, 0.8, 0.34), mRZ(-0.68)), [96, 70, 44]);
  add(bm, gLathe([[0.36, 1.08], [0.34, 1.28], [0.2, 1.4], [0, 1.42]], 10), mS(1.05, 1, 0.72), [66, 58, 46]);
  add(hm, gLathe([[0.0, -0.04], [0.22, -0.02], [0.25, 0.16], [0.22, 0.34], [0.12, 0.46], [0, 0.5]], 12), X(mT(0, 0, -0.11), mS(1.02, 1, 0.78)), [70, 60, 46]);
  add(hm, gTorus(0.2, 0.025, 14, 4), X(mT(0, 0.2, 0.06), mRX(Math.PI / 2 - 0.15), mS(0.95, 1.25, 1)), [56, 48, 36]);
  add(hm, gSphere(0.15, 12, 9), X(mT(0, 0.17, 0.05), mS(0.86, 1.22, 0.9)), skin);
  for (const s of [-1, 1]) add(hm, gSphere(0.036, 8, 5), X(mT(s * 0.058, 0.22, 0.165), mS(1, 0.85, 0.5)), [20, 18, 22]);
  add(hm, gBox(0.014, 0.05, 0.03), mT(0, 0.16, 0.19), [150, 144, 124]);
  add(hm, gBox(0.11, 0.008, 0.012), mT(0, 0.075, 0.178), [40, 30, 28]);
  for (let i = 0; i < 5; i++) add(hm, gBox(0.004, 0.03, 0.012), mT(-0.048 + i * 0.024, 0.075, 0.18), [40, 30, 28]);
  eyes(hm, B.eye, 0.058, 0.22, 0.182, 0.014);
  const lan = O(mesh(), B.root);
  add(lan.mesh, gBox(0.1, 0.012, 0.1), mT(0.46, 0.762, 0.48), [40, 36, 30]);
  add(lan.mesh, gBox(0.1, 0.012, 0.1), mT(0.46, 0.92, 0.48), [40, 36, 30]);
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(lan.mesh, gBox(0.01, 0.16, 0.01), mT(0.46 + dx * 0.045, 0.84, 0.48 + dz * 0.045), [40, 36, 30]);
  add(lan.mesh, gSphere(0.035, 8, 6), mT(0.46, 0.83, 0.48), [255, 190, 90], 1.6);
  add(lan.mesh, gTorus(0.03, 0.005, 10, 4), mT(0.46, 0.95, 0.48), [40, 36, 30]);
  B.parts.lantern = lan;
  return B;
}
const BOSS_BUILD = {collector: bCollector, pale: bPale, digger: bDigger, butcher: bButcher, gambler: bGambler, doctor: bDoctor, tactician: bTactician, dealer: bDealer, p2: bHooded};

/* props for item animations */
const PROP_PAL = {
  magnifier: [{r: [150, 110, 50], l: [170, 210, 230], h: [60, 36, 22], e: 0.55}, {r: [214, 172, 60], l: [255, 80, 70], h: [28, 24, 24], e: 1.1}],
  beer: [{c: [176, 30, 30], b: [220, 210, 190], t: [120, 124, 132]}, {c: [26, 24, 28], b: [214, 170, 70], t: [214, 170, 70]}],
  saw: [{b: [190, 194, 200], t: [170, 174, 180], h: [120, 70, 36], e: 0}, {b: [44, 34, 58], t: [190, 110, 255], h: [26, 22, 28], e: 1.2}],
  smoke: [{p: [236, 232, 222], f: [210, 140, 60], tip: [255, 120, 40], w: 0.008}, {p: [118, 70, 38], f: [212, 168, 60], tip: [255, 90, 30], w: 0.015}],
  cuffs: [{r: [190, 194, 204], c: [150, 154, 164]}, {r: [232, 192, 70], c: [200, 158, 48]}],
  inverter: [{a: [200, 40, 40], b: [40, 110, 200], r: [120, 124, 132]}, {a: [236, 232, 224], b: [22, 22, 24], r: [204, 170, 80]}],
  phone: [{c: [40, 42, 46], s: [120, 255, 160], k: [150, 150, 150]}, {c: [204, 162, 58], s: [255, 80, 80], k: [96, 72, 30]}],
  pills: [{a: [210, 120, 30], c: [230, 226, 214], l: [230, 226, 214]}, {a: [60, 150, 240], c: [240, 220, 90], l: [255, 240, 200]}],
  jammer: [{c: [26, 26, 28], a: [60, 60, 64], led: [255, 40, 40], s: [40, 200, 80]}, {c: [72, 82, 50], a: [40, 44, 34], led: [80, 180, 255], s: [255, 190, 60]}],
  mirror: [{f: [180, 150, 70], g: [200, 220, 235], e: 0.85}, {f: [204, 208, 218], g: [120, 64, 180], e: 0.3}]
};
function propMesh(name) {
  const m = mesh(), alt = (typeof itemAlt === 'function' && itemAlt(name)) ? 1 : 0, P = PROP_PAL[name] ? PROP_PAL[name][alt] : null;
  switch (name) {
    case 'magnifier': add(m, gTorus(0.07, alt ? 0.016 : 0.012, 16, 5), mRX(Math.PI / 2), P.r); add(m, gDisc(0.063, 0.063, 16, 3), IDM, P.l, P.e); add(m, gCyl(0.014, 0.012, 0.13, 6), mT(0, -0.14, 0), P.h); if (alt) add(m, gSphere(0.016, 6, 4), mT(0, -0.21, 0), P.r); break;
    case 'beer': add(m, gCyl(0.04, 0.04, 0.13, 12), IDM, P.c); add(m, gCyl(0.041, 0.041, 0.03, 12), mT(0, 0.02, 0), P.b); add(m, gCyl(0.034, 0.04, 0.012, 12), mT(0, 0.07, 0), P.t); break;
    case 'saw': add(m, gBox(0.36, 0.07, 0.004), IDM, P.b); for (let i = 0; i < 12; i++) add(m, gBox(0.014, 0.014, 0.004), X(mT(-0.165 + i * 0.03, -0.04, 0), mRZ(Math.PI / 4)), P.t, P.e); add(m, gBox(0.1, 0.09, 0.03), mT(0.22, 0.01, 0), P.h); break;
    case 'smoke': add(m, gCyl(P.w, P.w, 0.07, 6), mT(0, 0.01, 0), P.p); add(m, gCyl(P.w + 0.0005, P.w + 0.0005, alt ? 0.012 : 0.03, 6), mT(0, alt ? -0.01 : -0.04, 0), P.f); add(m, gCyl(P.w, P.w, 0.008, 6), mT(0, 0.05, 0), P.tip, 1.3); break;
    case 'cuffs': for (const s of [-1, 1]) add(m, gTorus(0.045, 0.009, 14, 4), mT(s * 0.07, 0, 0), P.r, alt ? 0.25 : 0); add(m, gBox(0.05, 0.012, 0.012), IDM, P.c); break;
    case 'inverter': add(m, gCyl(0.05, 0.05, 0.04, 12), mT(0, 0.02, 0), P.a); add(m, gCyl(0.05, 0.05, 0.04, 12), mT(0, -0.02, 0), P.b); add(m, gTorus(0.052, 0.006, 14, 4), IDM, P.r); if (alt) for (const s of [-1, 1]) add(m, gSphere(0.012, 6, 4), mT(s * 0.025, s * 0.02, 0.05), s > 0 ? P.b : P.a); break;
    case 'phone': add(m, gBox(0.06, 0.1, 0.016), mT(0, -0.05, 0), P.c); add(m, gBox(0.06, 0.1, 0.016), mT(0, 0.05, -0.004), P.c); add(m, gQuad(0.045, 0.06), mT(0, 0.055, 0.0045), P.s, 0.9, 0.03); for (let i = 0; i < 6; i++) add(m, gBox(0.012, 0.008, 0.004), mT(-0.014 + (i % 3) * 0.014, -0.04 - Math.floor(i / 3) * 0.016, 0.009), P.k); if (alt) add(m, gCyl(0.004, 0.004, 0.06, 4), mT(0.022, 0.13, -0.004), P.k); break;
    case 'pills': add(m, gCyl(0.032, 0.032, 0.08, 10), IDM, P.a); add(m, gCyl(0.035, 0.035, 0.025, 10), mT(0, 0.052, 0), P.c); add(m, gBox(0.05, 0.035, 0.002), mT(0, 0, 0.033), P.l); break;
    case 'jammer': add(m, gBox(0.09, 0.06, 0.03), IDM, P.c); add(m, gCyl(0.004, 0.004, 0.12, 4), mT(0.03, 0.09, 0), P.a); add(m, gSphere(0.009, 6, 4), mT(0.03, 0.155, 0), P.led, 1.4); add(m, gQuad(0.05, 0.025), mT(-0.01, 0, 0.0155), P.s, 0.8, 0.03); if (alt) { add(m, gCyl(0.004, 0.004, 0.09, 4), mT(-0.03, 0.075, 0), P.a); add(m, gSphere(0.008, 6, 4), mT(-0.03, 0.125, 0), P.led, 1.4); } break;
    case 'mirror': add(m, gTorus(0.08, 0.01, 18, 4), X(mRX(Math.PI / 2), mS(1, 1, 1.3)), P.f); add(m, gDisc(0.073, 0.097, 18, 3), IDM, P.g, P.e); add(m, gCyl(0.012, 0.012, 0.12, 6), mT(0, -0.17, 0), P.f); break;
    case 'pill': add(m, gSphere(0.012, 6, 4), mT(0, 0.01, 0), [220, 40, 40]); add(m, gSphere(0.012, 6, 4), mT(0, -0.01, 0), COL.white); break;
  }
  return O(m);
}

