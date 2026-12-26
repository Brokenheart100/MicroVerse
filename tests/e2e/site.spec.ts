import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { createPage, setup, url, type NuxtPage } from '@nuxt/test-utils/e2e'

const pages: NuxtPage[] = []

async function open(path: string) {
  const page = await createPage(path)
  pages.push(page)
  return page
}

afterAll(async () => {
  await Promise.all(pages.map((page) => page.close().catch(() => {})))
})

describe('NEXUS showcase (Chrome)', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    build: true,
    browser: true,
    // The user explicitly asked for Chrome, never Edge: use the installed
    // Google Chrome channel instead of Playwright's bundled Chromium/Edge.
    browserOptions: {
      type: 'chromium',
      launch: { channel: 'chrome', headless: true },
    },
    setupTimeout: 300000,
  })

  it('serves all seven routes with unique titles in dark mode', async () => {
    const page = await open('/')
    const routes: [string, string][] = [
      ['/', '.NET 微服务架构图鉴 · NEXUS'],
      ['/architecture', '整洁架构 · 依赖只能向内 · NEXUS'],
      ['/ddd', '领域驱动设计 · 先划边界，再写模型 · NEXUS'],
      ['/cqrs', 'CQRS · 读写分离的边界 · NEXUS'],
      ['/distributed', '分布式 · 边界、消息与失败 · NEXUS'],
      ['/stack', '技术栈 · 选型即约束 · NEXUS'],
      ['/code', '代码 · 从聚合根到端点 · NEXUS'],
    ]

    for (const [path, title] of routes) {
      const response = await page.goto(url(path), { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(200)
      await page.waitForLoadState('networkidle').catch(() => {})
      expect(await page.title(), path).toBe(title)
      expect((await page.title()).split('NEXUS').length - 1, path).toBe(1)
      expect((await page.locator('main h1').first().innerText()).length, path).toBeGreaterThan(2)
      expect(await page.locator('html').getAttribute('class')).toContain('dark')
    }
  })

  it('renders the detailed Clean Architecture blueprint with interactive tree and DIP tabs', async () => {
    const page = await open('/architecture')

    const image = page.locator('figure img').first()
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth), { timeout: 8000 }).toBeGreaterThan(0)

    const node = page.getByRole('treeitem', { name: /Orders\/Order\.cs/ }).first()
    await node.scrollIntoViewIfNeeded()
    await node.click()
    await expect
      .poll(async () => (await page.locator('main').innerText()).includes('src/Services/Ordering/Nexus.Ordering.Domain/Orders/Order.cs'))
      .toBe(true)
    expect(await node.getAttribute('aria-selected')).toBe('true')

    const tab = page.locator('button', { hasText: 'Composition Root' }).first()
    await tab.scrollIntoViewIfNeeded()
    await tab.click()
    await expect
      .poll(async () => (await page.locator('[data-code-window]').first().innerText()).includes('Program.cs'))
      .toBe(true)
  })

  it('switches CQRS tabs, shows the copy toast, and filters stack items', async () => {
    const page = await open('/cqrs')

    const before = await page.locator('[data-code-window]').first().innerText()
    const secondTab = page.getByRole('tab').nth(1)
    await secondTab.scrollIntoViewIfNeeded()
    await secondTab.click()
    await expect
      .poll(async () => (await page.locator('[data-code-window]').first().innerText()) !== before)
      .toBe(true)
    expect(await secondTab.getAttribute('aria-selected')).toBe('true')

    await page.goto(url('/code'), { waitUntil: 'domcontentloaded' })
    await page.locator('[data-code-window]').first().waitFor({ state: 'visible' })
    const copy = page.getByRole('button', { name: '复制代码' })
    await copy.scrollIntoViewIfNeeded()
    await copy.click()
    await page.getByText('代码已复制').first().waitFor({ state: 'visible', timeout: 4000 })

    await page.goto(url('/stack'), { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: /测试/ }).first().click()
    await expect
      .poll(async () => ((await page.locator('main').innerText()).match(/\d+ ITEMS/) || [null])[0])
      .toBe('4 ITEMS')
  })

  it('stays usable at 390px: no horizontal overflow, mobile slideover and code USelect', async () => {
    const page = await open('/')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(url('/'), { waitUntil: 'domcontentloaded' })

    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)

    await page.locator('button[aria-label="打开菜单"]').click()
    const dialog = page.locator('[role=dialog]')
    await dialog.waitFor({ state: 'visible', timeout: 4000 })
    await dialog.getByRole('link', { name: /代码/ }).first().click()
    await page.waitForURL('**/code', { timeout: 8000 })
    await expect.poll(() => page.locator('[role=dialog]').count()).toBe(0)

    const trigger = page.locator('#file-select')
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    await page.locator('[role=option]').filter({ hasText: 'Money.cs' }).first().click()
    await expect
      .poll(async () => (await page.locator('main h2').allInnerTexts()).some((text) => text.includes('Money.cs')))
      .toBe(true)

    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
})
