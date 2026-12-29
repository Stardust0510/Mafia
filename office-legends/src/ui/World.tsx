import { useEffect, useMemo, useState } from 'react';
import { game, useUi } from '../app/game';
import { useInput } from '../app/input';
import { audio } from '../game/audio/audio';
import { xpForLevel } from '../game/characters/stats';
import type { DialogueView } from '../game/core/session';
import { fill } from '../game/core/text';
import type { GameState } from '../game/core/types';
import { ITEMS, SHOPS } from '../game/data/items/items';
import { QUESTS } from '../game/data/quests/quests';
import { ENDINGS } from '../game/data/story/endings';
import { canEquip, MAX_STACK, sellPrice } from '../game/inventory/inventory';
import { SLOTS } from '../game/save/saves';
import { compileMap } from '../game/world/worldMap';
import { describeItem } from './describe';
import { clock, SaveList } from './Saves';
import { Bar, Face, Hint, Menu, Panel } from './widgets';

const useGameState = () => {
  useUi();
  return game.session!.getState() as GameState;
};

export const mainGoal = (s: GameState) => {
  const on = Object.keys(s.quests).filter((q) => s.quests[q].status === 'active');
  const q = on.find((x) => QUESTS[x].type === 'main') ?? on[0];
  return q ? { title: fill(s, QUESTS[q].title), text: fill(s, QUESTS[q].stages[s.quests[q].stage]?.text ?? '') } : null;
};

export function Hud() {
  const ui = useUi();
  const s = useGameState();
  const v = game.session!.getView();
  const free = v.mode === 'world' && !ui.menu && !ui.busy && !ui.ending;
  useInput(0, free, (a, repeat) => {
    if (repeat) return;
    if (a === 'confirm') game.dispatch({ type: 'interact' });
    if (a === 'cancel') {
      audio.sfx('confirm');
      game.set({ menu: true });
    }
  });
  const goal = mainGoal(s);
  const hero = s.chars.hero;
  return (
    <>
      <Panel className="hud">
        <div className="row">
          <Face who="hero" scale={1.5} />
          <div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span>{s.hero.name}</span>
              <span className="gold">Lv {hero.level}</span>
            </div>
            {(['hp', 'mp'] as const).map((k) => (
              <div className="row" key={k} style={{ gap: 8, height: 20 }}>
                <span className="num dim" style={{ fontSize: 10 }}>
                  {k.toUpperCase()}
                </span>
                <Bar kind={k} value={hero[k]} max={game.stats('hero')[k]} />
                <span className="num" style={{ fontSize: 11 }}>
                  {hero[k]}/{game.stats('hero')[k]}
                </span>
              </div>
            ))}
          </div>
          {s.party
            .filter((id) => id !== 'hero')
            .map((id) => (
              <div key={id} style={{ width: 54 }} title={game.name(id)}>
                <Face who={id} scale={1} />
                <Bar kind="hp" wide value={s.chars[id].hp} max={game.stats(id).hp} />
              </div>
            ))}
        </div>
      </Panel>
      <Panel className="hud-r">
        <div>{compileMap(s.map).def.name}</div>
        <div style={{ fontSize: 24 }}>
          <span className="dim">{s.season[0].toUpperCase() + s.season.slice(1)}</span>
          {'   '}
          <span className="gold">{s.gold} gold</span>
        </div>
        {goal && (
          <p className="goal">
            <span className="teal">{goal.text}</span>
          </p>
        )}
      </Panel>
      {free && s.steps < 40 && (
        <p className="foot">Move: arrows or WASD. Talk or examine: E or Enter. Run: Shift. Menu: Esc</p>
      )}
    </>
  );
}

export const Place = ({ name }: { name: string }) => <div className="place">{name}</div>;

export function Toasts({ lift }: { lift: string }) {
  const { toasts, menu } = useUi();
  return (
    <div className={`toasts ${menu ? 'menu-open' : lift}`} role="status">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function Dialogue({ d }: { d: DialogueView }) {
  const { settings } = useUi();
  const [n, setN] = useState(settings.textSpeed ? 0 : d.text.length);
  const done = n >= d.text.length;
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => {
      setN((x) => x + 2);
      if (n % 4 === 0) audio.sfx('text');
    }, 2000 / settings.textSpeed);
    return () => clearTimeout(t);
  }, [n, done, settings.textSpeed]);
  const next = () => {
    if (!done) return setN(d.text.length);
    if (!d.options.length) {
      audio.sfx('cursor');
      game.dispatch({ type: 'advance' });
    }
  };
  const asking = done && d.options.length > 0;
  useInput(1, !asking, (a, repeat) => (a === 'confirm' || a === 'cancel') && !repeat && next());
  return (
    <>
      <div className={`panel dialogue ${d.who ? '' : 'narr'}`} onClick={next} aria-live="polite">
        {d.who && <Face who={d.who} scale={3} />}
        <div className="grow">
          {d.who && (
            <p className="who">
              {d.name}
              {d.title && <small>{d.title}</small>}
            </p>
          )}
          <p className="say" aria-label={d.text}>
            {d.text.slice(0, n)}
          </p>
        </div>
        {done && !asking && (
          <span className="more" aria-hidden>
            ▼
          </span>
        )}
      </div>
      {asking && (
        <Panel className="choices">
          <Menu
            label="Reply"
            z={2}
            options={d.options.map((o) => ({ key: String(o.index), label: o.text }))}
            onPick={(i) => game.dispatch({ type: 'choose', index: d.options[i].index })}
          />
        </Panel>
      )}
    </>
  );
}

export function Chapter({ n, title, sub }: { n: number; title: string; sub: string }) {
  useInput(90, true, (a, repeat) => !repeat && (a === 'confirm' || a === 'cancel') && game.skipChapter());
  return (
    <div className="chapter" onClick={() => game.skipChapter()}>
      <span>CHAPTER {n}</span>
      <i />
      <h2>{title}</h2>
      <p>{sub}</p>
    </div>
  );
}

export function Shop({ id }: { id: string }) {
  const s = useGameState();
  const [tab, setTab] = useState<'pick' | 'buy' | 'sell'>('pick');
  const [at, setAt] = useState(0);
  const shop = SHOPS[id];
  const list =
    tab === 'sell'
      ? Object.keys(s.inventory).filter((i) => ITEMS[i].category !== 'quest' && ITEMS[i].price)
      : game.session!.stock(id);
  const item = tab === 'pick' ? null : ITEMS[list[Math.min(at, list.length - 1)]];
  return (
    <div className="overlay">
      <Panel
        title={shop.name.toUpperCase()}
        style={{ width: 960, height: 560, display: 'flex', flexDirection: 'column' }}
      >
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ width: 420 }}>
            <Menu
              label="Shop"
              z={5}
              cols={3}
              active={tab === 'pick'}
              options={[
                { key: 'buy', label: 'Buy' },
                { key: 'sell', label: 'Sell' },
                { key: 'leave', label: 'Leave' },
              ]}
              onPick={(i) => (i === 2 ? game.dispatch({ type: 'closeShop' }) : (setAt(0), setTab(i ? 'sell' : 'buy')))}
              onCancel={() => game.dispatch({ type: 'closeShop' })}
            />
          </div>
          <span className="gold">{s.gold} gold</span>
        </div>
        <div className="split" style={{ gridTemplateColumns: '1fr 380px' }}>
          <Menu
            key={tab}
            label="Goods"
            z={6}
            active={tab !== 'pick'}
            onMove={setAt}
            onCancel={() => setTab('pick')}
            options={list.map((i) => {
              const have = s.inventory[i] ?? 0;
              return tab === 'sell'
                ? { key: i, label: `${ITEMS[i].name} ×${have}`, right: sellPrice(i) }
                : {
                    key: i,
                    label: ITEMS[i].name,
                    right: ITEMS[i].price,
                    disabled: s.gold < ITEMS[i].price || have >= MAX_STACK,
                  };
            })}
            onPick={(i) => {
              game.dispatch({ type: tab === 'sell' ? 'sell' : 'buy', item: list[i] });
              audio.sfx('item');
            }}
          />
          {item ? (
            <div className="col">
              <p className="gold">{item.name}</p>
              <p>{item.desc}</p>
              <p className="teal">{describeItem(item)}</p>
              <p className="dim">You have {s.inventory[item.id] ?? 0}.</p>
              {['weapon', 'armor', 'accessory'].includes(item.category) && (
                <p>
                  {Object.keys(s.chars).map((c) => (
                    <span key={c} className={canEquip(s, c, item.id) ? 'good' : 'dim'} style={{ marginRight: 14 }}>
                      {game.name(c)}
                    </span>
                  ))}
                  <br />
                  <span className="dim">Green names can equip it.</span>
                </p>
              )}
            </div>
          ) : (
            <p className="dim">{tab === 'sell' ? 'Nothing to sell.' : 'What will it be?'}</p>
          )}
        </div>
      </Panel>
    </div>
  );
}

export function GameOver() {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="full"
      style={{ background: '#0b0510', display: 'grid', placeContent: 'center', gap: 28, justifyItems: 'center' }}
    >
      <h2 style={{ font: '34px var(--head)', color: 'var(--rust)' }}>THE PAGE GOES BLANK</h2>
      <p style={{ maxWidth: 640, textAlign: 'center' }}>
        Your party has fallen. The ledger still remembers where you last stood.
      </p>
      {open ? (
        <Panel title="LOAD GAME" style={{ width: 860 }}>
          <SaveList mode="load" z={20} slots={SLOTS} onBack={() => setOpen(false)} />
        </Panel>
      ) : (
        <Panel style={{ width: 380 }}>
          <Menu
            label="Game over"
            z={10}
            options={[
              { key: 'auto', label: 'Return to last checkpoint' },
              { key: 'load', label: 'Load Game' },
              { key: 'title', label: 'Title screen' },
            ]}
            onPick={(i) =>
              i === 0
                ? void game.load('auto').then((ok) => !ok && setOpen(true))
                : i === 1
                  ? setOpen(true)
                  : game.toTitle()
            }
          />
        </Panel>
      )}
    </div>
  );
}

export function Ending({ id }: { id: string }) {
  const s = useGameState();
  const e = ENDINGS[id];
  const facts = useMemo(() => {
    const done = Object.values(s.quests).filter((q) => q.status === 'done').length;
    return `Level ${s.chars.hero.level}, ${Object.keys(s.chars).length - 1} allies, ${done} of ${Object.keys(QUESTS).length} quests, ${clock(s.playMs)} played. ${xpForLevel(s.chars.hero.level + 1) - s.chars.hero.xp} XP to the next level.`;
    // Shown once; the state does not change while this screen is open.
  }, []);
  return (
    <div
      className="full"
      style={{ display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 26, textAlign: 'center' }}
    >
      <span className="num dim">END OF THE FIRST SEAL</span>
      <h2 style={{ font: '30px/1.3 var(--head)', color: 'var(--gold)' }}>{e.title}</h2>
      <p style={{ maxWidth: 760, fontSize: 32 }}>{e.text}</p>
      <p className="dim" style={{ maxWidth: 760 }}>
        {facts}
      </p>
      <p style={{ maxWidth: 760 }}>
        Four seals remain. This is where the current version of the story stops. You can keep exploring and finish side
        quests.
      </p>
      <Panel style={{ width: 340 }}>
        <Menu
          label="After the ending"
          z={30}
          options={[
            { key: 'stay', label: 'Keep exploring' },
            { key: 'title', label: 'Title screen' },
          ]}
          onPick={(i) => (i ? game.toTitle() : game.set({ ending: null }))}
        />
      </Panel>
      <Hint>Your progress has been saved.</Hint>
    </div>
  );
}
