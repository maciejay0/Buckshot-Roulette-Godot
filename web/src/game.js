/* ---------- persistence: achievements, stats, codex, cosmetics ---------- */
let stats = Object.assign({forges: 0, shots: 0, kills: 0, runs: 0, clears: 0, best: 0, bk: {}, use: {}}, store.get('br_stats_v23', {}));
for (const k of ['use', 'school', 'dboss', 'dev', 'dailies', 'chal']) stats[k] = stats[k] || {};
for (const k of ['duels', 'wins', 'cur', 'bestStreak', 'endBest', 'elites']) stats[k] = stats[k] || 0;
stats.board = stats.board || [];
let seen = store.get('br_seen_v23', {items: [], rel: [], boss: [], ev: [], fate: []});
let COSSEL = Object.assign({gun: 'classic', felt: 'green', flash: 'orange', itemfx: 'none', items: {}}, store.get('br_cos_v23', {}));
COSSEL.items = COSSEL.items || {};
const skinOk = k => BOT ? false : (stats.use[k] || 0) >= ITEM_SKIN_NEED;
function itemAlt(k) { try { return !BOT && COSSEL.items[k] === 'alt' && skinOk(k); } catch (e) { return false; } }
function countUse(k) {
  if (BOT) return; stats.use[k] = (stats.use[k] || 0) + 1; saveStats();
  if (stats.use[k] === ITEM_SKIN_NEED) { COSSEL.items[k] = 'alt'; store.set('br_cos_v23', COSSEL); toast('✦ ' + t('skin_unlock', {i: t('i_' + k), n: t('sk_' + k)})); }
}
let forgeSel = [], selN = 1, tabSel = {rules: 'basic', codex: 'items'};
function saveStats() { if (!BOT) store.set('br_stats_v23', stats); }
function see(kind, id) {
  if (BOT || !id || seen[kind].includes(id)) return;
  seen[kind].push(id); store.set('br_seen_v23', seen);
  if (ITEMS.every(k => seen.items.includes(k)) && BOSS_POOL.concat('dealer').every(b => seen.boss.includes(b))) unlock(30);
}
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.style.display = 'none'; void el.offsetWidth; el.style.display = 'block';
  clearTimeout(toast.tm); toast.tm = setTimeout(() => el.style.display = 'none', 3000);
}
function unlock(id) {
  if (BOT || ach.includes(id)) return;
  ach.push(id); store.set('br_ach_v18', ach);
  let extra = ''; for (const cat in COS) for (const o of COS[cat]) if (o.ach === id) extra = ' · ' + t('cos_unlock', {n: t('cos_' + cat + '_' + o.id)});
  toast('🏆 ' + t('ach_t') + ' · ' + t('ach_' + id) + extra);
}
const cosOk = (cat, id) => { const o = COS[cat].find(x => x.id === id); return !!o && (!o.ach || ach.includes(o.ach)); };
function applyCos() {
  for (const cat in COS) if (!cosOk(cat, COSSEL[cat])) COSSEL[cat] = COS[cat][0].id;
  const g = GUN_SKIN[COSSEL.gun]; for (const k of ['wood', 'woodDark', 'metal', 'steel']) for (let i = 0; i < 3; i++) GUNC[k][i] = g[k][i];
  const f = FELT_SKIN[COSSEL.felt]; for (let i = 0; i < 3; i++) { COL.felt[i] = f[0][i]; COL.feltDark[i] = f[1][i]; SHADOW[i] = Math.round(f[0][i] * 0.45); }
  try { SC.cuffs.mesh = propMesh('cuffs').mesh; } catch (e) {}
  if (typeof iconsReset === 'function') iconsReset(); if (typeof SC !== 'undefined' && SC) SC.tbKey = null;
  const fl = FLASH_SKIN[COSSEL.flash]; for (let i = 0; i < 3; i++) SC.flashC[i] = fl.c[i]; FLASH_HUE = fl.hue.slice();
}

/* ---------- state helpers ---------- */
const emptyInv = () => Object.fromEntries(ITEMS.map(k => [k, 0]));
const pve = () => S.mode === 'pve';
const R = id => !!(S && S.rel && S.rel[id]);
const BR = id => !!(S && S.mode === 'pve' && S.boss && ((S.boss.id === 'dealer' && S.dcopy === id) || (S.boss.id === 'mimic' && (S.mcopy || []).includes(id))));
const capOf = pid => (S.fate === 'arsenal' ? 10 : 8) - (pid === 1 && S.gunmod === 'scope' ? 1 : 0);
const count = pid => ITEMS.reduce((s, k) => s + S.items[pid][k], 0);
const isAI = pid => S.mode === 'pve' && pid === 2;
const viewer = () => S.mode === 'pvp' ? S.viewer : 1;
const human = pid => !isAI(pid);
function give(pid, it) {
  if (count(pid) >= capOf(pid)) {
    /* v36: when your hand is full you choose what to drop (resolved at your next move) */
    if (pve() && pid === 1 && !BOT && S.phase !== 'reward' && !S.over) { (S.ovf || (S.ovf = [])).push(it); see('items', it); return true; }
    if (pve() && pid === 1 && S.armor[1] < 3) { S.armor[1]++; addLog('log_overflow'); if (S.armor[1] >= 3) unlock(20); }
    return false;
  }
  S.items[pid][it]++; if (human(pid)) see('items', it); return true;
}
function rollItem(pid) {
  const boost = pid === 1 && pve() && tagCount('fire') >= 2, ban = (pid === 1 && S.rules && S.rules.ban) || [];
  const pool = ITEMS.filter(k => !ban.includes(k));
  return weighted(pool.map(k => [k, TIER_W[ITEM_TIER[k]] * (boost && k === 'saw' ? 3 : 1)]));
}
function deal(pid, n) { for (let i = 0; i < n; i++) give(pid, rollItem(pid)); }
function tagCount(tag) {
  if (!S || !pve()) return 0;
  let n = Object.keys(S.rel || {}).filter(id => REL[id] && relTags(id).includes(tag)).length;
  if (S.talent && TALENT_TAG[S.talent] === tag) n++;
  return n;
}
const set2 = tag => tagCount(tag) >= 2, set4 = tag => tagCount(tag) >= 4;
const ev = id => !!S && (S.event === id || S.event2 === id);
const fogged = () => ev('fog') || S.fate === 'blind';
function liveProb(pid) {
  const m = S.mag, k = S.know[pid], i = m.length - 1;
  if (i < 0) return 0;
  if (k[i] === 1) return 1; if (k[i] === 2) return 0;
  let live = 0, unk = 0;
  for (let j = 0; j < m.length; j++) { if (m[j] === 1 && k[j] !== 1) live++; if (k[j] === 0) unk++; }
  return unk ? live / unk : 0;
}
function shuffleMag() {
  const idx = shuffle(S.mag.map((_, i) => i));
  S.mag = idx.map(i => S.mag[i]); S.gold = idx.map(i => S.gold[i] || 0); S.mods = idx.map(i => (S.mods || [])[i] || 0);
  S.know = {1: Array(S.mag.length).fill(0), 2: Array(S.mag.length).fill(0)};
  S.tray.push('|');
}
function popShell() { const k1 = S.know[1][S.know[1].length - 1]; const v = S.mag.pop(); shellOut(v); const g = S.gold.pop(); const md = (S.mods || []).pop() || 0; S.know[1].pop(); S.know[2].pop(); return [v, g, k1, md]; }
function revealRandom(pid, k) {
  const pool = S.mag.map((_, i) => i).filter(i => !S.know[pid][i]);
  shuffle(pool); const got = pool.slice(0, k);
  got.forEach(i => S.know[pid][i] = S.mag[i] ? 1 : 2);
  return got.length;
}
function bossHp() {
  let h = DIFF[S.diff].boss[si()];
  if (S.twisted) h += 2; if (S.fate === 'greedy') h += 1;
  if (S.boss.elite) h += 2; if (curse('csoul')) h += 3; if (S.boss.id === 'pale') h += 6;
  return h + (S.pact || 0);
}
const stageHeal = () => DIFF[S.diff].heal;
function dealCount(pid) {
  if (S.mode === 'pvp') return 3;
  const ars = S.fate === 'arsenal' ? 2 : 0;
  const hex = S.hexOn ? 1 : 0;
  if (pid === 1) { let n = DIFF[S.diff].pItems; if (S.talent === 'pack') n++; if (S.fate === 'chaos') n++; if (S.gunmod === 'longbarrel') n--; if (curse('ctime')) n--; return Math.max(1, n + (S.rel.bag || 0) + ars - hex); }
  let n = DIFF[S.diff].bItems[si()]; if (BR('bag')) n++; if (BR('stock') && S.loadNo === 1) n += 2;
  if (S.rules && S.rules.bossItem) n += S.rules.bossItem; if (S.boss.elite === 'stocked') n++; if (S.boss.id === 'pale') n += 2;
  return Math.max(1, n + ars - hex);
}
const sawMult = pid => ((pid === 1 && pve() && R('sharp')) || (isAI(pid) && (BR('sharp') || (S.boss && S.boss.elite === 'sharp')))) ? 3 : 2;
const fateHp = f => f === 'bloodmoon' ? 2 : f === 'glass' ? -2 : 0;
function hurt(pid, dmg, pierce) {
  const r = applyHit(S.hp[pid], pierce ? 0 : S.armor[pid] || 0, dmg);
  if (r.absorbed) addLog('log_armor', {who: '@' + pid, n: r.absorbed});
  S.hp[pid] = r.hp; if (!pierce) S.armor[pid] = r.armor;
  if (r.lost && pid === 1) S.tookDmg = true;
  if (r.lost && pid === 2 && pve()) S.dmgDuel = (S.dmgDuel || 0) + r.lost;
  return r.lost;
}
function heal(pid, n) { S.hp[pid] = Math.min(S.maxHp[pid], S.hp[pid] + n); }
function rescue() {
  if (!pve() || S.hp[1] > 0) return;
  if (set4('tank') && !S.undyingUsed) { S.undyingUsed = true; S.hp[1] = 1; addLog('log_undying'); return; }
  if (R('phoenix') && !S.phoenixUsed) { S.phoenixUsed = true; S.hp[1] = S.maxHp[1]; addLog('log_phoenix'); sfx('relic'); }
}
function adrenCheck() {
  if (!pve()) return;
  if (R('adren') && !S.adrenUsed && S.hp[1] > 0 && S.hp[1] <= 2) { S.adrenUsed = true; deal(1, 2); addLog('log_adren'); }
  if (BR('adren') && !S.adrenB && S.hp[2] > 0 && S.hp[2] <= 2) { S.adrenB = true; deal(2, 2); }
}

/* ---------- log ---------- */
function addLog(k, p, priv) { S.log.unshift({k, p: p || {}, priv: priv || 0}); if (S.log.length > 12) S.log.length = 12; }
function visibleLog() { const v = viewer(); return S.log.filter(e => !e.priv || e.priv === v); }

/* ---------- overlays ---------- */
const OVS = ['ov-menu','ov-talent','ov-fate','ov-reward','ov-enc','ov-build','ov-end','ov-rules','ov-codex','ov-cos','ov-ach','ov-hand','ov-gun','ov-route','ov-stats','ov-mode','ov-hub'];
function show(id, html) { if (html !== undefined) $(id).innerHTML = html; $(id).classList.add('show'); $(id).scrollTop = 0; }
function hide(id) { $(id).classList.remove('show'); }
function hideAll() { OVS.forEach(hide); }
function anyOverlay() { return OVS.some(id => $(id).classList.contains('show')) || $('cine').classList.contains('show'); }

/* ---------- cutscene runner ---------- */
let cine = null;
function runCine(fn, done) {
  const tok = {alive: true, g: gen};
  const finish = () => {
    if (tok.done) return;
    tok.alive = false; tok.done = true;
    if (cine === tok) cine = null;
    if (tok.g === gen) done();
  };
  tok.finish = finish; cine = tok;
  Promise.resolve(fn(tok)).then(finish, finish);
}
const step = (tok, ms) => new Promise(r => sched(() => r(tok.alive && tok.g === gen), RM ? 0 : ms * SPEED));
function skipCine() { if (cine) cine.finish(); }
function closeCine() { const c = $('cine'); c.classList.remove('show', 'shake1', 'shake2', 'shake3', 'manga'); c.innerHTML = ''; try { c.getAnimations().forEach(a => a.cancel()); } catch (e) {} }
function abortCine() {
  if (cine) { cine.alive = false; cine.done = true; cine = null; }
  closeCine(); $('table').classList.remove('cine'); $('layer').innerHTML = ''; $('fx').innerHTML = '';
  $('app').classList.remove('tense', 'atkcam'); SC.atk = false; PF.list = [];
}
$('cine').onclick = skipCine;
$('layer').onclick = skipCine;

/* ---------- shared UI bits ---------- */
const tierCol = n => TIERS[n].col;
const relTier = id => RAR_TIER[REL[id].r];
function tagChip(tag, extra) { return `<span class="tagc" style="color:${TAGS[tag].col}"><i>${TAGS[tag].icon} ${t('tag_' + tag)}${extra || ''}</i></span>`; }
function tierBadge(n) { return `<span class="tierb" style="--tc:${tierCol(n)}">${t('tier_' + n)}</span>`; }
const closeBtn = id => `<button class="mbtn" data-close="${id}">${t('close')}</button>`;
function bindClose(id, cb) { $(id).querySelectorAll('[data-close]').forEach(b => b.onclick = () => { hide(id); if (cb) cb(); }); }

/* ---------- menu ---------- */
function renderMenu() {
  /* v38: endless was removed — an old endless save can't be continued */
  { const sv = store.get(SAVE_KEY, null); if (sv && sv.kind === 'endless') store.del(SAVE_KEY); }
  const has = !!store.get(SAVE_KEY, null);
  hide('ov-hub');
  show('ov-menu', `
    <canvas id="menucv"></canvas>
    <div class="mtop">
      <h1 class="h mtitle">${t('title')}</h1>
      <div class="ver h">BUCKSHOT REBORN · ${VERSION}</div>
      <p class="mtag">${t('m_tag')}</p>
      <div class="mstats">${t('m_stats', {b: stats.best || 0, c: stats.clears || 0, k: stats.kills || 0})} · 🏆 ${ach.length}/${ACH_N}</div>
    </div>
    <div class="mpanel">
      ${has ? `<button class="mbtn go" id="m-cont">${t('cont')}</button>` : ''}
      <button class="mbtn red big" id="m-camp">${t('m_start')}<small class="msub">${t('diff_' + menuDiff)}${menuTwisted ? ' · ☣ ' + t('twisted') : ''}</small></button>
      <div class="msec">${t('m_more_modes')}</div>
      <div class="modes"><button id="m-daily"><span>📅</span>${t('m_daily')}</button><button id="m-chal"><span>🎯</span>${t('m_chal')}</button></div>
      <div class="mcats">
        <button id="m-rules"><span>📖</span><b>${t('m_rules')}</b></button>
        <button id="m-collect"><span>🏆</span><b>${t('m_collect')}</b><small>${ach.length}/${ACH_N}</small></button>
        <button id="m-set"><span>⚙️</span><b>${t('m_settings')}</b></button>
      </div>
    </div>`);
  if (has) $('m-cont').onclick = () => { audioInit(); cont(); };
  $('m-camp').onclick = () => { audioInit(); showSetup('camp', () => { store.del(SAVE_KEY); runCfg = {kind: 'camp', sys: sysCfg()}; showTalents(); }); };
  $('m-daily').onclick = () => { audioInit(); showDaily(); };
  $('m-chal').onclick = () => { audioInit(); showChallenges(); };
  $('m-rules').onclick = () => showRules();
  $('m-collect').onclick = () => showCollect();
  $('m-set').onclick = () => showSettings();
}
function tabs(group, list, cur) { return `<div class="tabs">${list.map(k => `<button data-tab="${k}" class="${k === cur ? 'on' : ''}">${t(group + '_' + k)}</button>`).join('')}</div>`; }
function bindTabs(id, key, fn) { $(id).querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tabSel[key] = b.dataset.tab; fn(); }); }

/* rules: generated from the game's own data so they never drift */
function showRules() {
  const tab = tabSel.rules, L = TEXT[lang];
  const pct = x => Math.round(x * 100) + '%', pct1 = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
  let body = '';
  if (tab === 'basic') body = `<ol class="rules">${L.rb_basic.map(x => `<li>${x}</li>`).join('')}</ol>`;
  if (tab === 'dmg') {
    body = `<ol class="rules">${L.rb_dmg.map(x => `<li>${x}</li>`).join('')}</ol>
      <div class="tblw"><table class="rt"><thead><tr><th>${t('th_diff')}</th><th>${t('th_php')}</th><th>${t('th_bhp')}</th><th>${t('th_heal')}</th><th>${t('th_items')}</th><th>${t('th_mist')}</th></tr></thead><tbody>
      ${Object.keys(DIFF).map(d => { const x = DIFF[d]; return `<tr><td>${t('diff_' + d)}</td><td>${x.php}</td><td>${x.boss.join('/')}</td><td>${x.heal >= 99 ? t('reward_full') : '+' + x.heal}</td><td>${x.pItems} / ${x.bItems[0]}${x.bItems[4] !== x.bItems[0] ? '→' + x.bItems[4] : ''}</td><td>${pct(x.mist[0])}→${pct(x.mist[4])}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  }
  if (tab === 'items') body = `<p class="stats">${t('rb_items_lead')} ${t('weight_note')}</p><div class="list">${ITEMS.slice().sort((a, b) => ITEM_TIER[b] - ITEM_TIER[a]).map(k => `<div class="row2 tierbg" style="--tc:${tierCol(ITEM_TIER[k])}"><span class="ri">${ICON[k]}</span><div><b>${t('i_' + k)}</b> ${tierBadge(ITEM_TIER[k])} <span class="pc">${pct1(ITEM_CHANCE[k])} · ${t('weight_n', {n: TIER_W[ITEM_TIER[k]]})}</span><span class="d">${t('d_' + k)}</span></div></div>`).join('')}</div>`;
  if (tab === 'boss') body = `<div class="list">${BOSS_IDS.map((b, i) => b === 'pale' && !seen.boss.includes('pale') ? `<div class="row2 unk"><span class="ri">❔</span><div><b>${t('cx_unknown')}</b><span class="d">${t('pale_hint')}</span></div></div>` : `<div class="row2"><span class="ri">${BOSSES[b].icon}</span><div><b>${t('b_' + b)}</b> <span class="pc">${b === 'dealer' ? t('lb_final') : b === 'pale' ? t('lb_hidden') : t('lb_stage14')}</span><span class="d">${t('lb_passive')}：${t('p_' + b)}</span><span class="d">${t('en_' + b)}</span><span class="d">${t('lb_style')}：${t('ai_' + BOSSES[b].style)}</span></div></div>`).join('')}</div>`;
  if (tab === 'ev') { const tot = EVENTS.reduce((s, e) => s + e[1], 0); body = `<div class="list">${EVENTS.map(([id, w]) => `<div class="row2"><span class="ri">${EV_ICON[id]}</span><div><b>${t('ev_' + id)}</b> <span class="pc">${pct1(w / tot)} · ${t('weight_n', {n: w})}</span><span class="d">${t('evd_' + id)}</span></div></div>`).join('')}</div><p class="stats">${t('weight_note')} ${t('rb_ev_note')}</p>`; }
  if (tab === 'build') body = `<p class="stats">${t('rb_build_lead')}</p>
    <h3>${t('talent_lbl')}</h3><div class="list">${TALENTS.map(x => `<div class="row2"><span class="ri">${x.icon}</span><div><b>${t('t_' + x.id)}</b> ${tagChip(TALENT_TAG[x.id], ' +1')}<span class="d">${t('td_' + x.id)}</span></div></div>`).join('')}</div>
    <h3>${t('fate_lbl')}</h3><div class="list">${Object.keys(FATES).map(f => `<div class="row2"><span class="ri">${FATES[f]}</span><div><b>${t('f_' + f)}</b><span class="d">${t('fd_' + f)}</span></div></div>`).join('')}</div>
    <h3>${t('sets_lbl')}</h3><div class="list">${Object.keys(TAGS).map(tag => `<div class="row2"><span class="ri" style="color:${TAGS[tag].col}">${TAGS[tag].icon}</span><div><b style="color:${TAGS[tag].col}">${t('tag_' + tag)}</b><span class="d">② ${t('setd_' + tag + '_2')}</span><span class="d">④ ${t('setd_' + tag + '_4')}</span></div></div>`).join('')}</div>
    <h3>${t('relics_lbl')}</h3><div class="list">${Object.keys(REL).sort((a, b) => relTier(a) - relTier(b)).map(id => `<div class="row2 tierbg" style="--tc:${tierCol(relTier(id))}"><span class="ri">${REL[id].icon}</span><div><b>${t('rl_' + id)}</b> ${tierBadge(relTier(id))} ${relTags(id).map(g => tagChip(g)).join('')}<span class="d">${t('rld_' + id)}</span></div></div>`).join('')}</div>`;
  if (tab === 'more') body = `<ol class="rules">${L.rb_more.map(x => `<li>${x}</li>`).join('')}</ol>
    <h3>${t('enc_kick')}</h3><div class="list">${Object.keys(ENC).map(e => `<div class="row2"><span class="ri">${ENC[e]}</span><div><b>${t('en_' + e)}</b>${encOpts(e).map(o => `<span class="d">· ${t('eo_' + e + '_' + o.k)}</span>`).join('')}</div></div>`).join('')}</div>`;
  if (tab === 'adv') body = advRules();
  show('ov-rules', `<h2 class="h">${t('rules_t')}</h2>${tabs('rt', ['basic', 'dmg', 'items', 'boss', 'ev', 'build', 'adv', 'more'], tab)}<div class="rbody">${body}</div>${closeBtn('ov-rules')}`);
  bindTabs('ov-rules', 'rules', showRules); bindClose('ov-rules');
}
function showCodex() {
  const tab = tabSel.codex; let body = '', n = 0, m = 0;
  const unk = `<div class="row2 unk"><span class="ri">❔</span><div><b>${t('cx_unknown')}</b></div></div>`;
  if (tab === 'items') { m = ITEMS.length; body = ITEMS.map(k => { if (!seen.items.includes(k)) return unk; n++; return `<div class="row2 tierbg" style="--tc:${tierCol(ITEM_TIER[k])}"><span class="ri">${ICON[k]}</span><div><b>${t('i_' + k)}</b> ${tierBadge(ITEM_TIER[k])}<span class="d">${t('d_' + k)}</span></div></div>`; }).join(''); }
  if (tab === 'rel') { const ids = Object.keys(REL).sort((a, b) => relTier(a) - relTier(b)); m = ids.length; body = ids.map(id => { if (!seen.rel.includes(id)) return unk; n++; return `<div class="row2 tierbg" style="--tc:${tierCol(relTier(id))}"><span class="ri">${REL[id].icon}</span><div><b>${t('rl_' + id)}</b> ${tierBadge(relTier(id))}<span class="d">${t('rld_' + id)}</span></div></div>`; }).join(''); }
  if (tab === 'boss') { m = BOSS_IDS.length; body = BOSS_IDS.map(b => { if (!seen.boss.includes(b)) return unk; n++; return `<div class="row2 bossrow"><canvas class="cxp" data-b="${b}" width="72" height="72"></canvas><div><b>${t('b_' + b)}</b> <span class="pc">${t('cx_kills', {n: (stats.bk || {})[b] || 0})}</span><span class="d">${t('p_' + b)}</span><span class="d">${t('en_' + b)}</span><span class="d lore">${t('lore_' + b)}</span></div></div>`; }).join(''); }
  if (tab === 'ev') { m = EVENTS.length; body = EVENTS.map(([id]) => { if (!seen.ev.includes(id)) return unk; n++; return `<div class="row2"><span class="ri">${EV_ICON[id]}</span><div><b>${t('ev_' + id)}</b><span class="d">${t('evd_' + id)}</span></div></div>`; }).join(''); }
  if (tab === 'fate') { const ids = Object.keys(FATES); m = ids.length; body = ids.map(f => { if (!seen.fate.includes(f)) return unk; n++; return `<div class="row2"><span class="ri">${FATES[f]}</span><div><b>${t('f_' + f)}</b><span class="d">${t('fd_' + f)}</span></div></div>`; }).join(''); }
  show('ov-codex', `<h2 class="h">📚 ${t('cx_title')}</h2>${tabs('cx', ['items', 'rel', 'boss', 'ev', 'fate'], tab)}<p class="stats">${t('cx_prog', {n, m})}</p><div class="list">${body}</div>${closeBtn('ov-codex')}`);
  bindTabs('ov-codex', 'codex', showCodex); bindClose('ov-codex');
  $('ov-codex').querySelectorAll('canvas.cxp').forEach(cv => { try { renderPortrait(cv, cv.dataset.b); } catch (e) {} });
}
function renderPortrait(cv, id) {
  const B = BOSS_BUILD[id](), c = cv.getContext('2d'); c.fillStyle = '#0c0b0a'; c.fillRect(0, 0, cv.width, cv.height);
  render3D(c, cv.width, cv.height, [B.root], {pos: [0.18, 1.7, -0.62], tgt: [0, 1.6, -1.45], fov: 0.62}, {amb: [0.22, 0.2, 0.22], lights: [{pos: [0.6, 2.2, -0.6], c: [1, 0.88, 0.7], i: 2.4, k: 0.3}, {pos: [-0.8, 1.7, -2.2], c: [0.5, 0.6, 0.9], i: 1.3, k: 0.3}]});
}
function achReward(id) { for (const cat in COS) for (const o of COS[cat]) if (o.ach === id) return t('cos_' + cat) + '·' + t('cos_' + cat + '_' + o.id); return ''; }
function showAch() {
  let h = '';
  for (let i = 1; i <= ACH_N; i++) { const on = ach.includes(i), r = achReward(i); h += `<div class="ach ${on ? 'on' : ''}"><span style="font-size:20px">${on ? '🏆' : '🔒'}</span><div><b>${t('ach_' + i)}</b><span>${t('ad_' + i)}</span>${r ? `<span class="rw">🎨 ${t('ach_reward', {n: r})}</span>` : ''}</div></div>`; }
  show('ov-ach', `<h2 class="h" style="color:var(--gold)">🏆 ${t('m_ach')} ${ach.length}/${ACH_N}</h2><div class="list">${h}</div>${closeBtn('ov-ach')}`);
  bindClose('ov-ach');
}
function cosSwatch(cat, id) {
  if (cat === 'gun') { const g = GUN_SKIN[id]; return `<span class="sw" style="background:linear-gradient(90deg,rgb(${g.wood}) 0 45%,rgb(${g.metal}) 45% 70%,rgb(${g.steel}) 70%)"></span>`; }
  if (cat === 'felt') { const f = FELT_SKIN[id]; return `<span class="sw" style="background:linear-gradient(90deg,rgb(${f[0]}) 0 80%,rgb(${f[1]}) 80%)"></span>`; }
  if (cat === 'flash') { const c = FLASH_SKIN[id].c.map(v => Math.round(v * 255)); return `<span class="sw" style="background:radial-gradient(circle,#fff 0 15%,rgb(${c}) 40%,transparent 75%)"></span>`; }
  return `<span class="sw fxs">${{none: '·', gold: '✨', flame: '🔥', volt: '⚡'}[id]}</span>`;
}
function showCos() {
  let h = '';
  for (const cat in COS) {
    h += `<h3>${t('cos_' + cat)}</h3><div class="cosg">${COS[cat].map(o => { const ok = cosOk(cat, o.id), on = COSSEL[cat] === o.id;
      return `<button class="cos ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-c="${cat}" data-id="${o.id}" ${ok ? '' : 'disabled'}>${cosSwatch(cat, o.id)}<b>${t('cos_' + cat + '_' + o.id)}</b><small>${on ? t('cos_on') : ok ? '' : t('cos_locked', {a: t('ach_' + o.ach)})}</small></button>`; }).join('')}</div>`;
  }
  h += `<h3>${t('cos_items')}</h3><p class="stats" style="text-align:left;width:min(100%,440px)">${t('cos_items_lead', {n: ITEM_SKIN_NEED})}</p><div class="cosg">${ITEMS.map(k => { const ok = skinOk(k), on = itemAlt(k), n = Math.min(ITEM_SKIN_NEED, stats.use[k] || 0);
    return `<button class="cos sk ${on ? 'on' : ''} ${ok ? '' : 'lock'}" style="--tc:${tierCol(ITEM_TIER[k])}" data-sk="${k}" ${ok ? '' : 'disabled'}><span class="sw fxs">${ICON[k]}${ok ? '✦' : ''}</span><b>${t('sk_' + k)}</b><small>${ok ? (on ? t('cos_on') : t('sk_off')) : t('sk_prog', {i: t('i_' + k), n, m: ITEM_SKIN_NEED})}</small><small class="skd">${t('skd_' + k)}</small></button>`; }).join('')}</div>`;
  show('ov-cos', `<h2 class="h">🎨 ${t('m_cos')}</h2><p class="stats">${t('cos_lead')}</p>${h}${closeBtn('ov-cos')}`);
  $('ov-cos').querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { const k = b.dataset.sk; COSSEL.items[k] = itemAlt(k) ? 'base' : 'alt'; store.set('br_cos_v23', COSSEL); applyCos(); sfx('item'); showCos(); });
  $('ov-cos').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { COSSEL[b.dataset.c] = b.dataset.id; store.set('br_cos_v23', COSSEL); applyCos(); sfx('item'); showCos(); });
  bindClose('ov-cos');
}
function showTalents() {
  hide('ov-menu');
  show('ov-talent', `<h2 class="h">${t('talent_title')}</h2><p>${t('talent_sub')}</p>
    ${TALENTS.map(x => `<button class="card" data-t="${x.id}"><span class="ci">${x.icon}</span><span><b>${t('t_' + x.id)}</b><span>${t('td_' + x.id)}</span><br>${tagChip(TALENT_TAG[x.id], ' +1')}</span></button>`).join('')}
    <button class="chip" id="t-back">${t('menu')}</button>`);
  $('ov-talent').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { hide('ov-talent'); const sy = runCfg && runCfg.sys; if (sy && !sy.fate) { if (sy.gun) showGunMods(g => newRun('pve', b.dataset.t, null, g)); else newRun('pve', b.dataset.t, null, 'none'); } else showFates(b.dataset.t); });
  $('t-back').onclick = () => { hide('ov-talent'); renderMenu(); };
}
function showFates(talent, cb) {
  pendingTalent = talent;
  const opts = shuffle(Object.keys(FATES).filter(f => !S || !cb || f !== S.fate)).slice(0, 3);
  opts.forEach(f => see('fate', f));
  let i = 0;
  show('ov-fate', `<h2 class="h" style="color:#d6b4ff;--i:${i++}">${t('fate_title')}</h2><p style="--i:${i++}">${t('fate_sub')}</p>
    ${opts.map(f => `<button class="card fate" style="--i:${i++}" data-f="${f}"><span class="ci">${FATES[f]}</span><span><b>${t('f_' + f)}</b><span>${t('fd_' + f)}</span></span></button>`).join('')}`);
  $('ov-fate').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { hide('ov-fate'); sfx('relic'); const f = b.dataset.f; if (cb) cb(f); else if (runCfg && runCfg.sys && !runCfg.sys.gun) newRun('pve', pendingTalent, f, 'none'); else showGunMods(g => newRun('pve', pendingTalent, f, g)); });
  if (BOT && cb) later(() => { hide('ov-fate'); cb(opts[0]); }, 5);
}

/* ---------- cutscenes ---------- */
function pipRow(n) { let h = ''; for (let i = 0; i < n; i++) h += '<i class="pip"></i>'; return h; }
function introCine(done) {
  const b = S.boss.id, pvp = S.mode === 'pvp', c = $('cine');
  c.innerHTML = `<div class="spot"></div><div class="cone"></div><div class="bar t"></div><div class="bar b"></div>
    <div class="cc">
      <div class="kick h">${stageLabel()}${S.boss.elite ? ' · ' + t('elite_kick') : ''}</div>
      <canvas class="bigav bigcv" width="200" height="200"></canvas>
      <div class="bigname h">${pvp ? 'P1 vs P2' : t('b_' + b)}</div>
      <div class="type"></div>
      <div class="pips ${S.maxHp[2] > 8 ? 'many' : ''}">${pipRow(S.maxHp[2])}</div>
    </div><div class="skip">${t('skip')}</div>`;
  c.classList.add('show');
  const q = s => c.querySelector(s);
  runCine(async tok => {
    bossCineLoop(q('.bigcv'), tok, 'intro');
    anim(q('.bar.t'), [{transform: 'translateY(-100%)'}, {transform: 'none'}], 450);
    anim(q('.bar.b'), [{transform: 'translateY(100%)'}, {transform: 'none'}], 450);
    if (!await step(tok, 300)) return;
    sfx('cock');
    anim(q('.cone'), [{opacity: 0}, {opacity: .9}, {opacity: .15}, {opacity: 1}, {opacity: .5}, {opacity: 1}], 900, {easing: 'steps(6)'});
    anim(q('.spot'), [{opacity: 0}, {opacity: 1}, {opacity: .2}, {opacity: 1}], 900, {easing: 'steps(4)'});
    if (!await step(tok, 500)) return;
    anim(q('.kick'), [{opacity: 0, letterSpacing: '.8em'}, {opacity: 1, letterSpacing: '.3em'}], 700);
    if (!await step(tok, 350)) return;
    anim(q('.bigav'), [{opacity: 0, transform: 'translateY(50px) scale(.6)', filter: 'blur(10px) brightness(0)'}, {opacity: 1, transform: 'none', filter: 'blur(0) brightness(1)'}], 800);
    sfx('thud');
    if (!await step(tok, 650)) return;
    anim(q('.bigname'), [{opacity: 0, transform: 'scale(2.2)'}, {opacity: 1, transform: 'scale(.94)', offset: .7}, {opacity: 1, transform: 'scale(1)'}], 380, {easing: 'ease-out'});
    if (!await step(tok, 260)) return;
    sfx('thud'); retrigger(c, 'shake1');
    if (!await step(tok, 250)) return;
    const txt = pvp ? t('p_p2') : t('p_' + b), ty = q('.type');
    for (const ch of txt) { ty.textContent += ch; if (!await step(tok, 30)) return; }
    for (const p of c.querySelectorAll('.cc .pip')) { p.classList.add('on', 'e'); anim(p, [{transform: 'scale(1.8)'}, {transform: 'none'}], 220); sfx('tick'); if (!await step(tok, 90)) return; }
    if (!await step(tok, 1100)) return;
    anim(q('.cc'), [{opacity: 1}, {opacity: 0, transform: 'scale(1.05)'}], 380);
    anim(q('.bar.t'), [{transform: 'none'}, {transform: 'translateY(-100%)'}], 420);
    anim(q('.bar.b'), [{transform: 'none'}, {transform: 'translateY(100%)'}], 420);
    anim(c, [{opacity: 1}, {opacity: 0}], 420);
    await step(tok, 420);
  }, () => { closeCine(); done(); });
}
function loadCine(live, blank, done) {
  const tb = $('table'), L = $('layer'), n = live + blank, W = 22, G = 11;
  tb.classList.add('cine');
  L.innerHTML = `<div class="ltitle h">${t('load_title', {n: S.loadNo})}</div><div class="tray2" style="width:${n * W + (n - 1) * G}px"></div>
    <div class="lsub"><b>${live}</b> ${t('live')} · <i>${blank}</i> ${t('blank')}${overtime() ? `<em class="ot">${t('ot_load', {n: overtime()})}</em>` : ''}${modCount() ? `<em class="am">${t('ammo_n', {n: modCount()})}</em>` : ''}</div><div class="skip">${t('skip')}</div>`;
  const tray = L.querySelector('.tray2'), els = [];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('div'); e.className = 'lsh ' + (i < live ? 'live' : 'blank'); e.textContent = i < live ? '●' : '○';
    e.style.left = (i * (W + G)) + 'px'; e.style.opacity = 0; tray.appendChild(e); els.push(e);
  }
  runCine(async tok => {
    anim(L.querySelector('.ltitle'), [{opacity: 0, transform: 'translateY(-10px)'}, {opacity: 1, transform: 'none'}], 400);
    if (!await step(tok, 250)) return;
    for (const e of els) {
      anim(e, [{opacity: 0, transform: 'translateY(-90px) rotate(-40deg)'}, {opacity: 1, transform: 'translateY(4px) rotate(0)', offset: .75}, {opacity: 1, transform: 'none'}], 420);
      sfx('clink'); if (!await step(tok, 120)) return;
    }
    anim(L.querySelector('.lsub'), [{opacity: 0}, {opacity: 1}], 400);
    if (!await step(tok, 1250)) return;
    els.forEach(e => anim(e, [{transform: 'scaleX(1)'}, {transform: 'scaleX(0)'}], 140));
    if (!await step(tok, 150)) return;
    els.forEach(e => { e.className = 'lsh'; e.textContent = '?'; anim(e, [{transform: 'scaleX(0)', opacity: 1}, {transform: 'scaleX(1)', opacity: 1}], 140); });
    if (!await step(tok, 250)) return;
    for (let r = 0; r < 3; r++) {
      const perm = shuffle(els.map((_, i) => i));
      els.forEach((e, i) => { e.style.left = (perm[i] * (W + G)) + 'px'; anim(e, [{transform: 'translateY(0)', opacity: 1}, {transform: `translateY(${i % 2 ? -16 : 14}px)`, opacity: 1}, {transform: 'translateY(0)', opacity: 1}], 230); });
      sfx('shuffle'); if (!await step(tok, 260)) return;
    }
    sfx('cock');
    els.forEach((e, i) => anim(e, [{transform: 'none', opacity: 1}, {transform: 'translateY(-70px) scale(.3)', opacity: 0}], 260, {delay: D(i * 55), easing: 'ease-in'}));
    anim(L.querySelector('.lsub'), [{opacity: 1}, {opacity: 0}], 300);
    anim(L.querySelector('.ltitle'), [{opacity: 1}, {opacity: 0}], 300);
    if (!await step(tok, n * 55 + 320)) return;
    if (S.event !== 'normal') {
      const evs = [S.event, S.event2].filter(Boolean);
      L.insertAdjacentHTML('beforeend', `<div class="evban">${evs.length > 1 ? `<small class="dbl">${t('st_double')}</small>` : ''}<i class="evi">${evs.map(e => EV_ICON[e]).join('')}</i><b class="h">${evs.map(e => t('ev_' + e)).join(' + ')}</b>${evs.map(e => `<span>${t('evd_' + e)}</span>`).join('')}</div>`);
      const ban = L.querySelector('.evban'); evs.forEach((e, i) => setTimeout(() => { sfx('e_' + e); eventFx(e, L); }, i * 300));
      anim(ban, [{transform: 'translate(-110%,-50%)'}, {transform: 'translate(0,-50%)'}], 380, {easing: 'cubic-bezier(.2,1.2,.3,1)'});
      if (!await step(tok, evs.length > 1 ? 3000 : 2100)) return;
      anim(ban, [{transform: 'translate(0,-50%)', opacity: 1}, {transform: 'translate(110%,-50%)', opacity: 0}], 300, {easing: 'ease-in'});
      await step(tok, 300);
    }
  }, () => {
    tb.classList.remove('cine'); L.innerHTML = '';
    anim($('shells'), [{opacity: 0, transform: 'translateY(-10px)'}, {opacity: 1, transform: 'none'}], 300, {fill: 'none'});
    done();
  });
}
function enrageCine(id, done, title, desc) {
  const c = $('cine');
  c.innerHTML = `<div class="red"></div><div class="bar t"></div><div class="bar b"></div>
    <div class="cc"><canvas class="bigav bigcv" width="200" height="200"></canvas><div class="bigname h glitch">${title || t('enrage_title')}</div><div class="type" style="color:#ffd0d0">${desc || t('en_' + id)}</div></div><div class="skip">${t('skip')}</div>`;
  c.classList.add('show');
  const q = s => c.querySelector(s);
  runCine(async tok => {
    bossCineLoop(q('.bigcv'), tok, 'rage');
    sfx('enrage'); buzz([80, 60, 160]);
    anim(q('.red'), [{opacity: 0}, {opacity: 1}, {opacity: .25}, {opacity: .9}, {opacity: .35}], 700, {easing: 'steps(5)'});
    retrigger(c, 'shake3');
    anim(q('.bigav'), [{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.35)', offset: .6}, {opacity: 1, transform: 'scale(1)'}], 600);
    if (!await step(tok, 300)) return;
    anim(q('.bigname'), [{opacity: 0, transform: 'scale(2)'}, {opacity: 1, transform: 'scale(1)'}], 300);
    anim(q('.type'), [{opacity: 0}, {opacity: 1}], 400, {delay: D(250)});
    if (!await step(tok, 2100)) return;
    anim(c, [{opacity: 1}, {opacity: 0}], 350);
    await step(tok, 350);
  }, () => { closeCine(); done(); });
}

/* ---------- boss lines ---------- */
let tauntAt = 0, tauntTok = 0;
function bossLine(ev) { if (!S || !S.boss) return ''; const L = (TAUNT[lang] || TAUNT.zh)[S.boss.id]; const a = L && L[ev]; return a ? pick(a) : ''; }
function taunt(ev, p, force) {
  if (BOT || !S || !pve() || !S.boss || (S.over && !force)) return '';
  if (p !== undefined && Math.random() > p) return '';
  const now = performance.now(), big = force || ev === 'intro' || ev === 'enrage' || ev === 'overtime';
  if (!big && now - tauntAt < 3500) return '';
  const line = bossLine(ev); if (!line) return ''; tauntAt = now;
  const id = S.boss.id, tok = ++tauntTok;
  const old = $('taunt'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'taunt'; el.className = big ? 'big' : '';
  el.innerHTML = `<b>${esc(t('b_' + id))}</b><span></span>`; $('table').appendChild(el);
  const sp = el.querySelector('span'), chars = [...line], step = RM ? 0 : D(48);
  const ms = 1900 + chars.length * 48 + chars.length * 55;
  anim(el, [{opacity: 0, transform: 'translate(-50%,10px) scale(.85)'}, {opacity: 1, transform: 'translate(-50%,0) scale(1.04)', offset: .05}, {opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .1}, {opacity: 1, offset: .9}, {opacity: 0, transform: 'translate(-50%,-8px)'}], ms);
  setTimeout(() => el.remove(), D(ms) + 50);
  if (voiceMode === 'tts') { sp.textContent = line; voiceSpeak(id, line); return line; }
  if (!step) { sp.textContent = line; return line; }
  let i = 0;
  const typeNext = () => { if (tok !== tauntTok || i >= chars.length) return; sp.textContent += chars[i]; if (i % 2 === 0) voiceBlip(id, chars[i], i); i++; setTimeout(typeNext, step); };
  typeNext();
  return line;
}
let idleTm = 0;
function armIdle() {
  clearTimeout(idleTm); if (BOT || !S || !pve()) return;
  const g0 = gen, mark = S.stats.shots + '|' + count(1) + '|' + S.mag.length;
  idleTm = setTimeout(() => { if (g0 === gen && S && !S.busy && !S.over && S.turn === 1 && !anyOverlay() && mark === S.stats.shots + '|' + count(1) + '|' + S.mag.length) taunt('idle', 0.8); }, 15000);
}
const gentleStage = () => !!S && S.mode === 'pve' && S.stage <= 2 && (S.diff === 'easy' || !stats.clears);
const dealerResist = () => !!S && S.mode === 'pve' && S.boss && S.boss.id === 'dealer' && (S.diff === 'hard' || S.twisted);
const overtime = () => S && S.mag !== undefined ? Math.max(0, (S.loadNo || 0) - 2) : 0;

/* ---------- in-game fx ---------- */
function fxEl(cls, html, x, y) {
  const e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html;
  if (x !== undefined) { e.style.left = x + 'px'; e.style.top = y + 'px'; }
  $('fx').appendChild(e); setTimeout(() => e.remove(), D(2200) + 60); return e;
}
function bigWord(live) {
  const w = fxEl('word h ' + (live ? 'r' : 'b'), live ? t('live') : t('blank'));
  if (live) anim(w, [{transform: 'translate(-50%,-50%) scale(2.6) rotate(-6deg)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(.92) rotate(-3deg)', opacity: 1, offset: .12},
    {transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: .65}, {transform: 'translate(-50%,-50%) scale(1.15) rotate(-3deg)', opacity: 0}], 1100);
  else anim(w, [{transform: 'translate(-50%,-40%)', opacity: 0}, {transform: 'translate(-50%,-50%)', opacity: .9, offset: .2}, {transform: 'translate(-50%,-56%)', opacity: 0}], 1000);
}
function popItem(name) {
  const p = fxEl('popit', `<b style="--tc:${tierCol(ITEM_TIER[name])}">${ICON[name]} ${esc(t('i_' + name))}</b><small>${esc(t('d_' + name))}</small>`);
  anim(p, [{transform: 'translate(-50%,-50%) scale(.5)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(1.08)', opacity: 1, offset: .15},
    {transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .85}, {transform: 'translate(-50%,-70%) scale(.95)', opacity: 0}], 2100);
}
function floatAt(anchorId, text, cls) {
  const a = $(anchorId).getBoundingClientRect(), app = $('app').getBoundingClientRect();
  if (!a.width) return;
  const f = document.createElement('div'); f.className = 'float h ' + cls; f.textContent = text;
  f.style.left = (a.left - app.left + a.width / 2) + 'px'; f.style.top = (a.top - app.top - 6) + 'px';
  $('app').appendChild(f); setTimeout(() => f.remove(), D(1400) + 60);
  anim(f, [{transform: 'translate(-50%,0) scale(.4)', opacity: 0}, {transform: 'translate(-50%,-18px) scale(1.7)', opacity: 1, offset: .2}, {transform: 'translate(-50%,-26px) scale(1.1)', opacity: 1, offset: .55}, {transform: 'translate(-50%,-60px) scale(1)', opacity: 0}], 1350);
}

/* ---------- run / duel / load ---------- */
function newRun(mode, talent, fate, gunmod) {
  gen++; flushTweens(); abortCine(); hideAll(); sel = null; forgeSel = []; resetScene();
  const cfg = runCfg || {kind: 'camp'};
  S = {
    mode: 'pve', sys: cfg.sys ? Object.assign({}, cfg.sys) : null, diff: cfg.diff || menuDiff, twisted: cfg.kind === 'daily' ? false : menuTwisted, talent, fate,
    kind: cfg.kind || 'camp', rules: JSON.parse(JSON.stringify(cfg.rules || {})), daily: cfg.date || null, chal: cfg.chal || null, gunmod: gunmod || 'none',
    curses: [], learned: null, mem: null, path: [], elite: null, battleBonus: false, legendNext: false, paleNext: false, routeOpts: null,
    mods: [], poison: {1: 0, 2: 0}, freeze: 0, hexNext: false, hexOn: false, hl: [], maxHit: 0, totLoads: 0, prevBoss: null,
    stage: 1, order: shuffle(BOSS_POOL.slice()).slice(0, 4).concat(Math.random() < 0.5 ? 'mimic' : 'dealer'),
    boss: null, hp: {1: 0, 2: 0}, maxHp: {1: 0, 2: 0}, armor: {1: 0, 2: 0}, items: {1: emptyInv(), 2: emptyInv()},
    mag: [], gold: [], know: {1: [], 2: []}, tray: [], loadNo: 0, event: 'normal', event2: null, doubleEv: false, turn: 1,
    saw: 0, sawKeep: false, cuffed: 0, cuffLock: {1: false, 2: false}, jam: {1: 0, 2: 0}, trap: false, deal: false, sharedDeal: false, heat: 0,
    rel: {}, box: 0, pact: 0, chips: 0, smithArmor: 0, seerNext: false, lastGain: null,
    coinUsed: false, adrenUsed: false, undyingUsed: false, phoenixUsed: false, guts: {1: 0, 2: 0}, mini: {1: false, 2: false}, forgeUsed: {1: 0, 2: 0},
    magUses: {1: 0, 2: 0}, streak: {1: 0, 2: 0}, loadHit: 0, loadHitB: 0, leechUsed: false, goldUsed: false, oracleUsed: false, reactive: false,
    alert: 0, noItems: 0, hint: null, dcopy: null, tookDmg: false,
    stats: {dmg: 0, shots: 0}, log: [], phase: 'play', busy: false, viewer: 1, aiUses: 0, rewards: null, picks: 0, after: 'stage', enc: null, over: false, resume: 0
  };
  if (mode === 'pve' && (S.diff === 'easy' || !stats.clears)) {
    const i = S.order.indexOf('tactician');
    if (i === 0 || i === 1) { const j = 2 + rnd(2); [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; }
  }
  let mh = Math.max(4, DIFF[S.diff].php + fateHp(fate) + (cfg.hpd || 0));
  if (S.rules.maxHp) mh = S.rules.maxHp;
  S.maxHp[1] = mh; S.hp[1] = mh;
  if (S.rules.cursed) { const cs = shuffle(Object.keys(CURSES)).slice(0, 3); cs.forEach(c => addCurse(c)); }
  stats.runs++; if (!BOT) { stats.school[talent] = (stats.school[talent] || 0) + 1; if (S.daily) { const d = stats.dailies[S.daily] = stats.dailies[S.daily] || {tries: 0}; d.tries++; } } saveStats(); see('fate', fate);
  startDuel();
}

function startDuel() {
  const id = nextBossId();
  let elite = S.elite || null;
  S.boss = {id, phase2: false, phase3: false, elite, learned: S.learned || null, rule: null};
  S.elite = null; S.learned = null; S.prevBoss = id;
  S.maxHp[2] = bossHp(); S.hp[2] = S.maxHp[2];
  see('boss', S.boss.id);
  S.items = {1: emptyInv(), 2: emptyInv()}; S.ovf = [];
  S.armor = {1: (set2('tank') ? 1 : 0) + (S.smithArmor || 0), 2: elite === 'armored' ? 1 : 0};
  S.mem = {self: 0, mag: 0, saw: 0, heal: 0, deal: 0}; S.ctimeUsed = false; S.trigUsed = false; S.luckyUsed = false; S.luckyB = false;
  S.poison = {1: 0, 2: 0}; S.freeze = 0; S.hexNext = false; S.hexOn = false; S.mods = []; S.hl = []; S.curio = null; S.plan = null;
  S.loadNo = 0; S.luckSave = false; S.coinUsed = false; S.adrenUsed = false; S.adrenB = false; S.undyingUsed = false; S.magUses = {1: 0, 2: 0}; S.streak = {1: 0, 2: 0};
  S.jam = {1: 0, 2: 0}; S.cuffed = 0; S.cuffLock = {1: false, 2: false}; S.saw = 0; S.sawKeep = false; S.deal = false;
  S.alert = 0; S.noItems = 0; S.sharedDeal = false; S.hint = null; S.guts = {1: 0, 2: 0}; S.mini = {1: false, 2: false}; S.doubleEv = !!S.rules.double; S.event2 = null;
  S.reactive = false; S.tookDmg = false; S.dcopy = null; S.mcopy = S.boss.id === 'mimic' ? mimicCopy() : null; S.dig = 0; S.dieLine = ''; S.winLine = '';
  S.turn = 1; S.viewer = 1; S.log = []; S.phase = 'play'; S.over = false; S.mag = []; S.gold = []; S.tray = []; S.know = {1: [], 2: []}; S.resume = 0; S.event = 'normal';
  S.busy = true; prevHp = null; prevHand = null; setBoss(S.boss.id); clearTable(); render();
  (mangaOk() ? mangaIntro : introCine)(startLoad);
}
function eventStart(e, m) {
  const cur = m.length - 1;
  if (e === 'vision' && cur >= 0) { S.know[1][cur] = S.know[2][cur] = m[cur] ? 1 : 2; }
  if (e === 'golden' && m.length) S.gold[rnd(m.length)] = 1;
  if (e === 'misfire') S.jamFirst = true;
  if (e === 'ammo') { const n = addMods(m, 2); addLog('log_ammo_ev', {n}); }
  see('ev', e);
}
function startLoad() {
  if (S.over) return;
  S.loadNo++; S.luckSave = false; S.busy = true; S.heat = 0; S.saw = 0; S.sawKeep = false; S.resume = 0; sel = null; forgeSel = []; clearTable();
  S.hint = null; S.sharedDeal = false; S.blindSelf = 0; S.tray = []; S.forgeUsed = {1: 0, 2: 0}; S.event2 = null; S.jamFirst = false;
  S.loadHit = 0; S.loadHitB = 0; S.trigUsed = false; S.leechUsed = false; S.leechB = false; S.coinB = false; S.goldUsed = false; S.oracleUsed = false;
  S.totLoads = (S.totLoads || 0) + 1; S.hexOn = !!S.hexNext; S.hexNext = false;
  let total = Math.min(8, 2 + S.loadNo + rnd(3));
  let live = Math.random() < 0.5 ? Math.floor(total / 2) : Math.ceil(total / 2);
  if (Math.random() < 0.25) live += Math.random() < 0.5 ? -1 : 1;
  live = Math.max(1, Math.min(total - 1, live));
  if (S.fate === 'russian') live = 1;
  if (S.gunmod === 'bigmag') total++;
  const m = shuffle(Array.from({length: total}, (_, i) => i < live ? 1 : 0));
  S.know = {1: Array(total).fill(0), 2: Array(total).fill(0)};
  if (S.boss.id === 'gambler' && m[0] !== 1) { const j = m.indexOf(1); m[j] = 0; m[0] = 1; }
  if (S.boss.id === 'gambler') { S.know[1][0] = 1; S.know[2][0] = 1; }
  if (dRule('firstlive')) { const c = total - 1; if (m[c] !== 1) { const j = m.indexOf(1); m[j] = 0; m[c] = 1; } S.know[1][c] = S.know[2][c] = 1; addLog('log_rule_firstlive'); }
  S.mag = m; S.gold = Array(total).fill(0); S.mods = Array(total).fill(0);
  if (S.doubleEv) { const pr = pick(EV_COMBOS); S.event = pr[0]; S.event2 = pr[1]; }
  else {
    const chaos = S.fate === 'chaos';
    let pool = EVENTS;
    if (gentleStage()) pool = pool.filter(e => GENTLE_EV.includes(e[0]));
    if (chaos) pool = pool.filter(e => e[0] !== 'normal');
    if (pve() && R('gunsmith')) pool = pool.map(e => e[0] === 'misfire' ? [e[0], e[1] * 2] : e);
    S.event = (!chaos && S.loadNo === 1 && S.stage === 1 && pve()) ? 'normal' : weighted(pool);
  }
  eventStart(S.event, m); if (S.event2) eventStart(S.event2, m);
  live = m.filter(x => x).length;
  if (R('warhead')) { const js = m.map((x, j) => j).filter(j => m[j] && !S.mods[j]); if (js.length) { const j = pick(js); S.mods[j] = 'burst'; S.know[1][j] = 1; addLog('log_warhead', {n: total - j}, 1); } }
  if (dRule('special')) { addMods(m, 2); addLog('log_rule_special'); }
  if (S.boss.id === 'pale') { m.forEach((x, j) => { if (x && !S.mods[j]) S.mods[j] = pick(Object.keys(AMMO)); }); addLog('log_pale_ammo'); }
  addLog('log_loaded', {l: live, b: total - live});
  hl(['L', live, total - live, [S.event, S.event2].filter(Boolean), modCount()]);
  if (overtime()) addLog('log_ot', {n: overtime()});
  if (pve()) {
    if (S.talent === 'eye') { const j = rnd(total); S.know[1][j] = m[j] ? 1 : 2; addLog('log_eye', {n: total - j, r: m[j] ? '$live' : '$blank'}, 1); }
    if (R('prophet')) { S.know[1][0] = m[0] ? 1 : 2; addLog('log_prophet', {r: m[0] ? '$live' : '$blank'}, 1); }
    let extra = 0;
    if (S.fate === 'blind') extra += 1;
    if (R('thirdeye')) extra += 1;
    if (S.soul && S.soul.insight) extra += 1;
    if (set4('intel')) extra += 2;
    if (S.gunmod === 'scope') extra += 1;
    if (S.seerNext) { S.seerNext = false; extra += total; }
    if (set2('intel') || R('thirdeye')) { const half = Math.ceil(total / 2); let l = 0; for (let j = total - 1; j >= total - half; j--) l += m[j]; S.hint = {n: half, l}; addLog('log_hint', {n: half, l}, 1); }
    if (extra) { const n = revealRandom(1, extra); if (n) addLog('log_reveal', {n}, 1); }
  }
  if (S.boss.id === 'dealer') {
    let pool = DEALER_COPY.filter(id => S.rel[id]); if (!pool.length) pool = DEALER_COPY;
    S.dcopy = pick(pool); addLog('log_dcopy', {r: '$rl_' + S.dcopy});
  }
  S.trap = S.boss.id === 'tactician';
  if (S.boss.id === 'mimic') mimicDeal(); else { deal(1, dealCount(1)); deal(2, dealCount(2)); }
  if (S.boss.id === 'butcher') give(2, 'saw');
  bossLoadPerks();
  demonLoad();
  if (ev('supply')) { deal(1, 2); deal(2, 2); }
  if (pve()) {
    if (S.box && S.loadNo === 1) { deal(1, S.box); S.box = 0; }
    if (R('slaughter')) give(1, 'saw');
    if (R('stock') && S.loadNo === 1) deal(1, 3);
    if (R('thief') && dealerResist() && count(2) <= 2) addLog('log_thief_block');
    else if (R('thief')) { const own = ITEMS.filter(k => S.items[2][k] > 0); if (own.length && count(1) < capOf(1)) { const k = pick(own); S.items[2][k]--; S.items[1][k]++; addLog('log_thief', {it: '#' + k}); } }
    if (R('puppet') && S.cuffed === 0) { S.cuffed = 2; addLog('log_puppet'); }
    if (BR('slaughter')) give(2, 'saw');
    if (BR('thief')) { const own = ITEMS.filter(k => S.items[1][k] > 0); if (own.length) { const k = pick(own); S.items[1][k]--; give(2, k); addLog('log_stolen_d', {it: '#' + k}); } }
  }
  render();
  /* v35: the swap happens after the load is shown, so you can watch the items change hands */
  loadCine(live, total - live, async () => { if (ev('swap')) { const g0 = gen; await swapItems(); if (g0 !== gen || !S || S.over) return; } if (S.loadNo === 1) { if (!S.mangaSaid) taunt('intro'); S.mangaSaid = false; } else if (S.loadNo === 3) taunt('overtime'); { const g1 = gen; await demonLoadDone(); if (g1 !== gen || !S || S.over) return; } S.busy = false; beginTurn(S.turn); });
}

function beginTurn(pid) {
  if (S.over) return;
  if (S.hp[1] <= 0 || S.hp[2] <= 0) return endDuel();
  if (demonTurn(pid)) return;
  if (!S.mag.length) { S.turn = pid; return startLoad(); }
  const op = 3 - pid;
  if (S.poison && S.poison[pid] > 0) {
    S.poison[pid]--; hurt(pid, 1); addLog('log_poison_tick', {who: '@' + pid}); hl(['P', pid]); rescue(); sfx('hurt');
    if (S.hp[pid] <= 0) { render(); return endDuel(); }
  }
  let blockItems = false;
  if (S.stagger && pid === 2 && pve()) {
    S.stagger = false; S.turn = pid; S.busy = true; S.resume = op;
    addLog('log_stagger_skip', {who: '@' + pid}); render(); sfx('thud'); if (typeof bossAct === 'function') bossAct('hurt', true);
    return later(() => { S.busy = false; beginTurn(op); }, 1200);
  }
  if (S.cuffed === pid && pve() && pid === 2 && S.alert > 0) { S.cuffed = 0; S.alert--; blockItems = true; addLog('log_alert_use'); sfx('clank'); }
  if (S.cuffed === pid) {
    S.cuffed = 0; S.turn = pid; S.busy = true; S.resume = op;
    addLog('log_skip', {who: '@' + pid});
    if (pve() && pid === 2) { S.alert = (S.alert || 0) + 1; addLog('log_alert_gain'); unlock(26); }
    if (pid === 2 && pve() && R('keys')) { deal(1, 2); addLog('log_keys'); }
    render(); sfx('clank');
    return later(() => { S.busy = false; beginTurn(op); }, 1200);
  }
  let frozen = false; if (S.freeze === pid) { S.freeze = 0; frozen = true; addLog('log_frozen', {who: '@' + pid}); }
  S.turn = pid; S.cuffLock[op] = false; S.aiUses = 0; S.dShield = false; S.deal = false; S.resume = 0; S.noItems = (blockItems || frozen) ? pid : 0;
  if (!S.sawKeep) S.saw = 0;
  if (isAI(pid) && S.boss.id === 'doctor' && S.hp[2] < S.maxHp[2] && Math.random() < 0.2) { heal(2, 1); addLog('log_doctor'); }
  if (human(pid)) {
    let ch = DEAL_BASE;
    if (pve()) { if (S.talent === 'luck') ch *= 2; if (R('dice')) ch *= 2; if (S.fate === 'casino') ch *= 2; if (set2('luck')) ch *= 1.5; if (R('horn')) ch = 1; }
    S.deal = Math.random() < Math.min(1, ch);
    if (S.deal && pid === 1 && S.boss.learned === 'deal') { const k = rollItem(2); if (give(2, k)) addLog('log_mem_deal'); }
    if (S.deal) { sfx('deal'); if (pid === 1 && pve()) later(() => taunt('deal', 0.5), 400); if (pve() && pid === 1 && R('readbet') && S.mag.length) { const i = S.mag.length - 1; S.know[1][i] = S.mag[i] ? 1 : 2; addLog('log_readbet', {r: S.mag[i] ? '$live' : '$blank'}, 1); } }
  }
  const q = qteRoll(pid); if (q) return runQte(q, () => awaitAction());
  awaitAction();
}
function showHandoff(pid) {
  S.busy = true; sel = null; render();
  show('ov-hand', `<h2 class="h" style="color:var(--gold)">${t('handoff_t', {who: t('p' + pid)})}</h2><p>${t('handoff_d', {who: t('p' + pid)})}</p><button class="mbtn go" id="h-go">${t('handoff_b', {who: t('p' + pid)})}</button>`);
  $('h-go').onclick = () => { hide('ov-hand'); S.viewer = pid; S.busy = false; prevHand = null; awaitAction(); };
}
function awaitAction() {
  if (S.turn === 1 && S.ovf && S.ovf.length && !BOT && !S.over) { S.phase = 'play'; S.busy = true; render(); return resolveOverflow(() => { if (S && !S.over) awaitAction(); }); }
  S.phase = 'play'; S.busy = false; S.resume = 0; render(); save();
  if (S.turn === 1) armIdle();
  if (isAI(S.turn) || BOT) later(aiStep, isAI(S.turn) ? 1100 : 60);
}
function canAct() { return !!S && !S.over && !S.busy && S.phase === 'play' && human(S.turn) && !anyOverlay() && (S.mode === 'pve' || S.viewer === S.turn) && S.mag.length > 0; }

/* ---------- damage: one function for the real shot and the preview ---------- */
function dmgCalc(pid, target, real) {
  const i = S.mag.length - 1, gold = !!S.gold[i], known = S.know[1][i] === 1;
  const mod = (real || (pid === 1 && known)) && !(S.boss.id === 'pale' && pid === 1) ? (S.mods || [])[i] || 0 : 0;
  const meHit = pve() && pid === 1 && target === 'enemy', bossHit = isAI(pid) && target === 'enemy';
  const dealOn = S.deal || S.sharedDeal, adds = [], mults = [];
  if (S.twisted) adds.push(['twisted', 1]);
  if (S.fate === 'bloodmoon') adds.push(['bloodmoon', 1]);
  if (S.block && pve() && S.boss.id === 'butcher') adds.push(['block', 1]);
  if (pve() && pid === 1 && S.fate === 'glass') adds.push(['glass', 1]);
  if (isAI(pid) && S.boss.phase2 && S.boss.id === 'butcher') adds.push(['butcher', 1]);
  if (ev('overheat')) adds.push(['heat', S.heat]);
  if (meHit) {
    if (R('hollow') && S.hp[2] === S.maxHp[2]) adds.push(['hollow', 1]);
    if (R('overkill')) adds.push(['overkill', S.loadHit]);
    if (set4('fire')) adds.push(['fire4', 1]);
    if (R('mark') && known) adds.push(['mark', 1]);
    if (R('coldshot') && S.cuffed === 2) adds.push(['coldshot', 1]);
    if (R('reactive') && S.reactive) adds.push(['reactive', 1]);
    if (curse('cblood')) adds.push(['cblood', 1]);
    if (S.gunmod === 'longbarrel') adds.push(['longbarrel', 1]);
    if (S.gunmod === 'trigger' && !S.trigUsed) adds.push(['trigger', 1]);
  }
  if (isAI(pid) && S.boss.id === 'pale' && S.boss.phase2) adds.push(['pale', 1]);
  if (mod === 'burst') adds.push(['burst', 2]);
  if (bossHit) { if (BR('hollow') && S.hp[1] === S.maxHp[1]) adds.push(['hollow', 1]); if (BR('overkill')) adds.push(['overkill', S.loadHitB]); }
  if (gold) adds.push(['gold', 2]);
  if (S.saw === pid) mults.push(['saw', sawMult(pid)]);
  if (meHit && R('golden') && !S.goldUsed) mults.push(['golden', 2]);
  if (meHit && R('allin') && S.hp[1] <= 2) mults.push(['allin', 2]);
  if (meHit && curse('ctime') && !S.ctimeUsed) mults.push(['ctime', 2]);
  if (ev('stakes')) mults.push(['stakes', 2]);
  if (target === 'self') { if (dealOn && !(pid === 1 && pve() && set2('luck'))) mults.push(['deal', 2]); if (ev('blood')) mults.push(['blood', 2]); }
  const victim = target === 'self' ? pid : 3 - pid;
  const r = calcDamage({base: S.fate === 'russian' ? 3 : 1, adds, mults, overtime: overtime(), limit: victim === 2 ? hitCap() : 0, armor: mod === 'pierce' ? 0 : S.armor[victim] || 0});
  return {dmg: r.raw, extra: r.extra, gold, net: r.net, absorbed: r.absorbed, steps: r.steps, mod};
}
function dmgFormula(c) {
  let out = '';
  for (const [k, n] of c.steps) {
    const op = k[0], key = op === 'b' ? 'base' : k.slice(1);
    const name = t('fx_' + key);
    out += op === 'b' ? `${name}${n}` : op === 'x' ? ` ×${name}${n}` : op === '-' ? ` −${name}${n}` : ` +${name}${n}`;
  }
  return `${out} = ${c.net}`;
}

/* ---------- shooting ---------- */
async function fire(target) {
  const g0 = gen, pid = S.turn, op = 3 - pid, victim = target === 'self' ? pid : op;
  S.busy = true; sel = null; forgeSel = []; render();
  let res = null, next = op;
  const bang = () => {
    if (g0 !== gen || !S) return null;
    if (ev('misfire') && S.jamFirst && !(isAI(pid) && R('gunsmith'))) {
      S.jamFirst = false; const [sh] = popShell(); S.tray.push(sh ? 'L' : 'B', '|');
      addLog('log_misfire', {who: '@' + pid, r: sh ? '$live' : '$blank'});
      if (S.saw === pid) S.sawKeep = true;
      if (sh && human(pid)) unlock(24);
      S.resume = pid; render(); res = {misfire: true, ejected: sh === 1}; return res;
    }
    const calc = dmgCalc(pid, target, true), sawOn = S.saw === pid, knewIt = (S.know[pid] || [])[S.mag.length - 1] > 0;
    const [shell, , , mod0] = popShell(), mod = calc.mod;
    const live = shell === 1; S.tray.push(live ? 'L' : 'B');
    if (human(pid)) { S.stats.shots++; if (!BOT) { stats.shots++; saveStats(); if (stats.shots >= 100) unlock(28); } }
    let dmg = 0, dealt = 0;
    const meHit = pve() && pid === 1 && target === 'enemy', dealOn = S.deal || S.sharedDeal;
    if (live) {
      dmg = calc.dmg;
      if (ev('overheat')) S.heat++;
      if (meHit && R('golden') && !S.goldUsed) S.goldUsed = true;
      if (meHit && R('reactive') && S.reactive) S.reactive = false;
      if (calc.gold) addLog('log_golden_live');
      if (calc.extra) addLog('log_capped', {n: calc.extra});
      if (target === 'self' && pid === 1 && pve() && R('coin') && (S.coinUsed | 0) < 2) { S.coinUsed = (S.coinUsed | 0) + 1; dmg = 0; addLog('log_coin'); }
      if (target === 'self' && isAI(pid) && BR('coin') && !S.coinB) { S.coinB = true; dmg = 0; addLog('log_coin_b'); }
      if (target === 'self' && pid === 1 && pve() && S.talent === 'luck' && !S.luckSave && dmg > 0) { S.luckSave = true; dmg = Math.max(0, dmg - 1); addLog('log_luck_save'); }
      if (dmg && target === 'self' && S.gunmod === 'lucky') {
        if (pid === 1 && !S.luckyUsed) { S.luckyUsed = true; dmg = 0; addLog('log_lucky'); }
        else if (isAI(pid) && !S.luckyB) { S.luckyB = true; dmg = 0; addLog('log_lucky_b'); }
      }
      const wasFull = victim === 2 && S.hp[2] >= S.maxHp[2];
      dealt = hurt(victim, dmg, mod === 'pierce');
      /* v36c: a hit that would have killed a demon from full HP leaves it on 1 and staggers it — it loses its next turn */
      if (wasFull && S.hp[2] === 1 && calc.steps.some(s => s[0] === '-limit')) { S.stagger = true; addLog('log_stagger', {tg: '@2'}); }
      if (mod) ammoHit(mod, victim);
      if (victim === 1 && dealt && curse('cblood')) { hurt(1, 1); addLog('log_cblood'); }
      if (meHit) { if (curse('ctime')) S.ctimeUsed = true; if (S.gunmod === 'trigger') S.trigUsed = true; }
      if (meHit && dealt && curse('cblind')) { deal(1, 1); addLog('log_cblind'); }
      if (pid === 1 && dealt > (S.maxHit || 0) && victim === 2) S.maxHit = dealt;
      if (target === 'self' && dealOn) addLog('log_deal_lose');
      addLog(target === 'self' ? 'log_live_self' : 'log_live_enemy', {who: '@' + pid, tg: '@' + victim, d: dealt});
      if (target === 'self' && S.mini[pid]) { S.mini[pid] = false; S.guts[pid] = 0; }
      if (meHit && dealt) { S.loadHit++; if (R('leech') && !S.leechUsed && S.hp[1] < S.maxHp[1]) { S.leechUsed = true; heal(1, 1); addLog('log_leech'); } }
      if (isAI(pid) && victim === 1 && dealt) {
        S.loadHitB++;
        if (BR('leech') && !S.leechB) { S.leechB = true; heal(2, 1); addLog('log_leech_b'); }
        if (R('thorns')) { hurt(2, 1); addLog('log_thorns', {who: '@2'}); }
      }
      if (pve() && victim === 1 && dealt && R('reactive')) S.reactive = true;
      if (meHit && dealt && BR('thorns')) { hurt(1, 1); addLog('log_thorns_b'); }
      rescue();
      if (victim === 1 && pve() && dealt) buzz([40, 30, 90]);
      if (human(pid) && victim === op && dealt) { unlock(1); if (pid === 1) S.stats.dmg += dealt; if (dealt >= 4) unlock(4); if (dealt >= 6) unlock(25); }
      S.streak[pid] = 0;
      adrenCheck();
    } else {
      S.heat = 0;
      if (pve() && S.boss.id === 'digger') digBlank();
      if (calc.gold) { deal(pid, 2); addLog('log_golden_blank', {who: '@' + pid}); }
      if (ev('echo')) { deal(pid, 1); addLog('log_echo', {who: '@' + pid}); }
      if (target === 'self') {
        S.streak[pid]++; if (human(pid) && S.streak[pid] >= 2) unlock(3);
        if (pid === 1 && pve() && !knewIt) S.blindSelf = (S.blindSelf || 0) + 1;
        if (dealOn) {
          if (pid === 1 && pve() && R('jackpot')) { deal(1, 3); heal(1, 2); } else deal(pid, 2);
          addLog('log_deal_win'); if (human(pid)) unlock(14);
        } else if (S.mini[pid]) {
          S.mini[pid] = false; S.guts[pid] = 0; deal(pid, 1); addLog('log_mini_win', {who: '@' + pid});
        } else if (human(pid)) {
          S.guts[pid] = Math.min(3, S.guts[pid] + 1);
          if (S.guts[pid] >= 3) { S.mini[pid] = true; addLog('log_guts_full', {who: '@' + pid}); unlock(19); }
        }
        if (pid === 1 && pve()) {
          if (S.talent === 'luck') deal(1, 1);
          if (R('streak')) deal(1, 1);
          if (R('gshield') && S.armor[1] < 3) { S.armor[1]++; addLog('log_gshield'); if (S.armor[1] >= 3) unlock(20); }
          if (set4('luck')) { hurt(2, 2); addLog('log_gambler_god', {who: '@2'}); }
        }
        if (ev('blood')) addLog('log_blank_blood');
        else if (dRule('noselfkeep')) addLog('log_rule_noselfkeep');
        else { addLog('log_blank_self', {who: '@' + pid}); next = pid; }
      } else { S.streak[pid] = 0; addLog('log_blank_enemy', {who: '@' + pid}); }
      if (S.twisted && S.mag.length > 1) { shuffleMag(); addLog('log_twist'); }
    }
    if (sawOn) {
      if (!live && pid === 1 && pve() && R('chainsaw')) { S.sawKeep = true; addLog('log_chainsaw'); }
      else { S.saw = 0; S.sawKeep = false; }
    }
    if (pid === 1 && target === 'self' && S.mem) { S.mem.self++; if (dealOn) S.mem.deal++; }
    hl(['S', pid, target === 'self' ? 1 : 0, live ? 1 : 0, dealt, mod || 0]);
    demonShot(pid, target, live);
    S.deal = false; S.resume = next;
    render();
    res = {live, dmg: dealt || dmg, victim}; return res;
  };
  await shotAnim(pid, target, bang);
  if (g0 !== gen || !res || !S) return;
  if (res.misfire) return proceed(pid);
  if (S.hp[1] <= 0 || S.hp[2] <= 0) {
    await wait(250); if (g0 !== gen) return;
    if (pve() && S.hp[2] <= 0) { S.busy = true; S.dieLine = taunt('die', undefined, true) || bossLine('die'); await bossDeathAnim(); if (g0 !== gen) return; }
    else if (pve() && S.hp[1] <= 0) { S.busy = true; S.winLine = taunt('win', undefined, true) || bossLine('win'); await wait(1700); if (g0 !== gen) return; }
    return endDuel();
  }
  if (!S.boss.phase2 && S.hp[2] <= S.maxHp[2] * (S.boss.id === 'dealer' ? 0.7 : 0.5)) return enrage(() => { taunt('enrage'); proceed(next); });
  if (S.boss.id === 'dealer' && S.boss.phase2 && !S.boss.phase3 && S.hp[2] <= S.maxHp[2] * 0.35) return phase3(() => proceed(next));
  if (pve()) {
    if (res.live && res.victim === 2 && res.dmg) { if (S.hp[2] <= 2) taunt('bossLow', 0.8); else taunt('hurt', 0.6); }
    else if (res.live && res.victim === 1 && res.dmg) { if (S.hp[1] <= 2) taunt('lowYou', 0.9); else taunt('hit', 0.6); }
    else if (!res.live && pid === 2 && target === 'self') taunt('dodge', 0.5);
    else if (!res.live && pid === 1 && target === 'enemy') taunt('miss', 0.45);
    else if (!res.live && pid === 1 && target === 'self') taunt('youBlank', 0.35);
  }
  proceed(next);
}
function digBlank() {
  S.dig = (S.dig || 0) + 1;
  const need = S.boss.phase2 ? 1 : 2, cap = S.boss.phase2 ? 3 : 2;
  if (S.dig >= need) { S.dig = 0; if (S.armor[2] < cap) { S.armor[2]++; addLog('log_dig'); } }
}
function proceed(next) {
  S.busy = false;
  if (S.hp[1] <= 0 || S.hp[2] <= 0) return endDuel();
  if (!S.mag.length) { S.turn = next; startLoad(); } else beginTurn(next);
}
function enrage(cb) {
  S.boss.phase2 = true; const id = S.boss.id;
  if (id === 'butcher') give(2, 'saw');
  if (id === 'gambler') {
    const own = ITEMS.filter(k => S.items[1][k] > 0);
    if (own.length && count(2) < capOf(2)) { const k = pick(own); S.items[1][k]--; S.items[2][k]++; addLog('log_stolen', {it: '#' + k}); }
    if (S.mag.length > 1) { shuffleMag(); addLog('log_twist'); }
    S.sharedDeal = true; addLog('log_shared_deal');
  }
  if (id === 'doctor') heal(2, 2);
  if (id === 'digger') { S.armor[2] = Math.min(3, (S.armor[2] || 0) + 2); S.dig = 0; addLog('log_dig'); }
  if (id === 'tactician') { give(2, 'cuffs'); S.jam[1] = 1; }
  if (id === 'dealer') {
    S.doubleEv = true; const pr = pick(EV_COMBOS); S.event = pr[0]; S.event2 = pr[1];
    eventStart(S.event, S.mag); eventStart(S.event2, S.mag); deal(2, 2); addLog('log_double');
    S.boss.rule = pick(DEALER_RULES); addLog('log_rule_next', {r: '$dr_' + S.boss.rule});
  }
  if (id === 'collector') { for (let n = 0; n < 2; n++) { const own = ITEMS.filter(k => S.items[1][k] > 0); if (!own.length) break; const k = pick(own); S.items[1][k]--; give(2, k); addLog('log_stolen', {it: '#' + k}); } }
  if (id === 'pale') { heal(2, 2); addLog('log_pale_rage'); }
  if (id === 'mimic') mimicRage();
  hl(['E', 'enrage']);
  enrageCine(id, () => { setRage(true); render(); cb(); }, null, id === 'dealer' ? t('en_dealer') + ' ' + t('rule_next', {r: t('dr_' + S.boss.rule)}) : null);
}
function phase3(cb) {
  S.boss.phase3 = true; if (!S.boss.rule) S.boss.rule = pick(DEALER_RULES);
  addLog('log_phase3', {r: '$dr_' + S.boss.rule}); hl(['E', 'phase3']);
  enrageCine('dealer', () => { setRage(true); render(); taunt('enrage', undefined, true); cb(); }, t('ph3_title'), t('dr_' + S.boss.rule) + ' — ' + t('drd_' + S.boss.rule));
}

/* ---------- items ---------- */
function useItem(name, pid) {
  const inv = S.items[pid], op = 3 - pid, hum = human(pid);
  if (!(inv[name] > 0)) return {st: 'none'};
  const fx = {name, pid};
  if (name === 'cuffs' && (S.cuffed !== 0 || S.cuffLock[pid])) { if (hum) addLog('log_cant_cuff', {}, pid); render(); return {st: 'invalid'}; }
  if (name === 'saw' && S.saw === pid) { if (hum) addLog('log_cant_saw', {}, pid); render(); return {st: 'invalid'}; }
  if (name === 'saw' && pid === 1 && S.gunmod === 'trigger') { addLog('log_cant_trigger', {}, 1); render(); return {st: 'invalid'}; }
  if (name === 'mirror' && count(op) === 0) { if (hum) addLog('log_no_target', {}, pid); render(); return {st: 'invalid'}; }
  if (name === 'jammer' && S.jam[op]) { if (hum) addLog('log_jam_on', {p: Math.round(S.jam[op] * 100)}, pid); render(); return {st: 'invalid'}; }
  const free = pid === 1 && pve() && set4('ctrl') && Math.random() < 0.25;
  if (!free) inv[name]--; else addLog('log_free', {it: '#' + name});
  if (hum) countUse(name);
  hl(['I', pid, name]);
  if (pid === 1 && S.mem) { const mk = {magnifier: 'mag', phone: 'mag', saw: 'saw', smoke: 'heal', pills: 'heal'}[name]; if (mk) S.mem[mk]++; }
  if (pid === 1 && dRule('armorfeed') && S.armor[2] < 3) { S.armor[2]++; addLog('log_rule_armorfeed'); }
  if (pid === 1 && pve() && S.trap) { S.trap = false; addLog('log_trap', {it: '#' + name}); render(); fx.fail = true; return {st: 'used', fx}; }
  if (S.jam[pid] && pid === 2 && dealerResist() && !S.dShield) { S.dShield = true; addLog('log_dshield', {it: '#' + name}); }
  else if (S.jam[pid]) {
    /* v39: a jam stays on the opponent until it lands — roll on each item they use, +10% after every miss */
    const ch = S.jam[pid];
    if (Math.random() < ch) {
      S.jam[pid] = 0; addLog('log_jammed', {who: '@' + pid, it: '#' + name});
      if (human(op)) unlock(9);
      if (pid === 2 && pve() && R('jamsteal') && give(1, name)) addLog('log_jamsteal', {it: '#' + name});
      render(); fx.fail = true; return {st: 'used', fx};
    }
    S.jam[pid] = Math.min(1, Math.round((ch + 0.1) * 10) / 10);
    addLog('log_jam_miss', {who: '@' + pid, it: '#' + name, p: Math.round(S.jam[pid] * 100)});
  }
  const i = S.mag.length - 1, cur = S.mag[i], RR = cur ? '$live' : '$blank', who = '@' + pid;
  switch (name) {
    case 'magnifier':
      S.know[pid][i] = cur ? 1 : 2; S.magUses[pid]++;
      if (hum) {
        addLog('log_mag_self', {r: RR}, pid); if (S.magUses[pid] >= 3) unlock(5); fx.reveal = !!cur;
        if (pid === 1 && pve() && R('scope') && i >= 1) { S.know[1][i - 1] = S.mag[i - 1] ? 1 : 2; addLog('log_scope', {r: S.mag[i - 1] ? '$live' : '$blank'}, 1); }
      } else {
        addLog('log_mag_ai', {who});
        if (R('insight') && Math.random() < 0.5) { S.know[1][i] = cur ? 1 : 2; addLog('log_insight', {r: RR}); fx.reveal = !!cur; }
      }
      break;
    case 'beer': {
      popShell(); S.tray.push(cur ? 'L' : 'B');
      addLog('log_beer', {who, r: RR});
      fx.live = !!cur;
      if (!S.mag.length) { S.resume = pid; render(); return {st: 'reload', fx}; }
      break;
    }
    case 'saw': S.saw = pid; S.sawKeep = false; addLog('log_saw', {who}); break;
    case 'smoke': {
      const n = 1 + ((pid === 1 && pve() && R('chain')) || (isAI(pid) && BR('chain')) ? 1 : 0);
      heal(pid, n); addLog('log_smoke', {who, n}); curePoison(pid); if (hum) unlock(2); break;
    }
    case 'cuffs': S.cuffed = op; S.cuffLock[pid] = true; addLog('log_cuffs', {who, tg: '@' + op}); break;
    case 'inverter':
      for (const q of [1, 2]) {
        const pr = liveProb(q);
        if (pr === 1) S.know[q][i] = 1; else if (pr === 0) S.know[q][i] = 2;
        if (S.know[q][i]) S.know[q][i] = 3 - S.know[q][i];
      }
      S.mag[i] = cur ? 0 : 1; addLog('log_inv', {who}); break;
    case 'phone':
      if (S.mag.length < 2) { addLog('log_phone_none', {}, hum ? pid : 0); break; }
      if (pid === 1 && pve() && R('oracle') && !S.oracleUsed && S.mag.length >= 3) {
        S.oracleUsed = true;
        const [a, b] = shuffle(S.mag.map((_, j) => j).slice(0, -1)).slice(0, 2).sort((x, y) => y - x);
        S.know[1][a] = S.mag[a] ? 1 : 2; S.know[1][b] = S.mag[b] ? 1 : 2;
        addLog('log_oracle', {a: S.mag.length - a, r1: S.mag[a] ? '$live' : '$blank', b: S.mag.length - b, r2: S.mag[b] ? '$live' : '$blank'}, 1);
        break;
      }
      { const j = rnd(S.mag.length - 1); S.know[pid][j] = S.mag[j] ? 1 : 2;
        if (hum) addLog('log_phone', {n: S.mag.length - j, r: S.mag[j] ? '$live' : '$blank'}, pid); else addLog('log_phone_ai', {who}); }
      break;
    case 'pills':
      curePoison(pid);
      if (Math.random() < 0.5) { fx.good = true; heal(pid, 2); addLog('log_pills_good', {who}); if (hum) unlock(15); }
      else {
        hurt(pid, 1); addLog('log_pills_bad', {who}); sfx('hurt');
        if (pid === 1 && curse('cblood')) { hurt(1, 1); addLog('log_cblood'); }
        rescue();
        if (S.hp[pid] <= 0) { render(); return {st: 'dead', fx}; }
        adrenCheck();
      }
      break;
    case 'jammer': { const j0 = pid === 1 && pve() && R('jamsteal') ? 0.7 : 0.5; S.jam[op] = j0; addLog('log_jammer', {who, tg: '@' + op, p: Math.round(j0 * 100)}); break; }
    case 'mirror': {
      const own = ITEMS.filter(k => S.items[op][k] > 0), k = pick(own);
      S.items[op][k]--; S.items[pid][k]++; fx.stolen = k; addLog('log_mirror', {who, tg: '@' + op, it: '#' + k}); break;
    }
  }
  render();
  return {st: 'used', fx};
}
async function doItem(name, pid) {
  const g0 = gen; S.busy = true; render();
  const r = useItem(name, pid);
  if (r.st === 'none' || r.st === 'invalid') { S.busy = false; render(); return 'invalid'; }
  await itemFx(r.fx);
  if (g0 !== gen || !S) return 'gone';
  if (name === 'magnifier' && pid === 1 && pve() && S.boss.id === 'tactician' && S.items[2].inverter > 0 && !S.jam[2] && S.noItems !== 2 && S.mag.length && r.st === 'used' && !r.fx.fail && Math.random() < 0.7) {
    await wait(250); if (g0 !== gen) return 'gone';
    addLog('log_react_inv'); const r2 = useItem('inverter', 2); render();
    await itemFx(r2.fx); if (g0 !== gen || !S) return 'gone';
  }
  if (pid === 1 && (name === 'magnifier' || name === 'phone') && S.boss.learned === 'mag' && r.st === 'used' && !r.fx.fail && S.mag.length > 1 && Math.random() < 0.35) {
    await wait(250); if (g0 !== gen) return 'gone';
    shuffleMag(); addLog('log_mem_shuffle'); sfx('shuffle'); render();
  }
  if (pid === 1 && pve() && r.st === 'used') taunt('item', 0.25);
  if (r.st === 'reload') { S.busy = false; S.turn = pid; startLoad(); return 'gone'; }
  if (r.st === 'dead') { S.busy = false; endDuel(); return 'gone'; }
  S.busy = false; render(); if (S.phase === 'play' && !S.over) save();
  return 'ok';
}
/* forge: melt two items into one random item */
const forgeLimit = () => S && pve() && set2('ctrl') ? 2 : 1;
const forgeLeft = () => Math.max(0, forgeLimit() - ((S.forgeUsed || {})[S.turn] || 0));
function forgeValid() { if (forgeSel.length !== 2) return false; const inv = S.items[S.turn], [a, b] = forgeSel; return a === b ? inv[a] >= 2 : inv[a] >= 1 && inv[b] >= 1; }
async function doForge() {
  if (!canAct() || !forgeLeft() || !forgeValid()) return;
  const pid = S.turn, inv = S.items[pid], [a, b] = forgeSel, g0 = gen;
  inv[a]--; inv[b]--; S.forgeUsed[pid] = (S.forgeUsed[pid] || 0) + 1; forgeSel = []; sel = null; S.busy = true; render();
  await forgeFx(a, b);
  if (g0 !== gen || !S) return;
  const it = rollItem(pid); S.items[pid][it]++; if (human(pid)) see('items', it);
  addLog('log_forge', {a: '#' + a, b: '#' + b, c: '#' + it});
  if (pid === 1 && pve() && R('recycler')) { heal(1, 1); addLog('log_recycler'); }
  if (!BOT) { stats.forges++; saveStats(); if (stats.forges >= 5) unlock(17); }
  sfx('relic'); S.busy = false; prevHand = null; render(); save();
  const nb = $('hand').querySelector(`[data-k="${it}"]`); if (nb) retrigger(nb, 'new');
}
async function forgeFx(a, b) {
  if (!FXON()) return;
  sfx('forge');
  const ar = $('app').getBoundingClientRect(), hr = $('hand').getBoundingClientRect(), tr = $('table').getBoundingClientRect();
  const cx = tr.left - ar.left + tr.width / 2, cy = tr.top - ar.top + tr.height * 0.45;
  [a, b].forEach((k, i) => {
    const e = document.createElement('div'); e.className = 'flyicon'; e.textContent = ICON[k];
    const sx = hr.left - ar.left + hr.width * (i ? 0.7 : 0.3), sy = hr.top - ar.top + 20;
    e.style.left = sx + 'px'; e.style.top = sy + 'px'; $('app').appendChild(e);
    anim(e, [{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: `translate(calc(-50% + ${cx - sx}px), calc(-50% + ${cy - sy}px)) scale(1.6) rotate(${i ? 200 : -200}deg)`, opacity: 1, offset: 0.75}, {transform: `translate(calc(-50% + ${cx - sx}px), calc(-50% + ${cy - sy}px)) scale(.2)`, opacity: 0}], 900, {fill: 'forwards'});
    setTimeout(() => e.remove(), D(950));
  });
  await wait(820);
  pf({type: 'flash', x: cx, y: cy, size: 200, life: 0.3}); pf({type: 'ring', x: cx, y: cy, size: 220, tint: '255,170,80', life: 0.5});
  for (let i = 0; i < 30; i++) { const an = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 320; pf({type: 'spark', x: cx, y: cy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, g: 500, drag: 2, life: 0.4 + Math.random() * 0.3, size: 2, hue: 20 + Math.random() * 30}); }
  await wait(300);
}

/* ---------- AI ---------- */
function aiParams(pid) {
  if (pid === 1 && BOT && window.__BOTSTYLE) { const bs = window.__BOTSTYLE; return {mistake: 0.04, smart: true, thr: bs === 'luck' ? 0.62 : bs === 'fire' ? 0.45 : 0.5, style: bs === 'fire' ? 'aggressive' : bs === 'ctrl' ? 'control' : bs === 'luck' ? 'luckbot' : undefined}; }
  if (pid === 1 || S.mode === 'pvp') return {mistake: 0.04, smart: true, thr: 0.5};
  const d = DIFF[S.diff];
  let mistake = d.mist[si()];
  const smart = S.stage >= d.smartFrom;
  const style = BOSSES[S.boss.id].style;
  let thr = style === 'aggressive' ? 0.45 : style === 'defensive' ? 0.56 : 0.5;
  if (style === 'chaotic') thr = 0.35 + Math.random() * 0.3;
  if (style === 'digger') thr = 0.6;
  if (style === 'card') mistake *= 0.5;
  if (S.boss.id === 'pale') mistake = 0;
  return {mistake, smart, thr, style};
}
async function aiStep() {
  if (!S || S.over || S.busy || !S.mag.length) return;
  const me = S.turn, op = 3 - me;
  if (!isAI(me) && !BOT) return;
  const P = aiParams(me), inv = S.items[me], has = n => inv[n] > 0;
  const p = liveProb(me), unknown = p > 0 && p < 1, sawReady = S.saw !== me;
  let pickIt = null;
  if (ev('misfire') && S.jamFirst && !(isAI(me) && R('gunsmith'))) { later(() => fire('self'), isAI(me) ? 350 : 30); return; }
  const st = P.style;
  if (S.aiUses < 7 && S.noItems !== me) pickIt = demonPlan(me);
  if (!pickIt && S.aiUses < 7 && S.noItems !== me) {
    if (st === 'control' && has('jammer') && !S.jam[op] && count(op) >= 1) pickIt = 'jammer';
    else if (st === 'card' && unknown && has('phone') && S.mag.length >= 2) pickIt = 'phone';
    else if (st === 'card' && unknown && p < 0.5 && has('beer') && S.mag.length >= 2 && !has('magnifier')) pickIt = 'beer';
    else if (st === 'aggressive' && p >= 0.5 && has('saw') && sawReady) pickIt = 'saw';
    else if ((st === 'control' || st === 'card') && P.smart && (S.blindSelf || 0) >= 2 && unknown && p < 0.5 && has('inverter')) { pickIt = 'inverter'; S.blindSelf = 0; addLog('log_ai_read'); }
    if (!pickIt && S.jam[me] && P.smart && count(me) >= 2) pickIt = ['pills','beer','phone','mirror','jammer','smoke','inverter','magnifier','cuffs','saw'].find(has);
    if (!pickIt) {
      if (S.hp[me] < S.maxHp[me] && has('smoke')) pickIt = 'smoke';
      else if (P.smart && S.hp[me] <= S.maxHp[me] - 2 && S.hp[me] >= 2 && has('pills')) pickIt = 'pills';
      else if (unknown && has('magnifier')) pickIt = 'magnifier';
      else if (P.smart && p === 0 && has('inverter')) pickIt = 'inverter';
      else if (P.smart && unknown && has('phone') && S.mag.length >= 3) pickIt = 'phone';
      else if (p === 1 && has('saw') && sawReady) pickIt = 'saw';
      else if (p === 1 && P.smart && has('cuffs') && S.cuffed === 0 && !S.cuffLock[me] && S.mag.length >= 2) pickIt = 'cuffs';
      else if (unknown && p >= 0.3 && p <= 0.7 && has('beer') && S.mag.length >= 2) pickIt = 'beer';
      else if (P.smart && has('jammer') && !S.jam[op] && count(op) >= 3) pickIt = 'jammer';
      else if (P.smart && has('mirror') && count(op) > 0 && count(me) < capOf(me)) pickIt = 'mirror';
      else if (P.smart && p >= 0.75 && has('saw') && sawReady) pickIt = 'saw';
    }
    if (pickIt && st === 'hoard' && count(me) < 4 && !(pickIt === 'smoke' || pickIt === 'magnifier' || (pickIt === 'saw' && p === 1))) pickIt = null;
  }
  if (pickIt) {
    S.aiUses++; if (isAI(me)) taunt('bossItem', 0.3);
    const r = await doItem(pickIt, me);
    if (r === 'gone') return;
    return later(aiStep, isAI(me) ? 420 : 30);
  }
  let target;
  if (p === 1) target = 'enemy';
  else if (p === 0) target = 'self';
  else {
    target = p >= P.thr ? 'enemy' : 'self';
    if (Math.random() < P.mistake) target = target === 'enemy' ? 'self' : 'enemy';
    if (S.saw === me) target = 'enemy';
  }
  later(() => fire(target), isAI(me) ? 350 : 30);
}

/* ---------- rewards / encounters ---------- */
function eligible(kind) {
  return Object.keys(REL).filter(id => {
    const d = REL[id];
    if (kind === 'legend' ? d.r !== 3 : d.r === 3) return false;
    if (d.rep) return true; if (d.max) return (S.rel[id] || 0) < d.max; return !S.rel[id];
  });
}
function rollRelics(n, opts) {
  opts = opts || {};
  let pool = eligible(opts.legend ? 'legend' : 'normal');
  if (opts.rare) pool = pool.filter(id => REL[id].r === 2 || REL[id].r === 4);
  if (opts.common) pool = pool.filter(id => REL[id].r === 1);
  const out = [];
  while (out.length < n && pool.length) {
    const id = weighted(pool.map(x => [x, REL_W[REL[x].r] || 10])); out.push(id); pool = pool.filter(x => x !== id);
  }
  out.forEach(id => see('rel', id));
  return out;
}
function applyRelic(id) {
  S.rel[id] = (S.rel[id] || 0) + 1;
  if (id === 'maxhp') { S.maxHp[1] += 1; heal(1, 1); }
  see('rel', id); sfx('relic');
  if (Object.keys(TAGS).some(tg => tagCount(tg) >= 4)) unlock(21);
  if (Object.keys(S.rel).filter(x => REL[x].r === 4).length >= 2) unlock(22);
  if (Object.keys(S.rel).filter(x => REL[x].r === 3).length >= 2) unlock(23);
}
function relicCard(id, i) {
  const d = REL[id], tr = relTier(id), owned = !!S.rel[id];
  const chips = relTags(id).map(tg => { const have = tagCount(tg), after = have + (owned ? 0 : 1); const hit = (after >= 2 && have < 2) || (after >= 4 && have < 4); return tagChip(tg, ` ${after}${hit ? ' ✦' : ''}`); }).join('');
  return `<button class="card tierbg" style="--i:${i};--tc:${tierCol(tr)}" data-r="${id}"><span class="rar">${tierBadge(tr)}</span><span class="ci">${d.icon}</span><span><b>${t('rl_' + id)}</b><span>${t('rld_' + id)}</span><br>${chips}</span></button>`;
}
function endDuel() {
  if (S.over) return;
  S.over = true; S.busy = false; gen++; abortCine(); clearTimeout(idleTm); const tt = $('taunt'); if (tt && !S.dieLine && !S.winLine) tt.remove();
  const pWin = S.hp[1] > 0;
  recordDuel(pWin);
  if (!pWin) {
    store.del(SAVE_KEY); sfx('enrage'); buzz(300);
    if (S.boss.id !== 'pale') stats.best = Math.max(stats.best || 0, S.stage - 1);
    saveStats();
    report({mode: 'pve', win: false, stage: S.stage, boss: S.boss.id, fate: S.fate, rel: Object.keys(S.rel).length});
    const wl = S.winLine || bossLine('win'), who = t('b_' + S.boss.id);
    const d = S.boss.id === 'pale' ? t('pale_lose_d') : t('lose_d', {n: S.stage, who});
    return showEnd(S.boss.id === 'pale' ? t('pale_lose') : t('lose'), d + (wl ? `<span class="bline">${esc(who)}：「${esc(wl)}」</span>` : ''), '#ff5a5a', 'pve', 'death');
  }
  sfx('win');
  if (!S.dieLine) S.dieLine = bossLine('die');
  stats.kills++; stats.bk = stats.bk || {}; stats.bk[S.boss.id] = (stats.bk[S.boss.id] || 0) + 1; stats.best = Math.max(stats.best || 0, Math.min(5, S.stage)); saveStats();
  if (stats.kills >= 25) unlock(29);
  if (S.hp[1] <= 1) unlock(6);
  if (S.hp[1] === S.maxHp[1]) unlock(10);
  if (!S.tookDmg) unlock(31);
  if (S.loadNo <= 1) unlock(27);
  if (S.boss.id === 'butcher') unlock(8);
  if (S.boss.id === 'dealer') unlock(13);
  if (S.boss.id === 'collector') unlock(40);
  if (S.boss.id === 'mimic') unlock(45);
  if (S.boss.elite) { S.legendNext = true; if (!BOT) { stats.elites++; saveStats(); } if (stats.elites >= 3) unlock(39); if (stats.elites >= 10) unlock(16); }
  if (['butcher', 'gambler', 'doctor', 'tactician', 'digger', 'collector', 'dealer'].every(b => (stats.bk[b] || 0) > 0)) unlock(32);
  if (S.boss.id === 'pale') {
    unlock(41); store.del(SAVE_KEY);
    report({mode: 'pve', win: true, stage: 6, pale: true, fate: S.fate, rel: Object.keys(S.rel).length});
    const dl = S.dieLine; return doorCine('true').then(() => showEnd(t('true_end'), t('true_end_d') + (dl ? `<span class="bline">${esc(t('b_pale'))}：「${esc(dl)}」</span>` : ''), '#dfe8ff', 'pve', 'vict'));
  }
  if (S.stage >= 5) {
    unlock(11); if (S.diff === 'hard') unlock(12); if (S.twisted) unlock(7);
    if ((S.curses || []).length >= 2) unlock(38);
    stats.clears++; saveStats(); runRewards();
    if (S.curses.length && S.kind !== 'daily') { S.paleNext = true; S.order[5] = 'pale'; toast('👁 ' + t('pale_omen')); }
    else {
      store.del(SAVE_KEY);
      report({mode: 'pve', win: true, stage: 5, fate: S.fate, rel: Object.keys(S.rel).length});
      const extra = S.kind === 'daily' ? `<span class="bline">${t('daily_done')}</span>` : S.kind === 'chal' ? `<span class="bline">${t('chal_done', {c: t('ch_' + S.chal)})}</span>` : '';
      return doorCine('end').then(() => showEnd(t('run_clear'), t('run_clear_d') + extra, 'var(--gold)', 'pve', 'vict'));
    }
  }
  S.learned = learnFrom(S.mem);
  /* v36: chips were 1 per leftover item (+2 at full HP) — hoarding gave 8–10 a fight. Now: 1 for the win, 1 per 3 leftover items (max 2), 1 at full HP */
  /* v36b: + 1 per 3 damage the demon took this duel (max 4); hard difficulty adds 3 more per win */
  const left = Math.min(2, Math.floor(count(1) / 3)), full = S.hp[1] === S.maxHp[1] ? 1 : 0, dmg = Math.min(4, Math.floor((S.dmgDuel || 0) / 3)), hard = S.diff === 'hard' ? 3 : 0;
  const gain = 1 + left + full + dmg + hard + (S.soul && S.soul.greed ? 1 : 0);
  S.lastGain = {n: gain, i: left, f: full, d: dmg, h: hard, dd: S.dmgDuel || 0}; S.chips += gain; S.dmgDuel = 0; if (S.chips >= 10) unlock(18);
  // the duel is over: clear per-duel state (overtime, heat, saw, cuffs, event, shells) so nothing carries into the next demon
  S.loadNo = 0; S.heat = 0; S.saw = 0; S.sawKeep = false; S.cuffed = 0; S.stagger = false; S.jam = {1: 0, 2: 0}; S.deal = false; S.sharedDeal = false;
  S.mag = []; S.gold = []; S.know = {1: [], 2: []}; S.tray = []; S.event = 'normal'; S.event2 = null; S.doubleEv = false; S.hint = null; S.alert = 0; S.noItems = 0; S.trap = false;
  S.guts = {1: 0, 2: 0}; S.mini = {1: false, 2: false}; S.dcopy = null; S.mcopy = null; S.reactive = false;
  S.mods = []; S.poison = {1: 0, 2: 0}; S.freeze = 0; S.hexNext = false; S.hexOn = false; S.ovf = []; S.curio = null; S.bet = null; S.block = false; S.bell = 0; S.bellDue = false; S.plan = null;
  prevHp = null; render();
  S.over = false;
  S.picks = (S.fate === 'greedy' ? 2 : 1) + (curse('csoul') ? 1 : 0); S.after = 'stage'; S.rerolled = false;
  if (S.battleBonus) { S.battleBonus = false; S.picks++; S.chips += 3; S.lastGain.n += 3; S.lastGain.b = 3; }
  S.rewards = rollRelics(S.fate === 'casino' ? 4 : 3);
  S.phase = 'reward'; store.set(SAVE_KEY, S);
  showReward();
}
function showReward() {
  const h = stageHeal(); let i = 0;
  const head = S.after === 'stage'
    ? `<h2 class="h" style="color:var(--gold);--i:${i++}">${t('win')}</h2><p style="--i:${i++}">${t('reward_title', {who: t('b_' + S.boss.id)})}</p>
       <p class="stats" style="--i:${i++}">${t('reward_sub', {hp: S.hp[1], max: S.maxHp[1], heal: h >= 99 ? t('reward_full') : '+' + h})}</p>
       ${S.dieLine ? `<p class="bline" style="--i:${i++}">${esc(t('b_' + S.boss.id))}：「${esc(S.dieLine)}」</p>` : ''}
       ${S.lastGain ? `<p class="chipgain" style="--i:${i++}">${t('chips_gain', {n: S.lastGain.n, i: S.lastGain.i, f: S.lastGain.f, d: S.lastGain.d || 0, dd: S.lastGain.dd || 0})}${S.lastGain.h ? t('chips_hard') : t('chips_close')} · ${t('chips_total', {n: S.chips})}</p>` : ''}`
    : `<h2 class="h" style="color:var(--gold);--i:${i++}">${t('relics_lbl')}</h2><p class="stats" style="--i:${i++}">${t('chips_total', {n: S.chips})}</p>`;
  show('ov-reward', `${head}${S.picks > 1 ? `<p class="stats" style="--i:${i++}">${t('pick_more', {n: S.picks})}</p>` : ''}
    ${S.rewards.map(id => relicCard(id, i++)).join('')}
    <div class="row" style="--i:${i++}">
      ${S.after === 'stage' ? `<button class="chip" id="rw-skip">${t('skip_heal')}</button><button class="chip" id="rw-reroll" ${S.chips >= 3 && !S.rerolled ? '' : 'disabled'}>${S.rerolled ? t('reroll_used') : t('refresh', {n: 3})}</button>` : ''}
      ${S.after === 'merchant' ? `<button class="chip" id="rw-refresh" ${S.chips >= 1 ? '' : 'disabled'}>${t('refresh', {n: 1})}</button>` : ''}
      <button class="chip" id="rw-build">🧬 ${t('build')}</button>
    </div>${S.after === 'stage' && sysOn('soul') ? soulRow(i++) : ''}`);
  $('ov-reward').querySelectorAll('[data-r]').forEach(b => b.onclick = () => chooseReward(b.dataset.r));
  const sk = $('rw-skip'); if (sk) sk.onclick = () => { heal(1, 2); S.picks = 1; chooseReward(null); };
  const rr = $('rw-reroll'); if (rr) rr.onclick = () => { if (S.chips < 3 || S.rerolled) return; S.chips -= 3; S.rerolled = true; sfx('coin'); S.rewards = rollRelics(S.fate === 'casino' ? 4 : 3); store.set(SAVE_KEY, S); showReward(); };
  const rf = $('rw-refresh'); if (rf) rf.onclick = () => { if (S.chips < 1) return; S.chips--; sfx('coin'); S.rewards = rollRelics(3, {rare: true}); store.set(SAVE_KEY, S); showReward(); };
  $('rw-build').onclick = () => showBuild(true);
  soulBind();
  if (BOT) later(() => {
    const bs = window.__BOTSTYLE, tag = {fire: 'fire', ctrl: 'ctrl', luck: 'luck'}[bs];
    let id = S.rewards.length ? S.rewards[0] : null;
    if (tag) { const pref = S.rewards.find(x => relTags(x).includes(tag)); if (pref) id = pref; }
    if (id) { S.relAt = S.relAt || {}; if (!(id in S.relAt)) S.relAt[id] = S.stage; }
    chooseReward(id);
  }, 5);
}
function chooseReward(id) {
  if (!S || S.phase !== 'reward' || !S.rewards) return;
  if (id) applyRelic(id);
  S.picks--;
  if (S.picks > 0) { S.rewards = rollRelics(S.fate === 'casino' ? 4 : 3); store.set(SAVE_KEY, S); return showReward(); }
  if (S.legendNext && S.after === 'stage') { S.legendNext = false; const lg = rollRelics(2, {legend: true}); if (lg.length) { S.rewards = lg; S.picks = 1; store.set(SAVE_KEY, S); return showReward(); } }
  hide('ov-reward'); S.rewards = null;
  if (S.after !== 'stage') return toNextDuel();
  S.stage++;
  if (S.paleNext) { S.paleNext = false; S.hp[1] = S.maxHp[1]; return toNextDuel(); }
  S.routeOpts = null; showRoute();
}
function toNextDuel() { S.phase = 'play'; S.enc = null; gen++; startDuel(); }
function encOpts(e) {
  return {
    merchant: [{k: 'buy', cost: 4}, {k: 'blood'}, {k: 'leave'}],
    table: [{k: 'bet'}, {k: 'chips', cost: 3}, {k: 'leave'}],
    clinic: [{k: 'heal'}, {k: 'max'}],
    pact: [{k: 'sign'}, {k: 'leave'}],
    armory: [{k: 'haul'}, {k: 'search'}],
    shrine: [{k: 'purge', cost: 3}, {k: 'sacrifice'}, {k: 'leave'}],
    smith: [{k: 'armor', cost: 2}, {k: 'melt', need: 'rel'}, {k: 'leave'}],
    seer: [{k: 'foresee', cost: 1}, {k: 'refate', cost: 2}, {k: 'leave'}],
    ghost: [{k: 'allin', need: 'chips'}, {k: 'swaprel', need: 'rel'}, {k: 'leave'}],
    altar: [{k: 'c0', curse: 0}, {k: 'c1', curse: 1}, {k: 'leave'}]
  }[e];
}
function showEncounter() {
  const e = S.enc; let i = 0;
  const nrel = Object.keys(S.rel).length;
  if (e === 'altar' && !S.altar) S.altar = shuffle(Object.keys(CURSES).filter(c => !S.curses.includes(c))).slice(0, 2);
  show('ov-enc', `<div class="ver h" style="--i:${i++}">${t('enc_kick')} · ${t('stage_fmt', {n: S.stage})}</div><div class="encicon" style="--i:${i++}">${ENC[e]}</div>
    <h2 class="h" style="color:var(--gold);--i:${i++}">${t('en_' + e)}</h2><p style="--i:${i++}">${t('end_' + e)}</p>
    <p class="stats" style="--i:${i++}">HP ${S.hp[1]}/${S.maxHp[1]} · ${t('chips_total', {n: S.chips})}${S.pact ? ' · ' + t('curse_n', {n: S.pact}) : ''}</p>
    ${encOpts(e).filter(o => !(!sysOn('fate') && o.k === 'refate')).map(o => { const c = o.curse !== undefined ? S.altar[o.curse] : null; if (o.curse !== undefined && !c) return '';
      const ok = (!o.cost || S.chips >= o.cost) && (o.need !== 'rel' || nrel > 0) && (o.need !== 'chips' || S.chips > 0);
      if (c) return `<button class="card curse" style="--i:${i++}" data-o="${o.k}"><span class="ci">${CURSES[c]}</span><span><b>${t('cu_' + c)}</b><span>${t('cud_' + c)}</span><br><span class="dim">${t('altar_gift')}</span></span></button>`;
      return `<button class="card" style="--i:${i++}" data-o="${o.k}" ${ok ? '' : 'disabled'}><span><b>${t('eo_' + e + '_' + o.k)}</b>${ok ? '' : `<span>${t('need_more')}</span>`}</span></button>`; }).join('')}`);
  $('ov-enc').querySelectorAll('[data-o]').forEach(b => b.onclick = () => resolveEnc(b.dataset.o));
  if (BOT) later(() => resolveEnc(e === 'altar' && window.__CURSE && S.altar.length ? 'c0' : {clinic: 'heal', armory: 'haul'}[e] || 'leave'), 5);
}
function encResult(msg) {
  show('ov-enc', `<div class="encicon">${ENC[S.enc]}</div><h2 class="h" style="color:var(--gold)">${t('en_' + S.enc)}</h2><p style="font-size:17px;color:#fff">${msg}</p>
    <p class="stats">HP ${S.hp[1]}/${S.maxHp[1]} · ${t('chips_total', {n: S.chips})}</p><button class="mbtn go" id="enc-go">${t('cont_btn')}</button>`);
  $('enc-go').onclick = () => { hide('ov-enc'); S.altar = null; toNextDuel(); };
  if (BOT) later(() => { hide('ov-enc'); S.altar = null; toNextDuel(); }, 5);
}
function relPick(kind) {
  S.picks = 1; S.phase = 'reward'; hide('ov-enc');
  if (kind === 'merchant') { S.after = 'merchant'; S.rewards = rollRelics(3, {rare: true}); }
  else { S.after = 'duel'; S.rewards = rollRelics(2, {legend: true}); }
  if (!S.rewards.length) S.rewards = rollRelics(3);
  store.set(SAVE_KEY, S); showReward();
}
function resolveEnc(o) {
  if (!S || S.phase !== 'enc') return;
  const e = S.enc;
  if (o === 'leave') return encResult(t('res_leave'));
  if (e === 'altar') { const c = S.altar[o === 'c0' ? 0 : 1]; addCurse(c); S.chips += 3; sfx('enrage'); return encResult(t('res_curse', {c: t('cu_' + c)})); }
  const pay = n => { S.chips -= n; sfx('coin'); };
  if (e === 'merchant') { if (o === 'buy') pay(4); else { S.maxHp[1] = Math.max(3, S.maxHp[1] - 1); S.hp[1] = Math.min(S.hp[1], S.maxHp[1]); } return relPick('merchant'); }
  if (e === 'table') {
    if (o === 'chips') { pay(3); if (Math.random() < 0.5) { S.chips += 6; return encResult(t('res_chips_win')); } return encResult(t('res_chips_lose')); }
    if (Math.random() < 0.5) { const r = rollRelics(1, {rare: true})[0] || rollRelics(1)[0]; if (r) { applyRelic(r); return encResult(t('res_win', {r: t('rl_' + r)})); } }
    S.hp[1] = Math.max(1, S.hp[1] - 2); sfx('hurt'); return encResult(t('res_lose'));
  }
  if (e === 'clinic') { if (o === 'heal') { S.hp[1] = S.maxHp[1]; return encResult(t('res_heal')); } heal(1, stageHeal()); S.maxHp[1]++; heal(1, 1); return encResult(t('res_maxhp_heal')); }
  if (e === 'pact') { S.pact = (S.pact || 0) + 1; return relPick('legend'); }
  if (e === 'armory') { if (o === 'haul') { S.box += 4; return encResult(t('res_box')); } const r = rollRelics(1, {common: true})[0]; if (r) { applyRelic(r); return encResult(t('res_got', {r: t('rl_' + r)})); } S.box += 4; return encResult(t('res_box')); }
  if (e === 'shrine') {
    if (o === 'purge') { pay(3); if (S.curses.length) { const c = dropCurse(); return encResult(t('res_purge_c', {c: t('cu_' + c)})); } if (S.pact > 0) { S.pact--; return encResult(t('res_purge')); } S.maxHp[1]++; heal(1, 1); return encResult(t('res_bless')); }
    S.maxHp[1] = Math.max(3, S.maxHp[1] - 2); S.hp[1] = Math.min(S.hp[1], S.maxHp[1]); return relPick('legend');
  }
  if (e === 'smith') {
    if (o === 'armor') { pay(2); S.smithArmor = (S.smithArmor || 0) + 1; return encResult(t('res_smith')); }
    return showMelt();
  }
  if (e === 'seer') {
    if (o === 'foresee') { pay(1); S.seerNext = true; return encResult(t('res_foresee')); }
    pay(2); hide('ov-enc');
    return showFates(S.talent, f => { const d = fateHp(f) - fateHp(S.fate); S.fate = f; S.maxHp[1] = Math.max(3, S.maxHp[1] + d); S.hp[1] = Math.max(1, Math.min(S.maxHp[1], S.hp[1] + Math.max(0, d))); encResult(t('res_refate', {f: t('f_' + f)})); });
  }
  if (e === 'ghost') {
    if (o === 'allin') { if (Math.random() < 0.5) { S.chips *= 2; sfx('coin'); return encResult(t('res_allin_win', {n: S.chips})); } S.chips = 0; sfx('hurt'); return encResult(t('res_allin_lose')); }
    const own = Object.keys(S.rel).filter(id => REL[id].r !== 3); const pool = own.length ? own : Object.keys(S.rel);
    const gone = pick(pool); S.rel[gone]--; if (S.rel[gone] <= 0) delete S.rel[gone]; if (gone === 'maxhp') { S.maxHp[1] = Math.max(3, S.maxHp[1] - 1); S.hp[1] = Math.min(S.hp[1], S.maxHp[1]); }
    const got = rollRelics(2); got.forEach(applyRelic);
    return encResult(t('res_swaprel', {a: t('rl_' + gone), b: got.map(x => t('rl_' + x)).join('、')}));
  }
}
function showMelt() {
  const ids = Object.keys(S.rel);
  show('ov-enc', `<div class="encicon">${ENC.smith}</div><h2 class="h" style="color:var(--gold)">${t('melt_t')}</h2>
    ${ids.map(id => `<button class="card tierbg" style="--tc:${tierCol(relTier(id))}" data-m="${id}"><span class="ci">${REL[id].icon}</span><span><b>${t('rl_' + id)}</b><span>${t('rld_' + id)}</span></span></button>`).join('')}`);
  $('ov-enc').querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const id = b.dataset.m; S.rel[id]--; if (S.rel[id] <= 0) delete S.rel[id];
    if (id === 'maxhp') { S.maxHp[1] = Math.max(3, S.maxHp[1] - 1); S.hp[1] = Math.min(S.hp[1], S.maxHp[1]); }
    S.chips += 5; sfx('coin'); if (S.chips >= 10) unlock(18);
    encResult(t('res_melt', {r: t('rl_' + id)}));
  });
}
function showBuild() {
  if (!S || !pve()) return;
  const rels = Object.keys(S.rel);
  const sets = Object.keys(TAGS).map(tag => {
    const n = tagCount(tag);
    return `<div class="setrow ${n >= 2 ? 'on' : ''}" style="color:${TAGS[tag].col}"><span style="font-size:20px">${TAGS[tag].icon}</span><div><span class="sn">${t('tag_' + tag)} · ${n}</span>
      <small class="${n >= 2 ? 'lit' : ''}">② ${t('setd_' + tag + '_2')}</small><small class="${n >= 4 ? 'lit' : ''}">④ ${t('setd_' + tag + '_4')}</small></div></div>`;
  }).join('');
  const relList = rels.length ? rels.map(id => `<div class="row2 tierbg" style="--tc:${tierCol(relTier(id))}"><span class="ri">${REL[id].icon}</span><div><b>${t('rl_' + id)}${S.rel[id] > 1 ? ' ×' + S.rel[id] : ''}</b> ${tierBadge(relTier(id))}<span class="d">${t('rld_' + id)}</span>${relTags(id).map(g => tagChip(g)).join('')}</div></div>`).join('') : `<p class="stats">${t('no_relics')}</p>`;
  const tal = TALENTS.find(x => x.id === S.talent);
  show('ov-build', `<h2 class="h" style="color:var(--gold)">🧬 ${t('build')}</h2>
    <p class="stats">${t('chips_total', {n: S.chips})}${S.smithArmor ? ' · 🛡+' + S.smithArmor : ''}${S.pact ? ' · ' + t('curse_n', {n: S.pact}) : ''}</p>
    <div class="list">
      ${S.fate ? `<div class="card fate" style="width:100%"><span class="ci">${FATES[S.fate]}</span><span><b>${t('fate_lbl')} · ${t('f_' + S.fate)}</b><span>${t('fd_' + S.fate)}</span></span></div>` : ''}
      ${tal ? `<div class="card" style="width:100%"><span class="ci">${tal.icon}</span><span><b>${t('talent_lbl')} · ${t('t_' + tal.id)}</b><span>${t('td_' + tal.id)}</span><br>${tagChip(TALENT_TAG[tal.id], ' +1')}</span></div>` : ''}
      ${S.gunmod && S.gunmod !== 'none' ? `<div class="card" style="width:100%"><span class="ci">${GUN_MODS[S.gunmod]}</span><span><b>${t('gun_lbl')} · ${t('gm_' + S.gunmod)}</b><span>${t('gmd_' + S.gunmod)}</span></span></div>` : ''}
      ${S.curses.map(c => `<div class="card curse" style="width:100%"><span class="ci">${CURSES[c]}</span><span><b>${t('curse_lbl')} · ${t('cu_' + c)}</b><span>${t('cud_' + c)}</span></span></div>`).join('')}
      ${S.path.length ? `<div class="ver h" style="margin-top:6px">${t('route_lbl')}</div><div class="track">${S.path.map(n => `<i>${ROUTE_NODES[n]}</i>`).join('<b>›</b>')}</div>` : ''}
      <div class="ver h" style="margin-top:6px">${t('sets_lbl')}</div>${sets}
      <div class="ver h" style="margin-top:6px">${t('relics_lbl')} · ${rels.length}</div>${relList}
    </div>
    <div class="row"><button class="chip" id="bd-rules">📖 ${t('m_rules')}</button></div>
    ${closeBtn('ov-build')}`);
  bindClose('ov-build', () => render());
  $('bd-rules').onclick = () => { tabSel.rules = 'build'; showRules(); };
}
function showEnd(title, desc, color, kind, cls) {
  const stats2 = kind === 'pve' ? `<p class="stats" style="--i:1">${t('run_stats', {d: t('diff_' + S.diff), tw: S.twisted ? '☣ · ' : '', dmg: S.stats.dmg, sh: S.stats.shots})}</p>
    <p class="perks" style="--i:2">${S.fate ? FATES[S.fate] + ' ' + t('f_' + S.fate) + ' · ' : ''}${Object.keys(S.rel).map(id => REL[id].icon).join(' ')}</p>` : '';
  const el = $('ov-end'); el.className = 'ov ' + (cls || '');
  show('ov-end', `<h1 class="h" style="color:${color}">${title}</h1><p style="--i:0">${desc}</p>${stats2}
    <button class="mbtn go" id="e-again" style="--i:3">${t('again')}</button><button class="mbtn" id="e-menu" style="--i:4">${t('menu')}</button>`);
  $('e-again').onclick = () => { hide('ov-end'); const k = S && S.kind; if (k === 'daily') showDaily(); else if (k === 'chal') showChallenges(); else { runCfg = {kind: 'camp', sys: sysCfg()}; showTalents(); } };
  $('e-menu').onclick = () => { hide('ov-end'); S = null; render(); renderMenu(); };
}
function report(r) {
  if (!BOT) return;
  (window.__results = window.__results || []).push(r);
  r.relAt = S && S.relAt ? Object.assign({}, S.relAt) : {}; r.rels = S && S.rel ? Object.keys(S.rel) : []; r.talent = S && S.talent; r.diff = S && S.diff;
  if (S) { r.kind = S.kind; r.gunmod = S.gunmod; r.curses = S.curses.slice(); r.path = S.path.slice(); r.maxHit = S.maxHit; r.loads = S.totLoads; r.hp = S.hp[1]; }
  if (window.__LOOP) setTimeout(() => {
    hideAll();
    const bs = window.__BOTSTYLE, tal = {fire: 'eye', ctrl: 'pack', luck: 'luck'}[bs] || pick(TALENTS).id;
    runCfg = Object.assign({kind: window.__KIND || 'camp'}, window.__CFG || {});
    newRun('pve', tal, window.__FATE || pick(Object.keys(FATES)), window.__GUNMOD || pick(Object.keys(GUN_MODS)));
  }, 0);
}

/* ---------- save ---------- */
function save() { if (S && !S.over) store.set(SAVE_KEY, S); }
function cont() {
  const s = store.get(SAVE_KEY, null); if (!s) return;
  gen++; flushTweens(); abortCine(); S = migrate(s); sel = null; forgeSel = []; S.busy = false; hideAll(); prevHp = null; prevHand = null;
  resetScene(); setBoss(S.boss.id); render();
  if (S.phase === 'reward') return showReward();
  if (S.phase === 'route') return showRoute();
  if (S.phase === 'enc') return showEncounter();
  if (S.hp[1] <= 0 || S.hp[2] <= 0) return endDuel();
  if (S.resume) return proceed(S.resume);
  if (!S.mag.length) return startLoad();
  if (S.mode === 'pvp') { S.viewer = 0; return showHandoff(S.turn); }
  awaitAction();
}
function exitGame() {
  if (S && !S.over && S.phase === 'play') save();
  gen++; flushTweens(); abortCine(); sel = null; forgeSel = []; hideAll(); resetScene(); renderMenu();
}

/* ---------- input ---------- */
function openSheet(what) { if (what !== 'forge') forgeSel = []; selN = 1; sel = sel === what ? null : what; render(); }
function tapItem(k) {
  if (sel === 'forge') {
    /* v36: tap the same item again to put a second copy in; a full furnace swaps out the older pick */
    const inv = S.items[viewer() || S.turn], have = forgeSel.filter(x => x === k).length;
    if (inv[k] > have && forgeSel.length < 2) forgeSel.push(k);
    else if (inv[k] > have) { forgeSel.shift(); forgeSel.push(k); }
    else if (have) forgeSel.splice(forgeSel.lastIndexOf(k), 1);
    render(); return;
  }
  /* v36: tapping the open item again adds one more to use in one go */
  const inv = S.items[viewer() || S.turn];
  if (sel === k && MULTI_USE.includes(k) && inv[k] > selN && canAct()) { selN++; sfx('tick'); render(); return; }
  openSheet(k);
}
$('b-self').onclick = () => { if (canAct()) fire('self'); };
$('b-enemy').onclick = () => { if (canAct()) fire('enemy'); };
$('b-exit').onclick = exitGame;
$('b-build').onclick = () => showBuild();
$('b-snd').onclick = () => { sound = !sound; store.set('br_sound', sound); audioInit(); render(); };
$('evt').onclick = () => openSheet('event');
$('fatep').onclick = () => openSheet('fate');
$('boss').onclick = () => openSheet('boss');
$('table').addEventListener('click', e => { if (sel && !$('layer').contains(e.target) && e.target.id !== 'evt' && e.target.id !== 'fatep') { sel = null; forgeSel = []; render(); } });

/* ---------- hold to peek (touch) / hover (mouse) ---------- */
const PEEK = {tm: 0, fired: false};
function peekHtml(el) {
  if (!S) return '';
  const card = (icon, title, body, tc) => `<div class="pk-i">${icon}</div><div><b ${tc ? `style="color:${tc}"` : ''}>${esc(title)}</b>${body}</div>`;
  const line = x => `<span>${esc(x)}</span>`;
  if (el.id === 'b-self' || el.id === 'b-enemy') {
    if (!S.mag.length || !S.turn) return '';
    const tg = el.id === 'b-self' ? 'self' : 'enemy', c = dmgCalc(S.turn, tg);
    return card('🧮', t(tg === 'self' ? 'fx_title_self' : 'fx_title_enemy'), `<span class="pk-f">${esc(dmgFormula(c))}</span>${line(t('fx_note'))}`);
  }
  if (el.id === 'evt') { const evs = [S.event, S.event2].filter(Boolean); return card(evs.map(e => EV_ICON[e]).join(''), evs.map(e => t('ev_' + e)).join(' + '), evs.map(e => line(t('evd_' + e))).join('')); }
  if (el.id === 'fatep') return S.fate ? card(FATES[S.fate], t('fate_lbl') + ' · ' + t('f_' + S.fate), line(t('fd_' + S.fate)) + extraRunLines().map(line).join('')) : '';
  if (el.id === 'boss') {
    if (S.mode === 'pvp') return '';
    const b = S.boss.id; return card(BOSSES[b].icon, t('b_' + b), line(t('lb_passive') + '：' + t('p_' + b)) + line(t('en_' + b)) + line(t('lb_style') + '：' + t('ai_' + BOSSES[b].style)) + bossExtraLines().map(line).join(''));
  }
  const k = el.dataset.k;
  if (k && ITEMS.includes(k)) return card(ICON[k], t('i_' + k), `${tierBadge(ITEM_TIER[k])}${line(t('d_' + k))}`, tierCol(ITEM_TIER[k]));
  return '';
}
function peekShow(html) {
  let el = $('peek'); if (!el) { el = document.createElement('div'); el.id = 'peek'; $('app').appendChild(el); }
  el.innerHTML = html; el.className = 'show';
}
function peekHide() { const el = $('peek'); if (el) el.className = ''; }
const PEEK_SEL = '#b-self,#b-enemy,#evt,#fatep,#boss,#hand .it[data-k],#oppitems .oi[data-k]';
$('app').addEventListener('pointerdown', e => {
  const el = e.target.closest(PEEK_SEL); PEEK.fired = false; clearTimeout(PEEK.tm);
  if (!el || e.pointerType === 'mouse') return;
  PEEK.tm = setTimeout(() => { const h = peekHtml(el); if (h) { PEEK.fired = true; peekShow(h); buzz(10); } }, 300);
});
const peekEnd = () => { clearTimeout(PEEK.tm); if (PEEK.fired) peekHide(); };
['pointerup', 'pointercancel'].forEach(n => $('app').addEventListener(n, peekEnd));
document.addEventListener('click', e => { if (PEEK.fired) { PEEK.fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
$('app').addEventListener('contextmenu', e => { if (e.target.closest(PEEK_SEL)) e.preventDefault(); });
$('app').addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const el = e.target.closest(PEEK_SEL); if (!el) return;
  clearTimeout(PEEK.tm); PEEK.tm = setTimeout(() => { const h = peekHtml(el); if (h) peekShow(h); }, 350);
});
$('app').addEventListener('pointerout', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest(PEEK_SEL); if (el && !el.contains(e.relatedTarget)) { clearTimeout(PEEK.tm); peekHide(); } });

/* ---------- render ---------- */
function renderSheet(v) {
  const sh = $('sheet');
  if (!sel || !S || $('table').classList.contains('cine')) { sh.className = ''; sh.innerHTML = ''; return; }
  let icon, title, desc, useBtn = '', tc = '';
  if (sel === 'event') { icon = [S.event, S.event2].filter(Boolean).map(e => EV_ICON[e]).join(''); const evs = [S.event, S.event2].filter(Boolean); title = evs.map(e => t('ev_' + e)).join(' + '); desc = evs.map(e => t('evd_' + e)).join(' / '); }
  else if (sel === 'fate') { if (!S.fate) { sel = null; sh.className = ''; return; } icon = FATES[S.fate]; title = t('fate_lbl') + ' · ' + t('f_' + S.fate); desc = [t('fd_' + S.fate)].concat(extraRunLines()).join(' / '); }
  else if (sel === 'boss') {
    const b = S.boss.id; icon = BOSSES[b].icon; title = S.mode === 'pvp' ? t('p' + (3 - v)) : t('b_' + b);
    desc = [`${t('p_' + b)} · ${t('boss_tip', {e: t('en_' + b)})} · ${t('lb_style')}：${t('ai_' + BOSSES[b].style)}`].concat(bossExtraLines()).join(' / ');
  } else if (sel === 'forge') {
    icon = '🔥'; title = t('forge'); desc = t('forge_hint', {n: forgeLeft()});
    const ok = canAct() && forgeLeft() > 0 && forgeValid();
    title += ' ' + (forgeSel.map(k => ICON[k]).join(' + ') || ''); desc += ' · ' + t('forge_dup');
    useBtn = `<button class="use" id="sh-forge" ${ok ? '' : 'disabled'}>${!canAct() ? t('not_now') : !forgeLeft() ? t('forge_none') : forgeSel.length < 2 ? t('forge_need', {n: 2 - forgeSel.length}) : t('forge_go')}</button>`;
  } else {
    if (!(S.items[v] && S.items[v][sel] > 0)) { sel = null; sh.className = ''; sh.innerHTML = ''; return; }
    icon = ICON[sel]; title = t('i_' + sel); desc = t('d_' + sel); tc = tierCol(ITEM_TIER[sel]);
    if (MULTI_USE.includes(sel) && S.items[v][sel] > 1) desc += ' ' + (selN > 1 ? t('multi_n', {n: selN}) : t('multi_hint'));
    if (selN > 1) title += ' ×' + selN;
    const ok = canAct() && S.noItems !== S.turn;
    useBtn = `<button class="use" id="sh-use" ${ok ? '' : 'disabled'}>${ok ? t('use') + (selN > 1 ? ' ×' + selN : '') : t('not_now')}</button>`;
  }
  const was = sh.classList.contains('show') && sh.dataset.k === sel;
  sh.dataset.k = sel;
  sh.innerHTML = `<div class="si">${icon}</div><div><b ${tc ? `style="color:${tc}"` : ''}>${esc(title)}</b>${tc ? tierBadge(ITEM_TIER[sel]) : ''}<span>${esc(desc)}</span></div>${useBtn || '<button class="x" id="sh-x">✕</button>'}`;
  sh.className = 'show'; sh.style.animation = was ? 'none' : '';
  const u = $('sh-use'); if (u) u.onclick = () => { const k = sel, n = selN; sel = null; selN = 1; if (canAct()) { if (n > 1) doItemBatch(k, S.turn, n); else doItem(k, S.turn); } else render(); };
  const f = $('sh-forge'); if (f) f.onclick = () => doForge();
  const x = $('sh-x'); if (x) x.onclick = () => { sel = null; render(); };
}
function render() {
  $('b-snd').textContent = sound ? '🔊' : '🔇';
  $('b-build').style.display = S && pve() ? '' : 'none';
  if (!S) { $('stage').textContent = ''; $('lowhp').className = ''; return; }
  const pvp = S.mode === 'pvp', v = viewer() || S.turn, b = S.boss ? S.boss.id : 'p2';
  const topId = pvp ? 3 - v : 2, botId = pvp ? v : 1;
  $('stage').textContent = `${stageLabel()} · ${t('diff_' + S.diff)}${S.twisted ? ' · ☣' : ''} · 💠${S.chips}`;
  $('b-build').textContent = '🧬 ' + Object.keys(S.rel || {}).length;
  if (!$('avatar').style.backgroundImage) $('avatar').textContent = pvp ? '👤' : BOSSES[b].icon;
  $('bname').textContent = pvp ? t('p' + topId) : t('b_' + b);
  $('bpass').textContent = pvp ? t('p_p2') : (S.boss.phase2 ? t('en_' + b) : t('p_' + b));
  $('boss').classList.toggle('enraged', !!(S.boss && S.boss.phase2));
  $('boss').classList.toggle('low', S.hp[topId] > 0 && S.hp[topId] / S.maxHp[topId] <= 0.34);
  const evs = [S.event, S.event2].filter(Boolean);
  $('evt').textContent = evs.map(e => EV_ICON[e] + ' ' + t('ev_' + e)).join(' + ');
  $('evt').style.visibility = S.loadNo ? 'visible' : 'hidden';
  $('fatep').textContent = S.fate ? FATES[S.fate] + ' ' + t('f_' + S.fate) + (S.curses || []).map(c => ' ' + CURSES[c]).join('') + (S.gunmod && S.gunmod !== 'none' ? ' ' + GUN_MODS[S.gunmod] : '') : '';
  if (!S.fate && S.sys) $('fatep').textContent = t('sys_tag');
  $('fatep').style.display = S.fate || S.sys ? '' : 'none';
  const seatPip = {[topId]: ['hp2', 'e'], [botId]: ['hp1', 'p']};
  for (const pid of [1, 2]) {
    const [el, c] = seatPip[pid], old = prevHp ? prevHp[pid] : S.hp[pid], cur = S.hp[pid];
    let x = '';
    for (let i = 0; i < S.maxHp[pid]; i++) {
      let cls = i < cur ? 'on ' + c : '';
      if (cur < old && i >= cur && i < old) cls += ' hit';
      if (cur > old && i >= old && i < cur) cls += ' gain';
      x += `<i class="pip ${cls}"></i>`;
    }
    for (let i = 0; i < (S.armor[pid] || 0); i++) x += '<i class="pip ar"></i>';
    $(el).innerHTML = x; $(el).classList.toggle('many', S.maxHp[pid] > 8);
    $(el + 'n').textContent = `${cur}/${S.maxHp[pid]}${S.armor[pid] ? ' 🛡' + S.armor[pid] : ''}`;
    if (prevHp && cur !== old) { floatAt(el, (cur > old ? '+' : '-') + Math.abs(cur - old), cur > old ? 'g' : 'r'); retrigger($(el + 'n'), cur > old ? 'hpup' : 'hpdown'); }
  }
  prevHp = {1: S.hp[1], 2: S.hp[2]};
  const lowMe = S.hp[botId] > 0 && S.hp[botId] / S.maxHp[botId] <= 0.34;
  $('merow').classList.toggle('low', lowMe); $('lowhp').className = lowMe ? 'on' : '';
  $('melbl').textContent = pvp ? t('p' + botId) : t('you');
  const g = S.guts[botId] || 0;
  $('guts').innerHTML = `<span class="gl">${t('guts')}</span>${[0, 1, 2].map(i => `<i class="gp ${i < g ? 'on' : ''} ${S.mini[botId] ? 'full' : ''}"></i>`).join('')}`;
  const oi = ITEMS.filter(k => S.items[topId][k] > 0).map(k => `<span class="oi" data-k="${k}" style="--tc:${tierCol(ITEM_TIER[k])}">${ICON[k]}${S.items[topId][k] > 1 ? '×' + S.items[topId][k] : ''}</span>`).join('');
  $('oppitems').innerHTML = oi || '<span style="opacity:.4">—</span>';
  const tb = $('turn'), mine = pvp || S.turn === 1;
  const tt = !S.mag.length ? '' : pvp ? t('turn_of', {who: t('p' + S.turn)}) : S.turn === 1 ? t('your_turn') : t('their_turn', {who: t('b_' + b)});
  if (tb.textContent !== tt) { tb.textContent = tt; anim(tb, [{opacity: 0, transform: 'translateY(-8px)'}, {opacity: 1, transform: 'none'}], 300, {fill: 'none'}); }
  tb.className = 'turn h' + (mine ? ' mine' : '');
  const L = S.mag.filter(x => x).length, B = S.mag.length - L;
  $('ammo').textContent = !S.mag.length ? '' : (fogged() || curse('cblind')) ? t('ammo_fog') : t('ammo_fmt', {l: L, b: B}) + (modCount() ? ' · ' + t('ammo_n', {n: modCount()}) : '');
  const k = S.know[v] || [];
  let sh = '';
  for (let i = S.mag.length - 1; i >= 0; i--) {
    const q = k[i], gd = S.gold && S.gold[i], md = q === 1 && S.mods && S.mods[i];
    sh += `<div class="shell ${i === S.mag.length - 1 ? 'cur' : ''} ${q === 1 ? 'live' : q === 2 ? 'blank' : ''} ${gd ? 'gold' : ''} ${md ? 'mod' : ''}">${md ? AMMO[md] : q === 1 ? '●' : q === 2 ? '○' : gd ? '★' : '?'}</div>`;
  }
  $('shells').innerHTML = sh;
  $('tray').innerHTML = S.tray && S.tray.length ? `<span class="tl">${t('tray_lbl')}</span>${S.tray.map(x => x === '|' ? '<i class="sep"></i>' : `<i class="ts ${x === 'L' ? 'l' : 'b'}"></i>`).join('')}` : '';
  const st = [];
  if (S.saw) st.push(['r', t('st_saw', {n: sawMult(S.saw)}) + (pvp ? '' : S.saw === 2 ? ' · ' + t('b_' + b) : '')]);
  if (S.cuffed) st.push(['g', t('st_cuffed', {who: '@' + S.cuffed})]);
  [1, 2].forEach(pid => { if (S.jam[pid]) st.push(['p', t('st_jam2', {who: '@' + pid, p: Math.round(S.jam[pid] * 100)})]); });
  if (S.trap && !pvp && S.turn === 1) st.push(['p', t('st_trap')]);
  if (overtime()) st.push(['r', t('st_ot', {n: overtime()})]);
  if (S.heat > 0 && ev('overheat')) st.push(['r', t('st_heat', {n: S.heat})]);
  if (pve() && S.alert > 0) st.push(['g', t('st_alert', {n: S.alert})]);
  if (S.noItems) st.push(['p', t('st_noitems', {who: '@' + S.noItems})]);
  if (S.sharedDeal) st.push(['p', t('st_shared')]);
  if (ev('misfire') && S.jamFirst) st.push(['g', t('st_jamfirst')]);
  if (S.hint && pve()) st.push(['g', t('st_hint', {n: S.hint.n, l: S.hint.l})]);
  if (pve() && S.boss && S.boss.id === 'digger') st.push(['g', t('st_dig', {n: S.dig || 0, m: S.boss.phase2 ? 1 : 2})]);
  if (S.dcopy && pve()) st.push(['p', t('st_dcopy', {r: '$rl_' + S.dcopy})]);
  if (S.mcopy && S.mcopy.length && pve() && S.boss && S.boss.id === 'mimic') st.push(['p', t('st_mcopy', {r: S.mcopy.map(r => t('rl_' + r)).join('、')})]);
  if (S.reactive && pve()) st.push(['r', t('st_reactive')]);
  demonStatus(st);
  [1, 2].forEach(pid => { if (S.poison && S.poison[pid]) st.push(['r', t('st_poison', {who: '@' + pid, n: S.poison[pid]})]); });
  if (S.freeze) st.push(['g', t('st_freeze', {who: '@' + S.freeze})]);
  if (S.hexNext) st.push(['p', t('st_hex')]);
  if (S.boss.elite) st.push(['r', t('st_elite', {e: '$el_' + S.boss.elite})]);
  if (S.boss.learned) st.push(['p', t('st_mem', {m: MEMORY[S.boss.learned] + ' ' + t('mem_' + S.boss.learned)})]);
  if (S.boss.id === 'dealer' && S.boss.rule) st.push(['r', S.boss.phase3 ? t('st_rule', {r: '$dr_' + S.boss.rule}) : t('st_rule_next', {r: '$dr_' + S.boss.rule})]);
  $('status').innerHTML = st.map(([c, x]) => `<span class="st ${c}">${esc(x)}</span>`).join('');
  const vl = visibleLog();
  renderSideLog(vl);
  $('info').innerHTML = vl[0] ? `${esc(t(vl[0].k, vl[0].p))}${vl[1] ? `<small>${esc(t(vl[1].k, vl[1].p))}</small>` : ''}` : '';
  const inv = S.items[v] || emptyInv(), owned = ITEMS.filter(x => inv[x] > 0).sort((a, c) => ITEM_TIER[c] - ITEM_TIER[a]);
  const handKey = owned.map(x => x + inv[x]).join(',') + '|' + sel + '|' + selN + '|' + v + '|' + forgeSel.join('') + '|' + forgeLeft() + '|' + S.turn;
  if (handKey !== (prevHand && prevHand.key)) {
    const before = prevHand ? prevHand.inv : null;
    const cells = owned.map(x => {
      const isNew = before && (before[x] || 0) < inv[x], fsel = forgeSel.filter(y => y === x).length;
      return `<button class="it ${sel === x ? 'sel' : ''} ${isNew ? 'new' : ''} ${fsel ? 'fsel' : ''}" style="--tc:${tierCol(ITEM_TIER[x])}" data-k="${x}"><span class="ic">${itemIco(x)}</span><span class="nm">${esc(t('i_' + x))}</span>${itemAlt(x) ? '<span class="alt">✦</span>' : ''}${inv[x] > 1 ? `<span class="ct">${inv[x]}</span>` : ''}${fsel ? `<span class="fs">${fsel > 1 ? '×2' : '✓'}</span>` : ''}${sel === x && selN > 1 ? `<span class="fs mn">×${selN}</span>` : ''}</button>`;
    });
    if (owned.length) cells.push(`<button class="it forge ${sel === 'forge' ? 'sel' : ''}" id="forgebtn"><span class="ic">🔥</span><span class="nm">${t('forge')} ${forgeLeft()}</span></button>`);
    $('hand').innerHTML = cells.length ? cells.join('') : `<div class="empty">${esc(t('empty_hand'))}</div>`;
    $('hand').querySelectorAll('.it[data-k]').forEach((btn, i) => { btn.style.animationDelay = (i * 60) + 'ms'; btn.onclick = () => tapItem(btn.dataset.k); });
    const fb = $('forgebtn'); if (fb) fb.onclick = () => openSheet('forge');
    prevHand = {key: handKey, inv: Object.assign({}, inv)};
  }
  renderSheet(v);
  const ok = canAct();
  $('b-self').disabled = !ok; $('b-enemy').disabled = !ok;
  $('b-self').classList.toggle('cursed', ok && (S.deal || S.sharedDeal));
  $('b-self').classList.toggle('mini', ok && !S.deal && !S.sharedDeal && !!S.mini[S.turn]);
  $('t-self').textContent = t('shoot_self');
  $('t-enemy').textContent = t('shoot_enemy', {who: pvp ? t('p' + (3 - S.turn)) : t('b_' + b)});
  if (ok) {
    const pid = S.turn, ce = dmgCalc(pid, 'enemy'), cs = dmgCalc(pid, 'self'), de = ce.net, ds = cs.net;
    const calc = pve() && R('calc'), pl = calc ? Math.round(liveProb(1) * 100) : 0;
    const selfExtra = (S.deal || S.sharedDeal) ? t('sub_deal') : S.mini[pid] ? t('mini_sub') : ev('blood') ? t('sub_self_blood') : t('pv_keep');
    $('s-self').textContent = `${t('pv_self', {d: ds})} · ${selfExtra}${calc ? ' · ' + t('pv_blankp', {p: 100 - pl}) : ''}`;
    $('s-enemy').textContent = `${t('pv_enemy', {d: de})}${ce.absorbed ? ' ' + t('pv_armor', {n: ce.absorbed}) : ''}${calc ? ' · ' + t('pv_livep', {p: pl}) : ''}`;
  } else { $('s-self').textContent = t('sub_self'); $('s-enemy').textContent = t('sub_enemy'); }
}


