import { describe, expect, it } from 'vitest';
import { readFilter } from '../../src/scripts/filters';
import { FILTERS, PROJECTS, filterKeysOf, matchesFilter } from '../../src/data/projects';

describe('readFilter', () => {
  it('reads a known key', () => expect(readFilter('?f=robotics')).toBe('robotics'));
  it('falls back to all for unknown values', () => expect(readFilter('?f=nonsense')).toBe('all'));
  it('falls back to all when missing', () => {
    expect(readFilter('')).toBe('all');
    expect(readFilter('?x=1')).toBe('all');
  });
  it('is not fooled by prototype keys', () => expect(readFilter('?f=constructor')).toBe('all'));
  it('accepts every declared filter', () => {
    for (const f of FILTERS) expect(readFilter(`?f=${f.key}`)).toBe(f.key);
  });
});

describe('filterKeysOf', () => {
  it('agrees with matchesFilter and always includes all', () => {
    for (const p of PROJECTS) {
      const keys = filterKeysOf(p);
      expect(keys).toContain('all');
      for (const f of FILTERS) expect(keys.includes(f.key)).toBe(matchesFilter(p, f.key));
    }
  });
});
