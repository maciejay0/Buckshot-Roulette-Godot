/* ---------- v44: the screens after "start" keep the main menu's look ----------
   the 3D scene stays behind the pre-run screens (menu panel fades out, camera eases in), a step bar shows where you are
   in run setup, cards share the menu's plates / medallions / focus states, picking a card plays a short "lock-in"
   animation and sound, and a curtain wipe carries you from the last pick to the table */
const FE_ANIM = !navigator.webdriver && !BOT;

function feOn() { return $('ov-menu').classList.contains('show'); }
/* called every frame from the scene loop: dim the menu when something sits on top of it */
let FE_LAST = null;
function feTick() {
  const m = $('ov-menu'), on = m.classList.contains('show');
  if (!on) { const o = [...document.querySelectorAll('.ov.show')].pop(); if (o && o.querySelector('h2:not(.fetitle)')) feDecorate(o.id, null, null, true); }
  const top = on ? [...document.querySelectorAll('.ov.show')].filter(o => o !== m).pop() || null : null;
  if (top && top.querySelector('h2:not(.fetitle)')) feDecorate(top.id);
  if (top === FE_LAST) return;
  if (FE_LAST) FE_LAST.classList.remove('fetop'); if (top) top.classList.add('fetop'); FE_LAST = top;
  m.classList.toggle('under', !!top);
  document.body.classList.toggle('feon', !!top);
}

/* step bar for run setup */
function feSteps(cur, kind) {
  if (!feOn() || !cur) return '';
  let st;
  if (kind === 'camp') { const c = sysCfg(); st = ['diff', 'talent'].concat(c.fate ? ['fate'] : [], c.gun ? ['gun'] : []); }
  else if (kind === 'chal') st = ['diff', 'talent', 'fate', 'gun'];
  else return '';
  const i = st.indexOf(cur); if (i < 0) return '';
  return `<div class="festeps" aria-label="${t('fe_step', {n: i + 1, m: st.length})}">${st.map((s, j) => `<span class="${j < i ? 'done' : j === i ? 'cur' : ''}"><i>${j < i ? '✓' : j + 1}</i>${t('fe_s_' + s)}</span>`).join('<b></b>')}</div>`;
}
function feDecorate(id, step, kind, inRun) {
  const ov = $(id); if (!ov || (!inRun && !feOn())) return;
  if (!inRun) ov.classList.add('fe');
  const h = ov.querySelector('h2'); if (h && !ov.querySelector('.festeps')) h.insertAdjacentHTML('beforebegin', feSteps(step, kind));
  if (h) { h.removeAttribute('style'); h.classList.add('fetitle'); h.textContent = h.textContent.replace(/^[^\p{L}\p{N}]+/u, ''); }
  ov.querySelectorAll(':scope>#d-go').forEach(b => b.classList.add('fego'));
  ov.querySelectorAll(':scope>#hub-back,:scope>#d-back,:scope>#c-back,:scope>#st-back,:scope>#t-back,:scope>#su-back').forEach(b => b.classList.add('feback'));
  ov.querySelectorAll('.card').forEach((c, n) => c.style.setProperty('--n', n));
}
/* keep the dimming in step with overlays opening and closing (not a frame late) */
const _feShow = show, _feHide = hide;
show = function (id, html) { _feShow(id, html); feTick(); };
hide = function (id) { _feHide(id); feTick(); };
const runKind = () => (runCfg && runCfg.kind) || 'camp';

/* the setup screen: difficulty plates with skull pips, a sticky start button, back as a top-left link */
const _showSetup = showSetup;
showSetup = function (kind, go, chal) {
  _showSetup(kind, go, chal);
  if (!feOn()) return;
  const ov = $('ov-mode'); feDecorate('ov-mode', 'diff', kind);
  ov.querySelectorAll('[data-diff]').forEach(b => { const n = {easy: 1, normal: 2, hard: 3}[b.dataset.diff]; const sk = o => `<svg viewBox="0 0 24 24" class="${o}" aria-hidden="true">${MI.skull}</svg>`; b.innerHTML = `<span class="dpip">${sk('').repeat(n)}${sk('o').repeat(3 - n)}</span>${b.innerHTML}`; });
  const go1 = $('su-go'); go1.classList.add('fego'); go1.innerHTML = `<span>${go1.textContent.replace(/^[^\p{L}\p{N}]+/u, '')}</span><small>${t('fe_next_' + (kind === 'camp' ? 'camp' : 'chal'))}</small>`;
  $('su-back').classList.add('feback');
};
const _showTalents = showTalents;
showTalents = function () { _showTalents(); feDecorate('ov-talent', 'talent', runKind()); const b = $('t-back'); if (b && feOn()) b.classList.add('feback'); };
const _showFates = showFates;
showFates = function (talent, cb) { _showFates(talent, cb); if (!cb) feDecorate('ov-fate', 'fate', runKind()); };
const _showGunMods = showGunMods;
showGunMods = function (cb) { _showGunMods(cb); feDecorate('ov-gun', 'gun', runKind()); };

/* hover / focus tick on cards, like the menu */
let FE_HOV = null;
document.addEventListener('pointerover', e => {
  const c = e.target.closest && e.target.closest('.ov.show .card:not([disabled]),.ov.show .fego');
  if (c === FE_HOV) return; FE_HOV = c;
  if (c && matchMedia('(hover:hover)').matches && actx && actx.state === 'running') sfx('m_hover');
});

/* picking a card: the chosen one locks in, the rest fall away, then its own handler runs */
document.addEventListener('click', e => {
  if (!FE_ANIM || SPEED < 0.5) return;
  const c = e.target.closest && e.target.closest('.ov.show button.card');
  if (!c || c.disabled || c.__fePass) return;
  const ov = c.closest('.ov'); if (!ov || ov.classList.contains('fepick') || !c.onclick) return;
  e.stopImmediatePropagation(); e.preventDefault();
  ov.classList.add('fepick'); c.classList.add('picked'); sfx('m_pick');
  setTimeout(() => { ov.classList.remove('fepick'); c.classList.remove('picked'); c.__fePass = true; c.click(); c.__fePass = false; }, 330);
}, true);

/* curtain wipe from the last setup pick into the run */
const _newRun = newRun;
newRun = function (...a) {
  if (!FE_ANIM || !feOn()) return _newRun(...a);
  const w = $('fewipe') || document.body.appendChild(Object.assign(document.createElement('div'), {id: 'fewipe', innerHTML: '<i></i><i></i><b class="h"></b>'}));
  w.querySelector('b').textContent = t('fe_table');
  w.classList.remove('open'); w.classList.add('show'); sfx('m_wipe');
  setTimeout(() => { _newRun(...a); w.classList.add('open'); setTimeout(() => w.classList.remove('show', 'open'), 700); }, 520);
};

Object.assign(SFX2, {
  m_pick: t => { sN(t, 0.05, 'lowpass', 2500, 900, 0.5); sO(t, 'sine', 160, 60, 0.18, 0.5); sO(t + 0.02, 'triangle', 1320, 1320, 0.12, 0.12, {rev: 0.4}); sO(t + 0.07, 'triangle', 1760, 1760, 0.14, 0.09, {rev: 0.5}); },
  m_wipe: t => { sN(t, 0.45, 'bandpass', 400, 1800, 0.35, {q: 1.5}); sO(t + 0.42, 'sine', 90, 38, 0.5, 0.7, {rev: 0.4}); sN(t + 0.42, 0.08, 'lowpass', 1200, 300, 0.5); }
});
SFX_TRIM.m_pick = 1; SFX_TRIM.m_wipe = 1;
