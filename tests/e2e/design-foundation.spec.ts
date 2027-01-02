import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test('approved fonts load locally without third-party browser requests', async ({
  page,
  baseURL,
}) => {
  const external: string[] = [];
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== new URL(baseURL!).origin) {
      external.push(url.origin);
      return route.abort();
    }
    return route.continue();
  });
  await page.goto('/preview/components');
  const loaded = await page.evaluate(async () => {
    const fonts = await Promise.all([
      document.fonts.load('700 26px "Baloo 2"', 'Pengembaraan'),
      document.fonts.load('400 18px "Nunito"', 'Kanak-kanak'),
    ]);
    await document.fonts.ready;
    return fonts.map((faces) =>
      faces.map((face) => ({ family: face.family, status: face.status })),
    );
  });
  expect(loaded).toEqual([
    [{ family: 'Baloo 2', status: 'loaded' }],
    [{ family: 'Nunito', status: 'loaded' }],
  ]);
  expect(external).toEqual([]);
});

for (const locale of ['en-MY', 'ms-MY']) {
  test(`shared child variants retain contrast, sizing and reflow in ${locale}`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: 'ruqio_locale', value: locale, url: 'http://127.0.0.1:3108' },
    ]);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/preview/components');
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    const child = page.locator('.gallery-child');
    for (const control of await child.locator('a,button').all()) {
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(56);
    }
    const primary = child.locator('.ruqio-button--primary:not(:disabled)');
    const parent = page.locator('.surface-parent .ruqio-button');
    expect(await primary.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      'rgb(255, 201, 40)',
    );
    expect(await parent.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      'rgb(27, 42, 74)',
    );
    await primary.focus();
    expect(await primary.evaluate((el) => getComputedStyle(el).outlineWidth)).toBe('5px');
    expect(await primary.evaluate((el) => getComputedStyle(el).boxShadow)).toContain('8px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({
      path: `test-results/design-gallery-${locale}-320.png`,
      fullPage: true,
    });
    // CSS zoom exercises the layout at equivalent doubled content size, not physical TV acceptance.
    await page.setViewportSize({ width: 640, height: 900 });
    await page.evaluate(() => {
      document.body.style.zoom = '2';
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      640,
    );
    for (const control of await child.locator('a,button').all()) {
      const bounds = (await control.boundingBox())!;
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(641);
    }
  });
}

test('busy and unavailable controls stay disabled and section links keep native navigation', async ({
  page,
}) => {
  await page.goto('/preview/components');
  const busy = page.getByRole('button', { name: 'Working example…' });
  await expect(busy).toBeDisabled();
  await expect(busy).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('button', { name: 'Unavailable action example' })).toBeDisabled();
  const nav = page.getByRole('navigation', { name: 'Example sections' });
  await expect(nav.getByRole('link', { name: 'Child style example' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await nav.getByRole('link', { name: 'Parent style example' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#parent-example$/);
  await expect(page.locator('#parent-example')).toBeInViewport();
});

test('system OR local example preference removes motion and pressed movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/preview/components');
  const action = page.getByRole('button', { name: 'Primary action example', exact: true });
  const preference = page.getByRole('checkbox', { name: 'Reduce motion in these examples' });
  expect(await action.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0.12s');
  await action.focus();
  await page.keyboard.down('Space');
  expect(await action.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none');
  await page.keyboard.up('Space');
  await preference.check();
  expect(await action.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  await action.focus();
  await page.keyboard.down('Space');
  expect(await action.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  await page.keyboard.up('Space');
  await preference.uncheck();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await action.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
});
