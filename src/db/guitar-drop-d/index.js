import main from '../guitar/main';
import keys from '../guitar/keys';
import chords from './chords.json';

export default {
  main: { ...main, name: 'guitar-drop-d' },
  tunings: { standard: ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'] },
  keys,
  suffixes: [
    'major',
    'minor',
    '5',
    '7',
    'maj7',
    'm7',
    'sus2',
    'sus4',
    'add9',
    'dim',
    'aug',
  ],
  chords,
};
