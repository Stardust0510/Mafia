import type { MapDef } from '../../core/types';
import { ub } from './city';
import * as interiors from './interiors';
import * as ruins from './ruins';

/** Register a new map by exporting a MapDef from this folder. */
export const MAPS: Record<string, MapDef> = Object.fromEntries(
  [ub, ...Object.values(interiors), ...Object.values(ruins)].map((m) => [m.id, m]),
);
