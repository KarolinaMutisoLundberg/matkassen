import { afterEach, describe, expect, test, vi } from 'vitest';

import type { Betaltjanst } from '../../src/betalning';
import { startaTestserver, type Testserver } from './hjalp';

// Incidenten natten till måndag 9 november 2026: plocklistan för vecka 46 skapades
// måndag 00:00 svensk tid (2026-11-08T23:00:00Z, incident/order.jsonl:122), men
// ordertjänsten tog emot beställningar till vecka 46 i en timme till.
//
// Kunden k-2764 (korrelationsId req-f83605) gjorde POST /bestallningar
// 2026-11-08T23:11:09Z, alltså 00:11 svensk tid. Ordertjänsten svarade
// "fore_bryttid", kunden debiterades 45900 öre för en snabbkasse och fick
// bekräftelse på leverans i vecka 46. Beställningen kom aldrig med på plocklistan.

describe('bryttiden räknas i svensk tid (incident vecka 46)', () => {
  let server: Testserver | undefined;

  afterEach(async () => {
    await server?.stang();
  });

  test('k-2764:s beställning kl. 00.11 svensk tid avvisas och kunden debiteras inte', async () => {
    const betaltjanst: Betaltjanst = {
      debitera: vi.fn().mockResolvedValue({ referens: 'bet-30599' }),
      aterbetala: vi.fn(),
    };
    server = await startaTestserver({
      klocka: () => new Date('2026-11-08T23:11:09.000Z'),
      betaltjanst,
    });
    const kund = await server.anropa('POST', '/kunder', {
      namn: 'Testkund Incident',
      epost: 'incident@example.com',
      postnummer: '11455',
    });

    const { status, svar } = await server.anropa('POST', '/bestallningar', {
      kundId: kund.svar.id,
      kasse: 'snabb',
      antal: 1,
      vecka: '2026-W46',
    });

    expect(status).toBe(409);
    expect(svar.fel).toBe('BRYTTID_PASSERAD');
    expect(betaltjanst.debitera).not.toHaveBeenCalled();
  });

  test('vecka 46 erbjuds inte längre kl. 00.11 svensk tid', async () => {
    server = await startaTestserver({ klocka: () => new Date('2026-11-08T23:11:09.000Z') });

    const { status, svar } = await server.anropa('GET', '/leveransveckor');

    expect(status).toBe(200);
    expect(svar).not.toContain('2026-W46');
  });
});
