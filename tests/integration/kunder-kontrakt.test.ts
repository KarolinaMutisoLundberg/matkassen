import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startaTestserver, type Testserver } from './hjalp';

const klocka = () => new Date('2026-11-04T10:00:00Z');

const giltig = {
  namn: 'Anna Svensson',
  epost: 'anna@example.com',
  postnummer: '11455',
};

describe('POST /kunder enligt kontraktet', () => {
  let server: Testserver;

  beforeAll(async () => {
    server = await startaTestserver({ klocka });
  });

  afterAll(async () => {
    await server.stang();
  });

  test('409 EPOST_FINNS när e-postadressen redan hör till en kund', async () => {
    const kund = { ...giltig, epost: 'dubbel@example.com' };
    await server.anropa('POST', '/kunder', kund);

    const { status, svar } = await server.anropa('POST', '/kunder', kund);

    expect(svar.fel).toBe('EPOST_FINNS');
    expect(status).toBe(409);
  });
  test.each([
    { andring: { namn: '' }, felkod: 'NAMN_SAKNAS' },
    { andring: { epost: 'annaexample.com' }, felkod: 'OGILTIG_EPOST' },
    { andring: { postnummer: '1145' }, felkod: 'OGILTIGT_POSTNUMMER' },
    { andring: { postnummer: '20000' }, felkod: 'UTANFOR_LEVERANSOMRADE' },
  ])('400 $felkod', async ({ andring, felkod }) => {
    const { status, svar } = await server.anropa('POST', '/kunder', {
      ...giltig,
      ...andring,
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe(felkod);
  });
});
