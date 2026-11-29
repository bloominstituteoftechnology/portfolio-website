import { describe, it, expect } from 'vitest';
import { newDeck, createGame, isLegal, play, drawCard, pass, botMove, type Card, type Uno, type Color } from '../../src/games/uno';

function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const c = (color: Color | null, kind: Card['kind']): Card => ({ color, kind });
const state = (p: Partial<Uno> & { hands: [Card[], Card[]] }): Uno => ({
  draw: [c('red', 1), c('red', 2), c('red', 3), c('red', 4), c('red', 5), c('red', 6)],
  discard: [c('red', 5)],
  color: 'red',
  turn: 0,
  winner: null,
  drawnPlayable: null,
  ...p,
});

describe('deck', () => {
  it('has 108 cards with the standard make-up', () => {
    const d = newDeck();
    expect(d).toHaveLength(108);
    expect(d.filter((x) => x.kind === 'wild')).toHaveLength(4);
    expect(d.filter((x) => x.kind === 'wild4')).toHaveLength(4);
    for (const k of ['skip', 'reverse', 'draw2'] as const) expect(d.filter((x) => x.kind === k)).toHaveLength(8);
    for (const col of ['red', 'yellow', 'green', 'blue'] as const) {
      expect(d.filter((x) => x.color === col && typeof x.kind === 'number')).toHaveLength(19);
      expect(d.filter((x) => x.color === col && x.kind === 0)).toHaveLength(1);
    }
  });
});

describe('createGame', () => {
  it('deals 7 each and starts on a number card', () => {
    for (let seed = 1; seed < 40; seed++) {
      const g = createGame(seeded(seed));
      expect(g.hands[0]).toHaveLength(7);
      expect(g.hands[1]).toHaveLength(7);
      expect(g.discard).toHaveLength(1);
      expect(typeof g.discard[0].kind).toBe('number');
      expect(g.color).toBe(g.discard[0].color);
      expect(g.turn).toBe(0);
      expect(g.winner).toBeNull();
      expect(g.hands[0].length + g.hands[1].length + g.draw.length + g.discard.length).toBe(108);
    }
  });
});

describe('isLegal', () => {
  const top = c('red', 5);
  it('matches colour, number or symbol; wilds always', () => {
    expect(isLegal(c('red', 9), top, 'red')).toBe(true);
    expect(isLegal(c('blue', 5), top, 'red')).toBe(true);
    expect(isLegal(c(null, 'wild'), top, 'red')).toBe(true);
    expect(isLegal(c(null, 'wild4'), top, 'red')).toBe(true);
    expect(isLegal(c('blue', 9), top, 'red')).toBe(false);
    expect(isLegal(c('blue', 'skip'), c('red', 'skip'), 'red')).toBe(true);
    expect(isLegal(c('blue', 'skip'), top, 'red')).toBe(false);
  });
  it('uses the chosen colour after a wild', () => {
    const w = c(null, 'wild');
    expect(isLegal(c('green', 2), w, 'green')).toBe(true);
    expect(isLegal(c('red', 2), w, 'green')).toBe(false);
  });
});

describe('play', () => {
  it('number card passes the turn', () => {
    const s = play(state({ hands: [[c('red', 9), c('blue', 1)], [c('blue', 2)]] }), 0);
    expect(s.turn).toBe(1);
    expect(s.discard.at(-1)).toEqual(c('red', 9));
    expect(s.hands[0]).toHaveLength(1);
  });
  it('is pure', () => {
    const s0 = state({ hands: [[c('red', 9), c('blue', 1)], [c('blue', 2)]] });
    play(s0, 0);
    expect(s0.hands[0]).toHaveLength(2);
    expect(s0.discard).toHaveLength(1);
  });
  it('throws on an illegal card, a missing wild colour, and out-of-range index', () => {
    const s = state({ hands: [[c('blue', 9), c(null, 'wild')], [c('blue', 2)]] });
    expect(() => play(s, 0)).toThrow();
    expect(() => play(s, 1)).toThrow();
    expect(() => play(s, 5)).toThrow();
  });
  it('skip and reverse keep the turn', () => {
    for (const k of ['skip', 'reverse'] as const) {
      const s = play(state({ hands: [[c('red', k), c('blue', 1)], [c('blue', 2)]] }), 0);
      expect(s.turn).toBe(0);
      expect(s.hands[1]).toHaveLength(1);
    }
  });
  it('draw2 gives the opponent two and keeps the turn', () => {
    const s = play(state({ hands: [[c('red', 'draw2'), c('blue', 1)], [c('blue', 2)]] }), 0);
    expect(s.turn).toBe(0);
    expect(s.hands[1]).toHaveLength(3);
  });
  it('wild sets the colour and passes the turn', () => {
    const s = play(state({ hands: [[c(null, 'wild'), c('blue', 1)], [c('blue', 2)]] }), 0, 'blue');
    expect(s.color).toBe('blue');
    expect(s.turn).toBe(1);
  });
  it('wild4 gives +4, sets the colour, keeps the turn', () => {
    const s = play(state({ hands: [[c(null, 'wild4'), c('blue', 1)], [c('blue', 2)]] }), 0, 'green');
    expect(s.color).toBe('green');
    expect(s.turn).toBe(0);
    expect(s.hands[1]).toHaveLength(5);
  });
  it('playing the last card wins', () => {
    const s = play(state({ hands: [[c('red', 9)], [c('blue', 2)]] }), 0);
    expect(s.winner).toBe(0);
    expect(() => play(s, 0)).toThrow();
  });
  it('works for the bot side too', () => {
    const s = play(state({ turn: 1, hands: [[c('blue', 2)], [c('red', 'draw2'), c('blue', 1)]] }), 0);
    expect(s.hands[0]).toHaveLength(3);
    expect(s.turn).toBe(1);
  });
});

describe('drawCard / pass', () => {
  it('unplayable draw ends the turn', () => {
    const s = drawCard(state({ draw: [c('blue', 9)], hands: [[c('green', 1)], [c('blue', 2)]] }));
    expect(s.hands[0]).toHaveLength(2);
    expect(s.turn).toBe(1);
    expect(s.drawnPlayable).toBeNull();
  });
  it('playable draw can be played or passed', () => {
    const s = drawCard(state({ draw: [c('red', 9)], hands: [[c('green', 1)], [c('blue', 2)]] }));
    expect(s.turn).toBe(0);
    expect(s.drawnPlayable).toBe(1);
    expect(() => play(s, 0)).toThrow();
    const p = pass(s);
    expect(p.turn).toBe(1);
    expect(p.drawnPlayable).toBeNull();
    const q = play(s, 1);
    expect(q.discard.at(-1)).toEqual(c('red', 9));
    expect(q.drawnPlayable).toBeNull();
  });
  it('pass is invalid without a playable draw', () => {
    expect(() => pass(state({ hands: [[c('green', 1)], [c('blue', 2)]] }))).toThrow();
  });
  it('empty draw pile reshuffles the discards except the top', () => {
    const disc = [c('blue', 1), c('blue', 2), c('blue', 3), c('red', 5)];
    const s = drawCard(state({ draw: [], discard: disc, hands: [[c('green', 1)], [c('blue', 2)]] }));
    expect(s.discard).toEqual([c('red', 5)]);
    expect(s.hands[0]).toHaveLength(2);
    expect(s.draw).toHaveLength(2);
  });
  it('penalty draws also reshuffle', () => {
    const disc = [c('blue', 1), c('blue', 2), c('blue', 3), c('red', 5)];
    const s = play(state({ draw: [c('green', 1)], discard: disc, hands: [[c('red', 'draw2'), c('red', 1)], [c('blue', 2)]] }), 0);
    expect(s.hands[1]).toHaveLength(3);
  });
});

describe('botMove', () => {
  it('prefers an action card over a number card', () => {
    const s = state({ turn: 1, hands: [[c('blue', 2)], [c('red', 9), c('red', 'skip'), c('red', 1)]] });
    const r = botMove(s);
    expect(r.discard.at(-1)).toEqual(c('red', 'skip'));
  });
  it('plays a number card when no action is legal', () => {
    const r = botMove(state({ turn: 1, hands: [[c('blue', 2)], [c('blue', 9), c('red', 1), c(null, 'wild')]] }));
    expect(r.discard.at(-1)).toEqual(c('red', 1));
  });
  it('plays a wild only when nothing else is legal, choosing its most-held colour', () => {
    const hand = [c('blue', 9), c(null, 'wild'), c('green', 1), c('green', 2), c('blue', 3)];
    const r = botMove(state({ turn: 1, hands: [[c('blue', 2)], hand] }));
    expect(r.discard.at(-1)).toEqual(c(null, 'wild'));
    expect(r.color).toBe('green');
  });
  it('draws when nothing is legal, and plays the drawn card if legal', () => {
    const r = botMove(state({ turn: 1, draw: [c('red', 7)], hands: [[c('blue', 2)], [c('blue', 9), c('green', 3)]] }));
    expect(r.discard.at(-1)).toEqual(c('red', 7));
    expect(r.hands[1]).toHaveLength(2);
  });
  it('draws and passes when the drawn card is unplayable', () => {
    const r = botMove(state({ turn: 1, draw: [c('blue', 7)], hands: [[c('blue', 2)], [c('blue', 9), c('green', 3)]] }));
    expect(r.hands[1]).toHaveLength(3);
    expect(r.turn).toBe(0);
  });
  it('wins when it empties its hand', () => {
    expect(botMove(state({ turn: 1, hands: [[c('blue', 2)], [c('red', 1)]] })).winner).toBe(1);
  });
});

describe('random play-out', () => {
  it('always terminates with a winner and a conserved deck', () => {
    for (let seed = 1; seed < 15; seed++) {
      let s = createGame(seeded(seed));
      for (let i = 0; i < 4000 && s.winner === null; i++) {
        s = botMove(s);
        expect(s.hands[0].length + s.hands[1].length + s.draw.length + s.discard.length).toBe(108);
      }
      expect(s.winner).not.toBeNull();
    }
  });
});
