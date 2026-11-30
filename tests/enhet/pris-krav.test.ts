import { describe, expect, test } from 'vitest';
import { hittaKasse, summera, frakt } from '../../src/pris';

// Förväntade värden är räknade för hand ur krav/user-stories.md, US-2.
// Moms: beloppet att betala gånger 12 delat med 112.
describe('kvittot enligt US-2', () => {
  test.each([
    { kasse: 'snabb', antal: 1, rabatt: 0, attBetala: 45900, moms: 4918 },
    { kasse: 'vego', antal: 1, rabatt: 0, attBetala: 60800, moms: 6514 },
    { kasse: 'snabb', antal: 2, rabatt: 0, attBetala: 80000, moms: 8571 },
    { kasse: 'vego', antal: 1, rabatt: 20, attBetala: 49820, moms: 5338 },
    { kasse: 'familj', antal: 3, rabatt: 0, attBetala: 209700, moms: 22468 },
    { kasse: 'snabb', antal: 2, rabatt: 10, attBetala: 77900, moms: 8346 },
  ])('$antal $kasse med $rabatt % rabatt', ({ kasse, antal, rabatt, attBetala, moms }) => {
    const kvitto = summera(hittaKasse(kasse), antal, rabatt);
    expect(kvitto.attBetalaOre).toBe(attBetala);
    expect(kvitto.momsOre).toBe(moms);
  });
});

describe('frakt enligt US-2', () => {
  test.each([
    { summaEfterRabatt: 79999, forvantadFrakt: 5900 },
    { summaEfterRabatt: 80000, forvantadFrakt: 0 },
    { summaEfterRabatt: 80001, forvantadFrakt: 0 },
  ])('Frakt vid $summaEfterRabatt öre', ({ summaEfterRabatt, forvantadFrakt }) => {
    const resultat = frakt(summaEfterRabatt);
    expect(resultat).toBe(forvantadFrakt);
  });
});
