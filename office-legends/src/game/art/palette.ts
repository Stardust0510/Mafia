/** Every colour in the game comes from these five-step ramps (dark to light), which keeps the art consistent. */
export type Ramp = readonly [string, string, string, string, string];

export const INK = '#17121f';

export const CLOTH: Ramp[] = [
  ['#171a35', '#262d57', '#38437a', '#5262a0', '#7f92c6'], // 0 navy
  ['#0f2f35', '#17494f', '#22696b', '#3a918a', '#74bfae'], // 1 teal
  ['#3a1020', '#6a1a2c', '#a02c38', '#cf4f48', '#ee8a6c'], // 2 crimson
  ['#15291f', '#23442f', '#386640', '#5c8d52', '#92b877'], // 3 forest
  ['#4a2a14', '#7d4a1c', '#b87526', '#e2a63d', '#f8d776'], // 4 gold
  ['#5a5062', '#8a8090', '#b9b0b5', '#ded8d2', '#faf6ec'], // 5 ivory
  ['#202c3c', '#34485e', '#4f6c86', '#7797ae', '#aecad6'], // 6 steel
  ['#251537', '#402559', '#633b80', '#8d5fa8', '#bf96cf'], // 7 plum
];
export const HAIR: Ramp[] = [
  ['#0c0a14', '#191624', '#2a2538', '#403a54', '#5f5878'], // 0 black
  ['#1c100d', '#322019', '#4d3225', '#6d4a34', '#92694a'], // 1 dark brown
  ['#2d150d', '#4e2616', '#783e20', '#a35c2f', '#cb854c'], // 2 chestnut
  ['#3a0f12', '#63191a', '#912c24', '#bd4a32', '#e07a50'], // 3 auburn
  ['#6b6675', '#918c98', '#b7b3ba', '#d8d5d6', '#f7f4ee'], // 4 white
  ['#1f1f29', '#363742', '#53545f', '#777983', '#a3a5ab'], // 5 grey
];
export const SKIN: Ramp[] = [
  ['#8a4a3c', '#bf7759', '#e8a883', '#f8cba6', '#ffe4c8'],
  ['#6e3a2c', '#a4603f', '#d08f62', '#e9b486', '#f9d5ac'],
  ['#4f2a22', '#7f4a32', '#ad7048', '#cd9566', '#e8bb8c'],
  ['#31507a', '#4d79a6', '#7aa9cc', '#aed4e6', '#e6fbff'], // spirits
];
export const STEEL: Ramp = ['#23283a', '#424c66', '#6b7a96', '#9fb0c4', '#e4eef2'];
export const GOLD: Ramp = ['#4d2b12', '#8a5419', '#c98b28', '#f0c24d', '#fff0a6'];
export const WOOD: Ramp = ['#2b1711', '#4a2a1c', '#70432a', '#99643e', '#c08d5c'];
export const STONE: Ramp = ['#22253a', '#383d57', '#555c78', '#7a839c', '#abb4c4'];
export const RUIN: Ramp = ['#1a2340', '#2b3a61', '#435686', '#6a80ab', '#a5bad2'];
export const PAPER: Ramp = ['#7c6a55', '#b09c7e', '#d9c9a6', '#f0e5c9', '#fffbee'];
export const LEAF: Ramp = ['#14301f', '#22502c', '#3a7738', '#66a046', '#a4c963'];
export const LARCH: Ramp = ['#4b2a12', '#82490f', '#bd7517', '#e8a62c', '#ffd769'];
export const SNOW: Ramp = ['#7083ac', '#97abca', '#bfd0e2', '#e0eaf2', '#ffffff'];
export const ICE: Ramp = ['#21456f', '#3b74a4', '#66a7cc', '#a2d6e8', '#e8fbff'];
export const EMBER: Ramp = ['#4d0f1a', '#98231c', '#de5722', '#fa9f35', '#fff0a0'];
export const VOID: Ramp = ['#0b0716', '#1a1030', '#30204f', '#513a78', '#8465a8'];
export const SLIME: Ramp = ['#0d3b34', '#15614c', '#269065', '#55c47e', '#b8f2ad'];
export const FUR: Ramp = ['#22232d', '#3d3f4b', '#62646f', '#8f9097', '#c6c5c4'];

export const ELEMENT_COLOR: Record<string, string> = {
  none: '#fff8e0',
  fire: '#ff8a3c',
  water: '#4aa8e8',
  wind: '#9be8b0',
  earth: '#c99a58',
  lightning: '#ffe45c',
  ice: '#a8ecff',
  light: '#fff6b8',
  dark: '#a06ad8',
};
