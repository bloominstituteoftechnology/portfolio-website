import { describe, it, expect } from 'vitest';
import { TICKER } from '../../src/data/ticker';
import { fitScale } from '../../src/scripts/ticker';

describe('fitScale', () => {
  it('returns 1 when the phrase fits', () => expect(fitScale(800, 1000)).toBe(1));
  it('shrinks to 98% of the available width ratio', () => expect(fitScale(1200, 1000)).toBeCloseTo(0.8167, 3));
});

describe('TICKER', () => {
  it('tech has 7 entries, 4th is the agents line', () => {
    expect(TICKER.tech).toHaveLength(7);
    expect(TICKER.tech[3][1]).toBe('AI agents that open pull requests.');
  });
  it('chips: robots are ROBOTICS, embedded AI is AI, autonomous systems stays TECH', () => {
    const chip = (phrase: string) => TICKER.tech.find((e) => e[1] === phrase)?.[0];
    expect(chip('Gesture-driven robots.')).toBe('ROBOTICS');
    expect(chip('Embedded AI.')).toBe('AI');
    expect(chip('Autonomous systems.')).toBe('TECH');
  });
  it('business has 6 entries with no banned copy', () => {
    expect(TICKER.business).toHaveLength(6);
    const all = TICKER.business.map((e) => e.join(' ')).join('|');
    expect(all).not.toMatch(/Five print|Apache/);
    expect(TICKER.business[0][1]).toBe('An EIT Digital–backed startup.');
  });
});
