import { test, expect } from '@playwright/test'
test('移动端导航、语言、主题和页面目录', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: '主题' }).click()
  await page.getByRole('button', { name: '深色' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: '开发者' }).click()
  await page.getByRole('navigation').getByText('开发者文档').click()
  await expect(page).toHaveURL(/\/docs$/)
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Quick Start')
  await page.setViewportSize({ width: 1366, height: 820 })
  await page.getByRole('link', { name: 'Request editor', exact: true }).click()
  await expect(page.getByLabel('JSON', { exact: true })).toBeInViewport()
})
test('推理额度、跨日重置、免费工具限额与上下文上限', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-13T03:00:00Z'))
  await page.goto('/docs')
  const body = page.getByLabel('JSON', { exact: true })
  async function run(input: string, extra = {}) {
    await body.fill(
      JSON.stringify({ model: 'openhuman-2b-thinking', input, reasoning_effort: 'low', ...extra }),
    )
    await page.getByRole('button', { name: '运行请求' }).click()
  }
  const status = page.getByRole('status')
  await run('a'.repeat(30000))
  await expect(status).toContainText('507')
  for (const input of ['文档', '比较']) {
    await run(input, { external_tools: true })
    await expect(status).toContainText('200 OK')
  }
  await run('数学', { external_tools: true })
  await expect(status).toContainText('429')
  await run('数学')
  await expect(status).toContainText('200 OK')
  await run('测试')
  await expect(status).toContainText('429')
  await page.clock.setFixedTime(new Date('2026-12-14T02:00:00Z'))
  await page.reload()
  await run('测试')
  await expect(status).toContainText('200 OK')
})
test('移动端完整脑图在画布内，动画可暂停', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const canvas = page.locator('canvas').first()
  await expect(canvas).toBeVisible()
  const rect = await canvas.boundingBox()
  expect(rect!.x).toBeGreaterThan(0)
  expect(rect!.x + rect!.width).toBeLessThan(360)
  const clear = await canvas.evaluate((el: HTMLCanvasElement) => {
    const g = el.getContext('2d')!,
      w = el.width,
      h = el.height
    return [
      [0, 0, w, 25],
      [0, h - 25, w, 25],
      [0, 0, 25, h],
      [w - 25, 0, 25, h],
    ].every(([x, y, a, b]) => g.getImageData(x, y, a, b).data.every((v) => v === 0))
  })
  expect(clear).toBe(true)
  await page.getByRole('button', { name: '暂停动画' }).click()
  await expect(page.getByRole('button', { name: '播放动画' })).toBeVisible()
})
