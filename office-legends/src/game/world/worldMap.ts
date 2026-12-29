import { test } from '../core/conditions';
import { Rng } from '../core/rng';
import type { Dir, GameState, MapDef, NpcDef, PropDef } from '../core/types';
import { MAPS } from '../data/maps';
import { TILE_CHARS, tileSolid } from './tiles';

export const DELTA: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export interface CompiledMap {
  def: MapDef;
  w: number;
  h: number;
  tiles: string[][];
}

const cache = new Map<string, CompiledMap>();

/** Turn a map definition (ASCII or paint operations) into a tile grid. Pure and cached. */
export function compileMap(id: string): CompiledMap {
  const hit = cache.get(id);
  if (hit) return hit;
  const def = MAPS[id];
  if (!def) throw new Error(`Unknown map ${id}`);
  let tiles: string[][];
  if (def.rows) {
    const w = Math.max(...def.rows.map((r) => r.length));
    tiles = def.rows.map((r) =>
      [...r.padEnd(w)].map((c) => {
        if (!TILE_CHARS[c]) throw new Error(`Map ${id}: unknown tile character "${c}"`);
        return TILE_CHARS[c];
      }),
    );
  } else {
    const [w, h] = def.size!;
    tiles = Array.from({ length: h }, () => Array<string>(w).fill(def.fill ?? 'grass'));
    const rng = new Rng(id.length * 7919);
    for (const op of def.paint ?? []) {
      for (let y = Math.max(0, op.y); y < Math.min(h, op.y + op.h); y++) {
        for (let x = Math.max(0, op.x); x < Math.min(w, op.x + op.w); x++) {
          if ('t' in op) tiles[y][x] = op.t;
          else if (tiles[y][x] === op.on && rng.chance(op.chance)) tiles[y][x] = op.scatter;
        }
      }
    }
  }
  const out = { def, w: tiles[0].length, h: tiles.length, tiles };
  cache.set(id, out);
  return out;
}

export const inRect = (x: number, y: number, r: { x: number; y: number; w?: number; h?: number }) =>
  x >= r.x && y >= r.y && x < r.x + (r.w ?? 1) && y < r.y + (r.h ?? 1);

export const propAt = (s: GameState, m: CompiledMap, x: number, y: number): PropDef | undefined =>
  (m.def.props ?? []).find((p) => inRect(x, y, p) && test(s, p.if));

export const chestAt = (s: GameState, m: CompiledMap, x: number, y: number) =>
  (m.def.chests ?? []).find((c) => c.x === x && c.y === y && test(s, c.if));

export const blockPos = (s: GameState, m: CompiledMap) =>
  (m.def.blocks ?? []).map((b) => ({
    id: b.id,
    pos: s.blocks[`${m.def.id}:${b.id}`] ?? ([b.x, b.y] as [number, number]),
  }));

/** Is the ground itself blocked (tiles, buildings, props, chests, pushable blocks)? People are checked separately. */
export function isBlocked(s: GameState, m: CompiledMap, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
  if ((m.def.exits ?? []).some((e) => inRect(x, y, e))) return false;
  if (tileSolid(m.tiles[y][x], s.season === 'winter')) return true;
  if ((m.def.structures ?? []).some((b) => inRect(x, y, b))) return true;
  const p = (m.def.props ?? []).some((q) => !q.walkable && inRect(x, y, q) && test(s, q.if));
  if (p) return true;
  const c = chestAt(s, m, x, y);
  if (c && !c.hidden) return true;
  return blockPos(s, m).some((b) => b.pos[0] === x && b.pos[1] === y);
}

export interface NpcRuntime {
  key: string;
  def: NpcDef;
  x: number;
  y: number;
  dir: Dir;
  leg: number;
}
