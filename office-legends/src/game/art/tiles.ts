import type { MapDef, Season } from '../core/types';
import type { CompiledMap } from '../world/worldMap';
import { CLOTH, LARCH, LEAF, RUIN, SNOW, STONE, WOOD, type Ramp } from './palette';
import { hash } from './sculpt';

export const T = 16;
type Ctx = CanvasRenderingContext2D;

const DIRT: Ramp = ['#4b3527', '#6b4e36', '#8c6b48', '#a98659', '#c6a676'];
const ASPHALT: Ramp = ['#2b2c38', '#3a3b48', '#484a58', '#5b5d6b', '#7c7e8a'];
const PAVE: Ramp = ['#6c6670', '#8a848a', '#a59f9f', '#bdb7b2', '#d6d0c6'];
const SAND: Ramp = ['#8a7350', '#ab9064', '#c8ad7c', '#dcc698', '#eedfba'];

export const GRASS: Record<Season, Ramp> = {
  summer: ['#2c5a2c', '#3f7a34', '#5a9a3e', '#7fb84e', '#a9d468'],
  autumn: ['#59592f', '#79793b', '#969248', '#b2a959', '#d0c47a'],
  winter: ['#9db2cf', '#b9cadf', '#d3dfeb', '#e8eff5', '#ffffff'],
  spring: ['#4d5b30', '#687a3a', '#879b4a', '#a4b961', '#c5d684'],
};
export const LEAVES: Record<Season, Ramp> = {
  summer: LEAF,
  autumn: LARCH,
  winter: SNOW,
  spring: ['#2f4a24', '#4b6d2e', '#76973e', '#a4c05a', '#cfe08a'],
};

interface Skin {
  wall: Ramp;
  top: string;
  floor: Ramp;
  floor2: Ramp;
  carpet: Ramp;
  style: 'boards' | 'tiles' | 'slabs' | 'carpet';
}
const SKINS: Record<MapDef['theme'], Skin> = {
  city: { wall: STONE, top: '#222', floor: PAVE, floor2: PAVE, carpet: CLOTH[2], style: 'tiles' },
  office: {
    wall: ['#8f7a68', '#b39e86', '#d6c3a5', '#eadbbf', '#f8eed8'],
    top: '#3b2c33',
    floor: ['#8a5f3e', '#a87850', '#c18f61', '#d3a677', '#e6c095'],
    floor2: ['#7f9a95', '#a5bdb5', '#c6d8cf', '#dbe8de', '#f0f7ee'],
    carpet: ['#27365c', '#334876', '#425b90', '#5a76a9', '#7f9ac4'],
    style: 'boards',
  },
  agency: {
    wall: ['#5b7488', '#8099a9', '#aec2cb', '#d0dee2', '#eef5f5'],
    top: '#1f2b3d',
    floor: ['#8797a6', '#a5b3be', '#bfcad1', '#d3dce0', '#e9eff0'],
    floor2: ['#a58763', '#c0a27a', '#d6bc94', '#e5d0ac', '#f2e3c8'],
    carpet: ['#3b2751', '#52376e', '#6d4d8b', '#8b6aa7', '#ae8fc6'],
    style: 'tiles',
  },
  cozy: {
    wall: ['#7a4233', '#a05e42', '#c78358', '#dfa677', '#f1c99c'],
    top: '#33201f',
    floor: ['#6a432c', '#87593a', '#a4714a', '#bb885c', '#d3a478'],
    floor2: PAVE,
    carpet: ['#6a1a2c', '#8f2632', '#b23c3e', '#cd5c50', '#e88a6c'],
    style: 'boards',
  },
  basement: {
    wall: ['#3d3a4c', '#55516a', '#6c6881', '#87839a', '#a5a2b4'],
    top: '#15121f',
    floor: ['#403c4a', '#524d5c', '#625c6b', '#726c7a', '#89838e'],
    floor2: PAVE,
    carpet: CLOTH[2],
    style: 'slabs',
  },
  ruin: {
    wall: RUIN,
    top: '#0e1226',
    floor: ['#26304f', '#34426a', '#435480', '#566a96', '#7489b0'],
    floor2: RUIN,
    carpet: ['#3a1020', '#5c1a2e', '#7e2a3c', '#a1454c', '#c66a60'],
    style: 'slabs',
  },
};

const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};
/** Speckled base coat in the middle three tones of a ramp. */
const speckle = (c: Ctx, x: number, y: number, r: Ramp, k = 0, amount = 0.16) => {
  px(c, x, y, T, T, r[2]);
  for (let j = 0; j < T; j += 2) {
    for (let i = 0; i < T; i += 2) {
      const n = hash(x + i, y + j, k);
      if (n < amount) px(c, x + i, y + j, 2, 1, r[1]);
      else if (n > 1 - amount) px(c, x + i, y + j, 2, 1, r[3]);
    }
  }
};

/** Paint a whole map's ground to one canvas. Each tile can see its neighbours, so edges blend. */
export function paintGround(m: CompiledMap, season: Season): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = m.w * T;
  cv.height = m.h * T;
  const c = cv.getContext('2d')!;
  const skin = SKINS[m.def.theme];
  const grass = GRASS[season];
  const at = (x: number, y: number) => m.tiles[Math.max(0, Math.min(m.h - 1, y))][Math.max(0, Math.min(m.w - 1, x))];
  const winter = season === 'winter';
  const green = (t: string) => ['grass', 'flowers', 'tree'].includes(t);
  const wall = (t: string) => ['wall', 'window', 'crack'].includes(t);

  const drawGrass = (x: number, y: number, tx: number, ty: number) => {
    speckle(c, x, y, grass, 0, winter ? 0.07 : 0.15);
    const n = hash(tx, ty, 5);
    if (n < 0.35) {
      const gx = x + 2 + Math.floor(n * 28);
      const gy = y + 4 + Math.floor(hash(tx, ty, 6) * 8);
      px(c, gx, gy, 1, 3, winter ? '#a08d5c' : grass[4]);
      px(c, gx + 2, gy + 1, 1, 2, grass[winter ? 1 : 0]);
      px(c, gx + 4, gy, 1, 3, winter ? '#a08d5c' : grass[3]);
    }
  };
  const floorTile = (x: number, y: number, tx: number, ty: number, r: Ramp, style: Skin['style']) => {
    px(c, x, y, T, T, r[2]);
    if (style === 'boards') {
      for (let j = 0; j < 4; j++) {
        const tone = hash(tx + (j % 2), ty * 4 + j, 9);
        px(c, x, y + j * 4, T, 4, r[tone < 0.3 ? 1 : tone > 0.75 ? 3 : 2]);
        px(c, x, y + j * 4 + 3, T, 1, r[1]);
        if (hash(tx, ty * 4 + j, 3) < 0.4) px(c, x + Math.floor(tone * 14), y + j * 4, 1, 4, r[0]);
        if (tone > 0.6) px(c, x + 3, y + j * 4 + 1, 6, 1, r[3]);
      }
    } else if (style === 'tiles') {
      px(c, x, y, T, T, (tx + ty) % 2 ? r[2] : r[3]);
      px(c, x, y, T, 1, r[4]);
      px(c, x, y, 1, T, r[4]);
      px(c, x, y + 15, T, 1, r[1]);
      px(c, x + 15, y, 1, T, r[1]);
    } else if (style === 'slabs') {
      speckle(c, x, y, r, 4, 0.12);
      const off = ty % 2 ? 8 : 0;
      px(c, x, y + 15, T, 1, r[0]);
      px(c, x + off, y, 1, T, r[0]);
      px(c, x, y, T, 1, r[3]);
      if (hash(tx, ty, 8) < 0.16) {
        px(c, x + 5, y + 5, 1, 4, r[0]);
        px(c, x + 6, y + 8, 3, 1, r[0]);
        px(c, x + 9, y + 9, 1, 3, r[0]);
      }
    } else {
      px(c, x, y, T, T, r[2]);
      for (let i = 0; i < 16; i += 2) for (let j = (i / 2) % 2; j < 16; j += 2) px(c, x + i, y + j, 1, 1, r[1]);
    }
  };

  for (let ty = 0; ty < m.h; ty++) {
    for (let tx = 0; tx < m.w; tx++) {
      const [x, y] = [tx * T, ty * T];
      const t = m.tiles[ty][tx];
      switch (t) {
        case 'grass':
        case 'tree':
          drawGrass(x, y, tx, ty);
          break;
        case 'flowers':
          drawGrass(x, y, tx, ty);
          if (season === 'summer' || season === 'spring')
            [
              [3, 4, '#f7e26b'],
              [10, 9, '#f2f2ff'],
              [6, 12, '#f39ab8'],
            ].forEach(([i, j, col]) => px(c, x + +i, y + +j, 2, 2, String(col)));
          if (season === 'autumn')
            [
              [3, 4],
              [10, 9],
              [6, 12],
            ].forEach(([i, j], k) => px(c, x + i, y + j, 3, 1, LARCH[3 - (k % 2)]));
          break;
        case 'dirt':
        case 'trail':
          speckle(
            c,
            x,
            y,
            winter
              ? ['#8f97ac', '#b1b9cb', '#cdd4e0', '#e0e6ed', '#f3f6f9']
              : season === 'spring'
                ? ['#36281f', '#523c2b', '#6f5338', '#87694a', '#a38660']
                : DIRT,
            1,
          );
          break;
        case 'sand':
          speckle(c, x, y, winter ? ['#8e99b3', '#b0bace', '#cfd7e3', '#e3e9f0', '#f6f9fb'] : SAND, 2);
          break;
        case 'road':
        case 'roadV':
        case 'zebra': {
          speckle(c, x, y, ASPHALT, 3, 0.09);
          const up = at(tx, ty - 1);
          const down = at(tx, ty + 1);
          const isRoad = (q: string) => ['road', 'zebra', 'roadV'].includes(q);
          if (t === 'road') {
            let h = 0;
            while (isRoad(at(tx, ty - h - 1)) && h < 5 && ty - h > 0) h++;
            let total = h + 1;
            while (isRoad(at(tx, ty + total - h)) && total < 7) total++;
            if (total <= 4 && h === total / 2) px(c, x, y - 1, T, 2, '#e8c95a');
            if (total === 4 && (h === 1 || h === 3) && tx % 2) px(c, x + 2, y, 10, 1, '#dfe1e6');
          }
          if (t === 'roadV' && at(tx - 1, ty) === 'roadV' && at(tx + 1, ty) !== 'roadV' && ty % 2)
            px(c, x - 1, y + 2, 1, 10, '#dfe1e6');
          if (t === 'zebra') for (let i = 1; i < 16; i += 5) px(c, x, y + i, T, 3, '#e4e5ea');
          if (!isRoad(up)) px(c, x, y, T, 1, ASPHALT[0]);
          if (!isRoad(down)) px(c, x, y + 15, T, 1, ASPHALT[0]);
          if (winter && hash(tx, ty, 11) < 0.25) px(c, x + 2, y + 6, 9, 2, '#8d93a5');
          break;
        }
        case 'walk':
        case 'plaza': {
          const r: Ramp = t === 'plaza' ? ['#75707e', '#96909a', '#b5aeb0', '#cbc5c1', '#e2dcd2'] : PAVE;
          px(c, x, y, T, T, r[(tx + ty) % 2 ? 2 : 3]);
          px(c, x, y + 15, T, 1, r[1]);
          px(c, x + 15, y, 1, T, r[1]);
          if (t === 'walk') {
            px(c, x, y + 7, T, 1, r[1]);
            px(c, x + (ty % 2 ? 7 : 3), y, 1, T, r[1]);
          } else px(c, x + 3, y + 3, 9, 9, r[(tx + ty) % 2 ? 3 : 2]);
          if (winter) {
            for (let i = 0; i < 6; i++)
              px(
                c,
                x + Math.floor(hash(tx, ty, 20 + i) * 14),
                y + Math.floor(hash(tx, ty, 30 + i) * 14),
                2 + (i % 3),
                1,
                '#f4f8fc',
              );
            if (green(at(tx, ty - 1))) px(c, x, y, T, 3, '#f4f8fc');
          }
          break;
        }
        case 'water':
        case 'ford': {
          const frozen = winter;
          if (frozen) {
            const r: Ramp =
              t === 'ford'
                ? ['#8fb9d4', '#abcde0', '#c4deea', '#dcedf3', '#ffffff']
                : ['#2b567f', '#3a6e98', '#5389af', '#7eaeca', '#b9dcea'];
            speckle(c, x, y, r, 7, 0.08);
            if (hash(tx, ty, 12) < 0.4) {
              c.strokeStyle = r[4];
              c.beginPath();
              c.moveTo(x + 2.5, y + 12.5);
              c.lineTo(x + 7.5, y + 6.5);
              c.lineTo(x + 13.5, y + 4.5);
              c.stroke();
            }
          } else {
            const r: Ramp =
              t === 'ford'
                ? ['#3b7a9a', '#4d90ad', '#69a9c0', '#8cc3d3', '#c3e4ea']
                : ['#1d4a78', '#29608f', '#3a79a8', '#5b99c1', '#9ccbe0'];
            speckle(c, x, y, r, 7, 0.12);
            const n = Math.floor(hash(tx, ty, 13) * 9);
            px(c, x + n, y + 4, 6, 1, r[4]);
            px(c, x + ((n + 6) % 10), y + 11, 4, 1, r[3]);
          }
          if (!['water', 'ford', 'bridge'].includes(at(tx, ty - 1))) {
            px(c, x, y, T, 3, winter ? '#8a9cba' : '#6d5a40');
            px(c, x, y + 3, T, 1, '#ffffff66');
          }
          break;
        }
        case 'bridge':
          px(c, x, y, T, T, PAVE[2]);
          for (let j = 0; j < 16; j += 4) px(c, x, y + j, T, 1, PAVE[1]);
          if (at(tx - 1, ty) !== 'bridge') {
            px(c, x, y, 3, T, STONE[3]);
            px(c, x + 3, y, 1, T, STONE[0]);
            px(c, x, y + 6, 3, 3, STONE[4]);
          }
          if (at(tx + 1, ty) !== 'bridge') {
            px(c, x + 13, y, 3, T, STONE[3]);
            px(c, x + 12, y, 1, T, STONE[0]);
            px(c, x + 13, y + 6, 3, 3, STONE[4]);
          }
          break;
        case 'steps':
          for (let j = 0; j < 4; j++) {
            px(c, x, y + j * 4, T, 4, PAVE[3]);
            px(c, x, y + j * 4 + 3, T, 1, PAVE[0]);
            px(c, x, y + j * 4, T, 1, winter ? '#ffffff' : PAVE[4]);
          }
          break;
        case 'cliff':
          speckle(c, x, y, STONE, 9, 0.25);
          if (at(tx, ty - 1) !== 'cliff') px(c, x, y, T, 3, grass[3]);
          for (let i = 0; i < 4; i++) px(c, x + i * 4 + 1, y + 5 + Math.floor(hash(tx, i, 2) * 5), 2, 5, STONE[1]);
          break;
        case 'void':
          px(c, x, y, T, T, '#07060f');
          break;
        case 'wall':
        case 'window':
        case 'crack': {
          const below = at(tx, ty + 1);
          if (ty + 1 < m.h && !wall(below) && below !== 'void') {
            const r = skin.wall;
            px(c, x, y, T, T, r[2]);
            if (m.def.theme === 'ruin' || m.def.theme === 'basement') {
              for (let j = 0; j < 2; j++) {
                px(c, x, y + j * 8, T, 1, r[3]);
                px(c, x, y + j * 8 + 7, T, 1, r[0]);
                px(c, x + ((tx + j) % 2 ? 4 : 11), y + j * 8, 1, 8, r[0]);
                if (hash(tx, ty * 2 + j, 1) < 0.4) px(c, x + 6, y + j * 8 + 3, 3, 1, r[1]);
              }
            } else {
              px(c, x, y, T, 9, r[3]);
              px(c, x, y + 9, T, 1, r[1]);
              px(c, x, y + 10, T, 5, m.def.theme === 'agency' ? r[2] : WOOD[3]);
              px(c, x + 7, y + 10, 1, 5, m.def.theme === 'agency' ? r[1] : WOOD[2]);
              px(c, x, y + 15, T, 1, r[0]);
            }
            if (t === 'window') {
              px(c, x + 2, y + 1, 12, 9, '#3a3340');
              px(c, x + 3, y + 2, 10, 7, winter ? '#c9dcef' : '#8fc7e6');
              px(c, x + 3, y + 2, 10, 2, winter ? '#e6f0f8' : '#c9e8f4');
              px(c, x + 8, y + 2, 1, 7, '#3a3340');
              px(c, x + 4, y + 5, 2, 3, '#ffffff88');
            }
          } else {
            px(c, x, y, T, T, skin.top);
            if (!wall(at(tx, ty - 1))) px(c, x, y, T, 1, skin.wall[1]);
            if (!wall(at(tx - 1, ty)) && at(tx - 1, ty) !== 'void') px(c, x, y, 1, T, skin.wall[1]);
            if (!wall(at(tx + 1, ty)) && at(tx + 1, ty) !== 'void') px(c, x + 15, y, 1, T, skin.wall[1]);
          }
          break;
        }
        case 'floor2':
          floorTile(x, y, tx, ty, skin.floor2, m.def.theme === 'agency' ? 'boards' : 'tiles');
          break;
        case 'carpet': {
          floorTile(x, y, tx, ty, skin.carpet, 'carpet');
          const edge = (q: string) => q !== 'carpet';
          if (edge(at(tx - 1, ty))) px(c, x + 1, y, 1, T, skin.carpet[4]);
          if (edge(at(tx + 1, ty))) px(c, x + 14, y, 1, T, skin.carpet[4]);
          if (edge(at(tx, ty - 1))) px(c, x, y + 1, T, 1, skin.carpet[4]);
          if (edge(at(tx, ty + 1))) px(c, x, y + 14, T, 1, skin.carpet[4]);
          break;
        }
        case 'path':
          floorTile(x, y, tx, ty, ['#4c5a86', '#6073a0', '#7a8fb8', '#99accd', '#c0cfe4'], 'tiles');
          break;
        case 'rwater':
          speckle(c, x, y, ['#0c1c3c', '#122a55', '#1a3a70', '#2b5590', '#6fb7dc'], 7, 0.1);
          px(c, x + Math.floor(hash(tx, ty, 2) * 9), y + 6, 5, 1, '#4f8fc0');
          if (at(tx, ty - 1) !== 'rwater') px(c, x, y, T, 3, skin.floor[0]);
          break;
        case 'spike':
          floorTile(x, y, tx, ty, skin.floor, 'slabs');
          for (const [i, j] of [
            [3, 3],
            [10, 3],
            [3, 10],
            [10, 10],
          ]) {
            px(c, x + i, y + j + 3, 4, 1, '#0e1226');
            px(c, x + i + 1, y + j, 1, 3, '#e4eef2');
            px(c, x + i + 2, y + j + 1, 1, 2, '#6b7a96');
          }
          break;
        default:
          floorTile(x, y, tx, ty, skin.floor, skin.style);
      }
      // Walls and buildings cast a short shadow on the floor below them.
      if (!wall(t) && t !== 'void' && wall(at(tx, ty - 1)) && ty > 0) px(c, x, y, T, 3, '#0a081640');
    }
  }
  // Soft, broken edge where grass meets anything harder.
  for (let ty = 0; ty < m.h; ty++)
    for (let tx = 0; tx < m.w; tx++) {
      if (!green(m.tiles[ty][tx])) continue;
      const [x, y] = [tx * T, ty * T];
      const soft = (q: string) =>
        !green(q) && !['road', 'roadV', 'zebra', 'water', 'ford', 'bridge', 'cliff'].includes(q);
      for (let i = 0; i < 16; i += 2) {
        const n = Math.floor(hash(tx * 16 + i, ty, 14) * 4);
        if (soft(at(tx, ty + 1)) && ty + 1 < m.h) px(c, x + i, y + 16, 2, n, grass[1]);
        if (soft(at(tx, ty - 1)) && ty > 0) px(c, x + i, y - n, 2, n, grass[3]);
        if (soft(at(tx + 1, ty)) && tx + 1 < m.w) px(c, x + 16, y + i, n, 2, grass[2]);
        if (soft(at(tx - 1, ty)) && tx > 0) px(c, x - n, y + i, n, 2, grass[2]);
      }
    }
  return cv;
}
