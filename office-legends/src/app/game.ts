import { useSyncExternalStore } from 'react';
import { audio } from '../game/audio/audio';
import { charName, totalStats } from '../game/characters/stats';
import { turnOrder, type Action, type BattleEvent } from '../game/combat/engine';
import { LocalSession, type Command, type FxName, type GameEvent, type GameSession } from '../game/core/session';
import { newGame } from '../game/core/state';
import type { ClassId, GameState, HeroProfile, StatusId } from '../game/core/types';
import { ENCOUNTERS } from '../game/data/enemies/enemies';
import { openStore, SaveManager, type SlotId } from '../game/save/saves';
import { compileMap, inRect } from '../game/world/worldMap';
import { input } from './input';
import { loadSettings, storeSettings, type Settings } from './settings';

export interface Toast {
  id: number;
  text: string;
  kind: string;
}
/** What the battle screen currently shows, which trails the rules while animations play. */
export interface ShownUnit {
  hp: number;
  mp: number;
  status: StatusId[];
}
export interface BattleUi {
  shown: Record<string, ShownUnit>;
  order: string[];
  banner: { text: string; boss?: boolean } | null;
  /** True once the animation queue is empty and the player may act. */
  ready: boolean;
  result: 'victory' | 'defeat' | 'escaped' | null;
  targets: string[];
}

export interface Ui {
  screen: 'loading' | 'title' | 'create' | 'game';
  menu: boolean;
  /** Presentation is busy (fade, chapter card): hold dialogue and movement. */
  busy: boolean;
  black: boolean;
  chapter: { n: number; title: string; sub: string } | null;
  toasts: Toast[];
  place: { name: string; n: number } | null;
  ending: string | null;
  battle: BattleUi | null;
  persistent: boolean;
  settings: Settings;
  /** Bumped whenever the session changes, so components re-read it. */
  rev: number;
}

/** What the Phaser layer offers to the controller. */
export interface WorldView {
  /** Fade out, rebuild from the current state, fade in. */
  changeMap(): Promise<void>;
  onEvent(e: GameEvent): void;
  fx(fx: FxName): void;
  battleIn(): Promise<void>;
  battleOut(): Promise<void>;
}
export interface BattleView {
  begin(): void;
  play(e: BattleEvent): Promise<void>;
  end(): void;
}

const wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

class Game {
  session: GameSession | null = null;
  world: WorldView | null = null;
  battleView: BattleView | null = null;
  saves!: SaveManager;
  private ui: Ui = {
    screen: 'loading',
    menu: false,
    busy: false,
    black: false,
    chapter: null,
    toasts: [],
    place: null,
    ending: null,
    battle: null,
    persistent: true,
    settings: loadSettings(),
    rev: 0,
  };
  private subs = new Set<() => void>();
  private unsub: (() => void) | null = null;
  private chain: Promise<void> = Promise.resolve();
  private waiting = 0;
  /** Changes when a different save is loaded, so stale animations stop. */
  private epoch = 0;
  private scriptMusic: string | null | undefined;
  private autosaveDue = false;
  private closeChapter: (() => void) | null = null;
  private toastId = 0;
  private lastPlace = '';

  // ---- Store ---------------------------------------------------------------------------------------------------

  get = () => this.ui;
  subscribe = (fn: () => void) => {
    this.subs.add(fn);
    return () => void this.subs.delete(fn);
  };
  set(patch: Partial<Ui>) {
    this.ui = { ...this.ui, ...patch };
    this.subs.forEach((f) => f());
  }

  async init() {
    const { kv, persistent } = await openStore();
    this.saves = new SaveManager(kv);
    input.configure(this.ui.settings);
    input.onGesture = () => audio.unlock();
    input.attach();
    audio.setVolumes(this.ui.settings);
    await Promise.all(['24px "Jersey 15"', '16px "Press Start 2P"'].map((f) => document.fonts.load(f))).catch(() => []);
    this.set({ persistent, screen: 'title' });
    audio.music('title');
  }

  setSettings(patch: Partial<Settings>) {
    const settings = { ...this.ui.settings, ...patch };
    storeSettings(settings);
    audio.setVolumes(settings);
    input.configure(settings);
    this.set({ settings });
  }

  toast(text: string, kind = 'info') {
    const t = { id: ++this.toastId, text, kind };
    this.set({ toasts: [...this.ui.toasts.slice(-4), t] });
    setTimeout(() => this.set({ toasts: this.ui.toasts.filter((x) => x !== t) }), 3600);
  }

  // ---- Starting and stopping -----------------------------------------------------------------------------------

  start(hero: HeroProfile, cls: ClassId, kit: number) {
    this.play(newGame(hero, cls, kit, Math.floor(Math.random() * 2 ** 31)));
  }

  play(state: GameState) {
    this.stop();
    this.session = new LocalSession(structuredClone(state));
    this.unsub = this.session.subscribe((e) => this.onEvent(e));
    this.lastPlace = '';
    this.set({ screen: 'game', black: true, rev: this.ui.rev + 1 });
    this.present(async () => {
      while (!this.world) await wait(30);
      this.set({ black: false });
      await this.world.changeMap();
      this.updatePlace();
      this.dispatch({ type: 'begin' });
    });
  }

  private stop() {
    this.epoch++;
    this.unsub?.();
    this.closeChapter?.();
    this.session = null;
    this.battleView?.end();
    this.chain = Promise.resolve();
    this.waiting = 0;
    this.autosaveDue = false;
    this.scriptMusic = undefined;
    this.set({
      menu: false,
      busy: false,
      black: false,
      chapter: null,
      toasts: [],
      place: null,
      ending: null,
      battle: null,
    });
  }

  toTitle() {
    this.stop();
    this.set({ screen: 'title' });
    audio.ambience(0);
    audio.music('title');
  }

  async load(slot: SlotId): Promise<boolean> {
    const i = await this.saves.info(slot);
    if (i.status !== 'ok') return false;
    this.play(i.state);
    if (i.recovered) this.toast('The latest save was damaged. Loaded the backup instead.');
    return true;
  }

  canSave = () => this.session?.getView().mode === 'world' && !this.ui.busy;

  async save(slot: SlotId): Promise<boolean> {
    if (!this.session) return false;
    try {
      await this.saves.save(slot, this.session.getState() as GameState);
      return true;
    } catch {
      this.toast('Saving failed. Your previous save is untouched.');
      return false;
    }
  }

  // ---- Session events ------------------------------------------------------------------------------------------

  dispatch(cmd: Command) {
    const s = this.session;
    if (!s) return;
    s.dispatch(cmd);
    if (cmd.type === 'tick') return;
    this.set({ rev: this.ui.rev + 1 });
    this.updatePlace();
    if (this.autosaveDue && s.getView().mode === 'world') {
      this.autosaveDue = false;
      void this.save('auto');
    }
  }

  /** Queue something the player should watch before play continues. */
  private present(fn: () => Promise<void>) {
    const epoch = this.epoch;
    this.waiting++;
    this.set({ busy: true });
    this.chain = this.chain
      .then(async () => {
        if (epoch !== this.epoch) return;
        await fn();
        if (epoch !== this.epoch) return;
        if (--this.waiting === 0) this.set({ busy: false, rev: this.ui.rev + 1 });
      })
      .catch((err: unknown) => {
        console.error(err);
        if (epoch === this.epoch) this.set({ busy: --this.waiting > 0 });
      });
  }

  private onEvent(e: GameEvent) {
    this.world?.onEvent(e);
    switch (e.t) {
      case 'mapChanged':
        this.present(async () => this.world?.changeMap());
        audio.sfx('door');
        break;
      case 'toast':
        this.toast(e.text, e.kind);
        audio.sfx(e.kind === 'quest' ? 'quest' : e.kind === 'party' ? 'level' : e.kind === 'item' ? 'item' : 'cursor');
        break;
      case 'chapter':
        this.present(() => this.showChapter(e));
        break;
      case 'fx':
        if (e.fx === 'dark' || e.fx === 'light') {
          const black = e.fx === 'dark';
          this.present(async () => {
            this.set({ black });
            await wait(450);
          });
        } else {
          audio.sfx(e.fx === 'shake' ? 'rumble' : e.fx);
          this.world?.fx(e.fx);
        }
        break;
      case 'music':
        this.scriptMusic = e.track;
        this.updateMusic();
        break;
      case 'dialogueEnd':
        this.scriptMusic = undefined;
        this.updateMusic();
        break;
      case 'checkpoint':
        this.autosaveDue = true;
        break;
      case 'ending':
        this.set({ ending: e.id });
        break;
      case 'battleStart':
        this.present(() => this.enterBattle(e.events));
        break;
      case 'battleEvents':
        void this.playBattle(e.events);
        break;
      case 'gameOver':
        audio.music('gameOver');
        break;
    }
  }

  private showChapter(c: { n: number; title: string; sub: string }) {
    return new Promise<void>((ok) => {
      const done = () => {
        clearTimeout(t);
        this.closeChapter = null;
        this.set({ chapter: null });
        ok();
      };
      const t = setTimeout(done, 5200);
      this.closeChapter = done;
      this.set({ chapter: { n: c.n, title: c.title, sub: c.sub } });
      audio.sfx('chime');
    });
  }
  skipChapter = () => this.closeChapter?.();

  private updatePlace() {
    const s = this.session?.getState();
    if (!s) return;
    const d = compileMap(s.map).def;
    const zone = d.zones?.find((z) => inRect(s.x, s.y, z));
    const name = zone?.name ?? d.name;
    if (name !== this.lastPlace) {
      this.lastPlace = name;
      this.set({ place: { name, n: Date.now() } });
    }
    this.updateMusic();
  }

  updateMusic() {
    const s = this.session?.getState();
    const v = this.session?.getView();
    if (!s || !v || v.mode === 'gameover') return;
    if (v.battle)
      return audio.music(
        this.ui.battle?.result === 'victory' ? 'victory' : (ENCOUNTERS[v.battle.encounter].music ?? 'battle'),
      );
    const d = compileMap(s.map).def;
    const zone = d.zones?.find((z) => z.music && inRect(s.x, s.y, z));
    audio.music(this.scriptMusic !== undefined ? this.scriptMusic : (zone?.music ?? d.music));
    audio.ambience(d.outdoors ? (s.season === 'winter' ? 0.22 : 0.1) : d.dark ? 0.06 : 0);
  }

  // ---- Battle --------------------------------------------------------------------------------------------------

  private async enterBattle(events: BattleEvent[]) {
    const s = this.session!;
    const b = s.getView().battle!;
    audio.sfx('encounter');
    this.updateMusic();
    await this.world?.battleIn();
    const shown: BattleUi['shown'] = {};
    for (const u of b.units) {
      const ch = s.getState().chars[u.id];
      shown[u.id] = { hp: u.side === 'party' ? ch.hp : u.stats.hp, mp: u.side === 'party' ? ch.mp : 0, status: [] };
    }
    this.set({ battle: { shown, order: turnOrder(b), banner: null, ready: false, result: null, targets: [] } });
    this.battleView?.begin();
    await wait(450);
    // The battle runs on its own from here; only the entry blocks the queue.
    void this.playBattle(events);
  }

  battle(patch: Partial<BattleUi>) {
    if (this.ui.battle) this.set({ battle: { ...this.ui.battle, ...patch } });
  }

  private async playBattle(events: BattleEvent[]) {
    const epoch = this.epoch;
    this.battle({ ready: false, targets: [] });
    for (const e of events) {
      if (epoch !== this.epoch || !this.ui.battle) return;
      this.applyShown(e);
      if (e.t === 'end') return this.finishBattle(e.result);
      await this.battleView?.play(e);
    }
    if (epoch !== this.epoch) return;
    const b = this.session?.getView().battle;
    if (b) this.battle({ ready: true, banner: null, order: turnOrder(b) });
  }

  private applyShown(e: BattleEvent) {
    const shown = { ...this.ui.battle!.shown };
    const at = (id: string, p: Partial<ShownUnit>) => (shown[id] = { ...shown[id], ...p });
    if (e.t === 'damage' || e.t === 'heal') at(e.target, { hp: e.hp });
    else if (e.t === 'revive') at(e.target, { hp: e.hp, status: [] });
    else if (e.t === 'ko') at(e.target, { hp: 0, status: [] });
    else if (e.t === 'mp') at(e.target, { mp: e.mp });
    else if (e.t === 'status')
      at(e.target, { status: [...shown[e.target].status.filter((x) => x !== e.status), ...(e.on ? [e.status] : [])] });
    const banner =
      e.t === 'act'
        ? { text: e.name }
        : e.t === 'message'
          ? { text: e.text, boss: e.boss }
          : e.t === 'turn'
            ? null
            : this.ui.battle!.banner;
    this.battle({ shown, banner });
  }

  private finishBattle(result: 'victory' | 'defeat' | 'escaped') {
    this.battle({ result, banner: null });
    if (result === 'victory') audio.music('victory');
    if (result === 'escaped') void wait(500).then(() => this.leaveBattle());
    if (result === 'defeat') void wait(1200).then(() => this.leaveBattle());
  }

  act(action: Action) {
    if (this.ui.battle?.ready) this.dispatch({ type: 'battle', action });
  }

  /** Dismiss the result and go back to the map (or the game over screen). */
  leaveBattle() {
    if (!this.ui.battle?.result) return;
    const epoch = this.epoch;
    this.battle({ result: null });
    this.present(async () => {
      this.set({ black: true });
      await wait(300);
      if (epoch !== this.epoch) return;
      this.battleView?.end();
      this.set({ battle: null });
      this.dispatch({ type: 'battleDone' });
      await this.world?.battleOut();
      this.updateMusic();
      this.set({ black: false });
      await wait(200);
    });
  }

  name = (id: string) => charName(this.session!.getState() as GameState, id);
  stats = (id: string) => totalStats(this.session!.getState().chars[id]);
}

export const game = new Game();
export const useUi = () => useSyncExternalStore(game.subscribe, game.get);
/** Lets end-to-end tests read the rules state. Read-only by convention; contains nothing secret. */
(globalThis as Record<string, unknown>).__game = game;
