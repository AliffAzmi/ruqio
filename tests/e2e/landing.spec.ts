import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('landing explains the product, uses local assets and keeps engineering routes out of public navigation', async ({
  page,
}) => {
  const external: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname !== '127.0.0.1') external.push(request.url());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Little deeds.Big growth.');
  const logo = page.locator('header img');
  await expect(logo).toHaveAttribute('src', '/brand/blooming-seed.svg');
  await logo.evaluate((image: HTMLImageElement) => image.decode());
  expect(await logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('footer img')).toHaveAttribute('src', '/brand/blooming-seed.svg');
  await expect(page.getByRole('link', { name: 'Parent sign-in' }).first()).toHaveAttribute(
    'href',
    '/auth/sign-in',
  );
  await expect(page.getByRole('link', { name: 'Administration', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'How it works', exact: true })).toHaveAttribute(
    'href',
    '#how-it-works',
  );
  await expect(
    page.getByText(
      'Local design preview. Family setup and child gameplay are still in development.',
    ),
  ).toBeVisible();
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('landing supports anchor navigation and native keyboard FAQ interaction', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'See how it works', exact: false }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  const question = page.locator('#questions summary').first();
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#questions details').first()).toHaveAttribute('open', '');
  await expect(
    page.getByText('Ruqio is designed around doing things in the real world.', { exact: false }),
  ).toBeVisible();
});

for (const width of [320, 768, 1440]) {
  test(`landing reflows at ${width}px with accessible controls`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    for (const element of await page.locator('a:not([href="#main"]),button,summary').all()) {
      const box = await element.boundingBox();
      if (box) expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
  });
}

test('landing switches EN/BM, persists on reload and keeps Malay mobile content within the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Tukar ke Bahasa Melayu' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms-MY');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Amalan kecil.Perubahan besar.');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms-MY');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-MY');
});

test('desktop menu stays fixed and anchor headings remain below it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('link', { name: 'How it works', exact: true }).click();
  const header = await page.locator('header').boundingBox();
  const heading = await page.locator('#how-title').boundingBox();
  expect(header!.y).toBe(0);
  expect(heading!.y).toBeGreaterThan(header!.height);
  await page.locator('footer').scrollIntoViewIfNeeded();
  expect((await page.locator('header').boundingBox())!.y).toBe(0);
});

test('illustrated cards lift on hover and reveal a practical idea by keyboard', async ({
  page,
}) => {
  await page.goto('/');
  const card = page.locator('#for-families details').first();
  const image = card.locator('img');
  await image.evaluate((element: HTMLImageElement) => element.decode());
  await card.hover();
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
    .toBe('matrix(1, 0, 0, 1, 0, -6)');
  await expect
    .poll(() => image.evaluate((element) => getComputedStyle(element).transform))
    .toContain('1.06');
  await card.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('open', '');
  await expect(card.locator('div p')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(card).not.toHaveAttribute('open', '');
});

test('cards work by touch and respect reduced motion', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto('/');
  const card = page.locator('#for-families details').first();
  await card.locator('summary').tap();
  await expect(card).toHaveAttribute('open', '');
  expect(await card.evaluate((element) => getComputedStyle(element).transform)).toBe('none');
  expect(
    await card.locator('img').evaluate((element) => getComputedStyle(element).transform),
  ).toContain('matrix(1, 0, 0, 1,');
  await context.close();
});
