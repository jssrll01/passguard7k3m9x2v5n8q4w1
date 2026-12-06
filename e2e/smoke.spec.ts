import { expect, test } from '@playwright/test'
test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => localStorage.setItem('passguard-prefs', JSON.stringify({ state: { motion: 'system', clipboardSeconds: 30, clearOnHidden: true, onboarded: true }, version: 0 })))
})
test('analyze, generate, copy, go offline, reload', async ({ page, context }) => {
  await page.goto('/analyzer')
  await page.getByLabel('Password', { exact: true }).fill('123456')
  await expect(page.getByText('Compromised').first()).toBeVisible()
  await page.goto('/generator')
  await page.getByLabel('Copy password').click()
  await expect(page.getByText('Copied to clipboard').first()).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true); await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText('Offline. PassGuard still works.')).toBeVisible()
})
test('no horizontal overflow at common widths', async ({ page }) => {
  for (const w of [360, 390, 768, 1024, 1440, 1920]) for (const r of ['/', '/analyzer', '/generator', '/learn', '/about', '/settings']) {
    await page.setViewportSize({ width: w, height: 800 }); await page.goto(r)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${r} @${w}`).toBe(true)
  }
})
