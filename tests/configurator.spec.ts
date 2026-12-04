import { expect, test } from '@playwright/test'

test('saved choices, shared builds, camera controls, specs and downloads work', async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?paint=alpine-white&wheels=graphite#configure')
  const configure = page.locator('#configure')
  await configure.scrollIntoViewIfNeeded()
  await expect(
    configure.getByRole('button', { name: 'Alpine White', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(configure.getByRole('button', { name: 'Graphite', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(configure.locator('canvas')).toBeVisible({ timeout: 45_000 })
  await expect(configure.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })

  const front = page.getByRole('button', { name: 'Front', exact: true })
  await front.click()
  await expect(front).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await page.getByRole('button', { name: 'Reset camera', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Overview', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('button', { name: 'Start rotation', exact: true })).toBeDisabled()

  const specTrigger = page.getByRole('button', { name: 'Full specifications', exact: true })
  await specTrigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('dialog')).toContainText('650 Nm')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(specTrigger).toBeFocused()

  await configure.getByRole('button', { name: 'Isle of Man Green', exact: true }).click()
  await page.reload()
  await expect(
    configure.getByRole('button', { name: 'Isle of Man Green', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/#configure')
  await expect(
    configure.getByRole('button', { name: 'Isle of Man Green', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(configure.getByRole('button', { name: 'Graphite', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  // Exercise the copy fallback without depending on OS clipboard permissions.
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Denied')) },
    }),
  )
  await page.getByRole('button', { name: 'Copy build link', exact: true }).click()
  await expect(page.getByLabel('Your build link')).toHaveValue(
    /paint=isle-of-man-green&wheels=graphite/,
  )

  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download build', exact: true }).click()
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe('bmw-m4-build.txt')
  expect(await download.failure()).toBeNull()
  await page.screenshot({ path: `test-results/${testInfo.project.name}-enhanced-configurator.png` })
  await page.getByRole('button', { name: 'Reset choices', exact: true }).click()
  await expect(
    configure.getByRole('button', { name: 'Portimao Blue', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(configure.getByRole('button', { name: 'Silver', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(errors).toEqual([])
})

test('failed model can be retried without losing the rest of the page', async ({ page }) => {
  await page.route('**/bmw-m4.glb', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('.hero-scene .static-preview[data-mode="fallback"]')).toBeVisible({
    timeout: 45_000,
  })
  await page.unroute('**/bmw-m4.glb')
  await page
    .locator('.hero-scene')
    .getByRole('button', { name: 'Try interactive view', exact: true })
    .click()
  await expect(page.locator('.hero-scene canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await expect(page.locator('.scene-fallback')).toHaveCount(0)
})
