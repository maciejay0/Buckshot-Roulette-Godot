/* ---------- v29: curses, special ammo, demon memory, dealer phases, route map, endless, daily, challenges, history ---------- */
let runCfg = {kind: 'camp'};
const si = () => Math.max(0, Math.min(4, S.stage - 1));
const endTier = () => S && S.kind === 'endless' ? Math.floor((S.stage - 1) / 5) : 0;
/* endless: from round 11 a single hit on the demon can take at most 1/3 of its max HP, from round 21 at most 1/4 */
/* v36c: a single hit can't take a demon from full HP straight to 0 — it is left on 1 HP, so every fight needs at least two hits; endless keeps its own caps */
const hitCap = () => { const e = endLimit(), full = S && S.mode === 'pve' && S.maxHp[2] > 1 && S.hp[2] >= S.maxHp[2] ? S.maxHp[2] - 1 : 0; return e && full ? Math.min(e, full) : e || full; };
const endLimit = () => endTier() >= 4 ? Math.ceil(S.maxHp[2] / 4) : endTier() >= 2 ? Math.ceil(S.maxHp[2] / 3) : 0;
const curse = id => !!(S && S.curses && S.curses.includes(id));
const dRule = r => !!(S && S.boss && S.boss.id === 'dealer' && S.boss.phase3 && S.boss.rule === r);
const modCount = () => S && S.mods ? S.mods.filter((x, i) => x && S.mag[i]).length : 0;
function addCurse(c) {
  if (!c || S.curses.includes(c)) return; S.curses.push(c);
  if (c === 'cblood') { S.maxHp[1] = Math.max(3, S.maxHp[1] - 2); S.hp[1] = Math.min(S.hp[1], S.maxHp[1]); }
}
function dropCurse() { const c = S.curses.pop(); if (c === 'cblood') { S.maxHp[1] += 2; heal(1, 2); } return c; }
function addMods(m, n) {
  const js = shuffle(m.map((x, j) => j).filter(j => m[j] && !S.mods[j])).slice(0, n);
  js.forEach(j => S.mods[j] = pick(Object.keys(AMMO)));
  return js.length;
}
function ammoHit(mod, victim) {
  const immune = victim === 2 && S.boss.id === 'pale';
  if (mod === 'burst') addLog('log_am_burst');
  if (mod === 'pierce') addLog('log_am_pierce');
  if (mod === 'freeze') { if (immune) addLog('log_am_immune'); else { S.freeze = victim; addLog('log_am_freeze', {who: '@' + victim}); } }
  if (mod === 'poison') { if (immune) addLog('log_am_immune'); else { S.poison[victim] = 2; addLog('log_am_poison', {who: '@' + victim}); } }
  if (mod === 'hex') { S.hexNext = true; addLog('log_am_hex'); }
}
function hl(e) { if (!S || !S.hl) return; S.hl.push(e); if (S.hl.length > 160) S.hl.shift(); }
/* per-load extras on the demon side: elite passives, what it learned about you, the Collector */
function bossLoadPerks() {
  const b = S.boss;
  if (b.elite === 'armored') S.armor[2] = Math.max(S.armor[2] || 0, 1);
  if (b.elite === 'regen' && S.hp[2] < S.maxHp[2]) { heal(2, 1); addLog('log_regen'); }
  if (b.learned === 'self') { if (give(2, 'inverter')) addLog('log_mem_self'); }
  if (b.learned === 'saw') { S.armor[2] = Math.max(S.armor[2] || 0, 1); addLog('log_mem_saw'); }
  if (b.learned === 'heal' && Math.random() < 0.5) {
    const own = ['smoke', 'pills'].filter(k => S.items[1][k] > 0);
    if (own.length) { const k = pick(own); S.items[1][k]--; give(2, k); addLog('log_mem_heal', {it: '#' + k}); }
  }
  if (b.id === 'collector') {
    const own = ITEMS.filter(k => S.items[1][k] > 0);
    if (own.length) { const k = pick(own); if (give(2, k)) addLog('log_collect', {it: '#' + k}); }
  }
}
function nextBossId() {
  if (S.kind !== 'endless') return S.order[S.stage - 1];
  if (S.stage % 5 === 0) return 'dealer';
  return pick(BOSS_POOL.filter(b => b !== S.prevBoss));
}
const stageLabel = () => !S ? '' : S.kind === 'endless' ? t('round_fmt', {n: S.stage}) : S.stage >= 6 ? t('stage_hidden') : t('stage_fmt', {n: S.stage});
/* demon memory: what you leaned on in this duel → the next demon adapts (70%) */
const MEM_TH = {self: 3, mag: 2, saw: 2, heal: 3, deal: 1};
function learnFrom(m) {
  if (!m) return null;
  let best = null, sc = 0;
  for (const k in MEM_TH) { const v = (m[k] || 0) / MEM_TH[k]; if (v >= 1 && v > sc) { sc = v; best = k; } }
  return best && Math.random() < 0.7 ? best : null;
}
function migrate(s) {
  const d = {kind: 'camp', rules: {}, gunmod: 'none', curses: [], path: [], mods: [], poison: {1: 0, 2: 0}, freeze: 0, hl: [], maxHit: 0, totLoads: 0};
  for (const k in d) if (s[k] === undefined) s[k] = d[k];
  if (s.mode !== 'pve') s.mode = 'pve';
  return s;
}
function extraRunLines() {
  if (!S) return [];
  const out = [];
  if (S.gunmod && S.gunmod !== 'none') out.push(GUN_MODS[S.gunmod] + ' ' + t('gm_' + S.gunmod) + '：' + t('gmd_' + S.gunmod));
  (S.curses || []).forEach(c => out.push(CURSES[c] + ' ' + t('cu_' + c) + '：' + t('cud_' + c)));
  const rl = ruleNames(S.rules); if (rl.length) out.push('📜 ' + rl.join(' · '));
  return out;
}
function bossExtraLines() {
  const b = S.boss, out = [];
  if (b.elite) out.push('💀 ' + t('el_' + b.elite) + '：' + t('eld_' + b.elite));
  if (b.learned) out.push('🧠 ' + t('mem_hdr') + MEMORY[b.learned] + ' ' + t('memd_' + b.learned));
  if (b.id === 'dealer' && b.rule) out.push((b.phase3 ? '⚠️ ' : '⏳ ') + t('dr_' + b.rule) + '：' + t('drd_' + b.rule));
  return out;
}
function ruleNames(r) {
  if (!r) return [];
  const out = [];
  const ban = (r.ban || []).slice();
  for (const c of CHALLENGES) {
    if (c.id === 'noheal' || c.id === 'nointel') { if (c.rules.ban.every(k => ban.includes(k))) { out.push(c.icon + t('ch_' + c.id)); c.rules.ban.forEach(k => ban.splice(ban.indexOf(k), 1)); } continue; }
    const key = Object.keys(c.rules)[0]; if (r[key]) out.push(c.icon + t('ch_' + c.id));
  }
  ban.forEach(k => out.push('⛔' + t('rule_ban', {i: '#' + k})));
  return out;
}

/* ---------- gun mods ---------- */
function showGunMods(cb) {
  let i = 0;
  show('ov-gun', `<h2 class="h" style="color:var(--gold);--i:${i++}">${t('gun_title')}</h2><p style="--i:${i++}">${t('gun_sub')}</p>
    ${Object.keys(GUN_MODS).map(g => `<button class="card" style="--i:${i++}" data-g="${g}"><span class="ci">${GUN_MODS[g]}</span><span><b>${t('gm_' + g)}</b><span>${t('gmd_' + g)}</span></span></button>`).join('')}`);
  $('ov-gun').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { hide('ov-gun'); sfx('cock'); cb(b.dataset.g); });
}

/* ---------- route map ---------- */
const CALM_NODES = ['shop', 'clinic', 'mystery'];
function routeOpts() {
  const o = shuffle(Object.keys(ROUTE_NODES)).slice(0, 3);
  if (!o.some(k => CALM_NODES.includes(k))) o[2] = pick(CALM_NODES);
  return o;
}
function showRoute() {
  if (!S.routeOpts) S.routeOpts = routeOpts();
  S.phase = 'route'; store.set(SAVE_KEY, S);
  const h = stageHeal(), healTxt = h >= 99 ? t('reward_full') : '+' + h, nextId = S.kind === 'endless' ? (S.stage % 5 === 0 ? 'dealer' : null) : S.order[S.stage - 1];
  let i = 0;
  const track = S.path.map(n => `<i>${ROUTE_NODES[n]}</i>`).join('<b>›</b>');
  show('ov-route', `<div class="ver h" style="--i:${i++}">${t('route_kick')} · ${stageLabel()}</div>
    <h2 class="h" style="color:var(--gold);--i:${i++}">${t('route_title')}</h2>
    <p class="stats" style="--i:${i++}">HP ${S.hp[1]}/${S.maxHp[1]} · ${t('chips_total', {n: S.chips})}${nextId === 'dealer' ? ' · ' + BOSSES.dealer.icon + ' ' + t('route_final') : ''}</p>
    ${track ? `<div class="track" style="--i:${i++}">${track}<b>›</b><i class="q">?</i></div>` : ''}
    ${S.routeOpts.map(n => `<button class="card node n-${n}" style="--i:${i++}" data-n="${n}"><span class="ci">${ROUTE_NODES[n]}</span><span><b>${t('rn_' + n)}</b><span>${t('rnd_' + n, {h: healTxt})}</span></span></button>`).join('')}
    <div class="row" style="--i:${i++}"><button class="chip" id="rt-build">🧬 ${t('build')}</button></div>`);
  $('ov-route').querySelectorAll('[data-n]').forEach(b => b.onclick = () => chooseRoute(b.dataset.n));
  $('rt-build').onclick = () => showBuild();
  if (BOT) later(() => chooseRoute(window.__ROUTE && S.routeOpts.includes(window.__ROUTE) ? window.__ROUTE : pick(S.routeOpts)), 5);
}
function chooseRoute(n) {
  if (!S || S.phase !== 'route') return;
  S.path.push(n); S.routeOpts = null; hide('ov-route'); sfx('item');
  if (n !== 'battle' && n !== 'clinic') heal(1, stageHeal());
  if (n === 'battle') { S.battleBonus = true; return toNextDuel(); }
  if (n === 'elite') { S.elite = pick(ELITE_PASSIVES); return toNextDuel(); }
  let e = n === 'shop' ? 'merchant' : n === 'clinic' ? 'clinic' : pick(MYSTERY_ENC);
  if (e === 'altar' && S.curses.length >= Object.keys(CURSES).length) e = 'table';
  S.enc = e; S.altar = null; S.phase = 'enc'; store.set(SAVE_KEY, S);
  showEncounter();
}

/* ---------- daily challenge: config seeded from the local date ---------- */
const pad2 = n => (n < 10 ? '0' : '') + n;
function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function seededRng(str) {
  let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => { h = (h + 0x6D2B79F5) | 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
function dailyCfg(key) {
  const r = seededRng('br29:' + key), pk = a => a[Math.floor(r() * a.length)];
  const diff = pk(['normal', 'normal', 'hard']), hpd = pk([-1, 0, 0, 1]), fate = pk(Object.keys(FATES)), talent = pk(TALENTS).id;
  const pool = DAILY_RULES.slice(), ids = [], n = r() < 0.5 ? 1 : 2;
  while (ids.length < n) ids.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  const rules = {};
  for (const id of ids) {
    if (id === 'ban') { rules.ban = (rules.ban || []).concat(pk(ITEMS.filter(k => !(rules.ban || []).includes(k)))); continue; }
    const c = CHALLENGES.find(x => x.id === id).rules;
    for (const k in c) rules[k] = k === 'ban' ? (rules.ban || []).concat(c.ban.filter(x => !(rules.ban || []).includes(x))) : c[k];
  }
  return {key, diff, hpd, fate, talent, rules};
}
function showDaily() {
  hide('ov-menu');
  const key = dayKey(), c = dailyCfg(key), rec = stats.dailies[key] || {tries: 0}, tal = TALENTS.find(x => x.id === c.talent);
  let i = 0;
  show('ov-mode', `<div class="ver h" style="--i:${i++}">📅 ${key}</div><h2 class="h" style="color:var(--gold);--i:${i++}">${t('daily_title')}</h2><p style="--i:${i++}">${t('daily_sub')}</p>
    <div class="list" style="--i:${i++}">
      <div class="row2"><span class="ri">⚖️</span><div><b>${t('diff_' + c.diff)}</b><span class="d">${t('daily_hp', {n: Math.max(4, DIFF[c.diff].php + fateHp(c.fate) + c.hpd)})}${c.rules.maxHp ? ' → ' + c.rules.maxHp : ''}</span></div></div>
      <div class="row2"><span class="ri">${tal.icon}</span><div><b>${t('talent_lbl')} · ${t('t_' + tal.id)}</b><span class="d">${t('td_' + tal.id)}</span></div></div>
      <div class="row2"><span class="ri">${FATES[c.fate]}</span><div><b>${t('fate_lbl')} · ${t('f_' + c.fate)}</b><span class="d">${t('fd_' + c.fate)}</span></div></div>
      ${ruleNames(c.rules).map(x => `<div class="row2"><span class="ri">📜</span><div><b>${x}</b></div></div>`).join('')}
    </div>
    <p class="stats" style="--i:${i++}">${t('daily_rec', {n: rec.tries || 0})}${rec.clear ? ' · ✅ ' + t('daily_cleared') : ''}${rec.full ? ' · 💯' : ''}</p>
    <p class="stats" style="--i:${i++}">${t('daily_rw')}</p>
    <button class="mbtn red big" id="d-go" style="--i:${i++}">${t('daily_go')}</button><button class="chip" id="d-back" style="--i:${i++}">${t('menu')}</button>`);
  $('d-go').onclick = () => {
    hide('ov-mode'); store.del(SAVE_KEY);
    runCfg = {kind: 'daily', diff: c.diff, hpd: c.hpd, rules: c.rules, date: key};
    showGunMods(g => newRun('pve', c.talent, c.fate, g));
  };
  $('d-back').onclick = () => { hide('ov-mode'); renderMenu(); };
}
function showChallenges() {
  hide('ov-menu');
  const done = CHALLENGES.filter(c => stats.chal[c.id]).length;
  let i = 0;
  show('ov-mode', `<h2 class="h" style="color:var(--gold);--i:${i++}">🎯 ${t('chal_title')}</h2><p style="--i:${i++}">${t('chal_sub')}</p><p class="stats" style="--i:${i++}">${t('chal_prog', {n: done, m: CHALLENGES.length})}</p>
    ${CHALLENGES.map(c => `<button class="card ${stats.chal[c.id] ? 'done' : ''}" style="--i:${i++}" data-c="${c.id}"><span class="ci">${c.icon}</span><span><b>${t('ch_' + c.id)}${stats.chal[c.id] ? ' ✅' : ''}</b><span>${t('chd_' + c.id)}</span></span></button>`).join('')}
    <button class="chip" id="c-back" style="--i:${i++}">${t('menu')}</button>`);
  $('ov-mode').querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const c = CHALLENGES.find(x => x.id === b.dataset.c);
    hide('ov-mode');
    showSetup('chal', () => { store.del(SAVE_KEY); runCfg = {kind: 'chal', chal: c.id, rules: c.rules}; showTalents(); }, c);
  });
  $('c-back').onclick = () => { hide('ov-mode'); renderMenu(); };
}
/* clear rewards for daily runs and rule challenges */
function runRewards() {
  if (BOT) return;
  if (S.kind === 'daily' && S.daily) {
    const d = stats.dailies[S.daily] = stats.dailies[S.daily] || {tries: 1};
    d.clear = true; unlock(33);
    if (S.hp[1] === S.maxHp[1]) { d.full = true; unlock(34); }
    if ((d.tries || 1) <= 3) unlock(35);
  }
  if (S.kind === 'chal' && S.chal) {
    stats.chal[S.chal] = 1;
    const n = CHALLENGES.filter(c => stats.chal[c.id]).length;
    if (n >= 3) unlock(36); if (n >= CHALLENGES.length) unlock(37);
  }
  saveStats();
}

/* ---------- stats, history and replays ---------- */
const HIST_KEY = 'br_hist_v29';
function recordDuel(win) {
  if (BOT || !S || !S.boss) return;
  stats.duels++;
  if (win) { stats.wins++; stats.cur++; stats.bestStreak = Math.max(stats.bestStreak, stats.cur); }
  else {
    stats.cur = 0; stats.dboss[S.boss.id] = (stats.dboss[S.boss.id] || 0) + 1;
    [S.event, S.event2].filter(e => e && e !== 'normal').forEach(e => stats.dev[e] = (stats.dev[e] || 0) + 1);
  }
  saveStats();
  const h = store.get(HIST_KEY, []);
  h.unshift({t: Date.now(), b: S.boss.id, st: S.stage, k: S.kind, w: win ? 1 : 0, hp: Math.max(0, S.hp[1]), m: S.maxHp[1], bh: S.maxHp[2], el: S.boss.elite || 0, hl: (S.hl || []).slice(-160)});
  h.length = Math.min(h.length, 30);
  store.set(HIST_KEY, h);
}
function recordEndless() {
  if (BOT) return;
  const r = S.stage - 1;
  stats.endBest = Math.max(stats.endBest || 0, r);
  stats.board.push({r, d: S.diff, s: S.talent, mx: S.maxHit || 0, ld: S.totLoads || 0, t: dayKey()});
  stats.board.sort((a, b) => b.r - a.r || b.mx - a.mx); stats.board.length = Math.min(stats.board.length, 10);
}
function replayLines(e) {
  const who = (pid, b) => pid === 1 ? t('you') : t('b_' + b);
  const out = [];
  let ld = 0;
  for (const x of e.hl || []) {
    if (x[0] === 'L') out.push(`<div class="rp ld">🔄 ${t('rp_load', {n: ++ld, l: x[1], b: x[2]})}${x[3].length ? ' · ' + x[3].map(v => EV_ICON[v] + t('ev_' + v)).join(' + ') : ''}${x[4] ? ' · ' + t('ammo_n', {n: x[4]}) : ''}</div>`);
    if (x[0] === 'S') out.push(`<div class="rp ${x[3] ? 'l' : 'b'}">${x[1] === 1 ? '🙂' : '😈'} ${t(x[2] ? 'rp_self' : 'rp_enemy', {w: who(x[1], e.b)})} → ${x[3] ? '● ' + t('live') + (x[4] ? ' −' + x[4] : '') : '○ ' + t('blank')}${x[5] ? ' ' + AMMO[x[5]] : ''}</div>`);
    if (x[0] === 'I') out.push(`<div class="rp i">${x[1] === 1 ? '🙂' : '😈'} ${t('rp_item', {w: who(x[1], e.b), i: ICON[x[2]] + t('i_' + x[2])})}</div>`);
    if (x[0] === 'P') out.push(`<div class="rp l">☠️ ${t('log_poison_tick', {who: who(x[1], e.b)})}</div>`);
    if (x[0] === 'Q') out.push(`<div class="rp q">⚡ ${x[1] === 1 ? '' : t('b_' + e.b) + ' · '}${t('qt_' + x[2])} → ${t('qres_' + x[3])}</div>`);
    if (x[0] === 'E') out.push(`<div class="rp e">⚠️ ${x[1] === 'phase3' ? t('ph3_title') : t('enrage_title')}</div>`);
  }
  return out.join('');
}
function showStats(view) {
  hide('ov-menu');
  const tab = tabSel.stats || 'ov', h = store.get(HIST_KEY, []);
  let body = '';
  if (view !== undefined && h[view]) {
    const e = h[view];
    body = `<p class="stats">${BOSSES[e.b].icon} ${t('b_' + e.b)} · ${e.w ? '✅ ' + t('win') : '💀 ' + t('lose')} · HP ${e.hp}/${e.m}</p><div class="replay">${replayLines(e) || t('rp_empty')}</div><button class="chip" id="st-back">← ${t('st_back')}</button>`;
  } else if (tab === 'ov') {
    const pct = stats.duels ? Math.round(stats.wins / stats.duels * 100) : 0;
    const top = (o, f) => Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 5).map(k => `<span class="kv">${f(k)} <b>${o[k]}</b></span>`).join('') || '—';
    body = `<div class="sgrid">
        <div><b>${stats.duels}</b><small>${t('sx_duels')}</small></div><div><b>${pct}%</b><small>${t('sx_wr')}</small></div>
        <div><b>${stats.bestStreak}</b><small>${t('sx_streak')}</small></div><div><b>${stats.clears || 0}</b><small>${t('sx_clears')}</small></div>
        <div><b>${stats.endBest || 0}</b><small>${t('sx_endless')}</small></div><div><b>${stats.elites || 0}</b><small>${t('sx_elites')}</small></div>
        <div><b>${stats.qteN || 0}</b><small>${t('sx_qte')}</small></div><div><b>${stats.qteN ? Math.round(100 * (stats.qteP || 0) / stats.qteN) : 0}%</b><small>${t('sx_qtep')}</small></div><div><b>${stats.qteN ? Math.round(100 * (stats.qteF || 0) / stats.qteN) : 0}%</b><small>${t('sx_qtef')}</small></div>
      </div>
      <h3>${t('sx_school')}</h3><div class="kvs">${top(stats.school, k => (TALENTS.find(x => x.id === k) || {icon: '?'}).icon + t('t_' + k))}</div>
      <h3>${t('sx_dboss')}</h3><div class="kvs">${top(stats.dboss, k => BOSSES[k].icon + t('b_' + k))}</div>
      <h3>${t('sx_dev')}</h3><div class="kvs">${top(stats.dev, k => EV_ICON[k] + t('ev_' + k))}</div>`;
  } else if (tab === 'hist') {
    body = h.length ? `<div class="list">${h.map((e, i) => `<button class="row2 hrow ${e.w ? 'w' : 'l'}" data-h="${i}"><span class="ri">${BOSSES[e.b].icon}</span><div><b>${t('b_' + e.b)}${e.el ? ' 💀' : ''} · ${e.w ? t('win') : t('lose')}</b><span class="d">${e.k === 'endless' ? t('round_fmt', {n: e.st}) : t('stage_fmt', {n: e.st})} · HP ${e.hp}/${e.m} · ${new Date(e.t).toLocaleString()}</span></div></button>`).join('')}</div>` : `<p class="stats">${t('hist_empty')}</p>`;
  } else {
    body = stats.board.length ? `<div class="tblw"><table class="rt"><thead><tr><th>#</th><th>${t('lb_rounds')}</th><th>${t('th_diff')}</th><th>${t('talent_lbl')}</th><th>${t('lb_maxhit')}</th><th>${t('lb_loads')}</th></tr></thead><tbody>
      ${stats.board.map((b, i) => `<tr><td>${i + 1}</td><td>${b.r}</td><td>${t('diff_' + b.d)}</td><td>${(TALENTS.find(x => x.id === b.s) || {icon: ''}).icon}</td><td>${b.mx}</td><td>${b.ld}</td></tr>`).join('')}</tbody></table></div>` : `<p class="stats">${t('board_empty')}</p>`;
  }
  show('ov-stats', `<h2 class="h">📊 ${t('m_stats_t')}</h2>${view !== undefined ? '' : tabs('sx', ['ov', 'hist', 'board'], tab)}${body}${closeBtn('ov-stats')}`);
  bindTabs('ov-stats', 'stats', () => showStats());
  bindClose('ov-stats', () => { if ($('ov-hub').classList.contains('show')) return; if (!S || S.over || $('ov-end').classList.contains('show')) renderMenu(); });
  $('ov-stats').querySelectorAll('[data-h]').forEach(b => b.onclick = () => showStats(+b.dataset.h));
  const bk = $('st-back'); if (bk) bk.onclick = () => showStats();
}

/* ---------- rules tab for the v29 systems, generated from the data ---------- */
function advRules() {
  const row = (ic, b, d) => `<div class="row2"><span class="ri">${ic}</span><div><b>${b}</b><span class="d">${d}</span></div></div>`;
  return `<p class="stats">${t('adv_lead')}</p>
    <h3>${t('route_lbl')}</h3><div class="list">${Object.keys(ROUTE_NODES).map(n => row(ROUTE_NODES[n], t('rn_' + n), t('rnd_' + n, {h: t('heal_lbl')}))).join('')}</div>
    <h3>${t('elite_lbl')}</h3><div class="list">${ELITE_PASSIVES.map(e => row('💀', t('el_' + e), t('eld_' + e))).join('')}</div>
    <h3>${t('curse_lbl')}</h3><div class="list">${Object.keys(CURSES).map(c => row(CURSES[c], t('cu_' + c), t('cud_' + c))).join('')}</div>
    <h3>${t('ammo_lbl')}</h3><p class="stats" style="text-align:left">${t('ammo_lead')}</p><div class="list">${Object.keys(AMMO).map(a => row(AMMO[a], t('am_' + a), t('amd_' + a))).join('')}</div>
    <h3>${t('gun_lbl')}</h3><div class="list">${Object.keys(GUN_MODS).filter(g => g !== 'none').map(g => row(GUN_MODS[g], t('gm_' + g), t('gmd_' + g))).join('')}</div>
    <h3>${t('mem_lbl')}</h3><p class="stats" style="text-align:left">${t('mem_lead')}</p><div class="list">${Object.keys(MEMORY).map(m => row(MEMORY[m], t('mem_' + m) + ' ≥' + MEM_TH[m], t('memd_' + m))).join('')}</div>
    <h3>${t('dr_lbl')}</h3><p class="stats" style="text-align:left">${t('dr_lead')}</p><div class="list">${DEALER_RULES.map(r => row('🃏', t('dr_' + r), t('drd_' + r))).join('')}</div>
    ${qteRules()}
    <h3>${t('m_endless')}</h3><ol class="rules">${TEXT[lang].rb_endless.map(x => `<li>${x}</li>`).join('')}</ol>`;
}

window.__game = {get S() { return S; }, forceBoss: id => { S.order[S.stage - 1] = id; S.over = false; gen++; abortCine(); startDuel(); }, render: () => render(), newRun, cont, aiStep, applyRelic: id => { applyRelic(id); render(); }, dmgCalc: (p, tg) => dmgCalc(p, tg), addCurse: c => { addCurse(c); render(); }, setCfg: c => { runCfg = c; }, dailyCfg, chooseRoute, learnFrom, showRoute: () => { S.routeOpts = null; showRoute(); }, showEnc: e => { hide('ov-route'); S.enc = e; S.altar = null; S.phase = 'enc'; showEncounter(); }, endDuel: () => endDuel(), startLoad: () => startLoad(), portrait: (cv, id) => renderPortrait(cv, id), _ev: s => eval(s), arcade: id => playArcade(id), bossAct: id => bossAct(id, true), get SC() { return SC; }, showArcade: () => showArcade(), qte: (side, id) => runQte(side === 'ev' ? {side, id} : {side: 'boss', id: BOSS_QTE[S.boss.id].id, boss: S.boss.id}, () => awaitAction())};
if (!TEXT[lang]) lang = 'zh';
document.documentElement.lang = HTML_LANG[lang];
applyCos(); render(); renderMenu();
}
