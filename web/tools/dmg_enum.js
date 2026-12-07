// Enumerate player live-shot damage with the real calcDamage() from src/rules.js.
// Every subset of the player's possible bonuses is one "combo" (equal weight — this is a
// combinatorial check for runaway stacking, not a real in-game probability). Typical play has 1–3
// sources active at once, so read the k=1..3 rows.
// usage: node tools/dmg_enum.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../src/rules.js'), 'utf8');
const {calcDamage} = new Function(src + '\nreturn {calcDamage};')();

const ADDS = [['twisted', 1], ['bloodmoon', 1], ['glass', 1], ['hollow', 1], ['overkill', 2], ['fire4', 1], ['mark', 1], ['coldshot', 1],
  ['reactive', 1], ['gold', 2], ['cblood', 1], ['longbarrel', 1], ['trigger', 1], ['burst', 2]];
const MULTS = [['saw', 2], ['sharp-saw', 3], ['golden', 2], ['allin', 2], ['stakes', 2], ['ctime', 2]];
const DIFF_HP = {easy: [3, 4, 5, 6, 7], normal: [4, 5, 6, 7, 9], hard: [4, 6, 7, 7, 10]};

function* subsets(a) { for (let m = 0; m < 1 << a.length; m++) yield a.filter((_, i) => m >> i & 1); }
const rows = [];
for (const base of [1, 3]) for (const ot of [0, 1, 2]) for (const adds of subsets(ADDS)) {
  const nAdds = adds.length; if (nAdds > 6) continue; // more than 6 add sources at once is not reachable in a 5-stage run
  for (const mults of subsets(MULTS)) {
    if (mults.some(m => m[0] === 'saw') && mults.some(m => m[0] === 'sharp-saw')) continue;
    if (mults.length > 3) continue;
    rows.push({base, ot, n: nAdds + mults.length, dmg: calcDamage({base, adds, mults, overtime: ot}).raw});
  }
}
const dm = rows.map(r => r.dmg).sort((a, b) => a - b), q = p => dm[Math.floor(p * (dm.length - 1))];
console.log(`combos: ${rows.length}`);
console.log(`damage  min ${dm[0]}  median ${q(0.5)}  p90 ${q(0.9)}  p99 ${q(0.99)}  max ${dm[dm.length - 1]}`);
for (const k of [0, 1, 2, 3, 4, 5]) {
  const s = rows.filter(r => r.n === k).map(r => r.dmg); if (!s.length) continue;
  console.log(`with ${k} bonus sources: max ${Math.max(...s)}  mean ${(s.reduce((a, b) => a + b, 0) / s.length).toFixed(1)}`);
}
for (const d in DIFF_HP) {
  console.log(`${d}: share of combos with k bonus sources that one-shot a full-HP demon`);
  for (const k of [1, 2, 3, 4]) {
    const s = rows.filter(r => r.n === k);
    console.log(`  k=${k}: ` + DIFF_HP[d].map((hp, i) => `S${i + 1}(${hp}hp) ${(100 * s.filter(r => r.dmg >= hp).length / s.length).toFixed(0)}%`).join('  '));
  }
}
const top = rows.slice().sort((a, b) => b.dmg - a.dmg)[0];
console.log('largest single hit found:', top.dmg, '(base', top.base + ', overtime', top.ot + ')');
