/* global describe, expect, it */
import db from '../db';
import { generate, strChord2array } from '../tools';

const tuning = ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'];
const chromaticRoots = [
  'C',
  'C#',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
];
const intervals = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  5: [0, 7],
  7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  add9: [0, 2, 4, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
};
const optionalFifth = ['major', 'minor', '7', 'maj7', 'm7', 'add9'];

describe('Drop D guitar', () => {
  it('Registers a separate six-string catalog with Drop D as its default tuning', () => {
    expect(db['guitar-drop-d']).toBeDefined();
    expect(db['guitar-drop-d'].main.strings).toBe(6);
    expect(db['guitar-drop-d'].tunings.standard).toEqual(tuning);
    expect(db.guitar.tunings.standard).toEqual(['E2', ...tuning.slice(1)]);
  });

  it('Keeps the familiar open D and G positions at the front of their lists', () => {
    const { chords } = db['guitar-drop-d'];
    expect(
      chords.D.find(({ suffix }) => suffix === 'major').positions[0].frets
    ).toBe('000232');
    expect(
      chords.G.find(({ suffix }) => suffix === 'major').positions[0].frets
    ).toBe('5x0003');
  });

  it('Produces the expected pitches and uses barres expressible by fret number', () => {
    const catalog = db['guitar-drop-d'];
    const entries = Object.values(catalog.chords).flat();
    const positions = entries.flatMap(({ positions }) => positions);
    const generated = generate(JSON.parse(JSON.stringify(catalog)));
    expect(entries).toHaveLength(130);
    expect(positions).toHaveLength(466);

    for (const [group, chords] of Object.entries(catalog.chords)) {
      expect(new Set(chords.map(({ suffix }) => suffix)).size).toBe(
        chords.length
      );
      for (const [chordIndex, { key, suffix, positions }] of chords.entries()) {
        expect(catalog.keys).toContain(key);
        expect(catalog.suffixes).toContain(suffix);
        expect(positions.length).toBeGreaterThan(0);
        const root = chromaticRoots.indexOf(key);
        expect(root).toBeGreaterThanOrEqual(0);
        const allowed = intervals[suffix];
        for (const [index, position] of positions.entries()) {
          const frets = strChord2array(position.frets);
          const fingers = strChord2array(position.fingers);
          expect(frets).toHaveLength(6);
          expect(fingers).toHaveLength(6);
          expect(
            fingers.every((finger, string) =>
              frets[string] > 0 ? finger >= 1 && finger <= 4 : finger === 0
            )
          ).toBe(true);
          const pitches = [38, 45, 50, 55, 59, 64].flatMap((open, string) =>
            frets[string] >= 0 ? [open + frets[string]] : []
          );
          const notes = new Set(pitches.map((note) => (note - root) % 12));
          expect([...notes].every((note) => allowed.includes(note))).toBe(true);
          expect(
            allowed.every(
              (note) =>
                notes.has(note) ||
                (note === 7 && optionalFifth.includes(suffix))
            )
          ).toBe(true);
          expect(
            generated.chords[group][chordIndex].positions[index].midi
          ).toEqual(pitches);

          for (const fret of position.barres || []) {
            const start = frets.indexOf(fret);
            const end = frets.lastIndexOf(fret);
            expect(start).toBeGreaterThanOrEqual(0);
            expect(end).toBeGreaterThan(start);
            expect(
              frets.slice(start, end + 1).every((f) => f === -1 || f >= fret)
            ).toBe(true);
          }
        }
      }
    }
  });
});
