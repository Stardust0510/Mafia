import { STATUS_LABEL } from '../game/core/labels';
import type { ItemDef, SkillDef } from '../game/core/types';

const pct = (n: number) => `${Math.round(n * 100)}%`;
const STAT: Record<string, string> = {
  hp: 'HP',
  mp: 'MP',
  atk: 'Atk',
  def: 'Def',
  mag: 'Mag',
  spd: 'Spd',
  crit: 'Crit',
  acc: 'Acc',
  eva: 'Eva',
};
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** One line of facts, taken straight from the data so it can never disagree with the rules. */
export function describeItem(i: ItemDef): string {
  const out: string[] = [];
  for (const [k, v] of Object.entries(i.stats ?? {}))
    out.push(
      `${STAT[k]} ${v! >= 0 ? '+' : '−'}${['crit', 'acc', 'eva'].includes(k) ? pct(Math.abs(v!)) : Math.abs(v!)}`,
    );
  if (i.element && i.element !== 'none') out.push(`${cap(i.element)} element`);
  for (const [k, v] of Object.entries(i.resist ?? {})) out.push(`${cap(k)} damage ×${v}`);
  if (i.immune?.length) out.push(`Prevents ${i.immune.map((s) => STATUS_LABEL[s]).join(', ')}`);
  const u = i.use;
  if (u?.hp) out.push(`HP +${u.hp}`);
  if (u?.hpPct) out.push(`HP +${pct(u.hpPct)}`);
  if (u?.mp) out.push(`MP +${u.mp}`);
  if (u?.revive) out.push(`Revives with ${pct(u.revive)} HP`);
  if (u?.cure)
    out.push(u.cure === 'all' ? 'Cures every ailment' : `Cures ${u.cure.map((s) => STATUS_LABEL[s]).join(', ')}`);
  if (u?.grant) out.push(u.grant.map((g) => STATUS_LABEL[g.status]).join(', '));
  return out.join(', ');
}

export function describeSkill(s: SkillDef): string {
  const out = [`${s.mp} MP`];
  if (s.element && s.element !== 'none') out.push(cap(s.element));
  if (s.power) out.push(`Power ${s.power}${s.hits && s.hits > 1 ? ` ×${s.hits}` : ''}`);
  out.push(
    { enemy: 'One enemy', enemies: 'All enemies', ally: 'One ally', allies: 'Whole party', self: 'Self' }[s.target],
  );
  if (s.hpCost) out.push(`Costs ${pct(s.hpCost)} HP`);
  return out.join(', ');
}
