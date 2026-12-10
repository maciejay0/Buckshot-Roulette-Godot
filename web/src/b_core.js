let lang = store.get('br_lang', (() => { const n = (navigator.language || 'zh').toLowerCase(); return n.startsWith('ja') ? 'ja' : n.startsWith('zh') ? 'zh' : 'en'; })());
let sound = store.get('br_sound', true);
let ach = store.get('br_ach_v18', []);
let menuDiff = store.get('br_diff', 'normal');
let menuTwisted = false;
let S = null, gen = 0, sel = null, pendingTalent = null;
let prevHp = null, prevHand = null;

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weighted(list) { let s = list.reduce((x, e) => x + e[1], 0), r = Math.random() * s; for (const e of list) { r -= e[1]; if (r < 0) return e[0]; } return list[0][0]; }
/* zero-delay scheduler for headless bot runs (avoids the browser's 4 ms setTimeout clamp) */
const FASTQ = []; let fastCh = null;
function fastTimeout(fn) {
  if (!fastCh) { fastCh = new MessageChannel(); fastCh.port1.onmessage = () => { const f = FASTQ.shift(); if (f) f(); }; }
  FASTQ.push(fn); fastCh.port2.postMessage(0);
}
const sched = (fn, ms) => (SPEED === 0 ? fastTimeout(fn) : setTimeout(fn, ms));
function later(fn, ms) { const g = gen; sched(() => { if (g === gen) fn(); }, ms * SPEED); }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const D = ms => RM ? 1 : ms * SPEED;
function anim(el, kf, ms, opt) {
  if (!el || !el.animate) return null;
  try { return el.animate(kf, Object.assign({duration: D(ms), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'}, opt || {})); } catch (e) { return null; }
}
function retrigger(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

function t(key, p) {
  let s = TEXT[lang][key]; if (s === undefined) s = TEXT.zh[key]; if (s === undefined) return key;
  if (p) for (const k in p) s = s.split('{' + k + '}').join(resolve(p[k]));
  return s;
}
function resolve(v) {
  if (typeof v !== 'string') return v;
  if (v[0] === '@') return nameOf(+v.slice(1));
  if (v[0] === '#') return t('i_' + v.slice(1));
  if (v[0] === '$') return t(v.slice(1));
  return v;
}
function nameOf(pid) {
  if (!S) return '';
  if (S.mode === 'pvp') return t('p' + pid);
  return pid === 1 ? t('you') : t('b_' + S.boss.id);
}

/* ---------- audio ---------- */
let actx = null;
function audioInit() { if (!sound) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} }
function noise(len, type, freq, gain, pow, at) {
  const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * len), actx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, pow);
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
  s.buffer = buf; f.type = type; f.frequency.value = freq; g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(actx.destination); s.start(at || actx.currentTime);
}
function tone(at, freq, d, ty, vol, to) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = ty; o.frequency.setValueAtTime(freq, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + d);
  o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + d + 0.03);
}
let LOWPOWER = store.get('br_lowpower', false);
const HTML_LANG = {zh: 'zh-CN', en: 'en', ja: 'ja'};
let voiceMode = store.get('br_voice', 'blip');
function voiceBlip(id, ch, i) {
  if (!sound || !actx || SPEED < 0.5 || voiceMode !== 'blip') return;
  if (/[\s，。、！？…,.!?—「」：:'"()（）]/.test(ch)) return;
  try {
    const V = VOICE[id] || VOICE.dealer, t0 = actx.currentTime, c = ch.charCodeAt(0);
    const f = V.f * (1 + ((c % 9) / 9 - 0.5) * V.jit);
    tone(t0, f, 0.075, V.ty, V.v, f * (0.82 + (i % 3) * 0.12));
    if (V.grit) noise(0.05, 'bandpass', 700 + (c % 5) * 120, 0.1, 1, t0);
  } catch (e) {}
}
function voiceSpeak(id, text) {
  if (!sound || voiceMode !== 'tts' || SPEED < 0.5 || !('speechSynthesis' in window)) return;
  try {
    const V = VOICE[id] || VOICE.dealer, u = new SpeechSynthesisUtterance(text);
    u.lang = {zh: 'zh-CN', en: 'en-US', ja: 'ja-JP'}[lang] || 'en-US'; u.pitch = V.pitch; u.rate = V.rate; u.volume = 0.9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}
function sfx(kind) {
  if (!sound || !actx || SPEED < 0.5) return;
  try {
    const t0 = actx.currentTime;
    switch (kind) {
      case 'bang':
        noise(0.05, 'highpass', 2500, 1.1, 1, t0);
        noise(0.9, 'lowpass', 1100, 1.0, 2.6, t0);
        tone(t0, 110, 0.45, 'sine', 0.9, 28);
        noise(0.5, 'lowpass', 450, 0.28, 2, t0 + 0.16);
        return;
      case 'click': tone(t0, 2600, 0.015, 'square', 0.25); tone(t0 + 0.025, 900, 0.05, 'triangle', 0.25); return;
      case 'heart': tone(t0, 62, 0.14, 'sine', 0.7, 40); tone(t0 + 0.2, 55, 0.16, 'sine', 0.55, 35); return;
      case 'impact': tone(t0, 160, 0.25, 'sawtooth', 0.22, 45); noise(0.15, 'lowpass', 700, 0.4, 2, t0); return;
      case 'enrage': noise(1.1, 'lowpass', 240, 1.3, 1.4, t0); return;
      case 'shuffle': noise(0.12, 'lowpass', 3200, 0.25, 2, t0); return;
      case 'item': tone(t0, 640, 0.09, 'triangle', 0.22); return;
      case 'clink': tone(t0, 2100, 0.05, 'triangle', 0.22); return;
      case 'cock': tone(t0, 900, 0.04, 'square', 0.22); tone(t0 + 0.12, 630, 0.04, 'square', 0.22); return;
      case 'hurt': tone(t0, 200, 0.28, 'sawtooth', 0.2, 35); return;
      case 'win': tone(t0, 660, 0.5, 'triangle', 0.22, 1320); return;
      case 'deal': tone(t0, 110, 0.4, 'sawtooth', 0.2, 35); return;
      case 'thud': tone(t0, 70, 0.45, 'sine', 0.6, 35); return;
      case 'tick': tone(t0, 1200, 0.03, 'square', 0.2); return;
      case 'relic': tone(t0, 523, 0.18, 'triangle', 0.2); tone(t0 + 0.09, 784, 0.25, 'triangle', 0.2); tone(t0 + 0.18, 1046, 0.35, 'triangle', 0.2); return;
      case 'fizzle': tone(t0, 300, 0.35, 'square', 0.12, 60); noise(0.3, 'highpass', 3000, 0.15, 1, t0); return;
      case 'gulp': for (let i = 0; i < 3; i++) tone(t0 + i * 0.14, 180, 0.09, 'sine', 0.35, 90); return;
      case 'saw': for (let i = 0; i < 6; i++) noise(0.1, 'bandpass', 2400 + (i % 2) * 900, 0.5, 1, t0 + i * 0.13); return;
      case 'inhale': noise(0.6, 'bandpass', 900, 0.25, 0.5, t0); return;
      case 'clank': tone(t0, 1800, 0.18, 'triangle', 0.25, 1200); tone(t0 + 0.02, 2600, 0.12, 'square', 0.08); return;
      case 'zap': tone(t0, 200, 0.5, 'sawtooth', 0.15, 1800); return;
      case 'ring': for (let i = 0; i < 4; i++) tone(t0 + i * 0.09, i % 2 ? 1320 : 1760, 0.07, 'square', 0.1); return;
      case 'rattle': for (let i = 0; i < 8; i++) noise(0.03, 'highpass', 4000, 0.3, 1, t0 + i * 0.05); return;
      case 'static': noise(0.8, 'highpass', 1500, 0.3, 0.3, t0); return;
      case 'forge': noise(0.5, 'lowpass', 600, 0.6, 1.5, t0); tone(t0 + 0.25, 880, 0.3, 'triangle', 0.18, 1320); return;
      case 'coin': tone(t0, 1568, 0.08, 'square', 0.12); tone(t0 + 0.08, 2093, 0.2, 'square', 0.12); return;
      case 'shimmer': for (let i = 0; i < 5; i++) tone(t0 + i * 0.06, 1200 + i * 300, 0.25, 'sine', 0.08); return;
      default: if (typeof sfx2 === 'function') sfx2(kind, t0);
    }
  } catch (e) {}
}
function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

/* ---------- particles ---------- */
const PF = {cv: $('pfx'), ctx: null, list: [], run: false, w: 0, h: 0, last: 0};
PF.ctx = PF.cv.getContext('2d');
function pfResize() {
  const a = $('app'), dpr = Math.min(2, window.devicePixelRatio || 1);
  PF.w = a.clientWidth; PF.h = a.clientHeight;
  PF.cv.width = Math.round(PF.w * dpr); PF.cv.height = Math.round(PF.h * dpr);
  PF.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
new ResizeObserver(pfResize).observe($('app'));
const FXON = () => SPEED >= 0.5 && !RM;
let FLASH_HUE = [25, 55];
function pf(p) {
  if (!FXON()) return;
  PF.list.push(Object.assign({t: 0, drag: 0, g: 0, vx: 0, vy: 0, rot: 0, vr: 0, delay: 0}, p));
  if (!PF.run) { PF.run = true; PF.last = performance.now(); requestAnimationFrame(pfLoop); }
}
function pfLoop(now) {
  const dt = Math.min(0.04, (now - PF.last) / 1000) / (window.__PFSLOW || 1), c = PF.ctx; PF.last = now;
  c.clearRect(0, 0, PF.w, PF.h);
  PF.list = PF.list.filter(p => {
    if (p.delay > 0) { p.delay -= dt; return true; }
    p.t += dt; if (p.t >= p.life) { if (p.onEnd) p.onEnd(p); return false; }
    const k = p.t / p.life;
    p.vx *= Math.max(0, 1 - p.drag * dt); p.vy = p.vy * Math.max(0, 1 - p.drag * dt) + p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    switch (p.type) {
      case 'spark': {
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = `hsla(${p.hue},100%,${70 - k * 25}%,${1 - k})`; c.lineWidth = p.size * (1 - k * 0.7); c.lineCap = 'round';
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028); c.stroke(); break;
      }
      case 'pellet': {
        c.globalCompositeOperation = 'lighter';
        const gr = c.createLinearGradient(p.x, p.y, p.x - p.vx * 0.08, p.y - p.vy * 0.08);
        gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
        c.strokeStyle = gr; c.lineWidth = 3.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08); c.stroke(); break;
      }
      case 'smoke': {
        c.globalCompositeOperation = 'source-over';
        const r = p.size * (1 + k * p.grow), a = p.alpha * (1 - k) * Math.min(1, k * 6);
        const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        gr.addColorStop(0, `rgba(${p.tint},${a})`); gr.addColorStop(1, `rgba(${p.tint},0)`);
        c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill(); break;
      }
      case 'flash': {
        c.globalCompositeOperation = 'lighter';
        const r = p.size * (0.5 + k * 0.9), a = (1 - k) * (1 - k);
        const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        gr.addColorStop(0, `rgba(255,255,240,${a})`); gr.addColorStop(0.25, `rgba(255,220,120,${a * 0.9})`);
        gr.addColorStop(0.6, `rgba(255,110,20,${a * 0.5})`); gr.addColorStop(1, 'rgba(255,60,0,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill(); break;
      }
      case 'star': {
        c.globalCompositeOperation = 'lighter';
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = `rgba(255,236,170,${(1 - k) * 0.95})`;
        const L = p.size * (1 - k * 0.4), W = p.size * 0.12;
        for (let i = 0; i < p.n; i++) { c.rotate(Math.PI * 2 / p.n); c.beginPath(); c.moveTo(0, -W); c.lineTo(L * (i % 2 ? 0.6 : 1), 0); c.lineTo(0, W); c.fill(); }
        c.restore(); break;
      }
      case 'ring': {
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = `rgba(${p.tint},${(1 - k) * 0.8})`; c.lineWidth = 3 * (1 - k) + 0.5;
        c.beginPath(); c.arc(p.x, p.y, p.size * (0.2 + k), 0, Math.PI * 2); c.stroke(); break;
      }
      case 'glyph': {
        c.globalCompositeOperation = 'source-over';
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.max(0, 1 - k) * Math.min(1, k * 8);
        const sz = p.size * (0.6 + Math.min(1, k * 4) * 0.5); c.font = `${sz}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`;
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = p.color || '#fff'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
        c.fillText(p.ch, 0, 0); c.restore(); c.globalAlpha = 1; break;
      }
      case 'chip': {
        c.globalCompositeOperation = 'source-over';
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color; c.globalAlpha = 1 - k;
        c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); c.globalAlpha = 1; break;
      }
    }
    return true;
  });
  c.globalCompositeOperation = 'source-over';
  if (PF.list.length) requestAnimationFrame(pfLoop); else { PF.run = false; c.clearRect(0, 0, PF.w, PF.h); }
}
function rel(el) { const a = $('app').getBoundingClientRect(), r = el.getBoundingClientRect(); return {x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height}; }
function muzzleBurst(x, y, ang, power) {
  const radial = ang === null || ang === undefined;
  pf({type: 'flash', x, y, size: (radial ? 230 : 150) + power * 30, life: radial ? 0.26 : 0.2});
  if (!radial) for (let j = 1; j <= 3; j++) pf({type: 'flash', x: x + Math.cos(ang) * j * 30, y: y + Math.sin(ang) * j * 30, size: 110 - j * 22 + power * 10, life: 0.12 + j * 0.02});
  pf({type: 'star', x, y, size: (radial ? 170 : 110) + power * 18, n: 10, rot: Math.random() * 3, life: 0.13});
  pf({type: 'ring', x, y, size: (radial ? 260 : 150) + power * 35, tint: '255,220,160', life: 0.42});
  for (let i = 0; i < 40 + power * 8; i++) {
    const a = radial ? Math.random() * Math.PI * 2 : ang + (Math.random() - 0.5) * 1.1, sp = 450 + Math.random() * 1100;
    pf({type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 900, drag: 2.2, life: 0.2 + Math.random() * 0.35, size: 2 + Math.random() * 2.8, hue: FLASH_HUE[0] + Math.random() * (FLASH_HUE[1] - FLASH_HUE[0])});
  }
  for (let i = 0; i < 10; i++) {
    const a = radial ? Math.random() * Math.PI * 2 : ang + (Math.random() - 0.5) * 1.6, sp = 30 + Math.random() * 130;
    pf({type: 'smoke', x: x + (Math.random() - 0.5) * 14, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, drag: 1.4, life: 0.9 + Math.random() * 0.9, size: 12 + Math.random() * 12, grow: 3, alpha: 0.32, tint: '150,145,140', delay: 0.03});
  }
}
function pellets(x, y, tx, ty, n, onHit) {
  const travel = 0.11;
  for (let i = 0; i < n; i++) {
    const ex = tx + (Math.random() - 0.5) * 120, ey = ty + (Math.random() - 0.5) * 36;
    pf({type: 'pellet', x, y, vx: (ex - x) / travel, vy: (ey - y) / travel, life: travel, delay: Math.random() * 0.025,
      onEnd: p => { for (let j = 0; j < 3; j++) { const a = Math.random() * Math.PI * 2, sp = 100 + Math.random() * 260; pf({type: 'spark', x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 600, drag: 3, life: 0.2 + Math.random() * 0.2, size: 1.6, hue: 15 + Math.random() * 25}); } }});
  }
  if (onHit) setTimeout(onHit, travel * 1000 + 20);
}
function impactAt(x, y, power) {
  pf({type: 'flash', x, y, size: 120 + power * 25, life: 0.24});
  pf({type: 'ring', x, y, size: 120 + power * 25, tint: '255,80,60', life: 0.45});
  pf({type: 'ring', x, y, size: 70 + power * 15, tint: '255,255,255', life: 0.25});
  for (let i = 0; i < 28 + power * 8; i++) {
    const a = Math.random() * Math.PI * 2, sp = 150 + Math.random() * 520;
    pf({type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: 1100, drag: 2, life: 0.3 + Math.random() * 0.35, size: 1.6 + Math.random() * 2, hue: Math.random() * 30});
  }
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 320;
    pf({type: 'chip', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, g: 1300, drag: 1, life: 0.7 + Math.random() * 0.4, size: 4 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20, color: pick(['#3a3430', '#6b2222', '#b08d3c', '#2b2724'])});
  }
  for (let i = 0; i < 5; i++) pf({type: 'smoke', x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 40, drag: 1, life: 0.8 + Math.random() * 0.6, size: 12 + Math.random() * 10, grow: 2.5, alpha: 0.25, tint: '120,110,105'});
}
function blankPuff(x, y, dy) {
  for (let i = 0; i < 4; i++) pf({type: 'smoke', x, y, vx: (Math.random() - 0.5) * 40, vy: dy * (20 + Math.random() * 40), drag: 1.5, life: 0.8 + Math.random() * 0.5, size: 7 + Math.random() * 6, grow: 2.2, alpha: 0.28, tint: '170,170,175'});
  for (let i = 0; i < 4; i++) { const a = (dy < 0 ? -Math.PI / 2 : Math.PI / 2) + (Math.random() - 0.5) * 0.8; pf({type: 'spark', x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, g: 400, drag: 4, life: 0.15, size: 1, hue: 40}); }
}

