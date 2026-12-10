/* ---------- v36: batch item use, choose what to drop when your hand is full, demon backdrops ---------- */

/* ---- using several of the same item in one go ---- */
const MULTI_USE = ['beer', 'pills', 'smoke', 'phone', 'mirror'];
let BATCH_TS = null;
async function batchFx(name, pid, n) {
  if (!FXON()) return;
  const A = userAnchor(pid), list = [];
  toast(`${ICON[name]} ${t('i_' + name)} ×${n}`); sfx('item');
  for (let i = 0; i < n; i++) {
    const o = spawnProp(name), at = V3.add(A, [(i - (n - 1) / 2) * 0.15, 0.02 + Math.abs(i - (n - 1) / 2) * -0.015, 0]);
    o.rot = [0, 0, (i - (n - 1) / 2) * -0.18]; list.push(o);
    setTimeout(() => { popIn(o, at, 260); faceCam(o); mgTone(700 + i * 120, 0.06, 'triangle', 0.15); }, D(i * 110));
  }
  await wait(380 + n * 110);
  list.forEach(killProp);
}
async function doItemBatch(name, pid, n) {
  const g0 = gen; S.busy = true; render();
  await batchFx(name, pid, n);
  if (g0 !== gen || !S) return;
  let done = 0;
  BATCH_TS = 0.75;
  try {
    for (let i = 0; i < n; i++) {
      if (g0 !== gen || !S || S.over || !(S.items[pid][name] > 0) || S.turn !== pid || !S.mag.length) break;
      const r = await doItem(name, pid);
      if (r === 'gone') return;
      if (r !== 'ok') break;
      done++;
    }
  } finally { BATCH_TS = null; }
  if (!S || g0 !== gen) return;
  if (done >= 2) addLog('log_batch', {n: done, it: '#' + name});
  if (done >= 3 && pid === 1) unlock(44);
  if (!S.busy) render();
}

/* ---- full hand: pick what goes ---- */
function resolveOverflow(next) {
  const g0 = gen;
  const step = () => {
    if (g0 !== gen || !S) return;
    while (S.ovf.length && count(1) < capOf(1)) { const it = S.ovf.shift(); S.items[1][it]++; }
    if (!S.ovf.length) { window.__ovfKey = null; render(); return next(); }
    const it = S.ovf[0], inv = S.items[1], owned = ITEMS.filter(k => inv[k] > 0).sort((a, c) => ITEM_TIER[c] - ITEM_TIER[a]);
    const old = $('ovf'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'ovf'; el.className = 'ovf';
    const armorOk = S.armor[1] < 3;
    el.innerHTML = `<div class="obox"><div class="ohd"><span>🎒</span><div><b>${t('ovf_title')}</b><small>${t('ovf_sub', {n: capOf(1)})}</small></div></div>
      <div class="onew" style="--tc:${tierCol(ITEM_TIER[it])}"><span>${ICON[it]}</span><div><b>${esc(t('i_' + it))}</b><small>${esc(t('d_' + it))}</small></div></div>
      <div class="olbl">${t('ovf_pick')}${S.ovf.length > 1 ? ' · ' + t('ovf_more', {n: S.ovf.length - 1}) : ''}</div>
      <div class="ogrid">${owned.map((k, i) => `<button data-k="${k}" style="--tc:${tierCol(ITEM_TIER[k])}"><span>${ICON[k]}</span><b>${esc(t('i_' + k))}</b>${inv[k] > 1 ? `<i>${inv[k]}</i>` : ''}${FINE ? `<em>${i + 1}</em>` : ''}</button>`).join('')}</div>
      <button class="okeep" id="ovf-keep">${armorOk ? t('ovf_armor') : t('ovf_drop')}</button></div>`;
    $('app').appendChild(el);
    anim(el.querySelector('.obox'), [{transform: 'scale(.85)', opacity: 0}, {transform: 'none', opacity: 1}], 200);
    sfx('deal');
    const choose = k => {
      S.ovf.shift();
      if (k) { inv[k]--; inv[it]++; addLog('log_ovf_swap', {a: '#' + k, b: '#' + it}); sfx('item'); }
      else if (armorOk) { S.armor[1]++; addLog('log_overflow'); if (S.armor[1] >= 3) unlock(20); sfx('clink'); }
      else { addLog('log_ovf_drop', {it: '#' + it}); }
      el.remove(); prevHand = null; render(); step();
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => choose(b.dataset.k));
    $('ovf-keep').onclick = () => choose(null);
    window.__ovfKey = code => {
      const n = digit(code); if (n && owned[n - 1]) { choose(owned[n - 1]); return true; }
      if (code === 'Escape' || code === 'Backspace') { choose(null); return true; }
      return code === 'Space' || code === 'Enter';
    };
    render();
  };
  step();
}

/* ---- backdrops: each demon's room behind it (wall on layer -2, set dressing on -1, so neither can cover the table or the demon) ---- */
/* v41: big backdrop boxes get a detail texture (wood for brown ones, plaster otherwise); the backdrop is cached, so this only costs when the camera settles */
const bgTex = (w, h, d, col) => { if (Math.max(w * h, w * d, h * d) < 0.12 || Math.min(w, h, d) > 0.6) return null; const wood = col[0] > col[2] + 18 && col[1] >= col[2]; return wood ? {k: 'wood', s: 220, a: 0.55, rot: h > w * 2} : {k: 'plaster', s: 160, a: 0.45}; };
const bgB = (m, x, y, z, w, h, d, col, em, rz, ry) => { const tx = !em && bgTex(w, h, d, col); return tx ? addT(m, gBox(w, h, d), X(mT(x, y, z), mRY(ry || 0), mRZ(rz || 0)), col, tx) : add(m, gBox(w, h, d), X(mT(x, y, z), mRY(ry || 0), mRZ(rz || 0)), col, em || 0); };
const bgC = (m, x, y, z, r1, r2, h, col, em, n, rz) => add(m, gCyl(r1, r2, h, n || 8), X(mT(x, y, z), mRZ(rz || 0)), col, em || 0);
const bgS = (m, x, y, z, r, col, em, sx, sy, sz) => add(m, gSphere(r, 8, 6), X(mT(x, y, z), mS(sx || 1, sy || 1, sz || 1)), col, em || 0);
const bgR = (m, x, y, z, R, r, col, em, n) => add(m, gTorus(R, r, n || 20, 4), X(mT(x, y, z), mRX(Math.PI / 2)), col, em || 0);
const WALL_Z = -3.0;
let BG_PAPER = null; /* v41: the wall itself is a textured grid on its own layer behind everything painted on it */
function bgWall(m, col, trim) {
  if (BG_PAPER) { add(BG_PAPER.m, gGrid(7.2, 3.6, 9, 5), X(mT(0, 1.6, WALL_Z + 0.025), mRX(Math.PI / 2)), col); addTexOnly(BG_PAPER.t, gGrid(7.2, 3.6, 3, 2), X(mT(0, 1.6, WALL_Z + 0.026), mRX(Math.PI / 2)), {k: 'plaster', s: 150, a: 0.7}); }
  else bgB(m, 0, 1.6, WALL_Z, 7.2, 3.6, 0.05, col);
  if (trim) { bgB(m, 0, 0.78, WALL_Z + 0.03, 7.2, 0.06, 0.02, trim); bgB(m, 0, 2.95, WALL_Z + 0.03, 7.2, 0.06, 0.02, trim); }
}
const BG = {
  butcher(w, m, anim) {
    bgWall(w, [118, 116, 108]);
    for (let x = -3.3; x <= 3.31; x += 0.3) bgB(w, x, 1.6, WALL_Z + 0.03, 0.012, 3.6, 0.01, [80, 78, 72]);
    for (let y = 0.2; y <= 3.21; y += 0.3) bgB(w, 0, y, WALL_Z + 0.03, 7.2, 0.012, 0.01, [80, 78, 72]);
    for (const [x, y, s] of [[-1.3, 1.25, 0.5], [1.05, 1.1, 0.35], [2.4, 1.6, 0.6], [-2.6, 2.1, 0.4]]) bgB(w, x, y, WALL_Z + 0.04, s, s * 0.7, 0.01, [104, 18, 16], 0, s * 0.8);
    bgB(m, 0, 2.75, -2.75, 6.6, 0.05, 0.05, [70, 70, 74]);
    const carc = (x, sw) => {
      const g = O(mesh(), null); g.pos = [x, 2.75, -2.75]; g.sway = sw;
      bgC(g.mesh, 0, -0.12, 0, 0.008, 0.008, 0.22, [150, 150, 156]);
      bgS(g.mesh, 0, -0.62, 0, 0.26, [150, 58, 52], 0, 0.7, 1.55, 0.5);
      for (let i = 0; i < 4; i++) bgB(g.mesh, 0, -0.42 - i * 0.12, 0.12, 0.3, 0.025, 0.02, [226, 206, 190]);
      return g;
    };
    anim.push(carc(-1.65, 0.3), carc(-2.45, 1.7), carc(1.2, 2.6), carc(1.75, 4.1), carc(2.6, 5.2));
    bgB(m, -0.95, 2.05, WALL_Z + 0.08, 0.5, 0.08, 0.04, [92, 60, 38]);
    for (let i = 0; i < 4; i++) { bgB(m, -1.13 + i * 0.12, 1.88, WALL_Z + 0.1, 0.05, 0.26, 0.01, [196, 198, 204]); bgB(m, -1.13 + i * 0.12, 2.06, WALL_Z + 0.1, 0.02, 0.08, 0.02, [60, 40, 28]); }
    bgC(m, -1.15, 0.45, -2.5, 0.28, 0.32, 0.9, [96, 66, 42], 0, 12); bgC(m, -1.15, 0.91, -2.5, 0.28, 0.28, 0.02, [140, 70, 60], 0, 12);
    bgB(m, -1.15, 1.05, -2.5, 0.05, 0.22, 0.12, [196, 198, 204], 0, 0.5);
  },
  gambler(w, m, anim) {
    bgWall(w, [62, 24, 72], [190, 150, 60]);
    const wheel = O(mesh(), null); wheel.pos = [-1.2, 2.05, WALL_Z + 0.1]; wheel.spin = 0.4;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; bgB(wheel.mesh, Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0, 0.12, 0.34, 0.02, i === 0 ? [30, 140, 60] : i % 2 ? [170, 24, 30] : [24, 22, 26], 0, a - Math.PI / 2); }
    bgR(wheel.mesh, 0, 0, 0.02, 0.56, 0.05, [210, 170, 70], 0.4, 24); bgC(wheel.mesh, 0, 0, 0.03, 0.1, 0.1, 0.03, [210, 170, 70], 0.5, 10, Math.PI / 2);
    anim.push(wheel);
    const neon = (x, y, w2, h2, col) => { bgB(m, x, y + h2 / 2, WALL_Z + 0.06, w2, 0.025, 0.02, col, 1.4); bgB(m, x, y - h2 / 2, WALL_Z + 0.06, w2, 0.025, 0.02, col, 1.4); bgB(m, x - w2 / 2, y, WALL_Z + 0.06, 0.025, h2, 0.02, col, 1.4); bgB(m, x + w2 / 2, y, WALL_Z + 0.06, 0.025, h2, 0.02, col, 1.4); };
    neon(0.95, 2.2, 0.34, 0.5, [255, 80, 170]); neon(1.38, 2.05, 0.34, 0.5, [80, 220, 255]); neon(1.81, 2.2, 0.34, 0.5, [255, 220, 80]);
    for (const [x, y, c] of [[0.95, 2.2, [255, 80, 170]], [1.38, 2.05, [80, 220, 255]], [1.81, 2.2, [255, 220, 80]]]) bgS(m, x, y, WALL_Z + 0.08, 0.06, c, 1.3);
    for (const x of [-2.1, 1.45, 2.6]) { bgB(m, x, 0.75, -2.6, 0.55, 1.5, 0.45, [150, 20, 30]); bgB(m, x, 1.0, -2.36, 0.4, 0.3, 0.02, [255, 230, 140], 1.2); bgC(m, x + 0.32, 1.1, -2.6, 0.02, 0.02, 0.4, [200, 200, 210]); bgS(m, x + 0.32, 1.32, -2.6, 0.05, [220, 30, 30], 0.6); }
    const lights = O(mesh(), null); lights.blink = true;
    for (let i = 0; i < 24; i++) bgB(lights.mesh, -3.3 + i * 0.287, 3.05, WALL_Z + 0.08, 0.06, 0.06, 0.03, i % 2 ? [255, 210, 90] : [255, 90, 120], 1.5, 0.785);
    anim.push(lights);
    for (const [x, n] of [[-0.95, 6], [-0.8, 4], [0.95, 5]]) for (let i = 0; i < n; i++) bgC(m, x, 0.82 + i * 0.03, -2.4, 0.07, 0.07, 0.025, i % 2 ? [200, 30, 40] : [30, 60, 170], 0, 10);
  },
  doctor(w, m, anim) {
    bgWall(w, [62, 70, 58]);
    for (let i = 0; i < 26; i++) bgB(w, -3.3 + (i % 9) * 0.82 + (Math.floor(i / 9) % 2) * 0.41, 0.4 + Math.floor(i / 9) * 1.1, WALL_Z + 0.03, 0.78, 0.02, 0.01, [48, 54, 44]);
    const shelf = (x0) => {
      for (const y of [1.2, 1.7, 2.2]) bgB(m, x0, y, -2.85, 1.1, 0.04, 0.25, [70, 50, 34]);
      for (const y of [1.2, 1.7, 2.2]) for (let i = 0; i < 6; i++) { const c = [[110, 230, 120], [220, 160, 60], [120, 200, 220], [170, 90, 200]][(i + y * 10) % 4 | 0], glow = (i + Math.round(y * 10)) % 3 === 0; bgC(m, x0 - 0.45 + i * 0.18, y + 0.1, -2.82, 0.045, 0.05, 0.16, c, glow ? 1.1 : 0.3, 8); bgC(m, x0 - 0.45 + i * 0.18, y + 0.2, -2.82, 0.018, 0.018, 0.04, [110, 80, 50], 0, 6); }
    };
    shelf(-1.4); shelf(1.4);
    bgB(m, -2.3, 1.95, WALL_Z + 0.05, 0.5, 0.75, 0.01, [200, 186, 150]);
    bgS(m, -2.3, 2.18, WALL_Z + 0.07, 0.07, [70, 50, 40], 0, 1, 1.1, 0.2); bgB(m, -2.3, 1.92, WALL_Z + 0.07, 0.1, 0.32, 0.01, [70, 50, 40]); bgB(m, -2.3, 1.94, WALL_Z + 0.07, 0.3, 0.03, 0.01, [70, 50, 40]);
    for (const s of [-1, 1]) bgB(m, -2.3 + s * 0.04, 1.65, WALL_Z + 0.07, 0.03, 0.26, 0.01, [70, 50, 40], 0, s * 0.15);
    for (let i = 0; i < 9; i++) { const x = -3.0 + i * 0.75 + (i % 2) * 0.2; if (Math.abs(x) < 0.8) continue; bgC(m, x, 2.9, -2.7, 0.01, 0.01, 0.3, [90, 120, 60]); bgS(m, x, 2.72, -2.7, 0.06, [80, 110, 50], 0, 1, 1.6, 1); }
    const cand = O(mesh(), null); cand.flick = true;
    for (const x of [-0.85, 0.85]) { bgC(cand.mesh, x, 1.05, -2.6, 0.03, 0.03, 0.2, [220, 210, 180]); bgS(cand.mesh, x, 1.2, -2.6, 0.025, [255, 190, 90], 1.8, 1, 1.6, 1); }
    anim.push(cand);
  },
  tactician(w, m, anim) {
    bgWall(w, [30, 40, 66], [196, 158, 60]);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) bgB(m, -2.05 + i * 0.16, 1.45 + j * 0.16, WALL_Z + 0.04, 0.16, 0.16, 0.01, (i + j) % 2 ? [200, 196, 184] : [34, 34, 40]);
    bgB(m, -1.49, 2.01, WALL_Z + 0.03, 1.4, 1.4, 0.01, [120, 96, 50]);
    for (const [i, j, c] of [[2, 5, [230, 226, 214]], [5, 3, [26, 26, 28]], [3, 1, [230, 226, 214]], [6, 6, [26, 26, 28]]]) add(m, gLathe([[0.05, 0], [0.033, 0.025], [0.02, 0.08], [0.04, 0.1], [0, 0.14]], 8), mT(-2.05 + i * 0.16, 1.38 + j * 0.16, WALL_Z + 0.1), c);
    bgB(m, 1.45, 1.95, WALL_Z + 0.04, 1.1, 0.8, 0.01, [190, 170, 120]);
    for (const [x, y, l, r] of [[1.2, 1.85, 0.4, 0.4], [1.7, 2.1, 0.35, -0.6], [1.5, 1.7, 0.3, 0.1]]) bgB(m, x, y, WALL_Z + 0.06, l, 0.03, 0.01, [180, 30, 36], 0.3, r);
    for (const [x, y] of [[1.05, 2.2], [1.85, 1.7], [1.35, 1.65], [1.8, 2.25]]) bgS(m, x, y, WALL_Z + 0.07, 0.03, [220, 40, 40], 0.6);
    const ban = O(mesh(), null); ban.sway = 0;
    for (const x of [-0.95, 0.95]) { bgB(ban.mesh, x, 2.3, -2.85, 0.32, 1.1, 0.02, [150, 26, 34]); bgB(ban.mesh, x, 2.3, -2.84, 0.05, 1.1, 0.02, [196, 158, 60]); bgB(ban.mesh, x, 2.87, -2.84, 0.4, 0.04, 0.04, [196, 158, 60]); }
    anim.push(ban);
  },
  digger(w, m, anim) {
    bgB(w, 0, 1.8, -3.6, 9, 4.4, 0.05, [22, 28, 46]);
    bgS(w, 1.2, 2.6, -3.5, 0.3, [240, 236, 210], 1.6, 1, 1, 0.2);
    for (let i = 0; i < 28; i++) bgS(w, -4 + ((i * 2.71) % 8), 1.9 + ((i * 1.37) % 1.4), -3.55, 0.012, [230, 230, 255], 2);
    bgB(m, 0, 0.55, -3.1, 9, 0.5, 1.4, [40, 46, 36]);
    for (let i = 0; i < 30; i++) bgB(m, -3.4 + i * 0.235, 1.15, -3.3, 0.02, 0.6, 0.02, [30, 30, 34]);
    bgB(m, 0, 1.4, -3.3, 7, 0.03, 0.03, [30, 30, 34]);
    const stone = (x, z, h, r) => { bgB(m, x, 0.8 + h / 2, z, 0.34, h, 0.1, [118, 118, 124], 0, r); bgC(m, x - Math.sin(r) * h / 2, 0.8 + h, z, 0.17, 0.17, 0.1, [118, 118, 124], 0, 12, Math.PI / 2); };
    stone(-1.45, -2.6, 0.5, 0.08); stone(-0.95, -2.95, 0.38, -0.12); stone(1.05, -2.7, 0.45, 0.05); stone(1.6, -2.55, 0.55, -0.15); stone(-2.4, -2.7, 0.42, 0.1); stone(2.5, -2.8, 0.4, -0.08);
    for (const [x, z] of [[-1.9, -2.75], [0.85, -3.0], [2.05, -2.9]]) { bgB(m, x, 1.05, z, 0.06, 0.5, 0.06, [96, 80, 60]); bgB(m, x, 1.15, z, 0.3, 0.06, 0.06, [96, 80, 60]); }
    bgC(m, -2.0, 1.6, -3.0, 0.06, 0.12, 1.8, [40, 32, 28]);
    for (const [y, a, l] of [[2.1, 0.9, 0.7], [2.3, -0.8, 0.6], [1.85, 1.3, 0.5]]) bgB(m, -2.0 + Math.sin(-a) * l / 2 * -1, y + Math.cos(a) * l / 2 * 0.3, -3.0, 0.04, l, 0.04, [40, 32, 28], 0, a);
    const mist = O(mesh(), null); mist.drift = true;
    for (let i = 0; i < 7; i++) bgS(mist.mesh, -3 + i, 0.9, -2.5 - (i % 3) * 0.2, 0.4, [70, 80, 96], 0.2, 1.6, 0.25, 0.6);
    anim.push(mist);
  },
  collector(w, m, anim) {
    bgWall(w, [82, 54, 36], [176, 140, 70]);
    const unit = (x0, wd) => {
      for (const s2 of [-1, 1]) bgB(m, x0 + s2 * wd / 2, 1.7, -2.85, 0.06, 2.4, 0.3, [64, 40, 26]);
      for (const y of [0.9, 1.45, 2.0, 2.55]) bgB(m, x0, y, -2.85, wd, 0.04, 0.3, [64, 40, 26]);
      bgB(m, x0, 1.7, -2.99, wd - 0.04, 2.4, 0.02, [44, 28, 18]);
    };
    const vase = (x, y, col, h, em) => add(m, gLathe([[0.04 * h, 0], [0.09 * h, 0.08 * h], [0.06 * h, 0.2 * h], [0.04 * h, 0.26 * h], [0.06 * h, 0.3 * h]], 10), mT(x, y, -2.82), col, em || 0);
    const skull = (x, y) => { bgS(m, x, y + 0.09, -2.8, 0.08, [220, 212, 190], 0, 1, 0.95, 1); bgB(m, x, y + 0.03, -2.78, 0.09, 0.05, 0.08, [220, 212, 190]); for (const s2 of [-1, 1]) bgS(m, x + s2 * 0.03, y + 0.1, -2.73, 0.018, [20, 16, 14]); };
    const gem = (x, y, col) => add(m, gSphere(0.05, 6, 4), X(mT(x, y + 0.06, -2.8), mS(1, 1.3, 1)), col, 1.5);
    const idol = (x, y) => add(m, gLathe([[0.07, 0], [0.05, 0.05], [0.04, 0.16], [0.06, 0.2], [0.03, 0.26], [0, 0.3]], 8), mT(x, y, -2.8), [230, 186, 70], 0.45);
    const jar = (x, y, col) => { bgC(m, x, y + 0.09, -2.8, 0.06, 0.06, 0.18, [200, 210, 220], 0.1); bgS(m, x, y + 0.08, -2.8, 0.04, col, 1.2); };
    const kinds = [[vase, [60, 110, 170]], [skull], [jar, [120, 220, 160]], [idol], [gem, [230, 50, 60]], [vase, [170, 70, 50], 1.2], [jar, [255, 140, 90]], [vase, [210, 200, 170], 0.8], [gem, [80, 140, 255]], [skull], [idol], [gem, [90, 255, 140]], [jar, [140, 170, 255]], [vase, [150, 40, 60]], [gem, [255, 220, 90]], [vase, [220, 180, 80], 1.3]];
    let ki = 0;
    for (const [x0, wd, n] of [[-1.3, 0.95, 3], [1.3, 0.95, 3], [-2.55, 1.1, 3], [2.55, 1.1, 3]]) {
      unit(x0, wd);
      for (const y of [0.92, 1.47, 2.02, 2.57]) for (let q = 0; q < n; q++) { const [f, a, b] = kinds[ki++ % kinds.length]; f(x0 + (q - (n - 1) / 2) * wd / n, y, a, b || 1); }
    }
    bgB(m, 0, 2.85, WALL_Z + 0.06, 0.62, 0.36, 0.03, [176, 140, 70], 0.2); bgB(m, 0, 2.85, WALL_Z + 0.08, 0.5, 0.26, 0.01, [40, 30, 50]);
    bgS(m, 0, 2.85, WALL_Z + 0.1, 0.06, [230, 210, 160], 0.3, 1, 1.4, 0.2);
    const glint = O(mesh(), null); glint.twinkle = true;
    for (const [x, y] of [[-1.3, 1.53], [1.3, 2.08], [-1.6, 2.63], [1.6, 0.98], [-2.55, 2.08]]) bgB(glint.mesh, x + 0.03, y + 0.06, -2.74, 0.03, 0.03, 0.01, [255, 255, 255], 2.5, 0.785);
    anim.push(glint);
  },
  dealer(w, m, anim) {
    bgWall(w, [20, 50, 34], [196, 158, 60]);
    for (let x = -3.3; x <= 3.3; x += 0.6) bgB(w, x, 1.9, WALL_Z + 0.03, 0.03, 2.1, 0.01, [176, 140, 60], 0.2);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) bgB(m, s * (1.75 + i * 0.2), 1.75, -2.8 + (i % 2) * 0.05, 0.22, 2.5, 0.06, i % 2 ? [120, 14, 24] : [150, 22, 32]);
    for (const s of [-1, 1]) bgB(m, s * 2.6, 3.0, -2.75, 1.9, 0.2, 0.1, [196, 158, 60], 0.15);
    for (const y of [1.25, 1.65]) bgB(m, 1.25, y, -2.88, 0.9, 0.04, 0.2, [60, 40, 30]);
    for (const y of [1.25, 1.65]) for (let i = 0; i < 6; i++) { bgC(m, 0.88 + i * 0.15, y + 0.12, -2.86, 0.035, 0.04, 0.2, [[40, 120, 60], [140, 60, 30], [200, 180, 90], [90, 30, 50]][(i + Math.round(y * 4)) % 4], 0.35, 8); bgC(m, 0.88 + i * 0.15, y + 0.26, -2.86, 0.012, 0.015, 0.08, [40, 40, 40]); }
    const clock = O(mesh(), null); clock.pos = [-1.25, 2.1, WALL_Z + 0.08]; clock.clock = true;
    bgC(clock.mesh, 0, 0, 0, 0.3, 0.3, 0.03, [230, 220, 196], 0.2, 20, Math.PI / 2); bgR(clock.mesh, 0, 0, 0.02, 0.3, 0.025, [196, 158, 60], 0.3, 24);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bgB(clock.mesh, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.03, 0.02, 0.05, 0.01, [30, 30, 30], 0, a - Math.PI / 2); }
    clock.hand = O(mesh(), clock); bgB(clock.hand.mesh, 0, 0.1, 0.04, 0.02, 0.2, 0.01, [30, 30, 30]); clock.hand2 = O(mesh(), clock); bgB(clock.hand2.mesh, 0, 0.07, 0.045, 0.025, 0.14, 0.01, [30, 30, 30]);
    anim.push(clock);
    const ch = O(mesh(), null); ch.pos = [0, 2.95, -2.4]; ch.sway = 1;
    bgR(ch.mesh, 0, 0, 0, 0.34, 0.02, [196, 158, 60], 0.4, 20); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bgS(ch.mesh, Math.cos(a) * 0.34, 0.04, Math.sin(a) * 0.34 * 0.3, 0.035, [255, 230, 160], 1.8); }
    anim.push(ch);
  },
  pale(w, m, anim) {
    bgB(w, 0, 1.8, -3.6, 9, 4.4, 0.05, [14, 14, 20]);
    const rings = O(mesh(), null); rings.pos = [0, 1.75, -3.3]; rings.spin = 0.12;
    for (const [R, c] of [[1.35, [170, 200, 255]], [1.7, [120, 140, 190]], [2.1, [80, 90, 130]]]) bgR(rings.mesh, 0, 0, 0, R, 0.012, c, 1.2, 40);
    anim.push(rings);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * (1.2 + i * 0.85), h = 1.4 - i * 0.5; bgC(m, x, 0.75 + h / 2, -2.8 - i * 0.2, 0.16, 0.18, h, [214, 214, 222], 0, 10); bgB(m, x + 0.05, 0.78 + h, -2.8 - i * 0.2, 0.3, 0.06, 0.3, [214, 214, 222], 0, 0.3 * s); }
    const shards = O(mesh(), null); shards.float = true;
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 1.2 + (i % 5) * 0.35; add(shards.mesh, gBox(0.06 + (i % 3) * 0.04, 0.14 + (i % 4) * 0.06, 0.01), X(mT(Math.cos(a) * r * 1.3, 1.7 + Math.sin(a) * r * 0.6, -2.7 - (i % 4) * 0.12), mRZ(a), mRY(a * 0.7)), [236, 236, 244], 0.5); }
    anim.push(shards);
  }
};
function buildBg(id) {
  const f = BG[id]; if (!f) return null;
  const stat = O(null), paper = O(mesh(), stat), grain = O(mesh(), stat), wall = O(mesh(), stat), dress = O(mesh(), stat), dyn = O(null), anim = [];
  BG_PAPER = {m: paper.mesh, t: grain.mesh}; f(wall.mesh, dress.mesh, anim); BG_PAPER = null;
  for (const a of anim) { dyn.kids.push(a); a.parent = dyn; }
  setLayer(stat, -1); setLayer(wall, -2); setLayer(paper, -2.5); setLayer(grain, -2.4); setLayer(dyn, -1);
  return {stat, dyn, anim};
}
function bgTick(t) {
  const R = SC.bg; if (!R || !R.anim) return;
  for (const a of R.anim) {
    if (a.sway !== undefined) a.rot = [0, 0, Math.sin(t * 0.9 + a.sway) * 0.05];
    if (a.spin) a.rot = [0, 0, t * a.spin];
    if (a.blink) a.vis = Math.floor(t * 2) % 2 === 0 || Math.sin(t * 13) > 0.6;
    if (a.flick || a.twinkle) a.vis = Math.sin(t * (a.flick ? 23 : 3.1) + Math.sin(t * 7)) > (a.flick ? -0.8 : -0.2);
    if (a.drift) a.pos = [Math.sin(t * 0.25) * 0.4, 0, 0];
    if (a.float) a.pos = [0, Math.sin(t * 0.6) * 0.05, 0];
    if (a.clock) { a.hand.rot = [0, 0, -t * 0.5]; a.hand2.rot = [0, 0, -t * 0.04]; }
  }
}
function setBg(id) {
  if (SC.bgId === id && SC.bg) return;
  SC.bgId = id; SC.bg = null; SC.bgKey = null;
  try { SC.bg = buildBg(id); } catch (e) { SC.bg = null; }
}
