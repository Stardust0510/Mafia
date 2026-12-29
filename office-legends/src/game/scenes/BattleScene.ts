import Phaser from 'phaser';
import { game, type BattleView } from '../../app/game';
import { input } from '../../app/input';
import { battleBackdrop } from '../art/backdrops';
import { battler, HERO_H, type Pose } from '../art/characters';
import { enemyArt } from '../art/enemies';
import { ELEMENT_COLOR } from '../art/palette';
import { audio, type Sfx } from '../audio/audio';
import { unit, type BattleEvent, type Unit } from '../combat/engine';
import type { GameState, StatusId } from '../core/types';
import { STATUS_LABEL } from '../core/labels';
import { SKILLS } from '../data/classes/skills';
import { ENCOUNTERS, ENEMIES } from '../data/enemies/enemies';
import { compileMap } from '../world/worldMap';
import { dot, glow, lookOf, tex } from './textures';

const POSES: Pose[] = ['idle', 'idle2', 'attack', 'cast', 'hurt'];
const BOONS: StatusId[] = ['atkUp', 'defUp', 'magUp', 'spdUp', 'regen', 'stealth'];

interface Actor {
  u: Unit;
  img: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  x: number;
  y: number;
  pose: Pose;
  key: string;
  h: number;
  down: boolean;
  /** Seconds offset so a line of fighters does not breathe in unison. */
  beat: number;
}

export class BattleScene extends Phaser.Scene implements BattleView {
  private actors = new Map<string, Actor>();
  private bg: Phaser.GameObjects.Image | null = null;
  private arrows: Phaser.GameObjects.Image[] = [];
  private on = false;
  private clock = 0;

  constructor() {
    super('battle');
  }

  create() {
    game.battleView = this;
    this.cameras.main.setVisible(false);
    dot(this, 'arrow', 11, 9, (c) => {
      c.fillStyle = '#17121f';
      for (let i = 0; i < 6; i++) c.fillRect(i, i, 11 - i * 2, 3);
      c.fillStyle = '#f0c24d';
      for (let i = 0; i < 5; i++) c.fillRect(i + 1, i + 1, 9 - i * 2, 1);
    });
    for (const [n, c] of Object.entries(ELEMENT_COLOR))
      dot(this, `bit:${n}`, 3, 3, (x) => {
        x.fillStyle = c;
        x.fillRect(0, 0, 3, 3);
        x.fillStyle = '#ffffff';
        x.fillRect(1, 1, 1, 1);
      });
  }

  private get b() {
    return game.session!.getView().battle!;
  }
  private speed = () => game.get().settings.battleSpeed * (input.isHeld('confirm') ? 2.5 : 1);
  private wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms / this.speed()));
  private tween(targets: object, props: Record<string, unknown>, ms: number, ease = 'Quad.easeOut', yoyo = false) {
    return new Promise<void>((ok) => {
      const duration = ms / this.speed();
      this.tweens.add({ targets, ...props, duration, ease, yoyo, onComplete: () => ok() });
      setTimeout(ok, duration * (yoyo ? 2 : 1) + 300);
    });
  }

  begin() {
    this.end();
    const s = game.session!.getState() as GameState;
    const b = this.b;
    this.on = true;
    this.cameras.main.setVisible(true);
    const kind = ENCOUNTERS[b.encounter].backdrop ?? compileMap(s.map).def.battleBackdrop;
    this.bg = this.add
      .image(
        0,
        0,
        tex(this, `bg:${kind}:${s.season}`, () => battleBackdrop(kind, s.season)),
      )
      .setOrigin(0)
      .setDepth(-1);
    const foes = b.units.filter((u) => u.side === 'enemy');
    foes.forEach((u, i) => {
      const spread = foes.length;
      const x = spread === 1 ? 108 : [124, 62, 134, 60][i];
      const y = spread === 1 ? 140 : spread === 2 ? [110, 137][i] : [100, 118, 138, 141][i];
      this.addActor(u, x, y);
    });
    const party = b.units.filter((u) => u.side === 'party');
    party.forEach((u, i) =>
      this.addActor(
        u,
        party.length === 1 ? 290 : 258 + i * (party.length === 4 ? 30 : 36),
        party.length === 1 ? 126 : 100 + i * (party.length === 4 ? 13 : 17),
      ),
    );
    for (const a of this.actors.values()) {
      const from = a.u.side === 'party' ? 90 : -120;
      a.img.x += from;
      this.tweens.add({ targets: a.img, x: a.x, duration: 380, ease: 'Cubic.easeOut' });
    }
    if (!game.get().settings.calmEffects) this.cameras.main.fadeIn(260, 255, 255, 255);
  }

  private addActor(u: Unit, x: number, y: number) {
    const s = game.session!.getState() as GameState;
    let key: string;
    let h: number;
    if (u.side === 'party') {
      const { look } = lookOf(s, u.ref);
      const cls = s.chars[u.ref].classId;
      key = `bat:${JSON.stringify(look)}:${cls}`;
      POSES.forEach((p) => tex(this, `${key}:${p}`, () => battler(look, cls, p)));
      h = HERO_H;
    } else {
      key = `foe:${ENEMIES[u.ref].sprite}`;
      tex(this, key, () => enemyArt(ENEMIES[u.ref].sprite));
      h = this.textures.get(key).getSourceImage().height;
    }
    const img = this.add
      .image(x, y, u.side === 'party' ? `${key}:idle` : key)
      .setOrigin(0.5, 1)
      .setDepth(y);
    const w = img.width;
    const shadow = this.add
      .image(
        x,
        y - 2,
        dot(this, 'bshadow', 40, 10, (c) => {
          c.fillStyle = '#0b0716';
          c.fillRect(6, 0, 28, 10);
          c.fillRect(2, 2, 36, 6);
          c.fillRect(0, 4, 40, 2);
        }),
      )
      .setAlpha(0.4)
      .setDepth(1)
      .setDisplaySize(w * 0.72, Math.max(6, w * 0.14));
    this.actors.set(u.id, {
      u,
      img,
      shadow,
      x,
      y,
      pose: 'idle',
      key,
      h,
      down: u.hp <= 0 && u.side === 'party',
      beat: this.actors.size * 0.37,
    });
  }

  end() {
    this.on = false;
    this.actors.forEach((a) => {
      this.tweens.killTweensOf(a.img);
      a.img.destroy();
      a.shadow.destroy();
    });
    this.actors.clear();
    this.arrows.forEach((a) => a.destroy());
    this.arrows = [];
    this.bg?.destroy();
    this.bg = null;
    if (this.cameras?.main) this.cameras.main.setVisible(false);
  }

  update(_: number, delta: number) {
    if (!this.on) return;
    this.clock += delta;
    const ui = game.get().battle;
    for (const a of this.actors.values()) {
      const beat = Math.floor(this.clock / 420 + a.beat) % 2;
      if (a.u.side === 'party') {
        const low = (ui?.shown[a.u.id]?.hp ?? 1) < a.u.stats.hp * 0.25;
        const p = a.down ? 'hurt' : a.pose !== 'idle' ? a.pose : low ? 'hurt' : beat ? 'idle2' : 'idle';
        a.img.setTexture(`${a.key}:${p}`);
      } else if (!a.down) a.img.setScale(1, beat ? 1 : 1 - 1 / a.h);
      a.shadow.setX(a.img.x);
    }
    const targets = ui?.ready ? ui.targets : [];
    while (this.arrows.length < targets.length) this.arrows.push(this.add.image(0, 0, 'arrow').setDepth(1000));
    this.arrows.forEach((img, i) => {
      const a = this.actors.get(targets[i]);
      img.setVisible(!!a);
      if (a) img.setPosition(a.x, Math.max(26, a.y - a.h - 6) + Math.round(Math.sin(this.clock / 120) * 2));
    });
    // Whoever is choosing stands a step forward.
    for (const a of this.actors.values())
      if (a.u.side === 'party' && ui?.ready && !a.down)
        a.img.x += ((this.b?.active === a.u.id ? a.x - 12 : a.x) - a.img.x) * 0.25;
  }

  // ---- Event animations ------------------------------------------------------------------------------------------

  async play(e: BattleEvent): Promise<void> {
    if (!this.on) return;
    const a = 'target' in e ? this.actors.get(e.target) : undefined;
    switch (e.t) {
      case 'turn':
        return this.wait(this.actors.get(e.unit)?.u.side === 'enemy' ? 180 : 60);
      case 'act':
        return this.act(e);
      case 'damage': {
        if (!a) return;
        const el = e.element && e.element !== 'none' ? e.element : null;
        const immune = e.hint === 'immune' || e.amount <= 0;
        if (!e.source) audio.sfx(immune ? 'miss' : e.crit ? 'crit' : a.u.side === 'party' ? 'hurt' : 'hit');
        this.number(
          a,
          immune ? '0' : String(e.amount),
          e.crit ? '#ffe48a' : el ? ELEMENT_COLOR[el] : '#ffffff',
          e.crit,
        );
        const note = e.crit
          ? 'CRITICAL'
          : e.hint === 'weak'
            ? 'WEAK!'
            : e.hint === 'resist'
              ? 'RESIST'
              : e.hint === 'immune'
                ? 'NO EFFECT'
                : null;
        if (note) this.number(a, note, e.hint === 'resist' || e.hint === 'immune' ? '#a5bad2' : '#ffab5a', false, -13);
        if (immune) return this.wait(260);
        if (!game.get().settings.calmEffects) {
          a.img.setTintFill(0xffffff);
          if (e.crit) this.cameras.main.shake(160, 0.01);
        }
        if (a.u.side === 'party') a.pose = 'hurt';
        setTimeout(() => a.img.active && a.img.clearTint(), 90);
        await this.tween(a.img, { x: a.x + (a.u.side === 'party' ? 7 : -7) }, 80, 'Quad.easeOut', true);
        a.img.setX(a.x);
        await this.wait(150);
        a.pose = 'idle';
        return;
      }
      case 'heal':
        if (!a) return;
        audio.sfx('heal');
        this.rise(a, 'light');
        this.number(a, String(e.amount), '#8dffa0');
        return this.wait(330);
      case 'mp':
        if (!a || !e.gained) return;
        audio.sfx('buff');
        this.number(a, `${e.gained} MP`, '#8ad4ff');
        return this.wait(280);
      case 'miss':
        if (!a) return;
        audio.sfx('miss');
        this.number(a, 'MISS', '#d0d6e4');
        await this.tween(a.img, { x: a.x + (a.u.side === 'party' ? 14 : -14) }, 110, 'Quad.easeOut', true);
        a.img.setX(a.x);
        return;
      case 'status': {
        if (!a || !e.on) return;
        const good = BOONS.includes(e.status);
        audio.sfx(good ? 'buff' : 'debuff');
        this.rise(a, good ? 'light' : 'dark');
        this.number(a, STATUS_LABEL[e.status].toUpperCase(), good ? '#a8ecff' : '#d9a0ff');
        return this.wait(240);
      }
      case 'ko':
        if (!a) return;
        a.down = true;
        audio.sfx('ko');
        if (a.u.side === 'enemy') {
          a.img.setTint(0x9a7bff);
          for (let i = 0; i < 16; i++)
            this.bit(
              a.img.x + rnd(-a.img.width / 2, a.img.width / 2),
              a.y - Math.random() * a.h,
              'dark',
              rnd(-14, 14),
              rnd(-34, -8),
              620,
            );
          this.tweens.add({ targets: a.shadow, alpha: 0, duration: 400 });
          return this.tween(a.img, { alpha: 0, scaleY: 0.2 }, ENEMIES[a.u.ref].boss ? 1300 : 420, 'Quad.easeIn');
        }
        return this.tween(a.img, { angle: 82, y: a.y - 4 }, 320);
      case 'revive':
        if (!a) return;
        a.down = false;
        audio.sfx('heal');
        this.rise(a, 'light');
        return this.tween(a.img, { angle: 0, y: a.y }, 300);
      case 'message':
        return this.wait(e.boss ? 1500 : 900);
      case 'end':
        return;
    }
  }

  private async act(e: Extract<BattleEvent, { t: 'act' }>) {
    const a = this.actors.get(e.unit);
    if (!a) return;
    const sk = e.skill ? SKILLS[e.skill] : null;
    const team = [a, ...(e.partner ? [this.actors.get(e.partner)!] : [])].filter(Boolean);
    const left = a.u.side === 'party' ? -1 : 1;
    const melee = sk?.kind === 'physical';
    const u = unit(this.b, e.unit);
    const el = sk?.element ?? (melee ? u?.attackElement : null) ?? 'none';
    for (const t of team) {
      if (t.u.side === 'party') t.pose = melee ? 'idle' : 'cast';
      void this.tween(t.img, { x: t.x + left * (melee ? 26 : 12) }, 170);
    }
    await this.wait(190);
    if (sk && !melee) {
      team.forEach((t) => this.rise(t, el === 'none' ? 'light' : el));
      await this.wait(260);
    }
    if (melee) {
      team.forEach((t) => t.u.side === 'party' && (t.pose = 'attack'));
      audio.sfx('swing');
      if (a.u.side === 'enemy') void this.tween(a.img, { x: a.x + left * 40 }, 90, 'Quad.easeIn', true);
    }
    const foes = e.targets.map((t) => this.actors.get(t)).filter((t): t is Actor => !!t && t.u.side !== a.u.side);
    if (foes.length) {
      foes.forEach((t) => (melee && el === 'none' ? this.slash(t) : this.burst(t, el)));
      await this.wait(melee ? 170 : 380);
    } else await this.wait(140);
    setTimeout(() => {
      for (const t of team) {
        t.pose = 'idle';
        if (t.img.active) void this.tween(t.img, { x: t.x }, 200);
      }
    }, 220 / this.speed());
  }

  // ---- Effects ---------------------------------------------------------------------------------------------------

  private bit(x: number, y: number, el: string, dx: number, dy: number, ms: number, scale = 1) {
    const i = this.add
      .image(x, y, `bit:${ELEMENT_COLOR[el] ? el : 'light'}`)
      .setDepth(900)
      .setScale(scale)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: i,
      x: x + dx,
      y: y + dy,
      scale: 0.2,
      alpha: { from: 1, to: 0.1 },
      duration: ms,
      ease: 'Quad.easeOut',
      onComplete: () => i.destroy(),
    });
  }

  private rise(a: Actor, el: string) {
    for (let i = 0; i < 12; i++)
      this.bit(a.img.x + rnd(-14, 14), a.y - rnd(0, 14), el, rnd(-3, 3), rnd(-44, -16), rnd(300, 620));
  }

  private slash(a: Actor) {
    const g = this.add.graphics().setDepth(901);
    const y = a.y - a.h / 2;
    const r = Math.min(34, a.h * 0.55);
    const st = { t: 0 };
    this.tweens.add({
      targets: st,
      t: 1,
      duration: 170,
      onUpdate: () => {
        g.clear();
        for (let i = 0; i < 9; i++) {
          const k = st.t * 1.5 - i * 0.07;
          if (k < 0 || k > 1) continue;
          g.fillStyle(i < 3 ? 0xffffff : 0xa8ecff, 1 - i * 0.09);
          g.fillRect(
            Math.round(a.x + r - k * r * 2),
            Math.round(y - r + k * r * 2 + Math.sin(k * 3.1) * 7),
            5 - i * 0.4,
            5 - i * 0.4,
          );
        }
      },
      onComplete: () => g.destroy(),
    });
  }

  private burst(a: Actor, el: string) {
    const name = ELEMENT_COLOR[el] ? el : 'light';
    audio.sfx(name as Sfx);
    const y = a.y - a.h / 2;
    const color = Phaser.Display.Color.HexStringToColor(ELEMENT_COLOR[name]).color;
    const halo = this.add
      .image(a.x, y, glow(this, 40))
      .setTint(color)
      .setDepth(890)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.2);
    this.tweens.add({ targets: halo, scale: 1.1, alpha: 0, duration: 420, onComplete: () => halo.destroy() });
    for (let i = 0; i < 26; i++) {
      const ang = Math.random() * 6.28;
      const d = rnd(8, 38);
      const [cx, cy] = [Math.cos(ang) * d, Math.sin(ang) * d];
      const late = Math.random() * 180;
      setTimeout(() => {
        if (!this.on) return;
        if (name === 'fire') this.bit(a.x + rnd(-18, 18), a.y - rnd(0, 12), name, rnd(-6, 6), rnd(-56, -20), 460, 1.5);
        else if (name === 'ice') this.bit(a.x + cx * 1.3, y + cy * 1.3, name, -cx * 1.1, -cy * 1.1, 380, 1.4);
        else if (name === 'water')
          this.bit(a.x - 34 + Math.random() * 68, a.y - 2, name, rnd(-4, 4), -Math.abs(cy) - 14, 440, 1.3);
        else if (name === 'wind') this.bit(a.x - 42, y + rnd(-24, 24), name, 84, rnd(-12, 12), 360, 1.2);
        else if (name === 'earth') this.bit(a.x + rnd(-22, 22), y - 60, name, rnd(-3, 3), 60 + a.h / 2, 340, 2.1);
        else if (name === 'dark') this.bit(a.x + cx * 1.4, y + cy * 1.4, name, -cx * 1.5, -cy * 1.5, 480, 1.7);
        else this.bit(a.x, y, name, cx * 1.2, cy * 1.2, 440, 1.4);
      }, late);
    }
    if (name === 'lightning' || name === 'light') {
      const g = this.add.graphics().setDepth(902);
      let n = 0;
      const draw = () => {
        g.clear();
        g.lineStyle(name === 'light' ? 9 : 2, color, 0.9);
        g.beginPath();
        let x = a.x + (name === 'light' ? 0 : rnd(-8, 8));
        g.moveTo(x, 0);
        for (let py = 12; py < a.y - 6; py += 12) {
          if (name === 'lightning') x += rnd(-9, 9) + (a.x - x) * 0.25;
          g.lineTo(x, py);
        }
        g.strokePath();
        if (++n < 5) setTimeout(() => (this.on ? draw() : g.destroy()), 55);
        else g.destroy();
      };
      draw();
    }
    if (!game.get().settings.calmEffects && (name === 'earth' || name === 'lightning'))
      this.cameras.main.shake(200, 0.007);
  }

  private number(a: Actor, text: string, color: string, big = false, dy = 0) {
    const t = this.add
      .text(Math.round(a.x), Math.round(Math.max(34, a.y - a.h * 0.72) + dy), text, {
        fontFamily: '"Press Start 2P"',
        fontSize: big ? '16px' : '8px',
        color,
        stroke: '#17121f',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(1001 + this.children.length);
    this.tweens.add({ targets: t, y: t.y - 13, duration: 170, ease: 'Quad.easeOut', yoyo: true });
    this.tweens.add({ targets: t, alpha: 0, delay: 620, duration: 180, onComplete: () => t.destroy() });
  }
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
