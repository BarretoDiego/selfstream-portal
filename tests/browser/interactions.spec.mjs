import { expect, test } from '@playwright/test';

test('o comando longo da home cabe em 360px e segue focável pelo teclado', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const code = page.locator('pre[aria-label="Comandos para publicar na malha"]');

  await expect(code).toHaveAttribute('tabindex', '0');
  await code.focus();
  await expect(code).toBeFocused();
  await expect.poll(() => code.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('ampliar captura exibe a imagem e devolve o foco ao fechar com Escape', async ({ page }) => {
  await page.goto('/apps/matine');
  const capture = page.getByRole('link', { name: /Ampliar captura: Em Cartaz/ }).first();
  await capture.focus();
  await page.keyboard.press('Enter');
  const modal = page.getByRole('dialog');
  await expect(modal).toHaveAccessibleName(/Em Cartaz/);
  const image = modal.getByRole('img');
  await expect(image).toHaveAttribute('src', await capture.getAttribute('href'));
  await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
  const close = modal.getByRole('button', { name: 'Fechar captura ampliada' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(capture).toBeFocused();
});

test('clique com modificador abre a captura diretamente em outra aba', async ({ page, context }) => {
  await page.goto('/apps/matine');
  const capture = page.getByRole('link', { name: /Ampliar captura: Em Cartaz/ }).first();
  const target = await capture.evaluate((element) => element.href);
  const newTabPromise = context.waitForEvent('page');
  await capture.click({ modifiers: ['ControlOrMeta'] });
  const newTab = await newTabPromise;
  await expect(newTab).toHaveURL(target);
  await expect(page.getByRole('dialog')).toBeHidden();
  await newTab.close();
});

test('copiar preserva o comando completo e anuncia o êxito', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/docs/inicio-rapido');
  const example = page.locator('.code-wrapper').filter({
    hasText: 'tailscale up --login-server',
  }).first();
  const code = await example.locator('pre').innerText();
  expect(code).toContain('tailscale up --login-server');
  await example.getByRole('button', { name: 'Copiar trecho de código' }).click();
  await expect(example.getByRole('button', { name: 'Código copiado' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Código copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
});

test('falha na área de transferência mantém código legível e anuncia o resultado', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new DOMException('Negado', 'NotAllowedError'); } },
    });
  });
  await page.goto('/docs/inicio-rapido');
  const example = page.locator('.code-wrapper').first();
  await example.getByRole('button', { name: 'Copiar trecho de código' }).click();
  await expect(example.locator('pre')).toBeVisible();
  await expect(example.getByRole('button', { name: 'Não foi possível copiar o código' })).toHaveText('Falhou');
  await expect(page.getByRole('status')).toHaveText('Não foi possível copiar o código');
});

for (const width of [390, 1440]) {
  test(`o botão de cópia fica fora do comando em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/docs/inicio-rapido');
    const wrappers = page.locator('.code-wrapper');
    await expect(wrappers.first()).toBeVisible();
    expect(await wrappers.evaluateAll((examples) => examples.every((example) => {
      const block = example.querySelector('pre').getBoundingClientRect();
      const button = example.querySelector('button').getBoundingClientRect();
      return button.left >= block.right || button.bottom <= block.top;
    }))).toBe(true);
  });
}

test('tema escolhido é anunciado e persiste na próxima página', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Tema escuro' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', '#101214');
  await page.goto('/apps');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('tema acompanha o sistema até o usuário escolher um tema', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Tema escuro' });
  const themeColor = page.locator('meta[name="theme-color"]').first();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(themeColor).toHaveAttribute('content', '#101214');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(themeColor).toHaveAttribute('content', '#F5F6F6');
});

test('a constelação permite consultar, limpar e seguir a ponte com teclado', async ({ page }) => {
  await page.goto('/#integracoes');
  const nodes = page.getByRole('list', { name: 'Aplicativos da constelação' });
  const node = nodes.getByRole('button', { name: /Revela Photos/ });
  await node.focus();
  await expect(node).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Enter');
  await expect(node).toHaveAttribute('aria-pressed', 'true');
  const panel = page.getByRole('region', { name: 'Pontes de Revela Photos' });
  await expect(panel).toContainText('Lobby');
  await expect(panel).toBeFocused();
  await page.keyboard.press('Tab');
  const appLink = panel.getByRole('link');
  await expect(appLink).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(node).toHaveAttribute('aria-pressed', 'false');
  await expect(node).toBeFocused();
  await page.keyboard.press('Space');
  await expect(panel).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(appLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/apps\/revela-photos\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revela Photos');
});

test('a constelação móvel expõe um controle por app e abre a ponte por toque', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('/#integracoes');
    const map = page.locator('[data-constellation]');
    const legend = map.locator('.legend');
    await expect(legend.getByRole('button')).toHaveCount(17);
    const names = (await legend.getByRole('button').allTextContents()).sort();

    // A árvore do Chromium reflete inert. O seletor getByRole também alcança os nós visuais.
    const session = await context.newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    await session.detach();
    const exposed = nodes
      .filter(({ ignored, role, name }) => !ignored && role?.value === 'button'
        && names.some((app) => name?.value === app || name?.value.startsWith(`${app},`)))
      .map(({ name }) => name.value)
      .sort();
    expect(exposed).toEqual(names);

    const node = legend.getByRole('button', { name: 'Revela Photos', exact: true });
    await node.tap();
    await expect(node).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('region', { name: 'Pontes de Revela Photos' })).toContainText('Lobby');
  } finally {
    await context.close();
  }
});
