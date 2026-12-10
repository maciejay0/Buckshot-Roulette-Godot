/* ---------- v33: platforms — keyboard, iOS/Android quirks, back button, PWA install/offline ---------- */
const FINE = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
document.documentElement.classList.toggle('fine', FINE);
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone);

/* viewport height for browsers without dvh (older iOS Safari): --vh follows the visible height */
function setVh() { document.documentElement.style.setProperty('--vh', (window.innerHeight / 100) + 'px'); }
setVh(); window.addEventListener('resize', setVh); window.addEventListener('orientationchange', () => setTimeout(setVh, 300));

/* audio: iOS/Android only start sound inside a user gesture; unlock on the first one, pause when hidden */
const unlockAudio = () => { audioInit(); try { if (actx && actx.state === 'suspended') actx.resume(); } catch (e) {} };
['pointerdown', 'touchend', 'keydown'].forEach(n => document.addEventListener(n, unlockAudio, {passive: true}));
document.addEventListener('visibilitychange', () => {
  try {
    if (document.hidden) { if (actx) actx.suspend(); if ('speechSynthesis' in window) speechSynthesis.cancel(); if (S && !S.over && S.phase === 'play') save(); }
    else if (actx && sound) actx.resume();
  } catch (e) {}
});
/* no pinch / double-tap zoom on iOS (it ignores user-scalable=no) */
document.addEventListener('gesturestart', e => e.preventDefault());
/* double-tap zoom is turned off by touch-action: manipulation in the CSS, so fast repeated taps still register */

/* ---------- keyboard ---------- */
const KEY_DIR = {ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3, KeyA: 0, KeyW: 1, KeyD: 2, KeyS: 3};
const press = el => { if (el) el.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, pointerId: 1, pointerType: 'mouse'})); };
const release = el => { if (el) el.dispatchEvent(new PointerEvent('pointerup', {bubbles: true, pointerId: 1, pointerType: 'mouse'})); };
function topOverlay() {
  const list = [...document.querySelectorAll('.ov.show')];
  if ($('cine').classList.contains('show')) return $('cine');
  return list.length ? list[list.length - 1] : null;
}
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.code, q = $('qte');
  if (window.__ovfKey && window.__ovfKey(k)) { e.preventDefault(); return; }
  /* QTE first: space / enter / arrows */
  if (q && !q.classList.contains('done')) {
    if (window.__qkey && window.__qkey(k, true, e.repeat)) { if (k !== 'Escape' && k !== 'Tab') e.preventDefault(); return; }
    const sp = k === 'Space' || k === 'Enter' || k === 'NumpadEnter';
    if (sp && !e.repeat) { press(q.querySelector('.qring') || q.querySelector('.qmash') || q.querySelector('.qhold')); e.preventDefault(); }
    if (k in KEY_DIR && !e.repeat) { press(q.querySelector(`.qpad [data-d="${KEY_DIR[k]}"]`)); e.preventDefault(); }
    return;
  }
  const ov = topOverlay();
  if (ov) {
    if (ov.id === 'cine') { if (sp(k)) { skipCine(); e.preventDefault(); } return; }
    if (k === 'Escape' || k === 'Backspace') {
      const b = ov.querySelector('[data-close],#su-back,#hub-back,#d-back,#c-back,#t-back,#st-back,#e-menu');
      if (b) { b.click(); e.preventDefault(); }
      return;
    }
    const n = digit(k);
    if (n) { const cards = [...ov.querySelectorAll('button.card:not([disabled]),.hubg button,.mitem,.mcats button')]; if (cards[n - 1]) { cards[n - 1].click(); e.preventDefault(); } return; }
    if (k === 'Enter' || k === 'NumpadEnter') { const b = ov.querySelector('#m-cont,#m-camp,#su-go,#d-go,#enc-go,#e-again,#h-go'); if (b) { b.click(); e.preventDefault(); } }
    return;
  }
  if (!S) return;
  /* in a duel */
  if (k === 'KeyM') { $('b-snd').click(); return; }
  if (k === 'KeyB') { showBuild(); return; }
  if (k === 'Escape') { if (sel) { sel = null; forgeSel = []; render(); } return; }
  if (!canAct()) return;
  if ((k === 'KeyQ' || k === 'KeyZ') && !e.repeat) { fire('self'); e.preventDefault(); return; }
  if ((k === 'KeyE' || k === 'KeyX') && !e.repeat) { fire('enemy'); e.preventDefault(); return; }
  if (k === 'KeyF') { openSheet('forge'); return; }
  if ((k === 'Enter' || k === 'NumpadEnter' || k === 'Space') && sel) { const u = $('sh-use') || $('sh-forge'); if (u && !u.disabled) u.click(); e.preventDefault(); return; }
  const n = digit(k);
  if (n) {
    const items = [...$('hand').querySelectorAll('.it[data-k]')], it = items[n - 1];
    if (!it) return;
    if (sel === it.dataset.k && sel !== 'forge') { const inv = S.items[viewer() || S.turn]; if (MULTI_USE.includes(sel) && inv[sel] > selN) tapItem(sel); else { const u = $('sh-use'); if (u && !u.disabled) u.click(); } }
    else tapItem(it.dataset.k);
    e.preventDefault();
  }
});
document.addEventListener('keyup', e => {
  const q = $('qte');
  if (window.__qkey) window.__qkey(e.code, false, false);
  if (q && (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter')) release(q.querySelector('.qhold'));
});
function digit(code) { const m = /^(Digit|Numpad)([1-9])$/.exec(code); return m ? +m[2] : 0; }
function sp(code) { return code === 'Space' || code === 'Enter' || code === 'Escape' || code === 'NumpadEnter'; }

/* ---------- Android back button / browser back: close the top layer instead of leaving ---------- */
try { history.replaceState({br: 'root'}, ''); history.pushState({br: 'game'}, ''); } catch (e) {}
window.addEventListener('popstate', () => {
  const q = $('qte');
  if (q) { try { history.pushState({br: 'game'}, ''); } catch (e) {} return; }
  const ov = topOverlay();
  let handled = false;
  if (ov && ov.id !== 'ov-menu' && ov.id !== 'cine') {
    const b = ov.querySelector('[data-close],#su-back,#hub-back,#d-back,#c-back,#t-back,#st-back,#e-menu');
    if (b) { b.click(); handled = true; }
  } else if (S && sel) { sel = null; forgeSel = []; render(); handled = true; }
  else if (S && !$('ov-menu').classList.contains('show') && !(ov && ov.id === 'cine')) { exitGame(); handled = true; }
  if (handled) { try { history.pushState({br: 'game'}, ''); } catch (e) {} }
});

/* ---------- PWA: offline cache + install button ---------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if ($('ov-hub').classList.contains('show') && $('s-lang')) showSettings(); });
window.addEventListener('appinstalled', () => { installEvt = null; toast('📲 ' + t('pwa_done')); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
/* settings block: install / add-to-home-screen hint */
function installBlock() {
  if (STANDALONE) return `<div class="msec">📲 ${t('pwa_lbl')}</div><div class="hint">${t('pwa_installed')}</div>`;
  if (installEvt) return `<div class="msec">📲 ${t('pwa_lbl')}</div><button class="mbtn go" id="s-install">${t('pwa_install')}</button><div class="hint">${t('pwa_d')}</div>`;
  if (IS_IOS) return `<div class="msec">📲 ${t('pwa_lbl')}</div><div class="hint">${t('pwa_ios')}</div>`;
  return `<div class="msec">📲 ${t('pwa_lbl')}</div><div class="hint">${t('pwa_other')}</div>`;
}
function bindInstall() {
  const b = $('s-install'); if (!b) return;
  b.onclick = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; showSettings(); };
}
/* keyboard help shown in settings on devices with a mouse */
function keysBlock() {
  if (!FINE) return '';
  return `<div class="msec">⌨️ ${t('keys_lbl')}</div><div class="keys">${['keys_shoot', 'keys_items', 'keys_misc', 'keys_qte', 'keys_menu'].map(k => `<div>${t(k)}</div>`).join('')}</div>`;
}
/* wide layouts: the free space in the right column shows the recent log */
function renderSideLog(vl) {
  const el = $('sidelog'); if (!el || !el.offsetParent) return;
  el.innerHTML = `<div class="slh">${t('log_title')}</div>` + vl.slice(0, 10).map((e, i) => `<div class="sl ${i ? '' : 'new'}">${esc(t(e.k, e.p))}</div>`).join('');
}
