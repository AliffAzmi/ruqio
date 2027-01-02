import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test('all synthetic surfaces render without runtime errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of ['/parent', '/kid', '/tv', '/admin']) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Engineering preview', { exact: true })).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test('parent sign-in remains unavailable without explicit external identity configuration', async ({
  page,
}) => {
  await page.goto('/auth/sign-in');
  await expect(page.getByRole('heading', { name: 'Parent sign-in' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Google sign-in is not available yet.');
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toHaveCount(0);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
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
  for (const control of await page.locator('main').locator('a,button,select').all()) {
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
  for (const control of await page.locator('main').locator('a,button,select').all()) {
    expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(64);
  }
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await page.goto('/tv');
  await page.getByRole('link', { name: 'Home', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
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

test('component gallery traps modal focus, starts with cancel and restores trigger', async ({
  page,
}) => {
  await page.goto('/preview/components');
  await page.getByRole('button', { name: 'Open example dialog' }).click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Confirm', exact: true })).toBeFocused();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(modal).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Open example dialog' })).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await page
      .getByRole('button', { name: 'Open example dialog' })
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration)),
  ).toBeLessThan(0.001);
});

for (const [width, height] of [
  [1280, 720],
  [1920, 1080],
]) {
  test(`TV preview retains safe controls at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/tv');
    for (const control of await page.locator('main').locator('a,button,select').all()) {
      const bounds = await control.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(width * 0.05 - 1);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width * 0.95 + 1);
      expect(bounds!.height).toBeGreaterThanOrEqual(64);
      expect(
        await control.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
      ).toBeGreaterThanOrEqual(24);
    }
  });
}
test('component gallery uses Malay labels and dialog actions', async ({ page }) => {
  await page.goto('/parent');
  await page.getByRole('combobox').selectOption('ms-MY');
  await page.getByRole('button').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms-MY');
  await page.goto('/preview/components');
  await expect(page.getByLabel('Nama panggilan')).toBeVisible();
  await page.getByRole('button', { name: 'Buka dialog contoh' }).click();
  await expect(page.getByRole('button', { name: 'Batal', exact: true })).toBeFocused();
});
