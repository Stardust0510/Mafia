import Phaser from 'phaser';
import { game, type WorldView } from '../../app/game';
import { input } from '../../app/input';
import { PARTICLE, VIEW_H, VIEW_W } from '../art/backdrops';
import { carArt, propArt, treeArt } from '../art/props';
import { hash } from '../art/sculpt';
import { structureArt } from '../art/structures';
import { paintGround, T } from '../art/tiles';
import { audio } from '../audio/audio';
import { persona } from '../characters/cast';
import { test } from '../core/conditions';
import type { FxName, GameEvent } from '../core/session';
import type { Dir, GameState } from '../core/types';
import { blockPos, compileMap, DELTA, type CompiledMap } from '../world/worldMap';
import { dot, glow, lookOf, tex, walker } from './textures';

const ROW: Record<Dir, number> = { down: 0, left: 1, right: 2, up: 3 };
const WALK_MS = 170;
const RUN_MS = 100;
const NPC_MS = 420;
/** Traffic light cycle: cars first, then people. */
const CYCLE = 11000;
const CARS_GO = 6500;

const footX = (x: number) => x * T + 8;
const footY = (y: number) => (y + 1) * T - 1;

class Walker {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  private t = 1;
  private dur = 1;
  private from = [0, 0];
  private to = [0, 0];
  private stride = 0;
  constructor(
    scene: Phaser.Scene,
    key: string,
    public tx: number,
    public ty: number,
    public dir: Dir,
  ) {
    this.shadow = scene.add
      .image(
        0,
        0,
        dot(scene, 'shadow', 12, 5, (c) => {
          c.fillStyle = '#0b0716';
          c.fillRect(2, 0, 8, 5);
          c.fillRect(0, 1, 12, 3);
        }),
      )
      .setAlpha(0.3)
      .setDepth(-50);
    this.sprite = scene.add.image(0, 0, key, 0).setOrigin(0.5, 1);
    this.place(tx, ty);
  }
  get moving() {
    return this.t < 1;
  }
  place(x: number, y: number) {
    [this.tx, this.ty] = [x, y];
    this.from = this.to = [footX(x), footY(y)];
    this.t = 1;
    this.draw(0);
  }
  go(x: number, y: number, dir: Dir, ms: number) {
    this.dir = dir;
    if (x === this.tx && y === this.ty) return this.draw(0);
    this.from = [this.sprite.x, this.sprite.y];
    this.to = [footX(x), footY(y)];
    [this.tx, this.ty] = [x, y];
    this.t = 0;
    this.dur = ms;
  }
  face(dir: Dir) {
    this.dir = dir;
    this.draw(0);
  }
  /** Returns leftover milliseconds once the step is done. */
  update(ms: number): number {
    if (this.t >= 1) return ms;
    this.t += ms / this.dur;
    const over = Math.max(0, (this.t - 1) * this.dur);
    this.t = Math.min(1, this.t);
    this.stride += ms / this.dur;
    // Frames 1 and 2 are the two strides; 0 is standing.
    this.draw(this.t >= 1 ? 0 : (this.stride % 2 < 1 ? 1 : 2) * (this.t < 0.75 ? 1 : 0));
    return over;
  }
  private draw(frame: number) {
    const x = this.from[0] + (this.to[0] - this.from[0]) * this.t;
    const y = this.from[1] + (this.to[1] - this.from[1]) * this.t;
    this.sprite
      .setPosition(x, y)
      .setDepth(y)
      .setFrame(ROW[this.dir] * 3 + frame);
    this.shadow.setPosition(x, y - 1);
  }
  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }
  setVisible(v: boolean) {
    this.sprite.setVisible(v);
    this.shadow.setVisible(v);
  }
  get x() {
    return this.sprite.x;
  }
  get y() {
    return this.sprite.y;
  }
}

interface Car {
  img: Phaser.GameObjects.Image;
  v: number;
  w: number;
}

export class WorldScene extends Phaser.Scene implements WorldView {
  private map!: CompiledMap;
  private built = '';
  private hero: Walker | null = null;
  private followers: Walker[] = [];
  private trail: [number, number, Dir][] = [];
  private npcs = new Map<string, Walker>();
  /** Things that come and go with the story, keyed so only differences are redrawn. */
  private things = new Map<string, Phaser.GameObjects.Image[]>();
  private statics: Phaser.GameObjects.GameObject[] = [];
  private animated: { img: Phaser.GameObjects.Image; keys: string[]; ms: number }[] = [];
  private signals: { img: Phaser.GameObjects.Image; keys: string[] }[] = [];
  private glows: { x: number; y: number; r: number }[] = [];
  private lanes: { y: number; dir: 'left' | 'right'; speed: number; cars: Car[]; stops: number[] }[] = [];
  private night: Phaser.GameObjects.RenderTexture | null = null;
  private weather: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private prompt!: Phaser.GameObjects.Image;
  private bumpUntil = 0;
  private clock = 0;
  private steps = 0;

  constructor() {
    super('world');
  }

  create() {
    this.prompt = this.add
      .image(
        0,
        0,
        dot(this, 'prompt', 11, 11, (c) => {
          c.fillStyle = '#17121f';
          c.fillRect(1, 0, 9, 9);
          c.fillRect(0, 1, 11, 7);
          c.fillRect(4, 9, 3, 2);
          c.fillStyle = '#fffbee';
          c.fillRect(1, 1, 9, 7);
          c.fillRect(5, 8, 1, 2);
          c.fillStyle = '#8e2c3a';
          [2, 5, 8].forEach((x) => c.fillRect(x, 4, 1, 2));
        }),
      )
      .setDepth(9e5)
      .setVisible(false);
    this.scene.launch('battle');
    game.world = this;
    this.events.once('shutdown', () => (game.world = null));
  }

  private get state() {
    return game.session?.getState() as GameState | undefined;
  }

  // ---- Building ------------------------------------------------------------------------------------------------

  async changeMap() {
    const cam = this.cameras.main;
    if (this.built) await this.fade(1, 220);
    this.build();
    cam.setAlpha(0);
    await this.fade(0, 260);
  }

  private fade(to: 0 | 1, ms: number) {
    return new Promise<void>((ok) => {
      this.tweens.add({ targets: this.cameras.main, alpha: to ? 0 : 1, duration: ms, onComplete: () => ok() });
      // Never hang the game on a hidden tab.
      setTimeout(ok, ms + 400);
    });
  }

  private clear() {
    this.statics.forEach((o) => o.destroy());
    this.statics = [];
    this.things.forEach((l) => l.forEach((o) => o.destroy()));
    this.things.clear();
    this.npcs.forEach((n) => n.destroy());
    this.npcs.clear();
    this.followers.forEach((f) => f.destroy());
    this.followers = [];
    this.hero?.destroy();
    this.hero = null;
    this.animated = [];
    this.signals = [];
    this.glows = [];
    this.lanes = [];
    this.night?.destroy();
    this.night = null;
    this.weather?.destroy();
    this.weather = null;
  }

  private build() {
    const s = this.state;
    if (!s) return;
    this.clear();
    const m = (this.map = compileMap(s.map));
    const old = this.built;
    this.built = `ground:${s.map}:${s.season}`;
    if (old && old !== this.built && this.textures.exists(old)) this.textures.remove(old);
    this.statics.push(
      this.add
        .image(
          0,
          0,
          tex(this, this.built, () => paintGround(m, s.season)),
        )
        .setOrigin(0)
        .setDepth(-10000),
    );
    for (const b of m.def.structures ?? []) {
      const { canvas, oy } = structureArt(b.kind, b.w, b.h, s.season);
      const key = tex(this, `st:${b.kind}:${b.w}x${b.h}:${s.season}`, () => canvas);
      const img = this.add
        .image(b.x * T, b.y * T - oy, key)
        .setOrigin(0)
        .setDepth((b.y + b.h) * T - 2);
      this.statics.push(img);
    }
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++)
        if (m.tiles[y][x] === 'tree') {
          const v = Math.floor(hash(x, y, 7) * 3);
          this.statics.push(
            this.add
              .image(
                footX(x) + Math.round(hash(x, y, 8) * 4 - 2),
                (y + 1) * T,
                tex(this, `tree:${v}:${s.season}`, () => treeArt(v, s.season)),
              )
              .setOrigin(0.5, 1)
              .setDepth((y + 1) * T - 3),
          );
        }
    this.syncThings();
    this.syncNpcs();
    this.hero = new Walker(this, walker(this, s.hero.look), s.x, s.y, s.dir);
    this.trail = [];
    this.syncParty();
    this.setupTraffic();
    this.setupAir();
    this.setupCamera();
  }

  private setupCamera() {
    const cam = this.cameras.main;
    const w = this.map.w * T;
    const h = this.map.h * T;
    // Indoors, leave room above the north wall so the status windows never sit on top of the action.
    const top = this.map.def.outdoors ? 0 : 44;
    const y = Math.min(-top, (h - VIEW_H) / 2);
    cam.setBounds(Math.min(0, (w - VIEW_W) / 2), y, Math.max(w, VIEW_W), Math.max(h - y, VIEW_H));
    this.follow();
  }

  private follow() {
    if (this.hero) this.cameras.main.centerOn(Math.round(this.hero.x), Math.round(this.hero.y - 8));
  }

  /** Props, chests, blocks and plates. */
  private syncThings() {
    const s = this.state!;
    const d = this.map.def;
    const want = new Map<string, { kind: string; x: number; y: number; w: number; h: number }>();
    d.props?.forEach((p, i) => {
      if (test(s, p.if)) want.set(`p${i}:${p.kind}`, { kind: p.kind, x: p.x, y: p.y, w: p.w ?? 1, h: p.h ?? 1 });
    });
    d.chests?.forEach((c) => {
      if (!c.hidden && test(s, c.if))
        want.set(`c${c.id}:${!!s.flags[`chest:${c.id}`]}`, {
          kind: s.flags[`chest:${c.id}`] ? 'chestOpen' : 'chest',
          x: c.x,
          y: c.y,
          w: 1,
          h: 1,
        });
    });
    d.plates?.forEach((p, i) => want.set(`plate${i}`, { kind: 'plate', x: p.x, y: p.y, w: 1, h: 1 }));
    for (const [k, imgs] of this.things)
      if (!want.has(k)) {
        imgs.forEach((i) => i.destroy());
        this.animated = this.animated.filter((a) => !imgs.includes(a.img));
        this.things.delete(k);
      }
    for (const [k, p] of want) if (!this.things.has(k)) this.things.set(k, [this.addProp(p.kind, p.x, p.y, p.w, p.h)]);
    for (const b of blockPos(s, this.map))
      if (!this.things.has(`b${b.id}`)) this.things.set(`b${b.id}`, [this.addProp('block', b.pos[0], b.pos[1], 1, 1)]);
    this.glows = [];
    const LIGHTS: Record<string, number> = {
      brazier: 46,
      lampStone: 40,
      stove: 40,
      portal: 44,
      lamp: 34,
      classStone: 30,
      lectern: 26,
      monitor: 20,
    };
    for (const p of want.values())
      if (LIGHTS[p.kind]) this.glows.push({ x: (p.x + p.w / 2) * T, y: p.y * T, r: LIGHTS[p.kind] });
  }

  private addProp(kind: string, x: number, y: number, w: number, h: number) {
    const season = this.state!.season;
    if (kind === 'marker') {
      const keys = [0, 1, 2, 3].map((f) =>
        dot(this, `spark${f}`, 9, 9, (c) => {
          c.fillStyle = f === 1 ? '#fffbee' : '#ffe48a';
          const r = [1, 3, 4, 2][f];
          c.fillRect(4 - r, 4, r * 2 + 1, 1);
          c.fillRect(4, 4 - r, 1, r * 2 + 1);
          if (f % 2) c.fillRect(3, 3, 3, 3);
        }),
      );
      const img = this.add.image((x + w / 2) * T, y * T + 8, keys[0]).setDepth(-40);
      this.animated.push({ img, keys, ms: 220 });
      return img;
    }
    const built = propArt(kind, w, season);
    const keys = built.frames.map((c, f) => tex(this, `prop:${kind}:${w}:${season}:${f}`, () => c));
    const img = this.add.image(x * T - 2, (y + h) * T - built.frames[0].height + 2, keys[0]).setOrigin(0);
    // The two large bosses are drawn from battle art, wider than their footprint.
    if (kind === 'registrar' || kind === 'sentinel') img.setX((x + w / 2) * T - img.width / 2);
    img.setDepth(built.flat ? -4000 + y : (y + h) * T - 2);
    if (kind === 'signal') this.signals.push({ img, keys });
    else if (keys.length > 1) this.animated.push({ img, keys, ms: kind === 'printer' ? 420 : 170 });
    return img;
  }

  private syncNpcs() {
    const list = game.session!.getView().npcs;
    const keys = new Set(list.map((n) => n.key));
    for (const [k, w] of this.npcs)
      if (!keys.has(k)) {
        w.destroy();
        this.npcs.delete(k);
      }
    for (const n of list)
      if (!this.npcs.has(n.key)) {
        const p = persona(n.def.who);
        this.npcs.set(n.key, new Walker(this, walker(this, p.look, p.ghost), n.x, n.y, n.dir));
      }
  }

  private syncParty() {
    const s = this.state!;
    const ids = s.party.filter((id) => id !== 'hero');
    const keys = ids.map((id) => {
      const l = lookOf(s, id);
      return walker(this, l.look, l.ghost);
    });
    if (keys.join() === this.followers.map((f) => f.sprite.texture.key).join()) return;
    this.followers.forEach((f) => f.destroy());
    this.followers = keys.map((k, i) => {
      const [x, y, dir] = this.trail[i] ?? [s.x, s.y, s.dir];
      const w = new Walker(this, k, x, y, dir);
      w.setVisible(!(x === s.x && y === s.y));
      return w;
    });
  }

  // ---- Air: weather, darkness ----------------------------------------------------------------------------------

  private setupAir() {
    const s = this.state!;
    const d = this.map.def;
    if (d.dark || (!d.outdoors && d.theme === 'basement')) {
      this.night = this.add.renderTexture(0, 0, VIEW_W, VIEW_H).setOrigin(0).setScrollFactor(0).setDepth(8e5);
    }
    const px = (name: string, w: number, h: number) =>
      dot(this, `px:${name}`, w, h, (c) => {
        c.fillStyle = PARTICLE[name];
        c.fillRect(0, 0, w, h);
      });
    const add = (key: string, cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig) =>
      (this.weather = this.add
        .particles(0, 0, key, { x: { min: -80, max: VIEW_W + 80 }, y: -6, ...cfg })
        .setScrollFactor(0)
        .setDepth(8.5e5));
    if (d.outdoors) {
      if (s.season === 'winter')
        add(px('snow', 2, 2), {
          lifespan: 6000,
          speedY: { min: 28, max: 58 },
          speedX: { min: -26, max: 4 },
          scale: { min: 0.5, max: 1 },
          frequency: 34,
          advance: 6000,
        });
      if (s.season === 'autumn')
        add(px('leaf', 3, 2), {
          lifespan: 8000,
          speedY: { min: 18, max: 34 },
          speedX: { min: -46, max: -12 },
          rotate: { start: 0, end: 360 },
          frequency: 420,
          advance: 8000,
        });
      if (s.season === 'spring')
        add(px('petal', 2, 2), {
          lifespan: 8000,
          speedY: { min: 14, max: 26 },
          speedX: { min: 10, max: 44 },
          frequency: 260,
          advance: 8000,
        });
      if (s.season === 'summer')
        add(px('grass', 1, 1), {
          lifespan: 6000,
          speedY: { min: 10, max: 18 },
          speedX: { min: -8, max: 8 },
          frequency: 500,
          advance: 6000,
        });
    } else if (d.dark) {
      add(px('dust', 1, 1), {
        y: { min: 0, max: VIEW_H },
        lifespan: 5000,
        speedY: { min: -7, max: -2 },
        speedX: { min: -4, max: 4 },
        alpha: { start: 0.7, end: 0 },
        frequency: 120,
        advance: 5000,
      });
    }
  }

  private drawNight() {
    if (!this.night || !this.hero) return;
    const cam = this.cameras.main;
    const flicker = 1 + Math.sin(this.clock / 130) * 0.015 + Math.sin(this.clock / 57) * 0.01;
    this.night.clear().fill(0x060416, Math.min(0.88, (this.map.def.dark ?? 0.2) * 1.5));
    const put = (x: number, y: number, r: number) => {
      const sx = x - cam.scrollX;
      const sy = y - cam.scrollY;
      if (sx < -r || sy < -r || sx > VIEW_W + r || sy > VIEW_H + r) return;
      const R = Math.round(r * flicker);
      const g = this.make.image({ key: glow(this, r), add: false }).setDisplaySize(R * 2, R * 2);
      this.night!.erase(g, sx, sy);
      g.destroy();
    };
    put(this.hero.x, this.hero.y - 10, 68);
    this.glows.forEach((l) => put(l.x, l.y, l.r));
  }

  // ---- Traffic -------------------------------------------------------------------------------------------------

  private setupTraffic() {
    const w = this.map.w * T;
    for (const t of this.map.def.traffic ?? []) {
      const stops: number[] = [];
      for (let x = 0; x < this.map.w; x++) {
        const here = this.map.tiles[t.y][x] === 'zebra';
        const prev = this.map.tiles[t.y][t.dir === 'right' ? x - 1 : x + 1] === 'zebra';
        if (here && !prev) stops.push(t.dir === 'right' ? x * T - 3 : (x + 1) * T + 3);
      }
      const cars = Array.from({ length: t.count }, (_, i): Car => {
        const kind = Math.floor(hash(i, t.y, 3) * 4);
        const key = tex(this, `car:${kind}:${t.dir}`, () => carArt(kind, t.dir === 'right'));
        const img = this.add
          .image((i + hash(i, t.y) * 0.6) * (w / t.count), (t.y + 1) * T, key)
          .setOrigin(0.5, 1)
          .setDepth((t.y + 1) * T - 1);
        this.statics.push(img);
        return { img, v: t.speed, w: img.width };
      });
      this.lanes.push({ y: t.y, dir: t.dir, speed: t.speed, cars, stops });
    }
  }

  private carsGo = () => this.clock % CYCLE < CARS_GO;

  private updateTraffic(ms: number) {
    const go = this.carsGo();
    this.signals.forEach((s) => s.img.setTexture(s.keys[go ? 0 : 1]));
    const w = this.map.w * T;
    for (const l of this.lanes) {
      const sgn = l.dir === 'right' ? 1 : -1;
      const people = [this.hero!, ...this.followers].filter(
        (p) => p.sprite.visible && Math.abs(p.y - (l.y + 1) * T) < 13,
      );
      for (const c of l.cars) {
        const nose = c.img.x + (sgn * c.w) / 2;
        let room = 999;
        const ahead = (x: number) => (x - nose) * sgn;
        for (const o of l.cars)
          if (o !== c) {
            const gap = ahead(o.img.x - (sgn * o.w) / 2);
            if (gap > -8) room = Math.min(room, gap - 5);
          }
        for (const p of people) if (ahead(p.x) > -4) room = Math.min(room, ahead(p.x) - 12);
        // Amber: only cars that still have space to stop do so.
        if (!go) for (const x of l.stops) if (ahead(x) > -3) room = Math.min(room, ahead(x));
        const want = room < 2 ? 0 : Math.min(l.speed, room * 1.6);
        c.v += (want - c.v) * Math.min(1, ms / (want < c.v ? 90 : 500));
        if (room < 1) c.v = 0;
        c.img.x += (sgn * c.v * ms) / 1000;
        if (sgn > 0 && c.img.x > w + 60) c.img.x = -60;
        if (sgn < 0 && c.img.x < -60) c.img.x = w + 60;
      }
    }
  }

  /** Cars are scenery, not rules: the hero just waits instead of walking into one. */
  private carAt(x: number, y: number): boolean {
    return this.lanes.some((l) => l.y === y && l.cars.some((c) => Math.abs(c.img.x - footX(x)) < c.w / 2 + 5));
  }

  // ---- Every frame ---------------------------------------------------------------------------------------------

  update(_: number, delta: number) {
    const s = this.state;
    if (!s || !this.hero) return;
    const ms = Math.min(delta, 60);
    this.clock += ms;
    const ui = game.get();
    const view = game.session!.getView();
    const live = ui.screen === 'game' && !ui.menu && !ui.busy && !ui.ending;
    if (live) game.dispatch({ type: 'tick', ms });
    this.npcs.forEach((n) => n.update(ms));
    this.followers.forEach((f) => f.update(ms));
    this.hero.update(ms);
    if (live && view.mode === 'world' && !this.hero.moving) this.walk(s);
    if (this.lanes.length) this.updateTraffic(ms);
    for (const a of this.animated)
      a.img.setTexture(a.keys[Math.floor((this.clock + a.img.x * 7) / a.ms) % a.keys.length]);
    this.follow();
    this.drawNight();
    const p = live && !this.hero.moving ? game.session!.peek() : null;
    this.prompt.setVisible(!!p);
    if (p)
      this.prompt.setPosition(footX(p.x), p.y * T - (p.verb === 'Talk' ? 14 : 8) - (Math.floor(this.clock / 350) % 2));
  }

  private walk(s: GameState) {
    const dir = input.direction();
    if (!dir) return;
    const [dx, dy] = DELTA[dir];
    if (this.carAt(s.x + dx, s.y + dy) && !this.carAt(s.x, s.y)) return this.hero!.face(dir);
    if (this.clock < this.bumpUntil && this.hero!.dir === dir) return;
    game.dispatch({ type: 'move', dir });
  }

  // ---- Events --------------------------------------------------------------------------------------------------

  onEvent(e: GameEvent) {
    const s = this.state;
    if (!s || !this.hero) return;
    const onMap = this.built.startsWith(`ground:${s.map}:`);
    switch (e.t) {
      case 'moved': {
        const ms = input.isHeld('run') !== game.get().settings.alwaysRun ? RUN_MS : WALK_MS;
        this.trail.unshift([this.hero.tx, this.hero.ty, e.dir]);
        this.trail.length = Math.min(this.trail.length, 5);
        this.hero.go(e.x, e.y, e.dir, ms);
        this.followers.forEach((f, i) => {
          const at = this.trail[i];
          if (!at) return;
          f.setVisible(true);
          const from = this.trail[i + 1];
          const d = from
            ? at[0] > from[0]
              ? 'right'
              : at[0] < from[0]
                ? 'left'
                : at[1] > from[1]
                  ? 'down'
                  : at[1] < from[1]
                    ? 'up'
                    : at[2]
            : at[2];
          f.go(at[0], at[1], d, ms);
        });
        if (++this.steps % 2 === 0) audio.sfx('step');
        break;
      }
      case 'bumped':
        this.hero.face(e.dir);
        this.bumpUntil = this.clock + 240;
        break;
      case 'pushed': {
        const img = this.things.get(`b${e.id}`)?.[0];
        if (!img) break;
        audio.sfx('earth');
        this.tweens.add({ targets: img, x: e.x * T - 2, y: (e.y + 1) * T - img.height + 2, duration: WALK_MS });
        img.setDepth((e.y + 1) * T - 2);
        break;
      }
      case 'npcMoved':
        this.npcs.get(e.key)?.go(e.x, e.y, e.dir, NPC_MS);
        break;
      case 'refresh':
        // Mid-warp the state is already on the next map; that one is built from scratch.
        if (!onMap) break;
        this.syncThings();
        this.syncNpcs();
        this.syncParty();
        break;
    }
  }

  fx(fx: FxName) {
    if (game.get().settings.calmEffects) return;
    const cam = this.cameras.main;
    if (fx === 'shake') cam.shake(420, 0.012);
    if (fx === 'rumble') cam.shake(900, 0.006);
    if (fx === 'flash') cam.flash(420, 255, 255, 255);
  }

  async battleIn() {
    const cam = this.cameras.main;
    if (!game.get().settings.calmEffects) {
      cam.flash(120, 255, 255, 255);
      await new Promise<void>((ok) => {
        this.tweens.add({
          targets: cam,
          zoom: 2.6,
          rotation: 0.35,
          alpha: 0,
          duration: 520,
          ease: 'Cubic.easeIn',
          onComplete: () => ok(),
        });
        setTimeout(ok, 900);
      });
    } else await this.fade(1, 300);
    cam.setZoom(1).setRotation(0).setAlpha(0);
  }
  async battleOut() {
    this.hero?.face(this.state?.dir ?? 'down');
    this.cameras.main.setAlpha(1);
  }
}
