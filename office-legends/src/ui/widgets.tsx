import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useInput } from '../app/input';
import { audio } from '../game/audio/audio';
import { portrait } from '../game/art/characters';
import { persona } from '../game/characters/cast';
import { game } from '../app/game';
import type { Look } from '../game/core/types';

export function Panel({
  title,
  className = '',
  style,
  children,
}: {
  title?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <section className={`panel ${className}`} style={style}>
      {title && <h2 className="panel-title">{title}</h2>}
      {children}
    </section>
  );
}

export interface Option {
  key: string;
  label: ReactNode;
  right?: ReactNode;
  disabled?: boolean;
}

interface MenuProps {
  options: Option[];
  z: number;
  active?: boolean;
  cols?: number;
  start?: number;
  label: string;
  className?: string;
  onPick: (i: number) => void;
  onCancel?: () => void;
  onMove?: (i: number) => void;
  /** Left/right in a single-column list, e.g. to switch character. */
  onSide?: (by: 1 | -1) => void;
  /** Stay clickable while another list has the keyboard. */
  tabs?: boolean;
}

/** Every list in the game: arrow keys, confirm, cancel, mouse and touch behave the same everywhere. */
export function Menu({
  options,
  z,
  active = true,
  cols = 1,
  start = 0,
  label,
  className = '',
  onPick,
  onCancel,
  onMove,
  onSide,
  tabs = false,
}: MenuProps) {
  const [raw, setIndex] = useState(start);
  const index = Math.max(0, Math.min(raw, options.length - 1));
  const box = useRef<HTMLDivElement>(null);
  const report = useRef(onMove);
  useEffect(() => {
    report.current = onMove;
  });
  useEffect(() => {
    if (!active) return;
    report.current?.(index);
    const el = box.current?.children[index] as HTMLElement | undefined;
    el?.focus({ preventScroll: true });
    // scrollIntoView would also scroll the scaled stage itself.
    if (el && box.current) {
      const p = box.current;
      if (el.offsetTop < p.scrollTop) p.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > p.scrollTop + p.clientHeight)
        p.scrollTop = el.offsetTop + el.offsetHeight - p.clientHeight;
    }
  }, [index, active, options.length]);

  const pick = (i: number) => {
    if (!options[i]) return;
    if (options[i].disabled) return audio.sfx('error');
    audio.sfx('confirm');
    onPick(i);
  };
  useInput(z, active, (a, repeat) => {
    if (a === 'confirm') return repeat ? undefined : pick(index);
    if (a === 'cancel') {
      if (repeat || !onCancel) return;
      audio.sfx('cancel');
      return onCancel();
    }
    if (!options.length) return;
    if (cols === 1 && (a === 'left' || a === 'right')) {
      if (onSide) {
        audio.sfx('cursor');
        onSide(a === 'right' ? 1 : -1);
      }
      return;
    }
    const by = a === 'up' ? -cols : a === 'down' ? cols : a === 'left' ? -1 : 1;
    let n = index + by;
    if (n < 0) n = cols === 1 ? options.length - 1 : index;
    if (n >= options.length)
      n =
        cols === 1
          ? 0
          : by === cols && Math.floor(index / cols) < Math.floor((options.length - 1) / cols)
            ? options.length - 1
            : index;
    if (n === index) return;
    audio.sfx('cursor');
    setIndex(n);
  });

  return (
    <div
      className={`menu ${active ? '' : 'idle'} ${className}`}
      role="menu"
      aria-label={label}
      ref={box}
      style={cols > 1 ? { gridTemplateColumns: `repeat(${cols}, 1fr)` } : undefined}
    >
      {options.map((o, i) => (
        <button
          key={o.key}
          role="menuitem"
          type="button"
          tabIndex={-1}
          data-key={o.key}
          aria-disabled={o.disabled || undefined}
          className={`${i === index ? 'on' : ''} ${o.disabled ? 'off' : ''}`}
          onPointerMove={() => active && i !== index && setIndex(i)}
          onClick={() => {
            if (!active && !tabs) return;
            setIndex(i);
            onMove?.(i);
            pick(i);
          }}
        >
          <span className="cur" aria-hidden>
            ▶
          </span>
          <span className="lab">{o.label}</span>
          {o.right !== undefined && <span className="rt">{o.right}</span>}
        </button>
      ))}
    </div>
  );
}

export function Bar({
  kind,
  value,
  max,
  wide = false,
}: {
  kind: 'hp' | 'mp' | 'xp';
  value: number;
  max: number;
  wide?: boolean;
}) {
  const f = max ? Math.max(0, Math.min(1, value / max)) : 0;
  const low = kind === 'hp' && f <= 0.25;
  return (
    <div
      className={`bar ${kind} ${low ? 'low' : ''} ${wide ? 'wide' : ''}`}
      role="meter"
      aria-label={kind.toUpperCase()}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <i style={{ width: `${f * 100}%` }} />
    </div>
  );
}

const urls = new Map<string, string>();
/** Draw procedural art once and reuse it as an ordinary image. */
export function Art({
  id,
  draw,
  scale,
  alt = '',
  className = '',
}: {
  id: string;
  draw: () => HTMLCanvasElement;
  scale: number;
  alt?: string;
  className?: string;
}) {
  const { url, w, h } = useMemo(() => {
    let u = urls.get(id);
    if (!u) {
      const c = draw();
      u = `${c.width},${c.height},${c.toDataURL()}`;
      urls.set(id, u);
    }
    const [cw, ch, ...rest] = u.split(',');
    return { url: rest.join(','), w: Number(cw), h: Number(ch) };
    // `id` fully describes the drawing.
  }, [id]);
  return (
    <img className={`px ${className}`} src={url} width={w * scale} height={h * scale} alt={alt} draggable={false} />
  );
}

export function Face({
  who,
  look,
  scale = 2,
  frame = true,
}: {
  who?: string;
  look?: Look;
  scale?: number;
  frame?: boolean;
}) {
  const p = look
    ? { look, ghost: false }
    : who === 'hero'
      ? { look: game.session!.getState().hero.look, ghost: false }
      : persona(who!);
  const img = (
    <Art
      id={`face:${JSON.stringify(p.look)}${p.ghost ? 'g' : ''}`}
      draw={() => portrait(p.look, p.ghost)}
      scale={scale}
    />
  );
  return frame ? <span className="face">{img}</span> : img;
}

export const Hint = ({ children }: { children: ReactNode }) => <p className="hint">{children}</p>;
