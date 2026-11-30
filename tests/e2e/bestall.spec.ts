import { expect, test } from '@playwright/test';

import { bestall, kvittorad } from './hjalp';

test('en kund kan beställa en kasse och får ett korrekt kvitto', async ({ page }) => {
  await bestall(page, { rabattkod: 'VALKOMMEN20' });

  await expect(page.getByRole('heading', { name: 'Tack för din beställning' })).toBeVisible();
  await expect(kvittorad(page, 'delsumma')).toHaveText('549,00 kr');
  await expect(kvittorad(page, 'rabatt')).toHaveText('109,80 kr');
  await expect(kvittorad(page, 'frakt')).toHaveText('59,00 kr');
  await expect(kvittorad(page, 'attBetala')).toHaveText('498,20 kr');
  await expect(kvittorad(page, 'moms')).toHaveText('53,38 kr');
  await expect(kvittorad(page, 'status')).toHaveText('Betald');
});

test('en beställning går att avboka', async ({ page }) => {
  await bestall(page);
  await page.getByRole('button', { name: 'Avboka' }).click();
  await expect(kvittorad(page, 'status')).toHaveText('Avbokad');
});

test('en felaktig e-postadress ger ett felmeddelande', async ({ page }) => {
  await bestall(page, { epost: 'anna.example.com' });
  await expect(page.getByRole('alert')).toHaveText('E-postadressen ser inte ut att stämma.');
});
