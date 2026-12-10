/* ---------- v45: in-run screens (victory, route, shop, encounters, ending) share the front-end look ----------
   the table scene stays visible behind them with the HUD tucked away, a stage track shows how far the run is,
   encounter icons sit in a medallion, and buttons use the same plates as the menu */
function irTick() {
  const m = $('ov-menu'), on = !!S && !m.classList.contains('show');
  const top = on ? [...document.querySelectorAll('.ov.show')].pop() : null;
  document.body.classList.toggle('ovrun', !!top && top.id !== 'ov-hand');
}
const _feTick45 = feTick;
feTick = function () { _feTick45(); irTick(); };

/* run progress: one pip per stage, the last one a skull (the house), a sixth for the hidden table once it is unlocked */
function stageTrack(beaten) {
  if (!S || S.mode !== 'pve' || S.kind === 'endless') return '';
  const N = S.stage > 5 ? 6 : 5, cur = S.stage;
  let h = '';
  for (let j = 1; j <= N; j++) {
    const st = j < cur || (beaten && j === cur) ? 'done' : j === cur ? 'cur' : '';
    const lab = j === 5 ? `<svg viewBox="0 0 24 24" aria-hidden="true">${MI.skull}</svg>` : j === 6 ? '◇' : j;
    h += (j > 1 ? '<b></b>' : '') + `<span class="${st} ${j >= 5 ? 'bx5' : ''}"><i>${st === 'done' ? '✓' : lab}</i></span>`;
  }
  return `<div class="irtrack" aria-label="${esc(t('stage_fmt', {n: cur}))}">${h}</div>`;
}
function irDecorate(id, o = {}) {
  const ov = $(id); if (!ov) return;
  ov.classList.add('ir');
  const ic = ov.querySelector('.encicon'); if (ic && !ic.classList.contains('med')) { ic.classList.add('med'); ic.innerHTML = `<span>${ic.innerHTML}</span>`; }
  const h = ov.querySelector('h2,h1'); if (h && o.track !== undefined && !ov.querySelector('.irtrack')) (ov.querySelector('.ver') || ic || h).insertAdjacentHTML('beforebegin', stageTrack(o.track));
  ov.querySelectorAll('.ver').forEach(v => v.classList.add('irkick'));
  for (const b of ov.querySelectorAll('.mbtn')) {
    if (b.classList.contains('go') || b.classList.contains('red')) b.classList.add('fego', b.classList.contains('red') ? 'r' : 'gold');
    else b.classList.add('irsec');
  }
  ov.querySelectorAll('.card').forEach((c, n) => c.style.setProperty('--n', n));
}
const _showReward45 = showReward; showReward = function () { _showReward45(); irDecorate('ov-reward', {track: S && S.after === 'stage'}); };
const _showRoute45 = showRoute; showRoute = function () { _showRoute45(); irDecorate('ov-route', {track: false}); };
const _showEnc45 = showEncounter; showEncounter = function () { _showEnc45(); irDecorate('ov-enc', {track: false}); };
const _encRes45 = encResult; encResult = function (msg) { _encRes45(msg); irDecorate('ov-enc', {track: false}); };
const _showEnd45 = showEnd; showEnd = function (...a) { _showEnd45(...a); irDecorate('ov-end'); };

/* ===== v45: demon models get finer detail (hands with fingers, faces, clothing, props that tie into each one's mechanic) ===== */
/* fingers in front of the existing hand blocks: four curled fingers and a thumb per hand */
function dHands(bm, col, o = {}) {
  const fl = o.len || 0.055, fw = o.w || 0.019;
  for (const s of [-1, 1]) {
    const hx = s * 0.25, hz = 0.63;
    for (let i = 0; i < 4; i++) {
      const x = hx + (-0.036 + i * 0.024) * (o.spread || 1), l = fl * [0.88, 1, 0.96, 0.78][i];
      add(bm, gBox(fw, fw * 1.05, l), X(mT(x, 0.783, hz + 0.06 + l * 0.42), mRX(0.38)), col);
      if (o.nail) add(bm, gCyl(0, fw * 0.42, o.nail, 4), X(mT(x, 0.77, hz + 0.06 + l * 0.86 + o.nail * 0.3), mRX(Math.PI / 2 + 0.55)), o.nailCol || [232, 228, 216]);
      if (o.rings && o.rings.includes(s * (i + 1))) add(bm, gTorus(fw * 0.62, 0.0045, 8, 3), X(mT(x, 0.785, hz + 0.075), mRX(Math.PI / 2)), o.ringCol || COL.brass, 0.3);
    }
    add(bm, gBox(fw * 1.15, fw * 1.1, fl * 0.75), X(mT(hx - s * 0.06, 0.788, hz + 0.035), mRY(-s * 0.75), mRX(0.25)), col);
  }
}
const dot = (m, x, y, z, r, col, em, b) => add(m, gDisc(r, r, 6, 1), mT(x, y, z), col, em || 0, b === undefined ? 0.02 : b);
const stitch = (m, x0, y0, x1, y1, z, col, n) => { for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; add(m, gQuad(0.005, 0.022), X(mT(x, y, z), mRZ(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2)), col, 0, 0.02); } };
const DETAIL = {
  butcher(B) {
    const bm = B.body.mesh, hm = B.head.mesh, skin = [178, 140, 126], dk = [150, 112, 100];
    dHands(bm, skin, {len: 0.06, w: 0.026, spread: 1.15, knuckle: [190, 150, 132]});
    add(bm, gTorus(0.1, 0.03, 10, 4), mT(0, 1.335, 0), skin);
    for (const s of [-1, 1]) add(bm, gTorus(0.085, 0.022, 10, 4), X(mT(s * 0.554, 0.9, 0.2), mRZ(s * 0.9), mRX(0.4)), [96, 84, 76]);
    add(bm, gBox(0.2, 0.12, 0.012), mT(0.1, 0.9, 0.315), [104, 26, 22]); add(bm, gBox(0.2, 0.01, 0.014), mT(0.1, 0.955, 0.317), [70, 14, 12]);
    for (const [x, y, w, h] of [[-0.18, 1.12, 0.05, 0.03], [0.02, 0.84, 0.03, 0.05], [0.2, 1.08, 0.025, 0.025], [-0.05, 0.98, 0.02, 0.06]]) add(bm, gBox(w, h, 0.004), mT(x, y, 0.313), [72, 12, 10], 0, 0.01);
    /* a sharpening steel at the hip and a meat hook on a chain round the neck */
    add(bm, gCyl(0.008, 0.008, 0.26, 6), X(mT(-0.5, 0.98, 0.16), mRZ(0.12)), [176, 178, 184]); add(bm, gCyl(0.018, 0.018, 0.08, 6), X(mT(-0.515, 1.13, 0.16), mRZ(0.12)), [60, 40, 28]);
    for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; add(bm, gTorus(0.012, 0.003, 6, 3), X(mT(Math.sin(a) * 0.13, 1.3 - Math.cos(a) * 0.08, 0.19 + Math.cos(a) * 0.05), mRY(a), mRX(i % 2 ? Math.PI / 2 : 0)), [140, 140, 146]); }
    add(bm, gTorus(0.03, 0.006, 10, 3), X(mT(0, 1.17, 0.27), mRX(Math.PI / 2), mRZ(0.6)), [176, 178, 184], 0.2);
    add(bm, gCyl(0, 0.007, 0.03, 4), X(mT(0.024, 1.2, 0.27), mRZ(-0.5)), [176, 178, 184]);
    /* face: squashed nose, heavy jowls, stubble, stitched scar, a tooth missing */
    add(hm, gBox(0.07, 0.05, 0.05), X(mT(0, 0.15, 0.2), mRX(-0.2)), dk); add(hm, gBox(0.08, 0.02, 0.03), mT(0, 0.125, 0.215), [140, 100, 90]);
    for (const s of [-1, 1]) add(hm, gSphere(0.05, 6, 4), mT(s * 0.11, 0.06, 0.14), skin);
    stitch(hm, 0.06, 0.36, 0.17, 0.25, 0.165, [40, 20, 18], 5);
    add(hm, gBox(0.012, 0.03, 0.014), mT(0.002, 0.08, 0.176), [24, 8, 8]);
    for (const s of [-1, 1]) add(hm, gBox(0.09, 0.022, 0.03), X(mT(s * 0.075, 0.245, 0.18), mRZ(s * -0.18)), [96, 66, 58]);
    /* the cleaver on the table: bevelled edge, hanging hole, rivets */
    add(bm, gBox(0.24, 0.003, 0.02), mT(0.52, 0.78, -0.55), [226, 228, 234], 0.15); add(bm, gCyl(0.012, 0.012, 0.008, 8), mT(0.44, 0.78, -0.6), [30, 30, 32]);
    for (const x of [0.66, 0.7]) add(bm, gSphere(0.006, 5, 3), mT(x, 0.795, -0.62), COL.brass);
  },
  gambler(B) {
    const bm = B.body.mesh, hm = B.head.mesh, skin = [216, 206, 192];
    dHands(bm, skin, {len: 0.07, w: 0.015, spread: 0.95, rings: [1, -2, 3], ringCol: [220, 180, 60]});
    for (const s of [-1, 1]) add(bm, gBox(0.07, 0.26, 0.012), X(mT(s * 0.1, 1.17, 0.2), mRZ(s * 0.22)), [52, 18, 66]);
    for (let i = 0; i < 3; i++) dot(bm, 0, 1.2 - i * 0.07, 0.212, 0.009, [30, 20, 30]);
    add(bm, gSphere(0.03, 8, 5), mT(-0.13, 1.24, 0.21), [200, 24, 40]); for (let i = 0; i < 5; i++) dot(bm, -0.13 + Math.cos(i * 1.26) * 0.022, 1.24 + Math.sin(i * 1.26) * 0.022, 0.235, 0.014, [150, 10, 26]);
    for (let i = 0; i < 8; i++) dot(bm, 0.06 + i * 0.022, 1.08 - Math.sin(i / 7 * Math.PI) * 0.04, 0.214, 0.005, [220, 180, 60]);
    add(bm, gCyl(0.025, 0.025, 0.008, 12), X(mT(0.23, 1.06, 0.2), mRX(Math.PI / 2)), [220, 180, 60], 0.2);
    /* cards tucked in the hat band, a gold tooth, thin brows */
    for (const [x, r, k] of [[0.1, 0.25, 0], [0.135, 0.5, 1]]) { add(hm, gQuad(0.06, 0.085), X(mT(x, 0.46, 0.115), mRY(0.55), mRZ(-r)), [240, 236, 226], 0, 0.01 + k * 0.005); add(hm, gQuad(0.02, 0.02), X(mT(x, 0.46, 0.116), mRY(0.55), mRZ(-r), mT(0, 0.02, 0.001)), [200, 30, 40], 0, 0.02 + k * 0.005); }
    add(hm, gBox(0.024, 0.03, 0.013), mT(0.03, 0.115, 0.152), [230, 190, 60], 0.35, 0.01);
    for (const s of [-1, 1]) add(hm, gBox(0.06, 0.008, 0.014), X(mT(s * 0.065, 0.29, 0.14), mRZ(s * -0.35)), [40, 20, 30]);
    add(hm, gSphere(0.045, 8, 5), X(mT(-0.065, 0.24, 0.12), mS(1, 0.85, 0.5)), [70, 60, 60], 0, -0.01);
    for (const s of [-1, 1]) add(hm, gSphere(0.03, 6, 4), X(mT(s * 0.152, 0.21, 0), mS(0.4, 1, 0.8)), [206, 194, 180]);
  },
  doctor(B) {
    const bm = B.body.mesh, hm = B.head.mesh, glove = [40, 36, 32];
    dHands(bm, glove, {len: 0.065, w: 0.018, knuckle: [52, 46, 40]});
    /* bandolier of glowing vials */
    add(bm, gBox(0.06, 0.62, 0.014), X(mT(0, 1.08, 0.235), mRZ(0.72)), [70, 52, 34]);
    for (let i = 0; i < 4; i++) { const k = -0.18 + i * 0.12, px = -Math.sin(0.72) * k, py = 1.08 + Math.cos(0.72) * k;
      add(bm, gCyl(0.016, 0.016, 0.07, 6), X(mT(px, py, 0.252), mRZ(0.72)), [120, 255, 150], 0.9); add(bm, gCyl(0.018, 0.018, 0.015, 6), X(mT(px, py, 0.252), mRZ(0.72), mT(0, 0.04, 0)), [110, 80, 50]); }
    add(bm, gBox(0.06, 0.05, 0.02), mT(0.2, 0.86, 0.24), [70, 52, 34]); add(bm, gSphere(0.008, 5, 3), mT(0.2, 0.87, 0.252), COL.brass);
    /* leather mask: seams round the beak and over the crown, nostril holes, a buckle on the hat */
    for (const z of [0.2, 0.3]) add(hm, gTorus(0.05 - (z - 0.2) * 0.25, 0.006, 10, 3), X(mT(0, 0.12 - (z - 0.2) * 0.35, z), mRX(Math.PI / 2 + 0.35)), [120, 90, 60]);
    for (const s of [-1, 1]) add(hm, gSphere(0.007, 5, 3), mT(s * 0.016, 0.135, 0.255), [20, 14, 10]);
    stitch(hm, 0, 0.33, 0, 0.27, 0.18, [210, 190, 150], 4);
    add(hm, gBox(0.05, 0.035, 0.01), mT(0, 0.36, 0.182), COL.brass, 0.25); add(hm, gBox(0.03, 0.018, 0.012), mT(0, 0.36, 0.183), [30, 24, 20]);
    /* a pomander of herbs hanging from the collar */
    add(bm, gCyl(0.003, 0.003, 0.1, 4), mT(-0.16, 1.28, 0.22), [90, 70, 40]); add(bm, gSphere(0.032, 7, 5), mT(-0.16, 1.21, 0.23), [96, 110, 60]); add(bm, gTorus(0.03, 0.005, 8, 3), mT(-0.16, 1.21, 0.23), COL.brass);
  },
  tactician(B) {
    const bm = B.body.mesh, hm = B.head.mesh;
    dHands(bm, [230, 230, 234], {len: 0.06, w: 0.017, knuckle: [244, 244, 246]});
    for (let r = 0; r < 4; r++) for (const s of [-1, 1]) dot(bm, s * 0.075, 1.22 - r * 0.09, 0.24, 0.012, [196, 158, 60], 0.2);
    add(bm, gBox(0.07, 0.7, 0.012), X(mT(0.02, 1.02, 0.25), mRZ(-0.62)), [150, 30, 36]);
    for (let i = 0; i < 3; i++) add(bm, gTorus(0.04 + i * 0.012, 0.005, 10, 3), X(mT(0.3, 1.14 - i * 0.02, 0.14), mRY(0.4), mRX(0.3)), [196, 158, 60]);
    add(bm, gCyl(0.122, 0.122, 0.03, 10), mT(0, 1.44, 0), [196, 158, 60]);
    /* head: jaw plates, rivets, ear sensors, scan lines on the visor */
    add(hm, gBox(0.2, 0.06, 0.05), mT(0, 0.07, 0.13), [176, 180, 192]); for (const s of [-1, 1]) add(hm, gBox(0.05, 0.1, 0.1), X(mT(s * 0.12, 0.1, 0.07), mRY(s * 0.4)), [176, 180, 192]);
    for (const s of [-1, 1]) { add(hm, gCyl(0.04, 0.04, 0.03, 10), X(mT(s * 0.165, 0.24, 0), mRZ(Math.PI / 2)), [60, 64, 80]); add(hm, gCyl(0.02, 0.02, 0.034, 8), X(mT(s * 0.167, 0.24, 0), mRZ(Math.PI / 2)), [110, 190, 255], 1.1); }
    
    for (let i = 0; i < 3; i++) add(hm, gBox(0.22, 0.003, 0.004), mT(0, 0.24 + i * 0.008 - 0.008, 0.188), [210, 240, 255], 1.2, 0.02);
    /* more pieces on the board: pawns, a rook, a captured knight */
    const ch = O(mesh(), B.root);
    for (const [x, z, w] of [[-0.57, 0.38, 1], [-0.48, 0.65, 0], [-0.3, 0.47, 1], [-0.39, 0.38, 0]]) add(ch.mesh, gLathe([[0.022, 0.765], [0.02, 0.775], [0.01, 0.8], [0.016, 0.81], [0, 0.83]], 7), mT(x, 0, z), w ? [230, 226, 214] : [26, 26, 28]);
    add(ch.mesh, gCyl(0.024, 0.028, 0.08, 8), mT(-0.27, 0.805, 0.65), [26, 26, 28]); for (let i = 0; i < 4; i++) add(ch.mesh, gBox(0.012, 0.015, 0.012), X(mT(-0.27, 0.85, 0.65), mRY(i * Math.PI / 2), mT(0.018, 0, 0)), [26, 26, 28]);
    add(ch.mesh, gBox(0.03, 0.06, 0.05), X(mT(-0.68, 0.772, 0.48), mRZ(Math.PI / 2)), [230, 226, 214]);
  },
  digger(B) {
    const bm = B.body.mesh, hm = B.head.mesh, hand = [112, 98, 78];
    dHands(bm, hand, {len: 0.07, w: 0.017, nail: 0.022, nailCol: [70, 60, 40]});
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(bm, gBox(0.105, 0.012, 0.14), X(mT(s * 0.25, 0.79 + (i - 1) * 0.014, 0.63 - i * 0.03), mRZ(s * 0.1 * i)), [180, 168, 140]);
    /* the grave bell on its rope at the belt, rope coil, dirt on the shoulders */
    add(bm, gCyl(0.004, 0.004, 0.1, 4), mT(0.22, 0.93, 0.25), [150, 120, 70]);
    add(bm, gLathe([[0.045, 0.82], [0.04, 0.84], [0.028, 0.88], [0.012, 0.9], [0, 0.905]], 10), mT(0.22, 0, 0.25), [176, 140, 60], 0.15); add(bm, gSphere(0.01, 5, 3), mT(0.22, 0.815, 0.25), [60, 50, 30]);
    for (let i = 0; i < 3; i++) add(bm, gTorus(0.05 - i * 0.004, 0.009, 10, 3), X(mT(-0.26, 0.95 + i * 0.016, 0.22), mRX(Math.PI / 2 - 0.4)), [150, 120, 70]);
    for (const [x, y, z, s] of [[-0.25, 1.26, 0.08, 0.06], [0.22, 1.28, 0.06, 0.05], [0.3, 1.2, 0.1, 0.04], [-0.32, 1.18, 0.12, 0.035]]) add(bm, gSphere(s, 6, 4), X(mT(x, y, z), mS(1, 0.45, 1)), [48, 38, 28]);
    /* skull face: cracked brow, dark sockets ringed, cheekbones */
    add(hm, gBox(0.006, 0.06, 0.006), X(mT(0.05, 0.3, 0.16), mRZ(0.4)), [60, 52, 40], 0, 0.01); add(hm, gBox(0.006, 0.03, 0.006), X(mT(0.035, 0.27, 0.168), mRZ(-0.3)), [60, 52, 40], 0, 0.01);
    for (const s of [-1, 1]) { add(hm, gTorus(0.036, 0.006, 10, 3), X(mT(s * 0.058, 0.22, 0.168), mRX(Math.PI / 2)), [150, 146, 126]); add(hm, gBox(0.05, 0.02, 0.03), X(mT(s * 0.09, 0.15, 0.15), mRZ(s * 0.3)), [176, 170, 150]); }
    /* shovel: rim, rivets, dirt on the blade */
    add(bm, gBox(0.21, 0.02, 0.024), X(mT(0.36, 1.98, -0.27), mRZ(-0.68), mRX(0.2)), [60, 62, 66]);
    add(bm, gBox(0.1, 0.08, 0.02), X(mT(0.33, 1.79, -0.22), mRZ(-0.68), mRX(0.2)), [64, 50, 36]);
  },
  collector(B) {
    const bm = B.body.mesh, hm = B.head.mesh, hand = [150, 120, 96];
    dHands(bm, hand, {len: 0.078, w: 0.014, spread: 0.92, rings: [1, 2, -1, -3, 4], ringCol: [210, 170, 70]});
    for (let i = 0; i < 6; i++) { const x = -0.27 + (i % 3) * 0.27, y = 0.92 + Math.floor(i / 3) * 0.2; dot(bm, x, y, 0.237, 0.008, [210, 170, 70]); add(bm, gQuad(0.07, 0.018), mT(x, y + 0.025, 0.236), [236, 226, 200], 0, 0.02); }
    for (const s of [-1, 1]) add(bm, gCyl(0, 0.035, 0.07, 5), X(mT(s * 0.035, 1.33, 0.2), mRZ(s * Math.PI / 2)), [110, 40, 90]); add(bm, gSphere(0.014, 6, 4), mT(0, 1.33, 0.21), [90, 30, 74]);
    /* a loupe pushed up on the brow, sunken cheeks, a tag on a string */
    for (const s of [-1, 1]) add(hm, gSphere(0.04, 6, 4), X(mT(s * 0.1, 0.13, 0.11), mS(0.6, 1, 0.4)), [170, 150, 126], 0, -0.01);
    /* the display case on the table (its mechanic): base, glass posts, a domed lid */
    const cs = O(mesh(), B.root), cx = 0.44, cz = 0.5;
    add(cs.mesh, gBox(0.16, 0.02, 0.16), mT(cx, 0.767, cz), [90, 60, 40]);
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(cs.mesh, gBox(0.008, 0.16, 0.008), mT(cx + dx * 0.075, 0.857, cz + dz * 0.075), [210, 170, 70]);
    add(cs.mesh, gBox(0.165, 0.012, 0.165), mT(cx, 0.94, cz), [210, 170, 70]); add(cs.mesh, gSphere(0.02, 6, 4), mT(cx, 0.96, cz), [210, 170, 70]);
    for (const [dx, dz, w, d] of [[0, 1, 0.15, 0.002], [0, -1, 0.15, 0.002], [1, 0, 0.002, 0.15], [-1, 0, 0.002, 0.15]]) add(cs.mesh, gBox(w, 0.15, d), mT(cx + dx * 0.075, 0.855, cz + dz * 0.075), [190, 210, 230], 0.25, -0.02);
    add(cs.mesh, gBox(0.07, 0.012, 0.05), mT(cx, 0.783, cz), [150, 30, 50]);
  },
  dealer(B) {
    const bm = B.body.mesh, hm = B.head.mesh;
    dHands(bm, [226, 220, 208], {len: 0.066, w: 0.016});
    for (const s of [-1, 1]) add(bm, gBox(0.08, 0.36, 0.012), X(mT(s * 0.1, 1.08, 0.205), mRZ(s * 0.1)), [30, 30, 34]);
    for (let i = 0; i < 4; i++) dot(bm, -0.06, 1.2 - i * 0.07, 0.218, 0.008, [196, 158, 60]);
    add(bm, gBox(0.06, 0.035, 0.006), mT(0.13, 1.16, 0.214), [170, 30, 36]);
    for (const s of [-1, 1]) add(bm, gCyl(0, 0.03, 0.05, 5), X(mT(s * 0.03, 1.3, 0.215), mRZ(s * Math.PI / 2)), [20, 20, 22]);
    /* chip stacks and the shoe at his right hand */
    const tb = O(mesh(), B.root), cc = [[170, 30, 36], [30, 30, 34], [36, 120, 70], [220, 210, 190]];
    [[0.45, 0.46, 6], [0.52, 0.52, 4], [0.41, 0.56, 8]].forEach(([x, z, n], k) => { const h = n * 0.009; add(tb.mesh, gCyl(0.026, 0.026, h, 10), mT(x, 0.758 + h / 2, z), cc[k]); for (let i = 1; i < n; i += 2) add(tb.mesh, gCyl(0.0262, 0.0262, 0.0035, 10), mT(x, 0.758 + i * 0.009, z), cc[(k + 3) % 4]); });
    add(tb.mesh, gBox(0.12, 0.07, 0.18), X(mT(0.6, 0.795, 0.3), mRY(0.4)), [24, 62, 42]); add(tb.mesh, gBox(0.09, 0.05, 0.004), X(mT(0.6, 0.8, 0.3), mRY(0.4), mT(0, 0, 0.092)), [236, 232, 220], 0, 0.01);
    /* face: thin mustache, ears, sideburns, a cigarette */
    for (const s of [-1, 1]) add(hm, gBox(0.05, 0.01, 0.012), X(mT(s * 0.028, 0.14, 0.168), mRZ(s * 0.18)), [26, 22, 20], 0, 0.01);
    for (const s of [-1, 1]) { add(hm, gSphere(0.03, 6, 4), X(mT(s * 0.17, 0.2, 0), mS(0.4, 1, 0.8)), [216, 208, 194]); add(hm, gBox(0.02, 0.07, 0.04), mT(s * 0.165, 0.22, 0.04), [26, 22, 20]); }
    add(hm, gCyl(0.006, 0.006, 0.07, 6), X(mT(0.07, 0.11, 0.2), mRZ(Math.PI / 2 - 0.25), mRY(0.5)), [236, 232, 220]); add(hm, gSphere(0.007, 5, 3), mT(0.1, 0.1, 0.22), [255, 120, 40], 1.3);
  },
  mimic(B) {
    const bm = B.body.mesh, hm = B.head.mesh;
    dHands(bm, [206, 210, 222], {len: 0.08, w: 0.014, nail: 0.03, nailCol: [210, 220, 236]});
    for (const [x, y, z, r] of [[-0.3, 1.75, 0.0, 0.4], [0.32, 1.68, 0.05, -0.6], [-0.24, 1.48, 0.1, 1.1], [0.27, 1.9, -0.05, 0.9]]) add(bm, gQuad(0.04, 0.07), X(mT(x, y, z), mRZ(r), mRY(r)), [210, 220, 236], 0.5);
    for (let i = 0; i < 6; i++) add(hm, gDisc(0.012, 0.012, 6, 1), X(mT(0, 0.24, 0.045), mRZ(i / 6 * Math.PI * 2), mT(0, 0.225, 0)), [186, 152, 70], 0.3, 0.02);
  },
  pale(B) {
    const bm = B.body.mesh, hm = B.head.mesh;
    dHands(bm, [228, 228, 234], {len: 0.095, w: 0.013, spread: 0.9, nail: 0.04, nailCol: [250, 250, 255]});
    for (let i = 0; i < 9; i++) add(bm, gBox(0.07, 0.012, 0.018), X(mT(-0.32 + i * 0.08, 0.78, 0.25 + Math.sin(i) * 0.02), mRZ(Math.sin(i * 2) * 0.2)), [240, 240, 246]);
    for (const [x, y, l, r] of [[0.05, 0.3, 0.12, 0.3], [0.08, 0.36, 0.07, -0.4], [-0.07, 0.12, 0.1, -0.2], [-0.04, 0.32, 0.06, 0.8]]) add(hm, gBox(0.005, l, 0.004), X(mT(x, y, 0.145), mRZ(r)), [120, 124, 150], 0, 0.02);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(bm, gCyl(0, 0.02, 0.07, 4), X(mT(Math.cos(a) * 0.42, 1.55 + Math.sin(i * 1.7) * 0.1, Math.sin(a) * 0.2 - 0.05), mRZ(a)), [250, 248, 255], 0.4); }
  }
};
for (const id in DETAIL) {
  const base = BOSS_BUILD[id] || (id === 'mimic' ? bMimic : null); if (!base) continue;
  BOSS_BUILD[id] = () => { const B = base(); try { DETAIL[id](B); } catch (e) { console.warn('detail', id, e); } return B; };
}

/* ===== v45: every demon gets its own manga entrance =====
   each one has its own page (paper, panel shapes, ink tone, accent colour, effect lines, sound words, speech balloon,
   name plate, sound and pacing); the old three-panel page stays as the fallback */
Object.assign(MANGA_SHOT, {
  mouth: {pos: [0.06, 1.5, -0.92], tgt: [0, 1.5, -1.3], fov: 0.42, fovH: 1.0},
  side: {pos: [0.78, 1.64, -1.22], tgt: [0, 1.6, -1.4], fov: 0.56, fovH: 1.05},
  high: {pos: [0.25, 2.5, -0.45], tgt: [0, 1.35, -1.4], fov: 0.78, fovH: 1.1},
  low: {pos: [0.12, 0.86, -0.45], tgt: [0, 1.55, -1.45], fov: 0.86, fovH: 0.95},
  hand: {pos: [0.36, 1.12, -0.32], tgt: [0.08, 0.8, -0.85], fov: 0.7, fovH: 1.15},
  wide: {pos: [0, 1.5, 0.45], tgt: [0, 1.25, -1.45], fov: 0.72, fovH: 0.9}
});
/* accent colours (the eyes and anything saturated keep this colour) and paper/ink per demon */
const MG2 = {
  butcher: {acc: [196, 22, 26], tone: 'hatch', layout: 'slash', bub: 'shout', name: 'slash', exit: 'slash', paper: 'butcher',
    beats: [{shot: 'hand', lines: 'slash', act: 'cleaver_tap', ms: 650, sfx: ['ゴッ', 'sx-brush', 70, 30, 0.9], snd: 'mg_thud'},
      {shot: 'eyes', lines: 'speedH', act: 'hungry', ms: 700, line: true},
      {shot: 'full', lines: 'slash', act: 'slam', sig: 1, sfx: ['ドンッ!!', 'sx-brush big', 34, 44, 1.4], snd: 'mg_slam', fx: 'splat'}]},
  gambler: {acc: [0, 180, 168], tone: 'dotsBig', layout: 'cards', bub: 'round', name: 'card', exit: 'deal', paper: 'gambler',
    beats: [{shot: 'mouth', lines: 'burst', act: 'chuckle', ms: 650, sfx: ['ニヤ…', 'sx-gold', 66, 22, 0.9], snd: 'mg_coin'},
      {shot: 'face', lines: 'burst', act: 'tiphat', ms: 800, line: true},
      {shot: 'full', lines: 'focusHi', act: 'coinflip', sig: 1, sfx: ['ジャラッ', 'sx-gold big', 34, 46, 1.3], snd: 'mg_chips', fx: 'chips'}]},
  doctor: {acc: [70, 200, 110], tone: 'grain', layout: 'fog', bub: 'whisper', name: 'tag', exit: 'fog', paper: 'doctor', slow: 1.25,
    beats: [{shot: 'side', lines: 'smoke', act: 'inhale', ms: 850, sfx: ['シュー…', 'sx-thin', 60, 70, 0.8], snd: 'mg_hiss'},
      {shot: 'eyes', lines: 'smoke', act: 'examine', ms: 900, line: true},
      {shot: 'low', lines: 'smoke', act: 'swirl', sig: 1, sfx: ['スゥ…', 'sx-thin big', 36, 48, 1.1], snd: 'mg_hiss', fx: 'fog'}]},
  tactician: {acc: [60, 140, 230], tone: 'lines', layout: 'grid', bub: 'box', name: 'readout', exit: 'snap', paper: 'tactician',
    beats: [{shot: 'hand', lines: 'grid', act: 'move_piece', ms: 520, sfx: ['カチッ', 'sx-mono', 62, 24, 0.8], snd: 'mg_click'},
      {shot: 'side', lines: 'grid', act: 'calc', ms: 520, sfx: ['…', 'sx-mono', 70, 30, 0.8]},
      {shot: 'eyes', lines: 'speedH', act: 'attention', ms: 700, line: true, snd: 'mg_click'},
      {shot: 'full', lines: 'grid', act: 'move_piece', sig: 1, sfx: ['チェック', 'sx-mono big', 34, 46, 1.2], snd: 'mg_check', fx: 'scan'}]},
  digger: {acc: [150, 205, 235], tone: 'scratch', layout: 'coffins', bub: 'rough', name: 'stone', exit: 'dirt', paper: 'digger',
    beats: [{shot: 'high', lines: 'rain', act: 'dig', ms: 620, sfx: ['ザッ', 'sx-carve', 50, 70, 0.9], snd: 'mg_dig'},
      {shot: 'hand', lines: 'rain', act: 'measure', ms: 620, sfx: ['ザクッ', 'sx-carve', 50, 70, 0.9], snd: 'mg_dig'},
      {shot: 'eyes', lines: 'rain', act: 'lantern', ms: 700, sfx: ['ギロ', 'sx-carve', 50, 78, 0.8]},
      {shot: 'low', lines: 'rain', act: 'heave', sig: 1, line: true, sfx: ['ゴォン…', 'sx-carve big', 40, 16, 1.3], snd: 'mg_bell', fx: 'dirt'}]},
  collector: {acc: [214, 90, 180], tone: 'dotsFine', layout: 'frames', bub: 'ornate', name: 'placard', exit: 'curtain', paper: 'collector',
    beats: [{shot: 'hand', lines: 'halo', act: 'count', ms: 650, sfx: ['コト…', 'sx-serif', 68, 26, 0.9], snd: 'mg_chime', label: 'No.0'},
      {shot: 'eyes', lines: 'halo', act: 'peer', ms: 780, line: true, label: 'No.1'},
      {shot: 'full', lines: 'halo', act: 'admire', sig: 1, sfx: ['ジィ…', 'sx-serif big', 30, 46, 1.2], snd: 'mg_chime', label: 'No.2', fx: 'sparkle'}]},
  dealer: {acc: [220, 170, 40], tone: 'dots', layout: 'dealt', bub: 'round', name: 'plaque', exit: 'deal', paper: 'dealer',
    beats: [{shot: 'hand', lines: 'speedH', act: 'shuffle', ms: 520, sfx: ['シャッ', 'sx-gold', 64, 30, 0.9], snd: 'mg_cards'},
      {shot: 'mouth', lines: 'speedH', act: 'smug', ms: 520, sfx: ['フッ', 'sx-gold', 66, 30, 0.8]},
      {shot: 'eyes', lines: 'focus', act: 'tap', ms: 700, line: true, snd: 'mg_cards'},
      {shot: 'full', lines: 'focusHi', act: 'shuffle', sig: 1, sfx: ['パラララッ', 'sx-gold big', 38, 46, 1.2], snd: 'mg_cards', fx: 'cards'}]},
  mimic: {acc: [150, 110, 240], tone: 'linesV', layout: 'mirror', bub: 'mirror', name: 'mirror', exit: 'shatter', paper: 'mimic',
    beats: [{shot: 'face', lines: 'crack', act: 'm_ripple', ms: 650, sfx: ['キィン', 'sx-glass', 60, 24, 0.9], snd: 'mg_glass'},
      {shot: 'face', lines: 'crack', act: 'm_turn', ms: 750, mirror: true, line: true, sfx: ['ンィキ', 'sx-glass mir', 28, 24, 0.9]},
      {shot: 'full', lines: 'crack', act: 'm_copy', sig: 1, sfx: ['パリン…', 'sx-glass big', 32, 48, 1.2], snd: 'mg_shatter', fx: 'shards'}]},
  pale: {acc: [200, 225, 255], tone: 'neg', layout: 'void', bub: 'none', name: 'void', exit: 'void', paper: 'pale', slow: 1.3,
    beats: [{shot: 'eyes', lines: 'none', act: 'flicker', ms: 1000, line: true, snd: 'mg_void'},
      {shot: 'full', lines: 'none', act: 'tilt_x', sig: 1, hidePrev: 1, sfx: ['ゾワ…', 'sx-void big', 50, 30, 1], snd: 'mg_void', fx: 'glitch'}]}
};
/* page layouts: polygons in page percent (phone portrait and landscape); rect panels may carry rotation / rounded corners */
const LP = (...pts) => ({poly: pts}), LR = (x, y, w, h, o = {}) => Object.assign({rect: [x, y, w, h]}, o);
const arch = (x, y, w, h) => { const pts = [[x, y + h], [x, y + w * 0.5 * 0.9]]; for (let i = 0; i <= 8; i++) { const a = Math.PI - i / 8 * Math.PI; pts.push([x + w / 2 + Math.cos(a) * w / 2, y + w * 0.45 - Math.sin(a) * w * 0.45 * 0.9 + 0.0]); } pts.push([x + w, y + w * 0.45], [x + w, y + h]); return {poly: pts}; };
const MG_LAYOUT = {
  slash: {ph: [LP([0, 0], [100, 0], [100, 18], [0, 24]), LP([0, 26.5], [100, 20.5], [100, 40], [0, 44]), LP([0, 46.5], [100, 42.5], [100, 100], [0, 100])],
          la: [LP([0, 0], [38, 0], [30, 48], [0, 48]), LP([0, 52], [29, 52], [22, 100], [0, 100]), LP([40, 0], [100, 0], [100, 100], [24, 100])]},
  cards: {ph: [LR(3, 2, 62, 30, {rot: -6, round: 1}), LR(35, 17, 62, 31, {rot: 5, round: 1}), LR(2, 50, 96, 49, {rot: -1.5, round: 1})],
          la: [LR(2, 4, 34, 52, {rot: -6, round: 1}), LR(16, 44, 34, 52, {rot: 4, round: 1}), LR(46, 2, 52, 96, {rot: -1.5, round: 1})]},
  fog: {ph: [LR(0, 0, 100, 34, {fog: 1}), LR(8, 25, 92, 30, {fog: 1}), LR(0, 46, 100, 54, {fog: 1})],
        la: [LR(0, 0, 46, 56, {fog: 1}), LR(6, 40, 42, 60, {fog: 1}), LR(38, 0, 62, 100, {fog: 1})]},
  grid: {ph: [LR(0, 0, 48.5, 23), LR(51.5, 0, 48.5, 23), LR(0, 25.5, 100, 22), LR(0, 50, 100, 50)],
         la: [LR(0, 0, 23, 48), LR(25.5, 0, 23, 48), LR(0, 52, 48.5, 48), LR(51.5, 0, 48.5, 100)]},
  coffins: {ph: [arch(0, 0, 31, 46), arch(34.5, 0, 31, 46), arch(69, 0, 31, 46), LR(0, 49, 100, 51)],
            la: [arch(0, 0, 15, 100), arch(16.7, 0, 15, 100), arch(33.4, 0, 15, 100), LR(51, 0, 49, 100)]},
  frames: {ph: [LR(5, 2, 54, 27, {frame: 1}), LR(47, 21, 48, 23, {frame: 1}), LR(4, 50, 92, 46, {frame: 1})],
           la: [LR(2, 4, 30, 42, {frame: 1}), LR(10, 54, 30, 40, {frame: 1}), LR(44, 3, 54, 90, {frame: 1})]},
  dealt: {ph: [LR(0, 0, 100, 21, {round: 1}), LR(0, 23.5, 48.5, 23, {round: 1}), LR(51.5, 23.5, 48.5, 23, {round: 1}), LR(0, 49, 100, 51, {round: 1})],
          la: [LR(0, 0, 30, 31, {round: 1}), LR(0, 34.5, 30, 31, {round: 1}), LR(0, 69, 30, 31, {round: 1}), LR(33, 0, 67, 100, {round: 1})]},
  mirror: {ph: [LR(0, 0, 48.5, 40), LR(51.5, 0, 48.5, 40), LR(0, 43, 100, 57)],
           la: [LR(0, 0, 24, 100), LR(76, 0, 24, 100), LR(26, 0, 48, 100)]},
  void: {ph: [LR(0, 36, 100, 13, {bare: 1}), LR(0, 0, 100, 100, {bare: 1})], la: [LR(0, 40, 100, 15, {bare: 1}), LR(0, 0, 100, 100, {bare: 1})]}
};
/* effect lines behind the figure */
function mangaLines2(c, W, H, kind, seed, acc) {
  let s = seed; const Rn = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  if (kind === 'none') return;
  if (['focus', 'focusHi', 'par'].includes(kind)) return mangaLines(c, W, H, kind, seed);
  c.save(); c.fillStyle = c.strokeStyle = '#111';
  if (kind === 'slash') {
    c.translate(W / 2, H / 2); c.rotate(-0.7);
    for (let i = 0; i < 9; i++) { const y = (Rn() - 0.5) * H * 1.6, w = 2 + Rn() * 9, x0 = (Rn() - 0.5) * W; c.beginPath(); c.moveTo(x0 - W, y); c.lineTo(x0 + W, y - w * 0.5); c.lineTo(x0 + W, y + w * 0.5); c.closePath(); c.fill(); }
    c.fillStyle = `rgb(${acc})`; for (let i = 0; i < 3; i++) { const y = (Rn() - 0.5) * H, w = 3 + Rn() * 5; c.fillRect(-W, y, W * 2, w); }
  } else if (kind === 'speedH') {
    for (let i = 0; i < 60; i++) { const y = Rn() * H, l = W * (0.3 + Rn() * 0.6), x = Rn() < 0.5 ? 0 : W - l; c.fillRect(x, y, l, 0.6 + Rn() * 1.6); }
  } else if (kind === 'burst') {
    const cx = W * 0.5, cy = H * 0.45, M = Math.hypot(W, H);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + Rn() * 0.05, w = i % 2 ? 0.02 : 0.045; c.globalAlpha = i % 2 ? 0.35 : 0.9; c.beginPath(); c.moveTo(cx + Math.cos(a) * M * 0.3, cy + Math.sin(a) * M * 0.3); c.lineTo(cx + Math.cos(a - w) * M, cy + Math.sin(a - w) * M); c.lineTo(cx + Math.cos(a + w) * M, cy + Math.sin(a + w) * M); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = `rgb(${acc})`;
    for (let i = 0; i < 7; i++) { const x = Rn() * W, y = Rn() * H, r = 3 + Rn() * 6; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, rr = k % 2 ? r * 0.3 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  } else if (kind === 'smoke') {
    for (let i = 0; i < 14; i++) { const x = Rn() * W, y = Rn() * H, r = Math.min(W, H) * (0.12 + Rn() * 0.25); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(70,90,70,.28)'); g.addColorStop(1, 'rgba(70,90,70,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.strokeStyle = 'rgba(30,40,30,.5)'; c.lineWidth = 1;
    for (let i = 0; i < 10; i++) { const y0 = Rn() * H; c.beginPath(); for (let x = 0; x <= W; x += 6) c.lineTo(x, y0 + Math.sin(x / 18 + i) * 6); c.stroke(); }
  } else if (kind === 'grid') {
    c.globalAlpha = 0.25; const g = Math.max(10, Math.round(Math.min(W, H) / 8));
    for (let x = 0; x < W; x += g) c.fillRect(x, 0, 1, H); for (let y = 0; y < H; y += g) c.fillRect(0, y, W, 1);
    c.globalAlpha = 0.12; for (let y = 0; y < H / g; y++) for (let x = 0; x < W / g; x++) if ((x + y) % 2) c.fillRect(x * g, y * g, g, g);
    c.globalAlpha = 1; c.fillStyle = `rgb(${acc})`; c.fillRect(0, H * 0.5, W, 1.5);
  } else if (kind === 'rain') {
    for (let i = 0; i < 90; i++) { const x = Rn() * W, y = Rn() * H, l = 6 + Rn() * 22; c.fillRect(x, y, 1 + Rn() * 1.5, l); }
    for (let i = 0; i < 25; i++) { const x = Rn() * W, y = Rn() * H, r = 1 + Rn() * 2.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  } else if (kind === 'halo') {
    const cx = W / 2, cy = H * 0.42; c.lineWidth = 1;
    for (let i = 1; i < 12; i++) { c.globalAlpha = 0.6 - i * 0.04; c.beginPath(); c.arc(cx, cy, i * Math.min(W, H) * 0.08, 0, 7); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = `rgb(${acc})`; for (let i = 0; i < 5; i++) { const a = Rn() * 7, r = Math.min(W, H) * (0.3 + Rn() * 0.3); c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, 3); }
  } else if (kind === 'crack') {
    const cx = W * (0.3 + Rn() * 0.4), cy = H * (0.3 + Rn() * 0.4); c.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) { let x = cx, y = cy, a = i / 12 * Math.PI * 2 + Rn() * 0.3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (Rn() - 0.5) * 0.6; const l = 12 + Rn() * Math.max(W, H) * 0.12; x += Math.cos(a) * l; y += Math.sin(a) * l; c.lineTo(x, y); } c.stroke(); }
    for (let r = 1; r < 4; r++) { c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * 22 + Rn() * 8; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.stroke(); }
  }
  c.restore();
}
/* the ink renderer with a per-demon tone and accent colour; optional mirror and a polygon border */
function mangaInk(cv, shot, lines, seed, roll, st, mirror, poly) {
  const B = SC.boss; if (!B) return;
  const W = cv.width, H = cv.height, c = cv.getContext('2d');
  const off = mangaInk.off || (mangaInk.off = document.createElement('canvas'));
  off.width = W; off.height = H; const o = off.getContext('2d', {willReadFrequently: true});
  o.clearRect(0, 0, W, H);
  const keep = B.root.tint; B.root.tint = null;
  for (let i = 0; i < 3; i++) B.eye[i] = st.acc[i];
  const sh = MANGA_SHOT[shot], wide = (shot === 'full' || shot === 'low' || shot === 'wide') && W / H > 1.3;
  const cam = {pos: sh.pos, tgt: wide ? [sh.tgt[0], sh.tgt[1] + 0.1, sh.tgt[2]] : sh.tgt, fov: Math.max(sh.fov + (wide ? 0.12 : 0), 2 * Math.atan(Math.tan(sh.fovH / 2) / (W / H)))};
  render3D(o, W, H, [B.root], cam, MANGA_ENV);
  B.root.tint = keep;
  const img = o.getImageData(0, 0, W, H), d = img.data, A = new Uint8Array(W * H), tone = st.tone, neg = tone === 'neg';
  for (let i = 0; i < W * H; i++) A[i] = d[i * 4 + 3] > 30 ? 1 : 0;
  const ow = Math.max(1, Math.round(W / 220)), [ar, ag, ab] = st.acc;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!A[i]) continue;
    const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
    const edge = x < ow || y < ow || x >= W - ow || y >= H - ow || !A[i - ow] || !A[i + ow] || !A[i - ow * W] || !A[i + ow * W];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (!edge && ((mx - mn > 110 && mx > 170) || (r > 150 && g < 110 && b < 110))) { d[p] = ar; d[p + 1] = ag; d[p + 2] = ab; d[p + 3] = 255; continue; }
    let v;
    if (edge) v = 14;
    else {
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      if (tone === 'hatch' || tone === 'scratch') {
        const h1 = ((x + y) & 3) === 0, h2 = ((x - y) & 3) === 0, j = tone === 'scratch' ? (((x * 7 + (y >> 2) * 13) % 11) > 2) : true;
        v = l < 40 ? 16 : l < 92 ? (h1 || (h2 && j) ? 24 : 210) : l < 165 ? (h1 && j ? 40 : 232) : 246;
      } else if (tone === 'lines' || tone === 'linesV') {
        const q = tone === 'lines' ? y % 3 : x % 3;
        v = l < 40 ? 16 : l < 92 ? (q === 0 ? 20 : q === 1 ? 90 : 200) : l < 165 ? (q === 0 ? 70 : 228) : 246;
      } else if (tone === 'grain') {
        const n = ((x * 374761393 + y * 668265263) >>> 0) % 1000 / 1000;
        v = l < 40 ? 22 : n < (1 - l / 210) * 0.85 ? 40 : 236;
      } else if (tone === 'dotsBig' || tone === 'dotsFine') {
        const cell = tone === 'dotsBig' ? 6 : 3, cx = x % cell - cell / 2 + 0.5, cy = y % cell - cell / 2 + 0.5, rr = (1 - l / 255) * cell * 0.75;
        v = l < 36 ? 16 : (cx * cx + cy * cy < rr * rr ? 28 : 244);
      } else v = l < 40 ? 16 : l < 92 ? (((x >> 1) + (y >> 1)) & 1 ? 34 : 120) : l < 165 ? ((x & 3) === 0 && (y & 3) === 0 ? 70 : 200) : 246;
    }
    if (neg) v = 255 - v;
    d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = 255;
  }
  o.putImageData(img, 0, 0);
  c.clearRect(0, 0, W, H);
  if (neg) { c.fillStyle = '#050506'; c.fillRect(0, 0, W, H); }
  if (lines) mangaLines2(c, W, H, lines, seed, st.acc);
  c.save(); c.translate(W / 2, H / 2); if (mirror) c.scale(-1, 1); c.rotate(roll || 0); c.drawImage(off, -W / 2, -H / 2); c.restore();
  if (poly) { c.save(); c.strokeStyle = '#0d0d0d'; c.lineWidth = Math.max(3, W / 90) * 2; c.lineJoin = 'miter'; c.beginPath(); poly.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke(); c.restore(); }
}
function mangaLive2(tok, cv, b, st, poly, seed, roll, ms) {
  return new Promise(res => {
    const t0 = performance.now(); let last = t0, fr = 0;
    const f = now => {
      if (!tok.alive || !$('cine').contains(cv)) return res();
      mangaPose(Math.min(0.05, (now - last) / 1000)); last = now;
      if (fr++ % (LOWPOWER ? 3 : 2) === 0) mangaInk(cv, b.shot, b.lines, seed, roll, st, b.mirror, poly);
      const el = now - t0; if (el >= (RM ? 0 : ms * SPEED) && (!SC.boss.act || el > ms * 1.6 || RM)) { mangaInk(cv, b.shot, b.lines, seed, roll, st, b.mirror, poly); return res(); }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}
const NAME_HTML = {
  slash: (id, ep) => `<div class="ep">「${ep}」</div><div class="nm h">${t('b_' + id)}</div>`,
  card: (id, ep) => `<div class="nm h"><i>♠</i>${t('b_' + id)}<i>♦</i></div><div class="ep">${ep}</div>`,
  tag: (id, ep) => `<div class="nm h">${t('b_' + id)}</div><div class="ep">Rx · ${ep}</div>`,
  readout: (id, ep) => `<div class="ep">[ ${ep} ]</div><div class="nm h">${t('b_' + id)}</div>`,
  stone: (id, ep) => `<div class="nm h">${t('b_' + id)}</div><div class="ep">— ${ep} —</div>`,
  placard: (id, ep) => `<div class="nm h">${t('b_' + id)}</div><div class="ep">${ep}</div>`,
  plaque: (id, ep) => `<div class="ep">${ep}</div><div class="nm h">${t('b_' + id)}</div>`,
  mirror: (id, ep) => `<div class="ep">「${ep}」</div><div class="nm h" data-t="${esc(t('b_' + id))}">${t('b_' + id)}</div>`,
  void: (id, ep) => `<div class="nm h" data-t="${esc(t('b_' + id))}">${t('b_' + id)}</div><div class="ep">${ep}</div>`
};
function mangaIntro2(done) {
  const id = S.boss.id, st = MG2[id], c = $('cine'), line = bossLine('intro'), land = innerWidth > innerHeight * 1.1;
  S.mangaSaid = !!line;
  const lay = MG_LAYOUT[st.layout][land ? 'la' : 'ph'], n = lay.length;
  const beats = st.beats.slice(0, n), slow = st.slow || 1;
  const lineAt = beats.findIndex(b => b.line);
  c.className = 'show manga mg2 mgs-' + id + (land ? ' land' : '');
  const panels = lay.map((L, i) => {
    let x, y, w, h, clip = '', poly = null;
    if (L.poly) { const xs = L.poly.map(p => p[0]), ys = L.poly.map(p => p[1]); x = Math.min(...xs); y = Math.min(...ys); w = Math.max(...xs) - x; h = Math.max(...ys) - y; poly = L.poly.map(([px, py]) => [(px - x) / w, (py - y) / h]); clip = `clip-path:polygon(${poly.map(([a, b]) => (a * 100).toFixed(2) + '% ' + (b * 100).toFixed(2) + '%').join(',')});`; }
    else [x, y, w, h] = L.rect;
    const cls = ['mp2', L.poly ? 'pl' : '', L.round ? 'rd' : '', L.fog ? 'fg' : '', L.frame ? 'fr' : '', L.bare ? 'br' : ''].join(' ');
    const b = beats[i] || {};
    return {poly, html: `<div class="${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;${L.rot ? `--rot:${L.rot}deg;` : ''}${clip}" data-i="${i}"><canvas></canvas>${b.sfx ? `<b class="sfx2 ${b.sfx[1]}" style="left:${b.sfx[2]}%;top:${b.sfx[3]}%;--fs:${b.sfx[4]}">${b.sfx[0]}</b>` : ''}${b.label !== undefined ? `<span class="lbl">${b.label}${i + 1} · ${esc(t('b_' + id))}</span>` : ''}</div>`, box: [x, y, w, h]};
  });
  const ep = esc(t('ep_' + id)), lb = lineAt >= 0 ? panels[lineAt].box : [0, 0, 100, 100], sb = panels[panels.length - 1].box;
  const bubHTML = line && st.bub !== 'none' && lineAt >= 0 ? `<div class="bub2 bb-${st.bub}" style="left:${(lb[0] + Math.min(4, lb[2] * 0.05)).toFixed(1)}%;top:${(lb[1] + (lineAt === panels.length - 1 ? lb[3] * 0.3 : Math.min(5, lb[3] * 0.08))).toFixed(1)}%"><span></span></div>` : '';
  c.innerHTML = `<div class="mgp2">${panels.map(p => p.html).join('')}${bubHTML}
    ${st.bub === 'none' && line ? `<div class="narr"><span></span></div>` : ''}
    <div class="cap2" style="top:calc(${sb[1]}% + 8px);right:calc(${(100 - sb[0] - sb[2]).toFixed(1)}% + 8px)"><div class="kick">${stageLabel()}${S.boss.elite ? ' · ' + t('elite_kick') : ''}</div><div class="pas">${esc(t('p_' + id))}</div></div>
    <div class="nmb2 nm-${st.name}">${NAME_HTML[st.name](id, ep)}<div class="pips ${S.maxHp[2] > 8 ? 'many' : ''}">${pipRow(S.maxHp[2])}</div></div>
    <div class="fx2"></div></div><div class="skip">${t('skip')}</div>`;
  const q = s => c.querySelector(s), dpr = Math.min(2, window.devicePixelRatio || 1) * 0.8;
  const els = [...c.querySelectorAll('.mp2')], cvs = els.map(e => e.querySelector('canvas'));
  const polys = cvs.map((cv, i) => { const r = cv.parentNode.getBoundingClientRect(), k = Math.min(dpr, Math.sqrt(330000 / Math.max(1, r.width * r.height))); cv.width = Math.max(60, Math.round(r.width * k)); cv.height = Math.max(60, Math.round(r.height * k)); return panels[i].poly ? panels[i].poly.map(([a, b]) => [a * cv.width, b * cv.height]) : null; });
  const enter = (el, i) => {
    const r = el.style.getPropertyValue('--rot') || '0deg';
    const K = {
      slash: [{opacity: 0, transform: `translateX(${i % 2 ? 40 : -40}%) skewX(-12deg)`}, {opacity: 1, transform: 'none', offset: 0.55}, {opacity: 1, transform: 'none'}],
      deal: [{opacity: 0, transform: `translate(60%,-80%) rotate(${i % 2 ? 40 : -35}deg) scale(.5)`}, {opacity: 1, transform: `rotate(${r})`}],
      fog: [{opacity: 0, filter: 'blur(14px)', transform: 'scale(1.04)'}, {opacity: 1, filter: 'blur(0)', transform: 'none'}],
      snap: [{opacity: 0, transform: 'scale(.94)'}, {opacity: 1, transform: 'none', offset: 0.3}, {opacity: 1, transform: 'none'}],
      dirt: [{opacity: 0, transform: 'translateY(-30%)'}, {opacity: 1, transform: 'translateY(2%)', offset: 0.7}, {opacity: 1, transform: 'none'}],
      curtain: [{opacity: 0, clipPath: 'inset(0 50% 0 50%)'}, {opacity: 1, clipPath: 'inset(0 0 0 0)'}],
      shatter: [{opacity: 0, transform: `scaleX(${i === 1 ? -0.2 : 0.2})`}, {opacity: 1, transform: 'none'}],
      void: [{opacity: 0, clipPath: 'inset(48% 0 48% 0)'}, {opacity: 1, clipPath: 'inset(0 0 0 0)'}]
    }[st.exit] || [{opacity: 0}, {opacity: 1}];
    const rot = r !== '0deg' && st.exit !== 'deal' ? K.map(k => Object.assign({}, k, {transform: (k.transform && k.transform !== 'none' ? k.transform + ' ' : '') + `rotate(${r})`})) : K;
    anim(el, rot, st.exit === 'fog' ? 620 : st.exit === 'void' ? 520 : 340, {easing: st.exit === 'snap' ? 'steps(3,end)' : 'cubic-bezier(.2,1.2,.4,1)', fill: 'forwards'});
  };
  const pop = el => { if (!el) return; anim(el, [{opacity: 0, transform: 'translate(-50%,-50%) scale(2.4) rotate(var(--sr,-10deg))'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(.94) rotate(var(--sr,-10deg))', offset: .7}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(var(--sr,-10deg))'}], 300, {fill: 'forwards'}); };
  const B = SC.boss; B.act = null; SC.rage = false;
  runCine(async tok => {
    sfx(id === 'pale' ? 'mg_void' : 'deal');
    let lives = [];
    for (let i = 0; i < n; i++) {
      const b = beats[i], el = els[i];
      bossAct(b.act || 'stare', true);
      const roll = (MANGA[id] && MANGA[id].roll || 0) * (i % 2 ? -1 : 1) * (b.sig ? 0.6 : 1);
      const ms = (b.sig ? Math.max(b.ms || 0, (ACT_DUR[b.act] || 1) * 1000 + 150) : b.ms) * slow;
      const live = mangaLive2(tok, cvs[i], b, st, polys[i], 11 + i * 13, roll, ms);
      enter(el, i);
      if (b.hidePrev && i) anim(els[i - 1], [{opacity: 1}, {opacity: 0}], 500, {fill: 'forwards'});
      if (!await step(tok, 160)) return;
      if (b.snd) sfx(b.snd);
      if (b.sfx) pop(el.querySelector('.sfx2'));
      if (b.fx) mgFx(q('.fx2'), b.fx, st);
      if (b.sig) { retrigger(c, 'shake1'); }
      if (b.line && line) {
        if (!await step(tok, 200)) return;
        const bub = q('.bub2') || q('.narr');
        if (bub) {
          anim(bub, [{opacity: 0, transform: 'scale(.5)'}, {opacity: 1, transform: 'scale(1.05)', offset: .7}, {opacity: 1, transform: 'none'}], 240, {fill: 'forwards'});
          const sp = bub.querySelector('span'), chars = [...line];
          if (voiceMode === 'tts') voiceSpeak(id, line);
          for (let k = 0; k < chars.length; k++) { sp.textContent += chars[k]; voiceBlip(id, chars[k], k); if (!await step(tok, 34 * slow)) return; }
        }
      }
      if (b.sig) {
        if (!await step(tok, 200)) return;
        anim(q('.nmb2'), [{opacity: 0, transform: 'translateY(20px)'}, {opacity: 1, transform: 'none'}], 360, {easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'forwards'});
        anim(q('.cap2'), [{opacity: 0, transform: 'translateY(-12px)'}, {opacity: 1, transform: 'none'}], 300, {fill: 'forwards'});
        if (!await step(tok, 240)) return;
        for (const p of c.querySelectorAll('.nmb2 .pip')) { p.classList.add('on', 'e'); anim(p, [{transform: 'scale(1.8)'}, {transform: 'none'}], 200); sfx('tick'); if (!await step(tok, 60)) return; }
      }
      lives.push(live);
      if (!b.sig) { await live; if (!await step(tok, 150 * slow)) return; }
    }
    await Promise.all(lives); if (!await step(tok, 1400 * slow)) return;
    mgExit(q('.mgp2'), st.exit); sfx(st.exit === 'shatter' ? 'mg_shatter' : st.exit === 'void' ? 'mg_void' : 'mg_swish');
    await step(tok, 460);
  }, () => { B.act = null; closeCine(); c.className = ''; setRage(!!(S && S.boss && S.boss.phase2)); done(); });
}
/* page-wide effects on the signature beat */
function mgFx(host, kind, st) {
  if (!host || !FXON()) return;
  const add1 = (cls, css) => { const e = document.createElement('i'); e.className = cls; e.style.cssText = css; host.appendChild(e); return e; };
  const R = Math.random, acc = `rgb(${st.acc})`;
  if (kind === 'splat') for (let i = 0; i < 7; i++) { const s = 6 + R() * 26; const e = add1('fxs', `left:${10 + R() * 80}%;top:${45 + R() * 50}%;width:${s}px;height:${s}px;background:${acc}`); anim(e, [{transform: 'scale(0)'}, {transform: 'scale(1.2)', offset: .5}, {transform: 'scale(1)'}], 260, {delay: i * 25, fill: 'both'}); }
  if (kind === 'chips' || kind === 'cards') for (let i = 0; i < 14; i++) { const e = add1(kind === 'chips' ? 'fxc' : 'fxk', `left:${R() * 100}%;top:-10%;--c:${['#c41d22', '#111', '#e9c46a', '#2e7d4f'][i % 4]}`); anim(e, [{transform: `translateY(0) rotate(0)`}, {transform: `translateY(${80 + R() * 40}vh) rotate(${(R() - 0.5) * 900}deg)`}], 900 + R() * 600, {delay: i * 40, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'both'}); }
  if (kind === 'fog') { const e = add1('fxf', ''); anim(e, [{opacity: 0, transform: 'translateX(-10%)'}, {opacity: 1, transform: 'translateX(5%)'}], 1600, {fill: 'both'}); }
  if (kind === 'scan') { const e = add1('fxl', `background:${acc}`); anim(e, [{top: '0%'}, {top: '100%'}], 700, {iterations: 2, fill: 'both'}); }
  if (kind === 'dirt') for (let i = 0; i < 30; i++) { const e = add1('fxd', `left:${R() * 100}%;top:-4%;width:${2 + R() * 5}px;height:${2 + R() * 5}px`); anim(e, [{transform: 'translateY(0)'}, {transform: `translateY(${90 + R() * 20}vh)`}], 700 + R() * 700, {delay: R() * 500, easing: 'ease-in', fill: 'both'}); }
  if (kind === 'sparkle') for (let i = 0; i < 12; i++) { const e = add1('fxp', `left:${R() * 100}%;top:${R() * 100}%;background:${acc}`); anim(e, [{transform: 'scale(0) rotate(0)', opacity: 1}, {transform: 'scale(1) rotate(90deg)', opacity: 1, offset: .5}, {transform: 'scale(0) rotate(180deg)', opacity: 0}], 900, {delay: i * 80, fill: 'both'}); }
  if (kind === 'shards') for (let i = 0; i < 16; i++) { const e = add1('fxg', `left:${40 + R() * 20}%;top:${50 + R() * 20}%`); anim(e, [{transform: 'translate(0,0) rotate(0)', opacity: 1}, {transform: `translate(${(R() - 0.5) * 120}vw,${(R() - 0.5) * 120}vh) rotate(${R() * 720}deg)`, opacity: 0}], 1100, {delay: R() * 120, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both'}); }
  if (kind === 'glitch') { const e = add1('fxv', ''); anim(e, [{opacity: 0}, {opacity: .9, offset: .1}, {opacity: 0, offset: .2}, {opacity: .7, offset: .5}, {opacity: 0}], 900, {fill: 'both'}); }
}
function mgExit(el, kind) {
  if (!el) return;
  const K = {
    slash: [{clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', opacity: 1}, {clipPath: 'polygon(0 0,100% 0,100% 0,0 0)', opacity: 1}],
    deal: [{transform: 'none', opacity: 1}, {transform: 'translate(-30%,40%) rotate(-12deg) scale(.8)', opacity: 0}],
    fog: [{filter: 'blur(0)', opacity: 1}, {filter: 'blur(16px)', opacity: 0}],
    snap: [{opacity: 1}, {opacity: 0}],
    dirt: [{transform: 'none', opacity: 1}, {transform: 'translateY(40%)', opacity: 0}],
    curtain: [{clipPath: 'inset(0 0 0 0)'}, {clipPath: 'inset(0 50% 0 50%)'}],
    shatter: [{opacity: 1, filter: 'none'}, {opacity: 0, filter: 'brightness(3)'}],
    void: [{clipPath: 'inset(0 0 0 0)', opacity: 1}, {clipPath: 'inset(50% 0 50% 0)', opacity: 1}]
  }[kind] || [{opacity: 1}, {opacity: 0}];
  anim(el, K, 440, {easing: kind === 'snap' ? 'steps(2,end)' : 'cubic-bezier(.6,0,.4,1)', fill: 'forwards'});
}
const _mangaIntro45 = mangaIntro;
mangaIntro = function (done) { if (S && S.boss && MG2[S.boss.id]) return mangaIntro2(done); return _mangaIntro45(done); };
Object.assign(SFX2, {
  mg_thud: t => { sO(t, 'sine', 110, 40, 0.3, 0.9); sN(t, 0.08, 'lowpass', 900, 200, 0.6); },
  mg_slam: t => { sO(t, 'sine', 90, 30, 0.5, 1); sN(t, 0.2, 'lowpass', 2000, 300, 0.8); sN(t + 0.02, 0.12, 'bandpass', 3000, 1500, 0.4, {q: 2}); },
  mg_coin: t => { for (let i = 0; i < 3; i++) sO(t + i * 0.06, 'triangle', 2400 + i * 300, 2400 + i * 300, 0.12, 0.12, {rev: 0.4}); },
  mg_chips: t => { for (let i = 0; i < 8; i++) sN(t + i * 0.035 + Math.random() * 0.02, 0.025, 'bandpass', 3500, 3000, 0.35, {q: 6}); },
  mg_hiss: t => { sN(t, 0.9, 'highpass', 3000, 5000, 0.25, {rev: 0.5}); },
  mg_click: t => { sN(t, 0.015, 'bandpass', 4000, 4000, 0.6, {q: 8}); sO(t, 'square', 1800, 1800, 0.02, 0.08); },
  mg_check: t => { sO(t, 'square', 880, 880, 0.08, 0.12); sO(t + 0.1, 'square', 1320, 1320, 0.14, 0.12); },
  mg_dig: t => { sN(t, 0.14, 'bandpass', 700, 300, 0.6, {q: 1.2}); sN(t + 0.1, 0.1, 'lowpass', 600, 200, 0.4); },
  mg_bell: t => { for (const [f, v] of [[220, 0.5], [528, 0.25], [880, 0.12], [1234, 0.07]]) sO(t, 'sine', f, f * 0.995, 2.2, v, {rev: 0.7}); },
  mg_chime: t => { for (let i = 0; i < 4; i++) sO(t + i * 0.09, 'sine', [1318, 1568, 1976, 2637][i], [1318, 1568, 1976, 2637][i], 0.7, 0.1, {rev: 0.7}); },
  mg_cards: t => { for (let i = 0; i < 6; i++) sN(t + i * 0.03, 0.03, 'highpass', 2500, 4000, 0.35); },
  mg_glass: t => { sO(t, 'sine', 2600, 2580, 0.9, 0.18, {rev: 0.6}); sO(t, 'sine', 3900, 3880, 0.6, 0.1, {rev: 0.6}); },
  mg_shatter: t => { sN(t, 0.4, 'highpass', 2500, 7000, 0.7, {rev: 0.4}); for (let i = 0; i < 6; i++) sO(t + Math.random() * 0.25, 'sine', 3000 + Math.random() * 3000, 2500, 0.15, 0.08); },
  mg_void: t => { sO(t, 'sine', 55, 50, 1.6, 0.5, {rev: 0.8}); sO(t, 'sine', 3520, 3500, 1.2, 0.03, {rev: 0.9}); },
  mg_swish: t => { sN(t, 0.25, 'bandpass', 600, 2400, 0.35, {q: 1.5}); }
});
for (const k of ['mg_thud', 'mg_slam', 'mg_coin', 'mg_chips', 'mg_hiss', 'mg_click', 'mg_check', 'mg_dig', 'mg_bell', 'mg_chime', 'mg_cards', 'mg_glass', 'mg_shatter', 'mg_void', 'mg_swish']) SFX_TRIM[k] = SFX_TRIM[k] || 1;
