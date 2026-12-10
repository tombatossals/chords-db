/* global it, describe, expect */

import guitar from './guitar';
import { strChord2array, chord2midi, processString } from '../tools';

describe('Guitar Chords', () => {
  describe('Strings', () => {
    it('Should have 6 strings', () => expect(guitar.main.strings).toEqual(6));
  });

  describe('Types', () => {
    guitar.suffixes.map((suffix) =>
      it(`Type suffix ${suffix} should have a description`, () =>
        expect(suffix).toBeDefined())
    );
  });

  describe(`Test Cmajor midi notes`, () => {
    it(`Should match [ 48, 52, 55, 60, 64 ]`, () => {
      const Cmajor = guitar.chords.C.find((chord) => chord.suffix === 'major');
      const midiNotes = chord2midi(
        processString(Cmajor.positions[0].frets),
        guitar.tunings['standard']
      );
      const CmajorNotes = [48, 52, 55, 60, 64];
      expect(JSON.stringify(midiNotes)).toEqual(JSON.stringify(CmajorNotes));
    });
  });

  it('Registers E7/B voicings with B in the bass', () => {
    expect(guitar.suffixes).toContain('7/B');
    const chord = guitar.chords.E.find(({ suffix }) => suffix === '7/B');
    expect(chord).toBeDefined();
    expect(
      chord.positions.map(({ frets }) =>
        chord2midi(processString(frets), guitar.tunings.standard)
      )
    ).toEqual([
      [47, 50, 56, 59, 64],
      [47, 50, 56, 62, 64],
      [47, 52, 56, 62, 64],
    ]);
  });

  it.each([
    ['D', '6add11', 2, [2, 6, 7, 9, 11]],
    ['C', 'add9/B', 11, [0, 2, 4, 7, 11]],
    ['D', '7/F#', 6, [0, 2, 6, 9]],
    ['G', 'add9', 7, [2, 7, 9, 11]],
  ])('Registers %s%s with the correct bass and notes', (key, suffix, bass, notes) => {
    expect(guitar.suffixes).toContain(suffix);
    const chord = guitar.chords[key].find((entry) => entry.suffix === suffix);
    expect(chord).toBeDefined();
    expect(chord.positions.length).toBeGreaterThan(0);
    for (const { frets } of chord.positions) {
      const midi = chord2midi(processString(frets), guitar.tunings.standard);
      expect(Math.min(...midi) % 12).toBe(bass);
      expect([...new Set(midi.map((pitch) => pitch % 12))].sort((a, b) => a - b))
        .toEqual(notes);
    }
  });

  Object.keys(guitar.chords).map((key) =>
    describe(`Key ${key.replace('sharp', '#')}`, () => {
      const chords = guitar.chords[key];

      it(`Should not have duplicated suffixes`, () => {
        let seen = new Set();
        const duplicates = chords.some(
          (chord) => seen.size === seen.add(chord.suffix).size
        );
        expect(duplicates).toBe(false);
      });

      chords.map((chord) =>
        describe(`Suffix ${chord.key}${chord.suffix}`, () => {
          describe('General properties', () => {
            it(`The chord ${key}${chord.suffix} should have a defined key property`, () =>
              expect(chord.key).toEqual(key.replace('sharp', '#')));
            it(`The chord ${key}${chord.suffix} should have a defined suffix property`, () =>
              expect(chord.suffix).toBeDefined());
            it(`The chord ${key}${chord.suffix} should have a list of positions`, () =>
              expect(chord.positions).toBeInstanceOf(Array));
          });

          describe(`Positions`, () => {
            chord.positions.map((position, index) => {
              const frets = Array.isArray(position.frets)
                ? position.frets
                : strChord2array(position.frets);
              const effectiveFrets = frets.filter((f) => f > 0);
              describe(`Frets`, () => {
                it(`The ${
                  index + 1
                } position frets array should have 6 values`, () =>
                  expect(frets.length).toEqual(6));
                it(`The ${
                  index + 1
                } position frets array should have values lower than 16`, () =>
                  expect(Math.max(...frets)).toBeLessThan(16));
                it(`The ${
                  index + 1
                } position frets array should have at most 4 fingers of distance`, () =>
                  expect(
                    Math.max(...effectiveFrets) - Math.min(...effectiveFrets)
                  ).toBeLessThanOrEqual(guitar.main.fretsOnChord));
              });

              if (position.fingers) {
                describe(`Fingers`, () => {
                  const fingers = Array.isArray(position.fingers)
                    ? position.fingers
                    : strChord2array(position.fingers);
                  const effectiveFingers = fingers.filter((f) => f !== -1);
                  it(`The ${
                    index + 1
                  } position fingers array should have 6 values`, () =>
                    expect(fingers.length).toEqual(6));
                  it(`The ${
                    index + 1
                  } position fingers array should have values lower than 5`, () =>
                    expect(Math.max(...effectiveFingers)).toBeLessThan(5));
                  it(`The ${
                    index + 1
                  } position fingers array should have values higher or equal to 0`, () =>
                    expect(Math.min(...effectiveFingers)).toBeGreaterThanOrEqual(0));
                });
              }

              if (position.barres) {
                describe(`Barres`, () => {
                  const barres = Array.isArray(position.barres)
                    ? position.barres
                    : [position.barres];
                  barres.map((barre) => {
                    it(`The position ${
                      index + 1
                    }, barre ${barre} should have frets`, () =>
                      expect(frets.indexOf(barre)).not.toEqual(-1));
                    it(`The position ${
                      index + 1
                    }, barre ${barre} should have two strings at least`, () =>
                      expect(frets.indexOf(barre)).not.toEqual(
                        frets.lastIndexOf(barre)
                      ));
                  });
                });
              }
            });
          });
        })
      );
    })
  );
});
