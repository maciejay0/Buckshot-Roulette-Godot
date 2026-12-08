/* ---------- v38 strings: endless mode removed ---------- */
Object.assign(TEXT.zh, {sub: 'BUCKSHOT REBORN · v38', ach_16: '猎王者', ad_16: '累计击败 10 只精英恶魔', ach_32: '全员到齐', ad_32: '屠夫、赌徒、瘟医、战术家、掘墓人、收藏家、庄家各击败至少一次', sx_kinds: '击败过的恶魔种类'});
Object.assign(TEXT.en, {sub: 'BUCKSHOT REBORN · v38', ach_16: 'Kingslayer', ad_16: 'Beat 10 elite demons in total', ach_32: 'Full House', ad_32: 'Beat the Butcher, Gambler, Plague Doctor, Tactician, Gravedigger, Collector and Dealer at least once each', sx_kinds: 'Demon kinds beaten'});
Object.assign(TEXT.ja, {sub: 'BUCKSHOT REBORN · v38', ach_16: '王殺し', ad_16: 'エリート悪魔を累計10体倒す', ach_32: '全員集合', ad_32: 'ブッチャー、ギャンブラー、ペストドクター、タクティシャン、墓掘り、コレクター、ディーラーをそれぞれ1回以上倒す', sx_kinds: '倒した悪魔の種類'});
/* the route rule mentioned endless on the main menu */
(() => {
  const R = {zh: ['<b>无尽、每日、规则挑战</b>在主菜单。', '<b>每日、规则挑战</b>在主菜单。'], en: ['<b>Endless, Daily and Rule Challenges</b> are on the main menu.', '<b>Daily and Rule Challenges</b> are on the main menu.'], ja: ['<b>エンドレス、デイリー、ルールチャレンジ</b>はメインメニューから。', '<b>デイリー、ルールチャレンジ</b>はメインメニューから。']};
  for (const L in R) for (const k of ['rb_more', 'rb_basic', 'rb_dmg']) { const a = TEXT[L][k]; if (Array.isArray(a)) a.forEach((x, i) => { if (typeof x === 'string' && x.includes(R[L][0])) a[i] = x.replace(R[L][0], R[L][1]); }); }
})();
