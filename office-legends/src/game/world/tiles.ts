/** Tile vocabulary: which tiles block, and the ASCII characters interiors are drawn with. */
export const TILE_CHARS: Record<string, string> = {
  ' ': 'void',
  '#': 'wall',
  '.': 'floor',
  ',': 'floor2',
  '=': 'carpet',
  '~': 'rwater',
  '^': 'spike',
  ':': 'path',
  W: 'window',
  '%': 'crack',
  '+': 'rune',
};

const SOLID = new Set(['void', 'wall', 'window', 'water', 'rwater', 'crack', 'cliff', 'tree']);

export function tileSolid(tile: string, winter: boolean): boolean {
  if (tile === 'ford') return !winter; // thin river sections freeze over
  return SOLID.has(tile);
}
