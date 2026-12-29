import { autoAction } from '../../src/game/combat/engine';
import { canLearn, charName } from '../../src/game/characters/stats';
import { CLASSES } from '../../src/game/data/classes/classes';
import { ITEMS } from '../../src/game/data/items/items';
import { LocalSession } from '../../src/game/core/session';
import { newGame } from '../../src/game/core/state';
import type { ClassId, Dir, GameState } from '../../src/game/core/types';
import { canEquip } from '../../src/game/inventory/inventory';
import { compileMap, DELTA, inRect, isBlocked } from '../../src/game/world/worldMap';

export const LOOK = { skin: 1, hair: 'short', hairColor: 0, outfit: 'suit', color: 0, trim: 5 } as const;
export const fresh = (classId: ClassId = 'warrior', seed = 7): GameState =>
  newGame({ name: 'Tester', presentation: 'neutral', look: { ...LOOK } }, classId, 0, seed);

const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

/** Plays the real game through its public command interface only. */
export class Bot {
  session: LocalSession;
  battles = 0;
  defeats = 0;
  said: string[] = [];
  /** Substrings of options to prefer, in order. Falls back to the first option. */
  prefer: string[] = [];

  constructor(public state: GameState) {
    this.session = new LocalSession(state);
    this.session.dispatch({ type: 'begin' });
    this.settle();
  }

  /** Clear dialogue, shops and battles until the player can walk again. */
  settle() {
    for (let i = 0; i < 20000; i++) {
      const v = this.session.getView();
      if (v.mode === 'world') return this.grow();
      if (v.mode === 'gameover') {
        this.defeats++;
        throw new Error(`Party defeated on ${this.state.map} (level ${this.state.chars.hero.level})`);
      }
      if (v.mode === 'shop') this.session.dispatch({ type: 'closeShop' });
      else if (v.mode === 'battle') {
        if (v.battle!.result) {
          this.battles++;
          this.session.dispatch({ type: 'battleDone' });
        } else this.session.dispatch({ type: 'battle', action: autoAction(v.battle!) });
      } else if (v.dialogue!.options.length) {
        const o =
          [...this.prefer, 'exactly one person wide']
            .map((p) => v.dialogue!.options.find((x) => x.text.includes(p)))
            .find(Boolean) ?? v.dialogue!.options[0];
        this.session.dispatch({ type: 'choose', index: o.index });
      } else {
        this.said.push(v.dialogue!.text);
        this.session.dispatch({ type: 'advance' });
      }
    }
    throw new Error('Script never settled');
  }

  /** Spend skill points, wear better gear and top up HP, as a sensible player would. */
  grow() {
    const s = this.state;
    for (const ch of Object.values(s.chars)) {
      for (const n of CLASSES[ch.classId].tree)
        if (canLearn(ch, n.skill)) this.session.dispatch({ type: 'learn', skill: n.skill, on: ch.id });
      for (const id of Object.keys(s.inventory)) {
        const it = ITEMS[id];
        if (!canEquip(s, ch.id, id)) continue;
        const main = ['mage', 'sage', 'summoner', 'bard'].includes(ch.classId) ? 'mag' : 'atk';
        const worth = (x: string | null) =>
          x
            ? (ITEMS[x].stats?.[main] ?? 0) * 2 + (ITEMS[x].stats?.def ?? 0) * 1.5 + (ITEMS[x].stats?.hp ?? 0) * 0.2
            : -1;
        if (worth(id) > worth(ch.equip[it.category as 'weapon']))
          this.session.dispatch({ type: 'equip', item: id, on: ch.id });
      }
      if (ch.hp < 40)
        for (const f of ['buuz', 'khuushuur', 'healingPotion', 'lunchBox'])
          this.session.dispatch({ type: 'useItem', item: f, on: ch.id });
    }
  }

  /** Breadth-first path over tiles that are walkable right now. */
  path(goal: (x: number, y: number) => boolean): Dir[] | null {
    const s = this.state;
    const m = compileMap(s.map);
    const npcs = this.session.getView().npcs;
    const seen = new Map<string, { prev: string | null; dir: Dir | null }>([
      [`${s.x},${s.y}`, { prev: null, dir: null }],
    ]);
    const queue: [number, number][] = [[s.x, s.y]];
    while (queue.length) {
      const [x, y] = queue.shift()!;
      if (goal(x, y)) {
        const out: Dir[] = [];
        for (let k = `${x},${y}`; seen.get(k)!.prev; k = seen.get(k)!.prev!) out.unshift(seen.get(k)!.dir!);
        return out;
      }
      if ((m.def.exits ?? []).some((e) => inRect(x, y, e)) && !(x === s.x && y === s.y)) continue;
      for (const d of DIRS) {
        const [nx, ny] = [x + DELTA[d][0], y + DELTA[d][1]];
        const key = `${nx},${ny}`;
        if (seen.has(key) || isBlocked(s, m, nx, ny) || npcs.some((n) => n.x === nx && n.y === ny)) continue;
        seen.set(key, { prev: `${x},${y}`, dir: d });
        queue.push([nx, ny]);
      }
    }
    return null;
  }

  go(tx: number, ty: number) {
    const start = this.state.map;
    for (let i = 0; i < 4000; i++) {
      if (this.state.map !== start || (this.state.x === tx && this.state.y === ty)) return this;
      const p = this.path((x, y) => x === tx && y === ty);
      if (!p) throw new Error(`No path on ${start} from ${this.state.x},${this.state.y} to ${tx},${ty}`);
      this.session.dispatch({ type: 'move', dir: p[0] });
      this.settle();
    }
    throw new Error(`Never arrived at ${tx},${ty} on ${start}`);
  }

  /** Walk next to a tile (or across a counter from it), face it and interact. */
  use(tx: number, ty: number) {
    // Markers and buried chests are used by standing on them.
    if (
      !isBlocked(this.state, compileMap(this.state.map), tx, ty) &&
      !this.session.getView().npcs.some((n) => n.x === tx && n.y === ty)
    ) {
      const exit = (compileMap(this.state.map).def.exits ?? []).some((e) => inRect(tx, ty, e));
      if (!exit) {
        this.go(tx, ty);
        this.session.dispatch({ type: 'interact' });
        this.settle();
        return this;
      }
    }
    for (const reach of [1, 2]) {
      for (const d of DIRS) {
        const [sx, sy] = [tx - DELTA[d][0] * reach, ty - DELTA[d][1] * reach];
        if (reach === 2) {
          const m = compileMap(this.state.map);
          const mid = (m.def.props ?? []).find((p) => inRect(tx - DELTA[d][0], ty - DELTA[d][1], p));
          if (!mid?.kind.startsWith('counter')) continue;
        }
        if (!this.path((x, y) => x === sx && y === sy)) continue;
        this.go(sx, sy);
        // Facing a solid thing just turns the player toward it.
        this.session.dispatch({ type: 'move', dir: d });
        this.settle();
        if (this.state.x !== sx || this.state.y !== sy) throw new Error(`Walked onto ${tx},${ty} instead of facing it`);
        this.session.dispatch({ type: 'interact' });
        this.settle();
        return this;
      }
    }
    throw new Error(`Cannot reach ${tx},${ty} on ${this.state.map}`);
  }

  talk(who: string) {
    const n = this.session.getView().npcs.find((x) => x.def.who === who);
    if (!n) throw new Error(`${who} is not on ${this.state.map}`);
    return this.use(n.x, n.y);
  }

  step(dir: Dir) {
    this.session.dispatch({ type: 'move', dir });
    this.settle();
    return this;
  }

  buy(item: string, n: number) {
    for (let i = 0; i < n; i++) this.session.dispatch({ type: 'buy', item });
  }

  describe = () =>
    Object.keys(this.state.chars)
      .map((c) => `${charName(this.state, c)} L${this.state.chars[c].level}`)
      .join(', ');
}
