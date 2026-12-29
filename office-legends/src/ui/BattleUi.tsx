import { useState } from 'react';
import { game, useUi } from '../app/game';
import { useInput } from '../app/input';
import { enemyArt } from '../game/art/enemies';
import { blockedReason, unit, type Unit } from '../game/combat/engine';
import { STATUS_LABEL } from '../game/core/labels';
import type { SkillDef } from '../game/core/types';
import { SKILLS } from '../game/data/classes/skills';
import { ENEMIES } from '../game/data/enemies/enemies';
import { ITEMS } from '../game/data/items/items';
import { describeItem, describeSkill } from './describe';
import { Art, Bar, Face, Menu, Panel, type Option } from './widgets';

type Pick = { use: SkillDef } | { item: string };
const GOOD = ['atkUp', 'defUp', 'magUp', 'spdUp', 'regen', 'stealth'];

function Commands({ u }: { u: Unit }) {
  const b = game.session!.getView().battle!;
  const [tab, setTab] = useState<'skills' | 'items' | null>(null);
  const [pick, setPick] = useState<Pick | null>(null);
  const [at, setAt] = useState(0);
  const skills = [...u.combos.map((c) => c.skill), ...u.skills];
  const items = Object.keys(b.items).filter((i) => b.items[i] > 0);

  const choose = (p: Pick) => {
    if ('use' in p && !['enemy', 'ally'].includes(p.use.target)) return game.act({ type: 'skill', skill: p.use.id });
    setPick(p);
  };
  const targets = !pick
    ? []
    : b.units.filter((x) => {
        if ('use' in pick)
          return pick.use.target === 'enemy'
            ? x.side === 'enemy' && x.hp > 0
            : x.side === 'party' && (pick.use.revive ? x.hp <= 0 : x.hp > 0);
        return x.side === 'party' && (ITEMS[pick.item].use?.revive ? x.hp <= 0 : x.hp > 0);
      });
  const back = () => {
    setPick(null);
    game.battle({ targets: [] });
  };

  const commands: Option[] = [
    { key: 'attack', label: 'Attack' },
    { key: 'skills', label: 'Skills', disabled: !skills.length },
    { key: 'items', label: 'Items', disabled: !items.length },
    { key: 'defend', label: 'Defend' },
    { key: 'escape', label: 'Escape', disabled: !b.canEscape },
  ];
  const shown = tab === 'skills' ? SKILLS[skills[at]] : null;
  const shownItem = tab === 'items' ? ITEMS[items[at]] : null;
  return (
    <>
      <Panel className="b-cmd">
        <Menu
          label="Command"
          z={3}
          active={!tab && !pick}
          options={commands}
          onPick={(i) => {
            const k = commands[i].key;
            if (k === 'attack') choose({ use: SKILLS.attack });
            else if (k === 'skills' || k === 'items') {
              setAt(0);
              setTab(k);
            } else game.act({ type: k as 'defend' | 'escape' });
          }}
        />
      </Panel>
      <Panel className="b-list">
        {pick ? (
          <>
            <Menu
              key="targets"
              label="Target"
              z={5}
              onCancel={back}
              onMove={(i) => game.battle({ targets: targets[i] ? [targets[i].id] : [] })}
              options={targets.map((t) => ({
                key: t.id,
                label: t.name,
                right: <Bar kind="hp" value={t.hp} max={t.stats.hp} />,
              }))}
              onPick={(i) =>
                game.act(
                  'use' in pick
                    ? { type: 'skill', skill: pick.use.id, target: targets[i].id }
                    : { type: 'item', item: pick.item, target: targets[i].id },
                )
              }
            />
            <p className="desc">
              {targets.length
                ? `${'use' in pick ? pick.use.name : ITEMS[pick.item].name}: choose a target`
                : 'No one can be targeted.'}
            </p>
          </>
        ) : tab === 'skills' ? (
          <>
            <Menu
              key="skills"
              label="Skills"
              z={4}
              cols={2}
              start={at}
              onMove={setAt}
              onCancel={() => setTab(null)}
              options={skills.map((id) => ({
                key: id,
                disabled: !!blockedReason(b, u, id),
                label: (
                  <>
                    {u.combos.some((c) => c.skill === id) && <span className="teal">Pair </span>}
                    {SKILLS[id].name}
                  </>
                ),
                right: SKILLS[id].mp,
              }))}
              onPick={(i) => choose({ use: SKILLS[skills[i]] })}
            />
            <p className="desc">{shown && (blockedReason(b, u, shown.id) ?? shown.desc)}</p>
            <p className="desc dim">{shown && describeSkill(shown)}</p>
          </>
        ) : tab === 'items' ? (
          <>
            <Menu
              key="items"
              label="Items"
              z={4}
              cols={2}
              start={at}
              onMove={setAt}
              onCancel={() => setTab(null)}
              options={items.map((id) => ({ key: id, label: ITEMS[id].name, right: `×${b.items[id]}` }))}
              onPick={(i) => choose({ item: items[i] })}
            />
            <p className="desc">{shownItem && describeItem(shownItem)}</p>
          </>
        ) : (
          <p className="dim">{u.name}’s turn.</p>
        )}
      </Panel>
    </>
  );
}

function Spoils() {
  const v = game.session!.getView().spoils;
  useInput(8, true, (a, r) => a === 'confirm' && !r && game.leaveBattle());
  if (!v) return null;
  return (
    <div className="panel spoils" onClick={() => game.leaveBattle()}>
      <h2>VICTORY</h2>
      <p>
        {v.xp} XP, <span className="gold">{v.gold} gold</span>
      </p>
      {Object.entries(v.items).map(([i, n]) => (
        <p key={i} className="teal">
          {ITEMS[i].name}
          {n > 1 ? ` ×${n}` : ''}
        </p>
      ))}
      {v.levels.map((l) => (
        <p key={l.id} className="good">
          {l.name} reached level {l.level}!
        </p>
      ))}
      {v.levels.length > 0 && <p className="dim">Spend the new skill points in the menu.</p>}
      <p className="gold" style={{ marginTop: 14 }}>
        ▼
      </p>
    </div>
  );
}

export function BattleUi() {
  const { battle: ui } = useUi();
  const b = game.session!.getView().battle;
  if (!ui || !b) return null;
  const u = b.active ? unit(b, b.active) : null;
  const choosing = ui.ready && !b.result && u?.side === 'party';
  return (
    <div className="layer" data-ready={choosing}>
      <div className="b-order" aria-label="Turn order">
        <b>NEXT</b>
        {(choosing && u ? [u.id, ...ui.order.filter((id, i) => i > 0 || id !== u.id)] : ui.order)
          .slice(0, 7)
          .map((id, i) => {
            const x = unit(b, id);
            return (
              <span key={i} className={`o ${x.side === 'enemy' ? 'foe' : ''}`} title={x.name}>
                {x.side === 'party' ? (
                  <Face who={x.ref} scale={1} frame={false} />
                ) : (
                  <Art
                    id={`foe:${ENEMIES[x.ref].sprite}`}
                    draw={() => enemyArt(ENEMIES[x.ref].sprite)}
                    scale={0.75}
                    alt={x.name}
                  />
                )}
              </span>
            );
          })}
      </div>
      {ui.banner && (
        <div className={`panel b-banner ${ui.banner.boss ? 'boss' : ''}`} role="status">
          {ui.banner.text}
        </div>
      )}
      <div className="b-bottom">
        {choosing ? (
          <Commands key={`${u.id}:${u.turns}:${ui.order.join()}`} u={u} />
        ) : (
          <>
            <Panel className="b-cmd">
              <span />
            </Panel>
            <Panel className="b-list">
              <span />
            </Panel>
          </>
        )}
        <Panel className="b-party">
          {b.units
            .filter((x) => x.side === 'party')
            .map((x) => {
              const s = ui.shown[x.id];
              return (
                <div key={x.id} className={`b-unit ${choosing && x.id === u.id ? 'act' : ''} ${s.hp <= 0 ? 'ko' : ''}`}>
                  <span className="nm">{x.name}</span>
                  <span>
                    <span className="num">
                      {s.hp}/{x.stats.hp}
                    </span>
                    <Bar kind="hp" value={s.hp} max={x.stats.hp} />
                  </span>
                  <span>
                    <span className="num">
                      {s.mp}/{x.stats.mp}
                    </span>
                    <Bar kind="mp" value={s.mp} max={x.stats.mp} />
                  </span>
                  <span className="sts">
                    {s.hp <= 0 ? (
                      <em>Fallen</em>
                    ) : (
                      s.status.slice(0, 3).map((k) => (
                        <em key={k} className={GOOD.includes(k) ? 'up' : ''}>
                          {STATUS_LABEL[k]}
                        </em>
                      ))
                    )}
                  </span>
                </div>
              );
            })}
        </Panel>
      </div>
      {ui.result === 'victory' && <Spoils />}
    </div>
  );
}
