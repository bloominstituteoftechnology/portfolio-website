import { describe, it, expect } from 'vitest';
import { newRound, guess } from '../../src/games/hangman';
import { WORDS } from '../../src/games/words';

const fresh = () => newRound(() => 0);
const wrongLetters = (w: string) => [...'ZQXJKVWYBFGHPUMLDCN'].filter((l) => !w.includes(l));

describe('hangman engine', () => {
  it('has at least 40 uppercase A-Z words, each with a hint, no duplicates', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(40);
    for (const w of WORDS) {
      expect(w.word).toMatch(/^[A-Z]+$/);
      expect(w.hint.length).toBeGreaterThan(0);
    }
    expect(new Set(WORDS.map((w) => w.word)).size).toBe(WORDS.length);
  });

  it('newRound picks by rand and starts clean', () => {
    const r = newRound(() => 0.999999);
    expect(r.word).toBe(WORDS[WORDS.length - 1].word);
    expect(r).toMatchObject({ guessed: [], wrong: 0, max: 6, status: 'playing' });
  });

  it('guessing every letter wins with no wrong guesses', () => {
    let r = fresh();
    for (const l of new Set(r.word)) r = guess(r, l);
    expect(r.status).toBe('won');
    expect(r.wrong).toBe(0);
  });

  it('a correct letter costs nothing', () => {
    const r = guess(fresh(), fresh().word[0]);
    expect(r.wrong).toBe(0);
    expect(r.guessed).toHaveLength(1);
  });

  it('six distinct wrong letters lose', () => {
    let r = fresh();
    const bad = wrongLetters(r.word);
    for (let i = 0; i < 5; i++) r = guess(r, bad[i]);
    expect(r).toMatchObject({ wrong: 5, status: 'playing' });
    r = guess(r, bad[5]);
    expect(r).toMatchObject({ wrong: 6, status: 'lost' });
  });

  it('a repeat guess changes nothing', () => {
    const r0 = fresh();
    const bad = wrongLetters(r0.word)[0];
    const r1 = guess(r0, bad);
    expect(guess(r1, bad)).toEqual(r1);
    expect(guess(r1, bad.toLowerCase())).toEqual(r1);
  });

  it('non-letters are ignored; lowercase is accepted', () => {
    const r = fresh();
    expect(guess(r, '1')).toEqual(r);
    expect(guess(r, '')).toEqual(r);
    expect(guess(r, 'AB')).toEqual(r);
    expect(guess(r, r.word[0].toLowerCase()).guessed).toEqual([r.word[0]]);
  });

  it('guesses after the round ends are ignored', () => {
    let r = fresh();
    for (const l of wrongLetters(r.word).slice(0, 6)) r = guess(r, l);
    expect(r.status).toBe('lost');
    expect(guess(r, r.word[0])).toEqual(r);
    let w = fresh();
    for (const l of new Set(w.word)) w = guess(w, l);
    const extra = wrongLetters(w.word)[0];
    expect(guess(w, extra)).toEqual(w);
  });

  it('does not mutate its input', () => {
    const r = fresh();
    guess(r, 'Z');
    expect(r.guessed).toEqual([]);
  });
});
