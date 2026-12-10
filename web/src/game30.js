/* ---------- v30: QTE — random table events for you, and demon attacks you have to react to ---------- */
let qteMode = store.get('br_qte', 'normal'); // normal | easy | auto
/* events on your turn: some are chances (fail = nothing), some are threats (fail = a penalty) */
const QTE_EV = {
  shellcatch: {icon: '🫳', kind: 'catch'},
  rat: {icon: '🐀', kind: 'whack', need: () => count(1) > 0},
  crate: {icon: '📦', kind: 'lockpick'},
  chandelier: {icon: '💡', kind: 'dodge'},
  bet: {icon: '🎰', kind: 'stack'},
  whisper: {icon: '👂', kind: 'simon', need: () => S.mag.length > 0}
};
/* demon attacks on its turn: every demon has one */
const BOSS_QTE = {
  butcher: {id: 'knife', icon: '🔪', kind: 'knives'},
  gambler: {id: 'dice', icon: '🎲', kind: 'cups'},
  doctor: {id: 'needle', icon: '💉', kind: 'tug'},
  tactician: {id: 'check', icon: '♟️', kind: 'chess'},
  digger: {id: 'shovel', icon: '⚰️', kind: 'rhythm'},
  collector: {id: 'snatch', icon: '🏺', kind: 'slap'},
  dealer: {id: 'cards', icon: '🃏', kind: 'memory'},
  pale: {id: 'gaze', icon: '👁', kind: 'balance'}
};
const QTE_EV_CHANCE = 0.18, QTE_BOSS_CHANCE = 0.15, QTE_BOSS_RAGE = 0.26;
const QTE_KINDS = ['ring', 'mash', 'seq', 'hold'];

/* at most one table event and one demon attack per load; never on the very first load of a run */
function qteRoll(pid) {
  if (!S || S.over || !S.mag.length || (S.stage === 1 && S.loadNo === 1) || !sysOn('qte')) return null;
  if (pid === 1) {
    if (S.qteEv === S.loadNo || Math.random() >= QTE_EV_CHANCE) return null;
    const ids = Object.keys(QTE_EV).filter(k => !QTE_EV[k].need || QTE_EV[k].need());
    if (!ids.length) return null;
    /* shuffle bag: events you have not met this run come first */
    const met = S.qteMet || (S.qteMet = []), fresh = ids.filter(k => !met.includes(k)), id = pick(fresh.length ? fresh : ids);
    if (!fresh.length) met.length = 0;
    met.push(id);
    return {side: 'ev', id};
  }
  const b = BOSS_QTE[S.boss.id];
  if (!b || S.qteBoss === S.loadNo || Math.random() >= (S.boss.phase2 ? QTE_BOSS_RAGE : QTE_BOSS_CHANCE)) return null;
  return {side: 'boss', id: b.id, boss: S.boss.id};
}
function qteScale() {
  let k = qteMode === 'easy' ? 1.6 : 1;
  if (S) { if (S.diff === 'hard') k *= 0.85; if (S.diff === 'easy') k *= 1.2; k *= Math.max(0.75, 1 - 0.04 * (Math.min(S.stage, 10) - 1)); }
  return k;
}
/* one QTE: shows the overlay, returns {res: 'perfect'|'good'|'fail'|'abort', el} and leaves the overlay up for the result */
function qte(kind, o) {
  return new Promise(resolve => {
    if (BOT) { const p = typeof window.__QTE === 'number' ? window.__QTE : 0.6, r = Math.random(); return resolve({res: r < p * 0.3 ? 'perfect' : r < p ? 'good' : 'fail', el: null}); }
    const g0 = gen, k = qteScale(), auto = qteMode === 'auto' && !o.practice;
    const old = $('qte'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'qte'; el.className = 'qte ' + (o.boss ? 'atk' : 'ev');
    el.innerHTML = `<div class="qbox"><div class="qhd">${o.bossv ? `<span class="qbv"><canvas width="120" height="120"></canvas><i class="qbvfx"></i></span>` : `<span class="qi">${o.icon}</span>`}<div><b>${esc(o.title)}</b><small>${esc(o.desc)}</small></div></div>
      <div class="qins">${auto ? t('qi_auto') : t('qi_' + kind)}</div>${auto ? '' : `<div class="qkb">⌨️ ${t('qkb_' + kind)}</div>`}<div class="qw"></div><div class="qtime"><i></i></div></div>`;
    $('app').appendChild(el);
    if (o.bossv) atkFace(el.querySelector('.qbv canvas'), el);
    anim(el.querySelector('.qbox'), [{transform: 'scale(.6)', opacity: 0}, {transform: 'scale(1.04)', opacity: 1, offset: .7}, {transform: 'none', opacity: 1}], 260, {fill: 'none'});
    sfx(o.boss ? 'thud' : 'deal'); buzz(o.boss ? [60, 40, 60] : 30);
    const w = el.querySelector('.qw'), bar = el.querySelector('.qtime i');
    let done = false, raf = 0;
    const finish = res => { if (done) return; done = true; cancelAnimationFrame(raf); window.__qkey = null; el.classList.add('done'); resolve({res, el}); };
    const alive = () => { if (gen !== g0 || (!S && !o.practice)) { if (!done) { done = true; cancelAnimationFrame(raf); el.remove(); resolve({res: 'abort', el: null}); } return false; } return true; };
    const lead = 650; let t0 = performance.now() + lead;
    if (auto) {
      w.innerHTML = `<div class="qauto">…</div>`;
      setTimeout(() => { if (alive()) finish('good'); }, 900);
      return;
    }
    if (MG[kind]) return mgRun(kind, {w, bar, k, finish, alive, t0, isDone: () => done});
    if (kind === 'ring') {
      const T = 1500, tt = T * 0.62, good = 150 * k, perf = 60 * k;
      w.innerHTML = `<button class="qring" aria-label="tap"><i class="tgt"></i><i class="rg"></i></button>`;
      const rg = w.querySelector('.rg');
      const loop = now => { if (!alive() || done) return; const e = now - t0, p = Math.max(0, e / T); rg.style.transform = `scale(${Math.max(0, 2.6 * (1 - p))})`; rg.style.opacity = e < 0 ? 0 : 1; bar.style.width = (100 * (1 - p)) + '%'; if (p >= 1) return finish('fail'); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      w.querySelector('.qring').addEventListener('pointerdown', ev => { ev.preventDefault(); const e = performance.now() - t0; if (e < 0) return; const d = Math.abs(e - tt); finish(d <= perf ? 'perfect' : d <= good ? 'good' : 'fail'); });
    }
    if (kind === 'mash') {
      const T = 2600, N = Math.max(5, Math.round(9 / k)); let n = 0;
      w.innerHTML = `<button class="qmash"><b>0/${N}</b><span class="mf"></span></button>`;
      const b = w.querySelector('.qmash'), lab = b.querySelector('b'), mf = b.querySelector('.mf');
      const loop = now => { if (!alive() || done) return; const p = Math.max(0, (now - t0) / T); bar.style.width = (100 * (1 - p)) + '%'; if (p >= 1) return finish('fail'); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      b.addEventListener('pointerdown', ev => { ev.preventDefault(); if (done || performance.now() < t0) return; n++; lab.textContent = n + '/' + N; mf.style.height = (100 * n / N) + '%'; sfx('tick'); retrigger(b, 'hit'); if (n >= N) finish(performance.now() - t0 < T * 0.55 ? 'perfect' : 'good'); });
    }
    if (kind === 'seq') {
      const DIRS = ['←', '↑', '→', '↓'], n = o.n || 3, seq = Array.from({length: n}, () => rnd(4)), T = (900 + 650 * n) * k; let at = 0;
      w.innerHTML = `<div class="qseq">${seq.map((d, i) => `<i data-i="${i}">${DIRS[d]}</i>`).join('')}</div><div class="qpad">${DIRS.map((d, i) => `<button data-d="${i}">${d}</button>`).join('')}</div>`;
      const cells = w.querySelectorAll('.qseq i');
      const loop = now => { if (!alive() || done) return; const p = Math.max(0, (now - t0) / T); bar.style.width = (100 * (1 - p)) + '%'; if (p >= 1) return finish('fail'); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      w.querySelectorAll('[data-d]').forEach(b => b.addEventListener('pointerdown', ev => {
        ev.preventDefault(); if (done || performance.now() < t0) return;
        if (+b.dataset.d !== seq[at]) { cells[at].classList.add('bad'); return finish('fail'); }
        cells[at].classList.add('ok'); at++; sfx('tick');
        if (at >= n) finish(performance.now() - t0 < T * 0.5 ? 'perfect' : 'good');
      }));
    }
    if (kind === 'hold') {
      const c = 0.45 + Math.random() * 0.35, hw = 0.09 * k, fill = 1150, TO = 4200; let v = 0, holding = false, last = 0;
      w.innerHTML = `<div class="qmeter"><span class="zone" style="bottom:${(c - hw) * 100}%;height:${hw * 200}%"></span><span class="zp" style="bottom:${(c - hw * 0.4) * 100}%;height:${hw * 80}%"></span><i class="nd"></i></div><button class="qhold">${t('qi_hold_btn')}</button>`;
      const nd = w.querySelector('.nd'), hb = w.querySelector('.qhold');
      const loop = now => {
        if (!alive() || done) return;
        if (holding) { v += (now - last) / fill; last = now; nd.style.bottom = (Math.min(1, v) * 100) + '%'; if (v >= 1) return finish('fail'); }
        const p = Math.max(0, (now - t0) / TO); bar.style.width = (100 * (1 - p)) + '%'; if (p >= 1) return finish('fail');
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      hb.addEventListener('pointerdown', ev => { ev.preventDefault(); if (done || performance.now() < t0) return; holding = true; last = performance.now(); hb.classList.add('on'); try { hb.setPointerCapture(ev.pointerId); } catch (e) {} });
      const rel = ev => { if (!holding || done) return; holding = false; hb.classList.remove('on'); const d = Math.abs(v - c); finish(d <= hw * 0.4 ? 'perfect' : d <= hw ? 'good' : 'fail'); };
      hb.addEventListener('pointerup', rel); hb.addEventListener('pointercancel', rel);
    }
  });
}
/* QTE damage never kills: armor first, and at 1 HP you are spared */
function qteHurt(pid) {
  if ((S.armor[pid] || 0) > 0) { S.armor[pid]--; addLog('log_armor', {who: '@' + pid, n: 1}); return 0; }
  if (S.hp[pid] <= 1) { addLog('log_qte_spared'); return 0; }
  S.hp[pid]--; if (pid === 1) S.tookDmg = true; sfx('hurt'); return 1;
}
function stealItem(from, to) {
  const own = ITEMS.filter(k => S.items[from][k] > 0); if (!own.length) return null;
  const k = pick(own); S.items[from][k]--; if (!give(to, k)) S.items[from][k]++; return k;
}
function knowCur(n) {
  let got = 0; for (let j = S.mag.length - 1; j >= 0 && got < n; j--) if (!S.know[1][j]) { S.know[1][j] = S.mag[j] ? 1 : 2; got++; }
  return got;
}
/* applies the outcome and returns the line shown on the result card */
function applyQte(q, res) {
  const id = q.id, P = res === 'perfect', G = res === 'good', F = res === 'fail';
  let it = null;
  switch (id) {
    case 'shellcatch': if (P) deal(1, 2); else if (G) deal(1, 1); break;
    case 'rat': if (F) { const own = ITEMS.filter(k => S.items[1][k] > 0); if (own.length) { it = pick(own); S.items[1][it]--; } } if (P) deal(1, 1); break;
    case 'crate': if (P || G) { if (S.armor[1] < 3) S.armor[1]++; if (S.armor[1] >= 3) unlock(20); } if (P) deal(1, 1); break;
    case 'chandelier': if (F) qteHurt(1); if (P) deal(1, 1); break;
    case 'bet': if (P) { if (S.hp[1] < S.maxHp[1]) heal(1, 1); else deal(1, 1); } if (G) deal(1, 1); if (F) { const own = ITEMS.filter(k => S.items[1][k] > 0); if (own.length) { it = pick(own); S.items[1][it]--; } } break;
    case 'whisper': if (P) knowCur(2); else if (G) knowCur(1); break;
    case 'knife': if (F) qteHurt(1); if (P) give(1, 'saw'); break;
    case 'dice': if (F) it = stealItem(1, 2); if (P) it = stealItem(2, 1); break;
    case 'needle': if (F) S.poison[1] = 2; if (P) deal(1, 1); break;
    case 'check': if (F && S.cuffed === 0) S.cuffed = 1; if (P) S.jam[2] = 1; break;
    case 'shovel': if (F) qteHurt(1); if (P && S.armor[2] > 0) S.armor[2]--; break;
    case 'snatch': if (F) it = stealItem(1, 2); if (P) it = stealItem(2, 1); break;
    case 'cards': if (F) { qteHurt(1); deal(2, 1); } if (G) knowCur(1); if (P) knowCur(2); break;
    case 'gaze': if (F) { S.freeze = 1; qteHurt(1); } if (P) heal(1, 1); break;
    case 'reflect': if (F) { qteHurt(1); const own = ITEMS.filter(k => S.items[1][k] > 0); if (own.length) { it = pick(own); give(2, it); } } if (P) { const own = ITEMS.filter(k => S.items[2][k] > 0); if (own.length) { it = pick(own); give(1, it); } } break;
  }
  const r = P ? 'p' : G ? 'g' : 'f';
  return t('qr_' + id + '_' + r, {it: it ? '#' + it : ''});
}
async function runQte(q, next) {
  const g0 = gen; S.busy = true; sel = null; forgeSel = []; render();
  if (q.side === 'ev') S.qteEv = S.loadNo; else S.qteBoss = S.loadNo;
  const def = q.side === 'ev' ? QTE_EV[q.id] : BOSS_QTE[q.boss];
  const title = q.side === 'ev' ? t('qt_' + q.id) : t('b_' + q.boss) + ' · ' + t('qt_' + q.id);
  const atk = q.side === 'boss' && !BOT;
  if (atk) { await atkPre(q); if (g0 !== gen || !S) { SC.atk = false; return; } }
  else if (q.side === 'boss') taunt('bossItem', 0.5);
  const {res, el} = await qte(def.kind, {icon: def.icon, title, desc: t('qd_' + q.id), boss: q.side === 'boss', bossv: atk, n: def.n});
  if (res === 'abort' || g0 !== gen || !S) { if (atk) { SC.atk = false; mgReact = null; if (SC.boss) SC.boss.stance = null; $('app').classList.remove('atkcam', 'tense'); atkCam(false, 1); } return; }
  const line = applyQte(q, res);
  addLog('log_qte', {t: '$qt_' + q.id, r: '$qres_' + res});
  hl(['Q', q.side === 'ev' ? 1 : 2, q.id, res]);
  if (!BOT) {
    stats.qteN = (stats.qteN || 0) + 1; if (res === 'perfect') stats.qteP = (stats.qteP || 0) + 1; if (res === 'fail') stats.qteF = (stats.qteF || 0) + 1; saveStats();
    if ((stats.qteP || 0) >= 10) unlock(42);
  }
  if (q.side === 'boss' && res !== 'fail') { S.qteDodge = (S.qteDodge || 0) + 1; if (S.qteDodge >= 5) unlock(43); }
  sfx(res === 'perfect' ? 'relic' : res === 'good' ? 'item' : 'hurt'); if (res === 'fail') buzz([40, 30, 90]);
  render();
  if (el) {
    const box = el.querySelector('.qbox');
    box.insertAdjacentHTML('beforeend', `<div class="qres r-${res}"><b class="h">${t('qres_' + res)}</b><span>${esc(line)}</span></div>`);
    anim(box.querySelector('.qres'), [{transform: 'scale(1.6)', opacity: 0}, {transform: 'none', opacity: 1}], 260);
    await new Promise(r => setTimeout(r, RM ? 900 : atk ? 850 : 1300));
    anim(el, [{opacity: 1}, {opacity: 0}], 220); await new Promise(r => setTimeout(r, 200));
    el.remove();
    if (g0 !== gen || !S) { if (atk) { SC.atk = false; $('app').classList.remove('atkcam', 'tense'); atkCam(false, 1); } return; }
  }
  if (atk) { await atkPost(q, res, line); if (g0 !== gen || !S) return; }
  if (S.hp[1] <= 0 || S.hp[2] <= 0) { S.busy = false; return endDuel(); }
  S.busy = false; next();
}
/* rules tab section */
function qteRules() {
  const row = (ic, b, d) => `<div class="row2"><span class="ri">${ic}</span><div><b>${b}</b><span class="d">${d}</span></div></div>`;
  return `<h3>${t('qte_lbl')}</h3><p class="stats" style="text-align:left">${t('qte_lead')}</p>
    <h3>${t('qte_ev_lbl')}</h3><div class="list">${Object.keys(QTE_EV).map(id => row(QTE_EV[id].icon, t('qt_' + id) + ' · ' + t('mg_' + QTE_EV[id].kind), t('qd_' + id))).join('')}</div>
    <h3>${t('qte_atk_lbl')}</h3><div class="list">${Object.keys(BOSS_QTE).filter(b => b !== 'pale' || seen.boss.includes('pale')).map(b => { const q = BOSS_QTE[b]; return row(q.icon, t('b_' + b) + ' · ' + t('qt_' + q.id) + ' · ' + t('mg_' + q.kind), t('qd_' + q.id)); }).join('')}</div>`;
}
