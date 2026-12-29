import { useMemo, useState } from 'react';
import { game, useUi } from '../app/game';
import { audio } from '../game/audio/audio';
import { treeArt } from '../game/art/props';
import { structureArt } from '../game/art/structures';
import { paintGround, T } from '../game/art/tiles';
import { CAST, persona } from '../game/characters/cast';
import { canLearn, combosFor, EQUIP_SLOTS, totalStats, xpForLevel } from '../game/characters/stats';
import { fill } from '../game/core/text';
import type { EquipSlot, GameState, Season, Stats } from '../game/core/types';
import { CLASSES } from '../game/data/classes/classes';
import { SKILLS } from '../game/data/classes/skills';
import { ITEMS } from '../game/data/items/items';
import { QUESTS } from '../game/data/quests/quests';
import { FACTIONS, standing } from '../game/factions/factions';
import { canEquip } from '../game/inventory/inventory';
import { compileMap } from '../game/world/worldMap';
import { cap, describeItem, describeSkill } from './describe';
import { clock, SaveList } from './Saves';
import { SettingsPanel } from './SettingsPanel';
import { Art, Bar, Face, Hint, Menu, Panel } from './widgets';

const STATS: (keyof Stats)[] = ['hp', 'mp', 'atk', 'def', 'mag', 'spd', 'crit', 'acc', 'eva'];
const show = (k: keyof Stats, v: number) => (['crit', 'acc', 'eva'].includes(k) ? `${Math.round(v * 100)}%` : v);
const TABS = [
  'Characters',
  'Inventory',
  'Equipment',
  'Skills',
  'Party',
  'Quests',
  'Map',
  'Factions',
  'Save',
  'Load',
  'Settings',
  'Title screen',
] as const;
type Tab = (typeof TABS)[number];

interface PageProps {
  s: GameState;
  active: boolean;
  onBack: () => void;
}
const Z = 12;

function CharHead({ s, id }: { s: GameState; id: string }) {
  const c = s.chars[id];
  const t = totalStats(c);
  const [from, to] = [xpForLevel(c.level), xpForLevel(c.level + 1)];
  return (
    <div className="row">
      <Face who={id} scale={2} />
      <div className="grow">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span>
            {game.name(id)} <span className="dim">{CLASSES[c.classId].name}</span>
          </span>
          <span className="gold">Lv {c.level}</span>
        </div>
        <div className="row">
          <span className="num" style={{ width: 104 }}>
            {c.hp}/{t.hp}
          </span>
          <Bar kind="hp" value={c.hp} max={t.hp} wide />
        </div>
        <div className="row">
          <span className="num" style={{ width: 104 }}>
            {c.mp}/{t.mp}
          </span>
          <Bar kind="mp" value={c.mp} max={t.mp} wide />
        </div>
        <div className="row">
          <span className="num dim" style={{ width: 104 }}>
            XP {c.xp}
          </span>
          <Bar kind="xp" value={c.xp - from} max={to - from} wide />
        </div>
      </div>
    </div>
  );
}

function StatGrid({ stats, next }: { stats: Stats; next?: Stats }) {
  return (
    <div className="stat">
      {STATS.map((k) => {
        const d = next ? next[k] - stats[k] : 0;
        return (
          <div key={k}>
            <span className="dim">{k.toUpperCase()}</span>
            <b className={d > 0.001 ? 'good' : d < -0.001 ? 'bad' : ''}>{show(k, next ? next[k] : stats[k])}</b>
          </div>
        );
      })}
    </div>
  );
}

const ids = (s: GameState) => [...s.party, ...Object.keys(s.chars).filter((c) => !s.party.includes(c))];

function Characters({ s, active, onBack }: PageProps) {
  const [at, setAt] = useState(0);
  const all = ids(s);
  const id = all[Math.min(at, all.length - 1)];
  const e = CAST.employees[id];
  const c = s.chars[id];
  const pairs = combosFor(s, id);
  return (
    <div className="split" style={{ gridTemplateColumns: '230px 1fr' }}>
      <Menu
        label="Characters"
        z={Z}
        active={active}
        onMove={setAt}
        onPick={() => {}}
        onCancel={onBack}
        options={all.map((x) => ({ key: x, label: game.name(x), right: s.party.includes(x) ? '' : 'Reserve' }))}
      />
      <div className="col" style={{ overflowY: 'auto' }}>
        <CharHead s={s} id={id} />
        <StatGrid stats={totalStats(c)} />
        <p style={{ fontSize: 25 }}>
          <span className="gold">{CLASSES[c.classId].name}.</span> {CLASSES[c.classId].desc}
        </p>
        <p style={{ fontSize: 25 }}>
          <span className="dim">Equipped:</span>{' '}
          {EQUIP_SLOTS.map((x) => c.equip[x])
            .filter(Boolean)
            .map((x) => ITEMS[x!].name)
            .join(', ') || 'nothing'}
        </p>
        {/* Only facts present in the roster record are shown; blanks stay blank. */}
        {e && (
          <p style={{ fontSize: 25 }}>
            <span className="dim">{[e.jobTitle, e.department].filter(Boolean).join(', ')}.</span> {e.personality}
          </p>
        )}
        {e && (
          <p style={{ fontSize: 25 }}>
            <span className="dim">Bond with {s.hero.name}:</span> {s.rel[id] ?? 0}
          </p>
        )}
        {pairs.length > 0 && (
          <p style={{ fontSize: 25 }}>
            <span className="teal">Pair skills:</span>{' '}
            {pairs.map((p) => `${SKILLS[p.skill].name} (with ${game.name(p.partner)})`).join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}

function Inventory({ s, active, onBack }: PageProps) {
  const [at, setAt] = useState(0);
  const [use, setUse] = useState<string | null>(null);
  const order = ['consumable', 'weapon', 'armor', 'accessory', 'quest', 'collectible'];
  const list = Object.keys(s.inventory).sort(
    (a, b) => order.indexOf(ITEMS[a].category) - order.indexOf(ITEMS[b].category),
  );
  const item = ITEMS[list[Math.min(at, list.length - 1)]];
  const using = use && s.inventory[use] ? use : null;
  const all = ids(s);
  if (!list.length)
    return (
      <Menu
        label="Inventory"
        z={Z}
        active={active}
        onPick={onBack}
        onCancel={onBack}
        options={[{ key: 'none', label: 'Your bag is empty.' }]}
      />
    );
  return (
    <div className="split" style={{ gridTemplateColumns: '1fr 350px' }}>
      <Menu
        label="Inventory"
        z={Z}
        active={active && !using}
        onMove={setAt}
        onCancel={onBack}
        options={list.map((i) => ({ key: i, label: ITEMS[i].name, right: `×${s.inventory[i]}` }))}
        onPick={(i) => (ITEMS[list[i]].use ? setUse(list[i]) : audio.sfx('error'))}
      />
      <div className="col">
        <p className="gold">
          {item.name} <span className="dim">{item.category === 'quest' ? 'Quest item' : cap(item.category)}</span>
        </p>
        <p>{item.desc}</p>
        <p className="teal">{describeItem(item)}</p>
        {using && (
          <>
            <p className="dim">Use on whom?</p>
            <Menu
              label="Use on"
              z={Z + 2}
              active={active}
              onCancel={() => setUse(null)}
              options={all.map((c) => ({
                key: c,
                label: game.name(c),
                right: `${s.chars[c].hp}/${game.stats(c).hp}  ${s.chars[c].mp}/${game.stats(c).mp}`,
              }))}
              onPick={(i) => {
                const before = s.inventory[using] ?? 0;
                game.dispatch({ type: 'useItem', item: using, on: all[i] });
                if ((s.inventory[using] ?? 0) < before) audio.sfx('heal');
                else {
                  audio.sfx('error');
                  game.toast('It would have no effect now.');
                }
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Equipment({ s, active, onBack }: PageProps) {
  const all = ids(s);
  const [who, setWho] = useState(0);
  const [slot, setSlot] = useState<EquipSlot | null>(null);
  const [at, setAt] = useState(0);
  const [row, setRow] = useState(0);
  const id = all[who];
  const c = s.chars[id];
  const list = slot
    ? [
        ...(c.equip[slot] ? ['-'] : []),
        ...Object.keys(s.inventory).filter((i) => ITEMS[i].category === slot && canEquip(s, id, i)),
      ]
    : [];
  const pick = list[Math.min(at, list.length - 1)];
  const next =
    slot && pick ? totalStats({ ...c, equip: { ...c.equip, [slot]: pick === '-' ? null : pick } }) : undefined;
  const look = slot
    ? pick && pick !== '-'
      ? ITEMS[pick]
      : null
    : c.equip[EQUIP_SLOTS[row]]
      ? ITEMS[c.equip[EQUIP_SLOTS[row]]!]
      : null;
  return (
    <div className="split" style={{ gridTemplateColumns: '1fr 400px' }}>
      <div className="col">
        <CharHead s={s} id={id} />
        <Menu
          label="Equipment slots"
          z={Z}
          active={active && !slot}
          onCancel={onBack}
          onMove={setRow}
          onSide={(by) => setWho((who + by + all.length) % all.length)}
          options={EQUIP_SLOTS.map((x) => ({
            key: x,
            label: (
              <>
                <span className="dim" style={{ display: 'inline-block', width: 110 }}>
                  {cap(x)}
                </span>{' '}
                {c.equip[x] ? ITEMS[c.equip[x]!].name : 'Empty'}
              </>
            ),
          }))}
          onPick={(i) => {
            setAt(0);
            setSlot(EQUIP_SLOTS[i]);
          }}
        />
        <StatGrid stats={totalStats(c)} next={next} />
        {look && (
          <p style={{ fontSize: 25 }}>
            <span className="gold">{look.name}.</span> {look.desc} <span className="teal">{describeItem(look)}</span>
          </p>
        )}
      </div>
      <div className="col">
        {slot ? (
          <Menu
            key={slot}
            label={`Choose ${slot}`}
            z={Z + 2}
            active={active}
            onMove={setAt}
            onCancel={() => setSlot(null)}
            options={
              list.length
                ? list.map((i) => ({
                    key: i,
                    label: i === '-' ? 'Take off' : ITEMS[i].name,
                    right: i === '-' ? '' : `×${s.inventory[i]}`,
                  }))
                : [{ key: 'none', label: 'Nothing suitable in your bag.' }]
            }
            onPick={(i) => {
              if (list[i])
                game.dispatch(
                  list[i] === '-' ? { type: 'unequip', slot, on: id } : { type: 'equip', item: list[i], on: id },
                );
              setSlot(null);
            }}
          />
        ) : (
          <Hint>Pick a slot to change it.{all.length > 1 && ' Left and right switch character.'}</Hint>
        )}
      </div>
    </div>
  );
}

function Skills({ s, active, onBack }: PageProps) {
  const all = ids(s);
  const [who, setWho] = useState(0);
  const [at, setAt] = useState(0);
  const id = all[who];
  const c = s.chars[id];
  const tree = CLASSES[c.classId].tree;
  const known = [...new Set([...c.skills])];
  const rows = [
    ...known.map((k) => ({ skill: k, node: undefined })),
    ...tree.filter((n) => !known.includes(n.skill)).map((n) => ({ skill: n.skill, node: n })),
  ];
  const r = rows[Math.min(at, rows.length - 1)];
  const need = (n: (typeof tree)[number]) =>
    [
      c.level < n.level && `level ${n.level}`,
      ...(n.requires ?? []).filter((x) => !known.includes(x)).map((x) => SKILLS[x].name),
      c.sp < n.cost && `${n.cost} skill points`,
    ]
      .filter(Boolean)
      .join(', ');
  return (
    <div className="split" style={{ gridTemplateColumns: '1fr 380px' }}>
      <div className="col">
        <CharHead s={s} id={id} />
        <p>
          <span className="gold">{c.sp}</span> skill {c.sp === 1 ? 'point' : 'points'} to spend
        </p>
        <Menu
          label="Skill tree"
          z={Z}
          active={active}
          onMove={setAt}
          onCancel={onBack}
          onSide={(by) => setWho((who + by + all.length) % all.length)}
          options={rows.map(({ skill, node }) => ({
            key: skill,
            label: <span className={node ? (canLearn(c, skill) ? 'good' : 'dim') : ''}>{SKILLS[skill].name}</span>,
            right: node
              ? canLearn(c, skill)
                ? `Learn (${node.cost})`
                : `Level ${node.level}`
              : `${SKILLS[skill].mp} MP`,
          }))}
          onPick={(i) => {
            const x = rows[i];
            if (!x.node) return;
            if (!canLearn(c, x.skill)) return audio.sfx('error');
            game.dispatch({ type: 'learn', skill: x.skill, on: id });
            audio.sfx('level');
          }}
        />
      </div>
      <div className="col">
        <p className="gold">{SKILLS[r.skill].name}</p>
        <p>{SKILLS[r.skill].desc}</p>
        <p className="teal">{describeSkill(SKILLS[r.skill])}</p>
        {r.node && !canLearn(c, r.skill) && <p className="bad">Needs {need(r.node)}.</p>}
        {all.length > 1 && <Hint>Left and right switch character.</Hint>}
      </div>
    </div>
  );
}

function Party({ s, active, onBack }: PageProps) {
  const all = ids(s);
  return (
    <>
      <Menu
        label="Party"
        z={Z}
        active={active}
        onCancel={onBack}
        options={all.map((id) => ({
          key: id,
          label: (
            <span className="row">
              <Face who={id} scale={1.25} />
              <span>
                {game.name(id)}{' '}
                <span className="dim">
                  Lv {s.chars[id].level} {CLASSES[s.chars[id].classId].name}
                </span>
              </span>
            </span>
          ),
          right: id === 'hero' ? 'Leader' : s.party.includes(id) ? <span className="good">In party</span> : 'Reserve',
        }))}
        onPick={(i) => {
          const id = all[i];
          if (id === 'hero') return audio.sfx('error');
          const party = s.party.includes(id) ? s.party.filter((x) => x !== id) : [...s.party, id];
          if (party.length > 4)
            return game.toast('Four people can travel together. Send someone to the reserve first.');
          game.dispatch({ type: 'setParty', party });
        }}
      />
      <Hint>Up to four travel together. Reserves still gain some experience.</Hint>
    </>
  );
}

function Quests({ s, active, onBack }: PageProps) {
  const [at, setAt] = useState(0);
  const list = Object.keys(s.quests).sort(
    (a, b) =>
      Number(s.quests[a].status === 'done') - Number(s.quests[b].status === 'done') ||
      Number(QUESTS[b].type === 'main') - Number(QUESTS[a].type === 'main'),
  );
  const id = list[Math.min(at, list.length - 1)];
  const q = id ? QUESTS[id] : null;
  const st = id ? s.quests[id] : null;
  return (
    <div className="split" style={{ gridTemplateColumns: '360px 1fr' }}>
      <Menu
        label="Quests"
        z={Z}
        active={active}
        onMove={setAt}
        onPick={() => {}}
        onCancel={onBack}
        options={
          list.length
            ? list.map((x) => ({
                key: x,
                label: (
                  <span className={s.quests[x].status === 'done' ? 'dim' : QUESTS[x].type === 'main' ? 'gold' : ''}>
                    {fill(s, QUESTS[x].title)}
                  </span>
                ),
                right: s.quests[x].status === 'done' ? 'Done' : '',
              }))
            : [{ key: 'none', label: 'No quests yet.' }]
        }
      />
      {q && st && (
        <div className="col" style={{ overflowY: 'auto' }}>
          <p className="gold">
            {fill(s, q.title)}{' '}
            <span className="dim">
              {cap(q.type)} quest from {persona(q.giver).name}
            </span>
          </p>
          <p>{fill(s, q.desc)}</p>
          {q.stages.map((g, i) => {
            const done = st.status === 'done' || i < st.stage;
            if (!done && i > st.stage) return null;
            return (
              <p key={i} className={done ? 'dim' : 'teal'}>
                {done ? '✓' : '▸'} {fill(s, g.text)}
              </p>
            );
          })}
          <p className="dim">
            Reward:{' '}
            {[
              q.rewards.xp && `${q.rewards.xp} XP`,
              q.rewards.gold && `${q.rewards.gold} gold`,
              ...Object.entries(q.rewards.items ?? {}).map(([i, n]) => ITEMS[i].name + (n > 1 ? ` ×${n}` : '')),
            ]
              .filter(Boolean)
              .join(', ') || 'none'}
          </p>
        </div>
      )}
    </div>
  );
}

function cityMap(season: Season): HTMLCanvasElement {
  const m = compileMap('ub');
  const c = document.createElement('canvas');
  c.width = m.w * T;
  c.height = m.h * T;
  const x = c.getContext('2d')!;
  x.drawImage(paintGround(m, season), 0, 0);
  for (let y = 0; y < m.h; y++)
    for (let k = 0; k < m.w; k++)
      if (m.tiles[y][k] === 'tree') x.drawImage(treeArt((k * 7 + y) % 3, season), k * T - 8, (y + 1) * T - 56);
  for (const b of [...m.def.structures!].sort((a, z) => a.y + a.h - z.y - z.h)) {
    const a = structureArt(b.kind, b.w, b.h, season);
    x.drawImage(a.canvas, b.x * T, b.y * T - a.oy);
  }
  return c;
}

function MapPage({ s, active, onBack }: PageProps) {
  const m = compileMap('ub');
  // Indoors, mark the door you came in by: follow exits outwards until the city.
  const at = useMemo(() => {
    if (s.map === 'ub') return { x: s.x + 0.5, y: s.y + 0.5 };
    const doors = m.def.exits ?? [];
    const seen = new Set<string>();
    const reach = (id: string, goal: string): boolean => {
      if (id === goal) return true;
      seen.add(id);
      return (compileMap(id).def.exits ?? []).some((e) => e.to !== 'ub' && !seen.has(e.to) && reach(e.to, goal));
    };
    const d = doors.find((e) => reach(e.to, s.map));
    return d ? { x: d.x + (d.w ?? 1) / 2, y: d.y } : { x: 29.5, y: 68 };
  }, [s.map, s.x, s.y, m]);
  const places: [string, number, number][] = [
    ['Main Office', 18, 17.5],
    ['Dept. Store', 6, 19.5],
    ['Sükhbaatar Square', 41, 20],
    ['Café', 26, 22.5],
    ['Rating Agency', 70, 33.8],
    ['Blue Sky', 41, 45.8],
    ['Ger District', 40, 1.5],
    ['Zaisan Memorial', 29.5, 64],
    ['Amusement Park', 57, 46.9],
  ];
  return (
    <div className="split" style={{ gridTemplateColumns: '590px 1fr' }}>
      <div className="map">
        <Art id={`city:${s.season}`} draw={() => cityMap(s.season)} scale={0.45} alt="Map of Ulaanbaatar" />
        {places.map(([n, x, y]) => (
          <span
            key={n}
            className="abs"
            style={{
              left: `${(x / m.w) * 100}%`,
              top: `${(y / m.h) * 100}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: 18,
              lineHeight: 1,
              padding: '1px 5px 3px',
              background: '#0d0a1ad9',
              whiteSpace: 'nowrap',
            }}
          >
            {n}
          </span>
        ))}
        <i className="you" style={{ left: `${(at.x / m.w) * 100}%`, top: `${(at.y / m.h) * 100}%` }} />
      </div>
      <div className="col">
        <Menu
          label="Map"
          z={Z}
          active={active}
          onPick={onBack}
          onCancel={onBack}
          options={[{ key: 'back', label: 'Back' }]}
        />
        <p className="gold">You are here</p>
        <p>{compileMap(s.map).def.name}</p>
        <p className="gold">Visited</p>
        <p className="dim" style={{ fontSize: 23, lineHeight: 1.15 }}>
          {s.visited.map((v) => compileMap(v).def.name).join(', ')}
        </p>
      </div>
    </div>
  );
}

function Factions({ s, active, onBack }: PageProps) {
  return (
    <div className="col">
      <Menu
        label="Factions"
        z={Z}
        active={active}
        onPick={onBack}
        onCancel={onBack}
        options={[{ key: 'back', label: 'Back' }]}
      />
      {(Object.keys(FACTIONS) as (keyof typeof FACTIONS)[]).map((f) => (
        <div key={f} className="col" style={{ gap: 8, marginBottom: 18 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="gold">{FACTIONS[f].name}</span>
            <span>
              {standing(s.rep[f])}{' '}
              <span className="dim">
                {s.rep[f] > 0 ? '+' : ''}
                {s.rep[f]}
              </span>
            </span>
          </div>
          <div className="scale">
            <i style={{ left: `${(s.rep[f] + 100) / 2}%` }} />
          </div>
          <p>
            “{FACTIONS[f].motto}” <span className="dim">{FACTIONS[f].stance}</span>
          </p>
        </div>
      ))}
      <Hint>The two organisations are independent. Good standing unlocks extra goods in some shops.</Hint>
    </div>
  );
}

const SAVE_TO = ['slot1', 'slot2', 'slot3'] as const;
const LOAD_FROM = ['auto', ...SAVE_TO] as const;
const PAGES: Partial<Record<Tab, (p: PageProps) => React.ReactNode>> = {
  Characters,
  Inventory,
  Equipment,
  Skills,
  Party,
  Quests,
  Map: MapPage,
  Factions,
};

export function GameMenu() {
  useUi();
  const s = game.session!.getState() as GameState;
  const [at, setAt] = useState(0);
  const [inside, setInside] = useState(false);
  const tab = TABS[at];
  const Page = PAGES[tab];
  const back = () => setInside(false);
  return (
    <div className="gm">
      <div className="side">
        <Panel>
          <Menu
            label="Game menu"
            tabs
            z={10}
            active={!inside}
            onMove={setAt}
            onPick={() => setInside(true)}
            onCancel={() => game.set({ menu: false })}
            options={TABS.map((t) => ({ key: t, label: t }))}
          />
        </Panel>
        <Panel className="grow" style={{ fontSize: 24, lineHeight: 1.2 }}>
          <p className="gold">{s.gold} gold</p>
          <p>Chapter {Math.max(1, s.chapter)}</p>
          <p>{cap(s.season)}</p>
          <p className="dim">Played {clock(s.playMs)}</p>
        </Panel>
      </div>
      <Panel className="page" title={tab.toUpperCase()}>
        {Page && <Page key={tab} s={s} active={inside} onBack={back} />}
        {tab === 'Save' && <SaveList mode="save" z={Z} slots={SAVE_TO} active={inside} onBack={back} />}
        {tab === 'Load' && <SaveList mode="load" z={Z} slots={LOAD_FROM} active={inside} onBack={back} />}
        {tab === 'Settings' && <SettingsPanel z={Z} active={inside} onBack={back} />}
        {tab === 'Title screen' && (
          <>
            <Menu
              label="Leave the game"
              z={Z}
              active={inside}
              start={1}
              onCancel={back}
              onPick={(i) => (i ? back() : game.toTitle())}
              options={[
                { key: 'leave', label: 'Go to the title screen' },
                { key: 'stay', label: 'Keep playing' },
              ]}
            />
            <Hint>Anything since your last save or autosave will be lost.</Hint>
          </>
        )}
      </Panel>
    </div>
  );
}
