/* ---------- v35: each demon moves in character — its own props, idle habits, attack wind-ups and endings ---------- */
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const bump = (k, a, b) => k <= a || k >= b ? 0 : Math.sin(Math.PI * (k - a) / (b - a));
const seg = (k, a, b) => sm((k - a) / (b - a));
const lerpN = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const thump = (f, v) => mgTone(f || 90, 0.09, 'sine', v || 0.3);

/* ---- props the demons handle (children of the body, so they follow its lean; the chess piece sits on the board) ---- */
function personaProps(B, id) {
  const P = {}, mk = (parent, build, rest, sc) => { const o = O(mesh(), parent); build(o.mesh); o.rest = rest; if (sc) o.scl = [sc, sc, sc]; setLayer(o, 0.7); return o; };
  if (id === 'butcher') P.cleaver = mk(B.body, m => {
    add(m, gBox(0.09, 0.16, 0.008), mT(0, 0.14, 0), [186, 190, 198]); add(m, gBox(0.018, 0.16, 0.009), mT(0.042, 0.14, 0), [232, 234, 238]);
    add(m, gBox(0.03, 0.03, 0.01), mT(-0.02, 0.2, 0), [150, 24, 20]); add(m, gCyl(0.014, 0.014, 0.11, 6), mT(0, 0.01, 0), [70, 45, 30]);
  }, {pos: [0.34, 0.84, 0.7], rot: [0, 0, 0]}, 1.5);
  if (id === 'gambler') P.coin = mk(B.body, m => add(m, gCyl(0.03, 0.03, 0.006, 14), IDM, [226, 186, 70], 0.35), {pos: [-0.26, 0.82, 0.66], rot: [0, 0, 0], vis: false}, 1.6);
  if (id === 'doctor') {
    P.syr = mk(B.body, m => {
      add(m, gCyl(0.014, 0.014, 0.13, 8), IDM, [205, 225, 222]); add(m, gCyl(0.011, 0.011, 0.08, 8), mT(0, -0.02, 0), [110, 230, 120], 0.8);
      add(m, gCyl(0.0028, 0.0028, 0.07, 4), mT(0, 0.1, 0), [220, 220, 230]); add(m, gBox(0.045, 0.006, 0.045), mT(0, -0.07, 0), [180, 180, 190]);
    }, {pos: [0.34, 0.775, 0.74], rot: [0, 0, Math.PI / 2]}, 1.5);
    P.vial = mk(B.body, m => { add(m, gCyl(0.02, 0.02, 0.07, 8), IDM, [120, 255, 140], 0.9); add(m, gCyl(0.012, 0.012, 0.02, 6), mT(0, 0.045, 0), [120, 90, 60]); }, {pos: [-0.32, 0.8, 0.72], rot: [0, 0, 0]}, 1.4);
  }
  if (id === 'tactician') P.piece = mk(B.root, m => add(m, gLathe([[0.022, 0], [0.018, 0.015], [0.01, 0.05], [0.02, 0.066], [0, 0.085]], 8), IDM, [26, 26, 28]), {pos: [-0.33, 0.765, 0.455], rot: [0, 0, 0]}, 1.4);
  if (id === 'dealer') {
    P.cards = [];
    for (let i = 0; i < 5; i++) P.cards.push(mk(B.body, m => { add(m, gBox(0.062, 0.003, 0.088), IDM, [150, 28, 40]); add(m, gBox(0.05, 0.004, 0.074), IDM, [236, 230, 216]); }, {pos: [0.32, 0.768 + i * 0.006, 0.7], rot: [0, 0.2, 0]}, 1.4));
  }
  B.props = P; B.flags = {};
  if (id === 'tactician') B.flags.sq = 0;
}
const PIECE_SQ = [[-0.33, 0.765, 0.455], [-0.465, 0.765, 0.545]];
function propsRest(B) {
  const P = B.props;
  for (const k in P) for (const o of [].concat(P[k])) { o.pos = o.rest.pos.slice(); o.rot = o.rest.rot.slice(); o.vis = o.rest.vis !== false; }
  if (P.cleaver && B.flags.cleaverGone) P.cleaver.vis = false;
  if (P.piece) P.piece.pos = PIECE_SQ[B.flags.sq].slice();
  if (B.parts.lantern) B.parts.lantern.pos = [0, 0, 0];
  if (B.parts.jars) B.parts.jars.pos = [0, 0, 0];
  B.head.scl = [1, 1, 1];
}
function diceOrbit(i, t) { const a = t * 0.9 + i * Math.PI; return [Math.cos(a) * 0.46, 1.52 + Math.sin(t * 2 + i) * 0.05, Math.sin(a) * 0.22 + 0.05]; }
function actDice(B, k, s) { if (B.parts.dice) B.parts.dice.forEach((d, i) => { const ph = (k * 5 + i * 0.5) % 1, ar = 0.5 + (i ? 0.3 : -0.3); d.pos = [ar * 0.6 - 0.15 + Math.cos(ph * Math.PI) * 0.18 * (i ? 1 : -1), 1.45 + Math.sin(ph * Math.PI) * 0.38 * s, 0.25]; d.rot = [SC.t * 9 + i, SC.t * 7, 0]; }); }
const DICE_TABLE = [[-0.13, 0.797, 0.7], [0.1, 0.797, 0.74]];
function diceTo(B, k, from) { if (B.parts.dice) B.parts.dice.forEach((d, i) => { const o = diceOrbit(i, SC.t), tp = DICE_TABLE[i]; d.pos = from ? L3(tp, o, k) : L3(o, tp, k); if (!from) d.pos[1] += Math.abs(Math.sin(k * Math.PI * 3)) * 0.12 * (1 - k); d.rot = from ? d.rot : [k * 9 + i, k * 6, 0]; }); }
function pieceMove(B, k, a, fast) {
  const P = B.props.piece; if (!P) return;
  const from = PIECE_SQ[B.flags.sq], to = PIECE_SQ[1 - B.flags.sq];
  const lift = seg(k, 0.1, 0.3), move = seg(k, 0.3, fast ? 0.5 : 0.7), down = seg(k, fast ? 0.5 : 0.7, fast ? 0.58 : 0.85);
  P.pos = L3(from, to, move); P.pos[1] += 0.12 * lift * (1 - down);
  if (down >= 1 && !a.fired) { a.fired = true; B.flags.sq = 1 - B.flags.sq; if (fast) { thump(70, 0.4); SC.shake = Math.max(SC.shake, 0.05); } else sfx('tick'); }
  if (a.fired) P.pos = PIECE_SQ[B.flags.sq].slice();
}
function eyeFlick(k, n) { return Math.floor(k * n) % 2 ? 1 : -0.6; }

/* ---- the action library: f(B, k, s, o, a) adds to o; k runs 0→1, s = sin(πk) ---- */
const ACTS = {
  /* shared */
  lean: [1.7, (B, k, s, o) => { o.L = 0.13 * sm(s * 1.6); o.hx = 0.14 * sm(s * 1.6); }],
  look: [2.3, (B, k, s, o) => { o.hy = 0.62 * Math.sin(2 * Math.PI * k) * sm(s * 3); o.hx = -0.05 * s; }],
  tilt: [1.5, (B, k, s, o) => { o.hz = 0.34 * sm(s * 1.8); o.hy = 0.16 * sm(s * 1.8); }],
  laugh: [1.3, (B, k, s, o) => { o.by = Math.abs(Math.sin(k * Math.PI * 7)) * 0.03 * s; o.hx = -0.28 * sm(s * 2); o.L = -0.04 * s; }],
  stare: [1.7, (B, k, s, o) => { B.head.rot[1] *= 1 - sm(s * 3); o.hx = 0.06 * s; o.eyeK = sm(s * 2); o.L = 0.05 * s; }],
  hurt: [0.75, (B, k, s, o) => { const h = k < 0.12 ? k / 0.12 : 1 - sm((k - 0.12) / 0.88); o.L = -0.12 * h; o.hx = -0.42 * h; o.hz = 0.12 * h; }],
  flinch: [0.42, (B, k, s, o) => { const h = k < 0.2 ? k / 0.2 : 1 - sm((k - 0.2) / 0.8); o.L = -0.07 * h; o.hx = -0.22 * h; o.hz = 0.1 * h; o.eyeK = -0.4 * h; }],
  snicker: [0.6, (B, k, s, o) => { o.by = Math.abs(Math.sin(k * Math.PI * 4)) * 0.02 * s; o.hx = -0.15 * s; o.hz = 0.08 * s; o.eyeK = 0.6 * s; }],
  stagger: [1.35, (B, k, s, o, a) => {
    const h = k < 0.15 ? k / 0.15 : 1 - sm((k - 0.15) / 0.85);
    o.L = -0.15 * h; o.hx = -0.32 * h + 0.1 * sm(k); o.hy = Math.sin(k * 6 * Math.PI) * 0.22 * s; o.eyeK = k < 0.6 ? -0.5 * h : 0.8 * sm((k - 0.6) / 0.4) * (1 - k) * 2.5;
    if (!a.fired) { a.fired = true; SC.hit = Math.max(SC.hit, 0.45); }
  }],
  crumple: [1.8, (B, k, s, o, a) => {
    const hit = k < 0.12 ? k / 0.12 : 1 - sm((k - 0.12) / 0.4), slump = sm((k - 0.3) / 0.3) * (1 - sm((k - 0.82) / 0.18));
    o.L = -0.2 * hit - 0.05 * slump; o.hx = -0.45 * hit + 0.38 * slump; o.hz = 0.16 * hit + 0.12 * slump; o.by = -0.05 * slump;
    o.eyeK = k > 0.3 && k < 0.85 ? (Math.floor(k * 30) % 3 ? -0.9 : -0.2) : -0.5 * hit;
    if (!a.fired) { a.fired = true; SC.hit = 1; SC.shake = Math.max(SC.shake, 0.06); sfx('impact'); }
  }],
  /* butcher: a cleaver in his fist, always hungry */
  cleaver_tap: [1.5, (B, k, s, o, a) => {
    const c = B.props.cleaver, st = Math.floor(k * 3), ph = (k * 3) % 1, sw = ph < 0.55 ? sm(ph / 0.55) : 1 - sm((ph - 0.55) / 0.45);
    c.rot = [1.42 * sw, 0, 0]; c.pos[1] += 0.03 * sw; o.hx = 0.12 * s; o.hy = -0.12 * s;
    if (ph >= 0.55 && a.n !== st) { a.n = st; thump(85, 0.35); SC.shake = Math.max(SC.shake, 0.015); }
  }],
  sharpen: [1.9, (B, k, s, o, a) => {
    const c = B.props.cleaver, st = Math.floor(k * 5);
    c.rot = [1.5, 0, 0.25]; c.pos = [0.22 + Math.sin(k * 5 * Math.PI) * 0.07, 0.8, 0.74]; o.hx = 0.2 * s; o.L = 0.04 * s;
    if (a.n !== st) { a.n = st; sfx('shuffle'); }
  }],
  sniff: [1.6, (B, k, s, o, a) => { o.L = 0.08 * sm(s * 2); o.hx = -0.16 * sm(s * 2) + Math.sin(k * 34) * 0.035 * s; o.eyeK = 0.5 * s; if (!a.fired) { a.fired = true; sfx('inhale'); } }],
  hungry: [2.0, (B, k, s, o) => { o.L = 0.13 * sm(s * 1.6); o.hz = 0.22 * sm(s * 1.6); o.hx = 0.08 * s; o.eyeK = sm(s * 2); B.props.cleaver.pos[1] += 0.06 * s; B.props.cleaver.rot = [-0.3 * s, 0, 0]; }],
  slam: [1.15, (B, k, s, o, a) => {
    const up = k < 0.35 ? sm(k / 0.35) : 0, down = k >= 0.35 ? Math.max(0, 1 - (k - 0.35) / 0.65) : 0;
    o.by = 0.05 * up - 0.02 * down; o.L = k < 0.35 ? -0.06 * up : 0.17 * sm(down * 1.4); o.hx = k < 0.35 ? -0.15 * up : 0.18 * down; o.eyeK = down;
    if (B.props.cleaver) { B.props.cleaver.rot = [k < 0.35 ? -0.8 * up : 1.42 * Math.min(1, down * 2), 0, 0]; }
    if (k >= 0.35 && !a.fired) { a.fired = true; SC.shake = Math.max(SC.shake, 0.07); sfx('thud'); if (!$('cine').classList.contains('show')) { buzz(25); retrigger($('app'), 'shake1'); } }
  }],
  b_throw: [1.35, (B, k, s, o, a) => {
    const c = B.props.cleaver, raise = seg(k, 0, 0.55), fly = seg(k, 0.6, 0.78);
    o.L = -0.12 * raise * (1 - fly) + 0.2 * fly; o.hx = -0.25 * raise * (1 - fly) + 0.15 * fly; o.by = 0.04 * raise * (1 - fly); o.eyeK = raise; o.Sw = -0.05 * raise * (1 - fly);
    c.pos = L3(c.rest.pos, [0.36, 1.5, 0.42], raise); c.rot = [-1.1 * raise, 0, 0];
    if (k >= 0.6) { c.pos = L3([0.36, 1.5, 0.42], [0.1, 1.25, 3.2], fly); c.rot = [-1.1 - fly * 14, 0, 0]; if (!a.fired) { a.fired = true; sfx('shuffle'); thump(60, 0.3); } }
    if (k >= 0.78) { c.vis = false; B.flags.cleaverGone = true; }
  }],
  b_feast: [1.9, (B, k, s, o, a) => {
    B.flags.cleaverGone = false; const c = B.props.cleaver; c.vis = true;
    const st = Math.floor(k * 4), ph = (k * 4) % 1, sw = ph < 0.5 ? sm(ph / 0.5) : 1 - sm((ph - 0.5) / 0.5);
    c.rot = [1.42 * sw, 0, 0]; o.L = 0.15 * sm(s * 1.5); o.hx = -0.2 * sm(s * 2); o.by = Math.abs(Math.sin(k * Math.PI * 8)) * 0.03 * s; o.eyeK = 1;
    if (ph >= 0.5 && a.n !== st) { a.n = st; thump(70, 0.45); SC.shake = Math.max(SC.shake, 0.035); }
  }],
  b_growl: [1.4, (B, k, s, o, a) => {
    ACTS.stagger[1](B, k, s, o, a);
    if (k > 0.55) { B.flags.cleaverGone = false; const c = B.props.cleaver; c.vis = true; c.pos[1] -= 0.15 * (1 - seg(k, 0.55, 0.8)); }
    o.hy += Math.sin(k * 10 * Math.PI) * 0.1 * s;
  }],
  /* gambler: dice and a lucky coin */
  juggle: [2.1, (B, k, s, o) => { o.hx = -0.12 * s; o.by = Math.abs(Math.sin(k * Math.PI * 5)) * 0.015 * s; actDice(B, k, s); }],
  coinflip: [1.6, (B, k, s, o, a) => {
    const c = B.props.coin, f = seg(k, 0.12, 0.78), up = Math.sin(Math.PI * f);
    c.vis = true; c.pos = [-0.26 + 0.12 * up, 0.82 + 0.5 * up, 0.66 + 0.05 * up]; c.rot = [f * 22, 0, 0];
    o.hx = -0.3 * up; o.hy = 0.15 * up; o.eyeK = k > 0.8 ? 1 : 0;
    if (k > 0.12 && !a.fired) { a.fired = true; mgTone(1800, 0.04, 'triangle', 0.15); }
    if (k > 0.78 && !a.f2) { a.f2 = true; mgTone(2400, 0.05, 'triangle', 0.18); }
  }],
  chuckle: [1.2, (B, k, s, o) => { o.by = Math.abs(Math.sin(k * Math.PI * 6)) * 0.02 * s; o.hz = 0.16 * s; o.hx = -0.12 * s; o.eyeK = 0.6 * s; }],
  tiphat: [1.2, (B, k, s, o) => { const b = bump(k, 0.1, 0.6); o.hx = 0.32 * b; o.L = 0.05 * b; o.hz = -0.08 * b; }],
  roll: [2.1, (B, k, s, o, a) => {
    if (k < 0.3) diceTo(B, k / 0.3, false); else if (k < 0.75) { if (B.parts.dice) B.parts.dice.forEach((d, i) => { d.pos = DICE_TABLE[i].slice(); d.rot = [a.r1 || (a.r1 = rnd(4) * Math.PI / 2), a.r2 || (a.r2 = rnd(4) * Math.PI / 2), 0]; }); } else diceTo(B, seg(k, 0.75, 1), true);
    o.hx = 0.2 * bump(k, 0.2, 0.8); o.L = 0.05 * bump(k, 0.2, 0.8);
    if (k > 0.25 && !a.fired) { a.fired = true; sfx('tick'); setTimeout(() => sfx('tick'), 90); }
  }],
  g_shake: [1.35, (B, k, s, o, a) => {
    const spin = seg(k, 0, 0.6), drop = seg(k, 0.65, 0.8);
    if (B.parts.dice) B.parts.dice.forEach((d, i) => { const an = SC.t * 9 + i * Math.PI, R = 0.46 + 0.15 * spin; const orb = [Math.cos(an) * R, 1.6 + 0.2 * spin, Math.sin(an) * 0.3 + 0.1]; d.pos = k < 0.65 ? orb : L3(orb, DICE_TABLE[i], drop); d.rot = [SC.t * 12, SC.t * 9, 0]; });
    o.L = -0.1 * spin * (1 - drop) + 0.18 * drop; o.hx = -0.25 * spin * (1 - drop) + 0.12 * drop; o.eyeK = spin;
    if (k > 0.8 && !a.fired) { a.fired = true; thump(80, 0.4); SC.shake = Math.max(SC.shake, 0.05); }
  }],
  g_win: [1.9, (B, k, s, o, a) => { ACTS.coinflip[1](B, Math.min(1, k * 1.25), Math.sin(Math.PI * Math.min(1, k * 1.25)), o, a); o.by += Math.abs(Math.sin(k * Math.PI * 9)) * 0.025 * s; o.hz = 0.14 * s; actDice(B, k, s * 0.6); }],
  g_tch: [1.4, (B, k, s, o, a) => { ACTS.stagger[1](B, k, s, o, a); const b = bump(k, 0.55, 0.95); o.hx += 0.3 * b; o.hz = -0.1 * b; }],
  g_bust: [1.9, (B, k, s, o, a) => { ACTS.crumple[1](B, k, s, o, a); diceTo(B, seg(k, 0, 0.3), false); }],
  /* plague doctor: a syringe, a vial and his notes */
  inhale: [2.3, (B, k, s, o) => { const b = k < 0.62 ? sm(k / 0.62) : 1 - sm((k - 0.62) / 0.38); o.sx = 1 + 0.07 * b; o.hx = -0.22 * b; o.by = 0.018 * b; o.eyeK = -0.5 * b; }],
  examine: [2.2, (B, k, s, o) => { const st = Math.floor(k * 3); o.L = 0.1 * sm(s * 2); o.hz = (st === 1 ? -0.28 : 0.26) * sm(s * 3); o.hx = 0.05 * s; o.eyeK = Math.abs(Math.sin(k * Math.PI * 3)) * 0.6; }],
  scribble: [1.9, (B, k, s, o, a) => { const st = Math.floor(k * 10); o.hx = 0.32 * sm(s * 2.5); o.hy = Math.sin(k * 44) * 0.03 * s; o.L = 0.05 * s; if (a.n !== st && s > 0.5) { a.n = st; mgTone(2600 + rnd(800), 0.012, 'square', 0.04); } }],
  cough: [1.4, (B, k, s, o, a) => {
    for (const c of [0.12, 0.42, 0.72]) { const b = bump(k, c, c + 0.16); o.L -= 0.06 * b; o.hx += 0.2 * b; o.sx = 1 - 0.03 * b; }
    const st = k < 0.12 ? -1 : k < 0.42 ? 0 : k < 0.72 ? 1 : 2; if (st >= 0 && a.n !== st) { a.n = st; mgTone(140, 0.12, 'sawtooth', 0.1); }
  }],
  swirl: [2.0, (B, k, s, o) => { const v = B.props.vial, u = sm(s * 2); v.pos = L3(v.rest.pos, [-0.2, 1.08, 0.74], u); v.rot = [Math.sin(k * 18) * 0.35 * u, 0, Math.cos(k * 18) * 0.35 * u]; o.hy = -0.35 * u; o.hx = 0.05 * u; o.hz = 0.12 * u; }],
  d_prep: [1.35, (B, k, s, o, a) => {
    const sy = B.props.syr, lift = seg(k, 0, 0.45), lunge = bump(k, 0.62, 0.95);
    sy.pos = L3(sy.rest.pos, [0.26, 1.18, 0.72], lift); sy.rot = L3(sy.rest.rot, [0, 0, 0], lift);
    if (k > 0.45) { const p = seg(k, 0.45, 0.62); sy.rot = [1.4 * p, 0, 0]; sy.pos = L3([0.26, 1.18, 0.72], [0.2, 1.08, 0.86 + 0.18 * lunge], p); }
    o.sx = 1 + 0.06 * lift * (1 - lunge); o.hx = -0.2 * lift * (1 - lunge) + 0.12 * lunge; o.L = -0.05 * lift + 0.2 * lunge; o.eyeK = lift;
    if (k > 0.45 && !a.fired) { a.fired = true; mgTone(3200, 0.06, 'sine', 0.12); }
  }],
  d_dose: [1.9, (B, k, s, o, a) => { ACTS.scribble[1](B, Math.min(1, k * 1.2), Math.sin(Math.PI * Math.min(1, k * 1.2)), o, a); const n = bump(k, 0.7, 0.95); o.hx += 0.15 * n; o.eyeK = 0.6; }],
  d_cough: [1.4, (B, k, s, o, a) => { ACTS.cough[1](B, k, s, o, a); o.L -= 0.06 * s; }],
  d_drop: [1.9, (B, k, s, o, a) => { ACTS.crumple[1](B, k, s, o, a); const sy = B.props.syr, f = seg(k, 0, 0.25); sy.pos = L3([0.2, 1.08, 0.86], [0.12, 0.772, 0.9], f); sy.rot = [1.4 * (1 - f), 0, Math.PI / 2 * f]; }],
  /* tactician: the board, the visor, perfect posture */
  owl: [2.5, (B, k, s, o, a) => { o.hy = 1.45 * sm(s * 1.4) * (a.dir || (a.dir = Math.random() < 0.5 ? -1 : 1)); o.hz = 0.08 * s; o.eyeK = 0.6 * s; }],
  ponder: [2.2, (B, k, s, o) => { o.hz = 0.2 * sm(s * 1.5); o.hx = 0.18 * sm(s * 1.5); o.hy = -0.35 * sm(s * 1.5); o.eyeK = 0.3 + 0.3 * Math.sin(k * Math.PI * 4); }],
  move_piece: [1.7, (B, k, s, o, a) => { pieceMove(B, k, a, false); o.hx = 0.22 * sm(s * 2); o.hy = -0.4 * sm(s * 2); o.L = 0.05 * s; }],
  attention: [1.25, (B, k, s, o) => { o.L = -0.05 * sm(s * 2); o.hx = -0.1 * bump(k, 0, 0.5) + 0.16 * bump(k, 0.5, 0.85); }],
  calc: [1.5, (B, k, s, o) => { const st = Math.floor(k * 12); o.eyeK = st % 2 ? 1 : -0.7; o.hy = ((st * 7) % 5 - 2) * 0.03 * s; o.hx = ((st * 3) % 3 - 1) * 0.02 * s; }],
  t_move: [1.35, (B, k, s, o, a) => { pieceMove(B, k, a, true); o.hy = -0.35 * sm(s * 2); o.hx = 0.2 * s; o.L = 0.14 * bump(k, 0.45, 0.85); o.eyeK = k > 0.5 ? 1 : 0.3; }],
  t_mate: [1.9, (B, k, s, o, a) => { ACTS.attention[1](B, k, s, o); o.eyeK = 1; if (k > 0.4) pieceMove(B, (k - 0.4) / 0.6, a, false); }],
  t_reassess: [1.6, (B, k, s, o, a) => { ACTS.stagger[1](B, k, s, o, a); o.hy += 0.7 * bump(k, 0.35, 0.95) * (a.dir || (a.dir = Math.random() < 0.5 ? -1 : 1)); o.eyeK = eyeFlick(k, 14) * 0.6; }],
  t_error: [1.9, (B, k, s, o, a) => { ACTS.crumple[1](B, k, s, o, a); o.eyeK = k < 0.85 ? eyeFlick(k, 26) : 0; o.hy += (Math.floor(k * 20) % 3 - 1) * 0.08 * (1 - k); }],
  /* gravedigger: lantern, shovel strokes, measuring you up */
  heave: [2.1, (B, k, s, o) => { o.Sw = Math.sin(4 * Math.PI * k) * 0.055 * s; o.hx = 0.12 * Math.sin(4 * Math.PI * k + 1.5) * s; o.by = -0.01 * s; }],
  lantern: [2.3, (B, k, s, o) => { const u = sm(s * 1.8); if (B.parts.lantern) B.parts.lantern.pos = [-0.22 * u + Math.sin(k * 10) * 0.02 * u, 0.42 * u, 0.06 * u]; o.hy = 0.25 * u; o.hx = 0.08 * u; o.eyeK = 0.5 * u; }],
  dig: [2.0, (B, k, s, o, a) => { const st = Math.floor(k * 3), ph = (k * 3) % 1, sw = Math.sin(Math.PI * ph); o.L = 0.12 * sw; o.hx = 0.22 * sw; o.Sw = 0.03 * sw; if (ph > 0.5 && a.n !== st) { a.n = st; thump(65, 0.3); } }],
  measure: [2.3, (B, k, s, o) => { o.hx = lerpN(-0.18, 0.3, sm(k * 1.2)) * sm(s * 3); o.hz = 0.12 * s; o.L = 0.05 * s; o.eyeK = 0.4 * s; }],
  dg_raise: [1.35, (B, k, s, o, a) => { const up = seg(k, 0, 0.6), lunge = bump(k, 0.66, 0.98); if (B.parts.lantern) B.parts.lantern.pos = [-0.2 * up, 0.5 * up * (1 - lunge * 0.5), 0.08 * up]; o.L = -0.14 * up * (1 - lunge) + 0.22 * lunge; o.hx = -0.22 * up * (1 - lunge) + 0.2 * lunge; o.by = 0.05 * up * (1 - lunge); o.eyeK = up; o.Sw = 0.04 * up * (1 - lunge); if (lunge > 0.6 && !a.fired) { a.fired = true; sfx('thud'); SC.shake = Math.max(SC.shake, 0.08); } }],
  dg_bury: [2.0, (B, k, s, o, a) => { ACTS.dig[1](B, k, s, o, a); o.eyeK = 0.7; }],
  dg_stumble: [1.4, (B, k, s, o, a) => { ACTS.stagger[1](B, k, s, o, a); if (B.parts.lantern) B.parts.lantern.pos = [Math.sin(k * 20) * 0.03 * s, 0.05 * s, 0]; o.Sw = Math.sin(k * 6 * Math.PI) * 0.05 * s; }],
  dg_drop: [1.9, (B, k, s, o, a) => { ACTS.crumple[1](B, k, s, o, a); if (B.parts.lantern) { const f = seg(k, 0.15, 0.3); B.parts.lantern.pos = [-0.2 * (1 - f), 0.5 * (1 - f), 0.08 * (1 - f)]; } if (k > 0.3 && !a.f2) { a.f2 = true; sfx('clank'); } o.eyeK = k > 0.3 ? -0.9 : o.eyeK; }],
  /* collector: his jars, his spectacles, your belongings */
  appraise: [2.3, (B, k, s, o) => { o.L = 0.11 * sm(s * 1.5); o.hz = 0.26 * sm(s * 1.5); o.eyeK = sm(s * 1.5); if (B.parts.jars) B.parts.jars.pos = [0, 0.035 * s + Math.sin(SC.t * 8) * 0.006 * s, 0]; }],
  admire: [2.4, (B, k, s, o) => { const u = sm(s * 1.6); if (B.parts.jars) B.parts.jars.pos = [0, 0.05 * u + Math.sin(k * 14) * 0.008 * u, 0]; o.hy = -0.45 * u; o.hx = 0.15 * u; o.hz = 0.1 * u; o.eyeK = 0.7 * u; }],
  peer: [1.8, (B, k, s, o) => { o.L = 0.16 * sm(s * 1.6); o.hz = 0.3 * sm(s * 1.6); o.hx = 0.06 * s; o.eyeK = bump(k, 0.3, 0.4) + bump(k, 0.6, 0.7); }],
  count: [2.1, (B, k, s, o, a) => { const st = Math.min(3, Math.floor(k * 4)), ph = (k * 4) % 1; o.hy = (-0.65 + st * 0.12) * sm(s * 3); o.hx = 0.18 * sm(s * 3) + 0.08 * Math.sin(Math.PI * ph); if (a.n !== st) { a.n = st; sfx('tick'); } }],
  covet: [1.9, (B, k, s, o) => { o.L = 0.12 * sm(s * 1.6); o.hx = 0.32 * sm(s * 1.6); o.hz = 0.14 * Math.sin(k * Math.PI * 2) * s; o.eyeK = 0.8 * s; }],
  c_reach: [1.35, (B, k, s, o, a) => { const r = seg(k, 0, 0.7), snap = bump(k, 0.7, 1); o.L = 0.22 * r + 0.06 * snap; o.hz = 0.28 * r; o.hx = 0.12 * r; o.eyeK = eyeFlick(k, 8) * r; if (B.parts.jars) B.parts.jars.pos = [0, 0.06 * r, 0]; if (k > 0.7 && !a.fired) { a.fired = true; mgTone(2200, 0.05, 'triangle', 0.15); } }],
  c_acquire: [2.0, (B, k, s, o, a) => { ACTS.admire[1](B, k, s, o); const n = bump(k, 0.65, 0.9); o.hx += 0.15 * n; if (k > 0.65 && !a.fired) { a.fired = true; sfx('clink'); } }],
  c_recoil: [1.4, (B, k, s, o, a) => { ACTS.stagger[1](B, k, s, o, a); o.hz -= 0.2 * s; }],
  c_rattle: [1.9, (B, k, s, o, a) => { ACTS.crumple[1](B, k, s, o, a); if (B.parts.jars) B.parts.jars.pos = k < 0.5 ? [(Math.random() - 0.5) * 0.02, 0.05 * (1 - seg(k, 0.3, 0.5)) + Math.random() * 0.01, (Math.random() - 0.5) * 0.02] : [0, 0, 0]; if (k > 0.5 && !a.f2) { a.f2 = true; sfx('clink'); } }],
  /* dealer: a deck in hand */
  smug: [1.9, (B, k, s, o) => { o.L = -0.1 * sm(s * 1.6); o.hx = -0.17 * sm(s * 1.6); o.hz = -0.1 * s; o.eyeK = k > 0.6 && k < 0.85 ? 1 : 0; }],
  shuffle: [1.8, (B, k, s, o, a) => {
    const C = B.props.cards, sp = bump(k, 0.1, 0.6), st = Math.floor(seg(k, 0.55, 0.9) * 5);
    C.forEach((c, i) => { const side = i < 3 ? -1 : 1, mergeAt = 0.55 + i * 0.07; c.pos[0] += side * 0.05 * sp * (k < mergeAt ? 1 : 0); c.pos[1] += 0.03 * sp; c.rot = [side * 0.25 * sp, 0.2, 0]; });
    o.hx = 0.2 * sm(s * 2); o.hy = 0.15 * s;
    if (k > 0.55 && a.n !== st) { a.n = st; mgTone(2000 + st * 150, 0.015, 'square', 0.06); }
  }],
  flick: [1.7, (B, k, s, o, a) => { const c = B.props.cards[4], f = seg(k, 0.15, 0.6); c.pos = L3(c.rest.pos, [0.05, 0.768, 1.2], f); c.rot = [0, 0.2 + f * 9, 0]; c.vis = k < 0.85; o.hx = 0.1 * s; o.hz = -0.12 * s; o.eyeK = bump(k, 0.55, 0.8); if (k > 0.15 && !a.fired) { a.fired = true; sfx('deal'); } }],
  tap: [1.7, (B, k, s, o) => { o.hz = 0.14 * sm(s * 2); o.hx = (Math.sin(k * Math.PI * 8) > 0 ? 0.06 : 0) * s; }],
  cap: [1.3, (B, k, s, o) => { const b = bump(k, 0.1, 0.7); o.hz = -0.16 * b; o.hx = 0.22 * b; }],
  dl_shuffle: [1.35, (B, k, s, o, a) => { ACTS.shuffle[1](B, Math.min(1, k * 1.5), Math.sin(Math.PI * Math.min(1, k * 1.5)), o, a); const l = bump(k, 0.66, 0.98); o.L = -0.08 * (1 - l) * s + 0.2 * l; o.eyeK = k > 0.6 ? 1 : 0.3; }],
  dl_collect: [1.9, (B, k, s, o, a) => { ACTS.smug[1](B, k, s, o); ACTS.flick[1](B, k, s, {}, a); }],
  dl_cap: [1.4, (B, k, s, o, a) => { ACTS.stagger[1](B, k, s, o, a); const b = bump(k, 0.5, 0.95); o.hz = -0.16 * b; o.hx += 0.2 * b; }],
  dl_scatter: [1.9, (B, k, s, o, a) => {
    ACTS.crumple[1](B, k, s, o, a);
    const f = seg(k, 0, 0.7); a.v = a.v || B.props.cards.map(() => [(Math.random() - 0.5) * 0.9, 0.6 + Math.random() * 0.5, 0.2 + Math.random() * 0.6]);
    B.props.cards.forEach((c, i) => { const v = a.v[i]; c.pos = [c.rest.pos[0] + v[0] * f, c.rest.pos[1] + v[1] * f - 1.1 * f * f, c.rest.pos[2] + v[2] * f]; c.rot = [f * 8 * v[0], f * 10, f * 6]; c.vis = k < 0.75; });
  }],
  /* the pale one: never still, never quite there */
  glitch: [1.5, (B, k, s, o) => { const st = Math.floor(k * 14); if (st % 3 === 1) { o.bx = ((st * 37) % 7 - 3) * 0.018; o.tint = [200, 225, 255, 0.55]; } o.by = 0.05 * s; o.hz = (st % 2 ? 0.1 : -0.1) * s; o.eyeK = st % 2; }],
  float: [2.5, (B, k, s, o) => { const u = sm(s * 1.4); o.by = 0.09 * u + Math.sin(k * 9) * 0.01 * u; o.hz = 0.06 * Math.sin(k * 5) * u; o.eyeK = 0.3 * u; }],
  drift: [2.3, (B, k, s, o) => { const u = sm(s * 1.4); o.L = 0.16 * u; o.by = 0.05 * u; o.eyeK = 0.8 * u; B.head.rot[1] *= 1 - u; B.head.scl = [1 + 0.06 * u, 1 + 0.06 * u, 1 + 0.06 * u]; }],
  flicker: [1.4, (B, k, s, o) => { const st = Math.floor(k * 16); if (st % 4 === 1 || st % 5 === 2) o.tint = [14, 12, 16, 0.85]; o.eyeK = st % 4 === 1 ? -1 : 0.4; }],
  tilt_x: [2.1, (B, k, s, o, a) => { const t1 = seg(k, 0, 0.75), snap = seg(k, 0.78, 0.84); o.hz = 1.15 * t1 * (1 - snap); o.eyeK = t1; if (k > 0.78 && !a.fired) { a.fired = true; mgTone(160, 0.06, 'square', 0.15); } }],
  p_loom: [1.35, (B, k, s, o, a) => { const r = seg(k, 0, 0.7); o.by = 0.1 * r; o.L = 0.12 * r + 0.1 * bump(k, 0.7, 1); o.eyeK = r * 1.2; B.head.scl = [1 + 0.12 * r, 1 + 0.12 * r, 1 + 0.12 * r]; B.head.rot[1] *= 1 - r; if (k > 0.72 && !a.fired) { a.fired = true; mgTone(110, 0.4, 'sine', 0.25); } if (Math.floor(k * 16) % 5 === 3) o.tint = [200, 225, 255, 0.5]; }],
  p_consume: [1.9, (B, k, s, o, a) => { ACTS.drift[1](B, k, s, o); ACTS.tilt_x[1](B, k, s, {}, a); o.hz = 0.9 * seg(k, 0.2, 0.7) * (1 - seg(k, 0.85, 0.95)); o.eyeK = 1.2; }],
  p_fade: [1.5, (B, k, s, o, a) => { ACTS.flicker[1](B, k, s, o); o.L = -0.1 * s; o.by = 0.04 * s; }],
  p_shatter: [1.9, (B, k, s, o, a) => { ACTS.crumple[1](B, k, s, o, a); const st = Math.floor(k * 22); if (k < 0.7 && st % 2) { o.bx = ((st * 37) % 7 - 3) * 0.03; o.tint = [200, 225, 255, 0.6]; } if (k > 0.7) o.tint = [10, 10, 14, 0.5 * seg(k, 0.7, 0.9)]; }]
};
const ACT_DUR = {}; for (const k in ACTS) ACT_DUR[k] = ACTS[k][0];

/* who does what: idle habits (weights), reactions, and the attack beats */
const PERSONA = {
  butcher: {idle: [['cleaver_tap', 3], ['sharpen', 2], ['sniff', 2], ['hungry', 2], ['slam', 1]], gloat: 'hungry', pre: 'b_throw', fail: 'b_feast', good: 'b_growl', perfect: 'crumple', ms: 'slam'},
  gambler: {idle: [['coinflip', 3], ['juggle', 2], ['chuckle', 2], ['tiphat', 2], ['roll', 2]], gloat: 'chuckle', pre: 'g_shake', fail: 'g_win', good: 'g_tch', perfect: 'g_bust', ms: 'coinflip'},
  doctor: {idle: [['examine', 3], ['scribble', 2], ['inhale', 2], ['cough', 2], ['swirl', 2]], gloat: 'scribble', pre: 'd_prep', fail: 'd_dose', good: 'd_cough', perfect: 'd_drop', ms: 'swirl'},
  tactician: {idle: [['ponder', 3], ['move_piece', 3], ['calc', 2], ['attention', 2], ['owl', 1]], gloat: 'attention', pre: 't_move', fail: 't_mate', good: 't_reassess', perfect: 't_error', ms: 'move_piece'},
  digger: {idle: [['measure', 3], ['lantern', 3], ['dig', 2], ['heave', 2]], gloat: 'measure', pre: 'dg_raise', fail: 'dg_bury', good: 'dg_stumble', perfect: 'dg_drop', ms: 'lantern'},
  collector: {idle: [['admire', 3], ['peer', 2], ['count', 2], ['covet', 2], ['appraise', 2]], gloat: 'covet', pre: 'c_reach', fail: 'c_acquire', good: 'c_recoil', perfect: 'c_rattle', ms: 'admire'},
  dealer: {idle: [['shuffle', 3], ['flick', 2], ['tap', 2], ['cap', 2], ['smug', 2]], gloat: 'smug', pre: 'dl_shuffle', fail: 'dl_collect', good: 'dl_cap', perfect: 'dl_scatter', ms: 'shuffle'},
  pale: {idle: [['float', 3], ['drift', 2], ['tilt_x', 2], ['flicker', 2], ['glitch', 2]], gloat: 'tilt_x', pre: 'p_loom', fail: 'p_consume', good: 'p_fade', perfect: 'p_shatter', ms: 'tilt_x'}
};
const ACT_SIG = {}; for (const id in PERSONA) ACT_SIG[id] = PERSONA[id].ms;
/* the held pose while you fight off its attack */
const FOCUS = {
  butcher: (B, o, t) => { o.L += 0.08; o.hx += 0.1; o.sx = 1 + 0.025 * Math.sin(t * 6); o.eyeK = 0.6 + 0.3 * Math.sin(t * 6); },
  gambler: (B, o, t) => { o.hz += 0.15; o.hx -= 0.05; o.eyeK = 0.5 + 0.3 * Math.sin(t * 4); if (B.parts.dice) B.parts.dice.forEach((d, i) => { const a = t * 2.5 + i * Math.PI; d.pos = [Math.cos(a) * 0.35, 1.3 + Math.sin(t * 3 + i) * 0.03, Math.sin(a) * 0.2 + 0.2]; d.rot = [t * 3, t * 2, 0]; }); },
  doctor: (B, o, t) => { const sy = B.props.syr; sy.pos = [0.22, 1.1, 0.84]; sy.rot = [1.4, 0, 0]; o.hz += 0.2; o.hx += 0.05; o.L += 0.06; o.eyeK = 0.4; },
  tactician: (B, o, t) => { B.head.rot[1] *= 0.1; o.eyeK = 0.5 + 0.5 * Math.sin(t * 3); o.L -= 0.03; },
  digger: (B, o, t) => { if (B.parts.lantern) B.parts.lantern.pos = [-0.2, 0.45 + Math.sin(t * 2) * 0.02, 0.08]; o.Sw = Math.sin(t * 1.6) * 0.03; o.hx += 0.12; o.eyeK = 0.5; },
  collector: (B, o, t) => { o.L += 0.14; o.hz += 0.22 * Math.sin(t * 1.3); o.hx += 0.1; o.eyeK = Math.sin(t * 7) > 0.85 ? 1 : 0.3; },
  dealer: (B, o, t) => { B.props.cards.forEach((c, i) => { c.pos = [0.26 + (i - 2) * 0.02, 0.98, 0.72]; c.rot = [-1.2, 0, (i - 2) * 0.18]; }); o.hz -= 0.12; o.L -= 0.04; o.eyeK = 0.4; },
  pale: (B, o, t) => { o.by = 0.08 + Math.sin(t * 2) * 0.012; o.L += 0.1; o.eyeK = 0.9 + 0.3 * Math.sin(t * 5); B.head.rot[1] *= 0.1; const s = 1.08 + 0.03 * Math.sin(t * 5); B.head.scl = [s, s, s]; }
};

function bossAct(id, force) {
  const B = SC.boss; if (!B || SC.dying || !ACTS[id]) return false;
  if (B.act && B.act.pri && !force) return false;
  B.act = {id, t0: SC.t, d: ACTS[id][0], pri: force ? 1 : 0, fired: false};
  return true;
}
function bossReact(kind) {
  const B = SC.boss; if (!B || SC.atk) return;
  if (kind === 'hurt') bossAct('hurt', true);
  else if (kind === 'gloat' && Math.random() < 0.8) bossAct((PERSONA[SC.bossId] || {}).gloat || 'laugh', true);
  SC.nextAct = Math.max(SC.nextAct || 0, SC.t + 2.5);
}
function weightedAct(list, last) { const l = list.filter(x => x[0] !== last); return weighted(l.length ? l : list); }
/* called every frame after the base sway */
function bossActs(B, dt, frac, noSched) {
  if (!B || SC.dying) return;
  const id = SC.bossId, per = PERSONA[id];
  if (!B.props) personaProps(B, id);
  propsRest(B);
  if (!noSched && !B.act && !B.stance && !SC.atk && SC.t > (SC.nextAct || 0)) {
    if (SC.gunBusy) SC.nextAct = SC.t + 1.2;
    else {
      const a = per ? weightedAct(per.idle, B.lastIdle) : pick(['lean', 'look', 'tilt']);
      B.lastIdle = a; bossAct(a);
      SC.nextAct = SC.t + ACTS[a][0] + (SC.rage ? 1.2 + Math.random() * 2.2 : 2.2 + Math.random() * 3.6);
    }
  }
  const o = {L: 0, Sw: 0, hx: 0, hy: 0, hz: 0, by: 0, bx: 0, sx: 1, eyeK: 0, tint: null};
  const a = B.act;
  if (a) {
    const k = (SC.t - a.t0) / a.d;
    if (k >= 1 || k < 0) B.act = null;
    else ACTS[a.id][1](B, k, Math.sin(Math.PI * k), o, a);
  }
  if (B.stance === 'focus' && FOCUS[id]) FOCUS[id](B, o, SC.t);
  B.body.rot = [o.L, 0, o.Sw];
  B.body.pos = [o.bx, o.by, 0];
  B.body.scl[0] = B.body.scl[2] = o.sx;
  B.head.pos = [o.bx - 1.4 * Math.sin(o.Sw), 1.4 * Math.cos(o.L) + o.by, 1.4 * Math.sin(o.L)];
  B.head.rot[0] += o.hx; B.head.rot[1] += o.hy; B.head.rot[2] = (frac < 0.35 ? B.head.rot[2] : 0) + o.hz;
  const e0 = SC.rage ? [255, 40, 30] : B.eyeBase;
  for (let i = 0; i < 3; i++) B.eye[i] = Math.max(0, Math.min(255, e0[i] * (1 + o.eyeK * 0.6) + 70 * Math.max(0, o.eyeK)));
  if (o.tint) B.root.tint = o.tint;
}

/* ---------- staged demon attacks: wind-up, live face, and an ending that fits the demon ---------- */
const ATK_FOCUS = {pos: [0, 1.52, 0.5], tgt: [0, 1.46, -1.45]};
function atkCam(on, ms) {
  if (RM) return Promise.resolve();
  const p0 = SC.base.pos.slice(), t0 = SC.base.tgt.slice(), p1 = on ? ATK_FOCUS.pos : [0, 1.42, 1.75], t1 = on ? ATK_FOCUS.tgt : BASE_TGT;
  return tween(ms, k => { SC.base.pos = V3.lerp(p0, p1, k); SC.base.tgt = V3.lerp(t0, t1, k); }, ease.inOut);
}
function atkBanner(html, cls, ms) {
  const old = $('atkban'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'atkban'; el.className = cls || ''; el.innerHTML = html; $('table').appendChild(el);
  anim(el, [{opacity: 0, transform: 'translate(-50%,-50%) scale(1.8)'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(.95)', offset: .18}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .25}, {opacity: 1, offset: .85}, {opacity: 0, transform: 'translate(-50%,-50%) scale(1.04)'}], ms, {fill: 'none'});
  setTimeout(() => el.remove(), D(ms) + 30);
  return el;
}
async function atkPre(q) {
  const B = SC.boss; if (!B || BOT) return;
  const per = PERSONA[q.boss] || {pre: 'lean'};
  SC.atk = true; B.stance = null;
  bossAct(per.pre, true); buzz([30, 40, 30]); sfx('deal');
  taunt('qpre', 1, true);
  atkCam(true, 650);
  $('app').classList.add('tense', 'atkcam');
  atkBanner(`<small>${esc(t('b_' + q.boss))}</small><b class="h">${BOSS_QTE[q.boss].icon} ${esc(t('qt_' + q.id))}</b>`, 'pre', 1450);
  await wait(ACTS[per.pre][0] * 1000);
  B.stance = 'focus';
}
function atkFace(cv, el) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height; let last = 0, react = 0;
  const fx = el.querySelector('.qbvfx');
  mgReact = good => {
    const now = performance.now(); if (now - react < 380) return; react = now;
    bossAct(good ? 'flinch' : 'snicker', true);
    if (fx) { fx.textContent = good ? '💢' : '😈'; retrigger(fx, 'pop'); }
  };
  const f = now => {
    if (!document.body.contains(cv) || !SC.boss) { mgReact = null; return; }
    if (now - last > 33) {
      last = now; c.fillStyle = '#100c0b'; c.fillRect(0, 0, W, H);
      render3D(c, W, H, [SC.boss.root], {pos: [0.12, 1.66, -0.78], tgt: [0, 1.6, -1.45], fov: 0.6}, {amb: [0.2, 0.18, 0.2], lights: [{pos: [0.6, 2.2, -0.6], c: [1, 0.86, 0.7], i: 2.4, k: 0.3}, {pos: [0, 1.9, -2.6], c: [1, 0.2, 0.15], i: 1.4, k: 0.3}]});
    }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
async function atkPost(q, res, line) {
  const B = SC.boss; mgReact = null;
  if (!B || BOT) { SC.atk = false; $('app').classList.remove('atkcam'); return; }
  B.stance = null;
  const per = PERSONA[q.boss] || {}, act = (res === 'fail' ? per.fail : res === 'perfect' ? per.perfect : per.good) || (res === 'fail' ? 'laugh' : 'stagger');
  if (q.boss === 'butcher' && res === 'perfect') B.flags.cleaverGone = true;
  bossAct(act, true);
  if (res === 'fail') buzz([40, 30, 90]);
  setTimeout(() => taunt(res === 'fail' ? 'qwin' : 'qlose', 1, true), D(250));
  atkBanner(`<b class="h">${t('qres_' + res)}</b><span>${esc(line)}</span>`, 'post r-' + res, ACTS[act][0] * 1000 + 200);
  await wait(ACTS[act][0] * 1000);
  $('app').classList.remove('tense', 'atkcam');
  await atkCam(false, 480);
  if (B.flags) B.flags.cleaverGone = false;
  SC.atk = false; SC.nextAct = SC.t + 2;
}

/* ---------- v35: jammer odds, and a swap you can see ---------- */
function jamChance(pid) { if (!S.jamCh) S.jamCh = {1: 0.5, 2: 0.5}; return S.jamCh[pid]; }
async function swapItems() {
  const take = pid => { const out = []; for (let i = 0; i < 2; i++) { const own = ITEMS.filter(k => S.items[pid][k] > 0); if (!own.length) break; const k = pick(own); S.items[pid][k]--; out.push(k); } return out; };
  const a = take(1), b = take(2);
  if (!BOT) {
    toast('🎁 ' + t('swap_go')); sfx('shuffle');
    a.forEach((k, i) => setTimeout(() => flyIcon(k, true), D(i * 160)));
    b.forEach((k, i) => setTimeout(() => flyIcon(k, false), D(80 + i * 160)));
    render(); await wait(900);
  }
  a.forEach(k => give(2, k)); b.forEach(k => give(1, k));
  deal(1, 1); deal(2, 1);
  addLog('log_swap2', {a: a.map(k => ICON[k]).join('') || '—', b: b.map(k => ICON[k]).join('') || '—'});
  sfx('item'); render();
  if (!BOT) await wait(500);
}
