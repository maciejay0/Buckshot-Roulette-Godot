/* ---------- v35 strings: jammer odds, visible swap, demon lines for their QTE attacks ---------- */
Object.assign(TEXT.zh, {
  sub: 'BUCKSHOT REBORN · v35',
  d_jammer: '有概率生效：对手下一次使用的道具直接失效。第一次 50%，每次没生效下次 +10%，生效后回到 50%',
  jam_now: '（你现在的生效率：{p}%）', log_jam_miss: '📡 {who}的干扰器没起作用（下次 {p}%）',
  swap_go: '盲盒置换：双方各交出 2 件道具！', log_swap2: '🎁 盲盒置换：你交出 {a}，换来 {b}，双方再各抽 1 件'
});
Object.assign(TEXT.en, {
  sub: 'BUCKSHOT REBORN · v35',
  d_jammer: 'Works by chance: the opponent\'s next item fails. 50% the first time, +10% after every miss, back to 50% once it works',
  jam_now: '(your odds now: {p}%)', log_jam_miss: '📡 Jammer failed for {who} (next time {p}%)',
  swap_go: 'Blind swap: both sides hand over 2 items!', log_swap2: '🎁 Blind swap: you gave {a} and got {b}; each side draws 1 more'
});
Object.assign(TEXT.ja, {
  sub: 'BUCKSHOT REBORN · v35',
  d_jammer: '確率で発動：相手が次に使うアイテムを無効化。初回 50%、失敗するたびに次回 +10%、発動したら 50% に戻る',
  jam_now: '（いまの発動率：{p}%）', log_jam_miss: '📡 {who}のジャマーは効かなかった（次回 {p}%）',
  swap_go: 'ブラインド交換：双方がアイテムを2つ差し出す！', log_swap2: '🎁 ブラインド交換：{a} を渡して {b} を受け取った。双方さらに1つ引く'
});
/* lines for QTE attacks: qpre = as it attacks, qwin = it got you, qlose = you got out of it */
(() => {
  const Q = {
    zh: {
      butcher: {qpre: ['接住这个！', '刀来了，肉别跑。'], qwin: ['刚好切到肉。', '嗯，这块嫩。'], qlose: ['躲？肉也会躲？', '下一把会更快。']},
      gambler: {qpre: ['猜猜看，小可爱。', '押大还是押小？'], qwin: ['庄家通吃！', '谢谢惠顾～'], qlose: ['啧，手气不错嘛。', '这把算你的。']},
      doctor: {qpre: ['别乱动，很快就好。', '张嘴……不，伸手。'], qwin: ['剂量正好。', '病历上又多一笔。'], qlose: ['病人不配合。', '咳……咳咳。']},
      tactician: {qpre: ['将军。', '你只有一步可走。'], qwin: ['和我算的一样。', '将死。'], qlose: ['……重新计算。', '有意思的一步。']},
      digger: {qpre: ['让我量量你。', '土已经松好了。'], qwin: ['六尺，刚刚好。', '再挖深一点。'], qlose: ['还没到时候……', '铲子打滑了。']},
      collector: {qpre: ['这个我要了。', '借我看看……'], qwin: ['收藏品 +1。', '放进第七号罐子。'], qlose: ['小气。', '我还会来拿的。']},
      dealer: {qpre: ['看清我的手。', '发牌。'], qwin: ['庄家赢。', '牌不会说谎。'], qlose: ['……这局算你。', '洗牌，再来。']},
      pale: {qpre: ['看着我。', '别眨眼。'], qwin: ['你看见了。', '现在你也是我的了。'], qlose: ['……', '你躲不了多久。']}
    },
    en: {
      butcher: {qpre: ['Catch!', 'Here comes the knife, meat.'], qwin: ['Right in the tender bit.', 'Mm. Soft.'], qlose: ['Meat that dodges?', 'The next one\'s faster.']},
      gambler: {qpre: ['Guess, sweetheart.', 'High or low?'], qwin: ['House takes all!', 'Thanks for playing~'], qlose: ['Tch. Lucky hands.', 'Fine, that one\'s yours.']},
      doctor: {qpre: ['Hold still. This won\'t hurt.', 'Arm out, please.'], qwin: ['The dose is right.', 'Another note for your chart.'], qlose: ['Uncooperative patient.', '*cough* *cough*']},
      tactician: {qpre: ['Check.', 'You have one move.'], qwin: ['As calculated.', 'Mate.'], qlose: ['…Recalculating.', 'An interesting move.']},
      digger: {qpre: ['Let me measure you.', 'The soil is loose already.'], qwin: ['Six feet. Just right.', 'A little deeper.'], qlose: ['Not yet…', 'The shovel slipped.']},
      collector: {qpre: ['I\'ll take that.', 'May I see it…?'], qwin: ['One more for the shelf.', 'Into jar number seven.'], qlose: ['Stingy.', 'I\'ll come back for it.']},
      dealer: {qpre: ['Watch my hands.', 'Dealing.'], qwin: ['House wins.', 'Cards don\'t lie.'], qlose: ['…That hand is yours.', 'Shuffle. Again.']},
      pale: {qpre: ['Look at me.', 'Don\'t blink.'], qwin: ['You saw.', 'Now you are mine too.'], qlose: ['…', 'You can\'t hide for long.']}
    },
    ja: {
      butcher: {qpre: ['受け取れ！', '刃が行くぞ、肉。'], qwin: ['ちょうど柔らかいところだ。', 'うむ、いい肉だ。'], qlose: ['肉が避けるだと？', '次はもっと速い。']},
      gambler: {qpre: ['当ててごらん、子猫ちゃん。', '丁か半か？'], qwin: ['親の総取り！', 'まいどあり～'], qlose: ['ちっ、ツイてるな。', 'この勝負はくれてやる。']},
      doctor: {qpre: ['動くな、すぐ終わる。', '腕を出しなさい。'], qwin: ['用量どおり。', 'カルテに一行追加だ。'], qlose: ['非協力的な患者だ。', 'ゴホッ……ゴホッ。']},
      tactician: {qpre: ['王手。', '君の手は一つしかない。'], qwin: ['計算どおり。', '詰みだ。'], qlose: ['……再計算。', '面白い一手だ。']},
      digger: {qpre: ['寸法を測らせろ。', '土はもうほぐしてある。'], qwin: ['六尺、ちょうどいい。', 'もう少し深く掘ろう。'], qlose: ['まだその時じゃない……', 'シャベルが滑った。']},
      collector: {qpre: ['それ、いただくよ。', 'ちょっと見せて……'], qwin: ['コレクションがひとつ増えた。', '七番の瓶に入れておこう。'], qlose: ['けちだね。', 'また取りに来るよ。']},
      dealer: {qpre: ['手元をよく見ろ。', '配るぞ。'], qwin: ['親の勝ちだ。', 'カードは嘘をつかない。'], qlose: ['……この勝負はお前のだ。', 'シャッフル、もう一度。']},
      pale: {qpre: ['こちらを見て。', 'まばたきしないで。'], qwin: ['見てしまったね。', 'これで君も私のもの。'], qlose: ['……', 'いつまでも隠れてはいられない。']}
    }
  };
  for (const L in Q) for (const b in Q[L]) if (TAUNT[L] && TAUNT[L][b]) Object.assign(TAUNT[L][b], Q[L][b]);
})();
