/**
 * Original soundtrack. Each theme is a chord list plus a lead line, one string per bar.
 * Lead notes are "<pitch>.<length in sixteenths>", "-" is a rest. Melodies lean on five-note scales
 * and long-held tones, a nod to Mongolian long song and horse-head fiddle; no existing tune is quoted.
 */
export interface Track {
  bpm: number;
  chords: string[];
  lead: string[];
  bass: 'root' | 'gallop' | 'drone' | 'walk' | 'pulse';
  arp: 'none' | 'broken' | 'pulse' | 'slow';
  drums: 'none' | 'march' | 'gallop' | 'drive' | 'heart' | 'soft';
  voice: 'fiddle' | 'square' | 'flute' | 'bell';
  /** Play once instead of looping. */
  once?: boolean;
}

export const TRACKS: Record<string, Track> = {
  title: {
    bpm: 78, bass: 'drone', arp: 'slow', drums: 'none', voice: 'fiddle',
    chords: ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'F', 'E', 'Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'Am'],
    lead: ['A4.12 C5.4', 'D5.6 C5.2 A4.8', 'G4.4 A4.4 C5.8', 'D5.12 -.4', 'E5.8 G5.4 E5.4', 'D5.6 E5.2 D5.4 C5.4', 'A4.12 G4.4', 'B4.12 -.4',
      'E5.8 A5.8', 'G5.4 E5.4 D5.8', 'C5.4 D5.4 E5.4 G5.4', 'D5.16', 'A5.6 G5.2 E5.8', 'D5.4 C5.4 D5.4 E5.4', 'A4.16', '-.16'],
  },
  city: {
    bpm: 108, bass: 'walk', arp: 'broken', drums: 'soft', voice: 'square',
    chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'F', 'G', 'G'],
    lead: ['E5.4 G5.4 A5.4 G5.4', 'D5.6 E5.2 D5.8', 'C5.4 D5.4 E5.4 A5.4', 'G5.12 -.4', 'E5.4 G5.4 C6.4 A5.4', 'G5.6 E5.2 D5.8', 'A4.4 C5.4 D5.4 E5.4', 'D5.12 -.4',
      'A5.6 G5.2 E5.4 C5.4', 'B4.4 D5.4 E5.8', 'A4.4 C5.4 A5.4 G5.4', 'E5.12 -.4', 'F5.4 E5.4 D5.4 A4.4', 'C5.4 D5.4 F5.4 A5.4', 'G5.12 A5.4', 'D5.12 -.4'],
  },
  office: {
    bpm: 116, bass: 'walk', arp: 'pulse', drums: 'soft', voice: 'flute',
    chords: ['F', 'Dm', 'Gm', 'C', 'F', 'Dm', 'Bb', 'C'],
    lead: ['A4.2 -.2 C5.2 -.2 F5.4 D5.4', 'C5.2 -.2 A4.2 -.2 D5.8', 'G4.2 -.2 Bb4.2 -.2 D5.4 F5.4', 'E5.2 D5.2 C5.4 -.8', 'A4.2 -.2 C5.2 -.2 F5.4 G5.4', 'A5.4 G5.2 F5.2 D5.8', 'Bb4.4 D5.4 F5.4 D5.4', 'C5.12 -.4'],
  },
  agency: {
    bpm: 96, bass: 'pulse', arp: 'broken', drums: 'soft', voice: 'bell',
    chords: ['Em', 'C', 'G', 'D', 'Em', 'Am', 'C', 'D'],
    lead: ['B4.4 E5.4 G5.8', 'E5.4 G5.4 C6.4 B5.4', 'D5.8 B4.4 D5.4', 'A5.8 F#5.8', 'G5.4 B5.4 E5.8', 'C5.4 E5.4 A5.4 G5.4', 'E5.8 G5.4 E5.4', 'D5.12 -.4'],
  },
  ancient: {
    bpm: 66, bass: 'drone', arp: 'slow', drums: 'heart', voice: 'fiddle',
    chords: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'F', 'Gm', 'A', 'Dm', 'C', 'Bb', 'Dm'],
    lead: ['D5.16', 'F5.4 G5.4 A5.8', 'F5.6 D5.2 C5.8', 'E5.4 G5.4 E5.8', 'A5.12 C6.4', 'A5.6 G5.2 F5.8', 'G5.4 F5.4 D5.4 Bb4.4', 'A4.16', 'D5.6 E5.2 F5.4 A5.4', 'G5.12 E5.4', 'F5.4 D5.4 C5.8', 'D5.16'],
  },
  dungeon: {
    bpm: 84, bass: 'pulse', arp: 'slow', drums: 'heart', voice: 'flute',
    chords: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Fm', 'Ab', 'G'],
    lead: ['-.8 G4.4 C5.4', 'Eb5.8 D5.4 C5.4', '-.4 Ab4.4 C5.4 Eb5.4', 'D5.12 -.4', '-.8 C5.4 Eb5.4', 'F5.8 Eb5.4 C5.4', '-.4 C5.4 Bb4.4 Ab4.4', 'G4.12 -.4'],
  },
  battle: {
    bpm: 154, bass: 'gallop', arp: 'pulse', drums: 'gallop', voice: 'square',
    chords: ['Am', 'Am', 'F', 'G', 'Am', 'C', 'Dm', 'E', 'F', 'G', 'Em', 'Am', 'F', 'G', 'E', 'E'],
    lead: ['A4.4 E5.4 D5.2 C5.2 D5.4', 'E5.8 -.4 G5.4', 'A5.4 G5.2 E5.2 C5.8', 'D5.4 E5.4 G5.4 D5.4', 'E5.4 A5.4 G5.2 E5.2 G5.4', 'C6.8 G5.4 E5.4', 'F5.4 D5.4 A5.4 F5.4', 'E5.12 -.4',
      'A5.6 C6.2 A5.4 F5.4', 'G5.6 A5.2 G5.4 D5.4', 'E5.4 G5.4 B5.4 G5.4', 'A5.12 -.4', 'F5.4 A5.4 C6.4 A5.4', 'B5.4 G5.4 D5.4 G5.4', 'G#5.8 E5.4 G#5.4', 'B5.12 -.4'],
  },
  boss: {
    bpm: 164, bass: 'gallop', arp: 'pulse', drums: 'drive', voice: 'square',
    chords: ['Em', 'Em', 'C', 'B', 'Em', 'G', 'Am', 'B', 'C', 'D', 'Em', 'Em', 'Am', 'C', 'B', 'B'],
    lead: ['E5.2 E5.2 -.2 E5.2 G5.4 F#5.4', 'E5.4 B4.4 E5.8', 'C5.2 C5.2 -.2 C5.2 E5.4 G5.4', 'F#5.8 D#5.8', 'B5.6 A5.2 G5.4 E5.4', 'D5.4 G5.4 B5.8', 'C6.4 B5.4 A5.4 E5.4', 'D#5.4 F#5.4 B5.8',
      'G5.6 E5.2 C5.8', 'A5.6 F#5.2 D5.8', 'B5.4 E6.4 D6.4 B5.4', 'G5.8 E5.8', 'A5.4 C6.4 E6.4 C6.4', 'G5.4 C6.4 G5.4 E5.4', 'F#5.4 A5.4 B5.4 D#6.4', 'B5.12 -.4'],
  },
  finalBoss: {
    bpm: 172, bass: 'gallop', arp: 'broken', drums: 'drive', voice: 'fiddle',
    chords: ['Dm', 'Bb', 'C', 'Dm', 'Gm', 'Dm', 'Bb', 'A', 'Dm', 'F', 'C', 'Gm', 'Bb', 'C', 'A', 'A', 'F', 'C', 'Dm', 'Bb', 'F', 'C', 'A', 'A'],
    lead: ['D5.4 A5.4 G5.2 F5.2 A5.4', 'Bb5.6 A5.2 F5.8', 'G5.4 E5.4 C5.4 E5.4', 'D5.12 -.4', 'G5.4 Bb5.4 D6.4 Bb5.4', 'A5.8 F5.4 D5.4', 'F5.4 G5.4 F5.4 D5.4', 'E5.8 C#5.8',
      'D6.8 A5.4 F5.4', 'C6.8 A5.4 F5.4', 'G5.4 C6.4 E6.4 C6.4', 'D6.6 C6.2 Bb5.4 G5.4', 'F5.4 Bb5.4 D6.8', 'E6.6 D6.2 C6.8', 'C#6.4 A5.4 E5.4 A5.4', 'A5.12 -.4',
      'C6.8 A5.8', 'G5.8 E5.8', 'F5.8 A5.8', 'D6.16', 'C6.8 F6.8', 'E6.8 C6.4 G5.4', 'A5.16', 'C#6.12 -.4'],
  },
  victory: {
    bpm: 132, bass: 'walk', arp: 'broken', drums: 'march', voice: 'square',
    chords: ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'],
    lead: ['G5.2 G5.2 G5.2 -.2 C6.8', 'A5.4 C6.4 D6.4 C6.4', 'B5.4 D6.4 G5.8', 'C6.12 -.4', 'E5.4 A5.4 C6.4 A5.4', 'F5.4 A5.4 G5.4 F5.4', 'G5.4 B5.4 D6.4 B5.4', 'C6.12 -.4'],
  },
  story: {
    bpm: 62, bass: 'drone', arp: 'slow', drums: 'none', voice: 'bell',
    chords: ['F', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm', 'C'],
    lead: ['A5.8 C6.8', 'G5.12 E5.4', 'F5.8 A5.4 D5.4', 'E5.16', 'D5.8 F5.8', 'C5.8 A5.8', 'Bb5.6 A5.2 G5.8', 'G5.16'],
  },
  gameOver: {
    bpm: 58, bass: 'drone', arp: 'none', drums: 'none', voice: 'fiddle', once: true,
    chords: ['Am', 'F', 'E', 'Am'], lead: ['E5.8 D5.4 C5.4', 'A4.12 C5.4', 'B4.16', 'A4.16'],
  },
};
