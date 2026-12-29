import { useEffect, useRef, useState } from 'react';
import { game } from '../app/game';
import { useInput } from '../app/input';
import { battler, walkSheet } from '../game/art/characters';
import { CLOTH, HAIR, SKIN } from '../game/art/palette';
import { baseStats } from '../game/characters/stats';
import type { ClassId, HeroProfile, Look } from '../game/core/types';
import { CLASSES } from '../game/data/classes/classes';
import { SKILLS } from '../game/data/classes/skills';
import { ITEMS } from '../game/data/items/items';
import { Art, Face, Hint, Menu, Panel } from './widgets';

const HAIRS: Look['hair'][] = ['short', 'long', 'bun', 'braids', 'spiky', 'bob', 'bald'];
const OUTFITS: Look['outfit'][] = ['suit', 'deel', 'casual', 'coat', 'robe', 'armor'];
const HATS: (Look['hat'] | undefined)[] = [undefined, 'fur', 'hood', 'circlet', 'helm'];
const WHO: HeroProfile['presentation'][] = ['neutral', 'feminine', 'masculine'];
const STARTERS = (Object.keys(CLASSES) as ClassId[]).filter((c) => CLASSES[c].starter);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function WalkPreview({ look }: { look: Look }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const sheet = walkSheet(look);
    let n = 0;
    const draw = () => {
      const c = ref.current?.getContext('2d');
      if (!c) return;
      c.clearRect(0, 0, 16, 24);
      const row = [0, 1, 3, 2][Math.floor(n / 6) % 4];
      c.drawImage(sheet, [0, 16, 0, 32][n % 4], row * 24, 16, 24, 0, 0, 16, 24);
      n++;
    };
    draw();
    const t = setInterval(draw, 190);
    return () => clearInterval(t);
  }, [look]);
  return <canvas ref={ref} width={16} height={24} className="px" style={{ width: 96, height: 144 }} />;
}

export function Create() {
  const [name, setName] = useState('');
  const [presentation, setWho] = useState<HeroProfile['presentation']>('neutral');
  const [look, setLook] = useState<Look>({ skin: 1, hair: 'short', hairColor: 0, outfit: 'suit', color: 0, trim: 2 });
  const [step, setStep] = useState<'look' | 'class' | 'kit'>('look');
  const [cls, setCls] = useState<ClassId>('warrior');
  const [at, setAt] = useState(0);
  const box = useRef<HTMLInputElement>(null);
  const [typing, setTyping] = useState(false);
  const put = (p: Partial<Look>) => setLook((l) => ({ ...l, ...p }));
  const turn = <T,>(vals: T[], v: T, by: number) => vals[(vals.indexOf(v) + by + vals.length) % vals.length];
  const sw = (c: string) => <i className="swatch" style={{ background: c }} />;
  const wrap = (n: number, by: number, len: number) => (n + by + len) % len;

  // Naming uses a real text field, so any keyboard layout (Cyrillic included) works.
  useInput(5, typing, (a) => (a === 'confirm' || a === 'cancel' || a === 'down') && box.current?.blur());

  const rows: { key: string; label: string; right: React.ReactNode; side: (by: 1 | -1) => void }[] = [
    { key: 'who', label: 'Presentation', right: cap(presentation), side: (b) => setWho(turn(WHO, presentation, b)) },
    // The last skin ramp belongs to spirits.
    {
      key: 'skin',
      label: 'Skin',
      right: sw(SKIN[look.skin][3]),
      side: (b) => put({ skin: wrap(look.skin, b, SKIN.length - 1) }),
    },
    { key: 'hair', label: 'Hairstyle', right: cap(look.hair), side: (b) => put({ hair: turn(HAIRS, look.hair, b) }) },
    {
      key: 'hairColor',
      label: 'Hair colour',
      right: sw(HAIR[look.hairColor][3]),
      side: (b) => put({ hairColor: wrap(look.hairColor, b, HAIR.length) }),
    },
    {
      key: 'outfit',
      label: 'Outfit',
      right: cap(look.outfit),
      side: (b) => put({ outfit: turn(OUTFITS, look.outfit, b) }),
    },
    {
      key: 'color',
      label: 'Outfit colour',
      right: sw(CLOTH[look.color][3]),
      side: (b) => put({ color: wrap(look.color, b, CLOTH.length) }),
    },
    {
      key: 'trim',
      label: 'Accent colour',
      right: sw(CLOTH[look.trim][3]),
      side: (b) => put({ trim: wrap(look.trim, b, CLOTH.length) }),
    },
    {
      key: 'hat',
      label: 'Headwear',
      right: look.hat ? cap(look.hat) : 'None',
      side: (b) => put({ hat: turn(HATS, look.hat, b) }),
    },
    {
      key: 'face',
      label: 'Face',
      right: look.glasses && look.beard ? 'Glasses, beard' : look.glasses ? 'Glasses' : look.beard ? 'Beard' : 'Plain',
      side: (b) => {
        const n = wrap((look.glasses ? 1 : 0) + (look.beard ? 2 : 0), b, 4);
        put({ glasses: !!(n & 1), beard: !!(n & 2) });
      },
    },
  ];
  const lookMenu = [
    {
      key: 'name',
      label: 'Name',
      right: (
        <input
          ref={box}
          type="text"
          className="namebox"
          value={name}
          maxLength={12}
          placeholder="Type a name"
          aria-label="Name"
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
          onChange={(e) => setName(e.target.value)}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    ...rows,
    { key: 'next', label: <span className="gold">Choose a class</span> },
  ];
  const c = CLASSES[cls];
  const st = baseStats(cls, 1);
  return (
    <div className="full" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 16 }}>
      <Panel title={step === 'look' ? 'WHO ARE YOU?' : step === 'class' ? 'CHOOSE A CLASS' : 'STARTING EQUIPMENT'}>
        {step === 'look' && (
          <Menu
            key="look"
            label="Appearance"
            z={2}
            active={!typing}
            options={lookMenu}
            onMove={setAt}
            onSide={(by) => rows[at - 1]?.side(by)}
            onPick={(i) => {
              if (i === 0) {
                // After the click that chose this row has finished moving focus.
                setTimeout(() => box.current?.focus());
              } else if (rows[i - 1]) rows[i - 1].side(1);
              else setStep('class');
            }}
            onCancel={() => game.set({ screen: 'title' })}
          />
        )}
        {step === 'class' && (
          <Menu
            key="class"
            label="Class"
            z={2}
            start={STARTERS.indexOf(cls)}
            onMove={(i) => setCls(STARTERS[i])}
            options={STARTERS.map((id) => ({
              key: id,
              label: (
                <span>
                  {CLASSES[id].name}
                  <br />
                  <span className="dim" style={{ fontSize: 24 }}>
                    {CLASSES[id].desc}
                  </span>
                </span>
              ),
            }))}
            onPick={(i) => {
              setCls(STARTERS[i]);
              setStep('kit');
            }}
            onCancel={() => setStep('look')}
          />
        )}
        {step === 'kit' && (
          <Menu
            key="kit"
            label="Starting equipment"
            z={2}
            options={c.kits.map((k) => ({
              key: k.name,
              label: (
                <span>
                  {k.name}
                  <br />
                  <span className="dim" style={{ fontSize: 24 }}>
                    {[
                      ...Object.values(k.equip).map((i) => ITEMS[i].name),
                      ...Object.entries(k.items).map(([i, n]) => `${ITEMS[i].name} ×${n}`),
                    ].join(', ')}
                  </span>
                </span>
              ),
            }))}
            onPick={(i) => game.start({ name: name.trim() || 'Alex', presentation, look }, cls, i)}
            onCancel={() => setStep('class')}
          />
        )}
        <Hint>
          {step === 'look'
            ? typing
              ? 'Press Enter when done.'
              : 'Left and right change a choice. An empty name becomes Alex.'
            : step === 'class'
              ? 'You can change class later, at the class stones of Nomt.'
              : 'Choose a kit to begin your first day.'}
        </Hint>
      </Panel>
      <Panel>
        <div className="row" style={{ justifyContent: 'center', gap: 26 }}>
          <Face look={look} scale={4} />
          <WalkPreview look={look} />
        </div>
        <p style={{ textAlign: 'center', margin: '12px 0 6px', fontSize: 34 }}>{name.trim() || 'Alex'}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {(['idle', 'attack'] as const).map((p) => (
            <Art key={p} id={`b:${JSON.stringify(look)}:${cls}:${p}`} draw={() => battler(look, cls, p)} scale={3} />
          ))}
        </div>
        <p className="gold" style={{ marginTop: 8 }}>
          {c.name} <span className="dim">{c.tagline}</span>
        </p>
        <div className="stat" style={{ fontSize: 24, margin: '6px 0' }}>
          {(['hp', 'mp', 'atk', 'def', 'mag', 'spd'] as const).map((k) => (
            <div key={k}>
              <span className="dim">{k.toUpperCase()}</span>
              <b>{st[k]}</b>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 24 }}>
          <span className="dim">Starts with</span> {c.startSkills.map((x) => SKILLS[x].name).join(', ')}
        </p>
      </Panel>
    </div>
  );
}
