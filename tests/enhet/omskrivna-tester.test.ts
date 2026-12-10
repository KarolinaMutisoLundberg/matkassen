import { expect, test } from 'vitest';

import type { Aviserare } from '../../src/avisering';
import { Bestallningar } from '../../src/bestallningar';
import type { Betaltjanst } from '../../src/betalning';
import { Kundregister } from '../../src/kunder';
import { delsumma, hittaKasse, summera } from '../../src/pris';

// De tre testerna som inte kunde bli röda, omskrivna så att de kan det.
const vego = hittaKasse('vego');

test('noll kassar går inte att beställa', () => {
  expect(() => delsumma(vego, 0)).toThrow('OGILTIGT_ANTAL');
});

test('en vegokasse summeras till 608 kr, varav 65,14 kr moms', () => {
  expect(summera(vego, 1, 0)).toEqual({
    delsummaOre: 54900,
    rabattOre: 0,
    fraktOre: 5900,
    attBetalaOre: 60800,
    momsOre: 6514,
  });
});

test('kunden debiteras beloppet att betala när beställningen läggs', async () => {
  const kunder = new Kundregister();
  const kund = kunder.registrera({ namn: 'Bo Lind', epost: 'bo@example.com', postnummer: '12630' });
  const debiteringar: Array<{ kundId: string; beloppOre: number }> = [];
  const betaltjanst: Betaltjanst = {
    debitera: async (kundId, beloppOre) => {
      debiteringar.push({ kundId, beloppOre });
      return { referens: 'bet-1' };
    },
    aterbetala: async () => {},
  };
  const aviserare: Aviserare = { skicka: async () => {} };
  const bestallningar = new Bestallningar(kunder, betaltjanst, aviserare);

  await bestallningar.lagg(
    { kundId: kund.id, kasse: 'vego', antal: 1, vecka: '2026-W46' },
    new Date('2026-11-04T10:00:00Z'),
  );

  expect(debiteringar).toEqual([{ kundId: kund.id, beloppOre: 60800 }]);
});
