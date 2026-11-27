import { expect, test, type Page } from '@playwright/test';

async function loginQuickDemo(page: Page, buttonPattern: RegExp, expectedUserPattern: RegExp) {
  await page.getByRole('button', { name: 'Iniciar Sesión' }).first().click();
  await page.getByRole('button', { name: buttonPattern }).click();
  await expect(page.getByRole('button', { name: expectedUserPattern })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Descubre Creadores y Campañas Verificadas/i })).toBeVisible();
}

async function logoutUser(page: Page) {
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar Sesión' }).first()).toBeVisible();
}

test.describe('Full End-to-End Business Flow (Marca -> Campaña -> Postulación -> Acuerdo -> Evidencia -> Cierre -> Calificación)', () => {
  test('completes full lifecycle across Brand and Creator accounts against live backend', async ({ page }) => {
    const campaignTitle = `Campaña E2E ${Date.now()}`;

    // 1. Marca Demo creates and publishes a campaign (IU-04)
    await page.goto('/');
    await loginQuickDemo(page, /Marca Demo/i, /Cúcuta Gourmet/i);

    await page.locator('nav').getByRole('button', { name: 'Crear Campaña', exact: true }).click();
    await page.getByPlaceholder(/Ruta Gastronómica Tradicional/i).fill(campaignTitle);
    await page
      .getByPlaceholder(/Describe claramente la meta/i)
      .fill('Validar publicación, postulación, acuerdo, carga SHA-256 y cierre E2E.');
    await page.getByRole('button', { name: 'Siguiente' }).click();

    await expect(page.getByRole('heading', { name: /Paso 2: Modalidad y Fechas/i })).toBeVisible();
    await page.getByRole('button', { name: 'Siguiente' }).click();

    await expect(page.getByRole('heading', { name: /Paso 3: Entregables y Criterios/i })).toBeVisible();
    await page.getByRole('button', { name: /Publicar Campaña \(RN-01\)/i }).click();

    // Returns to marketplace; verify campaign appears under Campañas Activas
    await expect(page.getByRole('heading', { name: /Descubre Creadores y Campañas Verificadas/i })).toBeVisible();
    await page.getByRole('button', { name: /Campañas Activas/i }).click();
    await expect(page.getByRole('heading', { name: campaignTitle })).toBeVisible();

    // 2. Creator Sofía switches session, discovers campaign & applies (IU-02 -> IU-05)
    await logoutUser(page);
    await loginQuickDemo(page, /Creador Sofía/i, /Sofía Castro/i);

    await page.getByRole('button', { name: /Campañas Activas/i }).click();
    const campaignCard = page.locator('div.group', { has: page.getByRole('heading', { name: campaignTitle }) });
    await expect(campaignCard).toBeVisible();
    await campaignCard.getByRole('button', { name: /Ver Campaña & Postular/i }).click();

    await expect(page.getByRole('heading', { name: campaignTitle })).toBeVisible();
    await page
      .getByPlaceholder(/Explica cómo abordarás la campaña/i)
      .fill('Propuesta creativa E2E completa con Reel 45s y Stories de seguimiento.');
    await page.getByRole('button', { name: /Revisar y Enviar Postulación \(RN-02\)/i }).click();

    await expect(page.getByRole('button', { name: /Espacio de Colaboración \(/i })).toBeVisible();

    // 3. Marca reviews Postulantes, accepts Sofía, and accepts v1 agreement (IU-06)
    await logoutUser(page);
    await loginQuickDemo(page, /Marca Demo/i, /Cúcuta Gourmet/i);

    await page.locator('nav').getByRole('button', { name: 'Espacio de Colaboración', exact: true }).click();
    await page.getByRole('button', { name: /Postulantes \(/i }).click();

    const applicantCampaignSelect = page.locator('select').last();
    if (await applicantCampaignSelect.isVisible()) {
      const campOptionValue = await applicantCampaignSelect
        .locator('option', { hasText: campaignTitle })
        .first()
        .getAttribute('value');
      if (campOptionValue) {
        await applicantCampaignSelect.selectOption(campOptionValue);
      }
    }

    const acceptBtn = page.getByRole('button', { name: 'Aceptar', exact: true }).first();
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();

    // Switch back to Workspace tab and select the new collaboration if selector appears
    await page.getByRole('button', { name: /Espacio de Colaboración \(/i }).click();
    await expect(page.getByText(/Acuerdo de Colaboración \(RF-13\)/i)).toBeVisible();

    const brandCollabSelect = page.locator('select').first();
    if (await brandCollabSelect.isVisible()) {
      const collabOptionValue = await brandCollabSelect
        .locator('option', { hasText: campaignTitle.slice(0, 20) })
        .first()
        .getAttribute('value');
      if (collabOptionValue) {
        await brandCollabSelect.selectOption(collabOptionValue);
      }
    }

    await page.getByRole('button', { name: /Aceptar Versión 1/i }).click();
    await expect(page.getByText(/Marca: ✓ Aceptado/i)).toBeVisible();

    // 4. Creator Sofía accepts v1 -> En_Ejecucion, chats, and uploads real SHA-256 evidence
    await logoutUser(page);
    await loginQuickDemo(page, /Creador Sofía/i, /Sofía Castro/i);

    await page.locator('nav').getByRole('button', { name: 'Espacio de Colaboración', exact: true }).click();
    await expect(page.getByText(/Acuerdo de Colaboración \(RF-13\)/i)).toBeVisible();

    const creatorCollabSelect = page.locator('select').first();
    if (await creatorCollabSelect.isVisible()) {
      const creatorOptVal = await creatorCollabSelect
        .locator('option', { hasText: campaignTitle.slice(0, 20) })
        .first()
        .getAttribute('value');
      if (creatorOptVal) {
        await creatorCollabSelect.selectOption(creatorOptVal);
      }
    }

    await page.getByRole('button', { name: /Aceptar Versión 1/i }).click();
    await expect(page.getByText(/Ambas partes han aceptado|En Ejecución/i)).toBeVisible();

    // Contextual chat message
    await page.getByPlaceholder(/Escribe un mensaje de coordinación/i).fill('Hola marca, subiendo evidencia E2E.');
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.getByText('Hola marca, subiendo evidencia E2E.')).toBeVisible();

    // Real file upload with browser WebCrypto SHA-256 verification
    await page.getByPlaceholder('https://instagram.com/reel/...').fill('https://instagram.com/reel/e2e-demo');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'evidencia_e2e.png',
      mimeType: 'image/png',
      buffer: Buffer.from('89504e470d0a1a0a6e65786f72612d6532652d65766964656e6365', 'hex'),
    });
    await page.getByRole('button', { name: /Subir Evidencia Verificada/i }).click();
    await expect(page.getByText(/Evidencia subida y verificada por SHA-256/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Evidencias de Entregables \(1\)/i })).toBeVisible();
    await expect(page.getByText('En_Revision').first()).toBeVisible();

    // 5. Marca approves evidence, checks ROI calculator, closes collaboration, and submits RN-05 rating
    await logoutUser(page);
    await loginQuickDemo(page, /Marca Demo/i, /Cúcuta Gourmet/i);

    await page.locator('nav').getByRole('button', { name: 'Espacio de Colaboración', exact: true }).click();
    await expect(page.getByText(/Acuerdo de Colaboración \(RF-13\)/i)).toBeVisible();

    const finalBrandSelect = page.locator('select').first();
    if (await finalBrandSelect.isVisible()) {
      const finalOptVal = await finalBrandSelect
        .locator('option', { hasText: campaignTitle.slice(0, 20) })
        .first()
        .getAttribute('value');
      if (finalOptVal) {
        await finalBrandSelect.selectOption(finalOptVal);
      }
    }

    await page.getByRole('button', { name: 'Aprobar', exact: true }).first().click();
    await expect(page.getByText('Aprobado').first()).toBeVisible();

    // RN-04 ROI Calculator
    await page.getByRole('button', { name: /Calcular ROI Estimado/i }).click();
    await expect(page.getByText(/Estimación basada exclusivamente/i)).toBeVisible();

    // Close collaboration -> opens RN-05 rating modal
    await page.getByRole('button', { name: /Cerrar Colaboración \(RN-05\)/i }).click();
    await expect(page.getByRole('heading', { name: /Calificación Bilateral \(RN-05\)/i })).toBeVisible();

    await page
      .getByPlaceholder(/Excelente puntualidad/i)
      .fill('Excelente coordinación y entregables aprobados sin observaciones.');
    await page.getByRole('button', { name: 'Guardar Calificación' }).click();
    await expect(page.getByText(/Calificación bilateral guardada exitosamente/i)).toBeVisible();
  });
});
