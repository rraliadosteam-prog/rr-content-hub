import { expect, test } from '@playwright/test';

const ARCHIVO_ID = 'video-prueba-hub';

test('Material transfiere el video elegido al editor dentro del Hub', async ({ page }) => {
  await page.route('**/api/drive/listar', (route) => route.fulfill({
    json: {
      archivos: [{
        id: ARCHIVO_ID,
        nombre: 'wundeer_prueba-editor.mp4',
        mimeType: 'video/mp4',
        tamano: 4,
        esImagen: false,
        esVideo: true,
        carpetaId: 'demo-carpeta-wundeer',
        modificado: '2026-11-09T12:00:00.000Z',
        miniatura: null,
      }],
      demo: false,
    },
  }));
  await page.route('**/api/drive/bajar', (route) => route.fulfill({
    json: { demo: false, bytes: 'dGVzdA==', mimeType: 'video/mp4' },
  }));

  await page.goto('/login', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Escribir el código de WUNDEER/ }).click();
  await page.getByRole('button', { name: 'CONTINUAR' }).click();
  await page.getByRole('button', { name: 'ENTRAR' }).click();
  await page.waitForURL(/\/wundeer/, { timeout: 15_000 });

  await page.goto('/wundeer/material', { waitUntil: 'networkidle' });
  await page.getByTestId('material-elegir-carpeta').click();
  await page.getByTestId('material-carpeta-demo-demo-carpeta-wundeer').click();
  await expect(page.getByTestId('material-editar-video-video-prueba-hub')).toBeVisible();

  await page.getByTestId('material-editar-video-video-prueba-hub').click();
  await expect(page).toHaveURL(/\/wundeer\/editar\/video$/);
  await expect(page.locator('.est-clip').filter({ hasText: 'wundeer_prueba-editor' })).toBeVisible({ timeout: 10_000 });
});
