// Optional mobile integration suite. Run with Playwright and Chromium installed.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const server = http.createServer((req, res) => {
  const name = new URL(req.url, 'http://127.0.0.1').pathname.slice(1) || 'index.html'
  const file = path.resolve(root, name)
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404)
    res.end()
    return
  }
  const types = {
    html: 'text/html',
    js: 'application/javascript',
    css: 'text/css',
    png: 'image/png',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    webmanifest: 'application/manifest+json',
  }
  res.setHeader('Content-Type', types[path.extname(name).slice(1)] || 'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      timezoneId: 'Europe/Oslo',
    })
    const page = await context.newPage(),
      errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(4000)
    const control = async (name) =>
      ((await page.locator('dialog[open]').count()) ? page.locator('#sheet') : page)
        .locator('[data-a="' + name + '"]:visible')
        .first()
    const click = async (name) => (await control(name)).click()
    const model = () => page.evaluate(() => day(sel)[1])
    const fill = async (k, v) => page.fill('[data-grams="' + k + '"]', v)
    await page.clock.setFixedTime(new Date('2026-12-14T11:30:00Z'))
    await page.goto('http://127.0.0.1:' + server.address().port + '/')
    assert.equal(await page.locator('[data-a="entry:2026-12-14"]').count(), 1)
    assert.equal(await page.getByText(/Quick check-in/i).count(), 0)
    const original = await model()
    await click('meal:1')
    await click('resize')
    await click('percent:125')
    await fill('rice', '0')
    assert.ok(await (await control('applySize')).isDisabled())
    await fill('rice', '60,5')
    await click('backMeal')
    assert.deepEqual((await model()).q, original.q)
    await click('resize')
    await click('percent:125')
    await fill('rice', '60,5')
    await click('applySize')
    assert.equal((await model()).q.rice, 60.5)
    assert.equal((await model()).q.thigh, 250)
    await click('alt:thigh')
    await click('pick:thigh:breast')
    const changed = await model()
    assert.equal(changed.q.breast, 250)
    assert.equal(changed.q.rice, 60.5)
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.rice), 285.5)
    await click('log:1')
    await page.reload()
    assert.deepEqual(await page.evaluate(() => nutritionStats(sel).logged), changed.v)
    await click('meal:1')
    assert.equal(await page.locator('#sheet [data-a=resize]').count(), 0)
    await click('log:1')
    await click('meal:1')
    await click('resize')
    await click('portionReset')
    await click('applySize')
    assert.equal((await model()).q.breast, 200)
    await click('clearSwaps')
    assert.deepEqual((await model()).q, original.q)
    await click('close')
    await click('entry:2026-12-14')
    assert.equal(await page.locator('#diary input').count(), 2)
    await page.fill('[name=weight]', '80,5')
    await page.fill('[name=waist]', '80')
    await page.locator('button[form=diary]').click()
    await click('date:2026-12-15')
    await click('entry:2026-12-15')
    assert.equal(await page.locator('#diary input').count(), 1)
    await click('close')
    await click('home')
    await click('recipes')
    await click('build')
    await click('platePreview')
    await click('resize')
    await click('percent:75')
    await fill('rice', '60')
    await click('applySize')
    await click('savePlate:draft')
    await click('assign:plate')
    await click('choose:1:plate')
    const sized = await model()
    assert.equal(sized.q.rice, 60)
    assert.equal(sized.q.thigh, 131.3)
    await click('log:1')
    await click('prefs')
    const download = page.waitForEvent('download')
    await click('backup')
    const file = await (await download).path()
    const snapshot = JSON.parse(fs.readFileSync(file, 'utf8'))
    assert.equal(snapshot.version, 2)
    await click('close')
    await click('log:1')
    await click('prefs')
    const corrupt = JSON.parse(JSON.stringify(snapshot))
    corrupt.data.plates = []
    await page
      .locator('#restore')
      .setInputFiles({
        name: 'damaged.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(corrupt)),
      })
    await page.getByText('Unable to restore', { exact: true }).waitFor()
    assert.equal((await model()).done, false)
    await click('prefs')
    await page.locator('#restore').setInputFiles(file)
    await click('applyrestore')
    assert.equal((await model()).done, true)
    assert.deepEqual((await model()).q, sized.q)
    await click('prefs')
    await page.getByText('Recover an earlier save', { exact: true }).click()
    await click('recover:0')
    await click('applyrestore')
    assert.equal((await model()).done, false)
    await click('recipes')
    await click('savedPlate:0')
    assert.deepEqual(await page.evaluate(() => currentMeal().q), sized.q)
    await click('close')
    for (const width of [320, 375, 430, 820, 821, 900, 1024, 1280]) {
      await page.setViewportSize({ width, height: 850 })
      await click('home')
      assert.ok(await page.locator('.headDiary').isVisible())
      await click('meal:1')
      await click('resize')
      assert.ok(
        await page.evaluate(
          () =>
            sheet.scrollWidth <= sheet.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
      await click('close')
    }
    assert.deepEqual(errors, [])
    console.log('PASS mobile portion changes, swaps, check-ins, storage, recovery and responsive layout')
  } finally {
    await browser.close()
  }
}
server.listen(0, '127.0.0.1', () =>
  run()
    .catch((e) => {
      console.error(e)
      process.exitCode = 1
    })
    .finally(() => server.close()),
)
