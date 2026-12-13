import { test, expect } from '@playwright/test';

test('la ayuda móvil vive en la cabecera y no intercepta el banco', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.addInitScript(() => window.localStorage.setItem('rr-hub-guia-v1', 'visto'));
  await page.goto('/wundeer/ideas');
  const ayuda = page.getByRole('banner').getByTestId('boton-guia-movil');
  await expect(ayuda).toBeVisible();
  await expect(page.getByTestId('boton-guia')).toBeHidden();
  await expect(ayuda).toHaveCSS('position', 'static');
  const filtro = page.getByRole('button', { name: /DE TODOS/i }).first();
  await filtro.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  expect(await filtro.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const superior = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!superior && el.contains(superior);
  })).toBe(true);
  await ayuda.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(ayuda).toBeFocused();
});
