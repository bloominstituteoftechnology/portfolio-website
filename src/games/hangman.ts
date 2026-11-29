import { WORDS } from './words';

export type Round = {
  word: string;
  hint: string;
  guessed: string[];
  wrong: number;
  max: 6;
  status: 'playing' | 'won' | 'lost';
};

export function newRound(rand: () => number): Round {
  const w = WORDS[Math.min(WORDS.length - 1, Math.floor(rand() * WORDS.length))];
  return { word: w.word, hint: w.hint, guessed: [], wrong: 0, max: 6, status: 'playing' };
}

/** Pure: returns the same round for repeats, non-letters, or a finished round. */
export function guess(r: Round, letter: string): Round {
  const l = letter.toUpperCase();
  if (r.status !== 'playing' || !/^[A-Z]$/.test(l) || r.guessed.includes(l)) return r;
  const guessed = [...r.guessed, l];
  const wrong = r.word.includes(l) ? r.wrong : r.wrong + 1;
  const won = [...r.word].every((c) => guessed.includes(c));
  return { ...r, guessed, wrong, status: won ? 'won' : wrong >= r.max ? 'lost' : 'playing' };
}
