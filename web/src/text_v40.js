/* ---------- v40 strings: one mechanic per regular demon ---------- */
Object.assign(TEXT.zh, {sub: 'BUCKSHOT REBORN · v40', fx_block: '砧板',
  mx_butcher: '砧板：每次装填的第一发实弹 +1 伤害，打中谁都算',
  mx_gambler: '押注：每次装填前可以押第一发是实是空，押中 +1 道具 +1 灵魂筹码，押错它拿走你 1 件道具',
  mx_doctor: '瘟弹：每次装填有一发实弹下了毒（中了接下来 2 回合各 −1 HP）；香烟或过期药能解毒',
  mx_tactician: '战术板：你的回合里，它会看局势亮出下回合要先用的道具；手里没有就从袖子里变出来',
  mx_digger: '墓钟：每次装填开 N 枪后（显示倒数）土会塌下来，砸中接下来行动的人 −1 HP（护甲可挡）',
  mx_collector: '展柜：每次装填展柜里放一件珍品，用实弹打中它就归你；这一轮没打中就归它',
  log_block: '🔪 屠夫把刀剁进砧板：这轮第一发实弹 +1 伤害', log_block_used: '🔪 砧板上的刀落下了',
  log_plague: '🧪 瘟医往弹舱里下了毒：有一发实弹是瘟弹', log_cure: '🚬 {who}解了毒',
  log_bell: '⚱️ 墓钟响起：再开 {n} 枪，土就要塌了', log_bell_ring: '⚱️ 最后一声钟响——土塌下来了！', log_bell_hit: '⚱️ 土砸中了{who}：−1 HP', log_bell_armor: '⚱️ 土砸在{who}的护甲上',
  log_case: '🏺 展柜里放进了{it}：用实弹打中收藏家就归你', log_case_keep: '🏺 收藏家收回了展柜里的{it}', log_case_break: '🏺 展柜碎了！{it}归你',
  bet_t: '赌徒：押第一发', bet_sub: '弹舱里 {l} 发实弹、{b} 发空弹。押中：+1 道具、+1 灵魂筹码；押错：它从你手里拿走 1 件道具。', bet_live: '押实弹', bet_blank: '押空弹', bet_none: '不押',
  log_bet: '🎲 你押第一发是{r}', log_bet_win: '🎲 押中了！+1 道具、+1 灵魂筹码', log_bet_lose: '🎲 押错了，赌徒拿走了你的{it}', log_bet_lose0: '🎲 押错了，好在你手里没东西可拿',
  log_plan: '♟️ 战术家亮出了战术板：下回合先用{it}', log_plan_sleeve: '♟️ 战术家从袖子里抽出了{it}',
  st_block: '🔪 第一发实弹 +1', st_bet: '🎲 押了{r}', st_plan: '♟️ 它下回合先用 {it}', st_bell: '⚱️ 墓钟还剩 {n} 枪', st_bell_due: '⚱️ 土要塌了：下一个行动的人 −1', st_case: '🏺 展柜：{it}'});
Object.assign(TEXT.en, {sub: 'BUCKSHOT REBORN · v40', fx_block: 'block',
  mx_butcher: 'Chopping block: the first live shell of every load does +1, whoever it hits',
  mx_gambler: 'Side bet: before each load you may bet on the first shell — right: +1 item +1 soul chip; wrong: it takes 1 of your items',
  mx_doctor: 'Plague shell: one live shell per load is poisoned (−1 HP on each of the next 2 turns); cigarettes or pills cure poison',
  mx_tactician: 'Battle plan: during your turn it reads the table and announces the item it will use first next turn — if it doesn\'t have it, it pulls one from its sleeve',
  mx_digger: 'Grave bell: after N shots each load (counted down) the earth caves in on whoever acts next: −1 HP (armor blocks)',
  mx_collector: 'Display case: a curio sits in its case each load — hit it with a live shell to take it, or it keeps it',
  log_block: '🔪 The Butcher sinks the cleaver into the block: first live shell this load +1', log_block_used: '🔪 The cleaver comes down',
  log_plague: '🧪 The Doctor poisons the chamber: one live shell is a plague shell', log_cure: '🚬 {who} cured the poison',
  log_bell: '⚱️ The grave bell tolls: {n} more shots and the earth caves in', log_bell_ring: '⚱️ The last toll — the earth caves in!', log_bell_hit: '⚱️ The earth hits {who}: −1 HP', log_bell_armor: '⚱️ The earth lands on {who}\'s armor',
  log_case: '🏺 A {it} goes in the display case: hit the Collector with a live shell to take it', log_case_keep: '🏺 The Collector keeps the {it} from its case', log_case_break: '🏺 The case shatters! The {it} is yours',
  bet_t: 'Gambler: bet on the first shell', bet_sub: '{l} live, {b} blank. Right: +1 item and +1 soul chip; wrong: it takes 1 of your items.', bet_live: 'Bet live', bet_blank: 'Bet blank', bet_none: 'No bet',
  log_bet: '🎲 You bet the first shell is {r}', log_bet_win: '🎲 You called it! +1 item, +1 soul chip', log_bet_lose: '🎲 Wrong — the Gambler takes your {it}', log_bet_lose0: '🎲 Wrong — luckily there was nothing to take',
  log_plan: '♟️ The Tactician shows its plan: {it} first next turn', log_plan_sleeve: '♟️ The Tactician pulls a {it} from its sleeve',
  st_block: '🔪 First live +1', st_bet: '🎲 Bet: {r}', st_plan: '♟️ Next turn it uses {it} first', st_bell: '⚱️ Bell: {n} shots left', st_bell_due: '⚱️ Earth falling: next to act −1', st_case: '🏺 Case: {it}'});
Object.assign(TEXT.ja, {sub: 'BUCKSHOT REBORN · v40', fx_block: 'まな板',
  mx_butcher: 'まな板：各装填の最初の実弾はダメージ +1（誰に当たっても）',
  mx_gambler: '賭け：各装填の前に最初の弾が実弾か空砲かを賭けられる。当たり：アイテム +1・魂チップ +1、外れ：アイテムを 1 個取られる',
  mx_doctor: '疫病弾：各装填で実弾 1 発に毒（当たると次の 2 ターン各 HP−1）。タバコか期限切れの薬で解毒',
  mx_tactician: '作戦盤：あなたのターン中、状況を読んで次のターンに最初に使うアイテムを予告する。持っていなければ袖から取り出す',
  mx_digger: '墓の鐘：各装填で N 発撃たれると（カウント表示）土が崩れ、次に行動する者に HP−1（アーマーで防げる）',
  mx_collector: '陳列ケース：各装填でケースに逸品が入る。実弾を当てれば自分のものに、当てられなければ相手のものに',
  log_block: '🔪 ブッチャーが包丁をまな板に突き立てた：この装填の最初の実弾 +1', log_block_used: '🔪 包丁が振り下ろされた',
  log_plague: '🧪 ペスト医師が弾倉に毒を仕込んだ：実弾の 1 発が疫病弾', log_cure: '🚬 {who}が解毒した',
  log_bell: '⚱️ 墓の鐘が鳴る：あと {n} 発で土が崩れる', log_bell_ring: '⚱️ 最後の鐘——土が崩れる！', log_bell_hit: '⚱️ 土が{who}に落ちた：HP−1', log_bell_armor: '⚱️ 土は{who}のアーマーに落ちた',
  log_case: '🏺 ケースに{it}が入った：実弾をコレクターに当てれば自分のもの', log_case_keep: '🏺 コレクターはケースの{it}をしまい込んだ', log_case_break: '🏺 ケースが割れた！{it}を手に入れた',
  bet_t: 'ギャンブラー：最初の弾に賭ける', bet_sub: '実弾 {l} 発、空砲 {b} 発。当たり：アイテム +1・魂チップ +1、外れ：アイテムを 1 個取られる。', bet_live: '実弾に賭ける', bet_blank: '空砲に賭ける', bet_none: '賭けない',
  log_bet: '🎲 最初の弾は{r}に賭けた', log_bet_win: '🎲 的中！アイテム +1、魂チップ +1', log_bet_lose: '🎲 外れ。ギャンブラーが{it}を取った', log_bet_lose0: '🎲 外れ。取られる物がなかった',
  log_plan: '♟️ 戦術家が作戦盤を見せた：次のターンはまず{it}', log_plan_sleeve: '♟️ 戦術家は袖から{it}を取り出した',
  st_block: '🔪 最初の実弾 +1', st_bet: '🎲 賭け：{r}', st_plan: '♟️ 次は {it} から', st_bell: '⚱️ 鐘：あと {n} 発', st_bell_due: '⚱️ 土が崩れる：次に動く者 −1', st_case: '🏺 ケース：{it}'});
/* each demon's passive line now ends with its mechanic */
for (const L of ['zh', 'en', 'ja']) for (const b of ['butcher', 'gambler', 'doctor', 'tactician', 'digger', 'collector'])
  if (TEXT[L]['p_' + b] && TEXT[L]['mx_' + b]) TEXT[L]['p_' + b] += (L === 'en' ? '. ' : '。') + TEXT[L]['mx_' + b];
(() => {
  const L = {zh: '<b>恶魔的招牌机制</b>（v40）：屠夫砧板（每轮第一发实弹 +1）、赌徒押注（押第一发）、瘟医瘟弹（毒，香烟和药能解）、战术家战术板（看局势提前亮出下回合的道具，手里没有也能变出来）、掘墓人墓钟（倒数到 0 砸下一个行动的人）、收藏家展柜（实弹打中它就拿走珍品）。详见图鉴和恶魔信息。',
    en: '<b>Demon signatures</b> (v40): Butcher\'s chopping block (first live each load +1), Gambler\'s side bet (on the first shell), Doctor\'s plague shell (poison; cigarettes and pills cure it), Tactician\'s battle plan (reads the table and announces its next item, even one it doesn\'t hold), Digger\'s grave bell (at 0 it hits whoever acts next), Collector\'s display case (hit it with a live shell to take the curio). See the codex and demon info.',
    ja: '<b>悪魔の固有メカニクス</b>（v40）：ブッチャーのまな板（各装填の最初の実弾 +1）、ギャンブラーの賭け（最初の弾）、ペスト医師の疫病弾（毒。タバコと薬で解毒）、戦術家の作戦盤（状況を読んで次のアイテムを予告、持っていなくても使う）、墓掘りの墓の鐘（0 で次に動く者に落ちる）、コレクターの陳列ケース（実弾を当てれば逸品を奪える）。図鑑と悪魔情報を参照。'};
  for (const k in L) if (Array.isArray(TEXT[k].rb_basic)) TEXT[k].rb_basic.push(L[k]);
})();
