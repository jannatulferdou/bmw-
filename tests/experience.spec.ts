import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

async function snapshotVehicle(page: Page) {
  // Compare only the rendered vehicle; changing copy must not satisfy this check.
  const mask = await page.addStyleTag({
    content:
      '.experience-sticky > :not(.hero-scene), .site-header { visibility: hidden !important; }',
  })
  const shot = await page.locator('.hero-scene canvas').screenshot()
  await mask.evaluate((element) => element.remove())
  return shot
}

test('3D experience, paint selection, navigation, and configurator work', async ({
  page,
}, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'BORN TO OUTPERFORM.' })).toBeVisible()
  await expect(page.locator('.hero-scene canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await expect(page.locator('.scene-fallback')).toHaveCount(0)
  await page.waitForTimeout(1000)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: `test-results/${testInfo.project.name}-home.png` })

  const canvas = page.locator('.hero-scene canvas')
  const heroBounds = (await canvas.boundingBox())!
  // Capture the visible car, without resizing the oversized parallax canvas.
  const carClip = {
    x: Math.max(0, heroBounds.x),
    y: heroBounds.y + heroBounds.height * 0.4,
    width: Math.min(heroBounds.width, page.viewportSize()!.width - Math.max(0, heroBounds.x)),
    height: heroBounds.height * 0.32,
  }
  const blue = await page.screenshot({ clip: carClip })
  await page.getByRole('button', { name: 'Alpine White', exact: true }).first().click()
  await expect(
    page.getByRole('button', { name: 'Alpine White', exact: true }).first(),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.waitForTimeout(700)
  const white = await page.screenshot({ clip: carClip })
  await page.screenshot({ path: `test-results/${testInfo.project.name}-white-page.png` })
  expect(blue.equals(white), 'Changing paint should change the rendered car').toBe(false)
  await page.getByRole('button', { name: 'Portimao Blue', exact: true }).first().click()

  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  }

  await page.evaluate(() => {
    const section = document.querySelector('#experience')!
    window.scrollTo(0, (section.clientHeight - innerHeight) * 0.7)
  })
  await expect(page.locator('.chapter-copy')).toHaveClass(/chapter-visible/)
  await page.screenshot({ path: `test-results/${testInfo.project.name}-scroll.png` })

  await page.locator('#performance').scrollIntoViewIfNeeded()
  const details = page.getByRole('button', { name: 'Details about Power. Without compromise.' })
  await details.click()
  await expect(details).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.card-extra')).toContainText('650 Nm')
  await details.click()
  await expect(details).toHaveAttribute('aria-expanded', 'false')

  await page.locator('#configure').scrollIntoViewIfNeeded()
  await expect(page.locator('.config-viewer canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await page.getByRole('button', { name: 'Isle of Man Green', exact: true }).last().click()
  await expect(
    page.getByRole('button', { name: 'Isle of Man Green', exact: true }).last(),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('button', { name: 'Isle of Man Green', exact: true }).first(),
  ).toHaveAttribute('aria-pressed', 'true')
  await page
    .locator('.config-viewer')
    .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const viewer = page.locator('.config-viewer canvas')
  const bounds = (await viewer.boundingBox())!
  const viewerClip = {
    x: Math.max(0, bounds.x),
    y: Math.max(0, bounds.y),
    width: Math.min(bounds.width, page.viewportSize()!.width - Math.max(0, bounds.x)),
    height: Math.min(bounds.height, page.viewportSize()!.height - Math.max(0, bounds.y)),
  }
  const beforeDrag = await page.screenshot({ clip: viewerClip })
  await page.mouse.move(bounds.x + bounds.width * 0.55, bounds.y + bounds.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * 0.35, bounds.y + bounds.height * 0.5, {
    steps: 12,
  })
  await page.mouse.up()
  await page.waitForTimeout(400)
  expect(
    beforeDrag.equals(await page.screenshot({ clip: viewerClip })),
    'Dragging should rotate the configurator',
  ).toBe(false)
  await page.screenshot({ path: `test-results/${testInfo.project.name}-configurator.png` })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.getByRole('link', { name: 'Discover it at BMW' })).toHaveAttribute(
    'href',
    /^https:\/\/www\.bmw\.com\//,
  )
  expect(errors).toEqual([])
})

test('scroll scrubs the camera forward and backward through all six chapters', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('.hero-scene canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await page.waitForTimeout(1000)
  const origin = await snapshotVehicle(page)
  for (const [index, label] of [
    'Origin',
    'Signature',
    'Balance',
    'Aero',
    'Perspective',
    'Finale',
  ].entries()) {
    await page.evaluate((chapter) => {
      const section = document.querySelector('#experience')!
      const sticky = document.querySelector('.experience-sticky')!
      window.scrollTo({
        top: (section.clientHeight - sticky.clientHeight) * ((chapter + 0.05) / 6),
        behavior: 'instant',
      })
    }, index)
    await expect(page.locator('.experience-sticky')).toHaveAttribute('data-chapter', String(index))
    await expect(page.getByRole('button', { name: `View ${label} chapter` })).toHaveAttribute(
      'aria-current',
      'step',
    )
    await page.waitForTimeout(1100)
    await page.screenshot({ path: `test-results/${testInfo.project.name}-chapter-${index}.png` })
    if (index === 3)
      expect(
        origin.equals(await snapshotVehicle(page)),
        'Scroll should change the rendered camera view',
      ).toBe(false)
  }
  await expect(page.getByRole('link', { name: 'Make it yours', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'View Signature chapter' }).click()
  await expect(page.locator('.experience-sticky')).toHaveAttribute('data-chapter', '1', {
    timeout: 15_000,
  })
  await page.getByRole('button', { name: 'View Origin chapter' }).click()
  await expect(page.getByRole('heading', { name: 'BORN TO OUTPERFORM.' })).toBeVisible({
    timeout: 15_000,
  })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('reduced motion keeps the camera still while chapters remain navigable', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero-scene canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await page.waitForTimeout(500)
  const initial = await snapshotVehicle(page)
  await page.getByRole('button', { name: 'View Perspective chapter' }).click()
  await expect(page.locator('.experience-sticky')).toHaveAttribute('data-chapter', '4')
  await page.waitForTimeout(500)
  expect(
    initial.equals(await snapshotVehicle(page)),
    'Reduced motion should not move the camera',
  ).toBe(true)
})
