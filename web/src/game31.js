/* ---------- v31: main menu split into play / collection / settings; difficulty picked when you start a run ---------- */
/* run setup: difficulty + twisted, shown before the talent pick for campaign and rule challenges */
function showSetup(kind, go, chal) {
  hide('ov-menu');
  const diffs = ['easy', 'normal', 'hard'];
  const head = kind === 'chal' ? `${chal.icon} ${t('ch_' + chal.id)}` : t('m_start');
  const sub = kind === 'chal' ? t('chd_' + chal.id) : t('setup_camp_d');
  show('ov-mode', `<h2 class="h" style="color:var(--gold)">${head}</h2><p>${sub}</p>
    <div class="msec">${t('setup_diff')}</div>
    <div class="seg" role="group">${diffs.map(d => `<button data-diff="${d}" class="${menuDiff === d ? 'on' : ''}">${t('diff_' + d)}</button>`).join('')}</div>
    <div class="hint">${t('diffd_' + menuDiff)}</div>
    ${kind === 'camp' ? `<button class="tog ${basicOn() ? 'on' : ''}" id="m-basic"><span class="bx">${basicOn() ? '✔' : ''}</span><span><b>${t('basic')}</b><small>${t('basicd')}</small></span></button>` : ''}
    <button class="tog ${menuTwisted ? 'on' : ''}" id="m-tw"><span class="bx">${menuTwisted ? '✔' : ''}</span><span><b>${t('twisted')}</b><small>${t('twistd')}</small></span></button>
    <button class="mbtn red big" id="su-go">${t('setup_go')}</button>
    <button class="chip" id="su-back">${t('back')}</button>`);
  $('ov-mode').querySelectorAll('[data-diff]').forEach(b => b.onclick = () => { menuDiff = b.dataset.diff; store.set('br_diff', menuDiff); showSetup(kind, go, chal); });
  $('m-tw').onclick = () => { menuTwisted = !menuTwisted; showSetup(kind, go, chal); };
  if ($('m-basic')) $('m-basic').onclick = () => { store.set('br_basic', !basicOn()); showSetup(kind, go, chal); };
  $('su-go').onclick = () => { hide('ov-mode'); go(); };
  $('su-back').onclick = () => { hide('ov-mode'); if (kind === 'chal') showChallenges(); else renderMenu(); };
}
/* collection hub: codex, achievements, cosmetics, stats */
function showCollect() {
  const cx = seen.items.length + seen.rel.length + seen.boss.length + seen.ev.length + seen.fate.length;
  const cxm = ITEMS.length + Object.keys(REL).length + BOSS_IDS.length + EVENTS.length + Object.keys(FATES).length;
  const cosN = Object.keys(COS).reduce((s, c) => s + COS[c].filter(o => cosOk(c, o.id)).length, 0) + ITEMS.filter(skinOk).length;
  const cosM = Object.keys(COS).reduce((s, c) => s + COS[c].length, 0) + ITEMS.length;
  show('ov-hub', `<h2 class="h" style="color:var(--gold)">🏆 ${t('m_collect')}</h2>
    <div class="hubg">
      <button id="m-codex"><span>📚</span><b>${t('m_codex')}</b><small>${cx}/${cxm}</small></button>
      <button id="m-ach"><span>🏆</span><b>${t('m_ach')}</b><small>${ach.length}/${ACH_N}</small></button>
      <button id="m-cos"><span>🎨</span><b>${t('m_cos')}</b><small>${cosN}/${cosM}</small></button>
      <button id="m-stats"><span>📊</span><b>${t('m_stats_t')}</b><small>${t('hub_stats_d', {n: stats.duels || 0})}</small></button>
      <button id="m-arcade" class="wide"><span>🕹</span><b>${t('mg_arcade')}</b><small>${t('mg_arcade_s', {n: Object.keys(mgBest).length, m: MG_IDS.length})}</small></button>
    </div>
    <button class="mbtn" id="hub-back">${t('back')}</button>`);
  $('m-codex').onclick = () => showCodex();
  $('m-ach').onclick = showAch;
  $('m-cos').onclick = showCos;
  $('m-stats').onclick = () => showStats();
  $('m-arcade').onclick = () => showArcade();
  $('hub-back').onclick = () => renderMenu();
}
/* settings: language, sound, voice, power saving, QTE */
function showSettings() {
  const seg = (id, opts, cur) => `<div class="seg" role="group" id="${id}">${opts.map(([v, l]) => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const voices = [['blip', t('vo_blip')], ['tts', t('vo_tts')], ['off', t('vo_off')]].filter(v => v[0] !== 'tts' || 'speechSynthesis' in window);
  show('ov-hub', `<h2 class="h">⚙️ ${t('m_settings')}</h2>
    <div class="setl">
      <div class="msec">🌐 ${t('set_lang')}</div>${seg('s-lang', [['zh', '中文'], ['en', 'English'], ['ja', '日本語']], lang)}
      <div class="msec">🔊 ${t('set_sound')}</div>${seg('s-snd', [['1', t('set_on')], ['0', t('set_off')]], sound ? '1' : '0')}
      <div class="msec">🗣 ${t('set_voice')}</div>${seg('s-voice', voices, voiceMode)}
      <div class="msec">⚡ ${t('set_qte')}</div>${seg('s-qte', [['normal', t('qm_normal')], ['easy', t('qm_easy')], ['auto', t('qm_auto')]], qteMode)}<div class="hint">${t('set_qte_d')}</div>
      <div class="msec">🔋 ${t('set_power')}</div>${seg('s-power', [['0', t('set_off')], ['1', t('set_on')]], LOWPOWER ? '1' : '0')}<div class="hint">${t('set_power_d')}</div>
      ${installBlock()}${keysBlock()}
    </div>
    <button class="mbtn" id="hub-back">${t('back')}</button>`);
  const on = (id, fn) => $(id).querySelectorAll('[data-v]').forEach(b => b.onclick = () => { fn(b.dataset.v); showSettings(); });
  on('s-lang', v => { lang = v; store.set('br_lang', lang); document.documentElement.lang = HTML_LANG[lang]; render(); });
  on('s-snd', v => { sound = v === '1'; store.set('br_sound', sound); audioInit(); render(); });
  on('s-voice', v => {
    voiceMode = v; store.set('br_voice', voiceMode); audioInit();
    if (voiceMode !== 'off') { const id = BOSS_IDS[Math.floor(Math.random() * 6)], ln = pick(TAUNT[lang][id].intro); if (voiceMode === 'tts') voiceSpeak(id, ln); else [...ln].forEach((ch, i) => setTimeout(() => voiceBlip(id, ch, i), i * 48)); }
  });
  on('s-qte', v => { qteMode = v; store.set('br_qte', qteMode); });
  on('s-power', v => { LOWPOWER = v === '1'; store.set('br_lowpower', LOWPOWER); });
  bindInstall();
  $('hub-back').onclick = () => renderMenu();
}
