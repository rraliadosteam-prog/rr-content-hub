import { expect, test } from '@playwright/test';

test('el Banco consulta y enlaza a Decisiones sin votar desde las tarjetas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.addInitScript(() => {
    localStorage.setItem('rr-hub-guia-v1', 'visto');
    localStorage.setItem('rr-hub:aviso-perfil-visto', 'visto');
  });
  await page.goto('/wundeer/ideas');
  const banco = page.getByRole('region', { name: 'Buscar y consultar piezas' });
  const buscador = banco.getByRole('textbox', { name: 'Buscar piezas' });
  await expect(buscador).toBeVisible();
  await expect(banco.locator('.idea-row').first()).toBeVisible();
  const ficha = await banco.locator('.idea-row').first().getAttribute('href');
  expect(ficha).toMatch(/\/wundeer\/ideas\/[^/]+$/);
  await expect(async () => {
    await buscador.fill('no-existe-esta-pieza-zz123');
    await expect(banco.getByText('Nada coincide con la búsqueda.')).toBeVisible({ timeout: 1200 });
  }).toPass({ timeout: 12000 });
  await banco.getByRole('button', { name: /Limpiar filtros/i }).click();
  await expect(banco.locator('.idea-row').first()).toBeVisible();
  await banco.locator('summary').filter({ hasText: /VISTA/i }).click();
  await banco.getByRole('button', { name: /TARJETAS/i }).click();
  await expect(banco.locator('article').first()).toBeVisible();
  await expect(banco.getByRole('button', { name: /votar a favor|votar en contra/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Decisiones del equipo/ }).filter({ hasText: '·' })).toHaveAttribute('href', '/wundeer/ideas/en-votacion');
});
