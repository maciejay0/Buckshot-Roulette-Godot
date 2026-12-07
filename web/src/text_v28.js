/* ---------- v28: damage formula, peek, onboarding, chip reroll, gunsmith, dealer resistance, power saving ---------- */
(() => {
  const FX = {
    zh: {base: '基础', twisted: '扭曲', bloodmoon: '血月', glass: '玻璃大炮', butcher: '屠夫暴走', heat: '过热', hollow: '空尖弹', overkill: '弹链', fire4: '火力4件套', mark: '弱点标记', coldshot: '冷枪', reactive: '反应装甲', gold: '黄金弹',
      saw: '锯子', golden: '金色子弹', allin: '孤注一掷', stakes: '豪赌', deal: '契约', blood: '血债', cap: '溢出', overtime: '加时', armor: '护甲'},
    en: {base: 'base ', twisted: 'twisted ', bloodmoon: 'blood moon ', glass: 'glass ', butcher: 'butcher ', heat: 'heat ', hollow: 'hollow ', overkill: 'belt ', fire4: 'fire set ', mark: 'weak spot ', coldshot: 'cold shot ', reactive: 'reactive ', gold: 'golden ',
      saw: 'saw ', golden: 'gold bullet ', allin: 'all-in ', stakes: 'stakes ', deal: 'deal ', blood: 'blood debt ', cap: 'overflow ', overtime: 'overtime ', armor: 'armor '},
    ja: {base: '基礎', twisted: 'ツイスト', bloodmoon: '血の月', glass: 'ガラス', butcher: 'ブッチャー', heat: '過熱', hollow: 'ホロー', overkill: 'ベルト', fire4: '火力4', mark: '弱点', coldshot: '冷たい一撃', reactive: 'リアクティブ', gold: '黄金',
      saw: 'ノコギリ', golden: '金の弾丸', allin: 'オールイン', stakes: '大勝負', deal: '契約', blood: '血の代償', cap: '超過', overtime: '延長戦', armor: 'アーマー'}
  };
  for (const L in FX) for (const k in FX[L]) TEXT[L]['fx_' + k] = FX[L][k];
  Object.assign(TEXT.zh, {
    sub: 'BUCKSHOT REBORN · v28',
    fx_title_self: '对自己开枪：实弹伤害算式', fx_title_enemy: '对恶魔开枪：实弹伤害算式', fx_note: '先加算，再最多乘 2 个倍数（多的每个 +1），然后加时，最后护甲抵消。',
    pv_armor: '（🛡挡{n}）', reroll_used: '🔄 本关已刷新',
    rl_gunsmith: '枪匠', rld_gunsmith: '卡壳退弹事件只会在你扣扳机时卡壳（恶魔开枪不卡），且这个事件出现率 ×2。先看牌，再用卡壳退掉已知的实弹。',
    log_dshield: '🃏 庄家的{it}无视了干扰', log_thief_block: '🃏 庄家护住了最后的道具，扒手没得手', log_ai_read: '🧠 恶魔看穿了你在盲打：它用逆转器改了这一发',
    power_on: '🔋 省电：开', power_off: '🔋 省电：关'
  });
  Object.assign(TEXT.en, {
    sub: 'BUCKSHOT REBORN · v28',
    fx_title_self: 'Shoot yourself: live damage', fx_title_enemy: 'Shoot the demon: live damage', fx_note: 'Adds first, then at most 2 multipliers (each extra is +1), then overtime, then armor absorbs.',
    pv_armor: '(🛡 −{n})', reroll_used: '🔄 Rerolled',
    rl_gunsmith: 'Gunsmith', rld_gunsmith: 'Jam & Eject only jams on your own pull (never the demon\'s), and the event is twice as likely. Check a shell, then jam it out.',
    log_dshield: '🃏 The Dealer\'s {it} ignores the jam', log_thief_block: '🃏 The Dealer guards its last items — the pickpocket fails', log_ai_read: '🧠 The demon noticed you shooting blind and inverted the shell',
    power_on: '🔋 Power saving: on', power_off: '🔋 Power saving: off'
  });
  Object.assign(TEXT.ja, {
    sub: 'BUCKSHOT REBORN · v28',
    fx_title_self: '自分を撃つ：実弾ダメージの内訳', fx_title_enemy: '悪魔を撃つ：実弾ダメージの内訳', fx_note: '加算 → 倍率は最大2つ（余りは1つにつき+1）→ 延長戦 → 最後にアーマーで軽減。',
    pv_armor: '（🛡−{n}）', reroll_used: '🔄 引き直し済み',
    rl_gunsmith: 'ガンスミス', rld_gunsmith: 'ジャム排莢はあなたが引き金を引いたときだけ起きる（悪魔では起きない）。このイベントの出現率×2。弾を確認してから、ジャムで実弾を抜こう。',
    log_dshield: '🃏 ディーラーの{it}は妨害を受けない', log_thief_block: '🃏 ディーラーは最後のアイテムを守った — スリは失敗', log_ai_read: '🧠 悪魔はあなたの当てずっぽうを見抜き、弾を反転させた',
    power_on: '🔋 省電力：オン', power_off: '🔋 省電力：オフ'
  });
  const add = (L, key, text) => { TEXT[L][key] = TEXT[L][key] + text; };
  add('zh', 'p_dealer', '（困难/扭曲：每回合第一件道具无视干扰器，扒手偷不走它最后 2 件道具）');
  add('en', 'p_dealer', ' (Hard/Twisted: its first item each turn ignores jams; pickpockets can\'t take its last 2 items)');
  add('ja', 'p_dealer', '（ハード／ツイスト：毎ターン最初のアイテムは妨害を受けず、最後の2個はスリに盗まれない）');
  add('zh', 'rb_ev_note', '还没通关过、或选简单难度时，前 2 关只会出现平静、补给空投、全息瞄准、黄金子弹、回声这些直观事件，战术家也不会在前 2 关出现。');
  add('en', 'rb_ev_note', ' Until you clear the campaign once (or on Easy), stages 1–2 only use gentle events (Calm, Supply Drop, Holo-Sight, Golden Shell, Echo), and the Tactician never appears there.');
  add('ja', 'rb_ev_note', ' キャンペーンを一度クリアするまで（またはイージーでは）、ステージ1〜2は分かりやすいイベント（平穏・補給投下・ホロサイト・黄金の弾・エコー）だけになり、戦術家も登場しない。');
  TEXT.zh.rb_basic.push('<b>长按</b>（电脑上鼠标悬停）道具、事件、命运、恶魔名牌，会浮出说明，松手消失；长按开枪按钮能看到这一枪实弹伤害的完整算式。');
  TEXT.en.rb_basic.push('<b>Press and hold</b> (or hover with a mouse) an item, event, fate or the demon card to see a floating explanation; release to close it. Hold a fire button to see the full damage formula for that shot.');
  TEXT.ja.rb_basic.push('アイテム、イベント、運命、悪魔の名札を<b>長押し</b>（マウスならホバー）すると説明が浮かび、指を離すと消える。撃つボタンを長押しすると、その一発の実弾ダメージの計算式が見られる。');
  TEXT.zh.rb_more.push('<b>刷新遗物</b>：每关的遗物三选一界面可以花 3💠 刷新一次。<b>省电模式</b>（主菜单）：锁定约 30 帧，关闭补光、雾效和灯光尘埃。');
  TEXT.en.rb_more.push('<b>Reroll relics</b>: once per stage, spend 3💠 to reroll the relic choices. <b>Power saving</b> (main menu): caps at ~30 FPS and turns off fill lights, fog and dust.');
  TEXT.ja.rb_more.push('<b>遺物の引き直し</b>：ステージごとの遺物選択で、1回だけ3💠で引き直せる。<b>省電力モード</b>（メインメニュー）：約30FPSに固定し、補助光・フォグ・光の塵をオフにする。');
})();
Object.assign(TEXT.zh, {setd_luck_2: '恶魔契约出现率 ×1.5；契约下对自己开出实弹不再翻倍', fd_chaos: '每次装填必定触发特殊事件；你每次装填多拿 1 件道具'});
Object.assign(TEXT.en, {setd_luck_2: 'Deal chance ×1.5; a live self-shot under a deal is no longer doubled', fd_chaos: 'Every load has a special event; you get +1 item per load'});
Object.assign(TEXT.ja, {setd_luck_2: '悪魔の契約の出現率×1.5。契約中に自分を撃って実弾でも2倍にならない', fd_chaos: '毎回の装填で必ず特別なイベントが起きる。あなたは装填ごとにアイテム+1'});
