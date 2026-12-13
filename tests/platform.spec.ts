import { test, expect, type Page } from '@playwright/test'
const noon = '2026-12-13T02:00:00Z'
const night = '2026-12-13T17:00:00Z'
async function state(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('oh-workspace-v1')!))
}
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(noon))
})

for (const [width, height, dark] of [
  [1440, 900, false],
  [375, 812, true],
  [820, 1180, false],
  [844, 390, true],
] as const) {
  test('页面与主题 ' + width, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('request', (r) => {
      if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1:4173/')) errors.push(r.url())
    })
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' })
    const full = [
      '',
      'models',
      'models?compare=1',
      'models/openhuman-32b-pro',
      'agents',
      'agents/code',
      'pricing',
      'technology',
      'benchmarks',
      'docs',
      'docs/errors',
      'playground',
      'console',
      'console/usage',
      'console/billing',
      'console/agents',
      'console/memory',
      'console/keys',
      'console/settings',
      'research',
      'about',
      'changelog',
      'status',
    ]
    for (const path of width === 1440 || width === 375
      ? full
      : ['', 'pricing', 'docs', 'console', 'playground']) {
      await page.goto('/' + path)
      await expect(page.locator('main h1').first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), path)
        .toBeLessThanOrEqual(width)
      if (['', 'console', 'playground', 'docs', 'pricing', 'benchmarks'].includes(path))
        await page.screenshot({ path: 'test-results/' + (path || 'home') + width + '.png' })
      if (!path) {
        await expect(button(page, '播放动画')).toBeVisible()
        await button(page, 'Switch to English').click()
        await expect(page.locator('h1')).toHaveText('The next generation of intelligence is biological.')
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: 'test-results/en' + width + '.png' })
        if (width !== 375) await button(page, '切换到简体中文').click()
      }
    }
    expect(errors).toEqual([])
  })
}
test('订阅、跨页账本、停止、生成与记忆', async ({ page }) => {
  await page.goto('/pricing')
  await button(page, '选择 Plus').click()
  await button(page, '确认切换').click()
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.goto('/console/billing')
  await expect(page.locator('h2')).toContainText('461')
  await page.goto('/playground?model=openhuman-32b-thinking')
  const prompt = page.getByLabel('Prompt', { exact: true })
  await prompt.fill('设计一个接口')
  await button(page, '发送').click()
  await expect(button(page, '停止')).toBeVisible()
  await button(page, '停止').click()
  await expect(page.getByRole('alert')).toContainText('未扣费')
  expect((await state(page)).usage).toHaveLength(0)
  await page.getByLabel('外部工具').check()
  await button(page, '发送').click()
  await expect(page.locator('article summary')).toContainText('TTFT')
  const first = await state(page)
  expect(first.usage[0].tools).toBeTruthy()
  expect(first.balance).toBeCloseTo(461 - first.usage[0].cost, 4)
  await button(page, '重新生成').click()
  await expect.poll(async () => (await state(page)).usage.length).toBe(2)
  expect((await state(page)).usage[0].hit).toBe(true)
  await button(page, '清空上下文').click()
  await expect(page.getByText('上下文已清空')).toBeVisible()
  await page.goto('/console')
  await expect(page.getByText('2 / 100')).toBeVisible()
  await page.goto('/console/settings')
  await button(page, '恢复默认模拟数据').click()
  await button(page, '确认').click()
  await expect(page.locator('dialog')).toHaveCount(0)
  expect((await state(page)).balance).toBe(500)
})
test('夜间拒绝请求但支持免费回放', async ({ page }) => {
  await page.clock.setFixedTime(new Date(night))
  await page.goto('/playground')
  await page.getByLabel('Prompt', { exact: true }).fill('Hello')
  await button(page, '发送').click()
  await expect(page.getByRole('alert')).toContainText('503 SLEEP_MAINTENANCE')
  await button(page, '免费回放').click()
  await expect(page.getByText('案例回放')).toBeVisible()
  expect((await state(page)).usage).toHaveLength(0)
  await button(page, 'BioCore Runtime').click()
  await expect(page.locator('dialog')).toContainText('睡眠维护')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
})
test('文档代码、模拟请求与错误返回', async ({ page }) => {
  await page.goto('/docs/chat')
  for (const name of ['Python', 'JavaScript', 'TypeScript', 'cURL']) {
    await button(page, name).click()
    await expect(page.locator('.shiki')).toContainText('chat/completions')
  }
  const json = page.getByLabel('JSON', { exact: true })
  const valid = await json.inputValue()
  await json.fill('{')
  await button(page, '运行请求').click()
  await expect(page.getByRole('status')).toContainText('400')
  await json.fill(JSON.stringify({ ...JSON.parse(valid), nutrition_budget: 0 }))
  await button(page, '运行请求').click()
  await expect(page.getByRole('status')).toContainText('402')
  await json.fill(valid)
  await button(page, '运行请求').click()
  await expect(page.getByRole('status')).toContainText('200 OK')
  expect((await state(page)).usage.length).toBe(1)
  await page.goto('/console/keys')
  await page.getByPlaceholder('密钥名称').fill('dev')
  await button(page, '生成密钥').click()
  await page.getByLabel('重命名').fill('renamed')
  await page.reload()
  await expect(page.getByLabel('重命名')).toHaveValue('renamed')
  await button(page, '删除').click()
  await button(page, '确认').click()
  await expect(page.getByLabel('重命名')).toHaveCount(0)
})
test('跨标签页互斥与释放', async ({ page, context }) => {
  await page.goto('/playground?model=openhuman-32b-thinking')
  const other = await context.newPage()
  await other.goto('/docs')
  await page.getByLabel('Prompt', { exact: true }).fill('比较两个方案')
  await button(page, '发送').click()
  await expect(button(other, '运行请求')).toBeDisabled()
  await button(page, '停止').click()
  await expect(button(other, '运行请求')).toBeEnabled()
})
test('配额、作息切换及续费', async ({ page }) => {
  await page.goto('/pricing')
  await button(page, '选择 Pro').click()
  await button(page, '确认切换').click()
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.clock.setFixedTime(new Date('2027-01-01T00:15:00Z'))
  await page.reload()
  expect((await state(page)).balance).toBe(102)
  await page.clock.setFixedTime(new Date('2027-02-01T00:15:00Z'))
  await page.goto('/playground?model=openhuman-32b-pro')
  await expect(page.locator('.runtime')).toContainText('补充营养')
  await page.getByLabel('Prompt', { exact: true }).fill('hi')
  await button(page, '发送').click()
  await expect(page.getByRole('alert')).toContainText('403')
})
