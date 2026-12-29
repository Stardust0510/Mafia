import Phaser from 'phaser';
import { VIEW_H, VIEW_W } from '../art/backdrops';
import { BattleScene } from './BattleScene';
import { WorldScene } from './WorldScene';

/** The canvas is always 384x216; the page scales it up, so pixels stay square and crisp. */
export function createPhaser(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW_W,
    height: VIEW_H,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#07060f',
    audio: { noAudio: true },
    banner: false,
    input: { keyboard: false, mouse: false, touch: false },
    scale: { mode: Phaser.Scale.NONE },
    scene: [WorldScene, BattleScene],
  });
}
