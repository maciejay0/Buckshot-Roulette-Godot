/* ---------- v47: fate × demon combos, one event per duel and three new events, a calmer duel screen, route animations ---------- */

/* some fates make one demon far harder (russian roulette = one live shell and many blanks, which the digger turns into armor);
   such pairs are drawn less often. Weights multiply the demon's chance of being picked for stages 1–4 */
const FATE_BOSS_W = {russian: {digger: 0.15, butcher: 0.6}, blind: {gambler: 0.6}, glass: {butcher: 0.6}};
function pickOrder(fate) {
  const w = FATE_BOSS_W[fate] || {}, pool = BOSS_POOL.slice(), out = [];
  while (out.length < 4 && pool.length) { const k = weighted(pool.map(id => [id, w[id] === undefined ? 1 : w[id]])); out.push(k); pool.splice(pool.indexOf(k), 1); }
  return out;
}

/* ===== new events ===== */
/* bomb: a fuse of 3–5 turn changes each load; it goes off on whoever's turn it reaches (2 damage, armor first) */
const _startLoad47 = startLoad;
startLoad = function (...a) { const r = _startLoad47.apply(this, a); try { if (S && (ev('bomb'))) { S.bomb = 3 + rnd(3); S.bombLast = S.turn; addLog('log_bomb_set', {n: S.bomb}); render(); } else if (S) S.bomb = 0; } catch (e) {} return r; };
const _demonTurn47 = demonTurn;
demonTurn = function (pid) {
  if (S && S.bomb > 0 && S.bombLast !== pid && S.mag.length) {
    S.bombLast = pid; S.bomb--;
    if (S.bomb <= 0) {
      const d = hurt(pid, 2); addLog(d ? 'log_bomb_hit' : 'log_bomb_armor', {who: '@' + pid, n: d}); sfx('mg_slam'); SC.shake = Math.max(SC.shake || 0, 0.35);
      try { const p = toApp(pid === 1 ? [0, 0.9, 0.4] : [0, 1.3, -1.45]); if (p && FXON()) { pf({type: 'flash', x: p.x, y: p.y, size: 320, life: 0.4}); for (let i = 0; i < 30; i++) { const a = Math.random() * 7, s = 120 + Math.random() * 320; pf({type: 'spark', x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 400, drag: 2, life: 0.5, size: 2.6, hue: 20 + Math.random() * 30}); } } } catch (e) {}
      rescue(); render();
      if (S.hp[pid] <= 0) { render(); endDuel(); return true; }
    } else { sfx('tick'); render(); }
  } else if (S && S.bomb > 0) S.bombLast = pid;
  return _demonTurn47(pid);
};
/* thieves: a blank into yourself steals a random item from the other side. payback: whoever takes a live shell gets an item */
const _demonShot47 = demonShot;
demonShot = function (pid, target, live) {
  const r = _demonShot47(pid, target, live);
  try {
    const victim = target === 'self' ? pid : 3 - pid, op = 3 - pid;
    if (ev('thieves') && !live && target === 'self') {
      const has = ITEMS.filter(k => S.items[op][k] > 0);
      if (has.length) { const k = pick(has); S.items[op][k]--; if (!give(pid, k)) {} addLog('log_thieves', {who: '@' + pid, tg: '@' + op, it: '#' + k}); sfx('u_mirror'); }
    }
    if (ev('payback') && live && S.hp[victim] > 0) { const k = rollItem(victim); if (give(victim, k)) addLog('log_payback', {who: '@' + victim, it: '#' + k}); }
  } catch (e) {}
  return r;
};
/* the event pill shows the fuse */
const _render47 = render;
render = function (...a) {
  const r = _render47.apply(this, a);
  try { if (S && S.bomb > 0 && ev('bomb')) { const e = $('evt'); if (e) e.textContent = e.textContent.replace(/💣[^+]*/, `💣 ${t('ev_bomb')} · ${t('bomb_fuse', {n: S.bomb})} `); } } catch (e) {}
  return r;
};
const _eventFx47 = eventFx;
eventFx = function (e, L) {
  if (!['bomb', 'thieves', 'payback'].includes(e)) return _eventFx47(e, L);
  if (!FXON() || SPEED < 0.5) return;
  const mid = toApp([0, 0.76, -0.2]) || {x: (window.innerWidth || 360) / 2, y: 240};
  if (e === 'bomb') { pf({type: 'glyph', ch: '💣', x: mid.x, y: mid.y, size: 70, vr: 0, life: 1.4}); for (let i = 0; i < 12; i++) pf({type: 'spark', x: mid.x + 18, y: mid.y - 30, vx: (Math.random() - 0.5) * 80, vy: -60 - Math.random() * 80, g: 200, drag: 1, life: 0.6, size: 2, hue: 30}); }
  if (e === 'thieves') for (let i = 0; i < 3; i++) pf({type: 'glyph', ch: ['🦝', '🧤', '💰'][i], x: mid.x + (i - 1) * 60, y: mid.y, size: 44, vx: (i - 1) * 90, vy: -40, life: 1.2, delay: i * 0.12});
  if (e === 'payback') { pf({type: 'ring', x: mid.x, y: mid.y, size: 180, tint: '120,255,170', life: 0.8}); pf({type: 'glyph', ch: '🩹', x: mid.x, y: mid.y, size: 60, life: 1.2}); }
};
Object.assign(SFX2, {
  e_bomb: t => { for (let i = 0; i < 4; i++) sO(t + i * 0.18, 'square', 1500, 1500, 0.03, 0.12); sN(t + 0.7, 0.5, 'bandpass', 3000, 6000, 0.25, {q: 2}); },
  e_thieves: t => { sN(t, 0.18, 'bandpass', 900, 3000, 0.4, {q: 2}); for (let i = 0; i < 4; i++) sO(t + 0.15 + i * 0.05, 'triangle', 2600 + i * 200, 2600, 0.06, 0.1); },
  e_payback: t => { sO(t, 'sine', 110, 70, 0.25, 0.7); sO(t + 0.25, 'sine', 110, 70, 0.25, 0.7); sO(t + 0.5, 'triangle', 660, 660, 0.4, 0.15, {rev: 0.5}); }
});
SFX_TRIM.e_bomb = SFX_TRIM.e_thieves = SFX_TRIM.e_payback = 1.2;

/* ===== route animations: walking down a corridor to the chosen door ===== */
const NODE_LOOK = {
  battle: {c: '#d9a441', glyph: '⚔️', snd: 'mg_thud'}, elite: {c: '#e5383b', glyph: '💀', snd: 'mg_slam'},
  shop: {c: '#e9c46a', glyph: '🛒', snd: 'mg_coin'}, clinic: {c: '#52c47a', glyph: '✚', snd: 'mg_chime'}, mystery: {c: '#a47bff', glyph: '?', snd: 'mg_void'}
};
function routeCine(node, done) {
  if (BOT || SPEED < 0.5 || !FXON()) return done();
  const L = NODE_LOOK[node] || NODE_LOOK.battle;
  const el = document.createElement('div'); el.id = 'rcine'; el.style.setProperty('--nc', L.c);
  el.innerHTML = `<canvas></canvas><div class="rlab h">${esc(t('rn_' + node))}</div><div class="dskip">${t('skip')}</div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.width = Math.round(innerWidth * dpr), H = cv.height = Math.round(innerHeight * dpr), c = cv.getContext('2d');
  const D = 1700, t0 = performance.now(); let fin = false, steps = 0;
  const finish = () => { if (fin) return; fin = true; el.classList.add('out'); setTimeout(() => el.remove(), 350); done(); };
  el.onclick = finish;
  const lamp = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,210,150,${a})`); g.addColorStop(1, 'rgba(255,210,150,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const frame = now => {
    if (fin) return;
    const e = now - t0, k = Math.min(1, e / D), walk = 1 - Math.pow(1 - Math.min(1, e / (D * 0.78)), 2);
    const bob = Math.sin(e / 140) * 6 * dpr * (1 - k);
    if (Math.floor(e / 280) > steps && k < 0.78) { steps = Math.floor(e / 280); sfx('tick'); }
    c.fillStyle = '#050404'; c.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.46 + bob, vz = 0.12 + walk * 0.88;
    /* corridor: floor and walls converge on the door; lamps slide past */
    const dw = W * 0.16 * (0.5 + vz * 1.4), dh = dw * 2.1, dx = cx - dw / 2, dy = cy - dh * 0.55;
    c.fillStyle = '#120d0a'; c.beginPath(); c.moveTo(0, H); c.lineTo(dx, dy + dh); c.lineTo(dx + dw, dy + dh); c.lineTo(W, H); c.fill();
    c.fillStyle = '#0c0a09'; c.beginPath(); c.moveTo(0, 0); c.lineTo(dx, dy); c.lineTo(dx, dy + dh); c.lineTo(0, H); c.fill();
    c.beginPath(); c.moveTo(W, 0); c.lineTo(dx + dw, dy); c.lineTo(dx + dw, dy + dh); c.lineTo(W, H); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = dpr;
    for (let i = 0; i < 8; i++) { const f = ((i / 8 + walk * 1.6) % 1), z = Math.pow(f, 2.2); c.beginPath(); c.moveTo(dx + dw / 2 - (dx + dw / 2) * z, dy + dh + (H - dy - dh) * z); c.lineTo(dx + dw / 2 + (W - dx - dw / 2) * z, dy + dh + (H - dy - dh) * z); c.stroke(); }
    for (let i = 0; i < 3; i++) { const f = ((i / 3 + walk * 1.2) % 1), z = Math.pow(f, 2); for (const s of [-1, 1]) lamp(cx + s * (dw / 2 + (W / 2) * z), dy + (0 - dy) * z * 0.6 + dh * 0.15, (30 + 140 * z) * dpr, 0.18 + 0.3 * z); }
    /* the door: frame, sign glowing in the node's colour, opening into light at the end */
    const open = Math.max(0, (k - 0.72) / 0.28);
    c.fillStyle = '#2a1a10'; c.fillRect(dx - dw * 0.06, dy - dw * 0.06, dw * 1.12, dh + dw * 0.06);
    const g = c.createLinearGradient(0, dy, 0, dy + dh); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, L.c); c.fillStyle = g; c.globalAlpha = 0.15 + open * 0.85; c.fillRect(dx, dy, dw, dh); c.globalAlpha = 1;
    c.fillStyle = '#3a2416'; c.fillRect(dx, dy, dw * (1 - open), dh);
    c.font = `900 ${Math.round(dw * 0.42)}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = L.c; c.shadowBlur = 24 * dpr * (0.6 + 0.4 * Math.sin(e / 90)); c.fillStyle = L.c; c.fillText(L.glyph, cx, dy - dw * 0.38); c.shadowBlur = 0;
    if (open > 0) { c.globalAlpha = open * open; c.fillStyle = '#fff6e0'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (e >= D) { sfx(L.snd); return finish(); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
const _chooseRoute47 = chooseRoute;
chooseRoute = function (n, ...a) {
  if (!S || S.phase !== 'route') return _chooseRoute47(n, ...a);
  hide('ov-route'); routeCine(n, () => { if (S) _chooseRoute47(n, ...a); });
};
/* the clinic: a heartbeat line runs across the screen and a cross pulses while you are patched up */
function clinicFx() {
  if (BOT || SPEED < 0.5 || !FXON()) return;
  const el = document.createElement('div'); el.id = 'clinicfx';
  el.innerHTML = `<svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 50 L120 50 L135 50 L145 20 L158 85 L170 38 L180 50 L260 50 L272 50 L282 22 L294 82 L306 40 L316 50 L400 50"/></svg><b>✚</b>`;
  document.body.appendChild(el); sfx('mg_chime'); setTimeout(() => sfx('e_payback'), 300);
  setTimeout(() => el.remove(), 1700);
}
const _resolveEnc47 = resolveEnc;
resolveEnc = function (o) { const e = S && S.enc; const r = _resolveEnc47(o); if (e === 'clinic' && o !== 'leave') clinicFx(); return r; };

/* players who know the ropes don't need the hints under the two shoot buttons */
const _render47b = render;
render = function (...a) { const r = _render47b.apply(this, a); try { document.body.classList.toggle('vet', (stats.duels || 0) >= 5); } catch (e) {} return r; };

/* the line under the shells is news, not a fixture: it shows for a few seconds after something happens, then fades */
let INFO_LAST = '', INFO_T = null;
const _render47c = render;
render = function (...a) {
  const r = _render47c.apply(this, a);
  try { const el = $('info'), h = el.innerHTML; if (h !== INFO_LAST) { INFO_LAST = h; el.classList.remove('stale'); clearTimeout(INFO_T); INFO_T = setTimeout(() => el.classList.add('stale'), 4500); } } catch (e) {}
  return r;
};
