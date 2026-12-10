import { describe, expect, test } from 'vitest';

import { Fel } from '../../src/fel';
import { MAX_KASSAR, delsumma, hittaKasse, rabatt } from '../../src/pris';

// Tester som dödar mutanter i src/pris.ts som överlevde `npm run test:mutation`.
// Förväntade värden kommer från krav/user-stories.md (US-1, US-2) och openapi.yaml.

function felkod(anrop: () => unknown): string | undefined {
  try {
    anrop();
  } catch (fel) {
    expect(fel).toBeInstanceOf(Fel);
    return (fel as Fel).kod;
  }
  return undefined;
}

describe('hittaKasse', () => {
  test.each([
    { id: 'snabb', namn: 'Snabbkassen', prisOre: 40000, portioner: 2 },
    { id: 'vego', namn: 'Vegokassen', prisOre: 54900, portioner: 4 },
    { id: 'familj', namn: 'Familjekassen', prisOre: 69900, portioner: 4 },
  ])('$id är $namn för $prisOre öre med $portioner portioner', (forvantad) => {
    expect(hittaKasse(forvantad.id)).toEqual(forvantad);
  });

  test('en okänd kasse avvisas med OKAND_KASSE och status 400', () => {
    expect(() => hittaKasse('finns-inte')).toThrow(Fel);
    expect(felkod(() => hittaKasse('finns-inte'))).toBe('OKAND_KASSE');
    try {
      hittaKasse('finns-inte');
    } catch (fel) {
      expect((fel as Fel).status).toBe(400);
    }
  });
});

describe('delsumma, antal kassar (US-1)', () => {
  const vego = hittaKasse('vego');

  test('högst tre kassar per beställning', () => {
    expect(MAX_KASSAR).toBe(3);
    expect(delsumma(vego, 3)).toBe(164700);
  });

  test.each([0, 4, 1.5])('%s kassar avvisas med OGILTIGT_ANTAL', (antal) => {
    expect(felkod(() => delsumma(vego, antal))).toBe('OGILTIGT_ANTAL');
  });
});

describe('rabatt, procentsatsens gränser', () => {
  test('0 procent ger ingen rabatt', () => {
    expect(rabatt(54900, 0)).toBe(0);
  });

  test.each([-1, -0.5, 100.5, 101])('%s procent avvisas med OGILTIG_RABATT', (procent) => {
    expect(felkod(() => rabatt(54900, procent))).toBe('OGILTIG_RABATT');
  });
});
