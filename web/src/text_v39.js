/* ---------- v39 strings: jammer that stays on, mirror demon, soul upgrades ---------- */
Object.assign(TEXT.zh, {sub: 'BUCKSHOT REBORN · v39',
  d_jammer: '挂在对手身上：对手每用一件道具，就有一定概率让那件道具失效。第一次 50%，没干扰到就 +10%，直到成功干扰或对决结束。已经挂着时不能再用',
  log_jammer: '📡 {who}对{tg}挂上了干扰器（{p}%）', log_jam_miss: '📡 干扰器没拦住{who}的{it}（下次 {p}%）', log_jam_on: '📡 干扰器已经挂着了（{p}%）',
  st_jam2: '📡 {who} 的道具 {p}% 失效'});
Object.assign(TEXT.en, {sub: 'BUCKSHOT REBORN · v39',
  d_jammer: 'Stays on the opponent: every item they use has a chance to fail. 50% the first time, +10% after each miss, until it lands or the duel ends. Can\'t be used again while active',
  log_jammer: '📡 {who} put a jammer on {tg} ({p}%)', log_jam_miss: '📡 The jammer missed {who}\'s {it} (next {p}%)', log_jam_on: '📡 A jammer is already on ({p}%)',
  st_jam2: '📡 {who}\'s items fail {p}%'});
Object.assign(TEXT.ja, {sub: 'BUCKSHOT REBORN · v39',
  d_jammer: '相手に取り付く：相手がアイテムを使うたびに一定確率で無効化。初回 50%、外れるたびに +10%、成功するか対決が終わるまで続く。取り付いている間は再使用不可',
  log_jammer: '📡 {who}が{tg}にジャマーを取り付けた（{p}%）', log_jam_miss: '📡 ジャマーは{who}の{it}を止められなかった（次 {p}%）', log_jam_on: '📡 ジャマーはもう取り付いている（{p}%）',
  st_jam2: '📡 {who}のアイテム {p}% 無効'});
/* the Mirror */
Object.assign(TEXT.zh, {
  b_mimic: '镜魔', ep_mimic: '倒影之主', p_mimic: '复制你的遗物（简单 1 件，普通 2 件，困难/扭曲 3 件）；每次装填，它拿到的道具照抄你这次拿到的（件数仍按它自己的）',
  en_mimic: '暴走：回复 1 HP，再多复制你 1 件遗物', lore_mimic: '它没有自己的脸。坐在它对面的人，就是它今晚的样子。',
  log_mcopy: '🪞 镜魔照出了你的遗物：{r}', log_mdeal: '🪞 镜魔拿到了和你一样的道具', log_mimic_rage: '🪞 镜子裂了又合上：镜魔回复 1 HP，又复制了{r}',
  st_mcopy: '🪞 复制了：{r}', ach_45: '照妖镜', ad_45: '击败镜魔',
  qt_reflect: '倒影', qd_reflect: '镜魔把你拉进镜子里。在右边跟住它的倒影，撑满就成功；几乎没跟丢是完美（你也复制它 1 件道具）；跟丢了 −1 HP，它再复制你 1 件道具。',
  qr_reflect_p: '你反照回去：复制了它的{it}', qr_reflect_g: '你从镜子里挣脱了', qr_reflect_f: '你跟丢了：−1 HP，它复制了你的{it}',
  mg_mirror: '照镜子', qi_mirror: '左边的光点在动，在镜子右边跟住它的倒影（开头会用虚线圈提示一下）', qkb_mirror: '拖动，或方向键 / WASD', mg_follow: '跟住倒影',
  rb_final: '第 5 关的恶魔是<b>庄家</b>或<b>镜魔</b>，各 50%，路线页会提前显示是谁。'
});
Object.assign(TEXT.en, {
  b_mimic: 'The Mirror', ep_mimic: 'Lord of Reflections', p_mimic: 'Copies your relics (1 on Easy, 2 on Normal, 3 on Hard/Twisted); every load its items are copied from the ones you just got (it still gets its own number of them)',
  en_mimic: 'Enraged: heals 1 HP and copies 1 more of your relics', lore_mimic: 'It has no face of its own. Whoever sits across from it is what it looks like tonight.',
  log_mcopy: '🪞 The Mirror reflects your relics: {r}', log_mdeal: '🪞 The Mirror got the same items as you', log_mimic_rage: '🪞 The glass cracks and seals: the Mirror heals 1 HP and copies {r}',
  st_mcopy: '🪞 Copied: {r}', ach_45: 'Through the Looking Glass', ad_45: 'Beat the Mirror',
  qt_reflect: 'Reflection', qd_reflect: 'The Mirror pulls you into the glass. Keep up with its reflection on the right until the bar fills; barely losing it is perfect (you copy 1 of its items); lose it and −1 HP, and it copies 1 of yours.',
  qr_reflect_p: 'You reflect it back: copied its {it}', qr_reflect_g: 'You break free of the glass', qr_reflect_f: 'You lost it: −1 HP, it copied your {it}',
  mg_mirror: 'Mirror Mirror', qi_mirror: 'The light moves on the left — follow its reflection on the right (a dashed ring shows it for the first moment)', qkb_mirror: 'Drag, or arrow keys / WASD', mg_follow: 'Follow the reflection',
  rb_final: 'The stage 5 demon is the <b>Dealer</b> or <b>the Mirror</b>, 50% each; the route screen shows which one is coming.'
});
Object.assign(TEXT.ja, {
  b_mimic: '鏡魔', ep_mimic: '映し身の主', p_mimic: 'あなたの遺物をコピー（イージー 1 個、ノーマル 2 個、ハード/ツイスト 3 個）。毎装填、あなたが受け取ったアイテムを写し取る（個数は自分の分だけ）',
  en_mimic: '暴走：HP 1 回復し、遺物をさらに 1 個コピー', lore_mimic: 'それに自分の顔はない。向かいに座った者が、今夜のそれの姿になる。',
  log_mcopy: '🪞 鏡魔があなたの遺物を映した：{r}', log_mdeal: '🪞 鏡魔はあなたと同じアイテムを受け取った', log_mimic_rage: '🪞 鏡が割れ、また閉じた：鏡魔は HP 1 回復し、{r}をコピー',
  st_mcopy: '🪞 コピー：{r}', ach_45: '照魔鏡', ad_45: '鏡魔を倒す',
  qt_reflect: '映し身', qd_reflect: '鏡魔があなたを鏡の中へ引き込む。右側で映った光を追い続けてバーを満たせば成功。ほとんど見失わなければパーフェクト（相手のアイテムを 1 個コピー）。見失うと HP−1、相手があなたのアイテムを 1 個コピー。',
  qr_reflect_p: '映し返した：{it}をコピー', qr_reflect_g: '鏡から抜け出した', qr_reflect_f: '見失った：HP−1、{it}をコピーされた',
  mg_mirror: '鏡あわせ', qi_mirror: '左の光が動く。鏡の右側でその映りを追い続けろ（最初だけ点線の円で示される）', qkb_mirror: 'ドラッグ、または矢印キー / WASD', mg_follow: '映りを追え',
  rb_final: 'ステージ 5 の悪魔は<b>ディーラー</b>か<b>鏡魔</b>（各 50%）。ルート画面で次が誰かわかる。'
});
TAUNT.zh.mimic = {
  intro: ['坐吧。你会发现，对面这个人很眼熟。', '你带来了什么，我就有什么。', '看清楚——这是你今晚的样子。'],
  hurt: ['你打碎的，是你自己的脸。', '……裂了一道。还照得见你。', '疼吗？我替你疼了。'],
  hit: ['这一下，是你教我的。', '你的手法，我学得很快。', '镜子从不说谎。'],
  dodge: ['空的。和你刚才一样。', '我也会躲。'],
  miss: ['你瞄的是倒影。', '打偏了——镜子是反的。'],
  youBlank: ['运气也能复制吗？下次试试。', '你很幸运。我会记住的。'],
  item: ['我也有一个。', '一模一样。'],
  enrage: ['裂开的镜子，会照出更多个你。', '现在，我比你更像你。'],
  lowYou: ['你的脸色和我一样苍白了。', '再撑一下，让我看清楚。'],
  overtime: ['镜子里的时间是反着走的。', '我们还能再来一遍。'],
  die: ['碎……了……可每一片里都是你……', '原来……你的眼睛是这样的……'],
  win: ['现在我就是你了。', '下一个坐下来的人，会看见你的脸。'],
  bossItem: ['你刚才也这么做。', '学着点。'],
  deal: ['签吧。我也会签同一份。', '契约也能复制。'],
  idle: ['……你动，我也动。', '别发呆。我也在发呆。'],
  bossLow: ['裂缝……好多……', '别……别看我……'],
  qpre: ['看着我。看着你自己。', '跟上我。'], qwin: ['你跟丢了自己。', '镜子吞下了你的一部分。'], qlose: ['……你挣脱了。', '这次让你照回来了。']
};
TAUNT.en.mimic = {
  intro: ['Sit. You\'ll find the one across the table looks familiar.', 'Whatever you brought, I have too.', 'Look closely — this is what you look like tonight.'],
  hurt: ['You\'re breaking your own face.', '…A crack. I can still see you.', 'Does it hurt? I felt it for you.'],
  hit: ['You taught me that one.', 'I learn your moves fast.', 'Mirrors never lie.'],
  dodge: ['Empty. Just like you were.', 'I can dodge too.'],
  miss: ['You aimed at the reflection.', 'Off — mirrors are backwards.'],
  youBlank: ['Can luck be copied? I\'ll try next time.', 'Lucky. I\'ll remember that.'],
  item: ['I have one too.', 'Exactly the same.'],
  enrage: ['A cracked mirror shows more of you.', 'Now I\'m more you than you are.'],
  lowYou: ['You look as pale as me.', 'Hold still. Let me see you clearly.'],
  overtime: ['Time runs backwards in here.', 'We can do it all again.'],
  die: ['Shattered… and every piece is you…', 'So… that\'s what your eyes look like…'],
  win: ['Now I am you.', 'The next one to sit down will see your face.'],
  bossItem: ['You just did the same.', 'Watch and learn.'],
  deal: ['Sign it. I\'ll sign the same one.', 'Deals can be copied too.'],
  idle: ['…You move, I move.', 'Don\'t stare. I\'m staring too.'],
  bossLow: ['So many cracks…', 'Don\'t… don\'t look at me…'],
  qpre: ['Look at me. Look at yourself.', 'Keep up.'], qwin: ['You lost track of yourself.', 'The glass kept a piece of you.'], qlose: ['…You broke free.', 'This time you reflected it back.']
};
TAUNT.ja.mimic = {
  intro: ['座れ。向かいの顔に見覚えがあるはずだ。', 'お前が持ってきたものは、私も持っている。', 'よく見ろ——これが今夜のお前だ。'],
  hurt: ['砕いているのは、お前自身の顔だ。', '……ひびが入った。まだお前が映る。', '痛いか？ 代わりに痛んでやった。'],
  hit: ['これはお前に教わった。', 'お前の手つきはすぐ覚える。', '鏡は嘘をつかない。'],
  dodge: ['空だ。さっきのお前と同じ。', '私も避けられる。'],
  miss: ['狙ったのは映りの方だ。', '外れ——鏡は逆さまだ。'],
  youBlank: ['運もコピーできるか？ 次で試そう。', '運がいいな。覚えておく。'],
  item: ['私も持っている。', 'そっくり同じだ。'],
  enrage: ['割れた鏡は、もっと多くのお前を映す。', 'もう、私の方がお前らしい。'],
  lowYou: ['お前も私と同じくらい青白い。', 'じっとしていろ。よく見せろ。'],
  overtime: ['鏡の中では時間が逆に流れる。', 'もう一度やり直せる。'],
  die: ['砕けた……どの欠片にもお前がいる……', 'そうか……お前の目は、こんな色か……'],
  win: ['これで私がお前だ。', '次に座る者は、お前の顔を見る。'],
  bossItem: ['お前もさっき、こうした。', 'よく見ておけ。'],
  deal: ['署名しろ。私も同じものに署名する。', '契約もコピーできる。'],
  idle: ['……お前が動けば、私も動く。', 'ぼんやりするな。私もしている。'],
  bossLow: ['ひびが……多すぎる……', '見るな……私を見るな……'],
  qpre: ['私を見ろ。お前自身を。', 'ついて来い。'], qwin: ['自分を見失ったな。', '鏡がお前の一部を飲み込んだ。'], qlose: ['……抜け出したか。', '今回は映し返されたな。']
};
/* stage 5 is now the Dealer or the Mirror */
(() => {
  const R = {zh: ['第 5 关固定是<b>庄家</b>', '第 5 关是<b>庄家</b>或<b>镜魔</b>（各 50%，路线页会提前显示）'], en: ['stage 5 is always the <b>Dealer</b>', 'stage 5 is the <b>Dealer</b> or <b>the Mirror</b> (50% each; the route screen shows which)'], ja: ['ステージ5は必ず<b>ディーラー</b>', 'ステージ5は<b>ディーラー</b>か<b>鏡魔</b>（各 50%、ルート画面で分かる）']};
  for (const L in R) { const a = TEXT[L].rb_basic; if (Array.isArray(a) && typeof a[0] === 'string') a[0] = a[0].replace(R[L][0], R[L][1]); }
})();
Object.assign(TEXT.zh, {soul_t: '🔮 灵魂强化（每局每种只能买一次）', su_tough: '坚韧', su_insight: '洞察', su_greed: '贪婪',
  sud_tough: '最大 HP +1，并回复 1 HP', sud_insight: '之后每次装填多看穿 1 发', sud_greed: '之后每赢一场多得 1 灵魂筹码'});
Object.assign(TEXT.en, {soul_t: '🔮 Soul upgrades (each once per run)', su_tough: 'Tough', su_insight: 'Insight', su_greed: 'Greed',
  sud_tough: 'Max HP +1 and heal 1', sud_insight: 'See 1 more shell every load from now on', sud_greed: '+1 soul chip per win from now on'});
Object.assign(TEXT.ja, {soul_t: '🔮 魂の強化（各ラン 1 回まで）', su_tough: '頑健', su_insight: '洞察', su_greed: '強欲',
  sud_tough: '最大 HP +1、HP 1 回復', sud_insight: '以降、毎装填 1 発多く見抜く', sud_greed: '以降、勝つたびに魂チップ +1'});
/* v39 buffs: luck and control */
Object.assign(TEXT.zh, {rld_coin: '每场对决，前 2 次打中自己的实弹无伤', rld_jackpot: '赢下恶魔契约：+3 道具并回复 2 HP', rld_keys: '恶魔被铐跳过回合时，你获得 2 件道具',
  rld_stock: '每场对决第一次装填额外 +3 道具', rld_jamsteal: '你的干扰器从 70% 起算；被你干扰失效的恶魔道具归你所有', log_keys: '🗝️ 万能钥匙：+2 道具'});
Object.assign(TEXT.en, {rld_coin: 'The first 2 live shots into yourself each duel do nothing', rld_jackpot: 'Win a deal: +3 items and heal 2', rld_keys: 'When the cuffed demon skips, you get 2 items',
  rld_stock: '+3 items on the first load of each duel', rld_jamsteal: 'Your jammer starts at 70%; demon items you jam become yours', log_keys: '🗝️ Skeleton key: +2 items'});
Object.assign(TEXT.ja, {rld_coin: '各対戦で、自分に当たった最初の2発の実弾を無効化', rld_jackpot: '契約に勝つとアイテム+3、HP+2', rld_keys: '手錠の悪魔が番を飛ばすたび、アイテムを2個得る',
  rld_stock: '各対戦の最初の装填でアイテム+3', rld_jamsteal: 'ジャマーが 70% から始まる。妨害で無効にした悪魔のアイテムが自分のものになる', log_keys: '🗝️ マスターキー：アイテム+2'});
Object.assign(TEXT.zh, {td_luck: '对自己开出空弹时 +1 道具；恶魔契约出现率翻倍；每次装填第一次对自己开出实弹，伤害 −1', setd_luck_4: '你对自己开出空弹时，恶魔 −2 HP', log_gambler_god: '🎲 赌神：{who} −2', log_luck_save: '🎲 赌圣：这一枪少掉 1 HP'});
Object.assign(TEXT.en, {td_luck: 'Blank into yourself gives +1 item; devil\'s deals twice as often; your first live shot into yourself each load deals 1 less', setd_luck_4: 'A blank into yourself deals 2 to the demon', log_gambler_god: '🎲 Dice God: {who} −2', log_luck_save: '🎲 Saint of Dice: that shot did 1 less'});
Object.assign(TEXT.ja, {td_luck: '自分を撃って空砲ならアイテム+1。悪魔の契約が2倍出やすい。各装填で最初に自分に当たった実弾のダメージ −1', setd_luck_4: '自分を撃って空砲なら悪魔に2ダメージ', log_gambler_god: '🎲 賽の神：{who} −2', log_luck_save: '🎲 賭聖：この一発はダメージ −1'});
Object.assign(TEXT.zh, {setd_luck: '赌神：你对自己开出空弹时，恶魔 −2 HP'}); Object.assign(TEXT.en, {setd_luck: 'Dice God: a blank into yourself deals 2 to the demon'}); Object.assign(TEXT.ja, {setd_luck: '賽の神：自分を撃って空砲なら悪魔に2ダメージ'});
/* gun mods: pick 1 of 3 — two random mods, factory always offered */
Object.assign(TEXT.zh, {gun_sub: '随机给出两种改装，选一种；也可以保持原厂。本局不能再换。'});
Object.assign(TEXT.en, {gun_sub: 'Two random mods are offered — pick one, or keep it factory. It stays for the whole run.'});
Object.assign(TEXT.ja, {gun_sub: 'ランダムな改造2つから1つ選ぶか、純正のままにする。このラン中は変更できない。'});
/* simple mode */
Object.assign(TEXT.zh, {basic: '🌱 精简模式（推荐第一次玩）', basicd: '不抽命运、不改装霰弹枪、不会遇到诅咒祭坛；其余照常。隐藏的第 6 关需要诅咒，所以这个模式里打不到', basic_tag: '🌱 精简'});
Object.assign(TEXT.en, {basic: '🌱 Simple mode (recommended for your first run)', basicd: 'No fate, no gun mod, no curse altar; everything else as usual. The hidden 6th table needs curses, so it can\'t be reached here', basic_tag: '🌱 Simple'});
Object.assign(TEXT.ja, {basic: '🌱 シンプルモード（初めての人におすすめ）', basicd: '運命なし・銃の改造なし・呪いの祭壇なし。他は通常どおり。隠しの第6卓には呪いが必要なので、このモードでは行けない', basic_tag: '🌱 シンプル'});
(() => {
  const L = {zh: '<b>🌱 精简模式</b>（v39）：开始战役前可以勾选。不抽命运、不改装霰弹枪、路线里不会出现诅咒祭坛，先知也不能换命运；其余规则不变。第一次玩默认勾上。隐藏的第 6 关需要带着诅咒通关，所以精简模式里打不到。',
    en: '<b>🌱 Simple mode</b> (v39): tick it before starting a campaign. No fate, no gun mod, no curse altar on the route, and the seer can\'t change your fate; every other rule is the same. On by default for your first run. The hidden 6th table needs a cursed clear, so it can\'t be reached in simple mode.',
    ja: '<b>🌱 シンプルモード</b>（v39）：キャンペーン開始前にチェックできる。運命なし・銃の改造なし・ルートに呪いの祭壇が出ない・占い師で運命を変えられない。他のルールは同じ。初回はデフォルトでオン。隠しの第6卓には呪われたままのクリアが必要なので、このモードでは行けない。'};
  for (const k in L) if (Array.isArray(TEXT[k].rb_basic)) TEXT[k].rb_basic.push(L[k]);
})();
Object.assign(TEXT.zh, {setup_camp_d: '5 关连战，第 5 关是庄家或镜魔。选好难度后挑天赋；不开精简模式时还要选命运和改装。'});
Object.assign(TEXT.en, {setup_camp_d: 'Five duels in a row; stage 5 is the Dealer or the Mirror. Pick a difficulty, then a talent — and, outside simple mode, a fate and a gun mod.'});
Object.assign(TEXT.ja, {setup_camp_d: '5連戦。ステージ5はディーラーか鏡魔。難易度を選んだら才能を選ぶ。シンプルモードでなければ運命と改造も選ぶ。'});
