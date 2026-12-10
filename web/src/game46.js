/* ---------- v46: demons move their arms ----------
   every demon has a two-bone arm rig (engine armSetup / armBuild); here each frame picks a target for each hand —
   resting on the table with small idle habits, following a prop it holds, or a gesture that belongs to the current act —
   and eases the hand there */
const HP_ = {chin: [0, 1.45, 0.2], mouth: [0, 1.5, 0.22], brow: [0.06, 1.64, 0.2], hat: [0.08, 1.86, 0.06], chest: [0, 1.15, 0.33]};
const gbump = (k, a, b) => bump(k, a, b), gseg = (k, a, b) => seg(k, a, b);
/* gestures: (k, s, side, B) → {t: target, w: weight, g: grip, table: true if the target sits on the table} or null */
const both = f => (k, s, sd, B) => f(k, s, sd, B);
const one = (want, f) => (k, s, sd, B) => sd === want ? f(k, s, sd, B) : null;
const GEST = {
  laugh: both((k, s, sd) => ({t: [sd * 0.24, 0.95 + 0.04 * Math.abs(Math.sin(k * 28)), 0.5], w: sm(s * 1.6), g: 0.3})),
  snicker: both((k, s, sd) => ({t: [sd * 0.24, 0.9 + 0.03 * Math.abs(Math.sin(k * 30)), 0.52], w: sm(s * 1.4)})),
  hurt: both((k, s, sd) => ({t: [sd * 0.38, 1.12, 0.3], w: gbump(k, 0, 0.7), g: 0.1})),
  flinch: both((k, s, sd) => ({t: [sd * 0.3, 1.0, 0.38], w: gbump(k, 0, 0.8)})),
  stagger: both((k, s, sd) => ({t: [sd * 0.36, 0.95 + 0.06 * Math.sin(k * 14 + sd), 0.36], w: sm(s * 1.4), g: 0.2})),
  crumple: both((k, s, sd) => ({t: [sd * 0.42, 0.62, 0.32], w: gseg(k, 0.15, 0.55), g: 0})),
  lean: both((k, s, sd) => ({t: [sd * 0.22, 0.8, 0.66], w: sm(s * 1.5), table: true})),
  slam: both((k, s, sd) => k < 0.5 ? {t: [sd * 0.24, 1.22, 0.46], w: gseg(k, 0, 0.35), g: 1} : {t: [sd * 0.24, 0.8, 0.6], w: 1 - gseg(k, 0.85, 1), g: 1, table: true}),
  /* butcher */
  sniff: one(-1, (k, s) => ({t: V3.add(HP_.mouth, [-0.07, 0.04, 0.03]), w: gbump(k, 0.05, 0.95), g: 0.4})),
  hungry: both((k, s, sd) => ({t: [sd * (0.055 + 0.02 * Math.sin(k * 36)), 0.9, 0.52], w: sm(s * 1.6), g: 0.4})),
  sharpen: one(-1, (k, s) => ({t: [-0.02 + 0.09 * Math.sin(k * 24), 0.97, 0.52], w: sm(s * 1.8), g: 0.8})),
  b_throw: one(1, (k, s) => k < 0.6 ? {t: [0.38, 1.3, 0.1], w: gseg(k, 0, 0.5), g: 1} : {t: [0.2, 1.0, 0.85], w: 1 - gseg(k, 0.8, 1), g: 0.2}),
  b_feast: both((k, s, sd) => ({t: [sd * 0.1, 1.02 + 0.03 * Math.sin(k * 30), 0.5], w: sm(s * 1.4), g: 0.6})),
  b_growl: both((k, s, sd) => ({t: [sd * 0.3, 0.84, 0.6], w: sm(s * 1.4), g: 1, table: true})),
  /* gambler */
  juggle: both((k, s, sd) => ({t: [sd * 0.26, 1.02 + 0.14 * Math.max(0, Math.sin(k * 18 + (sd > 0 ? 0 : Math.PI))), 0.46], w: sm(s * 1.6), g: 0.3})),
  chuckle: one(1, (k, s) => ({t: V3.add(HP_.mouth, [0.08, -0.02, 0.04]), w: gbump(k, 0.1, 0.9), g: 0.5})),
  tiphat: one(1, (k, s) => ({t: HP_.hat, w: gbump(k, 0.05, 0.85), g: 0.7})),
  roll: both((k, s, sd) => ({t: [sd * 0.14, 0.86, 0.72], w: gbump(k, 0.2, 0.9), g: 0.2})),
  g_shake: both((k, s, sd) => ({t: [sd * 0.05, 1.0 + 0.04 * Math.sin(k * 40), 0.52], w: sm(s * 1.4), g: 1})),
  g_win: both((k, s, sd) => ({t: [sd * 0.32, 1.12, 0.42], w: sm(s * 1.4), g: 0.2})),
  /* doctor */
  inhale: both((k, s, sd) => ({t: [sd * 0.13, 1.1, 0.33], w: sm(s * 1.4), g: 0.3})),
  examine: one(1, (k, s) => ({t: [0.14, 1.06, 0.62], w: sm(s * 1.4), g: 0.5})),
  scribble: one(-1, (k, s) => ({t: [-0.16 + 0.03 * Math.sin(k * 40), 0.8, 0.64 + 0.02 * Math.cos(k * 40)], w: sm(s * 1.6), g: 0.7, table: true})),
  cough: one(-1, (k, s) => ({t: V3.add(HP_.mouth, [-0.02, -0.05, 0.12]), w: gbump(k, 0.05, 0.9), g: 0.8})),
  /* tactician */
  ponder: one(1, (k, s) => ({t: V3.add(HP_.chin, [0.03, -0.03, 0.04]), w: gbump(k, 0.05, 0.95), g: 0.8})),
  attention: both((k, s, sd) => ({t: [sd * 0.4, 0.95, 0.12], w: sm(s * 1.6), g: 1})),
  calc: one(1, (k, s) => ({t: [0.22, 0.8 + 0.025 * Math.max(0, Math.sin(k * 26)), 0.6], w: sm(s * 1.5), g: 0.1, table: true})),
  owl: null,
  /* digger */
  heave: both((k, s, sd) => ({t: [sd * 0.1, 0.98 + 0.08 * Math.sin(k * 8), 0.55], w: sm(s * 1.5), g: 1})),
  dig: both((k, s, sd) => ({t: [sd * 0.07, 0.96 + 0.1 * Math.sin(k * 12), 0.5], w: sm(s * 1.5), g: 1})),
  measure: both((k, s, sd) => ({t: [sd * (0.12 + 0.24 * sm(s * 1.5)), 0.95, 0.55], w: sm(s * 1.5), g: 0.1})),
  dg_raise: both((k, s, sd) => ({t: [sd * 0.12, 1.4, 0.3], w: gseg(k, 0, 0.6), g: 1})),
  dg_bury: both((k, s, sd) => ({t: [sd * 0.08, 0.95 + 0.12 * Math.sin(k * 14), 0.62], w: sm(s * 1.4), g: 1})),
  /* collector */
  admire: one(1, (k, s) => ({t: V3.add(HP_.brow, [0.05, -0.05, 0.02]), w: gbump(k, 0.05, 0.9), g: 0.6})),
  peer: one(1, (k, s) => ({t: V3.add(HP_.brow, [0.05, -0.05, 0.02]), w: gbump(k, 0.05, 0.9), g: 0.6})),
  count: both((k, s, sd) => ({t: [sd * 0.24, 0.8 + 0.03 * Math.max(0, Math.sin(k * 25 + sd)), 0.6], w: sm(s * 1.5), g: 0.1, table: true})),
  covet: both((k, s, sd) => ({t: [sd * 0.2, 0.9, 0.8], w: sm(s * 1.5), g: 0.3})),
  appraise: one(-1, (k, s) => ({t: [-0.32, 0.98, 0.58], w: sm(s * 1.5), g: 0.6})),
  c_reach: both((k, s, sd) => ({t: [sd * 0.16, 0.95, 0.95], w: gseg(k, 0, 0.7) * (1 - gseg(k, 0.85, 1)), g: 0.2})),
  c_acquire: both((k, s, sd) => ({t: [sd * 0.08, 1.05, 0.45], w: sm(s * 1.4), g: 0.8})),
  /* dealer */
  smug: both((k, s, sd) => ({t: [sd * 0.04, 1.0, 0.48], w: sm(s * 1.6), g: 0.2})),
  shuffle: both((k, s, sd) => ({t: [sd * (0.07 + 0.1 * gbump(k, 0.1, 0.6)), 0.86 + 0.03 * Math.sin(k * 30 + sd), 0.62], w: sm(s * 1.4), g: 0.6})),
  tap: one(1, (k, s) => ({t: [0.2, 0.8 + 0.03 * Math.max(0, Math.sin(k * 25)), 0.62], w: sm(s * 1.5), g: 0.2, table: true})),
  cap: one(1, (k, s) => ({t: V3.add(HP_.brow, [0.0, 0.06, 0.02]), w: gbump(k, 0.05, 0.75), g: 0.6})),
  dl_collect: both((k, s, sd) => ({t: [sd * 0.2, 0.8, 0.9 - 0.35 * gseg(k, 0.2, 0.9)], w: sm(s * 1.4), g: 0.3, table: true})),
  /* the pale one and the mimic */
  float: both((k, s, sd) => ({t: [sd * 0.34, 1.12 + 0.05 * Math.sin(k * 9 + sd), 0.42], w: sm(s * 1.4), g: 0})),
  drift: both((k, s, sd) => ({t: [sd * 0.3, 1.0, 0.55], w: sm(s * 1.4), g: 0})),
  p_loom: both((k, s, sd) => ({t: [sd * 0.42, 1.38, 0.4], w: gseg(k, 0, 0.7), g: 0})),
  p_consume: both((k, s, sd) => ({t: [sd * 0.18, 1.1, 0.75], w: sm(s * 1.4), g: 0.6})),
  m_copy: both((k, s, sd) => ({t: [sd * 0.14, 1.52, 0.28], w: gbump(k, 0.05, 0.9), g: 0.1})),
  m_raise: both((k, s, sd) => ({t: [sd * 0.36, 1.35, 0.38], w: gseg(k, 0, 0.6), g: 0})),
  m_grin: both((k, s, sd) => ({t: [sd * 0.22, 0.98 + 0.04 * Math.abs(Math.sin(k * 26)), 0.5], w: sm(s * 1.5), g: 0.3}))
};
GEST.g_tch = GEST.stagger; GEST.d_cough = GEST.cough; GEST.t_reassess = GEST.stagger; GEST.dg_stumble = GEST.stagger; GEST.c_recoil = GEST.stagger; GEST.dl_cap = GEST.cap; GEST.p_fade = GEST.drift;
GEST.g_bust = GEST.d_drop = GEST.t_error = GEST.dg_drop = GEST.c_rattle = GEST.dl_scatter = GEST.crumple; GEST.d_dose = GEST.scribble; GEST.t_mate = GEST.attention;
/* hands that hold a prop follow it (props live in the body's space, like the arms) */
function propTarget(B, sd, id) {
  const P = B.props || {};
  if (id === 'butcher' && sd > 0 && P.cleaver && P.cleaver.vis) return {t: V3.add(P.cleaver.pos, [-0.015, -0.02, -0.075]), g: 0.75};
  if (id === 'gambler' && sd < 0 && P.coin && P.coin.vis) return {t: V3.add(P.coin.pos, [0.02, -0.03, -0.07]), g: 0.5};
  if (id === 'doctor' && sd > 0 && P.syr) return {t: V3.add(P.syr.pos, [-0.03, -0.02, -0.08]), g: 0.7};
  if (id === 'doctor' && sd < 0 && P.vial) return {t: V3.add(P.vial.pos, [0.02, -0.03, -0.07]), g: 0.7};
  if (id === 'dealer' && sd > 0 && P.cards && P.cards[0]) { const c = P.cards[2] || P.cards[0]; return {t: V3.add(c.pos, [-0.03, 0.0, -0.08]), g: 0.5}; }
  if (id === 'tactician' && sd < 0 && P.piece) { const home = PIECE_SQ[B.flags.sq], d = V3.len(V3.sub(P.piece.pos, home)); if (d > 0.004 || (B.act && /move/.test(B.act.id))) return {t: V3.add(P.piece.pos, [0.02, 0.05, -0.06]), g: 0.8, w: Math.min(1, d / 0.01 + 0.4)}; }
  if (id === 'digger' && sd > 0 && B.parts.lantern) { const p = B.parts.lantern.pos; if (Math.abs(p[1]) > 0.01) return {t: [0.42 + p[0], 0.97 + p[1], 0.46 + p[2]], g: 0.9}; }
  return null;
}
/* resting spots: the tactician keeps its left hand off the chessboard */
const REST_FIX = {tactician: [[-0.12, 0.8, 0.6], null], collector: [null, null]};
/* table targets stay put while the body leans: undo the body's lean on them */
function unlean(B, p) {
  const L = B.body.rot[0], Sw = B.body.rot[2], q = V3.sub(p, B.body.pos);
  return mApply(X(mRZ(-Sw), mRX(-L)), q);
}
function armTick(B, dt, bid) {
  if (!B || !B.arm) return;
  const A = B.arm, id = bid || SC.bossId, t = SC.t || 0, a = B.act;
  const k = a ? Math.max(0, Math.min(1, (t - a.t0) / a.d)) : 0, s = Math.sin(Math.PI * k), G = a && GEST[a.id];
  /* idle habits when nothing else is going on: drum fingers, lift a hand, shift on the table */
  if (!a && !SC.dying) {
    if (!A.idle || t > A.idle.t0 + A.idle.d + A.idle.gap) A.idle = {kind: pick(['drum', 'lift', 'shift', 'none']), side: Math.random() < 0.5 ? -1 : 1, t0: t, d: 1.1 + Math.random() * 0.8, gap: 1.2 + Math.random() * 2.5};
  }
  for (const sd of A.sides) {
    const side = sd.s, fix = REST_FIX[id] && REST_FIX[id][side < 0 ? 0 : 1];
    let tgt = (fix || sd.rest).slice(), grip = 0.05, table = true;
    tgt[1] += 0.004 * Math.sin(t * 1.7 + side);
    const I = A.idle;
    if (!a && I && I.side === side && t < I.t0 + I.d) {
      const ik = (t - I.t0) / I.d, ib = Math.sin(Math.PI * ik);
      if (I.kind === 'drum') { tgt[1] += 0.012 * Math.max(0, Math.sin(ik * 30)); grip = 0.2 + 0.3 * Math.max(0, Math.sin(ik * 30 + 1)); }
      if (I.kind === 'lift') { tgt = V3.add(tgt, [side * -0.03 * ib, 0.09 * sm(ib * 1.4), -0.05 * ib]); grip = 0.35 * ib; table = false; }
      if (I.kind === 'shift') tgt = V3.add(tgt, [side * 0.03 * ib, 0, 0.04 * ib]);
    }
    const pt = propTarget(B, side, id); if (pt) { const w = pt.w === undefined ? 1 : pt.w; tgt = V3.lerp(tgt, pt.t, w); grip = pt.g; table = false; }
    const g = G ? G(k, s, side, B) : null;
    if (g && g.w > 0) { tgt = V3.lerp(tgt, g.t, Math.min(1, g.w)); if (g.g !== undefined) grip = grip + (g.g - grip) * g.w; table = !!g.table && g.w > 0.5; }
    if (SC.rage && !g) { grip = Math.max(grip, 0.85); tgt[1] += 0.004 * Math.sin(t * 40 + side); }
    if (table) tgt = unlean(B, tgt);
    const kk = 1 - Math.exp(-(dt || 0.016) * (g ? 14 : 9));
    sd.wr = V3.lerp(sd.wr, tgt, kk); sd.grip += (grip - sd.grip) * kk;
  }
  armBuild(B);
}
const _bossActs46 = bossActs;
bossActs = function (B, dt, frac, noSched) { _bossActs46(B, dt, frac, noSched); try { armTick(B, dt); } catch (e) {} };

/* build demons with smoother round shapes (more segments on heads, bodies, hats, hoods) unless power saving is on */
for (const id in BOSS_BUILD) { const f = BOSS_BUILD[id]; BOSS_BUILD[id] = () => { HI_RES = LOWPOWER ? 0 : 1.5; try { return f(); } finally { HI_RES = 0; } }; }

/* ===== v46: relics that build around single items ===== */
const _startLoad46 = startLoad;
startLoad = function (...a) { if (S) { S.barUsed = false; S.flipAt = 0; S.comboN = 0; S.comboArmed = false; } return _startLoad46.apply(this, a); };
const _fire46 = fire;
fire = async function (target) { const p0 = S && S.turn; const r = await _fire46(target); if (S && p0 === 1) { S.comboN = 0; S.comboArmed = false; } return r; };
const _useItem46 = useItem;
useItem = function (name, pid) {
  const me = pid === 1 && pve(), op = 3 - pid;
  /* funhouse mirror: with nothing to steal it conjures an item instead of failing */
  if (me && name === 'mirror' && R('funhouse') && count(op) === 0 && S.items[1].mirror > 0) {
    S.items[1].mirror--; countUse('mirror'); const it = rollItem(1); give(1, it); addLog('log_funhouse', {it: '#' + it}); return {st: 'used', fx: {name, pid}};
  }
  const fullBefore = S.hp[pid] >= S.maxHp[pid], jamBefore = S.jam[2] || 0, i0 = S.mag.length - 1;
  const r = _useItem46(name, pid);
  if (!r || (r.st !== 'used' && r.st !== 'reload')) return r;
  const ok = !(r.fx && r.fx.fail);
  if (pid === 2 && pve() && R('signal') && jamBefore > 0 && !S.jam[2] && r.fx && r.fx.fail) { heal(1, 1); addLog('log_signal'); }
  if (!me) return r;
  if (ok) {
    if (name === 'beer' && R('bartender') && r.fx.live && !S.barUsed) { S.barUsed = true; heal(1, 1); addLog('log_bartender'); }
    if (name === 'inverter' && R('flip') && S.mag[i0] === 1) { S.flipAt = i0 + 1; addLog('log_flip'); }
    if (name === 'phone' && R('redial') && Math.random() < 0.4) { S.items[1].phone++; addLog('log_redial'); }
    if (name === 'magnifier' && R('detective') && S.know[1][i0] === 2 && S.mag.length > 1) {
      const pool = S.mag.map((_, j) => j).filter(j => j < i0 && !S.know[1][j]);
      if (pool.length) { const j = pick(pool); S.know[1][j] = S.mag[j] ? 1 : 2; addLog('log_detective', {n: S.mag.length - j, r: S.mag[j] ? '$live' : '$blank'}, 1); }
    }
    if (name === 'smoke' && R('ashtray') && fullBefore && S.armor[1] < 3) { S.armor[1]++; addLog('log_ashtray'); }
  }
  if (R('combo')) { S.comboN = (S.comboN || 0) + 1; if (S.comboN === 3 && !S.comboArmed) { S.comboArmed = true; addLog('log_combo'); } }
  return r;
};
