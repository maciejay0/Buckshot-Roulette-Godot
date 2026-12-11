/* ---------- v48: every demon speaks with its own synthesized voice; QTE mini-games get finer art and feedback ---------- */

/* ===== voice: a tiny formant synthesizer. Each syllable is a pitched (or whispered) source through three vowel formants,
   then a per-demon effect chain gives the timbre: the butcher growls, the tactician is a ring-modulated machine, the doctor
   whispers through its mask, the digger echoes from a pit, the pale one is a thin choir ===== */
const VOW = [[800, 1200, 2500], [500, 1900, 2550], [300, 2300, 3000], [500, 900, 2400], [350, 800, 2300], [600, 1500, 2500]];
const VOICE2 = {
  butcher:   {f0: 76,  src: 'saw',   dur: 0.12, fk: 0.84, sub: 0.6, drive: 6,  lp: 2200, rev: 0.15, glide: -0.12, jit: 0.25, vol: 0.37},
  gambler:   {f0: 178, src: 'saw',   dur: 0.075, fk: 1.08, nasal: 1, lp: 4200, rev: 0.2, glide: 0.16, jit: 0.45, vol: 0.39},
  doctor:    {f0: 140, src: 'noise', dur: 0.13, fk: 0.95, breath: 1, lp: 1800, rev: 0.45, glide: -0.04, jit: 0.1, vol: 0.78},
  tactician: {f0: 124, src: 'square', dur: 0.07, fk: 1.0, ring: 38, crush: 1, lp: 3600, rev: 0.08, glide: 0, jit: 0, vol: 0.46},
  digger:    {f0: 60,  src: 'saw',   dur: 0.16, fk: 0.8, echo: 0.11, lp: 1400, rev: 0.5, glide: -0.2, jit: 0.15, vol: 0.57},
  collector: {f0: 150, src: 'saw',   dur: 0.1,  fk: 1.05, vib: [6, 0.045], rasp: 0.35, lp: 3200, rev: 0.25, glide: 0.06, jit: 0.2, vol: 0.47},
  dealer:    {f0: 102, src: 'saw',   dur: 0.1,  fk: 0.92, lp: 2000, rev: 0.22, glide: -0.05, jit: 0.15, vol: 0.4},
  mimic:     {f0: 165, src: 'saw',   dur: 0.09, fk: 1.15, dual: 1.5, flange: 1, lp: 5200, rev: 0.3, glide: 0.1, jit: 0.3, vol: 0.36},
  pale:      {f0: 220, src: 'choir', dur: 0.17, fk: 1.2, lp: 4800, rev: 0.75, glide: -0.02, jit: 0.05, vol: 0.35},
  p2:        {f0: 130, src: 'saw',   dur: 0.1,  fk: 1.0, lp: 2600, rev: 0.3, glide: 0, jit: 0.2, vol: 0.4}
};
/* the effect chain for one demon, built once per audio context */
const VFX = {};
function voiceChain(id) {
  const V = VOICE2[id] || VOICE2.dealer;
  if (VFX[id] && VFX[id].ctx === actx) return VFX[id];
  const B = sfxBus(), inp = actx.createGain(), out = actx.createGain(); out.gain.value = V.vol;
  let n = inp;
  if (V.drive) { const ws = actx.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cu[i] = Math.tanh(x * V.drive) * 0.8; } ws.curve = cu; n.connect(ws); n = ws; }
  if (V.crush) { const ws = actx.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cu[i] = Math.round(x * 6) / 6; } ws.curve = cu; n.connect(ws); n = ws; }
  if (V.ring) { const rg = actx.createGain(); rg.gain.value = 0; const lfo = actx.createOscillator(); lfo.frequency.value = V.ring; lfo.connect(rg.gain); lfo.start(); n.connect(rg); n = rg; }
  if (V.flange) { const d = actx.createDelay(0.02), dg = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain(); d.delayTime.value = 0.004; lfo.frequency.value = 0.7; lg.gain.value = 0.003; lfo.connect(lg); lg.connect(d.delayTime); lfo.start(); dg.gain.value = 0.7; const mix = actx.createGain(); n.connect(mix); n.connect(d); d.connect(dg); dg.connect(mix); n = mix; }
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = V.lp; lp.Q.value = 0.5; n.connect(lp); n = lp;
  if (V.echo) { const d = actx.createDelay(0.5), fb = actx.createGain(); d.delayTime.value = V.echo; fb.gain.value = 0.42; n.connect(d); d.connect(fb); fb.connect(d); d.connect(out); }
  n.connect(out); out.connect(B.dry);
  const send = actx.createGain(); send.gain.value = V.rev; out.connect(send); send.connect(B.conv);
  return VFX[id] = {ctx: actx, inp};
}
/* one syllable: vowel from the character, pitch from the voice plus a falling line over the sentence and a little jitter */
const VLAST = {};
function voiceSyl(id, ch, i, opts = {}) {
  const V = VOICE2[id] || VOICE2.dealer, t0 = opts.at !== undefined ? opts.at : actx.currentTime + 0.005;
  if (VLAST[id] && t0 - VLAST[id] < V.dur * 0.7 && !opts.force) return; VLAST[id] = t0;
  const C = voiceChain(id), code = ch.codePointAt(0) || 65, low = ch.toLowerCase();
  const vi = 'aeiou'.includes(low) ? 'aeiou'.indexOf(low) : code % VOW.length, F = VOW[vi].map(f => f * V.fk);
  const decl = 1 - Math.min(0.18, i * 0.006), f0 = V.f0 * decl * (1 + (((code * 7) % 11) / 11 - 0.5) * V.jit * 0.5) * (opts.emph ? 1.18 : 1);
  const d = V.dur * (0.85 + ((code % 5) / 5) * 0.35) * (opts.emph ? 1.4 : 1);
  const env = actx.createGain(); env.gain.setValueAtTime(0.0001, t0); env.gain.exponentialRampToValueAtTime(1, t0 + 0.012); env.gain.setValueAtTime(1, t0 + d * 0.6); env.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  const srcs = [], mk = (f, type, g) => { const o = actx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f * (1 + V.glide)), t0 + d); if (V.vib) { const l = actx.createOscillator(), lg = actx.createGain(); l.frequency.value = V.vib[0]; lg.gain.value = f * V.vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + d + 0.05); } const og = actx.createGain(); og.gain.value = g; o.connect(og); srcs.push([o, og]); };
  if (V.src === 'noise' || V.breath) { const b = actx.createBufferSource(); b.buffer = sfxBus().nb; b.loop = true; const ng = actx.createGain(); ng.gain.value = V.src === 'noise' ? 1.4 : 0.25; srcs.push([b, ng]); }
  if (V.src === 'saw') mk(f0, 'sawtooth', 1);
  if (V.src === 'square') mk(f0, 'square', 0.8);
  if (V.src === 'choir') { mk(f0, 'triangle', 0.7); mk(f0 * 1.007, 'triangle', 0.6); mk(f0 * 1.498, 'sine', 0.4); mk(f0 * 0.5, 'sine', 0.3); }
  if (V.sub) mk(f0 / 2, 'square', V.sub);
  if (V.dual) mk(f0 * V.dual, 'sawtooth', 0.6);
  if (V.rasp) { const b = actx.createBufferSource(); b.buffer = sfxBus().nb; b.loop = true; const ng = actx.createGain(); ng.gain.value = V.rasp; srcs.push([b, ng]); }
  const mix = actx.createGain();
  for (const [s, g] of srcs) { s.connect(g); g.connect(mix); s.start(t0, s.buffer ? Math.random() * 1.5 : undefined); s.stop(t0 + d + 0.05); }
  const fg = [1, 0.55, 0.25];
  F.forEach((f, k) => { const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = f / [90, 110, 150][k]; const g = actx.createGain(); g.gain.value = fg[k] * 3.2; mix.connect(bp); bp.connect(g); g.connect(env); });
  if (V.nasal) { const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 12; const g = actx.createGain(); g.gain.value = 1.2; mix.connect(bp); bp.connect(g); g.connect(env); }
  env.connect(C.inp);
}
voiceBlip = function (id, ch, i) {
  if (!sound || !actx || SPEED < 0.5 || voiceMode !== 'blip') return;
  if (/[\s，。、…,.—「」：:'"()（）]/.test(ch)) return;
  if (/[！!？?]/.test(ch)) return;
  try { voiceSyl(id, ch, i); } catch (e) {}
};
/* read-aloud mode: each demon gets its own system voice where the device has several, plus its own pitch and speed */
const TTS_PREF = {butcher: ['m', 0.3, 0.78], gambler: ['m', 1.45, 1.18], doctor: ['f', 0.75, 0.82], tactician: ['m', 1.0, 1.08], digger: ['m', 0.1, 0.7], collector: ['m', 1.25, 0.92], dealer: ['m', 0.65, 0.92], mimic: ['f', 1.6, 1.05], pale: ['f', 0.4, 0.72], p2: ['m', 1, 1]};
const MALE_RX = /male(?!.*female)|man\b|otoya|hattori|ichiro|keita|kangkang|yunxi|yunjian|yunyang|daniel|alex|fred|aaron|arthur|thomas|rishi|tom\b|bruce|gordon|lee\b|reed|eddy|rocko|grandpa/i, FEM_RX = /female|kyoko|o-ren|nanami|ting-?ting|mei-?jia|sin-?ji|xiaoxiao|xiaoyi|huihui|yaoyao|samantha|victoria|karen|moira|tessa|fiona|zira|ava|allison|susan|serena|sandy|shelley|grandma/i;
function ttsVoiceFor(id) {
  const all = (speechSynthesis.getVoices() || []).filter(v => (v.lang || '').toLowerCase().startsWith(({zh: 'zh', en: 'en', ja: 'ja'})[lang] || 'en'));
  if (!all.length) return null;
  const [sex] = TTS_PREF[id] || ['m'], rx = sex === 'f' ? FEM_RX : MALE_RX, pool = all.filter(v => rx.test(v.name));
  const list = pool.length ? pool : all, k = BOSS_IDS.indexOf(id) + 7;
  return list[k % list.length];
}
voiceSpeak = function (id, text) {
  if (!sound || voiceMode !== 'tts' || SPEED < 0.5 || !('speechSynthesis' in window)) return;
  try {
    const P = TTS_PREF[id] || TTS_PREF.p2, u = new SpeechSynthesisUtterance(text.replace(/[…]+/g, '，'));
    u.lang = {zh: 'zh-CN', en: 'en-US', ja: 'ja-JP'}[lang] || 'en-US'; const v = ttsVoiceFor(id); if (v) u.voice = v;
    u.pitch = P[1]; u.rate = P[2]; u.volume = 0.95;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
};
if ('speechSynthesis' in window) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) {}

/* ===== QTE mini-games: a shared finish over every game — vignette, grain, inner frame, a proper ready/go, hit flashes,
   sparks, a little shake on mistakes, and a stamp for the result ===== */
let MGJ = null;
function mgJuice(ok) {
  const M = window.__mg; if (!M || !M.g) return; const g = M.g;
  g.fl = {ok, t: g.e}; if (!ok) g.shk = g.e;
  const x = g.hitX !== undefined ? g.hitX : 150, y = g.hitY !== undefined ? g.hitY : 100;
  (g.parts = g.parts || []);
  for (let i = 0; i < (ok ? 16 : 10); i++) { const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * (ok ? 140 : 90); g.parts.push({x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (ok ? 40 : 0), life: 0.45 + Math.random() * 0.3, t: 0, ok, sz: 1 + Math.random() * 2}); }
}
function mgShake(g) { if (g.shk === undefined || g.e - g.shk > 220) return null; const k = 1 - (g.e - g.shk) / 220; return [(Math.random() - 0.5) * 8 * k, (Math.random() - 0.5) * 6 * k]; }
function mgPost(g, c, dt) {
  if (!MGJ || MGJ.c !== c) {
    const n = document.createElement('canvas'); n.width = n.height = 64; const x = n.getContext('2d'), d = x.createImageData(64, 64);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 18; }
    x.putImageData(d, 0, 0); MGJ = {c, grain: c.createPattern(n, 'repeat')};
  }
  /* sparks */
  if (g.parts && g.parts.length) {
    const s = (dt || 16) / 1000;
    g.parts = g.parts.filter(p => (p.t += s) < p.life);
    for (const p of g.parts) { p.x += p.vx * s; p.y += p.vy * s; p.vy += 260 * s; p.vx *= 0.97; const k = 1 - p.t / p.life; c.globalAlpha = k; c.fillStyle = p.ok ? `hsl(${42 + Math.random() * 12},100%,${62 + k * 20}%)` : `hsl(0,90%,${50 + k * 15}%)`; c.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
    c.globalAlpha = 1;
  }
  /* hit flash */
  if (g.fl && g.e - g.fl.t < 260) { const k = 1 - (g.e - g.fl.t) / 260; c.fillStyle = g.fl.ok ? `rgba(255,214,110,${0.16 * k})` : `rgba(229,56,59,${0.3 * k})`; c.fillRect(0, 0, MGW, MGH); }
  /* vignette, grain, inner frame */
  const vg = c.createRadialGradient(150, 100, 70, 150, 100, 190); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, MGW, MGH);
  if (!LOWPOWER) { c.save(); c.globalCompositeOperation = 'overlay'; c.translate(Math.random() * 64 | 0, Math.random() * 64 | 0); c.fillStyle = MGJ.grain; c.fillRect(-64, -64, MGW + 64, MGH + 64); c.restore(); }
  c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1; c.strokeRect(3.5, 3.5, MGW - 7, MGH - 7);
  /* ready → go */
  if (g.e < 0) {
    c.fillStyle = 'rgba(6,4,4,.62)'; c.fillRect(0, 0, MGW, MGH);
    const p = 1 + 0.06 * Math.sin(performance.now() / 120);
    c.save(); c.translate(150, 96); c.scale(p, p); mgTx(c, t('mg_ready'), 0, 0, 30, '#ffd36b', 'center', 900); c.restore();
    c.strokeStyle = 'rgba(255,211,107,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(150, 96, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, 1 + g.e / 900)); c.stroke();
  } else if (g.e < 420 && !g.ended) { const k = g.e / 420; c.globalAlpha = 1 - k; c.save(); c.translate(150, 96); c.scale(1 + k * 0.8, 1 + k * 0.8); mgTx(c, t('mg_go'), 0, 0, 34, '#fff3d6', 'center', 900); c.restore(); c.globalAlpha = 1; }
  /* the result stamp */
  if (g.ended && g.res) {
    const k = Math.min(1, (g.e - g.endE) / 180), s = 1.6 - 0.6 * k, txt = g.res === 'perfect' ? t('mg_nice') : g.res === 'fail' ? t('mg_fail2') : t('mg_ok2'), col = g.res === 'perfect' ? '#ffd36b' : g.res === 'fail' ? '#ff6b6b' : '#9ff0bf';
    c.fillStyle = `rgba(0,0,0,${0.35 * k})`; c.fillRect(0, 0, MGW, MGH);
    c.save(); c.globalAlpha = k; c.translate(150, 100); c.rotate(-0.12); c.scale(s, s);
    c.strokeStyle = col; c.lineWidth = 3; mgRR(c, -70, -24, 140, 48, 8); c.stroke();
    mgTx(c, txt, 0, 1, 28, col, 'center', 900); c.restore(); c.globalAlpha = 1;
  }
}
/* a hooded figure for the dodge games (instead of an emoji or a stick figure) */
function mgPerson(c, x, foot, H, o = {}) {
  const duck = o.duck, h = duck ? H * 1.0 : H, w = h * 0.42, top = foot - h, hurt = o.hurt, sx = hurt ? (Math.random() - 0.5) * 3 : 0;
  c.save(); c.translate(x + sx, 0);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, foot + 1, w * 0.7, 3, 0, 0, 7); c.fill();
  const g1 = c.createLinearGradient(-w / 2, 0, w / 2, 0); g1.addColorStop(0, hurt ? '#5a1414' : '#2a1d26'); g1.addColorStop(0.5, hurt ? '#a02a2a' : '#4b3542'); g1.addColorStop(1, hurt ? '#4a1010' : '#1c141a');
  c.fillStyle = g1; c.beginPath(); c.moveTo(-w * 0.5, foot); c.lineTo(-w * 0.32, top + h * 0.36); c.quadraticCurveTo(0, top + h * 0.28, w * 0.32, top + h * 0.36); c.lineTo(w * 0.5, foot); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, top + h * 0.4); c.lineTo(0, foot - 2); c.stroke();
  const hr = h * 0.17, hy = top + hr * 1.05;
  const g2 = c.createRadialGradient(-hr * 0.3, hy - hr * 0.3, hr * 0.2, 0, hy, hr * 1.3); g2.addColorStop(0, hurt ? '#b03030' : '#5a4252'); g2.addColorStop(1, hurt ? '#3a0c0c' : '#1a1218');
  c.fillStyle = g2; c.beginPath(); c.arc(0, hy, hr * 1.15, Math.PI, 0); c.lineTo(hr * 1.15, hy + hr * 0.9); c.lineTo(-hr * 1.15, hy + hr * 0.9); c.closePath(); c.fill();
  c.fillStyle = '#07050a'; c.beginPath(); c.ellipse((o.face || 0) * hr * 0.2, hy + hr * 0.2, hr * 0.72, hr * 0.62, 0, 0, 7); c.fill();
  c.fillStyle = hurt ? '#ffb0b0' : '#ffe9b8'; const ex = (o.face || o.look || 0) * hr * 0.25;
  for (const s of [-1, 1]) { c.beginPath(); c.arc(ex + s * hr * 0.28, hy + hr * 0.15, Math.max(0.9, hr * 0.11), 0, 7); c.fill(); }
  c.restore();
}
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('.qte .qhd small'); if (s) s.classList.toggle('open'); });
/* the collector's reaching arm: a velvet sleeve with a lace cuff and a long-fingered grey hand */
function mgClaw(c, ex, ey, x, y, hit) {
  const a = Math.atan2(y - ey, x - ex), L = Math.hypot(x - ex, y - ey);
  c.save(); c.translate(ex, ey); c.rotate(a);
  const sg = c.createLinearGradient(0, -9, 0, 9); sg.addColorStop(0, '#2a1838'); sg.addColorStop(0.5, '#4d2f63'); sg.addColorStop(1, '#1c1026');
  c.fillStyle = sg; c.beginPath(); c.moveTo(0, -11); c.lineTo(L - 22, -8); c.lineTo(L - 22, 8); c.lineTo(0, 11); c.closePath(); c.fill();
  c.fillStyle = '#d9cfbf'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(L - 21, i * 2.6, 2.2, 0, 7); c.fill(); }
  c.fillStyle = '#c9a54a'; c.fillRect(L - 26, -8.5, 2.5, 17);
  const hg = c.createLinearGradient(L - 20, 0, L + 6, 0); hg.addColorStop(0, hit ? '#a04848' : '#8a8494'); hg.addColorStop(1, hit ? '#e07a7a' : '#bdb6c6');
  c.fillStyle = hg; c.beginPath(); c.ellipse(L - 12, 0, 9, 7, 0, 0, 7); c.fill();
  c.strokeStyle = hg; c.lineCap = 'round';
  [[-5, -0.35, 15], [-1.8, -0.1, 18], [1.8, 0.1, 17], [5, 0.35, 13]].forEach(([oy, ang, len]) => {
    const bx = L - 5, by = oy, mx = bx + Math.cos(ang) * len * 0.55, my = by + Math.sin(ang) * len * 0.55, tx = mx + Math.cos(ang + 0.35) * len * 0.5, ty = my + Math.sin(ang + 0.35) * len * 0.5;
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(bx, by); c.lineTo(mx, my); c.lineTo(tx, ty); c.stroke();
    c.fillStyle = '#2a2230'; c.beginPath(); c.arc(tx, ty, 1.1, 0, 7); c.fill();
  });
  c.lineWidth = 3; c.beginPath(); c.moveTo(L - 16, -6); c.quadraticCurveTo(L - 8, -14, L - 2, -12); c.stroke();
  c.restore();
}

/* ===== recorded voice packs: real spoken lines, one audio sprite per demon and language (vo/<lang>/<id>.mp3 + vo/<lang>/index.json),
   played through a speech-friendly effect chain per demon. A line plays when its text matches a clip exactly; otherwise the
   synthesized voice or the system voice is used as before ===== */
const VO_FX = {
  butcher:   {gain: 0.62, rate: 0.93, drive: 2.2, low: 5, lp: 6000, rev: 0.14},
  gambler:   {gain: 1.0, rate: 1.04, nasal: 4, slap: 0.07, lp: 9000, rev: 0.16},
  doctor:    {gain: 1.75, rate: 0.97, hp: 320, lp: 2600, mask: 1, rev: 0.4, breath: 0.035},
  tactician: {gain: 1.1, rate: 1.0, ring: 34, ringMix: 0.4, crush: 1, lp: 7000, rev: 0.08},
  digger:    {gain: 0.9, rate: 0.9, echo: 0.19, echoFb: 0.32, low: 4, lp: 3800, rev: 0.45},
  collector: {gain: 1.2, rate: 1.0, chorus: 1, lp: 8000, rev: 0.24},
  dealer:    {gain: 1.1, rate: 0.98, low: 2, lp: 9000, rev: 0.2},
  mimic:     {gain: 1.0, rate: 1.0, double: 1.12, flange: 1, lp: 9000, rev: 0.28},
  pale:      {gain: 1.1, rate: 0.95, chorus: 3, hp: 220, lp: 7000, rev: 0.72},
  p2:        {rate: 1, lp: 9000, rev: 0.15}
};
const VO = {idx: {}, buf: {}, load: {}, until: 0, last: null, src: null};
function voIndex(L) {
  if (VO.idx[L] !== undefined) return VO.idx[L];
  VO.idx[L] = null;
  if (typeof fetch !== 'function' || location.protocol === 'file:' && !window.__VO_FILE) return null;
  fetch(`vo/${L}/index.json`, {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).then(j => { VO.idx[L] = j || false; }).catch(() => { VO.idx[L] = false; });
  return null;
}
function voPrefetch(id) {
  const L = lang, I = VO.idx[L]; if (!I || !I[id] || !actx) return;
  const k = L + '/' + id; if (VO.buf[k] || VO.load[k]) return;
  VO.load[k] = fetch(`vo/${L}/${id}.mp3`).then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => actx.decodeAudioData(a, res, rej))).then(b => {
    VO.buf[k] = b; const keys = Object.keys(VO.buf); if (keys.length > 3) delete VO.buf[keys[0]];
  }).catch(() => {}).finally(() => { delete VO.load[k]; });
}
function voClip(id, text) {
  const I = VO.idx[lang]; if (!I || !I[id]) return null;
  const c = Array.isArray(I[id]) && I[id].find(x => x[0] === text); if (!c) return null;
  const b = VO.buf[lang + '/' + id]; return b ? [b, c[1], c[2]] : null;
}
const VOC = {};
function voChain(id) {
  const F = VO_FX[id] || VO_FX.p2;
  if (VOC[id] && VOC[id].ctx === actx) return VOC[id];
  const B = sfxBus(), inp = actx.createGain(), out = actx.createGain(); out.gain.value = 1.1 * (F.gain || 1);
  let n = inp; const mk = (type, f, q, g) => { const b = actx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; if (g !== undefined) b.gain.value = g; return b; };
  const chain = node => { n.connect(node); n = node; };
  if (F.hp) chain(mk('highpass', F.hp, 0.7));
  if (F.low) chain(mk('lowshelf', 220, 0, F.low));
  if (F.nasal) chain(mk('peaking', 1800, 3, F.nasal));
  if (F.mask) { chain(mk('peaking', 1100, 1.5, 5)); chain(mk('peaking', 3200, 2, -6)); }
  if (F.drive) { const ws = actx.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cu[i] = Math.tanh(x * F.drive) / Math.tanh(F.drive); } ws.curve = cu; ws.oversample = '2x'; chain(ws); }
  if (F.crush) { const ws = actx.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cu[i] = Math.round(x * 14) / 14; } ws.curve = cu; const dry = actx.createGain(), wet = actx.createGain(), m = actx.createGain(); dry.gain.value = 0.65; wet.gain.value = 0.35; n.connect(dry); n.connect(ws); ws.connect(wet); dry.connect(m); wet.connect(m); n = m; }
  if (F.ring) { const rg = actx.createGain(); rg.gain.value = 0; const lfo = actx.createOscillator(); lfo.frequency.value = F.ring; lfo.connect(rg.gain); lfo.start(); const dry = actx.createGain(), wet = actx.createGain(), m = actx.createGain(); dry.gain.value = 1 - F.ringMix; wet.gain.value = F.ringMix * 1.6; n.connect(dry); n.connect(rg); rg.connect(wet); dry.connect(m); wet.connect(m); n = m; }
  const delays = (cnt, base, depth, rate, wet) => { const m = actx.createGain(); n.connect(m); for (let k = 0; k < cnt; k++) { const d = actx.createDelay(0.05), lfo = actx.createOscillator(), lg = actx.createGain(), g = actx.createGain(); d.delayTime.value = base + k * 0.006; lfo.frequency.value = rate * (1 + k * 0.37); lg.gain.value = depth; lfo.connect(lg); lg.connect(d.delayTime); lfo.start(); g.gain.value = wet; n.connect(d); d.connect(g); g.connect(m); } n = m; };
  if (F.chorus) delays(F.chorus, 0.014, 0.0025, 0.9, 0.5);
  if (F.flange) delays(1, 0.003, 0.0022, 0.35, 0.6);
  chain(mk('lowpass', F.lp, 0.6));
  if (F.slap) { const d = actx.createDelay(0.3), g = actx.createGain(); d.delayTime.value = F.slap; g.gain.value = 0.22; n.connect(d); d.connect(g); g.connect(out); }
  if (F.echo) { const d = actx.createDelay(1), fb = actx.createGain(), g = actx.createGain(); d.delayTime.value = F.echo; fb.gain.value = F.echoFb; g.gain.value = 0.5; n.connect(d); d.connect(fb); fb.connect(d); d.connect(g); g.connect(out); }
  n.connect(out); out.connect(B.dry);
  const send = actx.createGain(); send.gain.value = F.rev; out.connect(send); send.connect(B.conv);
  return VOC[id] = {ctx: actx, inp, F};
}
function voPlay(id, text) {
  if (!sound || !actx || voiceMode === 'off' || SPEED < 0.5) return false;
  const c = voClip(id, text); if (!c) return false;
  try {
    const [buf, a, b] = c, C = voChain(id), F = C.F, t0 = actx.currentTime + 0.01, dur = b - a, LG = ((VO.idx[lang] || {})._gain || {})[id] || 1;
    if (VO.src) try { VO.src.forEach(s => s.stop()); } catch (e) {}
    const play = (rate, gain, delay) => { const s = actx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const g = actx.createGain(); g.gain.setValueAtTime(0, t0 + delay); g.gain.linearRampToValueAtTime(gain, t0 + delay + 0.01); g.gain.setValueAtTime(gain, t0 + delay + dur / rate - 0.03); g.gain.linearRampToValueAtTime(0, t0 + delay + dur / rate); s.connect(g); g.connect(C.inp); s.start(t0 + delay, a, dur); return s; };
    const srcs = [play(F.rate, LG, 0)];
    if (F.double) srcs.push(play(F.rate * F.double, 0.45 * LG, 0.025));
    if (F.breath) { const nb = actx.createBufferSource(); nb.buffer = sfxBus().nb; nb.loop = true; const g = actx.createGain(); g.gain.value = F.breath; const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.8; nb.connect(bp); bp.connect(g); g.connect(C.inp); nb.start(t0); nb.stop(t0 + dur / F.rate); srcs.push(nb); }
    VO.src = srcs; VO.until = performance.now() + (dur / F.rate) * 1000 + 80;
    if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {}
    return true;
  } catch (e) { return false; }
}
/* hooks: remember the line a demon is about to say; its first typed character starts the recording and mutes the babble */
const _bossLine48 = bossLine;
bossLine = function (ev) { const l = _bossLine48(ev); if (l && S && S.boss) VO.last = {id: S.boss.id, line: l}; return l; };
const _voiceBlip48 = voiceBlip;
voiceBlip = function (id, ch, i) {
  if (i === 0 && VO.last && VO.last.id === id && [...VO.last.line][0] === ch && voPlay(id, VO.last.line)) { VO.last = null; return; }
  if (performance.now() < VO.until) return;
  _voiceBlip48(id, ch, i);
};
const _voiceSpeak48 = voiceSpeak;
voiceSpeak = function (id, text) { if (voPlay(id, text)) return; _voiceSpeak48(id, text); };
/* fetch the index for the current language at start and the demon's clips as soon as it is chosen */
voIndex(lang);
const _setBoss48 = setBoss;
setBoss = function (...a) { const r = _setBoss48.apply(this, a); try { voIndex(lang); if (typeof a[0] === "string") voPrefetch(a[0]); } catch (e) {} return r; };
setInterval(() => { try { voIndex(lang); if (S && S.boss && actx) voPrefetch(S.boss.id); } catch (e) {} }, 1500);
