/* ---------- v34: QTE mini-games — every event and every demon attack is its own little game ---------- */
const MGW = 300, MGH = 200;
const MG = {};
const MG_IDS = ['catch', 'whack', 'lockpick', 'dodge', 'stack', 'simon', 'knives', 'cups', 'tug', 'chess', 'rhythm', 'slap', 'memory', 'balance'];
const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
const R01 = () => Math.random();
const isL = c => c === 'ArrowLeft' || c === 'KeyA', isR = c => c === 'ArrowRight' || c === 'KeyD';
const isU = c => c === 'ArrowUp' || c === 'KeyW', isD = c => c === 'ArrowDown' || c === 'KeyS';
const isSp = c => c === 'Space' || c === 'Enter' || c === 'NumpadEnter';
const GRID6 = {KeyQ: 1, KeyW: 2, KeyE: 3, KeyA: 4, KeyS: 5, KeyD: 6};
const key6 = c => digit(c) || GRID6[c] || 0;
function mgTone(f, d, ty, v) { if (!sound || !actx || SPEED < 0.5) return; try { tone(actx.currentTime, f, d || 0.08, ty || 'triangle', v || 0.2); } catch (e) {} }
let mgReact = null;
const mgOk = n => { mgTone(700 + n * 140, 0.07, 'triangle', 0.2); if (mgReact) mgReact(true); }, mgBad = () => { mgTone(150, 0.18, 'sawtooth', 0.18); if (mgReact) mgReact(false); };

/* drawing helpers (logical 300×200) */
function mgBg(c, a, b) { const g = c.createLinearGradient(0, 0, 0, MGH); g.addColorStop(0, a || '#1f1915'); g.addColorStop(1, b || '#0b0908'); c.fillStyle = g; c.fillRect(0, 0, MGW, MGH); }
function mgTx(c, s, x, y, sz, col, al, wt) { c.font = (wt || 700) + ' ' + sz + 'px system-ui,-apple-system,"Segoe UI",sans-serif'; c.fillStyle = col || '#eadfca'; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function mgEm(c, s, x, y, sz, rot) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot);
  c.font = sz + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore();
}
function mgRR(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function mgPop(g, s, x, y, col) { (g.pops = g.pops || []).push({s, x, y, col: col || '#ffd36b', t: g.e}); }
function mgPops(g, c) { if (!g.pops) return; g.pops = g.pops.filter(p => g.e - p.t < 650); for (const p of g.pops) { const k = (g.e - p.t) / 650; c.globalAlpha = 1 - k; mgTx(c, p.s, p.x, p.y - k * 22, 15, p.col); c.globalAlpha = 1; } }

/* runs one mini-game inside a QTE box; the host (qte) owns the timer bar and the result card */
function mgRun(id, h) {
  const G = MG[id], {w, bar, k, finish, alive, t0, isDone} = h;
  w.innerHTML = `<canvas class="qcv" width="${MGW * 2}" height="${MGH * 2}"></canvas>${G.btn ? `<button class="qbtn">${t(G.btn)}</button>` : ''}`;
  const cv = w.querySelector('canvas'), c = cv.getContext('2d');
  const g = {c, k, e: -1, held: new Set(), ended: false, pd: false, btnHeld: false, easy: qteMode === 'easy'};
  g.end = res => { if (g.ended) return; g.ended = true; g.res = res; g.endE = g.e; setTimeout(() => finish(res), G.endDelay || 420); };
  g.hL = () => g.held.has('ArrowLeft') || g.held.has('KeyA');
  g.hR = () => g.held.has('ArrowRight') || g.held.has('KeyD');
  g.hSp = () => g.held.has('Space') || g.held.has('Enter') || g.held.has('NumpadEnter');
  G.init(g); window.__mg = {id, g, G};
  const live = () => g.e >= 0 && !g.ended;
  const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * MGW, (ev.clientY - r.top) / r.height * MGH]; };
  cv.addEventListener('pointerdown', ev => { ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) {} g.pd = true; if (live() && G.down) G.down(g, ...pos(ev)); });
  cv.addEventListener('pointermove', ev => { if (live() && G.move) G.move(g, ...pos(ev), g.pd); });
  const up = ev => { g.pd = false; if (live() && G.up) G.up(g, ...pos(ev)); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const b = w.querySelector('.qbtn');
  if (b) {
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); g.btnHeld = true; b.classList.add('on'); try { b.setPointerCapture(ev.pointerId); } catch (e) {} if (live() && G.press) G.press(g); });
    const bu = () => { g.btnHeld = false; b.classList.remove('on'); };
    b.addEventListener('pointerup', bu); b.addEventListener('pointercancel', bu);
  }
  window.__qkey = (code, down, rep) => {
    if (down) g.held.add(code); else g.held.delete(code);
    if (live() && !rep && G.key) G.key(g, code, down);
    return true;
  };
  let last = performance.now();
  const loop = now => {
    if (!alive() || isDone()) { window.__qkey = null; return; }
    const dt = Math.min(50, now - last); last = now; g.e = now - t0;
    if (live()) { if (G.step) G.step(g, dt); if (!g.ended && g.e >= g.T) g.end(G.timeout ? G.timeout(g) : 'fail'); }
    bar.style.width = (100 * clampN(1 - Math.max(0, g.ended ? g.endE : g.e) / g.T, 0, 1)) + '%';
    c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, MGW, MGH);
    G.draw(g, c); mgPops(g, c);
    if (g.e < 0) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, 0, MGW, MGH); mgTx(c, t('mg_ready'), 150, 100, 30, '#ffd36b', 'center', 900); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* 1. catch the shells: move the tray */
MG.catch = {
  init(g) {
    const sk = Math.sqrt(g.k); g.x = 150; g.tw = clampN(60 * g.k, 46, 100); g.fall = 1450 * sk; g.gap = 780 * sk; g.n = 0;
    g.sh = [0, 1, 2].map(i => ({x: 40 + R01() * 220, vx: (R01() - 0.5) * 0.1 / sk, t0: 120 + i * g.gap, y: -14, st: 0, r: R01() * 6, live: R01() < 0.5}));
    g.T = 120 + 2 * g.gap + g.fall + 500;
  },
  step(g, dt) {
    const v = 0.36 * dt; if (g.hL()) g.x -= v; if (g.hR()) g.x += v; g.x = clampN(g.x, g.tw / 2, MGW - g.tw / 2);
    for (const s of g.sh) {
      if (s.st || g.e < s.t0) continue;
      const p = (g.e - s.t0) / g.fall; s.y = -14 + 200 * (0.35 * p + 0.65 * p * p); s.x += s.vx * dt; s.r += dt * 0.008;
      if (s.x < 10 || s.x > 290) { s.vx = -s.vx; s.x = clampN(s.x, 10, 290); }
      if (s.y >= 166 && s.y <= 186 && Math.abs(s.x - g.x) <= g.tw / 2 + 6) { s.st = 1; g.n++; mgOk(g.n); mgPop(g, '+1', s.x, 150); }
      else if (s.y > 206) { s.st = 2; mgBad(); }
    }
    if (g.sh.every(s => s.st)) g.end(this.res(g));
  },
  res: g => g.n === 3 ? 'perfect' : g.n === 2 ? 'good' : 'fail',
  timeout(g) { return this.res(g); },
  down(g, x) { g.x = x; }, move(g, x, y, dn) { if (dn) g.x = x; },
  draw(g, c) {
    mgBg(c, '#1c2b22', '#0b120e');
    c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 186, MGW, 14);
    for (const s of g.sh) {
      if (s.st === 1 || g.e < s.t0 - 300) continue;
      const sh = clampN((s.y + 14) / 200, 0, 1); c.fillStyle = `rgba(0,0,0,${0.15 + sh * 0.35})`; c.beginPath(); c.ellipse(s.x, 190, 6 + sh * 8, 3, 0, 0, 7); c.fill();
      if (g.e < s.t0) continue;
      c.save(); c.translate(s.x, s.y); c.rotate(s.r);
      c.fillStyle = s.live ? '#c8282b' : '#3b6fd1'; mgRR(c, -5, -12, 10, 18, 2); c.fill();
      c.fillStyle = '#d6a53a'; c.fillRect(-5, 6, 10, 6); c.restore();
    }
    c.fillStyle = '#7b5a33'; mgRR(c, g.x - g.tw / 2, 176, g.tw, 9, 4); c.fill();
    c.fillStyle = '#a8814b'; mgRR(c, g.x - g.tw / 2 + 3, 176, g.tw - 6, 3, 2); c.fill();
    mgEm(c, '🫳', g.x, 165, 18);
    mgTx(c, `${g.n}/3`, 14, 14, 14, '#ffd36b', 'left');
  }
};

/* 2. whack the rats: six holes */
MG.whack = {
  init(g) {
    const sk = Math.sqrt(g.k); g.up = 850 * g.k; g.holes = [[60, 82], [150, 82], [240, 82], [60, 158], [150, 158], [240, 158]];
    g.rats = []; let t = 150;
    for (let i = 0; i < 6; i++) {
      const busy = g.rats.filter(r => r.t0 + g.up > t - 80).map(r => r.h), free = [0, 1, 2, 3, 4, 5].filter(h => !busy.includes(h));
      g.rats.push({h: pick(free), t0: t, st: 0, at: 0}); t += (i % 3 === 2 ? 240 : 540) * sk;
    }
    g.hit = 0; g.whiff = 0; g.bonk = []; g.T = t + g.up + 300;
  },
  hitHole(g, i) {
    const r = g.rats.find(r => r.h === i && !r.st && g.e >= r.t0 && g.e < r.t0 + g.up);
    g.bonk.push({h: i, t: g.e, ok: !!r});
    if (r) { r.st = 1; r.at = g.e; g.hit++; mgOk(g.hit); mgPop(g, '💥', g.holes[i][0], g.holes[i][1] - 34); }
    else { g.whiff++; mgTone(220, 0.05, 'square', 0.12); }
  },
  step(g) { for (const r of g.rats) if (!r.st && g.e > r.t0 + g.up) { r.st = 2; r.at = g.e; } if (g.rats.every(r => r.st)) g.end(this.res(g)); },
  res: g => g.hit === 6 && g.whiff <= 1 ? 'perfect' : g.hit - g.whiff * 0.5 >= 4 ? 'good' : 'fail',
  timeout(g) { return this.res(g); },
  down(g, x, y) { let b = -1, bd = 50; g.holes.forEach(([hx, hy], i) => { const d = Math.hypot(x - hx, (y - hy + 14) * 0.8); if (d < bd) { bd = d; b = i; } }); if (b >= 0) this.hitHole(g, b); },
  key(g, c, dn) { const n = dn && key6(c); if (n >= 1 && n <= 6) this.hitHole(g, n - 1); },
  draw(g, c) {
    mgBg(c, '#2a1f17', '#100b08');
    g.holes.forEach(([x, y], i) => {
      c.fillStyle = '#060404'; c.beginPath(); c.ellipse(x, y, 32, 11, 0, 0, 7); c.fill();
      c.strokeStyle = '#4a3726'; c.lineWidth = 3; c.stroke();
      const r = g.rats.find(r => r.h === i && g.e >= r.t0 && (!r.st || g.e - r.at < 260));
      if (r) {
        const a = clampN((g.e - r.t0) / 110, 0, 1), down = r.st ? clampN((g.e - r.at) / 220, 0, 1) : clampN((g.e - (r.t0 + g.up - 140)) / 140, 0, 1), up = a * (1 - down);
        c.save(); c.beginPath(); c.rect(x - 34, y - 70, 68, 70); c.clip();
        mgEm(c, r.st === 1 ? '😵' : '🐀', x, y + 8 - up * 30, 30); c.restore();
      }
      const bk = g.bonk.find(b => b.h === i && g.e - b.t < 160);
      if (bk) mgEm(c, '🔨', x + 16, y - 30, 22, -0.6 + (g.e - bk.t) / 160);
      if (FINE) mgTx(c, String(i + 1), x, y + 22, 10, '#8a7a66');
    });
    mgTx(c, `🐀 ${g.hit}/6`, 12, 14, 13, '#ffd36b', 'left');
  }
};

/* 3. lockpick: find the sweet spot, then turn */
MG.lockpick = {
  btn: 'mg_turn', endDelay: 520,
  init(g) { g.px = 0.5; g.s = R01() < 0.5 ? 0.08 + R01() * 0.3 : 0.62 + R01() * 0.3; g.rot = 0; g.str = 0; g.br = 0; g.tol = 0.05 * g.k; g.lockT = false; g.snap = -1e9; g.T = 7600 * Math.sqrt(g.k); },
  step(g, dt) {
    const v = 0.00055 * dt; if (g.hL()) g.px -= v; if (g.hR()) g.px += v; g.px = clampN(g.px, 0, 1);
    const d = Math.abs(g.px - g.s), allow = clampN(1 - (d - g.tol) / 0.3, 0.04, 1), turning = g.hSp() || g.btnHeld;
    if (!turning) g.lockT = false;
    if (turning && !g.lockT) {
      g.rot = Math.min(allow, g.rot + 0.00105 * dt);
      if (g.rot >= 1) { mgTone(1500, 0.12); mgTone(900, 0.2); return g.end(g.br === 0 ? 'perfect' : 'good'); }
      if (allow < 1 && g.rot >= allow - 0.003) { g.str += dt / 620; if (R01() < dt / 90) mgTone(1800 + R01() * 600, 0.02, 'square', 0.06); }
      if (g.str >= 1) { g.br++; g.str = 0; g.rot = 0; g.lockT = true; g.snap = g.e; mgTone(2400, 0.05, 'square', 0.25); mgBad(); if (g.br >= 2) g.end('fail'); }
    } else { g.rot = Math.max(0, g.rot - 0.0025 * dt); g.str = Math.max(0, g.str - dt / 900); }
    g.heat = clampN(1 - d / 0.42, 0, 1);
  },
  down(g, x) { g.px = clampN((x - 30) / 240, 0, 1); }, move(g, x, y, dn) { if (dn) g.px = clampN((x - 30) / 240, 0, 1); },
  draw(g, c) {
    mgBg(c, '#221c16', '#0c0a08');
    const cx = 150, cy = 86, sh = g.str > 0 ? (R01() - 0.5) * 3 * g.str : 0;
    const hg = c.createRadialGradient(cx, cy, 30, cx, cy, 82); hg.addColorStop(0, `rgba(255,170,60,${(g.heat || 0) ** 2 * 0.32})`); hg.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = hg; c.fillRect(0, 0, MGW, MGH);
    c.fillStyle = '#6b5532'; c.beginPath(); c.arc(cx + sh, cy, 60, 0, 7); c.fill();
    c.strokeStyle = '#a7854a'; c.lineWidth = 4; c.stroke();
    c.save(); c.translate(cx + sh, cy); c.rotate(g.rot * Math.PI / 2);
    c.fillStyle = '#3c2f1d'; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); c.strokeStyle = '#8c6d3a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#050403'; c.beginPath(); c.arc(0, -10, 8, 0, 7); c.fill(); c.beginPath(); c.moveTo(-5, -6); c.lineTo(5, -6); c.lineTo(3, 14); c.lineTo(-3, 14); c.closePath(); c.fill();
    c.restore();
    const a = (g.px - 0.5) * Math.PI * 0.85, broken = g.e - g.snap < 400;
    c.save(); c.translate(cx + sh, cy + 4); c.rotate(a);
    c.strokeStyle = broken ? 'rgba(200,200,200,.3)' : `rgb(${180 + g.str * 75},${180 - g.str * 140},${180 - g.str * 140})`; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, broken ? 40 : 92); c.stroke(); c.restore();
    for (let i = 0; i < 2; i++) { c.strokeStyle = i < 2 - g.br ? '#cfcfcf' : '#3a3a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(14 + i * 10, 10); c.lineTo(14 + i * 10, 30); c.stroke(); }
    c.fillStyle = '#2a2420'; mgRR(c, 30, 178, 240, 8, 4); c.fill();
    c.fillStyle = '#ffd36b'; c.beginPath(); c.arc(30 + g.px * 240, 182, 7, 0, 7); c.fill();
    mgTx(c, '🔓 ' + Math.round(g.rot * 100) + '%', 288, 14, 12, '#ffd36b', 'right');
  }
};

/* 4. dodge the falling glass: three lanes */
MG.dodge = {
  init(g) {
    const sk = Math.sqrt(g.k); g.lane = 1; g.lx = [55, 150, 245]; g.px = 150; g.warn = 720 * g.k; g.drops = [];
    let t = g.warn * 0.7 + 120;
    for (let i = 0; i < 6; i++) {
      let lanes; if (i >= 2 && R01() < 0.45) { const safe = rnd(3); lanes = [0, 1, 2].filter(l => l !== safe); } else lanes = [rnd(3)];
      g.drops.push({t, lanes, st: 0}); t += 540 * sk;
    }
    g.hits = 0; g.hurt = -1e9; g.T = t + 350;
  },
  step(g, dt) {
    g.px += (g.lx[g.lane] - g.px) * Math.min(1, dt / 55);
    const cur = g.lx.reduce((b, x, i) => Math.abs(x - g.px) < Math.abs(g.lx[b] - g.px) ? i : b, 0);
    for (const d of g.drops) if (!d.st && g.e >= d.t) {
      d.st = 1;
      if (d.lanes.includes(cur)) { g.hits++; g.hurt = g.e; mgBad(); buzz(30); } else mgTone(2200 + R01() * 800, 0.06, 'triangle', 0.1);
    }
    if (g.drops.every(d => d.st) && g.e > g.drops[g.drops.length - 1].t + 200) g.end(this.res(g));
  },
  res: g => g.hits === 0 ? 'perfect' : g.hits === 1 ? 'good' : 'fail',
  timeout(g) { return this.res(g); },
  key(g, c, dn) { if (!dn) return; if (isL(c)) g.lane = Math.max(0, g.lane - 1); if (isR(c)) g.lane = Math.min(2, g.lane + 1); const n = digit(c); if (n >= 1 && n <= 3) g.lane = n - 1; },
  down(g, x) { g.lane = x < 100 ? 0 : x < 200 ? 1 : 2; }, move(g, x, y, dn) { if (dn) this.down(g, x); },
  draw(g, c) {
    mgBg(c, '#1a1716', '#0a0908');
    const sw = Math.sin(g.e / 260) * 18;
    c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(150, 0); c.lineTo(150 + sw, 22); c.stroke();
    mgEm(c, '💡', 150 + sw, 30, 22);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 188, MGW, 12);
    for (let i = 1; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,.05)'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(i * 100, 40); c.lineTo(i * 100, 190); c.stroke(); c.setLineDash([]); }
    for (const d of g.drops) for (const l of d.lanes) {
      const x = g.lx[l], dt = d.t - g.e;
      if (dt > 0 && dt < g.warn) { const k = 1 - dt / g.warn; c.fillStyle = `rgba(229,56,59,${0.15 + 0.45 * k * (0.6 + 0.4 * Math.sin(g.e / 40))})`; c.beginPath(); c.ellipse(x, 186, 22 + 10 * k, 6, 0, 0, 7); c.fill(); }
      if (dt > 0 && dt < 200) { const y = 30 + (1 - dt / 200) * 150; c.fillStyle = '#cfe8ff'; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x - 10 + j * 10, y - 16 - j * 6); c.lineTo(x - 6 + j * 10, y - j * 6); c.lineTo(x - 14 + j * 10, y - 4 - j * 6); c.fill(); } }
      if (dt <= 0 && dt > -320) { const k = -dt / 320; c.fillStyle = `rgba(207,232,255,${1 - k})`; for (let j = 0; j < 7; j++) { const a = j * 0.9; c.fillRect(x + Math.cos(a) * 30 * k, 184 - Math.abs(Math.sin(a)) * 26 * k, 3, 3); } }
    }
    const hurt = g.e - g.hurt < 300;
    mgEm(c, hurt ? '😣' : '🧍', g.px, 168, 34);
    if (hurt) { c.fillStyle = 'rgba(229,56,59,.25)'; c.fillRect(0, 0, MGW, MGH); }
    mgTx(c, '💔 ' + g.hits, 12, 14, 13, '#ff9a9a', 'left');
  }
};

/* 5. stack the chips: tap to drop, overhang falls off */
MG.stack = {
  endDelay: 600,
  init(g) { g.base = 116; g.chips = [{x: 150, w: g.base}]; g.cur = {x: 30, w: g.base, dir: 1}; g.v = 0.15 / Math.sqrt(g.k); g.need = 5; g.perf = 0; g.fall = []; g.T = 9500 * Math.sqrt(g.k); },
  drop(g) {
    const top = g.chips[g.chips.length - 1], cu = g.cur;
    if (Math.abs(cu.x - top.x) <= 4 * g.k) { cu.x = top.x; g.perf++; mgTone(1100 + g.perf * 120, 0.1); mgPop(g, t('mg_nice'), 150, this.y(g.chips.length) - 18); }
    const l = Math.max(top.x - top.w / 2, cu.x - cu.w / 2), r = Math.min(top.x + top.w / 2, cu.x + cu.w / 2), y = this.y(g.chips.length);
    if (r - l < 8) { g.fall.push({x: cu.x, w: cu.w, y, vy: 0}); mgBad(); return g.end('fail'); }
    if (cu.x > top.x + 0.5) g.fall.push({x: (r + cu.x + cu.w / 2) / 2, w: cu.x + cu.w / 2 - r, y, vy: 0});
    else if (cu.x < top.x - 0.5) g.fall.push({x: (cu.x - cu.w / 2 + l) / 2, w: l - (cu.x - cu.w / 2), y, vy: 0});
    g.chips.push({x: (l + r) / 2, w: r - l}); mgTone(500 + g.chips.length * 60, 0.06, 'square', 0.12);
    if (g.chips.length - 1 >= g.need) return g.end((r - l) >= g.base * 0.7 ? 'perfect' : 'good');
    const d = g.chips.length % 2 ? 1 : -1; g.cur = {x: d > 0 ? 20 : 280, w: r - l, dir: d}; g.v *= 1.1;
  },
  y: n => 182 - n * 15,
  step(g, dt) {
    const cu = g.cur; cu.x += cu.dir * g.v * dt;
    if (cu.x > 290) { cu.x = 290; cu.dir = -1; } if (cu.x < 10) { cu.x = 10; cu.dir = 1; }
    for (const f of g.fall) { f.vy += 0.0012 * dt; f.y += f.vy * dt; }
  },
  down(g) { this.drop(g); }, key(g, c, dn) { if (dn && (isSp(c) || isD(c))) this.drop(g); },
  chip(c, x, y, w, i) {
    const col = ['#b3262a', '#1d1d1f', '#c9a13f', '#2a5bb8', '#1f7a46'][i % 5];
    c.fillStyle = 'rgba(0,0,0,.35)'; mgRR(c, x - w / 2, y + 3, w, 12, 6); c.fill();
    c.fillStyle = col; mgRR(c, x - w / 2, y, w, 12, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let s = x - w / 2 + 8; s < x + w / 2 - 6; s += 18) c.fillRect(s, y + 2, 6, 8);
  },
  draw(g, c) {
    mgBg(c, '#173326', '#08130d');
    g.chips.forEach((ch, i) => this.chip(c, ch.x, this.y(i), ch.w, i));
    if (!g.ended) this.chip(c, g.cur.x, this.y(g.chips.length), g.cur.w, g.chips.length);
    g.fall.forEach((f, i) => { c.globalAlpha = 0.7; this.chip(c, f.x, f.y, f.w, g.chips.length + i); c.globalAlpha = 1; });
    mgTx(c, `${g.chips.length - 1}/${g.need}`, 14, 14, 14, '#ffd36b', 'left');
    mgEm(c, '😈', 280, 18, 20);
  }
};

/* 6. simon: remember the order the wall whispers */
MG.simon = {
  P: [[88, 104], [150, 46], [212, 104], [150, 162]], COL: ['#d9b45a', '#e5383b', '#3aa0ff', '#5ad17a'], F: [330, 440, 554, 659], AR: ['←', '↑', '→', '↓'],
  init(g) { g.n = 5; g.seq = Array.from({length: g.n}, () => rnd(4)); g.st = 470 * Math.sqrt(g.k); g.showEnd = 250 + g.n * g.st; g.at = 0; g.flash = []; g.played = -1; g.T = g.showEnd + g.n * 1500 * Math.sqrt(g.k) + 600; },
  step(g) {
    if (g.e < g.showEnd) { const i = Math.floor((g.e - 250) / g.st); if (i >= 0 && i !== g.played) { g.played = i; mgTone(this.F[g.seq[i]], 0.22, 'sine', 0.25); } }
  },
  press(g, d) {
    if (g.e < g.showEnd) return;
    g.flash.push({d, t: g.e}); mgTone(this.F[d], 0.16, 'sine', 0.25);
    if (d === g.seq[g.at]) { g.at++; if (g.at >= g.n) g.end('perfect'); }
    else { mgBad(); g.wrong = d; g.end(g.at >= 3 ? 'good' : 'fail'); }
  },
  timeout: g => g.at >= 3 ? 'good' : 'fail',
  key(g, c, dn) { if (!dn) return; if (isL(c)) this.press(g, 0); if (isU(c)) this.press(g, 1); if (isR(c)) this.press(g, 2); if (isD(c)) this.press(g, 3); },
  down(g, x, y) { this.P.forEach(([px, py], i) => { if (Math.hypot(x - px, y - py) < 34) this.press(g, i); }); },
  draw(g, c) {
    mgBg(c, '#191414', '#090707');
    const show = g.e < g.showEnd, i = Math.floor((g.e - 250) / g.st), on = show && i >= 0 && (g.e - 250 - i * g.st) < g.st * 0.68 ? g.seq[i] : -1;
    this.P.forEach(([x, y], d) => {
      const lit = d === on || g.flash.some(f => f.d === d && g.e - f.t < 180);
      c.fillStyle = lit ? this.COL[d] : '#2a2320'; c.beginPath(); c.arc(x, y, 28, 0, 7); c.fill();
      c.strokeStyle = this.COL[d]; c.lineWidth = 3; c.stroke();
      if (lit) { c.shadowColor = this.COL[d]; c.shadowBlur = 20; c.fill(); c.shadowBlur = 0; }
      mgTx(c, this.AR[d], x, y + 1, 20, lit ? '#111' : this.COL[d]);
    });
    mgEm(c, '👂', 150, 104, 26);
    mgTx(c, show ? t('mg_listen') : t('mg_you'), 12, 14, 12, show ? '#cfc5b2' : '#ffd36b', 'left');
    for (let j = 0; j < g.n; j++) { c.fillStyle = j < g.at ? '#5ad17a' : '#3a3330'; c.beginPath(); c.arc(240 + j * 11, 14, 4, 0, 7); c.fill(); }
  }
};

/* 7. thrown knives: jump the low ones, duck the high ones */
MG.knives = {
  init(g) { const sk = Math.sqrt(g.k); g.fly = 860 * sk; g.kn = []; let t = 300; for (let i = 0; i < 5; i++) { g.kn.push({t0: t, hi: R01() < 0.5, st: 0}); t += (R01() < 0.3 ? 440 : 700) * sk; } g.hits = 0; g.jump = -1e9; g.duck = -1e9; g.hurt = -1e9; g.T = t + g.fly + 350; },
  air: g => g.e - g.jump < 540,
  ducking: g => g.e - g.duck < 540 || g.held.has('ArrowDown') || g.held.has('KeyS'),
  doJump(g) { if (!this.air(g)) { g.jump = g.e; g.duck = -1e9; mgTone(500, 0.06, 'square', 0.1); } },
  doDuck(g) { if (!this.air(g)) { g.duck = g.e; mgTone(300, 0.06, 'square', 0.1); } },
  step(g) {
    for (const n of g.kn) if (!n.st && g.e >= n.t0 + g.fly) {
      const ok = n.hi ? this.ducking(g) : this.air(g); n.st = ok ? 1 : 2;
      if (ok) mgTone(1600, 0.04, 'triangle', 0.12); else { g.hits++; g.hurt = g.e; mgBad(); buzz(30); }
    }
    if (g.kn.every(n => n.st)) g.end(this.res(g));
  },
  res: g => g.hits === 0 ? 'perfect' : g.hits === 1 ? 'good' : 'fail',
  timeout(g) { return this.res(g); },
  key(g, c, dn) { if (!dn) return; if (isU(c) || c === 'Space') this.doJump(g); if (isD(c)) this.doDuck(g); },
  down(g, x, y) { if (y < 110) this.doJump(g); else this.doDuck(g); },
  draw(g, c) {
    mgBg(c, '#231716', '#0c0807');
    c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 100, MGW, 1);
    mgTx(c, '↑ ' + t('mg_jump'), 150, 30, 11, 'rgba(255,255,255,.22)'); mgTx(c, '↓ ' + t('mg_duck'), 150, 192, 11, 'rgba(255,255,255,.22)');
    c.fillStyle = '#2b201b'; c.fillRect(0, 178, MGW, 22);
    mgEm(c, '🔪', 280, 60, 26, Math.sin(g.e / 120) * 0.3);
    const air = this.air(g), duck = !air && this.ducking(g), hy = air ? Math.sin(Math.PI * (g.e - g.jump) / 540) * 50 : 0, X = 62, foot = 178 - hy, hurt = g.e - g.hurt < 300;
    c.strokeStyle = hurt ? '#ff6b6b' : '#eadfca'; c.lineWidth = 4; c.lineCap = 'round';
    const H = duck ? 30 : 56, head = foot - H;
    c.beginPath(); c.arc(X, head + 7, 7, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(X, head + 14); c.lineTo(X, foot - (duck ? 10 : 22)); c.stroke();
    c.beginPath(); c.moveTo(X, foot - (duck ? 10 : 22)); c.lineTo(X - 8, foot); c.moveTo(X, foot - (duck ? 10 : 22)); c.lineTo(X + 8, foot); c.stroke();
    c.beginPath(); c.moveTo(X - 10, head + 22); c.lineTo(X + 10, head + 22); c.stroke();
    for (const n of g.kn) {
      const p = (g.e - n.t0) / g.fly, y = n.hi ? 128 : 166;
      if (p < 0 && p > -0.35) { c.globalAlpha = 0.5 + 0.5 * Math.sin(g.e / 40); mgTx(c, '!', 290, y, 16, '#ff6b6b'); c.globalAlpha = 1; }
      if (p < 0 || p > 1.5 || n.st === 1 && p > 1.2) continue;
      const x = 285 - 223 * p;
      c.fillStyle = '#d8dde3'; c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x + 6, y - 4); c.lineTo(x + 6, y + 3); c.closePath(); c.fill();
      c.fillStyle = '#5a3b22'; c.fillRect(x + 6, y - 3, 12, 6);
    }
    mgTx(c, '💔 ' + g.hits, 12, 14, 13, '#ff9a9a', 'left');
  }
};

/* 8. cups: where is the die? */
MG.cups = {
  endDelay: 900,
  init(g) {
    const sk = Math.pow(g.k, 0.6); g.ball = rnd(3); g.rev = 950; g.sw = 360 * sk; g.nsw = 6 + (S && S.stage >= 5 ? 2 : 0); g.swS = g.rev + 300;
    g.hist = [[0, 1, 2]]; g.pairs = [];
    for (let i = 0; i < g.nsw; i++) { const a = rnd(3); let b = rnd(2); if (b >= a) b++; g.pairs.push([a, b]); const m = g.hist[i].slice(); const ca = m.indexOf(a), cb = m.indexOf(b); m[ca] = b; m[cb] = a; g.hist.push(m); }
    g.pickAt = g.swS + g.nsw * g.sw; g.T = g.pickAt + 3200 * Math.sqrt(g.k); g.pick = -1; g.cur = 1;
  },
  sx: s => 75 + s * 75,
  cupPos(g, cup) {
    if (g.e < g.swS) return [this.sx(cup), 0];
    const j = Math.min(g.nsw - 1, Math.floor((g.e - g.swS) / g.sw)), k = clampN((g.e - g.swS - j * g.sw) / g.sw, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    const a = g.hist[j][cup], b = g.hist[j + 1][cup]; if (a === b) return [this.sx(a), 0];
    return [this.sx(a) + (this.sx(b) - this.sx(a)) * e, (a < b ? -1 : 1) * Math.sin(Math.PI * e) * 22];
  },
  choose(g, slot) {
    if (g.e < g.pickAt || g.pick >= 0) return;
    g.pick = slot; const cup = g.hist[g.nsw].indexOf(slot), ok = cup === g.ball;
    if (ok) mgTone(1200, 0.15); else mgBad();
    g.end(ok ? (g.e - g.pickAt < 1400 * g.k ? 'perfect' : 'good') : 'fail');
  },
  timeout: () => 'fail',
  key(g, c, dn) { if (!dn) return; const n = digit(c); if (n >= 1 && n <= 3) return this.choose(g, n - 1); if (isL(c)) g.cur = Math.max(0, g.cur - 1); if (isR(c)) g.cur = Math.min(2, g.cur + 1); if (isSp(c)) this.choose(g, g.cur); },
  down(g, x) { this.choose(g, x < 112 ? 0 : x < 188 ? 1 : 2); },
  draw(g, c) {
    mgBg(c, '#1f3324', '#0a140d');
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 150, MGW, 50);
    const lift = s => g.e < g.rev ? Math.sin(Math.PI * clampN(g.e / g.rev, 0, 1)) * 40 : 0;
    const fin = g.hist[g.nsw], end = g.ended;
    const ballSlot = g.e < g.swS ? g.ball : fin[g.ball];
    if (g.e < g.rev || end) { const bx = g.e < g.swS ? this.sx(g.ball) : this.sx(ballSlot); c.fillStyle = '#f4efe6'; mgRR(c, bx - 9, 138, 18, 18, 3); c.fill(); c.fillStyle = '#b3262a'; c.beginPath(); c.arc(bx, 147, 3, 0, 7); c.fill(); }
    for (let cup = 0; cup < 3; cup++) {
      let [x, dy] = this.cupPos(g, cup), up = g.e < g.rev ? lift() : 0;
      if (end && (fin[cup] === g.pick || cup === g.ball)) up = 42;
      const y = 156 + dy * 0.4 - up;
      c.fillStyle = '#7a1f1f'; c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x - 18, y - 50); c.lineTo(x + 18, y - 50); c.lineTo(x + 26, y); c.closePath(); c.fill();
      c.fillStyle = '#c9a13f'; c.fillRect(x - 24, y - 12, 48, 4);
      c.fillStyle = '#5a1515'; c.beginPath(); c.ellipse(x, y - 50, 18, 4, 0, 0, 7); c.fill();
    }
    if (g.e >= g.pickAt && !end) { for (let s = 0; s < 3; s++) mgTx(c, String(s + 1), this.sx(s), 178, 12, s === g.cur && FINE ? '#ffd36b' : '#8a7a66'); mgTx(c, t('mg_pick'), 150, 18, 13, '#ffd36b'); }
    else if (g.e < g.rev) mgTx(c, t('mg_watch'), 150, 18, 13, '#cfc5b2');
  }
};

/* 9. tug of war against the needle: alternate left / right */
MG.tug = {
  init(g) { g.r = 0; g.pull = 0.0003 / g.k; g.push = 0.085; g.last = -1; g.bad = -1e9; g.T = 5800 * Math.sqrt(g.k); g.fast = 2800 * Math.sqrt(g.k); },
  press(g, side) {
    if (g.last === side) { g.bad = g.e; mgTone(140, 0.05, 'square', 0.12); return; }
    g.last = side; g.r -= g.push; g.kick = g.e; mgTone(side ? 520 : 440, 0.04, 'square', 0.1);
    if (g.r <= -1) g.end(g.e < g.fast ? 'perfect' : 'good');
  },
  step(g, dt) { g.r += g.pull * dt * (1 + 0.5 * Math.sin(g.e / 260)); if (g.r >= 1) { mgBad(); g.end('fail'); } },
  timeout: g => g.r <= -0.4 ? 'good' : 'fail',
  key(g, c, dn) { if (!dn) return; if (isL(c) || c === 'KeyZ') this.press(g, 0); if (isR(c) || c === 'KeyX') this.press(g, 1); },
  down(g, x) { this.press(g, x < 150 ? 0 : 1); },
  draw(g, c) {
    mgBg(c, '#1a1c1f', '#08090a');
    const mx = 150 + g.r * 110, jit = g.e - (g.kick || -1e9) < 80 ? -2 : 0;
    c.fillStyle = 'rgba(90,209,122,.18)'; c.fillRect(0, 70, 40, 60); c.fillStyle = 'rgba(229,56,59,.18)'; c.fillRect(260, 70, 40, 60);
    c.strokeStyle = '#b89a6a'; c.lineWidth = 5; c.beginPath(); c.moveTo(28, 100); for (let x = 28; x <= 272; x += 8) c.lineTo(x, 100 + Math.sin(x / 9 + g.e / 60) * 1.2); c.stroke();
    c.fillStyle = '#e5383b'; c.fillRect(mx - 3 + jit, 86, 6, 28);
    mgEm(c, '✊', 22, 100, 26); mgEm(c, '💉', 280, 100, 26, Math.PI * 0.75);
    const want = g.last === 0 ? 1 : g.last === 1 ? 0 : -1;
    [[70, '←'], [230, '→']].forEach(([x, s], i) => { const on = want === -1 || want === i; c.fillStyle = on ? '#3b3128' : '#1d1916'; mgRR(c, x - 34, 148, 68, 40, 10); c.fill(); c.strokeStyle = on ? '#ffd36b' : '#3a3330'; c.lineWidth = 2; c.stroke(); mgTx(c, s, x, 168, 22, on ? '#ffd36b' : '#5a5048'); });
    if (g.e - g.bad < 450) mgTx(c, t('mg_alt'), 150, 36, 16, '#ff9a9a');
  }
};

/* 10. chess: the king is in check, find the safe square */
MG.chess = {
  endDelay: 900,
  init(g) {
    const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    const atk = pcs => {
      const A = new Set(), occ = new Set(pcs.map(p => p.x + ',' + p.y));
      for (const p of pcs) {
        if (p.t === 'n') { for (const [dx, dy] of KN) A.add((p.x + dx) + ',' + (p.y + dy)); continue; }
        const dirs = p.t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (const [dx, dy] of dirs) { let x = p.x + dx, y = p.y + dy; while (x >= 0 && x < 5 && y >= 0 && y < 5) { A.add(x + ',' + y); if (occ.has(x + ',' + y)) break; x += dx; y += dy; } }
      }
      return A;
    };
    let best = null;
    for (let tries = 0; tries < 400; tries++) {
      const pcs = [], n = 2 + (R01() < 0.5 ? 1 : 0);
      while (pcs.length < n) { const x = rnd(5), y = rnd(5); if (Math.abs(x - 2) <= 1 && Math.abs(y - 2) <= 1) continue; if (pcs.some(p => p.x === x && p.y === y)) continue; pcs.push({x, y, t: pick(['r', 'b', 'n'])}); }
      const A = atk(pcs); if (!A.has('2,2')) continue;
      const safe = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && !A.has((2 + dx) + ',' + (2 + dy))) safe.push([2 + dx, 2 + dy]);
      if (safe.length >= 1 && safe.length <= 2) { best = {pcs, A, safe}; break; }
    }
    if (!best) best = {pcs: [{x: 2, y: 0, t: 'r'}, {x: 0, y: 4, t: 'b'}], A: new Set(), safe: [[1, 1], [3, 1], [1, 3], [3, 3], [1, 2], [3, 2]]};
    if (!best.A.size) best.A = atk(best.pcs);
    Object.assign(g, best); g.cx = 2; g.cy = 2; g.ch = null; g.T = 5400 * Math.sqrt(g.k); g.fast = 2300 * g.k;
  },
  choose(g, x, y) {
    if (Math.abs(x - 2) > 1 || Math.abs(y - 2) > 1 || (x === 2 && y === 2)) return;
    g.ch = [x, y]; const ok = !g.A.has(x + ',' + y);
    if (ok) mgTone(1100, 0.12); else mgBad();
    g.end(ok ? (g.e < g.fast ? 'perfect' : 'good') : 'fail');
  },
  timeout: () => 'fail',
  key(g, c, dn) {
    if (!dn) return;
    const np = {Numpad7: [-1, -1], Numpad8: [0, -1], Numpad9: [1, -1], Numpad4: [-1, 0], Numpad6: [1, 0], Numpad1: [-1, 1], Numpad2: [0, 1], Numpad3: [1, 1]}[c];
    if (np) return this.choose(g, 2 + np[0], 2 + np[1]);
    if (isL(c)) g.cx = Math.max(1, g.cx - 1); if (isR(c)) g.cx = Math.min(3, g.cx + 1); if (isU(c)) g.cy = Math.max(1, g.cy - 1); if (isD(c)) g.cy = Math.min(3, g.cy + 1);
    if (isSp(c)) this.choose(g, g.cx, g.cy);
  },
  down(g, x, y) { const cx = Math.floor((x - 65) / 34), cy = Math.floor((y - 15) / 34); this.choose(g, cx, cy); },
  draw(g, c) {
    mgBg(c, '#1b1815', '#0a0908');
    const show = g.ended || g.easy;
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) {
      const px = 65 + x * 34, py = 15 + y * 34, near = Math.abs(x - 2) <= 1 && Math.abs(y - 2) <= 1;
      c.fillStyle = (x + y) % 2 ? '#3d3128' : '#7d6a52'; c.fillRect(px, py, 34, 34);
      if (near && !(x === 2 && y === 2)) { c.fillStyle = 'rgba(255,211,107,.10)'; c.fillRect(px, py, 34, 34); }
      if (show && g.A.has(x + ',' + y)) { c.fillStyle = g.easy && !g.ended ? 'rgba(229,56,59,.22)' : 'rgba(229,56,59,.45)'; c.fillRect(px, py, 34, 34); }
    }
    c.strokeStyle = '#a7854a'; c.lineWidth = 2; c.strokeRect(65, 15, 170, 170);
    for (const p of g.pcs) mgTx(c, {r: '♜', b: '♝', n: '♞'}[p.t], 65 + p.x * 34 + 17, 15 + p.y * 34 + 18, 26, '#ff6b6b', 'center', 400);
    const kx = g.ch && g.ended ? g.ch[0] : 2, ky = g.ch && g.ended ? g.ch[1] : 2;
    mgTx(c, '♚', 65 + kx * 34 + 17, 15 + ky * 34 + 18, 28, '#ffd36b', 'center', 400);
    if (FINE && !g.ended && (g.cx !== 2 || g.cy !== 2)) { c.strokeStyle = '#ffd36b'; c.lineWidth = 3; c.strokeRect(65 + g.cx * 34 + 2, 15 + g.cy * 34 + 2, 30, 30); }
    if (!g.ended && Math.sin(g.e / 120) > 0) mgTx(c, t('mg_check'), 268, 100, 13, '#ff6b6b');
  }
};

/* 11. rhythm: block the shovel swings as they land, two lanes */
MG.rhythm = {
  init(g) {
    const sk = Math.sqrt(g.k); g.trav = 1150 * sk; g.win = [75 * g.k, 160 * g.k]; g.notes = [];
    let t = g.trav * 0.5 + 200; const pat = [1, 1, 0.5, 0.5, 1, 0.5, 1];
    for (let i = 0; i < 7; i++) { g.notes.push({t, lane: rnd(2), st: 0}); t += 430 * sk * pat[i]; }
    g.miss = 0; g.perf = 0; g.whiff = 0; g.hitfx = []; g.T = g.notes[6].t + g.win[1] + 300;
  },
  press(g, lane) {
    let b = null, bd = 1e9; for (const n of g.notes) if (!n.st && n.lane === lane) { const d = Math.abs(g.e - n.t); if (d < bd) { bd = d; b = n; } }
    g.hitfx.push({lane, t: g.e});
    if (b && bd <= g.win[1]) { b.st = 1; const p = bd <= g.win[0]; if (p) g.perf++; mgTone(p ? 1200 : 800, 0.06, 'square', 0.12); mgPop(g, p ? t('mg_perf') : t('mg_ok'), lane ? 195 : 105, 132, p ? '#ffd36b' : '#cfc5b2'); }
    else { g.whiff++; mgTone(180, 0.05, 'square', 0.1); }
  },
  step(g) {
    for (const n of g.notes) if (!n.st && g.e > n.t + g.win[1]) { n.st = 2; g.miss++; mgBad(); mgPop(g, t('mg_miss'), n.lane ? 195 : 105, 132, '#ff9a9a'); }
    if (g.notes.every(n => n.st)) g.end(this.res(g));
  },
  res(g) { const m = g.miss + Math.floor(g.whiff / 2); return m === 0 && g.perf >= g.notes.length - 2 ? 'perfect' : m <= 2 ? 'good' : 'fail'; },
  timeout(g) { return this.res(g); },
  key(g, c, dn) { if (!dn) return; if (isL(c) || c === 'KeyF') this.press(g, 0); if (isR(c) || c === 'KeyJ') this.press(g, 1); },
  down(g, x) { this.press(g, x < 150 ? 0 : 1); },
  draw(g, c) {
    mgBg(c, '#1a1a17', '#090908');
    [105, 195].forEach((x, l) => {
      c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(x - 32, 0, 64, MGH);
      const hit = g.hitfx.some(h => h.lane === l && g.e - h.t < 120);
      c.strokeStyle = hit ? '#ffd36b' : '#6b5a44'; c.lineWidth = 3; c.beginPath(); c.arc(x, 160, 22, 0, 7); c.stroke();
      mgTx(c, l ? '→' : '←', x, 160, 18, hit ? '#ffd36b' : '#6b5a44');
    });
    for (const n of g.notes) {
      if (n.st) continue; const y = 160 - (n.t - g.e) / g.trav * 150; if (y < -20) continue;
      const x = n.lane ? 195 : 105;
      c.fillStyle = '#8b949c'; c.beginPath(); c.moveTo(x - 16, y - 6); c.lineTo(x + 16, y - 6); c.quadraticCurveTo(x + 14, y + 12, x, y + 14); c.quadraticCurveTo(x - 14, y + 12, x - 16, y - 6); c.fill();
      c.fillStyle = '#5a3b22'; c.fillRect(x - 2, y - 26, 4, 20);
    }
    mgEm(c, '⚰️', 22, 22, 20); mgTx(c, '✗ ' + g.miss, 288, 14, 13, '#ff9a9a', 'right');
  }
};

/* 12. slap the reaching hands away from your pocket */
MG.slap = {
  init(g) {
    const sk = Math.sqrt(g.k); g.reach = 1080 * sk; g.hands = []; let t = 200;
    for (let i = 0; i < 6; i++) { let d = rnd(4); const prev = g.hands[g.hands.length - 1]; if (prev && prev.d === d && t - prev.t0 < g.reach) d = (d + 1 + rnd(3)) % 4; g.hands.push({t0: t, d, st: 0, at: 0}); t += (R01() < 0.3 ? 270 : 560) * sk; }
    g.miss = 0; g.whiff = 0; g.T = t + g.reach + 300;
  },
  V: [[-1, 0], [0, -1], [1, 0], [0, 1]],
  hpos(g, h) { const p = clampN((g.e - h.t0) / g.reach, 0, 1), D = h.d % 2 ? 100 : 150, r = D * (1 - p) + 20 * p, [vx, vy] = this.V[h.d]; return [150 + vx * r, 100 + vy * r, p]; },
  slap(g, d) {
    let b = null; for (const h of g.hands) if (!h.st && h.d === d && g.e >= h.t0 && (!b || h.t0 < b.t0)) b = h;
    if (b) { b.st = 1; b.at = g.e; mgOk(3); const [x, y] = this.hpos(g, b); mgPop(g, '💥', x, y - 10); } else { g.whiff++; mgTone(200, 0.05, 'square', 0.1); }
  },
  step(g) {
    for (const h of g.hands) if (!h.st && g.e >= h.t0 + g.reach) { h.st = 2; h.at = g.e; g.miss++; mgBad(); g.stole = g.e; }
    if (g.hands.every(h => h.st)) g.end(this.res(g));
  },
  res(g) { const m = g.miss + Math.floor(g.whiff / 3); return m === 0 ? 'perfect' : m === 1 ? 'good' : 'fail'; },
  timeout(g) { return this.res(g); },
  key(g, c, dn) { if (!dn) return; if (isL(c)) this.slap(g, 0); if (isU(c)) this.slap(g, 1); if (isR(c)) this.slap(g, 2); if (isD(c)) this.slap(g, 3); },
  down(g, x, y) { const dx = x - 150, dy = y - 100; this.slap(g, Math.abs(dx) * 0.67 > Math.abs(dy) ? (dx < 0 ? 0 : 2) : (dy < 0 ? 1 : 3)); },
  draw(g, c) {
    mgBg(c, '#1d1720', '#0a080b');
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(300, 200); c.moveTo(300, 0); c.lineTo(0, 200); c.stroke();
    const st = g.e - (g.stole || -1e9) < 300;
    mgEm(c, '🎒', 150 + (st ? (R01() - 0.5) * 6 : 0), 100, 30);
    for (const h of g.hands) {
      if (g.e < h.t0 || (h.st && g.e - h.at > 220)) continue;
      let [x, y] = this.hpos(g, h); const [vx, vy] = this.V[h.d];
      if (h.st === 1) { const k = (g.e - h.at) / 220; x += vx * k * 80; y += vy * k * 60; }
      const ex = 150 + vx * 170, ey = 100 + vy * 120;
      c.strokeStyle = '#3b2f45'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex, ey); c.lineTo(x, y); c.stroke();
      mgEm(c, '🖐', x, y, 26, [Math.PI / 2, Math.PI, -Math.PI / 2, 0][h.d]);
    }
    mgTx(c, '✗ ' + g.miss, 288, 14, 13, '#ff9a9a', 'right');
  }
};

/* 13. memory: remember where the two A♠ are */
MG.memory = {
  endDelay: 1000,
  init(g) {
    const pool = shuffle(['K♥', '7♣', '3♦', 'Q♣', '9♥', 'J♦', '5♠', '8♣']).slice(0, 4); g.cards = shuffle(['A♠', 'A♠', ...pool]);
    g.slot = [0, 1, 2, 3, 4, 5]; g.show = 1500 * g.k; const a = rnd(6); let b = rnd(5); if (b >= a) b++; g.swp = [a, b]; g.swT = g.show + 300; g.swD = 520 * Math.sqrt(g.k);
    g.pickAt = g.swT + g.swD + 150; g.T = g.pickAt + 4200 * Math.sqrt(g.k); g.picks = [];
  },
  sp: s => [70 + (s % 3) * 80, 62 + Math.floor(s / 3) * 82],
  cardAt(g, slot) { const done = g.e >= g.swT + g.swD; if (!done) return slot; const [a, b] = g.swp; return slot === a ? b : slot === b ? a : slot; },
  choose(g, slot) {
    if (g.e < g.pickAt || g.picks.includes(slot)) return;
    g.picks.push(slot); const hit = g.cards[this.cardAt(g, slot)] === 'A♠';
    if (hit) mgOk(g.picks.length + 2); else mgBad();
    if (g.picks.length >= 2) { const n = g.picks.filter(s => g.cards[this.cardAt(g, s)] === 'A♠').length; g.end(n === 2 ? 'perfect' : n === 1 ? 'good' : 'fail'); }
  },
  timeout(g) { const n = g.picks.filter(s => g.cards[this.cardAt(g, s)] === 'A♠').length; return n >= 1 ? 'good' : 'fail'; },
  key(g, c, dn) { const n = dn && key6(c); if (n >= 1 && n <= 6) this.choose(g, n - 1); },
  down(g, x, y) { for (let s = 0; s < 6; s++) { const [cx, cy] = this.sp(s); if (Math.abs(x - cx) < 30 && Math.abs(y - cy) < 38) this.choose(g, s); } },
  draw(g, c) {
    mgBg(c, '#1f1418', '#0b0709');
    for (let card = 0; card < 6; card++) {
      let slot = card; const [a, b] = g.swp; let lift = 0;
      const inSw = g.e >= g.swT && g.e < g.swT + g.swD, after = g.e >= g.swT + g.swD;
      let [x, y] = this.sp(card);
      if (card === a || card === b) {
        const other = card === a ? b : a, [ox, oy] = this.sp(other);
        if (inSw) { const k = (g.e - g.swT) / g.swD; x += (ox - x) * k; y += (oy - y) * k; lift = Math.sin(Math.PI * k) * 14; }
        else if (after) { x = ox; y = oy; slot = other; }
      }
      const face = g.e < g.show || g.ended || g.picks.includes(slot);
      const flipK = g.e >= g.show && g.e < g.show + 160 ? Math.abs(Math.cos(Math.PI * (g.e - g.show) / 160)) : 1;
      c.save(); c.translate(x, y - lift); c.scale(flipK, 1);
      c.fillStyle = face ? '#f4efe6' : '#5b1a22'; mgRR(c, -25, -34, 50, 68, 6); c.fill();
      c.strokeStyle = face && g.cards[card] === 'A♠' ? '#ffd36b' : '#2a1014'; c.lineWidth = 2; c.stroke();
      if (face) { const s = g.cards[card]; mgTx(c, s, 0, 0, s === 'A♠' ? 22 : 18, /[♥♦]/.test(s) ? '#c8282b' : '#111', 'center', 800); }
      else { c.strokeStyle = 'rgba(255,211,107,.35)'; c.strokeRect(-19, -28, 38, 56); }
      c.restore();
      if (FINE && g.e >= g.pickAt && !g.ended) mgTx(c, String(slot + 1), x, y + 44, 10, '#8a7a66');
    }
    mgTx(c, g.e < g.show ? t('mg_remember') : t('mg_find2'), 150, 8, 11, '#ffd36b');
  }
};

/* 14. balance: hide your gaze in the moving shadow (hold to rise, release to sink) */
MG.balance = {
  init(g) { g.m = 0.3; g.v = 0; g.z = 0.5; g.zt = 0.5; g.zh = clampN(0.26 * g.k, 0.17, 0.4); g.p = 0.2; g.out = 0; g.nt = 0; g.T = 7200 * Math.sqrt(g.k); },
  step(g, dt) {
    const hold = g.hSp() || g.held.has('ArrowUp') || g.held.has('KeyW') || g.pd;
    g.v += (hold ? 0.0000034 : -0.0000030) * dt; g.v *= Math.pow(0.985, dt / 16); g.m += g.v * dt;
    if (g.m < 0) { g.m = 0; g.v = Math.max(0, g.v) * 0.3; } if (g.m > 1) { g.m = 1; g.v = Math.min(0, g.v) * 0.3; }
    if (g.e > g.nt) { g.zt = g.zh / 2 + R01() * (1 - g.zh); g.nt = g.e + (700 + R01() * 700) * g.k; }
    g.z += (g.zt - g.z) * Math.min(1, dt / (650 * g.k));
    const inside = Math.abs(g.m - g.z) <= g.zh / 2; g.in = inside;
    g.p += inside ? dt / 3000 : -dt / 3200; if (!inside && g.e > 600) g.out += dt;
    if (g.p >= 1) { mgTone(1300, 0.15); g.end(g.out < 700 ? 'perfect' : 'good'); } else if (g.p <= 0) { mgBad(); g.end('fail'); }
  },
  timeout: g => g.p >= 0.6 ? 'good' : 'fail',
  draw(g, c) {
    mgBg(c, '#1b1c22', '#08080b');
    const X = 92, Y0 = 186, H = 170, yOf = v => Y0 - v * H;
    const pale = c.createLinearGradient(X, 0, X + 46, 0); pale.addColorStop(0, 'rgba(230,236,255,.75)'); pale.addColorStop(1, 'rgba(200,210,240,.45)');
    c.fillStyle = pale; c.fillRect(X, Y0 - H, 46, H);
    c.fillStyle = '#0c0c12'; c.fillRect(X, yOf(g.z + g.zh / 2), 46, g.zh * H);
    c.strokeStyle = g.in ? '#5ad17a' : '#555'; c.lineWidth = 2; c.strokeRect(X, yOf(g.z + g.zh / 2), 46, g.zh * H);
    c.fillStyle = g.in ? '#5ad17a' : '#ff6b6b'; c.beginPath(); c.ellipse(X + 23, yOf(g.m), 14, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(X + 23, yOf(g.m), 3.5, 0, 7); c.fill();
    c.fillStyle = '#26262c'; c.fillRect(X - 26, Y0 - H, 10, H); c.fillStyle = '#5ad17a'; c.fillRect(X - 26, Y0 - H * g.p, 10, H * g.p);
    const ex = 228, ey = 96, pu = (g.m - 0.5) * -18, open = 0.75 + 0.25 * Math.sin(g.e / 300);
    c.fillStyle = '#e9edf7'; c.beginPath(); c.ellipse(ex, ey, 44, 26 * open, 0, 0, 7); c.fill();
    c.fillStyle = g.in ? '#444' : '#b3262a'; c.beginPath(); c.arc(ex - 8, ey + pu, 13, 0, 7); c.fill();
    c.fillStyle = '#000'; c.beginPath(); c.arc(ex - 8, ey + pu, 6, 0, 7); c.fill();
    mgTx(c, t('mg_hold_rise'), 228, 172, 11, 'rgba(255,255,255,.45)');
  }
};

/* ---------- arcade: practice every mini-game from the collection menu (no rewards, no penalties) ---------- */
let mgBest = store.get('br_mg', {});
function mgSource(id) {
  for (const k in QTE_EV) if (QTE_EV[k].kind === id) return {icon: QTE_EV[k].icon, title: t('qt_' + k), desc: t('qd_' + k), boss: false};
  for (const b in BOSS_QTE) if (BOSS_QTE[b].kind === id) { const q = BOSS_QTE[b], hid = b === 'pale' && !seen.boss.includes('pale'); return {icon: hid ? '❔' : q.icon, title: hid ? '???' : t('b_' + b) + ' · ' + t('qt_' + q.id), desc: hid ? t('mg_hidden') : t('qd_' + q.id), boss: true}; }
  return {icon: '🎮', title: id, desc: '', boss: false};
}
const MG_RANK = {perfect: '⭐⭐', good: '⭐', fail: '·'};
function showArcade() {
  const cards = MG_IDS.map(id => { const s = mgSource(id), b = mgBest[id]; return `<button class="mgc ${s.boss ? 'atk' : ''}" data-mg="${id}"><span>${s.icon}</span><b>${t('mg_' + id)}</b><small>${esc(s.title)}</small><i>${b ? MG_RANK[b] : ''}</i></button>`; });
  show('ov-hub', `<h2 class="h" style="color:var(--gold)">🕹 ${t('mg_arcade')}</h2><p>${t('mg_arcade_d')}</p>
    <div class="msec">${t('qte_ev_lbl')}</div><div class="mgg">${cards.slice(0, 6).join('')}</div>
    <div class="msec">${t('qte_atk_lbl')}</div><div class="mgg">${cards.slice(6).join('')}</div>
    <button class="mbtn" id="hub-back">${t('back')}</button>`);
  $('ov-hub').querySelectorAll('[data-mg]').forEach(b => b.onclick = () => playArcade(b.dataset.mg));
  $('hub-back').onclick = () => showCollect();
}
async function playArcade(id) {
  hide('ov-hub'); audioInit();
  const s = mgSource(id), g0 = gen;
  const {res, el} = await qte(id, {icon: s.icon, title: t('mg_' + id) + ' · ' + s.title, desc: s.desc, boss: s.boss, practice: true});
  if (res === 'abort' || g0 !== gen) return;
  const ord = {fail: 0, good: 1, perfect: 2};
  if (!mgBest[id] || ord[res] > ord[mgBest[id]]) { mgBest[id] = res; store.set('br_mg', mgBest); }
  sfx(res === 'perfect' ? 'relic' : res === 'good' ? 'item' : 'hurt');
  if (el) {
    const box = el.querySelector('.qbox');
    box.insertAdjacentHTML('beforeend', `<div class="qres r-${res}"><b class="h">${t('qres_' + res)}</b><span>${MG_RANK[res]}</span></div>`);
    anim(box.querySelector('.qres'), [{transform: 'scale(1.6)', opacity: 0}, {transform: 'none', opacity: 1}], 260);
    await new Promise(r => setTimeout(r, 1100));
    el.remove();
  }
  showArcade();
}

/* ---------- v34: bosses move on their own (idle actions, signature moves, reactions) ---------- */
const ACT_SIG = {butcher: 'slam', gambler: 'juggle', doctor: 'inhale', tactician: 'owl', digger: 'heave', collector: 'appraise', dealer: 'smug', pale: 'glitch'};
const ACT_GEN = ['lean', 'look', 'tilt', 'laugh', 'stare'];
const ACT_DUR = {lean: 1.7, look: 2.3, tilt: 1.5, laugh: 1.3, stare: 1.7, slam: 1.15, juggle: 2.1, inhale: 2.3, owl: 2.5, heave: 2.1, appraise: 2.3, smug: 1.9, glitch: 1.5, hurt: 0.75, windup: 1.2, flinch: 0.42, snicker: 0.6, stagger: 1.35, crumple: 1.8, triumph: 1.7};
function bossAct(id, force) {
  const B = SC.boss; if (!B || SC.dying || !ACT_DUR[id]) return false;
  if (B.act && B.act.pri && !force) return false;
  B.act = {id, t0: SC.t, d: ACT_DUR[id], pri: force ? 1 : 0, fired: false};
  return true;
}
function bossReact(kind) {
  if (kind === 'hurt') bossAct('hurt', true);
  else if (kind === 'gloat' && Math.random() < 0.75) bossAct(Math.random() < 0.6 ? 'laugh' : 'lean', true);
  if (SC.boss) SC.nextAct = Math.max(SC.nextAct || 0, SC.t + 2.5);
}
function actDice(B, k, s) { if (B.parts.dice) B.parts.dice.forEach((d, i) => { const ph = (k * 5 + i * 0.5) % 1, ar = 0.5 + (i ? 0.3 : -0.3); d.pos = [ar * 0.6 - 0.15 + Math.cos(ph * Math.PI) * 0.18 * (i ? 1 : -1), 1.45 + Math.sin(ph * Math.PI) * 0.38 * s, 0.25]; d.rot = [SC.t * 9 + i, SC.t * 7, 0]; }); }
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
/* called every frame after the base sway: adds the current action on top */
function bossActs(B, dt, frac, noSched) {
  if (!B || SC.dying) return;
  const id = SC.bossId;
  if (!noSched && !B.act && !B.stance && !SC.atk && SC.t > (SC.nextAct || 0)) {
    if (SC.gunBusy) SC.nextAct = SC.t + 1.2;
    else {
      const sig = ACT_SIG[id], a = sig && Math.random() < 0.42 ? sig : pick(ACT_GEN);
      bossAct(a);
      SC.nextAct = SC.t + ACT_DUR[a] + (SC.rage ? 1.2 + Math.random() * 2.2 : 2.2 + Math.random() * 3.8);
    }
  }
  let L = 0, Sw = 0, hx = 0, hy = 0, hz = 0, by = 0, bx = 0, sx = 1, eyeK = 0, tint = null;
  const a = B.act;
  if (a) {
    const k = (SC.t - a.t0) / a.d;
    if (k >= 1 || k < 0) B.act = null;
    else {
      const s = Math.sin(Math.PI * k);
      switch (a.id) {
        case 'lean': L = 0.13 * sm(s * 1.6); hx = 0.14 * sm(s * 1.6); break;
        case 'look': hy = 0.62 * Math.sin(2 * Math.PI * k) * sm(s * 3); hx = -0.05 * s; break;
        case 'tilt': hz = 0.34 * sm(s * 1.8); hy = 0.16 * sm(s * 1.8); break;
        case 'laugh': by = Math.abs(Math.sin(k * Math.PI * 7)) * 0.03 * s; hx = -0.28 * sm(s * 2); L = -0.04 * s; break;
        case 'stare': B.head.rot[1] *= 1 - sm(s * 3); hx = 0.06 * s; eyeK = sm(s * 2); L = 0.05 * s; break;
        case 'slam': {
          const up = k < 0.35 ? sm(k / 0.35) : 0, down = k >= 0.35 ? Math.max(0, 1 - (k - 0.35) / 0.65) : 0;
          by = 0.05 * up - 0.02 * down; L = k < 0.35 ? -0.06 * up : 0.17 * sm(down * 1.4); hx = k < 0.35 ? -0.15 * up : 0.18 * down; eyeK = down;
          if (k >= 0.35 && !a.fired) { a.fired = true; SC.shake = Math.max(SC.shake, 0.07); sfx('thud'); if (!$('cine').classList.contains('show')) { buzz(25); retrigger($('app'), 'shake1'); } }
          break;
        }
        case 'juggle': hx = -0.12 * s; by = Math.abs(Math.sin(k * Math.PI * 5)) * 0.015 * s; actDice(B, k, s); break;
        case 'inhale': { const b = k < 0.62 ? sm(k / 0.62) : 1 - sm((k - 0.62) / 0.38); sx = 1 + 0.07 * b; hx = -0.22 * b; by = 0.018 * b; eyeK = -0.5 * b; break; }
        case 'owl': hy = 1.45 * sm(s * 1.4) * (a.dir || (a.dir = Math.random() < 0.5 ? -1 : 1)); hz = 0.08 * s; eyeK = 0.6 * s; break;
        case 'heave': Sw = Math.sin(4 * Math.PI * k) * 0.055 * s; hx = 0.12 * Math.sin(4 * Math.PI * k + 1.5) * s; by = -0.01 * s; break;
        case 'appraise': L = 0.11 * sm(s * 1.5); hz = 0.26 * sm(s * 1.5); eyeK = sm(s * 1.5); if (B.parts.jars) B.parts.jars.pos = [0, 0.035 * s + Math.sin(SC.t * 8) * 0.006 * s, 0]; break;
        case 'smug': L = -0.1 * sm(s * 1.6); hx = -0.17 * sm(s * 1.6); hz = -0.1 * s; eyeK = k > 0.6 && k < 0.85 ? 1 : 0; break;
        case 'glitch': { const st = Math.floor(k * 14); if (st % 3 === 1) { bx = ((st * 37) % 7 - 3) * 0.018; tint = [200, 225, 255, 0.55]; } by = 0.05 * s; hz = (st % 2 ? 0.1 : -0.1) * s; eyeK = st % 2; break; }
        case 'windup': {
          /* rears back, eyes flare, then lunges at the table; each demon adds its own flourish */
          const back = sm(Math.min(1, k / 0.72)), lunge = k >= 0.72 ? sm((k - 0.72) / 0.12) * (1 - sm((k - 0.88) / 0.12)) : 0;
          L = -0.13 * back * (1 - lunge) + 0.22 * lunge; hx = -0.24 * back * (1 - lunge) + 0.2 * lunge; by = 0.045 * back * (1 - lunge); eyeK = back;
          if (lunge > 0.5 && !a.fired) { a.fired = true; SC.shake = Math.max(SC.shake, id === 'butcher' ? 0.09 : 0.04); sfx(id === 'butcher' || id === 'digger' ? 'thud' : 'cock'); }
          if (id === 'gambler') actDice(B, k, 1);
          if (id === 'doctor') sx = 1 + 0.07 * back * (1 - lunge);
          if (id === 'tactician') hy = 0.7 * Math.sin(Math.PI * Math.min(1, k / 0.72));
          if (id === 'digger') Sw = Math.sin(k * 6 * Math.PI) * 0.05 * back;
          if (id === 'collector' && B.parts.jars) B.parts.jars.pos = [0, 0.05 * back, 0];
          if (id === 'dealer') hz = -0.18 * back;
          if (id === 'pale') { const st = Math.floor(k * 16); if (st % 3 === 1) { bx = ((st * 37) % 7 - 3) * 0.02; tint = [200, 225, 255, 0.6]; } by += 0.05 * back; }
          break;
        }
        case 'flinch': { const h = k < 0.2 ? k / 0.2 : 1 - sm((k - 0.2) / 0.8); L = -0.07 * h; hx = -0.22 * h; hz = 0.1 * h; eyeK = -0.4 * h; break; }
        case 'snicker': by = Math.abs(Math.sin(k * Math.PI * 4)) * 0.02 * s; hx = -0.15 * s; hz = 0.08 * s; eyeK = 0.6 * s; break;
        case 'stagger': {
          /* you got out of it: knocked back, shakes its head, glares */
          const h = k < 0.15 ? k / 0.15 : 1 - sm((k - 0.15) / 0.85);
          L = -0.15 * h; hx = -0.32 * h + 0.1 * sm(k); hy = Math.sin(k * 6 * Math.PI) * 0.22 * s; eyeK = k < 0.6 ? -0.5 * h : 0.8 * sm((k - 0.6) / 0.4) * (1 - k) * 2.5;
          if (!a.fired) { a.fired = true; SC.hit = Math.max(SC.hit, 0.45); }
          break;
        }
        case 'crumple': {
          /* perfect counter: thrown back hard, then slumps and its eyes gutter */
          const hit = k < 0.12 ? k / 0.12 : 1 - sm((k - 0.12) / 0.4), slump = sm((k - 0.3) / 0.3) * (1 - sm((k - 0.82) / 0.18));
          L = -0.2 * hit - 0.05 * slump; hx = -0.45 * hit + 0.38 * slump; hz = 0.16 * hit + 0.12 * slump; by = -0.05 * slump;
          eyeK = k > 0.3 && k < 0.85 ? (Math.floor(k * 30) % 3 ? -0.9 : -0.2) : -0.5 * hit;
          if (!a.fired) { a.fired = true; SC.hit = 1; SC.shake = Math.max(SC.shake, 0.06); sfx('impact'); }
          break;
        }
        case 'triumph': {
          /* the attack landed: leans in over the table and laughs, with its own flourish */
          const lean = sm(Math.min(1, k / 0.25)) * (1 - sm((k - 0.8) / 0.2));
          L = 0.16 * lean; hx = 0.12 * lean - 0.25 * sm((k - 0.3) / 0.2) * (1 - sm((k - 0.85) / 0.15)); by = Math.abs(Math.sin(k * Math.PI * 9)) * 0.03 * (k > 0.3 ? 1 : 0) * (1 - k); eyeK = lean;
          if (id === 'butcher' && k > 0.22 && !a.fired) { a.fired = true; SC.shake = Math.max(SC.shake, 0.09); sfx('thud'); }
          if (id === 'gambler') actDice(B, k, s);
          if (id === 'tactician') hy = 0.25 * Math.sin(k * 4 * Math.PI) * s;
          if (id === 'collector' && B.parts.jars) B.parts.jars.pos = [0, 0.04 * s + Math.sin(SC.t * 8) * 0.008 * s, 0];
          if (id === 'pale') { const st = Math.floor(k * 18); if (st % 3 === 1) { bx = ((st * 37) % 7 - 3) * 0.02; tint = [200, 225, 255, 0.55]; } }
          break;
        }
        case 'hurt': { const h = k < 0.12 ? k / 0.12 : 1 - sm((k - 0.12) / 0.88); L = -0.12 * h; hx = -0.42 * h; hz = 0.12 * h; break; }
      }
    }
  }
  if (B.stance === 'focus') { const p = 0.5 + 0.5 * Math.sin(SC.t * 5); L += 0.07; hx += 0.1; eyeK = Math.max(eyeK, 0.35 + 0.35 * p); B.head.rot[1] *= 0.3; }
  if (B.parts.jars && (!a || !['appraise', 'windup', 'triumph'].includes(a.id))) B.parts.jars.pos = [0, 0, 0];
  B.body.rot = [L, 0, Sw];
  B.body.pos = [bx, by, 0];
  B.body.scl[0] = B.body.scl[2] = sx;
  B.head.pos = [bx - 1.4 * Math.sin(Sw), 1.4 * Math.cos(L) + by, 1.4 * Math.sin(L)];
  B.head.rot[0] += hx; B.head.rot[1] += hy; B.head.rot[2] = (frac < 0.35 ? B.head.rot[2] : 0) + hz;
  const e0 = SC.rage ? [255, 40, 30] : B.eyeBase;
  for (let i = 0; i < 3; i++) B.eye[i] = Math.max(0, Math.min(255, e0[i] * (1 + eyeK * 0.6) + 70 * Math.max(0, eyeK)));
  if (tint) B.root.tint = tint;
}

/* ---------- v34: manga-style boss entrance (three panels slam onto a page) ---------- */
const MANGA = {
  butcher: {sfx: ['ギリッ', 'ドン!!'], p2: 'lean', roll: -0.08},
  gambler: {sfx: ['カラ…', 'カラカラッ'], p2: 'tilt', roll: 0.1},
  doctor: {sfx: ['シュー…', 'スゥゥ…'], p2: 'stare', roll: -0.05},
  tactician: {sfx: ['カチッ', 'ギギギ…'], p2: 'look', roll: 0.06},
  digger: {sfx: ['ザッ', 'ザクッ'], p2: 'lean', roll: -0.1},
  collector: {sfx: ['コト…', 'ジィ…'], p2: 'tilt', roll: 0.08},
  dealer: {sfx: ['パラッ', 'パラララ'], p2: 'smug', roll: -0.06},
  pale: {sfx: ['……', 'ゾワッ'], p2: 'stare', roll: 0.12}
};
const MANGA_ENV = {amb: [0.16, 0.15, 0.15], lights: [{pos: [1.1, 2.3, -0.5], c: [1, 1, 1], i: 1.9, k: 0.3}, {pos: [-1.3, 1.5, -1.0], c: [1, 1, 1], i: 0.5, k: 0.3}]};
const MANGA_SHOT = {
  eyes: {pos: [0.0, 1.63, -0.82], tgt: [0, 1.61, -1.3], fov: 0.5, fovH: 1.15},
  face: {pos: [0.46, 1.6, -0.74], tgt: [0, 1.62, -1.4], fov: 0.62, fovH: 1.2},
  full: {pos: [-0.34, 0.98, -0.2], tgt: [0, 1.34, -1.45], fov: 0.8, fovH: 0.7}
};
function mangaLines(c, W, H, kind, seed) {
  let s = seed; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  c.fillStyle = '#111';
  if (kind === 'par') {
    c.save(); c.translate(W / 2, H / 2); c.rotate(-0.5);
    for (let i = 0; i < 70; i++) { const y = (R() - 0.5) * H * 1.8, x0 = (R() - 0.5) * W * 1.6, len = W * (0.25 + R() * 0.6), w = 0.6 + R() * 1.8; c.fillRect(x0, y, len, w); }
    c.restore(); return;
  }
  const cx = W / 2, cy = H * (kind === 'focusHi' ? 0.36 : 0.5), r0 = Math.min(W, H) * (kind === 'focusHi' ? 0.42 : 0.34), M = Math.hypot(W, H);
  for (let i = 0; i < 110; i++) {
    const a = R() * Math.PI * 2, w = 0.003 + R() * 0.011, r1 = r0 * (0.9 + R() * 0.7);
    c.beginPath(); c.moveTo(cx + Math.cos(a) * r1 * 1.25, cy + Math.sin(a) * r1); c.lineTo(cx + Math.cos(a - w) * M, cy + Math.sin(a - w) * M); c.lineTo(cx + Math.cos(a + w) * M, cy + Math.sin(a + w) * M); c.fill();
  }
}
/* renders the boss into a panel as black/white ink with screentone; the eyes stay red */
function mangaShot(cv, shot, lines, seed, roll) {
  const B = SC.boss; if (!B) return;
  const W = cv.width, H = cv.height, c = cv.getContext('2d');
  const off = mangaShot.off || (mangaShot.off = document.createElement('canvas'));
  off.width = W; off.height = H; const o = off.getContext('2d', {willReadFrequently: true});
  o.clearRect(0, 0, W, H);
  const keep = B.root.tint; B.root.tint = null;
  for (let i = 0; i < 3; i++) B.eye[i] = [255, 30, 30][i];
  const sh = MANGA_SHOT[shot], wide = shot === 'full' && W / H > 1.3, cam = {pos: sh.pos, tgt: wide ? [sh.tgt[0], sh.tgt[1] + 0.1, sh.tgt[2]] : sh.tgt, fov: Math.max(sh.fov + (wide ? 0.12 : 0), 2 * Math.atan(Math.tan(sh.fovH / 2) / (W / H)))};
  render3D(o, W, H, [B.root], cam, MANGA_ENV);
  B.root.tint = keep;
  const img = o.getImageData(0, 0, W, H), d = img.data, A = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) A[i] = d[i * 4 + 3] > 30 ? 1 : 0;
  const ow = Math.max(1, Math.round(W / 220));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!A[i]) continue;
    const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
    const edge = x < ow || y < ow || x >= W - ow || y >= H - ow || !A[i - ow] || !A[i + ow] || !A[i - ow * W] || !A[i + ow * W];
    let v;
    if (edge) v = 14;
    else if ((r > 150 && g < 110 && b < 110) || (Math.max(r, g, b) - Math.min(r, g, b) > 120 && Math.max(r, g, b) > 175)) { d[p] = 205; d[p + 1] = 22; d[p + 2] = 28; d[p + 3] = 255; continue; }
    else {
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      v = l < 40 ? 16 : l < 92 ? (((x >> 1) + (y >> 1)) & 1 ? 34 : 120) : l < 165 ? ((x & 3) === 0 && (y & 3) === 0 ? 70 : 200) : 246;
    }
    d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = 255;
  }
  o.putImageData(img, 0, 0);
  c.clearRect(0, 0, W, H);
  if (lines) mangaLines(c, W, H, lines, seed);
  c.save(); c.translate(W / 2, H / 2); c.rotate(roll || 0); c.drawImage(off, -W / 2, -H / 2); c.restore();
}
/* advances the boss pose without the table scene (the scene loop is paused under a cutscene) */
function mangaPose(dt) {
  const B = SC.boss; if (!B) return; SC.t += dt; const t = SC.t;
  B.head.rot[0] = Math.sin(t * 1.3) * 0.03; B.head.rot[1] = Math.sin(t * 0.55) * 0.1; B.head.rot[2] = 0; B.body.scl[1] = 1;
  if (B.parts.dice) B.parts.dice.forEach((d, i) => { const a = t * 0.9 + i * Math.PI; d.pos = [Math.cos(a) * 0.46, 1.52 + Math.sin(t * 2 + i) * 0.05, Math.sin(a) * 0.22 + 0.05]; d.rot = [t * 1.3 + i, t * 0.9, 0]; });
  bossActs(B, dt, 1, true);
}
function mangaLive(tok, cv, shot, lines, seed, roll, ms) {
  return new Promise(res => {
    const t0 = performance.now(); let last = t0, fr = 0;
    const f = now => {
      if (!tok.alive || !$('cine').contains(cv)) return res();
      mangaPose(Math.min(0.05, (now - last) / 1000)); last = now;
      if (fr++ % (LOWPOWER ? 3 : 2) === 0) mangaShot(cv, shot, lines, seed, roll);
      const el = now - t0; if (el >= (RM ? 0 : ms * SPEED) && (!SC.boss.act || el > ms * 1.6 || RM)) { mangaShot(cv, shot, lines, seed, roll); return res(); }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}
const mangaOk = () => S && S.boss && MANGA[S.boss.id] && SC.boss && S.mode !== 'pvp' && !BOT;
function mangaIntro(done) {
  const id = S.boss.id, M = MANGA[id], c = $('cine'), line = bossLine('intro');
  S.mangaSaid = !!line;
  c.classList.add('manga');
  c.innerHTML = `<div class="mgp">
      <div class="mp p1"><canvas></canvas><b class="sfx s1">${M.sfx[0]}</b></div>
      <div class="mp p2"><canvas></canvas>${line ? `<div class="bub"><span></span></div>` : ''}</div>
      <div class="mp p3"><canvas></canvas><b class="sfx s2">${M.sfx[1]}</b>
        <div class="cap"><div class="kick">${stageLabel()}${S.boss.elite ? ' · ' + t('elite_kick') : ''}</div><div class="pas">${esc(t('p_' + id))}</div></div>
        <div class="nmb"><div class="ep">「${esc(t('ep_' + id))}」</div><div class="nm h">${t('b_' + id)}</div><div class="pips ${S.maxHp[2] > 8 ? 'many' : ''}">${pipRow(S.maxHp[2])}</div></div>
      </div>
    </div><div class="skip">${t('skip')}</div>`;
  c.classList.add('show');
  const q = s => c.querySelector(s), dpr = Math.min(2, window.devicePixelRatio || 1) * 0.8;
  const cvs = [...c.querySelectorAll('.mp canvas')];
  cvs.forEach(cv => { const r = cv.parentNode.getBoundingClientRect(), k = Math.min(dpr, Math.sqrt(360000 / Math.max(1, r.width * r.height))); cv.width = Math.max(60, Math.round(r.width * k)); cv.height = Math.max(60, Math.round(r.height * k)); });
  const slam = (el, from) => anim(el, [{opacity: 0, transform: from}, {opacity: 1, transform: 'none', offset: 0.6}, {opacity: 1, transform: 'none'}], 320, {easing: 'cubic-bezier(.2,1.4,.4,1)'});
  const pop = el => anim(el, [{opacity: 0, transform: 'scale(2.6) rotate(-14deg)'}, {opacity: 1, transform: 'scale(.92) rotate(-10deg)', offset: .7}, {opacity: 1, transform: 'scale(1) rotate(-10deg)'}], 300);
  const B = SC.boss; B.act = null; SC.rage = false;
  runCine(async tok => {
    sfx('deal');
    /* panel 1: the eyes */
    bossAct('stare', true);
    const l1 = mangaLive(tok, cvs[0], 'eyes', 'focus', 11, 0, 700);
    slam(q('.p1'), 'translateX(-30%) scale(1.15)'); if (!await step(tok, 160)) return;
    sfx('thud'); pop(q('.s1'));
    await l1; if (!await step(tok, 250)) return;
    /* panel 2: the face, with a line */
    bossAct(M.p2, true);
    const l2 = mangaLive(tok, cvs[1], 'face', 'par', 23, M.roll, 900);
    slam(q('.p2'), 'translateX(30%) scale(1.1)'); sfx('cock');
    if (!await step(tok, 300)) return;
    const bub = q('.bub');
    if (bub) {
      anim(bub, [{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.06)', offset: .7}, {opacity: 1, transform: 'none'}], 240);
      const sp = bub.querySelector('span'), chars = [...line];
      if (voiceMode === 'tts') voiceSpeak(id, line);
      for (let i = 0; i < chars.length; i++) { sp.textContent += chars[i]; voiceBlip(id, chars[i], i); if (!await step(tok, 34)) return; }
    }
    await l2; if (!await step(tok, 380)) return;
    /* panel 3: full body and the signature move */
    const sig = ACT_SIG[id]; bossAct(sig, true);
    const l3 = mangaLive(tok, cvs[2], 'full', 'focusHi', 37, -M.roll * 0.6, ACT_DUR[sig] * 1000 + 150);
    slam(q('.p3'), 'translateY(25%) scale(1.12)'); if (!await step(tok, 240)) return;
    sfx('thud'); retrigger(c, 'shake1'); pop(q('.s2'));
    if (!await step(tok, 260)) return;
    anim(q('.nmb'), [{opacity: 0, transform: 'translateX(-40%) skewX(-12deg)'}, {opacity: 1, transform: 'none'}], 320, {easing: 'cubic-bezier(.2,1.3,.4,1)'});
    anim(q('.cap'), [{opacity: 0, transform: 'translateY(-12px)'}, {opacity: 1, transform: 'none'}], 300);
    if (!await step(tok, 260)) return;
    for (const p of c.querySelectorAll('.nmb .pip')) { p.classList.add('on', 'e'); anim(p, [{transform: 'scale(1.8)'}, {transform: 'none'}], 200); sfx('tick'); if (!await step(tok, 70)) return; }
    await l3; if (!await step(tok, 1500)) return;
    anim(q('.mgp'), [{opacity: 1, transform: 'none', filter: 'none'}, {opacity: 0, transform: 'scale(1.08) rotate(-1deg)', filter: 'brightness(3)'}], 420);
    await step(tok, 400);
  }, () => { B.act = null; closeCine(); c.classList.remove('manga'); setRage(!!(S && S.boss && S.boss.phase2)); done(); });
}

/* ---------- v34: demon attacks are staged — wind-up before, a live face during, and a different ending for success and failure ---------- */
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
/* before: the camera pushes in, the attack's name slams onto the table while the demon winds up */
async function atkPre(q) {
  const B = SC.boss; if (!B || BOT) return;
  SC.atk = true; B.stance = null;
  bossAct('windup', true); buzz([30, 40, 30]); sfx('deal');
  atkCam(true, 650);
  $('app').classList.add('tense', 'atkcam');
  atkBanner(`<small>${esc(t('b_' + q.boss))}</small><b class="h">${BOSS_QTE[q.boss].icon} ${esc(t('qt_' + q.id))}</b>`, 'pre', 1350);
  await wait(1250);
  B.stance = 'focus';
}
/* during: a small live view of the demon in the QTE header, flinching at your hits and sneering at your misses */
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
/* after: success knocks it back (perfect makes it crumple), failure lets it lean in and gloat */
async function atkPost(q, res, line) {
  const B = SC.boss; mgReact = null;
  if (!B || BOT) { SC.atk = false; $('app').classList.remove('atkcam'); return; }
  B.stance = null;
  const act = res === 'fail' ? 'triumph' : res === 'perfect' ? 'crumple' : 'stagger';
  bossAct(act, true);
  if (res === 'fail') { buzz([40, 30, 90]); setTimeout(() => taunt('miss', 1, true), D(250)); }
  atkBanner(`<b class="h">${t('qres_' + res)}</b><span>${esc(line)}</span>`, 'post r-' + res, ACT_DUR[act] * 1000 + 200);
  await wait(ACT_DUR[act] * 1000);
  $('app').classList.remove('tense', 'atkcam');
  await atkCam(false, 480);
  SC.atk = false; SC.nextAct = SC.t + 2;
}
