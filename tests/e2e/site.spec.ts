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

  it('serves all ten routes with unique titles in dark mode', async () => {
    const page = await open('/')
    const routes: [string, string][] = [
      ['/', '.NET 微服务架构图鉴 · NEXUS'],
      ['/architecture', '整洁架构 · 依赖只能向内 · NEXUS'],
      ['/ddd', '领域驱动设计 · 先划边界，再写模型 · NEXUS'],
      ['/cqrs', 'CQRS · 读写分离的边界 · NEXUS'],
      ['/distributed', '分布式 · 边界、消息与失败 · NEXUS'],
      ['/stack', '技术栈 · 选型即约束 · NEXUS'],
      ['/code', '代码 · 从聚合根到端点 · NEXUS'],
      ['/testing', '测试 · 先写失败，再写正确 · NEXUS'],
      ['/solid', 'SOLID · 让变化只向一处发生 · NEXUS'],
      ['/roadmap', '路线 · 先纵深，再横向 · NEXUS'],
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


  it('runs the testing workflow, blocks a dependency regression, and switches canonical test samples', async () => {
    const page = await open('/testing')
    await page.locator('[data-stage="domain"]').first().scrollIntoViewIfNeeded()

    // 1) Clean change: all five gates pass, merge is allowed.
    await page.getByRole('button', { name: '运行流水线', exact: true }).click()
    await expect
      .poll(async () => (await page.locator('main').innerText()).includes('全部门禁通过，可以合并'), { timeout: 10000 })
      .toBe(true)
    expect(await page.locator('[data-stage="gate"]').getAttribute('data-status')).toBe('passed')
    expect(await page.locator('[data-stage="domain"]').getAttribute('data-status')).toBe('passed')
    expect(await page.locator('[role=log]').innerText()).toContain('✓ all required checks passed — merge allowed')

    // 2) Dependency boundary regression: behaviour gates pass, architecture gate blocks the merge.
    const boundary = page.getByRole('button', { name: '依赖越界', exact: true })
    await boundary.click()
    await expect.poll(async () => page.locator('[data-stage="domain"]').getAttribute('data-status')).toBe('pending')
    await page.getByRole('button', { name: '运行流水线', exact: true }).click()
    await expect
      .poll(async () => page.locator('[data-stage="architecture"]').getAttribute('data-status'), { timeout: 10000 })
      .toBe('failed')
    expect(await page.locator('[data-stage="domain"]').getAttribute('data-status')).toBe('passed')
    expect(await page.locator('[data-stage="application"]').getAttribute('data-status')).toBe('passed')
    expect(await page.locator('[data-stage="integration"]').getAttribute('data-status')).toBe('skipped')
    expect(await page.locator('[data-stage="gate"]').getAttribute('data-status')).toBe('skipped')
    const log = await page.locator('[role=log]').innerText()
    expect(log).toContain('DependencyTests.Domain_must_not_reference_any_technology')
    expect(log).toContain('actual: Microsoft.EntityFrameworkCore')
    expect(log).toContain('pipeline blocked — merge denied')
    await expect
      .poll(async () => (await page.locator('main').innerText()).includes('流水线已阻断，禁止合并'))
      .toBe(true)

    // 3) Clicking the pressed pill again keeps the scenario and only resets the run.
    await boundary.click()
    expect(await boundary.getAttribute('aria-pressed')).toBe('true')
    await expect.poll(async () => page.locator('[data-stage="architecture"]').getAttribute('data-status')).toBe('pending')
    await expect.poll(async () => (await page.locator('main').innerText()).includes('等待运行')).toBe(true)
    expect(await page.getByRole('button', { name: '运行流水线', exact: true }).isEnabled()).toBe(true)

    // 4) Canonical test samples switch in the UTabs browser.
    const before = await page.locator('[data-code-window]').first().innerText()
    expect(before).toContain('Cancel_after_shipped_is_rejected')
    const applicationTab = page.getByRole('tab', { name: '应用用例', exact: true })
    await applicationTab.scrollIntoViewIfNeeded()
    await applicationTab.click()
    await expect
      .poll(async () => (await page.locator('[data-code-window]').allInnerTexts()).some((text) => text.includes('Handle_unpublished_product_returns_product_unavailable')))
      .toBe(true)
    expect(await applicationTab.getAttribute('aria-selected')).toBe('true')
    const integrationTab = page.getByRole('tab', { name: '集成测试', exact: true })
    await integrationTab.click()
    await expect
      .poll(async () => (await page.locator('[data-code-window]').allInnerTexts()).some((text) => text.includes('Post_persists_order_and_outbox_message') && text.includes('WebApplicationFactory<Program>')))
      .toBe(true)
    expect(await integrationTab.getAttribute('aria-selected')).toBe('true')

    // 5) The chapter stays usable at 390px.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(url('/testing'), { waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle').catch(() => {})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    // Guard against wide grids/terminal content being silently clipped by body overflow.
    await expect.poll(() => page.evaluate(() => document.body.scrollWidth)).toBe(390)
  })



  it('explores the five SOLID principles and four change scenarios', async () => {
    const page = await open('/solid')
    await page.waitForLoadState('networkidle').catch(() => {})
    expect((await page.locator('main').innerText())).toContain('五条原则，一条因果链')
    const principleGroup = page.locator('[aria-label="选择一条 SOLID 原则"]')
    const principles = principleGroup.getByRole('button')
    expect(await principles.count()).toBe(5)
    const firstCode = await page.locator('[data-code-window]').first().innerText()
    await principles.nth(1).click()
    await expect.poll(() => principles.nth(1).getAttribute('aria-pressed')).toBe('true')
    await expect.poll(async () => (await page.locator('[data-code-window]').first().innerText()) !== firstCode).toBe(true)
    await expect.poll(async () => (await page.locator('[data-code-window]').first().innerText()).length).toBeGreaterThan(200)

    const scenarioGroup = page.locator('[aria-label="选择一个变化场景"]')
    const scenarios = scenarioGroup.getByRole('button')
    expect(await scenarios.count()).toBe(4)
    const before = await page.locator('main').innerText()
    await scenarios.nth(2).click()
    await expect.poll(() => scenarios.nth(2).getAttribute('aria-pressed')).toBe('true')
    await expect.poll(async () => (await page.locator('main').innerText()) !== before).toBe(true)
    expect(await page.locator('main').innerText()).toContain('SOLID 止步于此')
  })

  it('explores the eight roadmap stages and bridges into existing chapters', async () => {
    const page = await open('/roadmap')
    await page.waitForLoadState('networkidle').catch(() => {})
    expect(await page.locator('main').innerText()).toContain('八个阶段，一条主线')

    const stageGroup = page.locator('[aria-label="选择一个学习阶段"]')
    const stageButtons = stageGroup.getByRole('button')
    expect(await stageButtons.count()).toBe(8)
    const before = await page.locator('main').innerText()
    await stageButtons.nth(4).click()
    await expect.poll(() => stageButtons.nth(4).getAttribute('aria-pressed')).toBe('true')
    await expect.poll(async () => (await page.locator('main').innerText()) !== before).toBe(true)
    const panel = await page.locator('main').innerText()
    expect(panel).toContain('应用能力')
    expect(panel).toContain('SignalR')

    // Bridges navigate into existing chapters.
    await page.getByRole('link', { name: '进入章节' }).first().click()
    await expect.poll(() => page.evaluate(() => location.pathname)).toBe('/architecture')

    // The chapter stays usable at 390px.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(url('/roadmap'), { waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle').catch(() => {})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await expect.poll(() => page.evaluate(() => document.body.scrollWidth)).toBe(390)
  })

  it('switches language to English routes and renders fully translated content', async () => {
    const page = await open('/architecture')
    await page.goto(url('/architecture'), { waitUntil: 'networkidle' })
    const langSwitch = page.getByTestId('lang-switch')
    expect(await langSwitch.getAttribute('aria-label')).toBe('切换语言: English')
    await langSwitch.click()
    await page.waitForURL('**/en/architecture', { timeout: 8000 })
    await page.waitForLoadState('networkidle').catch(() => {})
    expect(await page.locator('html').getAttribute('lang')).toBe('en')
    expect(await page.title()).not.toMatch(/[\u4e00-\u9fff]/)
    expect(await page.title()).toContain('NEXUS')
    // No visible Chinese outside canonical code windows (C# comments stay Chinese by design).
    const visible = await page.evaluate(() => {
      const clone = document.querySelector('main')?.cloneNode(true) as HTMLElement | undefined
      clone?.querySelectorAll('[data-code-window]').forEach((el) => el.remove())
      return clone?.innerText ?? ''
    })
    expect(visible).not.toMatch(/[\u4e00-\u9fff]/)

    // Direct visits to /en routes are server-rendered in English as well.
    for (const path of ['/en', '/en/ddd', '/en/cqrs', '/en/distributed', '/en/stack', '/en/code', '/en/testing', '/en/solid', '/en/roadmap']) {
      const response = await page.goto(url(path), { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(200)
      await page.waitForLoadState('networkidle').catch(() => {})
      expect(await page.locator('html').getAttribute('lang'), path).toBe('en')
      expect(await page.locator('main h1').first().innerText(), path).not.toMatch(/[\u4e00-\u9fff]/)
    }
    // Switch back to Chinese from the English page.
    await page.goto(url('/en/architecture'), { waitUntil: 'networkidle' })
    await page.getByTestId('lang-switch').click()
    await expect.poll(() => page.evaluate(() => location.pathname), { timeout: 8000 }).not.toContain('/en/')
    await expect.poll(() => page.locator('html').getAttribute('lang')).toBe('zh-CN')
  })

  it('toggles the daylight theme, persists it across reloads, and returns to dark', async () => {
    const page = await open('/architecture')
    await page.goto(url('/architecture'), { waitUntil: 'networkidle' })
    await page.evaluate(() => localStorage.removeItem('nexus-color-mode'))
    await page.reload({ waitUntil: 'networkidle' })
    expect(await page.locator('html').getAttribute('class')).toContain('dark')
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)

    await page.getByTestId('theme-toggle').click()
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(false)
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(246, 244, 238)')
    expect(darkBg).not.toBe('rgb(246, 244, 238)')
    // White utilities flip to ink in light mode; cards and headings must not stay white-on-white.
    const headingColor = await page.evaluate(() => getComputedStyle(document.querySelector('main h1')!).color)
    expect(headingColor).toBe('rgb(17, 24, 39)')

    await page.reload({ waitUntil: 'networkidle' })
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(false)
    await page.getByTestId('theme-toggle').click()
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(true)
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
