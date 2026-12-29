import { charName, changeClass, gainXp, learnSkill, newCharacter, totalStats } from '../characters/stats';
import { persona, resolveId, CAST } from '../characters/cast';
import {
  act,
  createBattle,
  spoils,
  startBattle,
  validate,
  type Action,
  type BattleEvent,
  type BattleState,
  type Spoils,
} from '../combat/engine';
import { ENCOUNTERS } from '../data/enemies/enemies';
import { ITEMS, SHOPS } from '../data/items/items';
import { QUESTS } from '../data/quests/quests';
import { SCRIPTS } from '../data/story/scripts';
import { START } from '../data/story/start';
import { changeRep } from '../factions/factions';
import * as inv from '../inventory/inventory';
import { startQuest, updateQuests } from '../quests/quests';
import {
  blockPos,
  chestAt,
  compileMap,
  DELTA,
  inRect,
  isBlocked,
  propAt,
  type CompiledMap,
  type NpcRuntime,
} from '../world/worldMap';
import { test } from './conditions';
import { Rng } from './rng';
import { fill } from './text';
import type { Dir, EquipSlot, GameState, NpcDef, Step } from './types';

/** Everything a player can ask the game to do. Plain data, so it can travel over a network unchanged. */
export type Command =
  | { type: 'begin' }
  | { type: 'move'; dir: Dir }
  | { type: 'interact' }
  | { type: 'advance' }
  | { type: 'choose'; index: number }
  | { type: 'battle'; action: Action }
  | { type: 'battleDone' }
  | { type: 'useItem'; item: string; on: string }
  | { type: 'equip'; item: string; on: string }
  | { type: 'unequip'; slot: EquipSlot; on: string }
  | { type: 'learn'; skill: string; on: string }
  | { type: 'setParty'; party: string[] }
  | { type: 'buy'; item: string }
  | { type: 'sell'; item: string }
  | { type: 'closeShop' }
  /** Host heartbeat: moves townsfolk and counts play time. */
  | { type: 'tick'; ms: number };

export type FxName = Extract<Step, { fx: unknown }>['fx'];

/** Everything that happened as a result. Presentation layers only ever listen to these. */
export type GameEvent =
  | { t: 'moved'; dir: Dir; x: number; y: number }
  | { t: 'bumped'; dir: Dir }
  | { t: 'pushed'; id: string; x: number; y: number }
  | { t: 'npcMoved'; key: string; x: number; y: number; dir: Dir }
  | { t: 'mapChanged'; map: string }
  | { t: 'refresh' }
  | { t: 'dialogue' }
  | { t: 'dialogueEnd' }
  | { t: 'battleStart'; events: BattleEvent[] }
  | { t: 'battleEvents'; events: BattleEvent[] }
  | { t: 'battleEnd'; result: 'victory' | 'escaped' }
  | { t: 'gameOver' }
  | { t: 'toast'; text: string; kind: 'item' | 'quest' | 'party' | 'rep' | 'level' | 'info' }
  | { t: 'chapter'; n: number; title: string; sub: string }
  | { t: 'fx'; fx: FxName }
  | { t: 'music'; track: string | null }
  | { t: 'shop'; id: string }
  | { t: 'checkpoint' }
  | { t: 'ending'; id: string };

export interface DialogueView {
  /** null for narration. */
  who: string | null;
  name: string;
  title: string;
  text: string;
  options: { text: string; index: number }[];
}

export type Mode = 'world' | 'dialogue' | 'battle' | 'shop' | 'gameover';

export interface SessionView {
  mode: Mode;
  dialogue: DialogueView | null;
  battle: BattleState | null;
  spoils: (Spoils & { levels: { id: string; name: string; level: number }[] }) | null;
  shop: string | null;
  npcs: NpcRuntime[];
}

export interface Prompt {
  verb: 'Talk' | 'Examine' | 'Open';
  x: number;
  y: number;
}

/** The seam multiplayer plugs into: the UI and scenes only know this interface. */
export interface GameSession {
  readonly playerId: string;
  getState(): Readonly<GameState>;
  getView(): Readonly<SessionView>;
  dispatch(cmd: Command): void;
  /** What the action button would do right now, for the on-screen prompt. */
  peek(): Prompt | null;
  /** Everything a shop is willing to sell the party today. */
  stock(shopId: string): string[];
  subscribe(fn: (e: GameEvent) => void): () => void;
}

const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

export class LocalSession implements GameSession {
  readonly playerId = 'local';
  private listeners = new Set<(e: GameEvent) => void>();
  private view: SessionView = { mode: 'world', dialogue: null, battle: null, spoils: null, shop: null, npcs: [] };
  /** Remaining steps of the running script, innermost last. */
  private stack: Step[][] = [];
  private pendingOptions: Step[][] = [];
  private rng: Rng;
  private map!: CompiledMap;
  private safeSteps = 0;
  private npcClock = 0;

  constructor(private state: GameState) {
    this.rng = new Rng(state.seed);
    this.loadMap();
  }

  getState = () => this.state;
  getView = () => this.view;
  subscribe(fn: (e: GameEvent) => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private emit(e: GameEvent) {
    this.listeners.forEach((f) => f(e));
  }

  dispatch(cmd: Command): void {
    const { mode } = this.view;
    switch (cmd.type) {
      case 'begin':
        if (!this.state.flags.begun) {
          this.state.flags.begun = true;
          this.run(SCRIPTS[START.script]);
        }
        break;
      case 'move':
        if (mode === 'world') this.move(cmd.dir);
        break;
      case 'interact':
        if (mode === 'world') this.interact();
        break;
      case 'advance':
        if (mode === 'dialogue' && !this.view.dialogue?.options.length) this.step();
        break;
      case 'choose':
        if (mode === 'dialogue' && this.pendingOptions[cmd.index]) {
          this.stack.push([...this.pendingOptions[cmd.index]]);
          this.pendingOptions = [];
          this.step();
        }
        break;
      case 'battle':
        this.battleAction(cmd.action);
        break;
      case 'battleDone':
        this.finishBattle();
        break;
      case 'tick':
        this.tick(cmd.ms);
        return;
      default:
        this.manage(cmd);
    }
    // Quest consequences triggered outside a conversation still get their say.
    if (this.stack.length && this.view.mode === 'world') this.step();
    this.state.seed = this.rng.seed;
  }

  /** Inventory, equipment, skills, party and shops. */
  private manage(cmd: Command) {
    const s = this.state;
    if (this.view.mode === 'battle' || this.view.mode === 'gameover') return;
    let ok = true;
    switch (cmd.type) {
      case 'useItem':
        ok = inv.useItem(s, cmd.item, cmd.on);
        break;
      case 'equip':
        ok = inv.equip(s, cmd.on, cmd.item);
        break;
      case 'unequip':
        ok = inv.unequip(s, cmd.on, cmd.slot);
        break;
      case 'learn':
        ok = learnSkill(s.chars[cmd.on], cmd.skill);
        break;
      case 'setParty': {
        const p = [...new Set(cmd.party)].filter((id) => s.chars[id]);
        ok = p.length > 0 && p.length <= 4 && p.includes('hero');
        if (ok) s.party = p;
        break;
      }
      case 'buy': {
        const shop = this.view.shop ? SHOPS[this.view.shop] : null;
        ok = !!shop && this.stock(this.view.shop!).includes(cmd.item) && inv.buy(s, cmd.item);
        break;
      }
      case 'sell':
        ok = this.view.mode === 'shop' && inv.sell(s, cmd.item);
        break;
      case 'closeShop':
        if (this.view.mode === 'shop') {
          this.view = { ...this.view, shop: null };
          this.step();
        }
        return;
    }
    if (ok) this.afterChange();
    this.emit({ t: 'refresh' });
  }

  stock(shopId: string): string[] {
    const shop = SHOPS[shopId];
    return [
      ...shop.stock,
      ...(shop.faction && this.state.rep[shop.faction.id] >= shop.faction.min ? shop.faction.stock : []),
    ];
  }

  // ---- World -------------------------------------------------------------------------------------------------

  private loadMap() {
    this.map = compileMap(this.state.map);
    this.view = { ...this.view, npcs: this.spawnNpcs() };
    this.safeSteps = 6;
  }

  private npcDefs(): { key: string; def: NpcDef }[] {
    const out = (this.map.def.npcs ?? []).map((def, i) => ({ key: `${this.map.def.id}:${i}`, def }));
    // Employees with a `placement` appear without needing a story role.
    for (const e of Object.values(CAST.employees)) {
      if (e.placement?.map !== this.map.def.id) continue;
      const lines: Step[] = (e.lines.length ? e.lines : ['...']).map((text) => ({ say: e.id, text }));
      const join: Step[] =
        e.recruitable && e.classId
          ? [
              {
                ask: `Invite ${e.preferredName || e.realName} to join you?`,
                options: [
                  { text: 'Join us.', then: [{ recruit: e.id }] },
                  { text: 'Not now.', then: [] },
                ],
              },
            ]
          : [];
      out.push({
        key: `emp:${e.id}`,
        def: { who: e.id, ...e.placement, script: [...lines, ...join], if: { not: { flag: `recruited:${e.id}` } } },
      });
    }
    return out;
  }

  private spawnNpcs(): NpcRuntime[] {
    const old = new Map(this.view.npcs.map((n) => [n.key, n]));
    return this.npcDefs()
      .filter(({ def }) => test(this.state, def.if))
      .map(({ key, def }) => old.get(key) ?? { key, def, x: def.x, y: def.y, dir: def.dir ?? 'down', leg: 0 });
  }

  private npcAt = (x: number, y: number) => this.view.npcs.find((n) => n.x === x && n.y === y);

  private move(dir: Dir) {
    const s = this.state;
    s.dir = dir;
    const [dx, dy] = DELTA[dir];
    const nx = s.x + dx;
    const ny = s.y + dy;
    const block = blockPos(s, this.map).find((b) => b.pos[0] === nx && b.pos[1] === ny);
    if (block) {
      const [bx, by] = [nx + dx, ny + dy];
      if (!isBlocked(s, this.map, bx, by) && !this.npcAt(bx, by)) {
        s.blocks[`${s.map}:${block.id}`] = [bx, by];
        this.emit({ t: 'pushed', id: block.id, x: bx, y: by });
      }
    }
    const exit = (this.map.def.exits ?? []).find((e) => inRect(nx, ny, e));
    if (exit && !test(s, exit.if)) {
      this.emit({ t: 'bumped', dir });
      if (exit.locked) this.run(exit.locked);
      return;
    }
    if (isBlocked(s, this.map, nx, ny) || this.npcAt(nx, ny)) return this.emit({ t: 'bumped', dir });
    s.x = nx;
    s.y = ny;
    s.steps++;
    this.emit({ t: 'moved', dir, x: nx, y: ny });
    if (exit) return this.warp(exit.to, exit.tx, exit.ty, exit.dir);
    if (block) this.checkPlates();
    this.stepOn();
  }

  private checkPlates() {
    const d = this.map.def;
    const s = this.state;
    if (!d.plates || !d.platesFlag || s.flags[d.platesFlag]) return;
    const blocks = blockPos(s, this.map);
    if (d.plates.every((p) => blocks.some((b) => b.pos[0] === p.x && b.pos[1] === p.y))) {
      s.flags[d.platesFlag] = true;
      this.afterChange();
      this.run(d.platesScript ?? []);
    }
  }

  private stepOn() {
    const s = this.state;
    if (this.view.mode !== 'world') return;
    if (this.map.tiles[s.y][s.x] === 'spike') {
      // Traps sting but never kill.
      for (const id of s.party)
        s.chars[id].hp = Math.max(1, s.chars[id].hp - Math.ceil(totalStats(s.chars[id]).hp * 0.08));
      this.emit({ t: 'fx', fx: 'shake' });
      this.emit({ t: 'refresh' });
    }
    for (const t of this.map.def.triggers ?? []) {
      if (!inRect(s.x, s.y, t) || !test(s, t.if) || (t.once && s.flags[t.once])) continue;
      if (t.once) s.flags[t.once] = true;
      return this.run(t.script);
    }
    if (this.safeSteps-- > 0) return;
    const zone = (this.map.def.encounters ?? []).find((z) => inRect(s.x, s.y, z) && test(s, z.if));
    if (zone && this.rng.chance(zone.rate)) {
      this.safeSteps = 8;
      this.startBattle(this.rng.pick(zone.table));
    }
  }

  private warp(map: string, x: number, y: number, dir: Dir) {
    const s = this.state;
    Object.assign(s, { map, x, y, dir });
    if (!s.visited.includes(map)) s.visited.push(map);
    this.view = { ...this.view, npcs: [] };
    this.loadMap();
    this.emit({ t: 'mapChanged', map });
    this.afterChange();
    this.emit({ t: 'checkpoint' });
  }

  private facing() {
    const s = this.state;
    const [dx, dy] = DELTA[s.dir];
    const x = s.x + dx;
    const y = s.y + dy;
    // Counters can be talked across.
    const overCounter = propAt(s, this.map, x, y)?.kind.startsWith('counter');
    return { x, y, npc: this.npcAt(x, y) ?? (overCounter ? this.npcAt(x + dx, y + dy) : undefined) };
  }

  peek(): Prompt | null {
    const s = this.state;
    if (this.view.mode !== 'world') return null;
    const { x, y, npc } = this.facing();
    if (npc) return { verb: 'Talk', x: npc.x, y: npc.y };
    const chest = chestAt(s, this.map, x, y);
    if (chest && !chest.hidden && !s.flags[`chest:${chest.id}`]) return { verb: 'Open', x, y };
    if (propAt(s, this.map, x, y)?.script) return { verb: 'Examine', x, y };
    if (propAt(s, this.map, s.x, s.y)?.script) return { verb: 'Examine', x: s.x, y: s.y };
    return null;
  }

  private interact() {
    const s = this.state;
    const { x, y, npc } = this.facing();
    if (npc) {
      npc.dir = OPPOSITE[s.dir];
      this.emit({ t: 'npcMoved', key: npc.key, x: npc.x, y: npc.y, dir: npc.dir });
      return this.run(npc.def.script);
    }
    const chest = chestAt(s, this.map, x, y) ?? chestAt(s, this.map, s.x, s.y);
    if (chest) {
      const flag = `chest:${chest.id}`;
      if (s.flags[flag]) return chest.hidden ? undefined : this.run([{ narrate: 'Empty.' }]);
      s.flags[flag] = true;
      return this.run([
        { fx: 'chime' },
        ...(chest.item
          ? [
              { give: chest.item, n: chest.n } as Step,
              { narrate: `Found ${ITEMS[chest.item].name}${(chest.n ?? 1) > 1 ? ` ×${chest.n}` : ''}!` },
            ]
          : []),
        ...(chest.gold ? [{ gold: chest.gold } as Step, { narrate: `Found ${chest.gold} gold!` }] : []),
      ]);
    }
    // Something to use straight ahead wins; otherwise whatever is underfoot.
    const script = propAt(s, this.map, x, y)?.script ?? propAt(s, this.map, s.x, s.y)?.script;
    if (script) this.run(script);
  }

  private tick(ms: number) {
    this.state.playMs += ms;
    if (this.view.mode !== 'world') return;
    this.npcClock += ms;
    if (this.npcClock < 650) return;
    this.npcClock = 0;
    for (const n of this.view.npcs) {
      let dir: Dir | null = null;
      if (n.def.patrol?.length) {
        const [tx, ty] = n.def.patrol[n.leg % n.def.patrol.length];
        if (n.x === tx && n.y === ty) n.leg++;
        else dir = n.x !== tx ? (tx > n.x ? 'right' : 'left') : ty > n.y ? 'down' : 'up';
      } else if (n.def.wander && Math.random() < 0.3) {
        // Cosmetic only: uses Math.random so idle townsfolk never disturb the seeded rules.
        dir = (['up', 'down', 'left', 'right'] as Dir[])[Math.floor(Math.random() * 4)];
        const [dx, dy] = DELTA[dir];
        if (Math.abs(n.x + dx - n.def.x) > n.def.wander || Math.abs(n.y + dy - n.def.y) > n.def.wander) dir = null;
      }
      if (!dir) continue;
      const x = n.x + DELTA[dir][0];
      const y = n.y + DELTA[dir][1];
      n.dir = dir;
      const onExit = (this.map.def.exits ?? []).some((e) => inRect(x, y, e));
      if (
        !onExit &&
        !isBlocked(this.state, this.map, x, y) &&
        !this.npcAt(x, y) &&
        !(x === this.state.x && y === this.state.y)
      ) {
        n.x = x;
        n.y = y;
      }
      this.emit({ t: 'npcMoved', key: n.key, x: n.x, y: n.y, dir });
    }
  }

  // ---- Scripts -----------------------------------------------------------------------------------------------

  run(script: Step[]) {
    this.stack.push([...script]);
    if (this.view.mode === 'world') this.step();
  }

  /** Run steps until one needs the player, or the script ends. */
  private step() {
    this.view = { ...this.view, mode: 'dialogue', dialogue: null };
    while (this.stack.length) {
      const frame = this.stack[this.stack.length - 1];
      const st = frame.shift();
      if (!st) {
        this.stack.pop();
        continue;
      }
      if (this.exec(st)) return;
      this.afterChange();
    }
    this.view = { ...this.view, mode: 'world', dialogue: null };
    this.emit({ t: 'dialogueEnd' });
  }

  private text = (raw: string): string => fill(this.state, raw);

  private show(who: string | null, text: string, options: DialogueView['options'] = []) {
    const p = who
      ? resolveId(who) === 'hero'
        ? { id: 'hero', name: this.state.hero.name, title: '' }
        : persona(who)
      : null;
    this.view = {
      ...this.view,
      mode: 'dialogue',
      dialogue: {
        who: p?.id ?? null,
        name: p?.name ?? '',
        title: p?.title ?? '',
        text: this.text(text),
        options: options.map((o) => ({ ...o, text: this.text(o.text) })),
      },
    };
    this.emit({ t: 'dialogue' });
  }

  /** Returns true when the script must wait. */
  private exec(st: Step): boolean {
    const s = this.state;
    if ('say' in st) {
      this.show(st.say, st.text);
      return true;
    }
    if ('narrate' in st) {
      this.show(null, st.narrate);
      return true;
    }
    if ('ask' in st) {
      const open = st.options.filter((o) => test(s, o.if));
      this.pendingOptions = open.map((o) => o.then);
      this.show(
        st.who ?? null,
        st.ask,
        open.map((o, index) => ({ text: o.text, index })),
      );
      return true;
    }
    if ('if' in st) {
      this.stack.push([...(test(s, st.if) ? st.then : (st.else ?? []))]);
      return false;
    }
    if ('run' in st) {
      if (!SCRIPTS[st.run]) throw new Error(`Unknown script ${st.run}`);
      this.stack.push([...SCRIPTS[st.run]]);
      return false;
    }
    if ('flag' in st) s.flags[st.flag] = st.to ?? true;
    else if ('quest' in st) {
      if (startQuest(s, st.quest))
        this.emit({ t: 'toast', kind: 'quest', text: `New quest: ${this.text(QUESTS[st.quest].title)}` });
    } else if ('give' in st) {
      inv.addItem(s, st.give, st.n);
      this.emit({ t: 'toast', kind: 'item', text: `+ ${ITEMS[st.give].name}${(st.n ?? 1) > 1 ? ` ×${st.n}` : ''}` });
    } else if ('take' in st) inv.removeItem(s, st.take, st.n);
    else if ('gold' in st) {
      s.gold = Math.max(0, s.gold + st.gold);
      this.emit({ t: 'toast', kind: 'item', text: `${st.gold >= 0 ? '+' : '−'} ${Math.abs(st.gold)} gold` });
    } else if ('rep' in st) {
      changeRep(s, st.rep, st.by);
      this.emit({
        t: 'toast',
        kind: 'rep',
        text: `${st.rep === 'agency' ? 'Agency' : 'Main Office'} standing ${st.by >= 0 ? '+' : '−'}${Math.abs(st.by)}`,
      });
    } else if ('rel' in st) {
      const id = resolveId(st.rel);
      s.rel[id] = (s.rel[id] ?? 0) + st.by;
      this.emit({
        t: 'toast',
        kind: 'rep',
        text: `${persona(st.rel).name}: bond ${st.by >= 0 ? '+' : '−'}${Math.abs(st.by)}`,
      });
    } else if ('recruit' in st) this.recruit(st.recruit);
    else if ('battle' in st) {
      this.startBattle(st.battle);
      return true;
    } else if ('warp' in st) this.warp(st.warp, st.x, st.y, st.dir ?? 'down');
    else if ('chapter' in st) {
      s.chapter = st.chapter;
      this.emit({ t: 'chapter', n: st.chapter, title: st.title, sub: st.sub });
    } else if ('season' in st) {
      s.season = st.season;
      this.emit({ t: 'mapChanged', map: s.map });
    } else if ('heal' in st) this.restore();
    else if ('shop' in st) {
      this.view = { ...this.view, mode: 'shop', shop: st.shop, dialogue: null };
      this.emit({ t: 'shop', id: st.shop });
      return true;
    } else if ('fx' in st) this.emit({ t: 'fx', fx: st.fx });
    else if ('music' in st) this.emit({ t: 'music', track: st.music });
    else if ('setClass' in st) {
      changeClass(s.chars.hero, st.setClass).forEach((i) => inv.addItem(s, i));
    } else if ('checkpoint' in st) this.emit({ t: 'checkpoint' });
    else if ('resetBlocks' in st) {
      for (const b of this.map.def.blocks ?? []) {
        delete s.blocks[`${s.map}:${b.id}`];
        this.emit({ t: 'pushed', id: b.id, x: b.x, y: b.y });
      }
    } else if ('ending' in st) {
      s.ending = st.ending;
      this.emit({ t: 'ending', id: st.ending });
    }
    return false;
  }

  private recruit(ref: string) {
    const s = this.state;
    const id = resolveId(ref);
    s.flags[`recruited:${id}`] = true;
    if (s.chars[id]) return;
    s.chars[id] = newCharacter(id, CAST.employees[id]?.classId ?? 'warrior', Math.max(1, s.chars.hero.level));
    const kit: Partial<Record<string, [string, string]>> = {
      sage: ['willowStaff', 'corporateSuit'],
      dragoon: ['ironSabre', 'paddedDeel'],
      ranger: ['hornBow', 'paddedDeel'],
      summoner: ['goldenCalculator', 'paddedDeel'],
    };
    const [w, a] = kit[s.chars[id].classId] ?? ['letterOpener', 'corporateSuit'];
    Object.assign(s.chars[id].equip, { weapon: w, armor: a });
    const t = totalStats(s.chars[id]);
    s.chars[id].hp = t.hp;
    s.chars[id].mp = t.mp;
    if (s.party.length < 4) s.party.push(id);
    this.emit({ t: 'toast', kind: 'party', text: `${persona(id).name} joined the party!` });
  }

  private restore() {
    for (const ch of Object.values(this.state.chars)) {
      const t = totalStats(ch);
      ch.hp = t.hp;
      ch.mp = t.mp;
    }
  }

  /** Quests and conditional people react to every change of state. */
  private afterChange() {
    for (const u of updateQuests(this.state)) {
      this.emit({
        t: 'toast',
        kind: 'quest',
        text: `${u.kind === 'done' ? 'Quest complete' : 'Quest updated'}: ${this.text(u.quest.title)}`,
      });
      if (u.followUp?.length) this.stack.unshift([...u.followUp]);
    }
    const before = this.view.npcs.map((n) => n.key).join();
    const npcs = this.spawnNpcs();
    if (npcs.map((n) => n.key).join() !== before) {
      this.view = { ...this.view, npcs };
    }
    this.emit({ t: 'refresh' });
  }

  // ---- Battle ------------------------------------------------------------------------------------------------

  private startBattle(id: string) {
    const enc = ENCOUNTERS[id];
    if (!enc) throw new Error(`Unknown encounter ${id}`);
    // Anyone who fell earlier gets up with a sliver of HP, so a party is never sent in lifeless.
    for (const m of this.state.party) this.state.chars[m].hp = Math.max(1, this.state.chars[m].hp);
    const battle = createBattle(this.state, enc, this.rng.int(1, 2 ** 30));
    this.view = { ...this.view, mode: 'battle', battle, dialogue: null, spoils: null };
    const events = startBattle(battle);
    this.emit({ t: 'battleStart', events });
    this.settleBattle();
  }

  private battleAction(action: Action) {
    const b = this.view.battle;
    if (this.view.mode !== 'battle' || !b || b.result) return;
    const err = validate(b, action);
    const events = act(b, action);
    this.emit({ t: 'battleEvents', events });
    if (!err) this.settleBattle();
  }

  /** Once decided, copy results back to the game state. The screen is dismissed by 'battleDone'. */
  private settleBattle() {
    const b = this.view.battle!;
    if (!b.result) return;
    const s = this.state;
    for (const u of b.units) if (u.side === 'party') Object.assign(s.chars[u.id], { hp: u.hp, mp: u.mp });
    for (const [i, n] of Object.entries(b.itemsUsed)) inv.removeItem(s, i, n);
    if (b.result !== 'defeat') for (const [i, n] of Object.entries(b.itemsGained)) inv.addItem(s, i, n);
    if (b.result !== 'victory') return;
    for (const u of b.units) if (u.side === 'enemy') s.kills[u.ref] = (s.kills[u.ref] ?? 0) + 1;
    const sp = spoils(b);
    s.gold += sp.gold;
    for (const [i, n] of Object.entries(sp.items)) inv.addItem(s, i, n);
    const levels: NonNullable<SessionView['spoils']>['levels'] = [];
    for (const id of Object.keys(s.chars)) {
      const ch = s.chars[id];
      const active = s.party.includes(id);
      if (active && id !== 'hero' && (s.rel[id] ?? 0) < 40) s.rel[id] = (s.rel[id] ?? 0) + 1;
      // Reserves learn at a reduced rate, so nobody falls hopelessly behind.
      if (gainXp(ch, Math.round(sp.xp * (active ? 1 : 0.7))))
        levels.push({ id, name: charName(s, id), level: ch.level });
    }
    this.view = { ...this.view, spoils: { ...sp, levels } };
  }

  private finishBattle() {
    const b = this.view.battle;
    if (this.view.mode !== 'battle' || !b?.result) return;
    if (b.result === 'defeat') {
      this.view = { ...this.view, mode: 'gameover', battle: null };
      this.stack = [];
      return this.emit({ t: 'gameOver' });
    }
    for (const m of this.state.party) this.state.chars[m].hp = Math.max(1, this.state.chars[m].hp);
    this.view = { ...this.view, mode: 'world', battle: null, spoils: null };
    this.emit({ t: 'battleEnd', result: b.result });
    if (this.stack.length) this.step();
    this.afterChange();
    if (this.stack.length && this.view.mode === 'world') this.step();
  }
}
