import { expect, test } from '@playwright/test';

const mobile = { width: 390, height: 844 };

test.describe('Navegação no celular', () => {
  test.use({ viewport: mobile, hasTouch: true });

  test('Escape fecha o menu e devolve o foco ao controle', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Abrir menu' });
    await toggle.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('navigation', { name: 'Navegação no celular' });
    await expect(menu.getByRole('link', { name: 'Início' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('redimensionar encerra o menu e mantém a navegação por teclado', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    const mobileMenu = page.getByRole('navigation', { name: 'Navegação no celular' });
    await mobileMenu.getByRole('link', { name: 'Aplicativos' }).focus();
    await page.setViewportSize({ width: 1440, height: 900 });
    const desktopMenu = page.getByRole('navigation', { name: 'Navegação principal' });
    await expect(mobileMenu).toBeHidden();
    await expect(desktopMenu.getByRole('link', { name: 'Aplicativos' })).toBeFocused();
    await page.setViewportSize(mobile);
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false');
    await expect(mobileMenu).toBeHidden();
  });

  test('o último link pode ser alcançado em paisagem', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menu' }).tap();
    const install = page.getByRole('navigation', { name: 'Navegação no celular' })
      .getByRole('link', { name: 'Instalar', exact: true });
    await install.scrollIntoViewIfNeeded();
    await expect(install).toBeInViewport({ ratio: 1 });
    await install.tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Início Rápido/);
  });

  test('a âncora Integrações fecha o menu e fica abaixo do cabeçalho', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menu' }).tap();
    const menu = page.getByRole('navigation', { name: 'Navegação no celular' });
    await menu.getByRole('link', { name: 'Integrações' }).tap();
    await expect(page).toHaveURL(/\/#integracoes$/);
    await expect(menu).toBeHidden();
    const heading = page.getByRole('heading', { name: 'Como os apps se conectam' });
    await expect(heading).toBeInViewport();
    await expect.poll(() => heading.evaluate((element) => {
      const header = document.querySelector('body > header');
      return element.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    })).toBeGreaterThanOrEqual(-1);
  });
});

for (const { path, anchor, grid } of [
  { path: '/', anchor: '#aplicativos', grid: '#catalogo' },
  { path: '/apps', anchor: '#mapa-de-portas', grid: '#apps-catalog-grid' },
]) {
  test(`filtros restauram escolha, histórico e contagem em ${path}`, async ({ page }) => {
    const filters = page.getByRole('group', { name: 'Filtrar aplicativos' });
    const cards = page.locator(`${grid} [data-shelf]:visible`);
    const assertFilter = async (name, count, shelf) => {
      await expect(filters.getByRole('button', { name, pressed: true })).toBeVisible();
      await expect(filters.getByRole('button', { pressed: true })).toHaveCount(1);
      await expect(cards).toHaveCount(count);
      if (shelf) {
        await expect(page.locator(`${grid} [data-shelf="${shelf}"]:visible`)).toHaveCount(count);
      }
    };

    await page.goto(`${path}?prateleira=desconhecida`);
    await assertFilter(/Todos/, 12);
    await page.goto(`${path}?origem=fixture&prateleira=midia${anchor}`);
    await assertFilter(/Mídia/, 3, 'midia');
    await filters.getByRole('button', { name: /Infra/ }).click();
    await assertFilter(/Infra/, 3, 'infra');
    await expect(page.locator('[data-shelf-status]')).toHaveText('Infra: 3 aplicativos');
    const { searchParams, hash } = new URL(page.url());
    expect(searchParams.get('origem')).toBe('fixture');
    expect(searchParams.get('prateleira')).toBe('infra');
    expect(hash).toBe(anchor);
    await page.goBack();
    await assertFilter(/Mídia/, 3, 'midia');
    await page.goForward();
    await assertFilter(/Infra/, 3, 'infra');
    await page.reload();
    await assertFilter(/Infra/, 3, 'infra');
    await filters.getByRole('button', { name: /Todos/ }).click();
    await assertFilter(/Todos/, 12);
    expect(new URL(page.url()).searchParams.has('prateleira')).toBe(false);
  });
}

test('o catálogo abre as fichas, o guia de instalação e o protocolo de pareamento', async ({ page, request }) => {
  await page.goto('/apps');
  const cards = page.locator('#apps-catalog-grid [data-slug]');
  await expect(cards).toHaveCount(12);
  const links = await cards.getByRole('link').evaluateAll((items) => items.map((link) => link.getAttribute('href')));
  expect(new Set(links).size).toBe(12);
  for (const route of links) await expect(await request.get(route)).toBeOK();

  await cards.getByRole('link', { name: 'Lobby', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lobby');
  await page.getByRole('link', { name: 'Guia de instalação', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Início Rápido/);
  await page.locator('.prose').getByRole('link', { name: 'Protocolo de Pareamento', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Protocolo de Pareamento/);
});

test('sem JavaScript, celular mantém navegação, catálogo e índice do guia', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: mobile });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Navegação no celular' });
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeHidden();
    await expect(page.getByRole('group', { name: 'Filtrar aplicativos' })).toBeHidden();
    await expect(page.locator('#catalogo [data-shelf]:visible')).toHaveCount(12);
    await menu.getByRole('link', { name: 'Documentação' }).click();
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText(/Início Rápido/);
    await expect(title).toBeInViewport();
    const toc = page.locator('details').filter({ hasText: 'Nesta página' });
    await toc.locator('summary').click();
    const target = toc.getByRole('link', { name: 'Escolha o seu modo de rede' });
    const hash = await target.getAttribute('href');
    await target.click();
    expect(new URL(page.url()).hash).toBe(hash);
    await expect(page.getByRole('heading', { name: 'Escolha o seu modo de rede' })).toBeInViewport();
  } finally {
    await context.close();
  }
});
