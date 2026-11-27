import { expect, test } from '@playwright/test';

test.describe('Media Kit Traceability, Offline Mode & Mobile-First Layout', () => {
  test('creator Media Kit shows DEMO traceability badge while brand sees privacy restriction notice', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();
    await page.getByRole('button', { name: /Creador Sofía/i }).click();
    await expect(page.getByRole('button', { name: /Sofía Castro/i })).toBeVisible();

    await page.locator('nav').getByRole('button', { name: 'Media Kit Dinámico', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Sofía Castro/i })).toBeVisible();
    await expect(page.getByText(/Modo DEMO \/ Simulado/i).first()).toBeVisible();
    await expect(page.getByText(/Privacidad y Habeas Data \(RNF-12\)/i)).toBeVisible();

    // Brand viewing creator's Media Kit from Marketplace sees privacy-restricted metrics (Guía 03)
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();
    await page.getByRole('button', { name: /Marca Demo/i }).click();
    await expect(page.getByRole('button', { name: /Cúcuta Gourmet/i })).toBeVisible();

    const sofiaCard = page.locator('div.group', { has: page.getByRole('heading', { name: /Sofía Castro/i }) });
    await sofiaCard.getByRole('button', { name: 'Ver Media Kit Dinámico' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Sofía Castro/i })).toBeVisible();
    await expect(page.getByText(/Métricas detalladas protegidas por control de acceso/i)).toBeVisible();
  });

  test('offline draft creation queues to IndexedDB/Outbox and syncs automatically back online', async ({ page, context }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();
    await page.getByRole('button', { name: /Marca Demo/i }).click();
    await expect(page.getByRole('button', { name: /Cúcuta Gourmet/i })).toBeVisible();

    await page.locator('nav').getByRole('button', { name: 'Crear Campaña', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Paso 1: Información de la Campaña/i })).toBeVisible();

    // Simulate network drop in real Chromium context
    await context.setOffline(true);
    await expect(page.getByRole('alert')).toContainText(/Sin conexión/i);

    const draftTitle = `Borrador Offline ${Date.now()}`;
    await page.getByPlaceholder(/Ruta Gastronómica Tradicional/i).fill(draftTitle);
    await page
      .getByPlaceholder(/Describe claramente la meta/i)
      .fill('Borrador guardado en IndexedDB durante desconexión de red.');

    await page.getByRole('button', { name: /Guardar Borrador/i }).click();
    await expect(page.getByText(/Borradores Guardados Localmente \(1\/5 permitidos RNF-02\)/i)).toBeVisible();
    await expect(page.getByText(draftTitle)).toBeVisible();

    // Restore connectivity -> OfflineBanner clears and SyncManager processes Outbox
    await context.setOffline(false);
    await expect(page.getByRole('alert')).not.toBeVisible();
    await expect(page.getByText('Sincronizado').first()).toBeVisible({ timeout: 15_000 });
  });

  test('mobile viewport renders BottomNav and BottomSheetFilters cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('button', { name: 'Ir a Marketplace' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Crear o gestionar Campañas' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ver Media Kit y Perfil' })).toBeVisible();

    await page.getByRole('button', { name: 'Abrir filtros' }).click();
    const filterDialog = page.getByRole('dialog', { name: 'Filtros de búsqueda' });
    await expect(filterDialog).toBeVisible();
    await filterDialog.getByRole('button', { name: 'Gastronomía' }).click();
    await filterDialog.getByRole('button', { name: /Ver \d+ Resultados/i }).click();
    await expect(filterDialog).not.toBeVisible();
  });
});
