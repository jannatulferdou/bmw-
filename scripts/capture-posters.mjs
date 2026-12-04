import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

// Render the licensed, local model itself; no external stock imagery is used.
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  await page.goto('http://127.0.0.1:5188/#configure', {
    waitUntil: 'domcontentloaded',
    timeout: 90000,
  })
  await page.locator('.config-viewer').scrollIntoViewIfNeeded()
  await page.locator('.config-viewer canvas').waitFor({ timeout: 90000 })
  await page.locator('.config-viewer .model-loading').waitFor({ state: 'detached', timeout: 90000 })
  await page.addStyleTag({
    content: '.config-viewer { width: 900px !important; height: 550px !important; }',
  })
  for (const [id, name] of [
    ['portimao-blue', 'Portimao Blue'],
    ['alpine-white', 'Alpine White'],
    ['isle-of-man-green', 'Isle of Man Green'],
    ['black-sapphire', 'Black Sapphire'],
  ]) {
    await page.locator('#configure').getByRole('button', { name, exact: true }).click()
    await page.waitForTimeout(500)
    const data = await page.evaluate(async () => {
      const { _roots } = await import('/node_modules/.vite/deps/@react-three_fiber.js')
      const canvas = document.querySelector('.config-viewer canvas')
      const state = _roots.get(canvas).store.getState()
      state.gl.render(state.scene, state.camera)
      return canvas.toDataURL('image/webp', 0.88).split(',')[1]
    })
    await writeFile(`public/m4-${id}.webp`, Buffer.from(data, 'base64'))
    console.log(`Captured ${id}`)
  }
} finally {
  await browser.close()
}
