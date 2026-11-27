import { expect, test } from '@playwright/test';

test.describe('Authentication, Inline Errors, Registration & Session Persistence', () => {
  test('stays on login view with inline warning when credentials fail', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();

    await expect(page.getByRole('heading', { name: /Iniciar Sesión en Nexora/i })).toBeVisible();

    await page.getByPlaceholder('tu@correo.com').fill('sofia@cucutafoodie.com');
    await page.getByPlaceholder('Ingresa tu contraseña').fill('ClaveIncorrecta999');
    await page.getByRole('button', { name: 'Entrar a Nexora' }).click();

    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(/no concuerdan/i);
    await expect(page.getByRole('heading', { name: /Iniciar Sesión en Nexora/i })).toBeVisible();
  });

  test('quick start login survives full page reload and logout purges local cache', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();

    await page.getByRole('button', { name: /Creador Carlos/i }).click();
    await expect(page.getByRole('heading', { name: /Descubre Creadores y Campañas Verificadas/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Carlos/i })).toBeVisible();

    // Reload page -> session must persist cleanly
    await page.reload();
    await expect(page.getByRole('button', { name: /Carlos/i })).toBeVisible();

    // Logout purges token from storage (RNF-21)
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' }).first()).toBeVisible();
    const token = await page.evaluate(() => localStorage.getItem('nexora_token'));
    expect(token).toBeNull();
  });

  test('new creator can register with Habeas Data terms and persist session across reload', async ({ page }) => {
    const uniqueEmail = `e2e_creator_${Date.now()}@nexora.co`;

    await page.goto('/');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();
    await page.getByRole('button', { name: /Regístrate gratis/i }).click();

    await expect(page.getByRole('heading', { name: /Crear Cuenta en Nexora/i })).toBeVisible();
    await page.getByPlaceholder('Ej. Sofía Castro').fill('Lucía Creadora E2E');
    await page.getByPlaceholder('tu@correo.com').fill(uniqueEmail);
    await page.getByPlaceholder('Mínimo 8 caracteres').fill('CreatorE2E123!');
    await page.locator('#terms').check();

    await page.getByRole('button', { name: 'Registrarme' }).click();
    await expect(page.getByRole('heading', { name: /Descubre Creadores y Campañas Verificadas/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Lucía Creadora E2E/i })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: /Lucía Creadora E2E/i })).toBeVisible();
  });
});
