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
let HI_RES = 0; /* v46: set while demons are built so their big round shapes get more segments */
function gLathe(prof, seg) {
  if (HI_RES && seg >= 8) { let mr = 0; for (const p of prof) mr = Math.max(mr, p[0]); if (mr > 0.09) seg = Math.round(seg * HI_RES); }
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
function gSphere(r, seg, rings) { if (HI_RES && r > 0.09 && rings) rings = Math.round(rings * 1.35); const p = []; for (let i = 0; i <= rings; i++) { const th = i / rings * Math.PI; p.push([Math.sin(th) * r, -Math.cos(th) * r]); } return gLathe(p, seg || 12); }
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
/* v41: a flat grid in the XZ plane (two-sided), for big surfaces that need lighting falloff and a texture without distortion */
function gGrid(w, d, nx, nz) {
  const v = [], t = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) v.push([-w / 2 + w * i / nx, 0, -d / 2 + d * j / nz]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 2, e = a + nx + 1; t.push([a, e, c], [a, c, b]); }
  return {v, t, ref: 'two'};
}
/* ---- v41: detail textures ----
   grey-centred procedural images (128 = no change), blended over the already lit colour with soft-light,
   so lighting, fog and tints stay exactly as before and the texture only adds grain. A textured triangle carries
   t[7] = {k: texture, s: px per unit, o: [u, v] offset, a: strength}; uv is a planar projection of its mesh-space
   vertices onto the plane its normal faces most. */
const TEXDEF = {}, TEXC = {}, TEXPAT = new WeakMap();
/* the grey image becomes white/black specks with alpha, drawn source-over: much cheaper than a blend mode */
function texAlpha(cv) {
  const c = cv.getContext('2d'), im = c.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = d[i] - 128; d[i] = d[i + 1] = d[i + 2] = v > 0 ? 255 : 0; d[i + 3] = Math.min(255, Math.abs(v) * 2.2); }
  c.putImageData(im, 0, 0); return cv;
}
const texImg = k => TEXC[k] || (TEXC[k] = texAlpha(TEXDEF[k]()));
function texPat(ctx, k) { let m = TEXPAT.get(ctx); if (!m) TEXPAT.set(ctx, m = {}); return m[k] || (m[k] = ctx.createPattern(texImg(k), 'repeat')); }
function texFrom(m, from, spec) { for (let i = from; i < m.t.length; i++) m.t[i][7] = spec; return m; }
function addT(m, g, xf, col, spec, em) { const i0 = m.t.length; add(m, g, xf, col, em); return texFrom(m, i0, spec); }
/* texture-only triangles: no colour of their own, just the texture laid over whatever was drawn beneath (keep few of these: each costs a clip) */
function addTexOnly(m, g, xf, spec) { return addT(m, g, xf, [0, 0, 0], Object.assign({only: true}, spec)); }
function texUV(t, mv) {
  const P = mv[t[0]], Q = mv[t[1]], R = mv[t[2]], n = V3.cross(V3.sub(Q, P), V3.sub(R, P));
  const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
  const [i, j] = ay >= ax && ay >= az ? [0, 2] : ax >= az ? [2, 1] : [0, 1];
  const sp = t[7], s = sp.s, o = sp.o || [0, 0], sj = j === 1 ? -s : s;
  if (sp.rot) return [P[j] * sj + o[0], P[i] * s + o[1], Q[j] * sj + o[0], Q[i] * s + o[1], R[j] * sj + o[0], R[i] * s + o[1]];
  if (sp.sw && i === 0 && j === 2) return [P[2] * s + o[0], P[0] * s + o[1], Q[2] * s + o[0], Q[0] * s + o[1], R[2] * s + o[0], R[0] * s + o[1]];
  return [P[i] * s + o[0], P[j] * sj + o[1], Q[i] * s + o[0], Q[j] * sj + o[1], R[i] * s + o[0], R[j] * sj + o[1]];
}
function drawTex(ctx, p, x) {
  const q = x.uv, du1 = q[2] - q[0], dv1 = q[3] - q[1], du2 = q[4] - q[0], dv2 = q[5] - q[1], det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-6) return;
  const dx1 = p[2] - p[0], dy1 = p[3] - p[1], dx2 = p[4] - p[0], dy2 = p[5] - p[1];
  const a = (dx1 * dv2 - dx2 * dv1) / det, c = (du1 * dx2 - du2 * dx1) / det, b = (dy1 * dv2 - dy2 * dv1) / det, d = (du1 * dy2 - du2 * dy1) / det;
  const e = p[0] - a * q[0] - c * q[1], f = p[1] - b * q[0] - d * q[1];
  ctx.save(); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.lineTo(p[4], p[5]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, d, e, f); ctx.globalAlpha = x.a; ctx.fillStyle = texPat(ctx, x.k);
  const um = Math.min(q[0], q[2], q[4]), vm = Math.min(q[1], q[3], q[5]);
  ctx.fillRect(um - 1, vm - 1, Math.max(q[0], q[2], q[4]) - um + 2, Math.max(q[1], q[3], q[5]) - vm + 2);
  ctx.restore();
}
/* procedural textures; deterministic so every device draws the same table */
function texRng(seed) { let x = seed >>> 0 || 1; return () => ((x ^= x << 13, x ^= x >>> 17, x ^= x << 5) >>> 0) / 4294967296; }
function texCanvas(w, h, paint, noise, seed) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, w, h); paint(c, texRng(seed));
  if (noise) { const im = c.getImageData(0, 0, w, h), d = im.data, r = texRng(seed + 7); for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * noise; d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(im, 0, 0); }
  return cv;
}
TEXDEF.felt = () => texCanvas(512, 448, (c, r) => {
  /* fibres */
  c.lineWidth = 1; for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 448, a = r() * 6.28, l = 3 + r() * 8, g = 96 + r() * 68 | 0; c.strokeStyle = `rgba(${g},${g},${g},.55)`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  /* worn, slightly lighter patches where the two players lean */
  for (const [x, y, rr] of [[256, 400, 150], [256, 70, 120]]) { const g = c.createRadialGradient(x, y, 10, x, y, rr); g.addColorStop(0, 'rgba(178,178,178,.6)'); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 448); }
  /* a faded ring and star printed in the middle */
  c.strokeStyle = 'rgba(92,92,92,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(256, 236, 112, 0, 7); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(256, 236, 100, 0, 7); c.stroke();
  c.beginPath(); for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 + k * 4 * Math.PI / 5; c[k ? 'lineTo' : 'moveTo'](256 + Math.cos(a) * 100, 236 + Math.sin(a) * 100); } c.stroke();
  /* chalk lines for where the shells and items sit */
  c.strokeStyle = 'rgba(160,160,160,.35)'; c.lineWidth = 2; c.setLineDash([10, 7]); c.strokeRect(40, 300, 432, 80); c.strokeRect(40, 96, 432, 70); c.setLineDash([]);
  /* stains and a few cigarette burns */
  for (let i = 0; i < 9; i++) { const x = 30 + r() * 452, y = 30 + r() * 388, rr = 10 + r() * 26, g = c.createRadialGradient(x, y, 1, x, y, rr); g.addColorStop(0, 'rgba(96,96,96,.5)'); g.addColorStop(0.7, 'rgba(110,110,110,.35)'); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rr, rr * (0.6 + r() * 0.4), r() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 5; i++) { const x = 40 + r() * 432, y = 40 + r() * 368; c.fillStyle = 'rgba(30,30,30,.8)'; c.beginPath(); c.ellipse(x, y, 3 + r() * 3, 2 + r() * 2, r() * 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,70,70,.5)'; c.lineWidth = 2; c.stroke(); }
}, 26, 11);
TEXDEF.wood = () => texCanvas(256, 64, (c, r) => {
  const im = c.getImageData(0, 0, 256, 64), d = im.data, ph = [r() * 6, r() * 6, r() * 6];
  for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) {
    const u = x / 256 * Math.PI * 2, w = y / 64 * Math.PI * 2 * 5 + 0.9 * Math.sin(u * 2 + ph[0]) + 0.35 * Math.sin(u * 7 + ph[1]) + 0.25 * Math.sin(y * 0.7 + ph[2]);
    const v = 128 + 26 * Math.sin(w) + 14 * Math.sin(w * 3.1) * Math.sin(u * 3), i = (y * 256 + x) * 4; d[i] = d[i + 1] = d[i + 2] = v;
  }
  c.putImageData(im, 0, 0);
  for (let i = 0; i < 3; i++) { const x = r() * 256, y = 8 + r() * 48; c.strokeStyle = 'rgba(70,70,70,.6)'; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x, y, 6 + k * 4, 2.5 + k * 1.6, 0, 0, 7); c.stroke(); } }
}, 14, 23);
TEXDEF.plaster = () => texCanvas(256, 256, (c, r) => {
  for (let i = 0; i < 90; i++) { const x = r() * 256, y = r() * 256, rr = 8 + r() * 40, g = 128 + (r() - 0.5) * 34 | 0; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { const gr = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); gr.addColorStop(0, `rgba(${g},${g},${g},.5)`); gr.addColorStop(1, `rgba(${g},${g},${g},0)`); c.fillStyle = gr; c.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2); } }
  c.strokeStyle = 'rgba(80,80,80,.45)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { let x = r() * 256, y = r() * 256; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (r() - 0.5) * 22; y += 4 + r() * 10; c.lineTo(x, y); } c.stroke(); }
  const g = c.createLinearGradient(0, 200, 0, 256); g.addColorStop(0, 'rgba(128,128,128,0)'); g.addColorStop(1, 'rgba(104,104,104,.35)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
}, 22, 37);
TEXDEF.plastic = () => texCanvas(64, 64, (c, r) => { for (let i = 0; i < 40; i++) { const g = 118 + r() * 20 | 0; c.fillStyle = `rgba(${g},${g},${g},.6)`; c.fillRect(r() * 64, r() * 64, 2, 2); } }, 12, 53);
TEXDEF.can = () => texCanvas(256, 128, (c, r) => {
  c.fillStyle = 'rgba(200,200,200,.6)'; c.fillRect(0, 40, 256, 6); c.fillRect(0, 86, 256, 3);
  c.fillStyle = 'rgba(60,60,60,.5)'; c.fillRect(120, 0, 2, 128); for (let i = 0; i < 6; i++) c.fillRect(20 + i * 38, 96, 22, 2);
}, 14, 61);
TEXDEF.label = () => texCanvas(256, 96, (c, r) => {
  c.fillStyle = 'rgba(220,220,220,.5)'; c.fillRect(0, 0, 256, 96); c.fillStyle = 'rgba(40,40,40,.8)'; c.font = 'bold 20px sans-serif'; c.fillText('Rx', 14, 34); c.fillText('Rx', 142, 34);
  c.fillStyle = 'rgba(70,70,70,.6)'; for (let i = 0; i < 5; i++) { c.fillRect(14, 46 + i * 9, 70 + r() * 30, 3); c.fillRect(142, 46 + i * 9, 70 + r() * 30, 3); }
  c.fillStyle = 'rgba(90,40,40,.5)'; c.fillRect(0, 0, 256, 6); c.fillRect(0, 90, 256, 6);
}, 10, 67);
TEXDEF.metal = () => texCanvas(128, 64, (c, r) => {
  for (let i = 0; i < 260; i++) { const y = r() * 64, g = 110 + r() * 40 | 0; c.strokeStyle = `rgba(${g},${g},${g},.5)`; c.lineWidth = 0.6 + r(); c.beginPath(); c.moveTo(-10, y); c.lineTo(138, y + (r() - 0.5) * 2); c.stroke(); }
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(80,72,64,.35)'; c.beginPath(); c.arc(r() * 128, r() * 64, 2 + r() * 5, 0, 7); c.fill(); }
}, 10, 41);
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
      let fk = 0; if (env.fog) { const k = fk = Math.min(1, Math.max(0, (depth - env.fog[0]) / (env.fog[1] - env.fog[0]))); R += (env.fogC[0] - R) * k; G += (env.fogC[1] - G) * k; B2 += (env.fogC[2] - B2) * k; }
      const tx = t[7] && !env.noTex && fk < 0.95 ? {k: t[7].k, a: t[7].a * (1 - fk) * (o.tw ? 1 - o.tw[3] : 1), uv: texUV(t, mv)} : null;
      tris.push({tx, only: t[7] && t[7].only, l: o.layer, z: depth, p: [cx + foc * A[0] / -A[2], cy - foc * A[1] / -A[2], cx + foc * B[0] / -B[2], cy - foc * B[1] / -B[2], cx + foc * C[0] / -C[2], cy - foc * C[1] / -C[2]],
        c: 'rgb(' + (R > 255 ? 255 : R | 0) + ',' + (G > 255 ? 255 : G | 0) + ',' + (B2 > 255 ? 255 : B2 | 0) + ')'});
    }
  }
  tris.sort((a, b) => a.l - b.l || b.z - a.z);
  ctx.lineJoin = 'round'; ctx.lineWidth = 0.6;
  for (const T of tris) { const p = T.p; if (!T.only) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.lineTo(p[4], p[5]); ctx.closePath(); ctx.fillStyle = T.c; ctx.strokeStyle = T.c; ctx.fill(); ctx.stroke(); } if (T.tx) drawTex(ctx, p, T.tx); }
  return tris.length;
}

/* ================= models ================= */
const COL = {
  felt: [38, 78, 54], feltDark: [28, 58, 40], wood: [92, 58, 34], woodDark: [58, 36, 22], metal: [62, 64, 70], steel: [120, 124, 132],
  black: [10, 10, 12], brass: [176, 140, 64], red: [190, 36, 36], blue: [40, 110, 190], white: [225, 222, 214], glove: [48, 42, 38]
};
function buildTable() {
  const root = O(null, null, 0), m = mesh();
  /* v41: the felt is a 12x10 grid (the lamp's pool of light now falls off across it) carrying one table-sized texture */
  const TS = 512 / 2.7;
  add(m, gGrid(2.7, 2.3, 8, 6), mT(0, 0.75, -0.2), COL.felt);
  addT(m, gBox(2.86, 0.1, 0.1), mT(0, 0.73, 0.98), COL.wood, {k: 'wood', s: 260, a: 0.9});
  add(m, gBox(2.86, 0.1, 0.1), mT(0, 0.73, -1.38), COL.wood);
  add(m, gBox(0.1, 0.1, 2.46), mT(-1.4, 0.73, -0.2), COL.wood);
  add(m, gBox(0.1, 0.1, 2.46), mT(1.4, 0.73, -0.2), COL.wood);
  /* the felt texture: a coarse overlay just inside the rim, drawn after the table and before shadows / boss / props */
  const ov = mesh(); addTexOnly(ov, gGrid(2.58, 2.18, 4, 3), mT(0, 0.7502, -0.2), {k: 'felt', s: TS, o: [256, 1.35 * TS], a: 1});
  O(ov, root, 0.25);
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
  addT(m, gBox(0.27, 0.075, 0.046), mT(0, 0, 0), GUNC.metal, {k: 'metal', s: 500, a: 0.5});
  add(m, gBox(0.06, 0.03, 0.002), mT(0.02, 0.008, 0.024), COL.black);
  add(m, gBox(0.07, 0.11, 0.04), X(mT(-0.11, -0.07, 0), mRZ(0.35)), GUNC.woodDark);
  add(m, gTorus(0.03, 0.005, 10, 4), X(mT(-0.02, -0.05, 0), mRX(Math.PI / 2)), GUNC.metal);
  add(m, gBox(0.006, 0.03, 0.006), mT(-0.02, -0.045, 0), COL.black);
  addT(m, gBox(0.44, 0.075, 0.042), X(mT(-0.34, -0.035, 0), mRZ(0.1)), GUNC.wood, {k: 'wood', s: 520, a: 0.5});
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
  }
}
/* v46: arms are a two-bone rig rebuilt each frame (shoulder fixed on the body, elbow solved, hand placed at a target),
   so hands can leave the table, hold props and gesture; geometry is cached and only re-transformed */
const RIG_G = {};
const rigG = (k, f) => RIG_G[k] || (RIG_G[k] = f());
function armSetup(B, c) {
  const W = c.w || 1, node = O(mesh(), B.body), sides = [-1, 1].map(s => {
    const sh = [s * 0.33 * W, 1.18, 0], el = [s * 0.42 * W, 0.9, 0.2], wr = [s * 0.25, 0.8, 0.56];
    return {s, sh, rest: wr, wr: wr.slice(), el: el.slice(), L1: V3.len(V3.sub(el, sh)), L2: V3.len(V3.sub(wr, el)), pole: [s * 0.75, -0.55, -0.35], fwd: [0, -0.18, 1], tgt: null, grip: 0};
  });
  B.arm = {W, coat: c.coat, sleeve: c.sleeve || c.coat, hand: c.hand || c.skin, node, sides, opt: {}};
  armBuild(B);
}
function armSolve(a) {
  const d0 = V3.sub(a.wr, a.sh), dl = V3.len(d0), d = Math.max(Math.abs(a.L1 - a.L2) + 1e-3, Math.min(a.L1 + a.L2 - 1e-3, dl)), dir = V3.mul(d0, 1 / (dl || 1));
  const wr = V3.add(a.sh, V3.mul(dir, d)), x = (a.L1 * a.L1 - a.L2 * a.L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a.L1 * a.L1 - x * x));
  let p = V3.sub(a.pole, V3.mul(dir, V3.dot(a.pole, dir))); const pl = V3.len(p); p = pl > 1e-4 ? V3.mul(p, 1 / pl) : [0, -1, 0];
  a.el = V3.add(V3.add(a.sh, V3.mul(dir, x)), V3.mul(p, h)); return wr;
}
function armBuild(B) {
  const A = B.arm, m = A.node.mesh, W = A.W, o = A.opt; m.v.length = 0; m.t.length = 0;
  const shade = (col, k) => [col[0] * k, col[1] * k, col[2] * k], coat = shade(A.coat, 0.86), sleeve = shade(A.sleeve, 0.8), hc = shade(o.col || A.hand, 0.92);
  const up1 = rigG('cu' + W, () => gCyl(0.07 * W, 0.08 * W, 1, 8)), lo1 = rigG('cl' + W, () => gCyl(0.055 * W, 0.065 * W, 1, 8)), jt = rigG('j' + W, () => gSphere(0.066 * W, 7, 5));
  const fl = o.len || 0.055, fw = o.w || 0.019;
  const palm = rigG('palm', () => gBox(0.1, 0.045, 0.13)), fin = rigG('f' + fw + fl, () => gBox(fw, fw * 1.05, fl)), thb = rigG('t' + fw + fl, () => gBox(fw * 1.15, fw * 1.1, fl * 0.75));
  const nail = o.nail ? rigG('n' + fw + o.nail, () => gCyl(0, fw * 0.42, o.nail, 4)) : null, ring = o.rings ? rigG('r' + fw, () => gTorus(fw * 0.62, 0.0045, 8, 3)) : null, wrap = o.wrap ? rigG('w', () => gBox(0.105, 0.012, 0.14)) : null;
  for (const a of A.sides) {
    const wr = armSolve(a), el = a.el;
    add(m, up1, X(mLimb(a.sh, el), mS(1, V3.len(V3.sub(el, a.sh)), 1)), coat);
    add(m, lo1, X(mLimb(el, wr), mS(1, V3.len(V3.sub(wr, el)), 1)), sleeve);
    add(m, jt, mT(el[0], el[1], el[2]), coat);
    /* the hand frame: forward follows the forearm but leans level, up is world-up kept square to it */
    let f = V3.norm(V3.add(V3.norm(V3.sub(wr, el)), V3.mul(a.fwd, 1.2))); f = V3.norm([f[0], f[1] * 0.6, f[2]]);
    let r = V3.cross([0, 1, 0], f); if (V3.len(r) < 1e-3) r = [1, 0, 0]; r = V3.norm(r); const u = V3.cross(f, r);
    const F = [r[0], u[0], f[0], r[1], u[1], f[1], r[2], u[2], f[2], wr[0], wr[1], wr[2]], s = a.s, curl = 0.38 + a.grip * 0.9;
    add(m, palm, X(F, mT(0, -0.01, 0.07)), hc);
    for (let i = 0; i < 4; i++) {
      const x = (-0.036 + i * 0.024) * (o.spread || 1), l = fl * [0.88, 1, 0.96, 0.78][i];
      add(m, fin, X(F, mT(x, -0.012, 0.128), mRX(curl), mT(0, 0, l * 0.42)), hc);
      if (nail) add(m, nail, X(F, mT(x, -0.012, 0.128), mRX(curl), mT(0, -0.012, l * 0.86 + o.nail * 0.3), mRX(Math.PI / 2 + 0.55)), o.nailCol || [232, 228, 216]);
      if (ring && o.rings.includes(s * (i + 1))) add(m, ring, X(F, mT(x, -0.01, 0.145), mRX(Math.PI / 2)), o.ringCol || COL.brass, 0.3);
    }
    add(m, thb, X(F, mT(-s * 0.06, -0.002, 0.105), mRY(-s * 0.75), mRX(0.25 + a.grip * 0.5)), hc);
    if (wrap) for (let i = 0; i < 3; i++) add(m, wrap, X(F, mT(0, -0.01 + (i - 1) * 0.014, 0.07 - i * 0.03), mRZ(s * 0.1 * i)), [180, 168, 140]);
  }
}
/* v41: bake soft shading into a demon once when it is built — darker toward the table, a little variation per facet —
   so the low-poly bodies read as painted rather than flat; costs nothing per frame */
function bakeShade(o, lo, hi, dark) {
  const visit = (n, depth) => {
    if (n.mesh) { const v = n.mesh.v; n.mesh.t.forEach((t, k) => {
      if (t[4] > 0 || t[8]) return;
      const y = (v[t[0]][1] + v[t[1]][1] + v[t[2]][1]) / 3, g = Math.min(1, Math.max(0, (y - lo) / (hi - lo)));
      const j = 1 + (((k * 2654435761) >>> 0) % 1000 / 1000 - 0.5) * 0.07, f = (1 - dark + dark * g) * j;
      t[3] = [t[3][0] * f, t[3][1] * f, t[3][2] * f]; t[8] = 1; }); }
    for (const kid of n.kids) visit(kid, depth + 1);
  };
  visit(o, 0);
}
function bossShell(c) { const root = O(null); root.pos = [0, 0, -1.45]; const body = O(mesh(), root); bodyParts(body.mesh, c); const head = O(mesh(), root); head.pos = [0, 1.4, 0]; const B = {root, body, head, eye: c.eye.slice(), eyeBase: c.eye.slice(), parts: {}}; armSetup(B, c); return B; }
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
  /* v42: more detailed props (rims, tabs, rivets, links, grilles) with detail textures; same sizes and pivots as before so the item animations line up */
  const m = mesh(), alt = (typeof itemAlt === 'function' && itemAlt(name)) ? 1 : 0, P = PROP_PAL[name] ? PROP_PAL[name][alt] : null;
  const MET = {k: 'metal', s: 900, a: 0.55}, WD = {k: 'wood', s: 1400, a: 0.6, rot: true}, PL = {k: 'plastic', s: 1200, a: 0.5};
  const glint = (x, y, z, w, h) => add(m, gQuad(w, h), X(mT(x, y, z), mRZ(0.6)), [255, 255, 255], 1.2, 0.03);
  switch (name) {
    case 'magnifier':
      add(m, gTorus(0.07, alt ? 0.016 : 0.012, 20, 6), mRX(Math.PI / 2), P.r); add(m, gTorus(0.064, 0.004, 20, 4), X(mT(0, 0, 0.006), mRX(Math.PI / 2)), P.r.map(v => Math.min(255, v + 40)));
      add(m, gDisc(0.063, 0.063, 18, 3), IDM, P.l, P.e); glint(-0.022, 0.022, 0.004, 0.012, 0.05); glint(0.018, -0.026, 0.004, 0.006, 0.02);
      add(m, gCyl(0.017, 0.017, 0.02, 8), mT(0, -0.075, 0), P.r); addT(m, gCyl(0.014, 0.012, 0.13, 8), mT(0, -0.15, 0), P.h, WD);
      add(m, gCyl(0.015, 0.015, 0.006, 8), mT(0, -0.2, 0), P.r); if (alt) add(m, gSphere(0.016, 6, 4), mT(0, -0.215, 0), P.r); break;
    case 'beer':
      add(m, gCyl(0.04, 0.04, 0.13, 16), IDM, P.c); add(m, gCyl(0.0418, 0.0418, 0.03, 16), mT(0, 0.02, 0), P.b, 0, 0.03); add(m, gCyl(0.0422, 0.0422, 0.004, 16), mT(0, 0.037, 0), P.t, 0, 0.04); add(m, gCyl(0.0422, 0.0422, 0.004, 16), mT(0, 0.003, 0), P.t, 0, 0.04);
      add(m, gCyl(0.034, 0.04, 0.012, 16), mT(0, 0.071, 0), P.t); add(m, gTorus(0.034, 0.003, 16, 4), mT(0, 0.077, 0), P.t); add(m, gCyl(0.036, 0.04, 0.01, 16), mT(0, -0.07, 0), P.t);
      add(m, gBox(0.016, 0.003, 0.026), mT(0.006, 0.079, 0.004), P.t.map(v => Math.min(255, v + 30))); add(m, gBox(0.012, 0.004, 0.008), mT(-0.012, 0.0785, -0.006), [30, 30, 32]);
      break;
    case 'saw':
      addT(m, gBox(0.36, 0.07, 0.004), IDM, P.b, MET); for (let i = 0; i < 12; i++) add(m, gBox(0.014, 0.014, 0.004), X(mT(-0.165 + i * 0.03, -0.04, 0), mRZ(Math.PI / 4)), P.t, P.e);
      add(m, gBox(0.34, 0.006, 0.0045), mT(-0.005, 0.028, 0), P.b.map(v => Math.min(255, v + 30)));
      addT(m, gBox(0.1, 0.09, 0.03), mT(0.22, 0.01, 0), P.h, WD); add(m, gBox(0.05, 0.03, 0.032), mT(0.23, 0.012, 0), [20, 14, 10]);
      for (const y of [0.04, -0.025]) add(m, gCyl(0.006, 0.006, 0.034, 6), X(mT(0.18, y, 0), mRX(Math.PI / 2)), [210, 190, 120]); break;
    case 'smoke':
      addT(m, gCyl(P.w, P.w, 0.07, 8), mT(0, 0.01, 0), P.p, PL); add(m, gCyl(P.w + 0.0005, P.w + 0.0005, alt ? 0.012 : 0.03, 8), mT(0, alt ? -0.01 : -0.04, 0), P.f);
      add(m, gCyl(P.w + 0.0006, P.w + 0.0006, 0.003, 8), mT(0, alt ? -0.003 : -0.024, 0), [220, 200, 120]);
      add(m, gCyl(P.w * 0.95, P.w, 0.006, 8), mT(0, 0.047, 0), [110, 106, 100]); add(m, gCyl(P.w, P.w * 0.9, 0.006, 8), mT(0, 0.053, 0), P.tip, 1.3); break;
    case 'cuffs':
      for (const s of [-1, 1]) { addT(m, gTorus(0.045, 0.01, 16, 5), mT(s * 0.07, 0, 0), P.r, MET); add(m, gBox(0.026, 0.02, 0.014), mT(s * 0.07, -0.043, 0), P.c); add(m, gCyl(0.004, 0.004, 0.016, 6), X(mT(s * 0.07, -0.043, 0.008), mRX(Math.PI / 2)), [30, 30, 34]); }
      for (let i = 0; i < 3; i++) add(m, gTorus(0.008, 0.0028, 8, 4), X(mT(-0.017 + i * 0.017, 0, 0), i % 2 ? mRX(Math.PI / 2) : IDM), P.c, alt ? 0.25 : 0); break;
    case 'inverter':
      addT(m, gCyl(0.05, 0.05, 0.04, 16), mT(0, 0.02, 0), P.a, PL); addT(m, gCyl(0.05, 0.05, 0.04, 16), mT(0, -0.02, 0), P.b, PL); add(m, gTorus(0.052, 0.006, 16, 4), IDM, P.r);
      add(m, gBox(0.026, 0.006, 0.003), mT(0, 0.022, 0.051), [255, 255, 255], 0.9); add(m, gBox(0.006, 0.026, 0.003), mT(0, 0.022, 0.0512), [255, 255, 255], 0.9);
      add(m, gBox(0.026, 0.006, 0.003), mT(0, -0.02, 0.051), [255, 255, 255], 0.9); add(m, gCyl(0.012, 0.014, 0.012, 10), mT(0, 0.046, 0), P.r);
      if (alt) for (const s of [-1, 1]) add(m, gSphere(0.012, 6, 4), mT(s * 0.025, s * 0.02, 0.05), s > 0 ? P.b : P.a); break;
    case 'phone':
      addT(m, gBox(0.06, 0.1, 0.016), mT(0, -0.05, 0), P.c, PL); addT(m, gBox(0.06, 0.1, 0.016), mT(0, 0.05, -0.004), P.c, PL); add(m, gCyl(0.006, 0.006, 0.058, 8), X(mT(0, 0, -0.002), mRZ(Math.PI / 2)), P.k);
      add(m, gQuad(0.048, 0.064), mT(0, 0.055, 0.0042), [10, 12, 12], 0, 0.02); add(m, gQuad(0.045, 0.06), mT(0, 0.055, 0.0045), P.s, 0.9, 0.03);
      for (let i = 0; i < 4; i++) add(m, gBox(0.02, 0.0015, 0.002), mT(0, 0.087 + i * 0.0035, 0.004), [20, 20, 22]);
      for (let i = 0; i < 9; i++) add(m, gBox(0.012, 0.008, 0.004), mT(-0.016 + (i % 3) * 0.016, -0.03 - Math.floor(i / 3) * 0.014, 0.009), P.k);
      add(m, gBox(0.03, 0.01, 0.004), mT(0, -0.012, 0.009), P.k.map(v => Math.min(255, v + 40)));
      add(m, gCyl(0.004, 0.004, alt ? 0.06 : 0.03, 6), mT(0.022, alt ? 0.13 : 0.115, -0.004), P.k); break;
    case 'pills':
      add(m, gCyl(0.032, 0.032, 0.08, 14), IDM, P.a); add(m, gCyl(0.035, 0.035, 0.025, 14), mT(0, 0.052, 0), P.c);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(m, gBox(0.003, 0.022, 0.003), X(mT(Math.cos(a) * 0.0355, 0.052, Math.sin(a) * 0.0355), mRY(-a)), P.c.map(v => v * 0.85)); }
      add(m, gCyl(0.0335, 0.0335, 0.05, 14), mT(0, -0.005, 0), P.l, 0, 0.03);
      add(m, gBox(0.03, 0.004, 0.002), mT(0, -0.005, 0.0345), [200, 40, 40], 0, 0.05); add(m, gBox(0.004, 0.02, 0.002), mT(0, -0.005, 0.0347), [200, 40, 40], 0, 0.05); break;
    case 'jammer':
      addT(m, gBox(0.09, 0.06, 0.03), IDM, P.c, PL); add(m, gQuad(0.05, 0.025), mT(-0.01, 0.006, 0.0155), P.s, 0.8, 0.03);
      for (let i = 0; i < 5; i++) add(m, gBox(0.026, 0.002, 0.002), mT(0.025, -0.012 - i * 0.004, 0.0155), [10, 10, 12]);
      for (let i = 0; i < 3; i++) add(m, gCyl(0.004, 0.004, 0.004, 8), X(mT(-0.03 + i * 0.012, -0.018, 0.016), mRX(Math.PI / 2)), i ? [80, 80, 84] : P.led, i ? 0 : 1);
      add(m, gCyl(0.005, 0.005, 0.03, 6), mT(0.03, 0.045, 0), P.a); add(m, gCyl(0.003, 0.003, 0.1, 4), mT(0.03, 0.1, 0), P.a); add(m, gSphere(0.009, 6, 4), mT(0.03, 0.155, 0), P.led, 1.4);
      if (alt) { add(m, gCyl(0.004, 0.004, 0.09, 4), mT(-0.03, 0.075, 0), P.a); add(m, gSphere(0.008, 6, 4), mT(-0.03, 0.125, 0), P.led, 1.4); } break;
    case 'mirror':
      add(m, gTorus(0.08, 0.011, 22, 5), X(mRX(Math.PI / 2), mS(1, 1, 1.3)), P.f); add(m, gDisc(0.073, 0.097, 20, 3), IDM, P.g, P.e);
      glint(-0.028, 0.035, 0.004, 0.01, 0.07); glint(-0.01, 0.05, 0.004, 0.005, 0.035);
      for (const [x, y] of [[0, 0.112], [0.085, 0], [-0.085, 0]]) add(m, gSphere(0.011, 8, 6), mT(x, y, 0.004), P.f, 0.15);
      add(m, gCyl(0.012, 0.012, 0.12, 8), mT(0, -0.17, 0), P.f); for (let i = 0; i < 3; i++) add(m, gTorus(0.014, 0.003, 10, 4), mT(0, -0.14 - i * 0.03, 0), P.f.map(v => v * 0.8)); break;
    case 'pill': add(m, gSphere(0.012, 6, 4), mT(0, 0.01, 0), [220, 40, 40]); add(m, gSphere(0.012, 6, 4), mT(0, -0.01, 0), COL.white); break;
  }
  return O(m);
}

