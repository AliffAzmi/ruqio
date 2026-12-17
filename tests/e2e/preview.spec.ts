import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test('all synthetic surfaces render without runtime errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of ['/', '/parent', '/kid', '/tv', '/admin']) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Engineering preview')).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test('Malay selection persists and invalid locale cookies fall back safely', async ({
  page,
  context,
}) => {
  await page.goto('/parent');
  await page.getByRole('combobox').selectOption('ms-MY');
  await page.getByRole('button').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms-MY');
  await expect(page.getByRole('combobox')).toHaveValue('ms-MY');
  await page.goto('/kid');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms-MY');
  await expect(page.getByRole('combobox')).toHaveValue('ms-MY');
  await context.addCookies([
    { name: 'ruqio_locale', value: 'unsupported', url: 'http://127.0.0.1:3108' },
  ]);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-MY');
});

test('health reports liveness but refuses readiness with correlation and no-store', async ({
  request,
}) => {
  const live = await request.get('/api/health/live');
  expect(live.status()).toBe(200);
  expect((await live.json()).data.status).toBe('alive');
  const ready = await request.get('/api/health/ready');
  expect(ready.status()).toBe(503);
  const body = await ready.json();
  expect(body.data.reason).toBe('foundation_not_implemented');
  expect(body.meta.requestId).toBe(ready.headers()['x-request-id']);
  expect(ready.headers()['cache-control']).toBe('no-store');
});

test('mobile previews reflow without horizontal scrolling and retain child targets', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/kid');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const control of await page.locator('a,button,select').all()) {
    expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(56);
  }
});

test('TV harness focuses controls and accepts arrows, Enter and Back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/tv');
  const home = page.getByRole('link');
  await expect(home).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button')).toBeFocused();
  for (const control of await page.locator('a,button,select').all()) {
    expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(64);
  }
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await page.getByRole('link', { name: 'TV', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/tv');
});

for (const route of ['/', '/parent', '/kid', '/tv', '/admin']) {
  test(`synthetic ${route} has no automated WCAG A/AA violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
