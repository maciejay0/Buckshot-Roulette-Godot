/* ---------- v39: the Mirror — the other stage-5 demon (50/50 with the Dealer) ---------- */
/* it copies your relics (from the list the Dealer can also copy) and gets the same items you get every load */
function mimicCopy() {
  const n = S.diff === 'hard' || S.twisted ? 3 : S.diff === 'easy' ? 1 : 2;
  let pool = shuffle(DEALER_COPY.filter(id => S.rel[id]));
  if (!pool.length) pool = [pick(DEALER_COPY)];
  return pool.slice(0, n);
}
function mimicDeal() {
  const n1 = dealCount(1), n2 = dealCount(2), got = [];
  for (let i = 0; i < n1; i++) { const k = rollItem(1); give(1, k); got.push(k); }
  const m = Math.min(n2, got.length);
  for (let i = 0; i < m; i++) give(2, got[i]);
  if (n2 > m) deal(2, n2 - m);
  if (S.loadNo === 1 && S.mcopy && S.mcopy.length) addLog('log_mcopy', {r: S.mcopy.map(r => t('rl_' + r)).join('、')});
  if (m) addLog('log_mdeal');
}
function mimicRage() {
  heal(2, 1);
  S.mcopy = S.mcopy || [];
  const mine = DEALER_COPY.filter(id => S.rel[id] && !S.mcopy.includes(id)), rest = DEALER_COPY.filter(id => !S.mcopy.includes(id));
  const add = mine.length ? pick(mine) : rest.length ? pick(rest) : null;
  if (add) S.mcopy.push(add);
  addLog('log_mimic_rage', {r: add ? t('rl_' + add) : '—'});
}

/* ---- model: a tall figure whose head is an oval mirror ---- */
function bMimic() {
  const c = {w: 0.96, coat: [34, 34, 44], sleeve: [52, 52, 66], skin: [206, 210, 222], hand: [206, 210, 222], eye: [200, 150, 255]}, B = bossShell(c), hm = B.head.mesh, bm = B.body.mesh;
  B.handCol = c.hand;
  add(bm, gLathe([[0.38, 0.75], [0.35, 1.0], [0.3, 1.24], [0.2, 1.36], [0, 1.4]], 12), mS(1.08, 1, 0.74), [40, 40, 52]);
  /* shards set into the coat */
  for (const [x, y, r] of [[-0.16, 1.12, 0.3], [0.12, 1.0, -0.4], [0.02, 1.22, 0.9], [-0.06, 0.9, -0.2], [0.18, 1.18, 0.6]]) add(bm, gQuad(0.05, 0.09), X(mT(x, y, 0.27), mRZ(r)), [210, 220, 236], 0.45, 0.01);
  add(bm, gBox(0.36, 0.03, 0.02), mT(0, 1.3, 0.22), [176, 150, 80]);
  add(hm, gCyl(0.05, 0.06, 0.12, 8), mT(0, 0.0, 0), [40, 40, 52]);
  /* the mirror: gilded oval frame, silvered glass, a crack, two eyes inside the reflection */
  add(hm, gTorus(0.17, 0.022, 22, 5), X(mT(0, 0.24, 0.02), mRX(Math.PI / 2), mS(1, 1, 1.3)), [186, 152, 70], 0.25);
  add(hm, gDisc(0.158, 0.205, 20, 3), mT(0, 0.24, 0.025), [176, 190, 214], 0.55, 0.01);
  add(hm, gDisc(0.17, 0.22, 16, 1), mT(0, 0.24, 0.0), [30, 26, 34], 0, -0.01);
  for (const [x, y, l, r] of [[0.04, 0.3, 0.13, 0.7], [0.08, 0.22, 0.07, -0.5], [-0.02, 0.36, 0.06, 1.3]]) add(hm, gBox(0.006, l, 0.003), X(mT(x, y, 0.028), mRZ(r)), [60, 60, 76], 0, 0.02);
  add(hm, gSphere(0.03, 8, 6), mT(0, 0.48, 0.02), [196, 160, 74], 0.3);
  for (const s of [-1, 1]) add(hm, gSphere(0.022, 8, 6), X(mT(s * 0.15, 0.4, 0.02)), [196, 160, 74], 0.3);
  eyes(hm, B.eye, 0.055, 0.25, 0.03, 0.02);
  return B;
}
BOSS_BUILD.mimic = bMimic;

/* ---- how it moves ---- */
Object.assign(ACTS, {
  m_ripple: [1.6, (B, k, s, o) => { const w = Math.sin(k * Math.PI * 6) * s; B.head.scl = [1 + 0.05 * w, 1 - 0.04 * w, 1]; if (Math.floor(k * 12) % 3 === 1) o.tint = [220, 230, 255, 0.35 * s]; o.eyeK = 0.5 * s; }],
  m_turn: [2.2, (B, k, s, o) => { o.hy = Math.PI * bump(k, 0.08, 0.92); o.eyeK = -0.6 * bump(k, 0.2, 0.8); }],
  m_copy: [1.9, (B, k, s, o) => { o.L = 0.09 * sm(s * 2); o.hz = 0.3 * Math.sin(k * Math.PI * 2) * sm(s * 2); o.hy = -0.2 * Math.sin(k * Math.PI * 2) * s; o.eyeK = 0.4 * s; }],
  m_flash: [1.2, (B, k, s, o, a) => { const f = bump(k, 0.2, 0.5); o.tint = [255, 255, 255, 0.55 * f]; o.eyeK = 1.2 * f; o.hx = -0.1 * f; if (k > 0.2 && !a.fired) { a.fired = true; mgTone(1800, 0.12, 'sine', 0.12); } }],
  m_raise: [1.35, (B, k, s, o, a) => { const r = seg(k, 0, 0.65), l = bump(k, 0.65, 1); o.L = -0.08 * r + 0.22 * l; o.hx = -0.15 * r; const sc = 1 + 0.15 * r; B.head.scl = [sc, sc, sc]; o.eyeK = r * 1.2; if (k > 0.66 && !a.fired) { a.fired = true; mgTone(1400, 0.2, 'triangle', 0.15); } if (Math.floor(k * 18) % 4 === 1) o.tint = [230, 235, 255, 0.45]; }],
  m_grin: [1.9, (B, k, s, o, a) => { ACTS.laugh[1](B, k, s, o); ACTS.m_ripple[1](B, k, s, {}, a); o.eyeK = 1.1; o.L += 0.08 * s; }]
});
for (const k of ['m_ripple', 'm_turn', 'm_copy', 'm_flash', 'm_raise', 'm_grin']) ACT_DUR[k] = ACTS[k][0];
PERSONA.mimic = {idle: [['m_copy', 3], ['m_ripple', 2], ['m_turn', 2], ['m_flash', 1], ['tilt', 1]], gloat: 'm_grin', pre: 'm_raise', fail: 'm_grin', good: 'stagger', perfect: 'p_shatter', ms: 'm_copy'};
ACT_SIG.mimic = 'm_copy';
FOCUS.mimic = (B, o, t) => { o.L += 0.1; o.hz += 0.18 * Math.sin(t * 1.7); o.eyeK = 0.7 + 0.4 * Math.sin(t * 4); const s = 1.06 + 0.02 * Math.sin(t * 5); B.head.scl = [s, s, s]; };
MANGA.mimic = {sfx: ['キィン', 'パリン…'], p2: 'tilt', roll: -0.09};

/* ---- room: a hall of mirrors ---- */
BG.mimic = (w, m, anim) => {
  bgWall(w, [26, 24, 34], [150, 124, 60]);
  for (const [x, y, sx, sy] of [[-2.2, 1.85, 0.5, 0.8], [-1.05, 1.95, 0.42, 0.68], [1.05, 1.95, 0.42, 0.68], [2.2, 1.85, 0.5, 0.8], [0, 2.45, 0.32, 0.36]]) {
    add(m, gTorus(sx, 0.035, 26, 4), X(mT(x, y, WALL_Z + 0.08), mRX(Math.PI / 2), mS(1, 1, sy / sx)), [170, 138, 62], 0.2);
    add(m, gDisc(sx - 0.03, sy - 0.03, 22, 2), mT(x, y, WALL_Z + 0.07), [120, 132, 156], 0.35);
    add(m, gBox(0.006, sy * 0.9, 0.004), X(mT(x + sx * 0.25, y, WALL_Z + 0.075), mRZ(0.35)), [60, 62, 78]);
  }
  for (const x of [-1.62, 1.62]) { bgC(m, x, 0.95, -2.75, 0.05, 0.06, 0.4, [200, 196, 180], 0, 8); bgS(m, x, 1.2, -2.75, 0.03, [255, 200, 120], 1.8, 1, 1.6, 1); }
  const shards = O(mesh(), null); shards.float = true;
  for (let i = 0; i < 14; i++) { const a = i * 2.1, r = 1.0 + (i % 4) * 0.4; add(shards.mesh, gQuad(0.06 + (i % 3) * 0.03, 0.12 + (i % 4) * 0.05), X(mT(Math.cos(a) * r * 1.4, 1.75 + Math.sin(a) * r * 0.55, -2.6 - (i % 3) * 0.12), mRZ(a), mRY(a * 0.6)), [214, 224, 240], 0.5); }
  anim.push(shards);
};

/* ---- its attack: follow your reflection ---- */
BOSS_QTE.mimic = {id: 'reflect', icon: '🪞', kind: 'mirror'};
MG_IDS.push('mirror');
MG.mirror = {
  init(g) {
    const sk = Math.sqrt(g.k);
    g.tx = 75; g.ty = 100; g.wx = 75; g.wy = 100; g.nt = -1; g.leg = 1100 * sk;
    g.px = 225; g.py = 100; g.r = clampN(19 * g.k, 14, 32); g.p = 0.3; g.out = 0; g.in = false; g.T = 8000 * sk;
  },
  step(g, dt) {
    if (g.e > g.nt) { g.sx = g.tx; g.sy = g.ty; g.wx = 30 + R01() * 95; g.wy = 35 + R01() * 130; g.t0 = g.e; g.nt = g.e + g.leg * (0.7 + R01() * 0.6); }
    const f = sm((g.e - g.t0) / (g.nt - g.t0));
    g.tx = lerpN(g.sx, g.wx, f); g.ty = lerpN(g.sy, g.wy, f);
    const sp = 0.17 * dt;
    if (g.hL()) g.px -= sp; if (g.hR()) g.px += sp;
    if (g.held.has('ArrowUp') || g.held.has('KeyW')) g.py -= sp; if (g.held.has('ArrowDown') || g.held.has('KeyS')) g.py += sp;
    g.px = clampN(g.px, 152, 296); g.py = clampN(g.py, 4, 196);
    const mx = 300 - g.tx, inside = Math.hypot(g.px - mx, g.py - g.ty) <= g.r; g.in = inside;
    if (inside) g.p += dt / 3000; else if (g.e > 800) { g.p -= dt / 4600; g.out += dt; }
    if (g.p >= 1) { mgTone(1500, 0.15); g.end(g.out < 700 ? 'perfect' : 'good'); } else if (g.p <= 0) { mgBad(); g.end('fail'); }
  },
  move(g, x, y) { g.px = clampN(x, 152, 296); g.py = clampN(y, 4, 196); },
  down(g, x, y) { g.px = clampN(x, 152, 296); g.py = clampN(y, 4, 196); },
  timeout: g => g.p >= 0.55 ? 'good' : 'fail',
  draw(g, c) {
    mgBg(c, '#17141f', '#08070c');
    const gl = c.createLinearGradient(150, 0, 300, 0); gl.addColorStop(0, 'rgba(170,185,220,.16)'); gl.addColorStop(1, 'rgba(120,135,170,.06)');
    c.fillStyle = gl; c.fillRect(150, 0, 150, MGH);
    c.fillStyle = '#c9a24a'; c.fillRect(148, 0, 4, MGH);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(190, 0); c.lineTo(230, 200); c.moveTo(250, 0); c.lineTo(275, 120); c.stroke();
    const glow = c.createRadialGradient(g.tx, g.ty, 2, g.tx, g.ty, 18); glow.addColorStop(0, '#f0dcff'); glow.addColorStop(1, 'rgba(160,90,255,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(g.tx, g.ty, 18, 0, 7); c.fill();
    c.fillStyle = '#c690ff'; c.beginPath(); c.arc(g.tx, g.ty, 6, 0, 7); c.fill();
    const ga = g.easy ? 0.55 : 0.4 * clampN(1 - (g.e - 1500) / 800, 0, 1); /* hint ring only at the start (always on the easy QTE setting) */
    if (ga > 0) { c.strokeStyle = `rgba(200,160,255,${ga})`; c.setLineDash([3, 3]); c.beginPath(); c.arc(300 - g.tx, g.ty, g.r, 0, 7); c.stroke(); c.setLineDash([]); }
    c.strokeStyle = g.in ? '#5ad17a' : '#ff6b6b'; c.lineWidth = 2.5; c.beginPath(); c.arc(g.px, g.py, g.r, 0, 7); c.stroke();
    c.fillStyle = g.in ? '#5ad17a' : '#ff6b6b'; c.beginPath(); c.arc(g.px, g.py, 4, 0, 7); c.fill();
    c.fillStyle = '#26262c'; c.fillRect(4, 10, 8, 180); c.fillStyle = '#5ad17a'; c.fillRect(4, 190 - 180 * g.p, 8, 180 * g.p);
    mgTx(c, t('mg_follow'), 225, 190, 11, 'rgba(255,255,255,.45)');
  }
};

/* ---------- v39: soul upgrades — three one-time buys on the reward screen, paid with soul chips ---------- */
const SOUL_UP = [['tough', '🫀', 4], ['insight', '👁', 5], ['greed', '💠', 3]];
function soulRow(i) {
  const own = S.soul || {};
  return `<div class="soulup" style="--i:${i}"><div class="msec">${t('soul_t')}</div><div class="row">${SOUL_UP.map(([id, ic, c]) =>
    `<button class="chip ${own[id] ? 'on' : ''}" data-soul="${id}" ${own[id] || S.chips < c ? 'disabled' : ''}>${ic} ${t('su_' + id)} ${own[id] ? '✓' : c + '💠'}</button>`).join('')}</div>
    <small>${SOUL_UP.map(([id]) => t('su_' + id) + '：' + t('sud_' + id)).join('　')}</small></div>`;
}
function soulBind() {
  const ov = $('ov-reward'); if (!ov) return;
  ov.querySelectorAll('[data-soul]').forEach(b => b.onclick = () => {
    const id = b.dataset.soul, c = (SOUL_UP.find(x => x[0] === id) || [])[2];
    if (!S || !c || S.chips < c || (S.soul && S.soul[id])) return;
    S.chips -= c; S.soul = Object.assign({}, S.soul, {[id]: true}); sfx('relic');
    if (id === 'tough') { S.maxHp[1]++; heal(1, 1); }
    toast(t('su_' + id) + ' ✓'); store.set(SAVE_KEY, S); showReward();
  });
}

/* ---------- v39: pick which systems a campaign uses (setup screen), each with a short explanation ---------- */
const SYS = [['fate', '🔮'], ['gun', '🔧'], ['curse', '☠️'], ['qte', '🎮'], ['soul', '💠']]; /* devil's deals are always on (v40) */
const SYS_NEW = {fate: false, gun: false, curse: false, qte: true, soul: true};
const SYS_ALL = {fate: true, gun: true, curse: true, qte: true, soul: true};
/* saved choice; a player who has never finished a duel starts from the beginner set */
function sysCfg() { const v = store.get('br_sys', null); return Object.assign({}, stats.duels > 0 ? SYS_ALL : SYS_NEW, v || {}); }
/* in a run: S.sys is null for daily / challenge / old saves = everything on */
const sysOn = k => !S || !S.sys || S.sys[k] !== false;
function sysBlock() {
  const c = sysCfg(), all = SYS.every(([k]) => c[k]), nw = SYS.every(([k]) => c[k] === SYS_NEW[k]);
  return `<div class="msec">${t('sys_t')}</div><p class="hint">${t('sys_sub')}</p>
    <div class="row sysp"><button class="chip ${nw ? 'on' : ''}" data-sysp="new">🌱 ${t('sys_new')}</button><button class="chip ${all ? 'on' : ''}" data-sysp="all">🧩 ${t('sys_all')}</button></div>
    ${SYS.map(([k, ic]) => `<button class="tog sys ${c[k] ? 'on' : ''}" data-sys="${k}"><span class="bx">${c[k] ? '✔' : ''}</span><span><b>${ic} ${t('sy_' + k)}</b><small>${t('syd_' + k)}</small></span></button>`).join('')}
    ${c.curse ? '' : `<p class="hint">${t('sys_nopale')}</p>`}`;
}
function sysBind(re) {
  const ov = $('ov-mode'); if (!ov) return;
  ov.querySelectorAll('[data-sys]').forEach(b => b.onclick = () => { const c = sysCfg(); c[b.dataset.sys] = !c[b.dataset.sys]; store.set('br_sys', c); re(); });
  ov.querySelectorAll('[data-sysp]').forEach(b => b.onclick = () => { store.set('br_sys', Object.assign({}, b.dataset.sysp === 'new' ? SYS_NEW : SYS_ALL)); re(); });
}
