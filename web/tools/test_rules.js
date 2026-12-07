// Run: node tools/test_rules.js   (pure rules, no browser needed)
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'rules.js'), 'utf8');
const {calcDamage, applyHit} = new Function(src + '\nreturn {calcDamage, applyHit};')();
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };

t('plain live shell = 1', () => assert.strictEqual(calcDamage({base: 1}).raw, 1));
t('saw doubles', () => assert.strictEqual(calcDamage({base: 1, mults: [['saw', 2]]}).raw, 2));
t('whetstone saw triples', () => assert.strictEqual(calcDamage({base: 1, mults: [['saw', 3]]}).raw, 3));
t('adds before multipliers', () => assert.strictEqual(calcDamage({base: 1, adds: [['bloodmoon', 1]], mults: [['saw', 2]]}).raw, 4));
t('golden shell +2 then x2', () => assert.strictEqual(calcDamage({base: 1, adds: [['gold', 2]], mults: [['stakes', 2]]}).raw, 6));
t('only 2 multipliers apply, extra one is +1', () => {
  const r = calcDamage({base: 1, mults: [['saw', 2], ['stakes', 2], ['allin', 2]]});
  assert.strictEqual(r.raw, 5); assert.strictEqual(r.extra, 1);
});
t('largest multipliers are the ones kept', () => {
  const r = calcDamage({base: 1, mults: [['stakes', 2], ['allin', 2], ['saw', 3]]});
  assert.strictEqual(r.raw, 1 * 3 * 2 + 1);
});
t('overtime added after multipliers (saw does not double it)', () => {
  assert.strictEqual(calcDamage({base: 1, mults: [['saw', 2]], overtime: 2}).raw, 4);
});
t('armor absorbs from the final number', () => {
  const r = calcDamage({base: 1, mults: [['saw', 2]], overtime: 1, armor: 1});
  assert.strictEqual(r.raw, 3); assert.strictEqual(r.net, 2); assert.strictEqual(r.absorbed, 1);
});
t('armor never makes damage negative', () => {
  const r = calcDamage({base: 1, armor: 3}); assert.strictEqual(r.net, 0); assert.strictEqual(r.absorbed, 1);
});
t('the big stack: russian 3 + glass 1, saw x2, stakes x2, all-in overflow +1, overtime +2, vs 3 armor = 16', () => {
  const r = calcDamage({base: 3, adds: [['glass', 1]], mults: [['saw', 2], ['stakes', 2], ['allin', 2]], overtime: 2, armor: 3});
  assert.strictEqual(r.raw, (3 + 1) * 2 * 2 + 1 + 2);
  assert.strictEqual(r.net, 16);
});
t('multipliers of 1 are ignored', () => assert.strictEqual(calcDamage({base: 2, mults: [['x', 1]]}).raw, 2));
t('zero adds are not listed', () => assert.strictEqual(calcDamage({base: 1, adds: [['heat', 0]]}).steps.length, 1));
t('per-hit limit applies after overtime and before armor', () => {
  const r = calcDamage({base: 1, adds: [['overkill', 8]], mults: [['saw', 3], ['golden', 2]], overtime: 1, limit: 12, armor: 2});
  assert.strictEqual(r.raw, 12); assert.strictEqual(r.net, 10); assert.deepStrictEqual(r.steps.find(x => x[0] === '-limit'), ['-limit', 55 - 12]);
});
t('limit 0 or above the damage does nothing', () => { assert.strictEqual(calcDamage({base: 3, limit: 0}).raw, 3); assert.strictEqual(calcDamage({base: 3, limit: 5}).steps.length, 1); });
t('applyHit: armor first, then HP, floor 0', () => {
  assert.deepStrictEqual(applyHit(5, 2, 3), {hp: 4, armor: 0, lost: 1, absorbed: 2});
  assert.deepStrictEqual(applyHit(2, 0, 9), {hp: 0, armor: 0, lost: 9, absorbed: 0});
  assert.deepStrictEqual(applyHit(5, 1, 0), {hp: 5, armor: 1, lost: 0, absorbed: 0});
});
console.log(`\n${n} tests passed`);
