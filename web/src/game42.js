/* ---------- v42: item icons rendered from the 3D props, a sound for every item, and a sound + animation for every event ---------- */

/* ===== item icons: each item's 3D prop rendered once (per skin) to a small image, used in the hand instead of the emoji ===== */
const ICON_ROT = {magnifier: [0.25, -0.55, 0.35], beer: [0.42, 0.5, 0], saw: [0.5, -0.3, 0.42], smoke: [0.3, 0.2, 1.05], cuffs: [0.7, 0.25, 0.15], inverter: [0.62, 0.5, 0],
  phone: [0.2, -0.45, 0.12], pills: [0.42, 0.45, 0], jammer: [0.28, -0.5, 0], mirror: [0.12, -0.45, 0.28]};
const ICONC = {};
function itemIconURL(k) {
  const alt = typeof itemAlt === 'function' && itemAlt(k) ? 1 : 0, key = k + alt;
  if (ICONC[key] !== undefined) return ICONC[key];
  try {
    const S2 = 112, cv = document.createElement('canvas'); cv.width = cv.height = S2; const c = cv.getContext('2d');
    const pm = propMesh(k), v = pm.mesh.v, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of v) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const ctr = lo.map((a, i) => (a + hi[i]) / 2), size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    const root = O(null), body = O(pm.mesh, root); body.pos = ctr.map(a => -a); root.rot = ICON_ROT[k] || [0.3, 0.4, 0];
    const fov = 0.5, d = size * 0.56 / Math.tan(fov / 2);
    render3D(c, S2, S2, [root], {pos: [0, 0, d], tgt: [0, 0, 0], fov},
      {amb: [0.34, 0.32, 0.34], lights: [{pos: [-d * 0.7, d * 0.9, d * 0.9], c: [1, 0.93, 0.82], i: 1.5, k: 0.05}, {pos: [d, -d * 0.2, -d * 0.6], c: [0.55, 0.7, 1], i: 0.9, k: 0.05}]});
    ICONC[key] = cv.toDataURL();
  } catch (e) { ICONC[key] = null; }
  return ICONC[key];
}
function itemIco(k) { const u = itemIconURL(k); return u ? `<img class="ico3" src="${u}" alt="${ICON[k]}" draggable="false">` : ICON[k]; }
function iconsReset() { for (const k in ICONC) delete ICONC[k]; }

/* ===== a small sound engine: compressor + short room reverb, panning, filtered noise sweeps ===== */
let SFXB = null;
function sfxBus() {
  if (SFXB && SFXB.ctx === actx) return SFXB;
  const comp = actx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2; comp.connect(actx.destination);
  const dry = actx.createGain(); dry.connect(comp);
  const conv = actx.createConvolver(), len = Math.floor(actx.sampleRate * 1.3), ir = actx.createBuffer(2, len, actx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  conv.buffer = ir; const wet = actx.createGain(); wet.gain.value = 0.35; conv.connect(wet); wet.connect(comp);
  const nb = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  return SFXB = {ctx: actx, dry, conv, nb};
}
function sOut(node, o) {
  const B = sfxBus(); let n = node;
  if (o.pan && actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.value = o.pan; n.connect(p); n = p; }
  n.connect(B.dry); if (o.rev) { const g = actx.createGain(); g.gain.value = o.rev; n.connect(g); g.connect(B.conv); }
}
let VOLK = 1;
function env(g, at, vol, a, d) { vol *= VOLK; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(a + 0.01, d)); }
/* oscillator: type, start/end frequency, duration, volume; o = {a: attack, vib: [hz, depth], pan, rev, glide} */
function sO(at, type, f0, f1, d, vol, o = {}) {
  const os = actx.createOscillator(), g = actx.createGain(); os.type = type; os.frequency.setValueAtTime(f0, at);
  if (f1) os.frequency.exponentialRampToValueAtTime(Math.max(1, f1), at + (o.glide || d));
  if (o.vib) { const l = actx.createOscillator(), lg = actx.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(os.frequency); l.start(at); l.stop(at + d + 0.05); }
  env(g, at, vol, o.a || 0.004, d); os.connect(g); sOut(g, o); os.start(at); os.stop(at + d + 0.05);
}
/* filtered noise with a filter sweep; o = {a, q, am: [hz, depth 0..1], pan, rev} */
function sN(at, d, type, f0, f1, vol, o = {}) {
  const B = sfxBus(), s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
  s.buffer = B.nb; f.type = type; f.frequency.setValueAtTime(f0, at); if (f1) f.frequency.exponentialRampToValueAtTime(f1, at + d); f.Q.value = o.q || 0.9;
  env(g, at, vol, o.a || 0.003, d);
  let tail = g;
  if (o.am) { const am = actx.createGain(), l = actx.createOscillator(), lg = actx.createGain(); am.gain.value = 1 - o.am[1]; l.frequency.value = o.am[0]; lg.gain.value = o.am[1]; l.connect(lg); lg.connect(am.gain); g.connect(am); tail = am; l.start(at); l.stop(at + d + 0.05); }
  s.connect(f); f.connect(g); sOut(tail, o); s.start(at, Math.random() * 1.5, d + 0.05);
}
const SFX2 = {
  /* ---- items ---- */
  u_magnifier: t => { sN(t, 0.16, 'bandpass', 2600, 6000, 0.16, {q: 2}); sO(t + 0.13, 'triangle', 380, 950, 0.22, 0.07); sO(t + 0.3, 'sine', 2637, 0, 0.7, 0.12, {rev: 0.5}); sO(t + 0.31, 'sine', 3951, 0, 0.55, 0.06, {rev: 0.5}); },
  u_beer: t => { sO(t, 'square', 2200, 1200, 0.02, 0.18); sN(t + 0.01, 0.4, 'highpass', 7000, 2500, 0.32, {a: 0.006});
    for (let i = 0; i < 4; i++) { sO(t + 0.5 + i * 0.17, 'sine', 210 - i * 18, 95, 0.13, 0.32, {a: 0.012}); sN(t + 0.52 + i * 0.17, 0.08, 'bandpass', 500, 300, 0.12, {q: 4}); } },
  u_rack: t => { sN(t, 0.07, 'bandpass', 1500, 900, 0.45, {q: 3}); sO(t, 'square', 700, 380, 0.05, 0.16); sN(t + 0.12, 0.08, 'bandpass', 2200, 1200, 0.4, {q: 3}); sO(t + 0.13, 'square', 900, 600, 0.04, 0.16);
    for (let k = 0; k < 3; k++) sO(t + 0.32 + k * 0.11 - k * k * 0.012, 'triangle', 2600 - k * 260, 0, 0.09, 0.12 - k * 0.03, {pan: 0.3, rev: 0.25}); },
  u_saw: t => { for (let i = 0; i < 5; i++) { const pull = i % 2; sN(t + i * 0.16, 0.15, 'bandpass', pull ? 3400 : 2300, pull ? 2300 : 3600, 0.42, {q: 3, am: [70 + i * 6, 0.65]}); sO(t + i * 0.16, 'sawtooth', 150, 130, 0.12, 0.035); }
    sO(t + 0.82, 'triangle', 1900, 0, 0.4, 0.05, {rev: 0.4}); },
  u_smoke: t => { sO(t, 'square', 3200, 0, 0.018, 0.2); sN(t + 0.005, 0.06, 'highpass', 6000, 0, 0.35); sN(t + 0.07, 0.45, 'lowpass', 350, 1300, 0.28, {a: 0.06});
    sN(t + 0.55, 0.75, 'bandpass', 800, 1500, 0.2, {a: 0.35, q: 1.4}); sN(t + 1.35, 0.9, 'bandpass', 1300, 450, 0.22, {a: 0.04, rev: 0.3}); },
  u_cuffs: t => { for (let i = 0; i < 6; i++) { sN(t + i * 0.045, 0.035, 'highpass', 4500, 0, 0.22); sO(t + i * 0.045, 'triangle', 2400 + Math.random() * 1400, 0, 0.05, 0.05); }
    for (let i = 0; i < 5; i++) sO(t + 0.32 + i * 0.035, 'square', 1700, 1500, 0.012, 0.14); sO(t + 0.52, 'sine', 150, 70, 0.22, 0.55); sN(t + 0.52, 0.12, 'lowpass', 600, 0, 0.4); sO(t + 0.53, 'triangle', 1800, 1200, 0.2, 0.1, {rev: 0.3}); },
  u_inverter: t => { sO(t, 'sawtooth', 180, 1700, 0.4, 0.08, {vib: [18, 40]}); sO(t + 0.42, 'square', 2600, 0, 0.012, 0.25); sN(t + 0.42, 0.25, 'bandpass', 4000, 500, 0.25, {q: 3});
    sO(t + 0.45, 'sine', 1100, 110, 0.35, 0.3, {rev: 0.35}); },
  u_phone: t => { sO(t, 'square', 1400, 0, 0.012, 0.2); sN(t, 0.04, 'bandpass', 1800, 0, 0.25, {q: 4});
    [[697, 1209], [852, 1477], [941, 1336]].forEach(([a, b], i) => { sO(t + 0.15 + i * 0.12, 'sine', a, 0, 0.08, 0.1); sO(t + 0.15 + i * 0.12, 'sine', b, 0, 0.08, 0.1); });
    for (let i = 0; i < 6; i++) sO(t + 0.6 + i * 0.06, 'square', i % 2 ? 1320 : 1760, 0, 0.05, 0.07); },
  u_phone2: t => { sN(t, 0.9, 'bandpass', 1100, 1500, 0.22, {q: 5, am: [8, 0.8], a: 0.05, pan: -0.2}); sN(t, 0.9, 'highpass', 3000, 0, 0.05, {a: 0.1}); sO(t + 0.9, 'square', 900, 0, 0.012, 0.15); },
  u_pills: t => { for (let i = 0; i < 9; i++) { sN(t + i * 0.055, 0.03, 'highpass', 3500 + (i % 3) * 700, 0, 0.22); sO(t + i * 0.055, 'triangle', 1800 + Math.random() * 900, 0, 0.03, 0.05); }
    sO(t + 0.58, 'sine', 650, 280, 0.07, 0.3); sN(t + 0.58, 0.05, 'bandpass', 1200, 0, 0.3, {q: 2}); sO(t + 0.85, 'sine', 170, 85, 0.2, 0.35, {a: 0.02}); },
  u_jammer: t => { sN(t, 1.0, 'bandpass', 700, 3800, 0.24, {q: 6, am: [13, 0.75]}); sN(t, 1.0, 'highpass', 5000, 0, 0.06);
    for (let i = 0; i < 3; i++) sO(t + 0.15 + i * 0.2, 'square', 1500, 0, 0.06, 0.08); sO(t + 0.85, 'sine', 4200, 900, 0.3, 0.06); },
  u_mirror: t => { [523, 622, 784, 932, 1046, 1245].forEach((f, i) => sO(t + i * 0.07, 'sine', f * 2, 0, 0.7, 0.07, {rev: 0.7, pan: (i % 2 ? 0.3 : -0.3)}));
    sN(t, 0.6, 'bandpass', 1500, 6000, 0.12, {a: 0.5, q: 3, rev: 0.6}); sO(t + 0.55, 'triangle', 3136, 0, 0.9, 0.06, {rev: 0.8}); },
  /* ---- events ---- */
  e_overheat: t => { sN(t, 1.4, 'highpass', 2800, 5000, 0.2, {a: 0.15, am: [27, 0.5]}); sO(t, 'sine', 55, 45, 1.2, 0.25, {a: 0.2});
    for (let i = 0; i < 4; i++) sO(t + 0.2 + i * 0.27 + Math.random() * 0.08, 'triangle', 1700 + Math.random() * 900, 0, 0.12, 0.08, {rev: 0.3}); },
  e_blood: t => { for (let b = 0; b < 2; b++) { sO(t + b * 0.75, 'sine', 64, 38, 0.16, 0.8); sO(t + b * 0.75 + 0.2, 'sine', 56, 34, 0.18, 0.6); }
    sO(t, 'sawtooth', 73, 69, 1.6, 0.05, {a: 0.4, rev: 0.4}); sN(t, 1.6, 'lowpass', 300, 200, 0.18, {a: 0.5}); },
  e_supply: t => { sO(t, 'sine', 1900, 450, 0.75, 0.08, {a: 0.05}); sO(t + 0.78, 'sine', 95, 40, 0.35, 0.8); sN(t + 0.78, 0.25, 'lowpass', 500, 0, 0.6);
    for (let i = 0; i < 3; i++) sN(t + 0.95 + i * 0.09, 0.07, 'bandpass', 900 - i * 100, 0, 0.3, {q: 3}); },
  e_vision: t => { sO(t, 'sine', 280, 2400, 0.6, 0.12, {vib: [30, 15], rev: 0.4}); for (let i = 0; i < 2; i++) sO(t + 0.7 + i * 0.12, 'square', 2093, 0, 0.05, 0.08); sO(t + 0.7, 'sine', 120, 0, 0.9, 0.1, {a: 0.1}); },
  e_fog: t => { sN(t, 2.2, 'bandpass', 380, 700, 0.3, {a: 0.7, q: 0.8, am: [0.6, 0.5], pan: -0.3}); sN(t + 0.4, 1.8, 'bandpass', 600, 300, 0.2, {a: 0.6, q: 0.8, pan: 0.3});
    sO(t + 0.3, 'triangle', 98, 92, 1.3, 0.12, {a: 0.25, rev: 0.6}); },
  e_golden: t => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => sO(t + i * 0.07, 'sine', f, 0, 0.9, 0.08, {rev: 0.6})); sO(t + 0.4, 'square', 2093, 0, 0.08, 0.08); sO(t + 0.48, 'square', 2637, 0, 0.25, 0.08, {rev: 0.4}); },
  e_swap: t => { sN(t, 0.35, 'bandpass', 500, 3000, 0.35, {q: 2, a: 0.1, pan: -0.7}); sN(t + 0.35, 0.35, 'bandpass', 3000, 500, 0.35, {q: 2, a: 0.1, pan: 0.7}); sO(t + 0.7, 'triangle', 880, 1320, 0.15, 0.08); },
  e_stakes: t => { for (let i = 0; i < 16; i++) sN(t + i * 0.05, 0.05, 'lowpass', 900, 0, 0.12 + i * 0.02); sO(t + 0.85, 'sine', 90, 45, 0.3, 0.7); sN(t + 0.85, 1.2, 'highpass', 3500, 6000, 0.35, {rev: 0.4}); },
  e_misfire: t => { sO(t, 'square', 2300, 0, 0.012, 0.25); sO(t + 0.18, 'square', 2100, 0, 0.012, 0.22); sN(t + 0.3, 0.45, 'bandpass', 1200, 700, 0.3, {q: 3, am: [42, 0.7]}); sO(t + 0.3, 'sawtooth', 90, 70, 0.4, 0.06); },
  e_echo: t => { for (let r = 0; r < 4; r++) { const v = 0.12 * Math.pow(0.55, r); sO(t + r * 0.28, 'sine', 880, 0, 0.6, v, {rev: 0.7, pan: r % 2 ? 0.4 : -0.4}); sO(t + r * 0.28, 'sine', 1760, 0, 0.4, v * 0.5, {rev: 0.7}); } },
  e_ammo: t => { for (let i = 0; i < 4; i++) sO(t + i * 0.09, 'triangle', 2400 + i * 180, 0, 0.1, 0.1); sO(t + 0.4, 'sawtooth', 110, 220, 0.5, 0.06, {vib: [9, 8]}); sN(t + 0.4, 0.5, 'bandpass', 1500, 3000, 0.12, {q: 4}); }
};
/* loudness trim per sound so they sit at a similar level (measured offline) */
const SFX_TRIM = {e_stakes: 0.42, e_supply: 0.5, e_blood: 0.66, u_cuffs: 0.7, u_pills: 0.75, e_overheat: 0.85, u_beer: 1, u_inverter: 1.1, u_phone: 1.6, e_misfire: 1.6, u_magnifier: 1.8,
  e_vision: 1.9, e_golden: 1.9, u_saw: 1.9, u_rack: 2, u_phone2: 2.2, u_smoke: 2.4, e_fog: 2.4, u_jammer: 3, e_ammo: 3.2, e_swap: 3, u_mirror: 3.4, e_echo: 3.8};
function sfx2(kind, t0) { const f = SFX2[kind]; if (!f) return; VOLK = SFX_TRIM[kind] || 1; try { f(t0 + 0.01); } catch (e) {} VOLK = 1; }

/* ===== event animations, played while the event banner is up ===== */
function eventFx(ev, L) {
  if (!FXON() || SPEED < 0.5) return;
  const at = P => toApp(P) || {x: (window.innerWidth || 360) / 2, y: 240};
  const gun = at([0.25, 0.8, 0.35]), mid = at([0, 0.76, -0.2]), boss = at([0, 1.45, -1.45]), front = at([-0.25, 0.76, 0.55]);
  const layer = cls => { const d = document.createElement('div'); d.className = 'evfx ' + cls; L.appendChild(d); return d; };
  switch (ev) {
    case 'overheat':
      SC.temp = {pos: [0.3, 0.85, 0.3], c: [1, 0.42, 0.12], i: 2.6, k: 3}; setTimeout(() => { if (SC.temp && SC.temp.c[1] === 0.42) SC.temp = null; }, 1500);
      for (let i = 0; i < 14; i++) pf({type: 'smoke', x: gun.x + (Math.random() - 0.5) * 60, y: gun.y, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 50, size: 14 + Math.random() * 10, grow: 2.2, alpha: 0.35, tint: '120,110,100', life: 1.6, delay: i * 0.07});
      for (let i = 0; i < 10; i++) pf({type: 'spark', x: gun.x + (Math.random() - 0.5) * 80, y: gun.y, vx: (Math.random() - 0.5) * 120, vy: -120 - Math.random() * 120, g: 260, size: 2.5, hue: 25, life: 0.7, delay: Math.random() * 0.6});
      layer('heat'); break;
    case 'blood': layer('blood'); for (let i = 0; i < 6; i++) { const d = layer('drip'); d.style.left = (8 + Math.random() * 84) + '%'; d.style.animationDelay = (Math.random() * 0.5) + 's'; } break;
    case 'supply': {
      const d = layer('drop'); d.textContent = '📦'; d.style.left = front.x + 'px'; d.style.top = front.y + 'px';
      setTimeout(() => { for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 160; pf({type: 'star', x: front.x, y: front.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 200, drag: 1.5, size: 10, n: 4, rot: a, vr: 4, life: 0.8}); }
        for (let i = 0; i < 10; i++) pf({type: 'smoke', x: front.x + (Math.random() - 0.5) * 90, y: front.y + 10, vx: (Math.random() - 0.5) * 80, vy: -10, size: 16, grow: 1.6, alpha: 0.3, tint: '160,140,110', life: 0.9}); }, 720);
      break; }
    case 'vision': layer('scan'); for (let i = 0; i < 3; i++) pf({type: 'ring', x: mid.x, y: mid.y, size: 140, tint: '90,255,170', life: 0.9, delay: 0.25 + i * 0.18}); pf({type: 'glyph', ch: '👁️', x: boss.x, y: boss.y - 30, size: 46, life: 1.3, delay: 0.3}); break;
    case 'fog': layer('fog f1'); layer('fog f2'); break;
    case 'golden':
      pf({type: 'flash', x: mid.x, y: mid.y, size: 260, life: 0.5});
      for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 200; pf({type: 'star', x: mid.x, y: mid.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 2, size: 8 + Math.random() * 10, n: 4, rot: a, vr: 3, life: 1.1, delay: Math.random() * 0.2}); }
      layer('shine'); break;
    case 'swap':
      pf({type: 'glyph', ch: '🔄', x: mid.x, y: mid.y, size: 64, vr: 7, life: 1.2});
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; pf({type: 'spark', x: mid.x + Math.cos(a) * 70, y: mid.y + Math.sin(a) * 40, vx: -Math.sin(a) * 260, vy: Math.cos(a) * 150, drag: 2, size: 3, hue: 200, life: 0.6, delay: i * 0.02}); }
      break;
    case 'stakes': {
      const W = (L.getBoundingClientRect().width || 360), cols = ['#c0392b', '#e8c25a', '#1c1c1c', '#2e86de'];
      for (let i = 0; i < 34; i++) pf({type: 'chip', x: Math.random() * W, y: -20 - Math.random() * 120, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 80, g: 420, size: 12 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, color: cols[i % 4], life: 1.8, delay: Math.random() * 0.7});
      break; }
    case 'misfire':
      pf({type: 'glyph', ch: '⚙️', x: gun.x - 30, y: gun.y - 30, size: 44, vr: 5, life: 1.3});
      for (let i = 0; i < 8; i++) pf({type: 'smoke', x: gun.x + (Math.random() - 0.5) * 40, y: gun.y - 10, vx: (Math.random() - 0.5) * 50, vy: -30, size: 12, grow: 2.5, alpha: 0.4, tint: '90,90,90', life: 1.2, delay: 0.35 + i * 0.04});
      break;
    case 'echo': for (let i = 0; i < 4; i++) pf({type: 'ring', x: mid.x, y: mid.y, size: 220, tint: '255,214,120', life: 1.1, delay: i * 0.28}); pf({type: 'glyph', ch: '🔔', x: mid.x, y: mid.y - 40, size: 44, life: 1.2, rot: -0.2, vr: 0.6}); break;
    case 'ammo':
      for (let b = 0; b < 4; b++) setTimeout(() => sparkAt([(Math.random() - 0.5) * 1.4, 0.8, 0.45 + (Math.random() - 0.5) * 0.3], 16, [0, 50, 120, 280][b]), b * 160);
      break;
  }
}
