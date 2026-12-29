import { gainXp } from '../characters/stats';
import { resolveId } from '../characters/cast';
import { test } from '../core/conditions';
import type { FactionId, GameState, QuestDef, Step } from '../core/types';
import { QUESTS } from '../data/quests/quests';
import { changeRep } from '../factions/factions';
import { addItem } from '../inventory/inventory';

export interface QuestUpdate {
  quest: QuestDef;
  kind: 'started' | 'advanced' | 'done';
  followUp?: Step[];
}

export function startQuest(s: GameState, id: string): boolean {
  const q = QUESTS[id];
  if (!q) throw new Error(`Unknown quest ${id}`);
  if (s.quests[id] || !test(s, q.prereq)) return false;
  s.quests[id] = { status: 'active', stage: 0 };
  return true;
}

/** Advance every active quest whose current objective is met. Runs after each change of state. */
export function updateQuests(s: GameState): QuestUpdate[] {
  const out: QuestUpdate[] = [];
  for (const [id, p] of Object.entries(s.quests)) {
    if (p.status !== 'active') continue;
    const q = QUESTS[id];
    if (!q) continue;
    let moved = false;
    while (p.stage < q.stages.length && test(s, q.stages[p.stage].done)) {
      p.stage++;
      moved = true;
    }
    if (p.stage >= q.stages.length) {
      p.status = 'done';
      const r = q.rewards;
      if (r.xp) for (const ch of Object.values(s.chars)) gainXp(ch, r.xp);
      s.gold += r.gold ?? 0;
      for (const [item, n] of Object.entries(r.items ?? {})) addItem(s, item, n);
      for (const [f, n] of Object.entries(r.rep ?? {})) changeRep(s, f as FactionId, n);
      for (const [who, n] of Object.entries(r.rel ?? {})) s.rel[resolveId(who)] = (s.rel[resolveId(who)] ?? 0) + n;
      out.push({ quest: q, kind: 'done', followUp: q.onComplete });
    } else if (moved) out.push({ quest: q, kind: 'advanced' });
  }
  return out;
}
