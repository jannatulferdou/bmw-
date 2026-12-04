import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function camera(page: Page, selector: string) {
  return page.evaluate(async (selector) => {
    const modulePath = '/tests/browser-state.ts'
    const { cameraState } = await import(/* @vite-ignore */ modulePath)
    return cameraState(selector) as {
      position: number[]
      quaternion: number[]
      fov: number
      width: number
    }
  }, selector)
}

test('pause holds the current camera and resume follows the current chapter', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('.hero-scene canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await page.getByRole('button', { name: 'View Aero chapter' }).click()
  await expect(page.locator('.experience-sticky')).toHaveAttribute('data-chapter', '3')
  await page.waitForTimeout(2000)
  const before = await camera(page, '.hero-scene canvas')
  const pause = page.getByRole('button', { name: 'Pause camera motion' })
  await pause.click()
  await expect(pause).toHaveAttribute('aria-pressed', 'true')
  const paused = await camera(page, '.hero-scene canvas')
  before.position.forEach((value, i) => expect(paused.position[i]).toBeCloseTo(value, 1))
  await page.getByRole('button', { name: 'View Perspective chapter' }).click()
  await expect(page.locator('.experience-sticky')).toHaveAttribute('data-chapter', '4')
  await page.waitForTimeout(300)
  expect(await camera(page, '.hero-scene canvas')).toEqual(paused)
  await pause.click()
  await expect
    .poll(async () => (await camera(page, '.hero-scene canvas')).position)
    .not.toEqual(paused.position)
})

test('resize preserves orbit and zoom and zoom can still be reversed', async ({ page }) => {
  await page.goto('/#configure')
  const viewer = page.locator('.config-viewer')
  await viewer.scrollIntoViewIfNeeded()
  await expect(viewer.locator('canvas')).toBeVisible({ timeout: 45_000 })
  await expect(viewer.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await page.getByRole('button', { name: 'Rotate right', exact: true }).click()
  const initial = await camera(page, '.config-viewer canvas')
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  const zoomed = await camera(page, '.config-viewer canvas')
  const targetWidth = zoomed.width < 650 ? 700 : 500
  await viewer.evaluate((element, width) => {
    element.style.width = `${width}px`
  }, targetWidth)
  await expect
    .poll(async () => (await camera(page, '.config-viewer canvas')).width)
    .toBe(targetWidth)
  const resized = await camera(page, '.config-viewer canvas')
  zoomed.position.forEach((value, i) => expect(resized.position[i]).toBeCloseTo(value, 5))
  zoomed.quaternion.forEach((value, i) => expect(resized.quaternion[i]).toBeCloseTo(value, 5))
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click()
  const restored = await camera(page, '.config-viewer canvas')
  initial.position.forEach((value, i) => expect(restored.position[i]).toBeCloseTo(value, 5))
})

test('retrying a failed scene import keeps unsent enquiry details', async ({ page }) => {
  await page.route('**/src/CarScene.tsx*', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('.hero-scene .static-preview[data-mode="fallback"]')).toBeVisible()
  await page.getByRole('textbox', { name: 'Full name', exact: true }).fill('Test Visitor')
  await page
    .getByRole('textbox', { name: 'Email address', exact: true })
    .fill('visitor@example.com')
  await page.unroute('**/src/CarScene.tsx*')
  await page
    .locator('.hero-scene')
    .getByRole('button', { name: 'Try interactive view', exact: true })
    .click()
  await expect(page.locator('.hero-scene canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.hero-scene .model-loading')).toHaveCount(0, { timeout: 45_000 })
  await expect(page.getByRole('textbox', { name: 'Full name', exact: true })).toHaveValue(
    'Test Visitor',
  )
  await expect(page.getByRole('textbox', { name: 'Email address', exact: true })).toHaveValue(
    'visitor@example.com',
  )
})
