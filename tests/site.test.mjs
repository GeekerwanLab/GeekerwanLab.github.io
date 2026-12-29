import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'

const app = 'https://github.com/GeekerwanLab/GLaDiOS'
const origin = 'https://www.gladios.org'
const api = 'https://api.github.com/repos/GeekerwanLab/GLaDiOS'
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
const sample = Buffer.from('a small public test fixture')
const asset = (name) => ({ name, digest: 'sha256:' + digest(sample), size: sample.length })
const release = {
  tag_name: 'v99.0.0',
  draft: false,
  prerelease: false,
  assets: ['GLaDiOS-test.ipa', 'GLaDiOS-test.Windows.zip', 'SHA256SUMS'].map(asset),
}
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium
let browser
let server
let base

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  base = 'http://127.0.0.1:' + server.httpServer.address().port + '/'
  browser = await engine.launch()
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function visit(t, { hash = '', data = null, stats, clipboard = true, ...options } = {}) {
  const page = await browser.newPage({ locale: 'zh-CN', ...options })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.route(api + '/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname.endsWith('/releases/latest')) return data ? route.fulfill({ json: data }) : route.abort()
    return stats ? stats(route, url.pathname.split('/').pop(), Number(url.searchParams.get('page'))) : route.abort()
  })
  await page.addInitScript((allow) => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          if (!allow) throw new Error('Clipboard blocked')
          window.lastCopy = text
        },
      },
    })
  }, clipboard)
  await page.goto(base + hash)
  if (options.javaScriptEnabled !== false) await page.waitForSelector('h1')
  return page
}

async function copied(page, selector) {
  await page.evaluate(() => {
    window.lastCopy = null
  })
  await page.locator(selector).click()
  await page.waitForFunction(() => !!window.lastCopy)
  return page.evaluate(() => window.lastCopy)
}

test('the bilingual Geekerwan credit sits just below the download count on the first screen', async (t) => {
  const page = await visit(t, { stats: (route) => route.fulfill({ json: [] }) })
  const credit = page.locator('.hero .credit')
  await page.waitForSelector('.downloads strong')
  await credit.locator('img').evaluate((img) => img.decode())
  for (const [width, height] of [[1440, 900], [320, 568]]) {
    await page.setViewportSize({ width, height })
    for (const copy of ['极客湾 Geekerwan 制作 · 使用 GPT 和 Gemini', 'Made by Geekerwan with GPT and Gemini']) {
      assert.equal((await credit.innerText()).trim(), copy)
      const byline = await credit.boundingBox()
      const count = await page.locator('.downloads').boundingBox()
      const action = await page.locator('.hero .primary').boundingBox()
      assert.ok(action.y + action.height <= count.y)
      const gap = byline.y - (count.y + count.height)
      assert.ok(gap >= 0 && gap < 10)
      assert.ok(byline.y + byline.height <= height)
      await page.locator('.language').click()
    }
  }
})

test('primary flow is AI-assisted and preserves the chosen identity', async (t) => {
  const page = await visit(t)
  assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN')
  const cta = page.locator('.hero .primary')
  assert.match(await cta.innerText(), /AI Agent/)
  await cta.click()
  assert.equal(new URL(page.url()).hash, '#install')
  assert.equal(await page.locator('#manual').evaluate((el) => el.open), false)
  assert.equal(await page.locator('.file').isVisible(), false)
  const accounts = page.locator('input[name=account]')
  assert.deepEqual(await page.locator('.install-action fieldset b').allTextContents(), [
    '普通 Apple 账号',
    'Apple 开发者账号',
    '更新或续签',
  ])
  const notes = page.locator('.install-action fieldset small')
  assert.equal(await notes.nth(0).innerText(), '标准免费账号，每 7 天续签一次。需用 WireGuard / AmneziaWG 等建立本机 VPN 环回开启 JIT。')
  assert.equal(await notes.nth(1).innerText(), '开发者计划会员，签名最长一年，内置 VPN 一键开启 JIT，可扩展虚拟地址空间。')
  assert.match(await page.locator('.install-action .capabilities').innerText(), /内置 VPN.*签名授权.*配对/)
  assert.doesNotMatch(await page.locator('main').textContent(), /iDeck|付费开发者团队|无需付费/i)
  for (const [i, match] of [/Personal Team/, /Apple 开发者账号（Apple Developer Program 付费团队）/, /续签/].entries()) {
    await accounts.nth(i).check()
    if (i === 2) assert.match(await page.locator('.install-action .primary').innerText(), /续签/)
    const prompt = await copied(page, '.install-action .primary')
    assert.ok(prompt.includes(origin + '/AGENTS.md'))
    assert.match(prompt, match)
    assert.doesNotMatch(prompt, /iDeck/i)
    assert.match(prompt, /SHA-256/)
    assert.match(prompt, /runtime\.memoryLimit=true/)
    if (i > 0) assert.doesNotMatch(prompt, /Personal Team/)
    if (i === 2) {
      assert.match(prompt, /不要卸载/)
      assert.match(prompt, /只续签当前版本，不升级/)
    }
  }
  assert.match(await page.locator('.install-action .primary').innerText(), /已复制/)
  await page.locator('input[name=renew]').last().check()
  const upgrade = await copied(page, '.install-action .primary')
  assert.match(upgrade, /更新到最新正式版/)
  assert.doesNotMatch(upgrade, /只续签当前版本/)
  await page.locator('.language').click()
  const prompt = await copied(page, '.install-action .primary')
  assert.match(prompt, /original account/)
  assert.doesNotMatch(await page.locator('main').textContent(), /iDeck|Paid developer team/i)
  assert.equal(await page.locator('.install-action fieldset b').nth(1).innerText(), 'Apple Developer Account')
  assert.match(prompt, /latest stable version/)
  assert.equal(await page.locator('.install-action .capabilities').count(), 0)
  await accounts.first().check()
  assert.match(await notes.first().innerText(), /7 days.*JIT.*local VPN loopback.*WireGuard or AmneziaWG/)
  assert.match(await notes.nth(1).innerText(), /up to a year.*JIT.*built-in VPN.*Extended Virtual Addressing/)
  assert.match(await page.locator('.install-action .capabilities').innerText(), /signing entitlements.*Pair your device/)
  await page.locator('.settings button').nth(1).click()
  const theme = await page.locator('html').getAttribute('data-theme')
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.equal(await page.locator('html').getAttribute('data-theme'), theme)
})

test('installation step highlights three examples and help links all four agents in both languages', async (t) => {
  const page = await visit(t, { hash: '#install', viewport: { width: 320, height: 680 } })
  const names = ['Codex', 'Antigravity', 'Kimi Code', 'DeepSeek Harness']
  await page.locator('.agent-help summary').click()
  for (const locale of ['zh-CN', 'en']) {
    if (locale === 'en') await page.locator('.language').click()
    const step = page.locator('.how li').nth(1)
    const examples = locale === 'zh-CN' ? 'Codex、Antigravity、Kimi Code' : 'Codex, Antigravity, or Kimi Code'
    assert.equal(await step.locator('strong').innerText(), examples)
    const instruction = await step.innerText()
    assert.doesNotMatch(instruction, /DeepSeek Harness|中的任意一款/)
    if (locale === 'zh-CN') assert.ok(instruction.includes('打开 ' + examples + ' 等 Agent 客户端'))
    const links = page.locator('.agent-help a')
    assert.deepEqual(await links.allInnerTexts().then((items) => items.map((item) => item.trim())), names)
    assert.deepEqual(await links.evaluateAll((items) => items.map((item) => item.href)), [
      'https://openai.com/codex/',
      'https://antigravity.google/',
      'https://www.kimi.com/code',
      'https://www.deepseek.com/harness/',
    ])
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  }
})

test('work and performance prompts keep separate local input and link the official skill', async (t) => {
  const page = await visit(t, { hash: '#develop', locale: 'en-US' })
  const field = page.locator('#develop textarea')
  const button = '.brief .primary'
  const traffic = []
  page.on('request', (request) => traffic.push(request.url()))
  await field.fill('Improve keyboard navigation')
  const prompt = await copied(page, button)
  assert.ok(prompt.includes(app) && prompt.includes('Improve keyboard navigation'))
  await page.locator('input[name=task]').last().check()
  assert.equal(await field.inputValue(), '')
  await field.fill('Drops frames when entering town')
  const tune = await copied(page, button)
  assert.match(tune, /Drops frames/)
  assert.doesNotMatch(tune, /keyboard navigation/)
  assert.ok(tune.includes(origin + '/DEVELOPMENT.md'))
  const archive = 'downloads/emulator-perf-triage.zip'
  const hash = digest(await readFile('dist/' + archive))
  assert.ok(tune.includes(origin + '/' + archive) && tune.includes(hash))
  await page.locator('input[name=task]').first().check()
  assert.equal(await field.inputValue(), 'Improve keyboard navigation')
  assert.deepEqual(traffic, [])
  await page.goto(base + '#agent-skill')
  await page.waitForSelector('#agent-skill[open]')
  const install = await copied(page, '#agent-skill .prompt button')
  assert.ok(install.includes(hash))
  assert.ok((await readFile('dist/DEVELOPMENT.md', 'utf8')).includes(hash))
})

test('small screens, mobile menu, deep links and copy fallback', async (t) => {
  const page = await visit(t, {
    viewport: { width: 320, height: 680 },
    userAgent: 'iPhone',
    clipboard: false,
  })
  await page.locator('.menu').click()
  await page.locator('nav [href="#install"]').click()
  assert.equal(await page.locator('.menu').getAttribute('aria-expanded'), 'false')
  await page.locator('.handoff button').click()
  assert.equal(await page.locator('.handoff textarea').inputValue(), origin + '/#install')
  await page.locator('.install-action .primary').click()
  assert.match(await page.locator('.install-action textarea').inputValue(), /Personal Team/)
  await page.locator('.how a[href="#jit"]').click()
  await page.waitForSelector('#jit[open]')
  await page.locator('#jit .copy button').click()
  const jitPrompt = await page.locator('#jit textarea').inputValue()
  assert.match(jitPrompt, /跳过下载、重签与重装/)
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
  for (const width of [320, 375, 390, 768, 850, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
})

test('the iPad follows the language while the iPhone keeps the same racing illustration', async (t) => {
  const page = await visit(t)
  const pair = page.locator('.hero figure')
  assert.equal(await pair.locator('img').count(), 2)
  assert.equal(await pair.locator('button, input, a, dialog, figcaption, [tabindex]').count(), 0)
  let sharedPhoneUrl
  for (const locale of ['zh-CN', 'en', 'zh-CN']) {
    if ((await page.locator('html').getAttribute('lang')) !== locale) await page.locator('.language').click()
    const tablet = pair.getByRole('img', { name: /iPad/ })
    const phone = pair.getByRole('img', { name: /iPhone/ })
    const language = locale === 'zh-CN' ? 'zh' : 'en'
    for (const [image, device] of [[tablet, 'ipad'], [phone, 'iphone']]) {
      const source = await image.evaluate(async (img) => {
        await img.decode()
        return {
          url: img.currentSrc,
          intrinsic: [img.naturalWidth, img.naturalHeight],
          declared: [Number(img.getAttribute('width')), Number(img.getAttribute('height'))],
        }
      })
      if (device === 'ipad') {
        assert.ok(new URL(source.url).pathname.includes('/ipad-' + language + '-'))
      } else {
        sharedPhoneUrl ??= source.url
        assert.equal(source.url, sharedPhoneUrl)
        assert.match(await phone.getAttribute('alt'), language === 'zh' ? /赛车游戏/ : /racing game/)
      }
      assert.deepEqual(source.declared, source.intrinsic)
    }
    for (const width of [320, 390, 768, 840, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const frame = await pair.boundingBox()
      const pad = await tablet.boundingBox()
      const mobile = await phone.boundingBox()
      assert.ok(pad.width > pad.height && mobile.width > 2 * mobile.height)
      for (const image of [tablet, phone]) {
        const ratio = await image.evaluate((el) => el.naturalWidth / el.naturalHeight)
        const box = await image.boundingBox()
        assert.ok(Math.abs(box.width - box.height * ratio) < 1)
      }
      assert.ok(mobile.width < pad.width && mobile.x > pad.x)
      assert.ok(mobile.y > pad.y + pad.height * 0.8)
      assert.ok(mobile.y + mobile.height <= frame.y + frame.height)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
  }
})

test('the primary prompt is in view after following a mobile installation link', async (t) => {
  for (const locale of ['zh-CN', 'en-US']) {
    for (const [width, height] of [[320, 568], [393, 660]]) {
      const page = await visit(t, { locale, viewport: { width, height }, userAgent: 'iPhone', isMobile: true })
      const phone = await page.locator('.hero .phone').boundingBox()
      assert.ok(phone.y < height && phone.width > width / 3, locale + ' ' + width)
      await page.locator('.hero .primary').click()
      await page.waitForFunction(() => location.hash === '#install')
      const button = await page.locator('.install-action .primary').boundingBox()
      assert.ok(button.y > 0 && button.y + button.height <= height, locale + ' ' + width)
      assert.equal(await page.locator('#manual').evaluate((el) => el.open), false)
    }
  }
})

test('manual downloads match one release and local verification rejects incorrect files', async (t) => {
  const page = await visit(t, { hash: '#manual', data: release })
  await page.waitForSelector('#manual[open]')
  await page.waitForSelector('.file[href*="v99.0.0"]')
  const calls = []
  page.on('request', (req) => {
    if (req.url().startsWith('http')) calls.push([req.method(), req.url()])
  })
  for (const [i, asset] of release.assets.slice(0, 2).entries()) {
    await page.locator('input[name=platform]').nth(i).check()
    const url = app + '/releases/download/' + release.tag_name + '/'
    assert.equal(await page.locator('.file').getAttribute('href'), url + asset.name)
    await page.locator('.verify > summary').click()
    const input = page.locator('.verify input[type=file]')
    for (const [buffer, result] of [
      [Buffer.from('incorrect size'), 'size'],
      [Buffer.alloc(sample.length), 'different'],
      [sample, 'match'],
    ]) {
      await input.setInputFiles({ name: asset.name, mimeType: 'application/octet-stream', buffer })
      await page.waitForSelector('.verify [role=status].' + result)
    }
    await page.locator('.verify .manual > summary').click()
    assert.equal(await page.locator('.verify .manual a').getAttribute('href'), url + 'SHA256SUMS')
    assert.ok((await copied(page, '.verify .manual button')).includes(asset.name))
  }
  assert.ok(calls.every(([method, url]) => method === 'GET' && url.startsWith(base + 'assets/fileCheck.worker-')))
})

test('unavailable, incomplete, mismatched and prerelease data keep the verified fallback', async (t) => {
  const missing = release.assets.slice(0, 2)
  const mismatch = [asset('GLaDiOS-other.ipa'), ...release.assets.slice(1)]
  for (const data of [
    null,
    { ...release, assets: missing },
    { ...release, assets: mismatch },
    { ...release, prerelease: true },
  ]) {
    const page = await visit(t, { hash: '#manual', data })
    await page.waitForSelector('.file')
    const href = await page.locator('.file').getAttribute('href')
    assert.match(href, /\/releases\/download\/v\d+\.\d+\.\d+\/GLaDiOS-.+\.ipa$/)
    assert.ok(!href.includes(release.tag_name))
  }
})

test('plain HTML points agents to installation and development without JS', async (t) => {
  const page = await visit(t, { javaScriptEnabled: false })
  for (const name of ['AGENTS.md', 'DEVELOPMENT.md', 'llms.txt']) {
    assert.ok(await page.locator('noscript a[href="./' + name + '"]').isVisible())
    const response = await page.request.get(base + name)
    assert.equal(response.status(), 200)
    assert.ok((await response.text()).includes('GLaDiOS'))
  }
  assert.equal((await readFile('dist/CNAME', 'utf8')).trim(), 'www.gladios.org')
})

const fixtureAsset = (id, name, download_count) => ({ id, name, download_count, state: 'uploaded' })
const stable = (assets) => ({ draft: false, prerelease: false, assets })
const account = (id, login = 'member' + id, type = 'User') => ({ id, type, login })
function more(resource) {
  return {
    'Access-Control-Expose-Headers': 'Link',
    Link: '<' + api + '/' + resource + '?per_page=100&page=2>; rel="next"',
  }
}

test('GitHub statistics count distinct stable packages and contributor accounts across pages', async (t) => {
  const ipa = fixtureAsset(1, 'GLaDiOS-release.ipa', 1200)
  const zip = fixtureAsset(2, 'GLaDiOS-release.Windows.zip', 34)
  const ignored = fixtureAsset(3, 'GLaDiOS-other.ipa', 68)
  const fixtures = {
    releases: [
      [
        stable([ipa, zip, fixtureAsset(4, 'SHA256SUMS', 76), fixtureAsset(5, 'GLaDiOS-engine.zip', 90)]),
        { ...stable([ignored]), draft: true },
        { ...stable([ignored]), prerelease: true },
      ],
      [stable([ipa, fixtureAsset(6, 'GLaDiOS-older.ipa', 11), fixtureAsset(7, 'GLaDiOS-older.Windows.zip', 0)])],
    ],
    contributors: [
      [account(1), account(2, 'service', 'Bot'), account(3, 'ci[bot]')],
      [account(1, 'renamed'), account(4), account(5, 'guest', 'Anonymous')],
    ],
  }
  const calls = []
  const page = await visit(t, {
    stats(route, resource, number) {
      calls.push([resource, number])
      return route.fulfill({ json: fixtures[resource][number - 1], headers: number === 1 ? more(resource) : {} })
    },
  })
  await page.waitForSelector('.downloads strong')
  await page.waitForSelector('.contributors strong')
  assert.equal(await page.locator('.downloads strong').innerText(), '1,245')
  assert.equal(await page.locator('.contributors strong').innerText(), '2')
  const downloads = page.locator('.downloads')
  assert.match(await downloads.innerText(), /据 GitHub 统计，正式版累计下载 1,245 次/)
  assert.equal(await downloads.locator('svg, a, button').count(), 0)
  assert.ok(await downloads.evaluate((el) => !el.closest('a,button,[role="link"],[role="button"]')))
  await downloads.hover()
  assert.notEqual(await downloads.evaluate((el) => getComputedStyle(el).cursor), 'pointer')
  assert.equal(await page.locator('.contributors').getAttribute('href'), app + '/graphs/contributors')
  await page.locator('.language').click()
  assert.match(await page.locator('.downloads').innerText(), /stable release downloads/)
  assert.match(await page.locator('.contributors').innerText(), /2 contributors/)
  await page.reload()
  await page.waitForSelector('.contributors strong')
  assert.equal(calls.length, 4)
})

test('a failed page never produces a partial count or hides the other statistic', async (t) => {
  const calls = []
  const page = await visit(t, {
    stats(route, resource, number) {
      calls.push([resource, number])
      if (resource === 'contributors') return route.fulfill({ json: [account(1)] })
      if (number === 2) return route.fulfill({ status: 403, json: { message: 'rate limit' } })
      return route.fulfill({ json: [stable([fixtureAsset(1, 'GLaDiOS-test.ipa', 5)])], headers: more(resource) })
    },
  })
  await page.waitForLoadState('networkidle')
  assert.ok(calls.some(([resource, number]) => resource === 'releases' && number === 2))
  assert.equal(await page.locator('.downloads strong').count(), 0)
  assert.equal((await page.locator('.downloads').innerText()).trim(), '')
  assert.ok(await page.locator('.credit').isVisible())
  const info = await page.locator('.project-info').boundingBox()
  const credit = await page.locator('.credit').boundingBox()
  assert.equal(credit.y, info.y)
  assert.equal(await page.locator('.contributors strong').innerText(), '1')
  assert.equal(await page.evaluate(() => localStorage.getItem('gladios-stable-downloads')), null)
  assert.ok(await page.locator('.install-action .primary').isVisible())
})
