// UNO against one bot, classic rules (spec §9). Pure engine: every function returns a new state.
export type Color = 'red' | 'yellow' | 'green' | 'blue';
export type Card = { color: Color | null; kind: number | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4' };
export type Uno = {
  hands: [Card[], Card[]];
  draw: Card[]; // top of the pile is the end of the array
  discard: Card[]; // top card is the end of the array
  color: Color; // active colour (a Wild's chosen colour)
  turn: 0 | 1;
  winner: null | 0 | 1;
  drawnPlayable: number | null; // index of a just-drawn card the current player may still play
};

export const COLORS: readonly Color[] = ['red', 'yellow', 'green', 'blue'];

export function newDeck(): Card[] {
  const d: Card[] = [];
  for (const color of COLORS) {
    d.push({ color, kind: 0 });
    for (let n = 1; n <= 9; n++) d.push({ color, kind: n }, { color, kind: n });
    for (const kind of ['skip', 'reverse', 'draw2'] as const) d.push({ color, kind }, { color, kind });
  }
  for (let i = 0; i < 4; i++) d.push({ color: null, kind: 'wild' }, { color: null, kind: 'wild4' });
  return d;
}

function shuffle<T>(a: readonly T[], rand: () => number): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function createGame(rand: () => number): Uno {
  let draw = shuffle(newDeck(), rand);
  const hands: [Card[], Card[]] = [draw.splice(-7), draw.splice(-7)];
  let start = draw.pop()!;
  while (typeof start.kind !== 'number') {
    draw = shuffle([...draw, start], rand);
    start = draw.pop()!;
  }
  return { hands, draw, discard: [start], color: start.color!, turn: 0, winner: null, drawnPlayable: null };
}

export function isLegal(c: Card, top: Card, color: Color): boolean {
  if (c.kind === 'wild' || c.kind === 'wild4') return true;
  return c.color === color || c.kind === top.kind;
}

const wildKind = (c: Card) => c.kind === 'wild' || c.kind === 'wild4';

function clone(s: Uno): Uno {
  return { ...s, hands: [[...s.hands[0]], [...s.hands[1]]], draw: [...s.draw], discard: [...s.discard] };
}

/** Draw n cards for a player into the (already cloned) state, reshuffling the discards under the top when needed. */
function give(s: Uno, who: 0 | 1, n: number): void {
  for (let i = 0; i < n; i++) {
    if (!s.draw.length && s.discard.length > 1) {
      const top = s.discard.pop()!;
      s.draw = shuffle(s.discard, Math.random);
      s.discard = [top];
    }
    const c = s.draw.pop();
    if (!c) return; // nothing left anywhere
    s.hands[who].push(c);
  }
}

export function play(s: Uno, idx: number, chosen?: Color): Uno {
  if (s.winner !== null) throw new Error('game over');
  const me = s.turn;
  const card = s.hands[me][idx];
  if (!card) throw new Error('no such card');
  if (s.drawnPlayable !== null && idx !== s.drawnPlayable) throw new Error('only the drawn card may be played');
  if (!isLegal(card, s.discard[s.discard.length - 1], s.color)) throw new Error('illegal card');
  if (wildKind(card) && !chosen) throw new Error('a Wild needs a colour');
  const n = clone(s);
  n.hands[me].splice(idx, 1);
  n.discard.push(card);
  n.color = wildKind(card) ? chosen! : card.color!;
  n.drawnPlayable = null;
  const other = (1 - me) as 0 | 1;
  if (card.kind === 'draw2') give(n, other, 2);
  else if (card.kind === 'wild4') give(n, other, 4);
  if (!n.hands[me].length) n.winner = me;
  // Skip, Reverse, Draw Two and Wild Draw Four all cost the other player their turn.
  const again = card.kind === 'skip' || card.kind === 'reverse' || card.kind === 'draw2' || card.kind === 'wild4';
  n.turn = again ? me : other;
  return n;
}

export function drawCard(s: Uno): Uno {
  if (s.winner !== null) throw new Error('game over');
  if (s.drawnPlayable !== null) throw new Error('already drew');
  const me = s.turn;
  const n = clone(s);
  const before = n.hands[me].length;
  give(n, me, 1);
  const got = n.hands[me].length > before;
  if (got && isLegal(n.hands[me][before], n.discard[n.discard.length - 1], n.color)) n.drawnPlayable = before;
  else n.turn = (1 - me) as 0 | 1;
  return n;
}

export function pass(s: Uno): Uno {
  if (s.winner !== null || s.drawnPlayable === null) throw new Error('cannot pass');
  return { ...clone(s), drawnPlayable: null, turn: (1 - s.turn) as 0 | 1 };
}

function mostHeld(hand: readonly Card[], fallback: Color): Color {
  const count: Record<Color, number> = { red: 0, yellow: 0, green: 0, blue: 0 };
  for (const c of hand) if (c.color) count[c.color]++;
  let best = fallback;
  let top = 0;
  for (const col of COLORS) if (count[col] > top) [best, top] = [col, count[col]];
  return best;
}

/** The current player plays like the bot: first legal non-Wild (actions first), else a Wild, else draw (and play it if legal). */
export function botMove(s: Uno): Uno {
  if (s.winner !== null) throw new Error('game over');
  const me = s.turn;
  const pick = (st: Uno): number => {
    const hand = st.hands[me];
    const top = st.discard[st.discard.length - 1];
    const legal = hand.map((c, i) => i).filter((i) => isLegal(hand[i], top, st.color));
    const plain = legal.filter((i) => !wildKind(hand[i]));
    return (
      plain.find((i) => typeof hand[i].kind !== 'number') ??
      plain[0] ??
      legal.find((i) => hand[i].kind === 'wild') ??
      legal[0] ??
      -1
    );
  };
  const go = (st: Uno, i: number): Uno => {
    const hand = st.hands[me];
    const rest = hand.filter((_, j) => j !== i);
    return play(st, i, wildKind(hand[i]) ? mostHeld(rest, st.color) : undefined);
  };
  const i = pick(s);
  if (i >= 0) return go(s, i);
  const d = drawCard(s);
  return d.drawnPlayable !== null ? go(d, d.drawnPlayable) : d;
}
