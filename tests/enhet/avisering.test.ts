import { expect, test } from 'vitest';

import type { Aviserare, Avisering } from '../../src/avisering';
import { Bestallningar } from '../../src/bestallningar';
import { SimuleradBetaltjanst } from '../../src/betalning';
import { Kundregister } from '../../src/kunder';

test('kunden får ett meddelande när beställningen är lagd', async () => {
  const kunder = new Kundregister();
  const kund = kunder.registrera({
    namn: 'Anna Svensson',
    epost: 'anna@example.com',
    postnummer: '11455',
  });
  // En testdubblett som sparar meddelandet direkt. Testet behöver inte vänta på något.
  const skickade: Avisering[] = [];
  const aviserare: Aviserare = {
    skicka: async (kundId, text) => {
      skickade.push({ kundId, text });
    },
  };
  const bestallningar = new Bestallningar(
    kunder,
    new SimuleradBetaltjanst({ felandel: 0, svarstidMs: 1 }),
    aviserare,
  );

  await bestallningar.lagg(
    { kundId: kund.id, kasse: 'vego', antal: 1, vecka: '2026-W46' },
    new Date('2026-11-04T10:00:00Z'),
  );

  expect(skickade).toHaveLength(1);
  expect(skickade[0].text).toContain('Vegokassen');
});
