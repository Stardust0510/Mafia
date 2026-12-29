/** Developer contact sheet: open /dev/art.html?show=enemies|people|props|buildings|map:<id>[:season] while `npm run dev` runs. */
import { battler, portrait, walkSheet } from '../src/game/art/characters';
import { ENEMY_ART, enemyArt } from '../src/game/art/enemies';
import { carArt, PROP_ART, propArt, treeArt } from '../src/game/art/props';
import { structureArt } from '../src/game/art/structures';
import { paintGround } from '../src/game/art/tiles';
import { persona } from '../src/game/characters/cast';
import type { ClassId, Season } from '../src/game/core/types';
import { CITIZENS } from '../src/game/data/characters/citizens';
import { CLASSES } from '../src/game/data/classes/classes';
import casting from '../src/game/data/employees/casting.json';
import { ub } from '../src/game/data/maps/city';
import { compileMap } from '../src/game/world/worldMap';

const out = document.getElementById('o')!;
const show = new URLSearchParams(location.search).get('show') ?? 'enemies';
const add = (c: HTMLCanvasElement, k = 3) => {
  c.style.width = `${c.width * k}px`;
  out.append(c);
};
const [what, id, season = 'autumn'] = show.split(':') as [string, string, Season];
if (what === 'enemies') Object.keys(ENEMY_ART).forEach((e) => add(enemyArt(e)));
if (what === 'people') {
  const all = [...Object.keys(casting).map((r) => persona(`role:${r}`)), ...Object.keys(CITIZENS).map(persona)];
  all.forEach((p) => { add(portrait(p.look, p.ghost), 2); add(walkSheet(p.look, p.ghost), 2); });
  (Object.keys(CLASSES) as ClassId[]).forEach((c, i) => (['idle', 'attack', 'cast', 'hurt'] as const).forEach((q) => add(battler(all[i].look, c, q), 2)));
}
if (what === 'props') {
  Object.keys(PROP_ART).forEach((p) => propArt(p, ['desk', 'deskGlass', 'execDesk', 'counter', 'counterKitchen', 'meetingTable', 'sofa', 'pingpong', 'stairsUp', 'stairsDown', 'gate', 'sealedDoor', 'busStop', 'stall', 'carousel', 'ovoo', 'throne', 'portal', 'screenWall', 'mural', 'orangeChest', 'bedGer', 'table'].includes(p) ? 2 : 1, 'autumn').frames.forEach((f) => add(f)));
  [0, 1, 2].forEach((v) => { add(treeArt(v, 'autumn')); add(treeArt(v, 'winter')); });
  [0, 1, 2, 3].forEach((v) => add(carArt(v, v % 2 === 0)));
}
if (what === 'buildings') {
  const seen = new Set<string>();
  ub.structures!.forEach((s) => { if (!seen.has(s.kind)) { seen.add(s.kind); add(structureArt(s.kind, s.w, s.h, (id as Season) || 'autumn').canvas, 2); } });
}
if (what === 'map') add(paintGround(compileMap(id), season), 1);
document.body.dataset.ready = '1';
