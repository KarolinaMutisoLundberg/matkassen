import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startaTestserver, type Testserver } from './hjalp';
import { Fel } from '../../src/fel';

const klocka = () => new Date('2026-11-04T10:00:00Z');

describe('POST /bestallningar enligt kontraktet', () => {
  let server: Testserver;
  let kundId: string;

  beforeAll(async () => {
    server = await startaTestserver({ klocka });

    const kund = await server.anropa('POST', '/kunder', {
      namn: 'Anna Svensson',
      epost: 'anna@example.com',
      postnummer: '11455',
    });

    kundId = kund.svar.id;
  });

  afterAll(async () => {
    await server.stang();
  });

  test.each([
    { andring: { kasse: 'okand' }, felkod: 'OKAND_KASSE' },
    { andring: { antal: 4 }, felkod: 'OGILTIGT_ANTAL' },
    { andring: { vecka: '2026-W54' }, felkod: 'OGILTIG_VECKA' },
    { andring: { rabattkod: 'OKAND' }, felkod: 'OKAND_RABATTKOD' },
    { andring: { rabattkod: 'SOMMAR15' }, felkod: 'RABATTKOD_UTGANGEN' },
  ])('400 $felkod', async ({ andring, felkod }) => {
    const { status, svar } = await server.anropa('POST', '/bestallningar', {
      kundId,
      kasse: 'vego',
      antal: 1,
      vecka: '2026-W46',
      ...andring,
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe(felkod);
  });
  test('404 KUND_SAKNAS', async () => {
    const { status, svar } = await server.anropa('POST', '/bestallningar', {
      kundId: 'k-9999',
      kasse: 'vego',
      antal: 1,
      vecka: '2026-W46',
    });

    expect(status).toBe(404);
    expect(svar.fel).toBe('KUND_SAKNAS');
  });

  test('409 BRYTTID_PASSERAD', async () => {
    const { status, svar } = await server.anropa('POST', '/bestallningar', {
      kundId,
      kasse: 'vego',
      antal: 1,
      vecka: '2026-W45',
    });

    expect(status).toBe(409);
    expect(svar.fel).toBe('BRYTTID_PASSERAD');
  });
  test('400 RABATTKOD_BARA_FORSTA', async () => {
    const bestallning = {
      kundId,
      kasse: 'vego',
      antal: 1,
      vecka: '2026-W46',
    };

    const forsta = await server.anropa('POST', '/bestallningar', bestallning);
    expect(forsta.status).toBe(201);

    const { status, svar } = await server.anropa('POST', '/bestallningar', {
      ...bestallning,
      rabattkod: 'VALKOMMEN20',
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe('RABATTKOD_BARA_FORSTA');
  });
  test('502 BETALTJANST_SVARAR_INTE', async () => {
    const betaltjanstSomInteSvarar = {
      debitera: async () => {
        throw new Fel('BETALTJANST_SVARAR_INTE', 502);
      },
      aterbetala: async () => {},
    };

    const felserver = await startaTestserver({
      klocka,
      betaltjanst: betaltjanstSomInteSvarar,
    });

    try {
      const kund = await felserver.anropa('POST', '/kunder', {
        namn: 'Anna Svensson',
        epost: 'anna@example.com',
        postnummer: '11455',
      });

      expect(kund.status).toBe(201);

      const { status, svar } = await felserver.anropa('POST', '/bestallningar', {
        kundId: kund.svar.id,
        kasse: 'vego',
        antal: 1,
        vecka: '2026-W46',
      });

      expect(status).toBe(502);
      expect(svar.fel).toBe('BETALTJANST_SVARAR_INTE');

      const plocklista = await felserver.anropa('GET', '/plocklista?vecka=2026-W46');

      expect(plocklista.status).toBe(200);
      expect(plocklista.svar).toEqual([]);
    } finally {
      await felserver.stang();
    }
  });
});
