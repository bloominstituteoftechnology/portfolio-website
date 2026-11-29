import { describe, it, expect } from 'vitest';
import { N, distance, winner, aiMove, type Board } from '../../src/games/hex';

const empty = (): Board => new Uint8Array(N * N);

describe('hex engine', () => {
  it('empty board is distance 7 for both players', () => {
    expect(distance(empty(), 1)).toBe(7);
    expect(distance(empty(), 2)).toBe(7);
  });
  it('a full column of 1s wins for player 1', () => {
    const b = empty();
    for (let y = 0; y < N; y++) b[y * N + 3] = 1;
    expect(winner(b)).toBe(1);
    expect(winner(empty())).toBe(0);
  });
  it('a full row of 2s wins for player 2', () => {
    const b = empty();
    for (let x = 0; x < N; x++) b[3 * N + x] = 2;
    expect(winner(b)).toBe(2);
  });
  it('aiMove blocks the immediate win', () => {
    // (3,5) touches both (3,6) and (2,6), so one stone can only force the block once (2,6) is taken.
    const b = empty();
    for (let y = 0; y < 6; y++) b[y * N + 3] = 1;
    b[6 * N + 2] = 2;
    expect(distance(b, 1)).toBe(1);
    expect(aiMove(b, () => 0)).toBe(6 * N + 3);
  });
  it('aiMove never returns an occupied cell', () => {
    const b = empty();
    for (let i = 0; i < 30; i++) b[i] = (i % 2) + 1;
    for (let k = 0; k < 19; k++) {
      const m = aiMove(b, Math.random);
      expect(b[m]).toBe(0);
      b[m] = 2;
    }
    expect(aiMove(b)).toBe(-1);
  });
});
