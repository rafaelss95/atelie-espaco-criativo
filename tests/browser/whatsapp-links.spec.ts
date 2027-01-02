import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { WhatsappReason } from '#source/copy';
import { shop } from '#source/shop';
import { whatsappSiteHref } from '#source/whatsapp-href';

const paths = [
  '/',
  '/catalogo/adesivo-de-vinil',
  '/catalogo/cartela-avulsa',
  '/catalogo/kit-basico',
  '/privacidade',
];

for (const path of paths) {
  test(`every WhatsApp link opens with a message on ${path} @no-tablet`, async ({ page }) => {
    await page.goto(path);
    const addresses = await whatsappAddresses(page);
    expect(addresses.length).toBeGreaterThan(0);
    for (const address of addresses) {
      expect(new URL(address).searchParams.get('text')).toMatch(/^Olá/u);
    }
  });
}

test('the first step of the order asks for an order on WhatsApp @no-tablet', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('[data-part="process-steps"]').getByRole('link');
  await expect(link).toHaveAttribute('href', whatsappSiteHref());
});

test('the privacy policy opens the question message on WhatsApp @no-tablet', async ({ page }) => {
  await page.goto('/privacidade');
  const link = page.locator('[data-part="privacy-policy"]').getByRole('link', { name: 'WhatsApp' });
  await expect(link).toHaveAttribute('href', whatsappSiteHref(WhatsappReason.QUESTION));
});

async function whatsappAddresses(page: Page): Promise<ReadonlyArray<string>> {
  const links = await page.locator(`a[href*="${shop.whatsapp}"]`).all();
  const addresses = await Promise.all(links.map((link) => link.getAttribute('href')));
  return addresses.map((address) => address ?? '');
}
