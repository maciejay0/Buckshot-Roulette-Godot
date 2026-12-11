/* ---------- v43: the main menu, made to feel like a real game's front end ----------
   a press-start title card, a logo with an emblem, a proper menu list with line icons, descriptions,
   focus / hover states, keyboard navigation and sounds, a nameplate for the demon on show, rotating tips,
   record badges, and quiet menu music */
const MI = {
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  skull: '<path d="M12 3.2a7.8 7.8 0 0 0-7.8 7.8c0 2.8 1.5 4.8 3.4 5.9v3.1h8.8v-3.1c1.9-1.1 3.4-3.1 3.4-5.9A7.8 7.8 0 0 0 12 3.2z"/><circle cx="9" cy="11" r="1.7"/><circle cx="15" cy="11" r="1.7"/><path d="M10.4 20v-2.4M13.6 20v-2.4M11.2 14.6l.8-1.2.8 1.2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13h2M12 13h2M16 13h1M8 16.5h2M12 16.5h2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
  book: '<path d="M12 6.5C10 5 7 4.6 3.5 5v13.5c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5zM12 6.5V20"/>',
  trophy: '<path d="M7.5 4h9v4.5a4.5 4.5 0 0 1-9 0zM7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13v3.5M8.5 20h7M9.5 16.5h5V20h-5z"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  chev: '<path d="M9 5.5l6.5 6.5L9 18.5"/>'
};
const mi = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${MI[k]}</svg>`;
/* the emblem behind the logo: a revolver cylinder with one red chamber */
const EMBLEM = `<svg class="memb" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="mg1" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#3a3532"/><stop offset="1" stop-color="#121010"/></radialGradient>
  <radialGradient id="mg2" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".6" stop-color="#a0141b"/><stop offset="1" stop-color="#3a0507"/></radialGradient></defs>
  <g class="cyl"><circle cx="100" cy="100" r="88" fill="url(#mg1)" stroke="#6b5a2c" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2 - Math.PI / 2, x = 100 + Math.cos(a) * 52, y = 100 + Math.sin(a) * 52; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21" fill="${i === 0 ? 'url(#mg2)' : '#050404'}" stroke="#8a7440" stroke-width="2.5"/>`; }).join('')}
  <circle cx="100" cy="100" r="13" fill="#050404" stroke="#8a7440" stroke-width="2.5"/>
  ${[0, 1, 2, 3, 4, 5].map(i => { const a = (i + 0.5) / 6 * Math.PI * 2 - Math.PI / 2; return `<path d="M${(100 + Math.cos(a) * 78).toFixed(1)} ${(100 + Math.sin(a) * 78).toFixed(1)}L${(100 + Math.cos(a) * 88).toFixed(1)} ${(100 + Math.sin(a) * 88).toFixed(1)}" stroke="#6b5a2c" stroke-width="5"/>`; }).join('')}</g></svg>`;
const SHELL_IC = '<i class="mshell" aria-hidden="true"></i>';

function menuHTML(has) {
  const sv = has ? store.get(SAVE_KEY, null) : null, dk = dayKey(), dr = stats.dailies[dk];
  const chalN = CHALLENGES.filter(c => stats.chal[c.id]).length;
  const item = (id, ic, label, desc, cls) => `<button class="mitem ${cls || ''}" id="${id}">${SHELL_IC}<span class="mic">${mi(ic)}</span><span class="mtx"><b>${label}</b><small>${desc}</small></span><span class="mch">${mi('chev')}</span></button>`;
  const ttl = lang === 'zh' ? '最后一发' : 'LAST SHELL';
  const contDesc = sv && sv.stage ? t('mm_cont_d', {n: sv.stage}) : t('mm_cont_d0');
  return `
    <canvas id="menucv"></canvas>
    <div class="mtop">
      <div class="mlogo ${lang === 'zh' ? 'cjk' : 'lat'}">${EMBLEM}<h1 class="mtitle${lang === 'zh' ? '' : ' h'}" data-t="${ttl}">${ttl}</h1>
        <div class="msubt h"><i></i>${lang === 'zh' ? 'LAST SHELL' : lang === 'ja' ? '最後の一発' : 'ONE MORE ROUND'}<i></i></div></div>
      <p class="mtag">${t('m_tag')}</p>
    </div>
    <div class="mpress" id="m-press"><span class="h">${t('mm_press')}</span></div>
    <div class="mpanel">
      <nav class="mlist">
        ${has ? item('m-cont', 'play', t('cont').replace(/^▶\s*/, ''), contDesc, 'go') : ''}
        <button class="mitem main" id="m-camp">${SHELL_IC}<span class="mic">${mi('skull')}</span><span class="mtx"><b>${t('m_start').replace(/^💀\s*/, '')}</b><small class="msub">${t('diff_' + menuDiff)}${menuTwisted ? ' · ☣ ' + t('twisted') : ''} · ${t('mm_camp_d')}</small></span><span class="mch">${mi('chev')}</span></button>
        ${item('m-daily', 'cal', t('m_daily'), dr ? (dr.clear ? t('mm_daily_won', {d: dk}) : t('mm_daily_try', {d: dk, n: dr.tries || 0})) : t('mm_daily_d', {d: dk}))}
        ${item('m-chal', 'target', t('m_chal'), t('mm_chal_d', {n: chalN, m: CHALLENGES.length}))}
      </nav>
      <div class="mcats">
        <button id="m-rules">${mi('book')}<b>${t('m_rules')}</b></button>
        <button id="m-collect">${mi('trophy')}<b>${t('m_collect')}</b><small>${ach.length}/${ACH_N}</small></button>
        <button id="m-set">${mi('gear')}<b>${t('m_settings')}</b></button>
      </div>
      <div class="mfoot">
        <div class="mbadges"><span>🏁 <b>${stats.best || 0}</b>/5</span><span>👑 <b>${stats.clears || 0}</b></span><span>💀 <b>${stats.kills || 0}</b></span><span>🏆 <b>${ach.length}</b></span></div>
        <div class="mtip" id="m-tip"></div>
      </div>
    </div>
    <div class="mplate" id="m-plate"><small>${t('mm_tonight')}</small><b></b><i></i></div>
    <div class="mver h">${VERSION}</div>`;
}

/* rotating tips */
let MTIP = {i: 0, timer: null};
function menuTips() {
  clearInterval(MTIP.timer);
  const el = $('m-tip'); if (!el) return;
  const list = (TEXT[lang].mm_tips || TEXT.zh.mm_tips), show1 = () => { const e = $('m-tip'); if (!e) return clearInterval(MTIP.timer); e.classList.remove('on'); setTimeout(() => { e.innerHTML = `<i>${t('mm_tip')}</i>${list[MTIP.i++ % list.length]}`; e.classList.add('on'); }, 260); };
  const glitch = () => { const ti = document.querySelector('#ov-menu .mtitle'); if (!ti) return; ti.classList.remove('gl'); void ti.offsetWidth; ti.classList.add('gl'); setTimeout(() => ti.classList.remove('gl'), 420); if (actx && actx.state === 'running' && MM.on) sfx('m_glitch'); };
  MTIP.i = rnd(list.length); show1(); MTIP.timer = setInterval(() => { show1(); if (Math.random() < 0.6) setTimeout(glitch, 2500); }, 6500);
}
/* the demon on show changes every few seconds: show its name and epithet */
function menuPlate(id) {
  const el = $('m-plate'); if (!el || !id) return;
  el.classList.remove('on');
  setTimeout(() => { const e = $('m-plate'); if (!e) return; e.querySelector('b').textContent = t('b_' + id); e.querySelector('i').textContent = t('ep_' + id) !== 'ep_' + id ? t('ep_' + id) : ''; e.classList.add('on'); }, 350);
}
/* press-start title card: once per visit (skipped for automated browsers so tests can click straight through) */
let MINTRO = !!navigator.webdriver;
function bindMenu(has) {
  const ov = $('ov-menu');
  const hoverSnd = () => { if (actx && actx.state === 'running') sfx('m_hover'); };
  ov.querySelectorAll('.mitem,.mcats button').forEach(b => { b.addEventListener('pointerenter', hoverSnd); b.addEventListener('focus', hoverSnd); });
  if (!MINTRO) {
    ov.classList.add('intro');
    const go = e => {
      if (!ov.classList.contains('intro')) return;
      e && e.preventDefault && e.preventDefault(); e && e.stopPropagation && e.stopPropagation();
      MINTRO = true; audioInit(); ov.classList.remove('intro'); ov.classList.add('enter'); sfx('m_start'); retrigger(ov, 'flashin');
      setTimeout(() => ov.classList.remove('enter'), 1400);
      document.removeEventListener('keydown', key, true);
      const f = ov.querySelector('.mitem'); if (f && matchMedia('(hover:hover)').matches) f.focus({preventScroll: true});
    };
    const key = e => { if (ov.classList.contains('show') && ov.classList.contains('intro')) go(e); };
    $('m-press').addEventListener('pointerdown', go); ov.querySelector('.mtop').addEventListener('pointerdown', go);
    document.addEventListener('keydown', key, true);
  }
  menuTips(); if (MENU.id) menuPlate(MENU.id);
}
/* arrow keys move between menu items; Enter activates the focused one */
document.addEventListener('keydown', e => {
  const ov = $('ov-menu'); if (!ov || !ov.classList.contains('show') || ov.classList.contains('intro')) return;
  if (typeof topOverlay === 'function' && topOverlay() !== ov) return;
  const items = [...ov.querySelectorAll('.mitem,.mcats button')], i = items.indexOf(document.activeElement);
  if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
    const n = i < 0 ? 0 : (i + (e.code === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[n].focus(); e.preventDefault(); e.stopPropagation();
  } else if ((e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') && i >= 0) { items[i].click(); e.preventDefault(); e.stopPropagation(); }
}, true);

/* ===== menu music: a low drone and a sparse music box in a minor key, only while the menu is up ===== */
const MM = {on: false, timer: null, nodes: [], master: null};
function mmNote(t, f, v) {
  const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); g.connect(MM.master);
  for (const [ty, m, k] of [['sine', 1, 1], ['triangle', 2.003, 0.35], ['sine', 3.01, 0.12]]) { const o = actx.createOscillator(), og = actx.createGain(); o.type = ty; o.frequency.value = f * m; og.gain.value = k; o.connect(og); og.connect(g); o.start(t); o.stop(t + 2.5); }
}
function menuMusicStart() {
  if (MM.on || !sound || !actx || actx.state !== 'running' || SPEED < 0.5) return;
  try {
    MM.on = true; const B = sfxBus(), t0 = actx.currentTime;
    const master = MM.master = actx.createGain(); master.gain.setValueAtTime(0.0001, t0); master.gain.exponentialRampToValueAtTime(0.55, t0 + 3); master.connect(B.dry);
    const rv = actx.createGain(); rv.gain.value = 0.8; master.connect(rv); rv.connect(B.conv);
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240; lp.Q.value = 3;
    const lfo = actx.createOscillator(), lg = actx.createGain(); lfo.frequency.value = 0.06; lg.gain.value = 110; lfo.connect(lg); lg.connect(lp.frequency);
    const dg = actx.createGain(); dg.gain.value = 0.05; lp.connect(dg); dg.connect(master);
    for (const f of [55, 55.35, 82.41]) { const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t0); MM.nodes.push(o); }
    lfo.start(t0); MM.nodes.push(lfo);
    const sc = [220, 246.94, 261.63, 293.66, 329.63, 349.23, 415.3, 440, 493.88, 523.25, 587.33, 659.25];
    let k = 7, beat = 0;
    MM.timer = setInterval(() => {
      if (!MM.on || !actx) return; const t = actx.currentTime + 0.05; beat++;
      k = Math.max(0, Math.min(sc.length - 1, k + [-2, -1, -1, 0, 1, 1, 2][rnd(7)]));
      if (Math.random() < 0.78) mmNote(t, sc[k] * 2, 0.05);
      if (beat % 4 === 1) mmNote(t, sc[Math.max(0, k - 7)], 0.035);
      if (beat % 8 === 0) { const g = actx.createGain(); g.connect(master); for (let i = 0; i < 2; i++) { const o = actx.createOscillator(), og = actx.createGain(); o.frequency.setValueAtTime(62, t + i * 0.22); o.frequency.exponentialRampToValueAtTime(38, t + i * 0.22 + 0.16); og.gain.setValueAtTime(0.0001, t + i * 0.22); og.gain.exponentialRampToValueAtTime(0.16 - i * 0.05, t + i * 0.22 + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.2); o.connect(og); og.connect(g); o.start(t + i * 0.22); o.stop(t + i * 0.22 + 0.25); } }
    }, 1150);
  } catch (e) { MM.on = false; }
}
function menuMusicStop() {
  if (!MM.on) return; MM.on = false; clearInterval(MM.timer);
  try { const t = actx.currentTime, g = MM.master.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(0.0001, t + 0.9); } catch (e) {}
  const ns = MM.nodes, m = MM.master; MM.nodes = [];
  setTimeout(() => { ns.forEach(n => { try { n.stop(); } catch (e) {} }); try { m.disconnect(); } catch (e) {} }, 1000);
}
/* called from the scene loop every frame */
function menuMusicTick(menuOn) {
  const want = menuOn && MINTRO && sound && !$('ov-menu').classList.contains('intro') && store.get('br_music', true);
  if (want && !MM.on) menuMusicStart(); else if (!want && MM.on) menuMusicStop();
}
Object.assign(SFX2, {
  m_glitch: t => { sN(t, 0.05, 'highpass', 3000, 6000, 0.12); sO(t, 'square', 140, 90, 0.08, 0.05); sN(t + 0.1, 0.04, 'bandpass', 4000, 2000, 0.08, {q: 5}); },
  m_hover: t => { sO(t, 'square', 1900, 1500, 0.025, 0.14); sN(t, 0.02, 'highpass', 5000, 5000, 0.05); },
  m_start: t => { sN(t, 0.09, 'bandpass', 1500, 800, 0.5, {q: 3}); sO(t, 'square', 700, 380, 0.06, 0.18); sN(t + 0.16, 0.09, 'bandpass', 2300, 1200, 0.45, {q: 3}); sO(t + 0.17, 'square', 900, 600, 0.05, 0.18); sO(t + 0.2, 'sine', 70, 40, 0.6, 0.6, {rev: 0.5}); }
});
SFX_TRIM.m_hover = 1; SFX_TRIM.m_start = 0.8;

/* drifting smoke and film grain, drawn into the menu canvas (cheaper than animated CSS layers) */
let MGRAIN = null;
function menuOverlay(c, W, H, t) {
  if (!MGRAIN) {
    const g = document.createElement('canvas'); g.width = g.height = 128; const x = g.getContext('2d'), d = x.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; }
    x.putImageData(d, 0, 0); MGRAIN = c.createPattern(g, 'repeat');
  }
  c.save();
  for (let i = 0; i < 4; i++) {
    const x = ((t * (0.012 + i * 0.006) + i * 0.29) % 1.4 - 0.2) * W, y = H * (0.42 + 0.12 * Math.sin(t * 0.07 + i * 1.7) + i * 0.05), r = W * (0.35 + 0.1 * i);
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(150,128,112,${0.07 - i * 0.01})`); g.addColorStop(1, 'rgba(150,128,112,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (!LOWPOWER) { c.globalCompositeOperation = 'overlay'; c.translate(Math.random() * 128 | 0, Math.random() * 128 | 0); c.fillStyle = MGRAIN; c.fillRect(-128, -128, W + 128, H + 128); }
  c.restore();
}
