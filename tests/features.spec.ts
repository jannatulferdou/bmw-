import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('cabin finishes, driver perspective and headlight detail render and persist', async ({
  page,
}, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?cabin=anthracite#configure')
  const configure = page.locator('#configure')
  await configure.scrollIntoViewIfNeeded()
  await expect(configure.locator('canvas')).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('.model-loading')).toHaveCount(0, { timeout: 45_000 })
  await page.getByRole('button', { name: 'Cognac', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cabin studio', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('.view-detail')).toContainText('not a factory-accurate BMW interior')
  await page.locator('.config-viewer').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  const cognac = await configure.locator('canvas').screenshot()
  await page.screenshot({ path: `test-results/${testInfo.project.name}-cabin.png` })
  await page.getByRole('button', { name: 'Ivory', exact: true }).click()
  await page.locator('.config-viewer').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  expect(
    cognac.equals(await configure.locator('canvas').screenshot()),
    'Cabin finish must visibly change',
  ).toBe(false)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Ivory', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: 'Driver view', exact: true }).click()
  await expect(page.locator('.view-detail')).toContainText('driver’s perspective')
  await page.locator('.config-viewer').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `test-results/${testInfo.project.name}-cockpit.png` })
  await page.getByRole('button', { name: 'Headlight', exact: true }).click()
  await expect(page.locator('.view-detail')).toContainText('headlight housing')
  await page.locator('.config-viewer').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `test-results/${testInfo.project.name}-headlight.png` })
  expect(errors).toEqual([])
})

test('sound stops offscreen and enquiry validates, reviews and downloads without sending', async ({
  page,
}, testInfo) => {
  await page.goto('/#sound')
  await page.locator('#sound').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Play sound demo', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Stop sound demo', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('slider', { name: 'Engine speed', exact: true }).fill('4200')
  await expect(page.locator('.sound-readout')).toContainText('4,200')
  await page.getByRole('slider', { name: 'Sound volume', exact: true }).fill('0')
  await page.screenshot({ path: `test-results/${testInfo.project.name}-sound.png` })
  const form = page.getByRole('form', { name: 'Test-drive enquiry' })
  await form.scrollIntoViewIfNeeded()
  await page
    .locator('#test-drive')
    .evaluate((element) => element.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await expect(page.getByRole('button', { name: 'Play sound demo', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await page.getByRole('button', { name: 'Review enquiry', exact: true }).click()
  await expect(page.getByLabel('Full name', { exact: true })).toBeFocused()
  await expect(page.getByLabel('Full name', { exact: true })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await page.getByLabel('Full name', { exact: true }).fill('Test Driver')
  await page.getByLabel('Email address', { exact: true }).fill('driver@example.com')
  await page.getByLabel('City', { exact: true }).fill('Dhaka')
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const date = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`
  await page.getByLabel('Preferred date', { exact: true }).fill(date)
  await page.getByLabel('Preferred time', { exact: true }).selectOption('afternoon')
  await page.getByRole('button', { name: 'Review enquiry', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Your enquiry is ready.' })).toBeFocused()
  await expect(page.locator('.enquiry-review')).toContainText('Nothing has been sent or booked')
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download enquiry', exact: true }).click()
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe('bmw-m4-test-drive-enquiry.txt')
  const content = await readFile((await download.path())!, 'utf8')
  expect(content).toContain('NOT SENT')
  expect(content).toContain('driver@example.com')
  expect(content).toContain('afternoon')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    'driver@example.com',
  )
  await page.screenshot({ path: `test-results/${testInfo.project.name}-enquiry.png` })
  await page.getByRole('button', { name: 'Edit enquiry', exact: true }).click()
  await expect(page.getByLabel('Full name', { exact: true })).toHaveValue('Test Driver')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
