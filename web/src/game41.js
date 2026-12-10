/* ---------- v41: the ending — after any cleared run the camera rises to a door in the back wall;
   it swings open, the camera goes through, and behind it is the same table again ---------- */
function buildDoor() {
  const z = WALL_Z + 0.07, wood = [74, 46, 28], dark = [50, 31, 20], brass = [196, 158, 72];
  const frame = O(mesh(), null, -1), hole = O(mesh(), null, -1), leaf = O(null, null, -1);
  const fm = frame.mesh, tex = {k: 'wood', s: 420, a: 0.32, rot: true};
  addT(fm, gBox(0.11, 2.2, 0.16), mT(-0.565, 1.1, z), wood, tex); addT(fm, gBox(0.11, 2.2, 0.16), mT(0.565, 1.1, z), wood, tex);
  addT(fm, gBox(1.24, 0.12, 0.16), mT(0, 2.21, z), wood, {k: 'wood', s: 420, a: 0.32}); add(fm, gBox(1.4, 0.04, 0.2), mT(0, 2.29, z), dark);
  add(hole.mesh, gQuad(1.02, 2.15), mT(0, 1.075, z - 0.02), [3, 2, 2]);
  leaf.pos = [-0.51, 0, z + 0.01];
  const lm = O(mesh(), leaf).mesh;
  addT(lm, gBox(1.02, 2.14, 0.05), mT(0.51, 1.07, 0), dark, tex);
  for (const [y, h] of [[1.55, 0.8], [0.55, 0.75]]) { add(lm, gBox(0.74, h, 0.012), mT(0.51, y, 0.03), [60, 38, 24]); add(lm, gBox(0.62, h - 0.12, 0.012), mT(0.51, y, 0.038), [44, 27, 17]); }
  add(lm, gSphere(0.035, 8, 6), mT(0.9, 1.02, 0.07), brass, 0.25); add(lm, gBox(0.05, 0.12, 0.01), mT(0.9, 1.02, 0.03), brass, 0.15);
  return {frame, hole, leaf, z};
}
/* what is behind the door: the table, seen from your seat; in an ordinary ending something is already waiting in the dark */
function doorInside(W, H, eyes) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createRadialGradient(W / 2, H * 0.08, 4, W / 2, H * 0.4, H * 0.9); g.addColorStop(0, '#3a2c1c'); g.addColorStop(0.45, '#140f0b'); g.addColorStop(1, '#040303');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const roots = [SC.table, SC.lamp, SC.gunShadow, SC.gun.g];
  if (eyes) { const m = mesh(); for (const s of [-1, 1]) add(m, gSphere(0.03, 8, 5), mT(s * 0.09, 1.62, -1.5), [255, 40, 30], 1.4); roots.push(O(m, null, 0.7)); }
  render3D(c, W, H, roots, {pos: [0, 1.42, 1.75], tgt: [0, 0.98, -0.9], fov: 0.92},
    {amb: [0.12, 0.11, 0.13], fog: [3.4, 7], fogC: [6, 5, 5], lights: [{pos: [0, 2.12, -0.7], c: [1, 0.86, 0.62], i: 2.4, k: 0.2}, {pos: [0, 1.5, 2.6], c: [0.42, 0.48, 0.62], i: 0.45, k: 0.04}]});
  const b = c.createRadialGradient(W / 2, H * 0.1, 2, W / 2, H * 0.1, H * 0.45); b.addColorStop(0, 'rgba(255,220,150,.28)'); b.addColorStop(1, 'rgba(255,220,150,0)');
  c.globalCompositeOperation = 'lighter'; c.fillStyle = b; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  return cv;
}
function doorCine(kind) {
  if (BOT || !SC || !SC.ctx) return Promise.resolve();
  return new Promise(res => {
    const dpr = Math.min(2, window.devicePixelRatio || 1), vw = window.innerWidth, vh = window.innerHeight, W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    const el = document.createElement('div'); el.id = 'doorcine';
    el.innerHTML = `<canvas width="${W}" height="${H}"></canvas><div class="dcap"></div><div class="dskip">${t('skip')}</div>`;
    document.body.appendChild(el);
    const cv = el.querySelector('canvas'), c = cv.getContext('2d'), cap = el.querySelector('.dcap');
    const D = buildDoor(), inside = doorInside(W, H, kind !== 'true');
    const bgKids = SC.bg && !LOWPOWER ? SC.bg.stat.kids : [], back = bgKids.filter(k => k.layer <= -2), front = bgKids.filter(k => k.layer > -2);
    const env = LOWPOWER ? {amb: [0.17, 0.15, 0.17], noTex: true, lights: [{pos: [0, 2.12, -0.7], c: [1, 0.86, 0.62], i: 2.2, k: 0.2}]}
      : {amb: [0.12, 0.11, 0.13], fog: [3.4, 7], fogC: [6, 5, 5], lights: [{pos: [0, 2.12, -0.7], c: [1, 0.86, 0.62], i: 2.2, k: 0.2}, {pos: [0, 1.5, 2.6], c: [0.42, 0.48, 0.62], i: 0.45, k: 0.04}, {pos: [0, 1.9, -2.7], c: [0.7, 0.35, 0.3], i: 0.7, k: 0.2}]};
    const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k), lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const P0 = {pos: SC.base.pos.slice(), tgt: SC.base.tgt.slice()}, P1 = {pos: [0, 1.62, 0.35], tgt: [0, 1.1, -3]}, P2 = {pos: [0, 1.075, D.z - 0.02 + 1.075 / Math.tan(0.46)], tgt: [0, 1.075, -4]}; /* stops where the doorway exactly fills the screen height */
    const T1 = 1500, T2 = 3100, T3 = 5000, T4 = 5700, T5 = 7900;
    const corners = [[-0.51, 2.15], [0.51, 2.15], [-0.51, 0]].map(([x, y]) => [x, y, D.z - 0.02]);
    let t0 = performance.now(), done = false, creak = false, thud = false;
    const finish = () => { if (done) return; done = true; document.removeEventListener('keydown', key, true); res(); requestAnimationFrame(() => el.classList.add('out')); setTimeout(() => el.remove(), 500); };
    const key = e => { if (['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); finish(); } };
    document.addEventListener('keydown', key, true); el.onclick = finish;
    const frame = () => {
      if (done) return;
      const e = performance.now() - t0;
      let cam;
      if (e < T1) { const k = ease(e / T1); cam = {pos: lerp3(P0.pos, P1.pos, k), tgt: lerp3(P0.tgt, P1.tgt, k), fov: 0.92}; }
      else if (e < T2) cam = {pos: P1.pos, tgt: P1.tgt, fov: 0.92};
      else { const k = ease((e - T2) / (T3 - T2)); cam = {pos: lerp3(P1.pos, P2.pos, k), tgt: lerp3(P1.tgt, P2.tgt, k), fov: 0.92}; }
      const open = ease((e - T1 - 200) / 1300);
      D.leaf.rot = [0, -1.95 * open, 0];
      if (open > 0.02 && !creak) { creak = true; sfx('clank'); }
      c.globalAlpha = 1; c.fillStyle = '#030202'; c.fillRect(0, 0, W, H);
      render3D(c, W, H, back.concat([D.hole]), cam, env);
      /* the room behind the door, mapped onto the doorway */
      const q = corners.map(p => project(cam, p, W, H));
      if (open > 0 && q.every(Boolean)) {
        const [A, B, C] = q, sw = H * (1.02 / 2.15), sx = (W - sw) / 2;
        c.save(); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(B[0] + C[0] - A[0], B[1] + C[1] - A[1]); c.lineTo(C[0], C[1]); c.closePath(); c.clip();
        c.globalAlpha = Math.min(1, open * 1.4);
        c.transform((B[0] - A[0]) / sw, (B[1] - A[1]) / sw, (C[0] - A[0]) / H, (C[1] - A[1]) / H, A[0], A[1]);
        c.drawImage(inside, sx, 0, sw, H, 0, 0, sw, H);
        c.restore();
        const gl = c.createLinearGradient(0, C[1], 0, C[1] + (C[1] - A[1]) * 0.25); gl.addColorStop(0, `rgba(255,200,130,${0.22 * open})`); gl.addColorStop(1, 'rgba(255,200,130,0)');
        c.fillStyle = gl; c.fillRect(Math.min(A[0], C[0]) - (B[0] - A[0]) * 0.4, C[1], (B[0] - A[0]) * 1.8, (C[1] - A[1]) * 0.25);
      }
      /* v46: once the camera starts towards the door, the room in front of it (table, lamp, props by the wall) fades into the dark
         so the camera never cuts through them; the door itself stays */
      const room = front.concat([SC.table, SC.lamp]), rk = e < T2 ? 1 : 1 - ease((e - T2) / 900);
      if (rk >= 1) render3D(c, W, H, room.concat([D.frame, D.leaf]), cam, env);
      else {
        render3D(c, W, H, [D.frame, D.leaf], cam, env);
        if (rk > 0.01) {
          const rc = doorCine.rc || (doorCine.rc = document.createElement('canvas')); if (rc.width !== W || rc.height !== H) { rc.width = W; rc.height = H; }
          const rx = rc.getContext('2d'); rx.clearRect(0, 0, W, H); render3D(rx, W, H, room, cam, env);
          c.globalAlpha = rk; c.drawImage(rc, 0, 0); c.globalAlpha = 1;
        }
      }
      /* through the door: the same table fills the screen */
      if (e > T3 - 250) {
        const k = Math.min(1, (e - T3 + 250) / 700); c.globalAlpha = k; c.drawImage(inside, 0, 0, W, H); c.globalAlpha = 1;
        if (!thud) { thud = true; sfx('thud'); }
      }
      if (e > T4) { cap.textContent = t(kind === 'true' ? 'door_true' : 'door_end'); cap.classList.add('on'); }
      if (e < 350) { c.fillStyle = `rgba(3,2,2,${1 - e / 350})`; c.fillRect(0, 0, W, H); }
      if (e > T5) return finish();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
