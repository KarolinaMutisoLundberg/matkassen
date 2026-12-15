import { describe, expect, test } from 'vitest';

import { arForeBryttid, bryttid } from '../../src/leverans';

describe('bryttiden räknas i svensk tid', () => {
  test('måndag 00:00 svensk tid är 23:00 UTC på söndagen vintertid', () => {
    expect(bryttid('2026-W46').toISOString()).toBe('2026-11-08T23:00:00.000Z');
  });

  test('måndag 00:00 svensk tid är 22:00 UTC på söndagen sommartid', () => {
    expect(bryttid('2026-W26').toISOString()).toBe('2026-06-21T22:00:00.000Z');
  });

  test('det går att beställa till söndag 23.59.59 svensk tid men inte vid midnatt', () => {
    expect(arForeBryttid(new Date('2026-11-08T22:59:59Z'), '2026-W46')).toBe(true);
    expect(arForeBryttid(new Date('2026-11-08T23:00:00Z'), '2026-W46')).toBe(false);
  });
});
