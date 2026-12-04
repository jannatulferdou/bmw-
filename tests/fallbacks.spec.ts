import { expect, test } from '@playwright/test'

test('model failure keeps a colour-matched car image and usable configuration', async ({
  page,
}) => {
  await page.route('**/bmw-m4.glb', (route) => route.abort())
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const hero = page.locator('.hero-scene')
  await expect(hero.locator('[data-mode="fallback"]')).toBeVisible({ timeout: 60000 })
  const image = hero.locator('img')
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await page
    .locator('#experience')
    .getByRole('button', { name: 'Alpine White', exact: true })
    .click()
  await expect(image).toHaveAttribute('src', '/m4-alpine-white.webp')
  const retryBox = await hero.getByRole('button', { name: 'Try interactive view' }).boundingBox()
  const paintBox = await page.locator('.hero-bottom .paint-options').boundingBox()
  expect(retryBox!.y + retryBox!.height + 8).toBeLessThan(paintBox!.y)
  await page.screenshot({ path: `test-results/fallback-${test.info().project.name}.png` })
  await page.locator('#configure').scrollIntoViewIfNeeded()
  await expect(page.locator('.config-viewer [data-mode="fallback"]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'Download build', exact: true })).toBeVisible()
  await page.unroute('**/bmw-m4.glb')
  await hero.getByRole('button', { name: 'Try interactive view' }).click()
  await expect(hero.locator('canvas')).toBeVisible({ timeout: 60000 })
  await expect(hero.locator('.model-loading')).toHaveCount(0, { timeout: 60000 })
  await expect(hero.locator('[data-mode="fallback"]')).toHaveCount(0)
})

test('a browser without WebGL still displays the car', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null
      return Reflect.apply(getContext, this, [type, ...args])
    } as typeof getContext
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const fallback = page.locator('.hero-scene [data-mode="fallback"]')
  await expect(fallback).toBeVisible({ timeout: 60000 })
  await expect
    .poll(() => fallback.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.getByRole('link', { name: 'Explore the M4', exact: true })).toBeVisible()
})

test('short desktop hero has no CTA and stats overlap', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 720 },
    { width: 1262, height: 575 },
    { width: 1024, height: 768 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    const cta = await page.locator('.hero-copy > .primary-button').boundingBox()
    const stats = await page.locator('.hero-stats').boundingBox()
    expect(cta!.y + cta!.height + 8).toBeLessThan(stats!.y)
  }
})
