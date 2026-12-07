/* ---------- pure damage rules (no DOM, no game state) — unit-tested by tools/test_rules.js ----------
   Order: base → + additive bonuses → × up to `cap` multipliers (largest first; each extra one is +1 instead)
          → + overtime (after multipliers) → optional per-hit limit → armor absorbs from the result. */
function calcDamage(c) {
  const cap = c.cap === undefined ? 2 : c.cap, steps = [['base', c.base]];
  let v = c.base;
  for (const [k, n] of c.adds || []) { if (!n) continue; v += n; steps.push(['+' + k, n]); }
  const ms = (c.mults || []).filter(m => m[1] > 1).slice().sort((a, b) => b[1] - a[1]);
  for (const [k, x] of ms.slice(0, cap)) { v *= x; steps.push(['x' + k, x]); }
  const extra = Math.max(0, ms.length - cap);
  if (extra) { v += extra; steps.push(['+cap', extra]); }
  if (c.overtime) { v += c.overtime; steps.push(['+overtime', c.overtime]); }
  if (c.limit && v > c.limit) { steps.push(['-limit', v - c.limit]); v = c.limit; }
  const raw = v, absorbed = Math.min(Math.max(0, c.armor || 0), raw), net = raw - absorbed;
  if (absorbed) steps.push(['-armor', absorbed]);
  return {raw, extra, absorbed, net, steps};
}
/* armor absorbs first, HP never below 0 */
function applyHit(hp, armor, dmg) {
  if (dmg <= 0) return {hp, armor, lost: 0, absorbed: 0};
  const a = Math.min(armor, dmg), lost = Math.min(hp, dmg - a);
  return {hp: hp - lost, armor: armor - a, lost: dmg - a, absorbed: a};
}
