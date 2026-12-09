import { describe, expect, it } from 'vitest';

import { byOrder } from '../order';
import { isUnique, slug, text } from './shared';

describe('shared content helpers', () => {
  it('trims text and rejects blank text', () => {
    expect(text.parse('  Lawn mowing ')).toBe('Lawn mowing');
    expect(text.safeParse('   ').success).toBe(false);
  });

  it('accepts lowercase slugs only', () => {
    expect(slug.parse('turf-care')).toBe('turf-care');
    for (const value of ['Turf care', 'turf--care', '-turf', 'Turf']) {
      expect(slug.safeParse(value).success).toBe(false);
    }
  });

  it('sorts by order, lowest first', () => {
    expect([{ order: 3 }, { order: 1 }, { order: 2 }].toSorted(byOrder)).toEqual([
      { order: 1 },
      { order: 2 },
      { order: 3 },
    ]);
  });

  it('detects repeated values', () => {
    expect(isUnique([1, 2, 3])).toBe(true);
    expect(isUnique([1, 2, 1])).toBe(false);
  });
});
