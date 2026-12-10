/* ---------- v40: one play-changing mechanic for each regular demon ----------
   butcher   chopping block — the first live shell of every load does +1, whoever it hits
   gambler   side bet — before every load you may bet on the first shell (win: +1 item +1 chip; lose: it takes 1 of your items)
   doctor    plague shell — one live shell per load is poisoned (2 turns of −1 HP); cigarettes or pills cure poison
   tactician battle plan — during your turn it announces the item it will use first next turn, picked from the situation;
             if it doesn't hold that item it pulls one out of its sleeve (v40b)
   digger    grave bell — after N shots (shown) the earth caves in on whoever acts next: −1 HP (armor blocks)
   collector display case — a curio sits in its case each load; hit it with a live shell to take it, otherwise it keeps it */
const CASE_POOL = ['cuffs', 'saw', 'phone', 'inverter', 'jammer', 'mirror', 'pills', 'magnifier'];
/* what the Tactician wants next turn, judged from the table right now */
function tacticianPlan() {
  const n = S.mag.length, l = S.mag.filter(x => x).length, r = n ? l / n : 0;
  if (S.hp[2] <= 2 && S.hp[2] < S.maxHp[2]) return 'smoke';                 /* hurt: patch up */
  if (r >= 0.6 && n >= 3 && !S.cuffed) return 'cuffs';                       /* mostly live: lock you out and shoot twice */
  if (r >= 0.5 || (S.hp[1] <= 2 && l > 0)) return 'saw';                     /* likely live, or you are low: go for the kill */
  if (r <= 0.34 && n >= 2) return 'inverter';                                /* mostly blank: turn one live */
  if (count(1) >= 4 && !S.jam[1]) return 'jammer';                           /* your hand is full: shut it down */
  if (count(1) >= 2 && count(2) < capOf(2)) return 'mirror';                 /* take something of yours */
  return 'magnifier';                                                        /* a coin flip: read it */
}
const dm = id => !!(S && pve() && S.boss && S.boss.id === id);

/* startLoad, after both hands are dealt */
function demonLoad() {
  S.block = false; S.bell = 0; S.bellDue = false; S.bet = null; S.plan = null;
  if (!pve()) return;
  if (dm('butcher')) { S.block = true; addLog('log_block'); }
  if (dm('doctor')) { const js = S.mag.map((x, j) => j).filter(j => S.mag[j] && !S.mods[j]); if (js.length) { S.mods[pick(js)] = 'poison'; addLog('log_plague'); } }
  if (dm('digger')) { S.bell = Math.min(S.mag.length, 3 + rnd(3)); addLog('log_bell', {n: S.bell}); }
  if (dm('collector')) {
    if (S.curio) { if (give(2, S.curio)) addLog('log_case_keep', {it: '#' + S.curio}); }
    S.curio = pick(CASE_POOL); addLog('log_case', {it: '#' + S.curio});
  }
}
/* the load animation is over and the first turn is about to start */
function demonLoadDone() {
  if (!dm('gambler') || !S.mag.length) return Promise.resolve();
  const n = S.mag.length, l = S.mag.filter(x => x).length;
  if (BOT) { S.bet = l * 2 > n ? {pick: 'live', n} : l * 2 < n ? {pick: 'blank', n} : null; return Promise.resolve(); }
  return new Promise(res => {
    const g0 = gen, old = $('ovf'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'ovf'; el.className = 'ovf';
    el.innerHTML = `<div class="obox"><div class="ohd"><span>🎲</span><div><b>${t('bet_t')}</b><small>${t('bet_sub', {l, b: n - l})}</small></div></div>
      <div class="betb"><button class="mbtn" data-bet="live">${t('bet_live')}</button><button class="mbtn" data-bet="blank">${t('bet_blank')}</button></div>
      <button class="chip" data-bet="none">${t('bet_none')}</button></div>`;
    document.body.appendChild(el);
    const done = v => { window.__ovfKey = null; el.remove(); if (g0 !== gen || !S) return; if (v !== 'none') { S.bet = {pick: v, n}; addLog('log_bet', {r: v === 'live' ? '$live' : '$blank'}); sfx('item'); } render(); res(); };
    el.querySelectorAll('[data-bet]').forEach(b => b.onclick = () => done(b.dataset.bet));
    window.__ovfKey = k => { if (k === '1') done('live'); else if (k === '2') done('blank'); else if (k === '3' || k === 'Escape') done('none'); };
    if (typeof taunt === 'function') taunt('deal', 0.6);
  });
}
/* popShell: any shell leaving the chamber (shot, beer, misfire) */
function shellOut(v) {
  if (!S || !S.bet || S.mag.length !== S.bet.n - 1) return;
  const win = (v === 1) === (S.bet.pick === 'live'); S.bet = null;
  if (win) { deal(1, 1); S.chips = (S.chips || 0) + 1; addLog('log_bet_win'); sfx('relic'); }
  else {
    const own = ITEMS.filter(k => S.items[1][k] > 0);
    if (own.length) { const k = pick(own); S.items[1][k]--; give(2, k); addLog('log_bet_lose', {it: '#' + k}); } else addLog('log_bet_lose0');
  }
}
/* fire(), after the shot is resolved */
function demonShot(pid, target, live) {
  if (!pve()) return;
  if (live && S.block) { S.block = false; addLog('log_block_used'); }
  if (live && pid === 1 && target === 'enemy' && S.curio && dm('collector')) {
    const k = S.curio; S.curio = null; give(1, k); addLog('log_case_break', {it: '#' + k}); sfx('shimmer');
  }
  if (S.bell > 0) { S.bell--; if (S.bell === 0) { S.bellDue = true; addLog('log_bell_ring'); } }
}
/* beginTurn, before anything else happens to the one about to act; returns true if the duel ended */
function demonTurn(pid) {
  if (!pve()) return false;
  if (S.bellDue) {
    S.bellDue = false; const d = hurt(pid, 1); addLog(d ? 'log_bell_hit' : 'log_bell_armor', {who: '@' + pid}); rescue(); sfx(d ? 'hurt' : 'thud');
    if (S.hp[pid] <= 0) { render(); endDuel(); return true; }
  }
  if (pid === 1 && dm('tactician')) {
    const prev = S.plan; S.plan = tacticianPlan();
    if (S.plan && S.plan !== prev) addLog('log_plan', {it: '#' + S.plan});
  }
  return false;
}
/* aiStep: the tactician follows its plan first */
function demonPlan(me) {
  if (me !== 2 || !S.plan || !dm('tactician')) return null;
  const k = S.plan; S.plan = null;
  if (!(S.items[2][k] > 0)) { S.items[2][k] = 1; addLog('log_plan_sleeve', {it: '#' + k}); }
  return k;
}
/* cigarettes and pills cure poison */
function curePoison(pid) { if (S.poison && S.poison[pid]) { S.poison[pid] = 0; addLog('log_cure', {who: '@' + pid}); } }
function demonStatus(st) {
  if (!pve() || !S.boss) return;
  if (S.block) st.push(['r', t('st_block')]);
  if (S.bet) st.push(['g', t('st_bet', {r: t(S.bet.pick === 'live' ? 'live' : 'blank')})]);
  if (S.plan && dm('tactician')) st.push(['r', t('st_plan', {it: ICON[S.plan] + ' ' + t('i_' + S.plan)})]);
  if (S.bell > 0) st.push(['r', t('st_bell', {n: S.bell})]);
  if (S.bellDue) st.push(['r', t('st_bell_due')]);
  if (S.curio && dm('collector')) st.push(['g', t('st_case', {it: ICON[S.curio] + ' ' + t('i_' + S.curio)})]);
}
