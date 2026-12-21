import { test, expect } from '@playwright/test';

const CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS = 2;
const CENTER_DIVISOR = 2;

test('the missing page centers its content and keeps the site chrome', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByText('404', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeAttached();
  await expect(page.getByRole('navigation', { name: 'Atalhos' })).toBeAttached();
  await expect(page.getByRole('button', { exact: true, name: 'Abrir carrinho' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ir para o início' })).toHaveCSS(
    'border-top-width',
    '2px',
  );
  await expect(page.getByRole('link', { name: 'Ver catálogo completo' })).toHaveCSS(
    'background-image',
    /linear-gradient/,
  );
  const mainBounds = await page.getByRole('main').evaluate((main) => {
    const rect = main.getBoundingClientRect();
    return { bottom: rect.bottom, top: rect.top };
  });
  const illustrationTop = await page
    .getByRole('img', { name: 'Ilustração de uma folha com lupa e estrelas' })
    .evaluate((illustration) => illustration.getBoundingClientRect().top);
  const actionsBottom = await page
    .getByRole('link', { name: 'Ver catálogo completo' })
    .evaluate((actions) => actions.getBoundingClientRect().bottom);
  const contentCenter = (illustrationTop + actionsBottom) / CENTER_DIVISOR;
  const mainCenter = (mainBounds.top + mainBounds.bottom) / CENTER_DIVISOR;
  const alignment = Math.abs(contentCenter - mainCenter);
  expect(alignment).toBeLessThanOrEqual(CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS);
});
