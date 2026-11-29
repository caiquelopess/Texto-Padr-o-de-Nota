import { expect, test } from '@playwright/test';

// Seletor de avatar: usa /api/sessao e /api/perfil/avatar simulados; os avatares
// vêm do /avatares.json real (servido pela raiz).
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (r) => r.abort());
  await page.route('**/api/sessao', (r) =>
    r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        usuario: 'emily.santos',
        perfil: 'atendente',
        admin: false,
        gestor: false,
        aviso: null,
        novidades: { sugestoes: [] },
        avatar: null,
      }),
    }),
  );
  await page.route('**/api/perfil/avatar', (r) => {
    const body = JSON.parse(r.request().postData() || '{}');
    r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, avatar: body.avatar ?? null }) });
  });
  await page.goto('./');
  await page.waitForFunction(() => typeof window.trocarAba === 'function');
  await page.waitForFunction(() => !document.getElementById('app_carregando'));
});

test('escolhe um avatar e ele aparece no topo; "sem foto" volta às iniciais', async ({ page, isMobile }) => {
  test.skip(isMobile, 'menu do usuário no topo é do layout de computador');
  await page.click('#btn_usuario');
  await page.click('#btn_usuario_avatar');
  await expect(page.locator('#avatar_overlay')).toBeVisible();
  // a grade carrega os avatares do /avatares.json
  await expect(page.locator('#avatar_grade .avatar-op').first()).toBeVisible();
  expect(await page.locator('#avatar_grade .avatar-op').count()).toBeGreaterThan(10);
  // escolhe o primeiro e salva
  await page.locator('#avatar_grade .avatar-op').first().click();
  await expect(page.locator('#avatar_grade .avatar-op').first()).toHaveClass(/ativo/);
  await page.click('#btn_avatar_salvar');
  await expect(page.locator('#avatar_overlay')).toBeHidden();
  // o topo passa a mostrar a foto
  await expect(page.locator('#btn_usuario .avatar-iniciais img.avatar-img')).toBeVisible();
  // volta para "sem foto" → iniciais
  await page.click('#btn_usuario');
  await page.click('#btn_usuario_avatar');
  await page.click('#avatar_sem_foto');
  await page.click('#btn_avatar_salvar');
  await expect(page.locator('#avatar_overlay')).toBeHidden();
  await expect(page.locator('#btn_usuario .avatar-iniciais img.avatar-img')).toHaveCount(0);
  await expect(page.locator('#btn_usuario .avatar-iniciais')).toHaveText('ES');
});
