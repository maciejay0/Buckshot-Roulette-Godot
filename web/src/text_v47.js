/* v47 */
Object.assign(TEXT.zh, {sub: 'v47 · 每关固定事件、新事件、路线动画',
  ev_bomb: '定时炸弹', evd_bomb: '每次装填桌上放一颗炸弹，引信 3–5 格；每换一次人开枪引信 −1，烧到谁的回合就炸谁（−2 HP，护甲先挡）。对自己开空弹不换人，引信也不动',
  ev_thieves: '窃贼之夜', evd_thieves: '谁对自己开出空弹，就从对手手里随机偷走 1 件道具',
  ev_payback: '以牙还牙', evd_payback: '谁挨了实弹，谁就获得 1 件道具',
  bomb_fuse: '引信 {n}', log_bomb_set: '💣 桌上放了一颗炸弹：引信 {n}', log_bomb_hit: '💥 炸弹在{who}的回合炸了：-{n}', log_bomb_armor: '💥 炸弹在{who}的回合炸了，护甲挡住了',
  log_thieves: '🦝 {who}从{tg}手里偷走了{it}', log_payback: '🩹 {who}挨了一枪，得到{it}'
});
Object.assign(TEXT.en, {sub: 'v47 · one event per stage, new events, route scenes',
  ev_bomb: 'Time Bomb', evd_bomb: 'Each load a bomb sits on the table with a 3–5 fuse; every change of shooter burns 1; it goes off on whoever’s turn it reaches (−2, armor first). A blank into yourself keeps the turn, and the fuse',
  ev_thieves: 'Thieves’ Night', evd_thieves: 'A blank into yourself steals a random item from your opponent',
  ev_payback: 'Payback', evd_payback: 'Whoever takes a live shell gets an item',
  bomb_fuse: 'fuse {n}', log_bomb_set: '💣 A bomb on the table: fuse {n}', log_bomb_hit: '💥 The bomb goes off on {who}’s turn: -{n}', log_bomb_armor: '💥 The bomb goes off on {who}’s turn; armor takes it',
  log_thieves: '🦝 {who} steals {it} from {tg}', log_payback: '🩹 {who} takes the hit and gets {it}'
});
Object.assign(TEXT.ja, {sub: 'v47 · ステージごとのイベント・新イベント・ルート演出',
  ev_bomb: '時限爆弾', evd_bomb: '装填ごとに導火線3〜5の爆弾が置かれる。撃つ人が替わるたびに1減り、0になった番の人に爆発（−2、アーマー優先）。自分に空砲なら番も導火線も動かない',
  ev_thieves: '盗賊の夜', evd_thieves: '自分に空砲を撃った人は、相手のアイテムを1個ランダムに盗む',
  ev_payback: '倍返し', evd_payback: '実弾を受けた人はアイテムを1個得る',
  bomb_fuse: '導火線{n}', log_bomb_set: '💣 卓に爆弾：導火線{n}', log_bomb_hit: '💥 {who}の番で爆発：-{n}', log_bomb_armor: '💥 {who}の番で爆発、アーマーが防いだ',
  log_thieves: '🦝 {who}が{tg}から{it}を盗んだ', log_payback: '🩹 {who}は撃たれて{it}を得た'
});
TEXT.zh.rb_ev_note = '每一关（每场对决）只抽一次事件，这一关的每次装填都按它来，换下一只恶魔时重新抽。第 1 关，以及还没通关过或简单难度的前 2 关，只会出现平静、补给空投、全息瞄准、黄金子弹、回声、以牙还牙这些直观事件。庄家暴走后，这一关同时有两个事件。';
TEXT.en.rb_ev_note = ' Each stage (duel) rolls one event and every load of that duel uses it; the next demon rolls again. Stage 1 — and stages 1–2 until you clear once, or on Easy — only uses gentle events (Calm, Supply Drop, Holo-Sight, Golden Shell, Echo, Payback). Once the Dealer enrages, the stage has two events at once.';
TEXT.ja.rb_ev_note = ' イベントはステージ（対戦）ごとに1回抽選され、その対戦の装填すべてに適用。次の悪魔で抽き直し。ステージ1（初クリア前・イージーはステージ1〜2）は分かりやすいイベントのみ。ディーラー暴走後はそのステージに2つのイベント。';
Object.assign(TEXT.zh, {sub: 'LAST SHELL · v48', title: '最后<br>一发', mg_go: '开始!', mg_ok2: '成功', mg_fail2: '失败', vo_blip: '恶魔语音'});
Object.assign(TEXT.en, {sub: 'LAST SHELL · v48', title: 'LAST<br>SHELL', mg_go: 'GO!', mg_ok2: 'Success', mg_fail2: 'Failed', vo_blip: 'Demon voice'});
Object.assign(TEXT.ja, {sub: 'LAST SHELL · v48', title: 'LAST<br>SHELL', mg_go: 'スタート!', mg_ok2: '成功', mg_fail2: '失敗', vo_blip: '悪魔の声'});
