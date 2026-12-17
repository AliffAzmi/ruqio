import { test, expect } from '@playwright/test';
test('preview has no gameplay', async ({ page }) => { await page.goto('/'); await expect(page.getByRole('heading', { name: 'Little deeds. Big growth.' })).toBeVisible(); await page.getByRole('link', { name: 'TV' }).click(); await expect(page.getByRole('heading', { name: 'TV' })).toBeVisible(); });
