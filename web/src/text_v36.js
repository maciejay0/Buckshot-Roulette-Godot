/* ---------- v36 strings: full hand choice, batch use, forge duplicates, harder catch / whack ---------- */
Object.assign(TEXT.zh, {
  sub: 'BUCKSHOT REBORN · v37',
  ovf_title: '背包满了', ovf_sub: '最多 {n} 件道具，选一件换掉，或者不要新道具',
  ovf_pick: '换掉哪一件？', ovf_more: '后面还有 {n} 件', ovf_armor: '不要新道具 → 🛡 护甲 +1', ovf_drop: '不要新道具（护甲已满）',
  log_ovf_swap: '🎒 你扔掉了{a}，换成{b}', log_ovf_drop: '🎒 背包满了，你放弃了{it}',
  multi_hint: '再点一次道具可以一次用多个。', multi_n: '将一次连用 {n} 个。', log_batch: '⚡ 一口气用了 {n} 个{it}',
  forge_dup: '同一种道具点两次可以放两件',
  ach_44: '批发', ad_44: '一次性连用 3 个相同的道具',
  qi_catch: '左右移动托盘接住弹壳；燃着的爆竹别接', qi_whack: '老鼠探头就敲；别敲炸弹，也别乱敲空洞',
  qd_shellcatch: '弹壳一枚接一枚地从桌上弹起，有时两枚一起，中间还混着点燃的爆竹。弹壳全接、一个爆竹都没碰是完美（+2 道具）；漏 2 枚以内、最多碰 1 个爆竹算成功（+1 道具）；否则什么也不发生。',
  qd_rat: '9 只老鼠从 6 个洞里轮流探头，有时两三只一起，洞里还会冒出炸弹。全部敲中、没碰炸弹、最多敲空 1 次是完美（还能从鼠窝翻出 1 个道具）；漏得太多或碰了 2 个炸弹会丢 1 个道具。'
});
Object.assign(TEXT.en, {
  sub: 'BUCKSHOT REBORN · v37',
  ovf_title: 'Your hand is full', ovf_sub: 'You can hold {n} items. Swap one out, or pass on the new item',
  ovf_pick: 'Which one goes?', ovf_more: '{n} more waiting', ovf_armor: 'Pass on it → 🛡 +1 armor', ovf_drop: 'Pass on it (armor is full)',
  log_ovf_swap: '🎒 You threw away {a} for {b}', log_ovf_drop: '🎒 Hand full: you passed on {it}',
  multi_hint: 'Tap the item again to use several at once.', multi_n: 'Will use {n} in a row.', log_batch: '⚡ Used {n} × {it} in one go',
  forge_dup: 'tap the same item twice to put in two',
  ach_44: 'Bulk Order', ad_44: 'Use 3 of the same item in one go',
  qi_catch: 'Move the tray to catch the shells; don\'t catch the lit firecrackers', qi_whack: 'Bonk the rats; never the bombs, and don\'t whack empty holes',
  qd_shellcatch: 'Shells bounce off the table one after another, sometimes two at once, with lit firecrackers mixed in. Catch every shell and no firecracker for perfect (+2 items); miss at most 2 and touch at most 1 firecracker for success (+1 item); otherwise nothing.',
  qd_rat: 'Nine rats pop out of six holes, sometimes two or three at once, and bombs come up too. All of them, no bomb and at most 1 whiff is perfect (and 1 item from the nest); miss too many or hit 2 bombs and you lose 1 item.'
});
Object.assign(TEXT.ja, {
  sub: 'BUCKSHOT REBORN · v37',
  ovf_title: '手持ちがいっぱい', ovf_sub: 'アイテムは {n} 個まで。どれかと入れ替えるか、新しいアイテムをあきらめる',
  ovf_pick: 'どれを手放す？', ovf_more: 'あと {n} 個', ovf_armor: 'あきらめる → 🛡 アーマー+1', ovf_drop: 'あきらめる（アーマーは満タン）',
  log_ovf_swap: '🎒 {a}を捨てて{b}を取った', log_ovf_drop: '🎒 手持ちがいっぱいで{it}をあきらめた',
  multi_hint: 'もう一度タップすると複数まとめて使える。', multi_n: '{n} 個続けて使う。', log_batch: '⚡ {it}を {n} 個まとめて使った',
  forge_dup: '同じアイテムを2回タップすると2個入れられる',
  ach_44: 'まとめ買い', ad_44: '同じアイテムを3個まとめて使う',
  qi_catch: 'トレイを動かして薬莢を受け止める。火のついた爆竹は受けない', qi_whack: 'ネズミをたたく。爆弾と空の穴はたたかない',
  qd_shellcatch: '薬莢が次々と卓から跳ね、ときどき2つ同時に、火のついた爆竹も混ざる。薬莢を全部受けて爆竹に触れなければパーフェクト（アイテム+2）、取り逃し2つ以内・爆竹1つまでなら成功（+1）、それ以外は何も起きない。',
  qd_rat: '6つの穴から9匹のネズミが顔を出し、ときに2〜3匹同時、爆弾も出てくる。全部たたいて爆弾に触れず空振り1回までならパーフェクト（巣からアイテムも1つ）。取り逃しが多いか爆弾を2つたたくとアイテムを1つ失う。'
});
TEXT.zh.chips_gain = '💠 +{n}（胜利 1 + 伤害 {d}〔共 {dd} 点〕 + 剩余道具 {i} + 满血 {f}'; TEXT.en.chips_gain = '💠 +{n} (win 1 + damage {d} [{dd} dealt] + items {i} + full HP {f}'; TEXT.ja.chips_gain = '💠 +{n}（勝利1 + ダメージ{d}〔計{dd}〕 + アイテム{i} + HP満タン{f}';
TEXT.zh.chips_hard = ' + 困难 3）'; TEXT.en.chips_hard = ' + hard 3)'; TEXT.ja.chips_hard = ' + ハード3）';
TEXT.zh.chips_close = '）'; TEXT.en.chips_close = ')'; TEXT.ja.chips_close = '）';
TEXT.zh.chips_rule = '每打赢一场得 1 枚灵魂筹码；剩余道具每 3 件 +1（最多 +2）；满血 +1。'; TEXT.en.chips_rule = 'Each win gives 1 soul chip; +1 per 3 leftover items (max +2); +1 at full HP.'; TEXT.ja.chips_rule = '勝利ごとにソウルチップ1枚。残りアイテム3個ごとに+1（最大+2）、HP満タンで+1。';
/* rules tab: soul chips and full-hand entries follow the v36 rules */
(() => {
  const R = {
    zh: ['<b>灵魂筹码</b>', '<b>灵魂筹码</b> 💠：每赢一关得 1 枚；这场对恶魔造成的伤害每 3 点 +1（最多 +4）；剩余道具每 3 件 +1（最多 +2）；满血过关 +1；困难难度每关再 +3。可在奇遇中消费（商人、赌桌、铁匠、先知、神龛、幽灵）。', '<b>背包溢出</b>', '<b>背包溢出</b>：道具上限 8（军火命运 10）。满了还要拿道具时，会弹出选择：换掉手里的一件，或者不要新道具（不要时护甲未满则 +1 层护甲）。'],
    en: ['<b>Soul chips</b>', '<b>Soul chips</b> 💠: each stage you win gives 1; +1 per 3 damage the demon took that fight (max +4); +1 per 3 leftover items (max +2); +1 at full HP; +3 more on Hard. Spend them at encounters (merchant, table, smith, seer, shrine, ghost).', '<b>Overflow</b>', '<b>Overflow</b>: you can hold 8 items (10 with Arsenal). When a new one arrives on a full hand you choose: swap out one you hold, or pass on the new one (passing gives +1 armor if armor isn\'t full).'],
    ja: ['<b>ソウルチップ</b>', '<b>ソウルチップ</b> 💠：ステージに勝つごとに1枚。その戦いで悪魔に与えたダメージ3ごとに+1（最大+4）、残りアイテム3個ごとに+1（最大+2）、HP満タンで+1、ハードではさらに+3。イベント（商人、賭博場、鍛冶屋、占い師、祠、幽霊）で使える。', '<b>あふれ</b>', '<b>あふれ</b>：アイテム上限は8（軍拡競争なら10）。いっぱいの時に新しいアイテムが来たら、手持ちの1つと入れ替えるか、新しい方をあきらめるかを選ぶ（あきらめるとアーマーが満タンでなければ+1）。']
  };
  for (const L in R) { const a = TEXT[L] && TEXT[L].rb_more; if (!Array.isArray(a)) continue; const [k1, v1, k2, v2] = R[L]; a.forEach((x, i) => { if (x.startsWith(k1)) a[i] = v1; else if (x.startsWith(k2)) a[i] = v2; }); }
})();
TEXT.zh.log_stagger = '💫 {tg}被一发打得只剩 1 HP，踉跄着跳过下一回合'; TEXT.en.log_stagger = '💫 {tg} is knocked down to 1 HP in one hit and staggers — it loses its next turn'; TEXT.ja.log_stagger = '💫 {tg}は一撃でHP1まで削られ、よろめいて次のターンを失う';
TEXT.zh.fx_limit = '单发上限'; 
(() => {
  const R = {zh: '<b>一击不死</b>：恶魔满血时，一发子弹最多把它打到 1 HP（伤害算式里显示「单发上限」）；被这样打到 1 HP 的恶魔会踉跄，跳过它的下一回合。无尽模式另有自己的单发上限。',
    en: '<b>No one-shot kills</b>: a demon at full HP can be brought down to 1 HP by a single shot at most (shown as "hit limit" in the damage formula); a demon knocked to 1 HP this way staggers and loses its next turn. Endless has its own hit limits.',
    ja: '<b>一撃では倒れない</b>：HP満タンの悪魔は一発でHP1までしか減らない（ダメージ式に「一撃上限」と表示）。こうしてHP1になった悪魔はよろめき、次のターンを失う。エンドレスには別の一撃上限がある。'};
  for (const L in R) if (TEXT[L] && Array.isArray(TEXT[L].rb_dmg)) TEXT[L].rb_dmg.push(R[L]);
})();
TEXT.zh.log_stagger_skip = '💫 {who}还没站稳，跳过这一回合'; TEXT.en.log_stagger_skip = '💫 {who} is still reeling and loses this turn'; TEXT.ja.log_stagger_skip = '💫 {who}はまだよろめいていて、このターンを失う';
