import { describe, expect, test } from 'vitest';

import { Kundregister, etikett } from '../../src/kunder';
import { hittaKasse, summera } from '../../src/pris';
import { generera } from '../../verktyg/testdata';

// Testet skapar sin data själv, med samma seed varje gång.
//Antalet kunder har ökats för att varje kantfall ska förekomma tre gånger.
const data = generera(324, 42);

describe(`${data.kunder.length}`, () => {
  test.each(data.kunder.map((kund, plats) => ({ rad: plats + 1, ...kund })))(
    'rad $rad: $namn, $postnummer $kantfall',
    (kund) => {
      const sparad = new Kundregister().registrera(kund);
      expect(sparad.id).toMatch(/^k-\d+$/);
      expect(etikett(sparad)).toMatch(/^\p{Lu}.*, \d{5}$/u);
    },
  );
});

describe(`${data.bestallningar.length}`, () => {
  test('varje beställning pekar på en kund som finns', () => {
    for (const bestallning of data.bestallningar) {
      expect(data.kunder[bestallning.kund]).toBeDefined();
    }
  });

  test('ingen beställning på 800 kr eller mer betalar frakt', () => {
    for (const bestallning of data.bestallningar) {
      const kvitto = summera(hittaKasse(bestallning.kasse), bestallning.antal, 0);
      if (kvitto.delsummaOre >= 80000) expect(kvitto.fraktOre).toBe(0);
    }
  });
});
