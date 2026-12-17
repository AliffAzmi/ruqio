import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const out = 'docs/evidence/claude-mvp';
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  await context.route(/^https?:/, (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(
    pathToFileURL(resolve('docs/references/claude-mvp/original/Star Quest kids.html')).href,
  );
  const views = [];
  for (const view of ['map', 'days', 'quests', 'shop']) {
    await page.locator(`nav button[data-v="${view}"]`).click();
    await page.screenshot({ path: `${out}/${view}-1280.png`, fullPage: true });
    views.push({ view, visible: await page.locator(`#v-${view}`).isVisible() });
  }
  await page.locator('[data-k="1"]').click();
  const profileSwitch = await page.locator('#hi').textContent();
  await page.locator('#parentBtn').click();
  const dialogVisible = await page.locator('#ov').evaluate((el) => el.classList.contains('on'));
  await page.keyboard.press('Escape');
  await page.locator('nav [data-v="map"]').click();
  await page.locator('#playBtn').click();
  const levelDialogVisible = (await page.locator('#sheet [data-lt]').count()) > 0;
  await page.keyboard.press('Escape');
  await page.locator('nav [data-v="days"]').focus();
  await page.keyboard.press('ArrowRight');
  const directionalFocus = await page.evaluate(() =>
    document.activeElement?.getAttribute('data-v'),
  );
  await page.setViewportSize({ width: 320, height: 800 });
  await page.screenshot({ path: `${out}/map-320.png`, fullPage: true });
  const mobile = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewport: innerWidth,
  }));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.screenshot({ path: `${out}/map-720p.png`, fullPage: true });
  await writeFile(
    `${out}/render-review.json`,
    JSON.stringify(
      {
        date: '2026-12-17',
        browser: 'Chromium',
        externalRequests: 'blocked; fonts/icons use fallback or are absent',
        reducedMotion: true,
        views,
        profileSwitch,
        dialogVisible,
        levelDialogVisible,
        directionalFocus,
        mobile,
        pageErrors: errors,
        scope: 'prototype reference observations only; not app acceptance or physical TV evidence',
      },
      null,
      2,
    ) + '\n',
  );
  console.log('Reference views and interactions recorded.');
} finally {
  await browser.close();
}
