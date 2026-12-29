import type { EmployeeRecord, FactionId, Look } from '../core/types';
import casting from '../data/employees/casting.json';
import placeholders from '../data/employees/placeholders.json';
import roster from '../data/employees/roster.json';
import { CITIZENS } from '../data/characters/citizens';

const DEFAULT_LOOK: Look = { skin: 1, hair: 'short', hairColor: 0, outfit: 'suit', color: 0, trim: 5 };

const EMPTY: EmployeeRecord = {
  id: '',
  realName: '',
  preferredName: null,
  organization: null,
  jobTitle: '',
  department: null,
  personality: null,
  traits: [],
  strengths: [],
  classId: null,
  combatRole: null,
  fantasyIdentity: null,
  look: null,
  dialogueStyle: null,
  backstory: null,
  abilities: [],
  specialSkill: null,
  relationships: [],
  recruitable: false,
  personalQuests: [],
  lines: [],
  placement: null,
};

/** Missing fields become null/empty. They are never guessed. */
export function normaliseEmployee(raw: Partial<EmployeeRecord>): EmployeeRecord {
  if (!raw.id || !raw.realName) throw new Error('Employee record needs at least "id" and "realName"');
  return { ...EMPTY, ...raw };
}

// Gitignored overlay for real colleagues: roster.local.json and casting.local.json. Absent on a fresh clone.
const local = import.meta.glob<unknown>('../data/employees/*.local.json', { eager: true, import: 'default' });
const localRoster = (local['../data/employees/roster.local.json'] ?? []) as Partial<EmployeeRecord>[];
const localCasting = (local['../data/employees/casting.local.json'] ?? {}) as Record<string, string>;

export interface Cast {
  employees: Record<string, EmployeeRecord>;
  roles: Record<string, string>;
}

export function buildCast(records: Partial<EmployeeRecord>[], roles: Record<string, string>): Cast {
  const employees: Cast['employees'] = {};
  for (const p of placeholders)
    employees[p.id] = normaliseEmployee({ ...(p as Partial<EmployeeRecord>), isPlaceholder: true });
  for (const r of records) {
    const e = normaliseEmployee(r);
    employees[e.id] = e;
  }
  // An unknown id would leave a story role empty, so fall back to the stand-in.
  const safe: Record<string, string> = {};
  for (const [role, fallback] of Object.entries(casting)) safe[role] = employees[roles[role]] ? roles[role] : fallback;
  return { employees, roles: safe };
}

export let CAST: Cast = buildCast([...(roster as Partial<EmployeeRecord>[]), ...localRoster], {
  ...casting,
  ...localCasting,
});

/** Test hook. */
export function setCast(cast: Cast): void {
  CAST = cast;
}

/** 'role:x' becomes the cast employee's id; anything else passes through. */
export const resolveId = (ref: string): string => (ref.startsWith('role:') ? (CAST.roles[ref.slice(5)] ?? ref) : ref);

export interface Persona {
  id: string;
  name: string;
  title: string;
  look: Look;
  org: FactionId | null;
  ghost?: boolean;
  placeholder?: boolean;
}

export function persona(ref: string): Persona {
  const id = resolveId(ref);
  const e = CAST.employees[id];
  if (e) {
    return {
      id,
      name: e.preferredName || e.realName,
      title: e.jobTitle,
      look: e.look ?? DEFAULT_LOOK,
      org: e.organization,
      placeholder: e.isPlaceholder,
    };
  }
  const c = CITIZENS[id];
  if (c) return { id, name: c.name, title: c.title, look: c.look, org: null, ghost: c.ghost };
  return { id, name: ref, title: '', look: DEFAULT_LOOK, org: null };
}
