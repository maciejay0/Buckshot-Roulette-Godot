/* ---------- v32 strings: review fixes (weights, clinic, QTE auto, clearer wording) ---------- */
Object.assign(TEXT.zh, {
  sub: 'BUCKSHOT REBORN · v32',
  weight_n: '权重 {n}', weight_note: '抽取按权重进行：概率 = 自己的权重 ÷ 全部权重之和，百分比保留一位小数，所以相加可能和 100% 差 0.1%。',
  eo_clinic_max: '强化：照常回血，再最大 HP +1', res_maxhp_heal: '照常回血，最大 HP +1',
  rnd_clinic: '去诊所，在那里二选一：HP 回满，或照常回血（{h}）后最大 HP +1。',
  qi_auto: '自动判定：按「成功」结算', qte_lead: '你的回合偶尔会遇到桌边事件，恶魔的回合偶尔会对你出招，都要在几秒内反应。每次装填最多各一次，第一局第一次装填不会出现。QTE 造成的伤害先打护甲，而且不会把你打到 0 HP。设置里可把 QTE 调成「宽松」（判定窗口更大）或「自动」（一律按「成功」结算：没有完美奖励，也不会失败）。',
  set_qte_d: '宽松：判定窗口更大；自动：不用操作，一律按「成功」结算（没有完美奖励，也不会失败）。',
  qr_crate_p: '箱子开了：护甲 +1，道具 +1', qr_crate_g: '箱子开了：护甲 +1', qr_shovel_p: '格挡反震：它的护甲 −1'
});
Object.assign(TEXT.en, {
  sub: 'BUCKSHOT REBORN · v32',
  weight_n: 'weight {n}', weight_note: 'Draws use weights: chance = own weight ÷ sum of all weights. Percentages are rounded to one decimal, so they may add up to 100% ± 0.1%.',
  eo_clinic_max: 'Enhancement: normal heal, then max HP +1', res_maxhp_heal: 'Normal heal, and max HP +1',
  rnd_clinic: 'Go to the clinic and pick one: full HP, or the normal heal ({h}) plus max HP +1.',
  qi_auto: 'Auto: resolved as Success', qte_lead: 'Now and then a table event pops up on your turn, and demons attack you on theirs; you get a few seconds to react. At most one of each per load, never on the very first load of a run. QTE damage hits armor first and never takes you to 0 HP. In Settings you can set QTE to "relaxed" (wider windows) or "auto" (always resolved as Success: no perfect bonus, never a failure).',
  set_qte_d: 'Relaxed: wider timing windows. Auto: no input, always resolved as Success (no perfect bonus, never a failure).',
  qr_crate_p: 'It breaks: armor +1 and +1 item', qr_crate_g: 'It breaks: armor +1', qr_shovel_p: 'Parried: its armor −1'
});
Object.assign(TEXT.ja, {
  sub: 'BUCKSHOT REBORN · v32',
  weight_n: '重み {n}', weight_note: '抽選は重みで行う：確率 = 自分の重み ÷ 全体の重みの合計。％は小数第1位で四捨五入しているので、合計は100%から0.1%ずれることがある。',
  eo_clinic_max: '強化：通常の回復をしてから最大 HP+1', res_maxhp_heal: '通常の回復をして、最大 HP+1',
  rnd_clinic: '診療所で二択：HP 全回復か、通常の回復（{h}）＋最大 HP+1。',
  qi_auto: '自動判定：「成功」として処理', qte_lead: '自分のターンにはときどき卓の周りでイベントが起き、悪魔のターンには悪魔が技を仕掛けてくる。数秒以内に反応しよう。どちらも装填ごとに最大1回で、ランの最初の装填では起きない。QTE のダメージはアーマーから減り、HP が0になることはない。設定で QTE を「ゆるめ」（判定が広い）や「自動」（常に「成功」扱い：パーフェクトの報酬はなく、失敗もしない）にできる。',
  set_qte_d: 'ゆるめ：判定が広い。自動：操作なしで常に「成功」扱い（パーフェクトの報酬はなく、失敗もしない）。',
  qr_crate_p: '箱が開いた：アーマー+1、アイテム+1', qr_crate_g: '箱が開いた：アーマー+1', qr_shovel_p: '弾き返した：相手のアーマー−1'
});
