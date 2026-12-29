import { describe, expect, it } from 'vitest';
import { chordTones, parseLead } from '../../src/game/audio/audio';
import { TRACKS } from '../../src/game/audio/music';
import { ENCOUNTERS } from '../../src/game/data/enemies/enemies';
import { MAPS } from '../../src/game/data/maps';

describe('soundtrack', () => {
  it.each(Object.keys(TRACKS))('%s: every bar is exactly sixteen sixteenths and every note parses', (id) => {
    const t = TRACKS[id];
    expect(t.lead).toHaveLength(t.chords.length);
    t.chords.forEach((c) => expect(chordTones(c)).toHaveLength(3));
    t.lead.forEach((b, i) =>
      expect(
        parseLead(b).reduce((n, x) => n + x.len, 0),
        `bar ${i + 1}`,
      ).toBe(16),
    );
  });
  it('maps and encounters name real tracks', () => {
    for (const m of Object.values(MAPS))
      for (const t of [m.music, ...(m.zones ?? []).map((z) => z.music)]) if (t) expect(TRACKS[t], m.id).toBeTruthy();
    for (const e of Object.values(ENCOUNTERS)) if (e.music) expect(TRACKS[e.music], e.id).toBeTruthy();
  });
});
