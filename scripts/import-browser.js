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
    page.setDefaultTimeout(16000)
    const control = async (name) =>
      ((await page.locator('dialog[open]').count()) ? page.locator('#sheet') : page)
        .locator('[data-a="' + name + '"]:visible')
        .first()
    const click = async (name) => (await control(name)).click()
    const model = () => page.evaluate(() => day(sel)[1])
    const fill = async (k, v) => page.fill('[data-grams="' + k + '"]', v)
    await page.clock.setFixedTime(new Date('2026-12-14T11:30:00Z'))
    await page.goto('http://127.0.0.1:' + server.address().port + '/')
    page.setDefaultTimeout(3500)
    page.on('pageerror', (e) => console.error(e.message))
    const snap = async (key) => {
      if (process.env.CAPTURE) await page.screenshot({ path: '../imp-' + key + '.png' })
    }
    const fit = async () =>
      assert.ok(
        await page.evaluate(
          () =>
            sheet.scrollWidth <= sheet.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
    await click('recipes')
    await snap('library')
    await click('imp:start')
    await page.waitForFunction(() => mtList.length > 2000)
    await snap('paste')
    await page.fill(
      '#impPaste',
      'Garlic chicken rice bowl\nServes 2\n350 g chicken thighs\n150 g dry white rice\n60 g tomato\nA drizzle of olive oil\n20 g honey\n2 cloves garlic\nMethod: Cook the rice.\nFollow the instructions on the chicken package.',
    )
    await click('imp:parse')
    await snap('review')
    await fit()
    assert.equal(await page.locator('.missingFood').count(), 0)
    assert.equal(await page.locator('[data-mass="3"]').inputValue(), '5')
    await click('imp:save')
    assert.match(await page.locator('#impWarning').innerText(), /Confirm/)
    await page.check('[data-check="0"]')
    await page.fill('[data-mass="3"]', '8')
    await page.check('[data-approve="meat"]')
    await click('imp:optimise')
    await click('imp:goal:1')
    await snap('optimise')
    await fit()
    await click('imp:review')
    await click('imp:save')
    await snap('saved')
    const id = await page.evaluate(() => Object.keys(state.imports)[0])
    assert.ok(id)
    await click('like:' + id)
    await click('alt:thigh')
    await click('pick:thigh:breast')
    await click('assign:' + id)
    await click('choose:1:' + id)
    const m = await model()
    assert.equal(m.q.breast, 175)
    assert.equal(m.q.white, 75)
    assert.equal(m.q.olive, 4)
    assert.equal(Object.keys(m.q).length, 6)
    await click('log:1')
    await page.reload()
    assert.deepEqual((await model()).q, m.q)
    assert.equal((await model()).done, true)
    await click('shop')
    assert.equal(await page.locator('[data-a^="bought:u"]').count(), 1)
    await click('nutrition')
    await click('recipes')
    await click('category:Saved')
    await click('recipe:' + id)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const copy = async () => {
      await click('copyRecipe')
      await page.locator('.recipeCopy').filter({ hasText: 'Copied!' }).waitFor()
      return page.evaluate(() => navigator.clipboard.readText())
    }
    const importedText = await copy()
    assert.match(importedText, /\nIngredients\n/)
    assert.match(importedText, /\nMethod\n1\. /)
    await page.locator('.recipeNut>summary').click()
    await page.locator('.nutFood>summary').first().click()
    await page.locator('.hundred>summary').first().click()
    await fit()
    await click('close')
    await click('imp:start')
    await click('imp:manual')
    await page.fill('[data-imp="title"]', 'Label test')
    await click('imp:add')
    await page.fill('#impQuery', 'My sauce')
    await click('imp:label')
    await page.fill('[data-label="0"]', '210')
    await page.fill('[data-label="1"]', '3')
    await page.fill('[data-label="2"]', '40')
    await page.fill('[data-label="3"]', '4')
    await page.locator('.impOptional summary').click()
    await page.fill('#impSalt', '1.2')
    await click('imp:useLabel')
    await page.check('[data-approve="label"]')
    await click('imp:save')
    assert.equal(await page.evaluate(() => Object.keys(state.imports).length), 2)
    await click('close')
    await page.route('https://world.openfoodfacts.org/**', (route) =>
      route.fulfill({
        json: {
          product: {
            code: '4006381333931',
            product_name: 'Example product',
            nutriments: {
              'energy-kcal_100g': 320,
              proteins_100g: 10,
              carbohydrates_100g: 50,
              fat_100g: 9,
              salt_100g: 0.1,
            },
          },
        },
      }),
    )
    await click('imp:quick')
    await page.fill('#impCode', '4006381333931')
    await click('imp:scanCode')
    await click('imp:select:0')
    assert.match(await page.locator('.impRow').innerText(), /Example product/)
    await click('close')
    await page.reload()
    assert.equal(await page.evaluate(() => Object.keys(state.foods).length), 3)
    assert.ok(
      await page.evaluate(async () => {
        const restored = await decodeBackup(await encodeBackup(state))
        return restored.data.imports[day(sel)[1].id]
      }),
    )
    for (const width of [320, 390, 440]) {
      await page.setViewportSize({ width, height: 780 })
      await click('recipes')
      await click('imp:start')
      await fit()
      await page.fill('#impPaste', '75 g rice, 1 chicken breast, 1 spoon of something')
      await click('imp:parse')
      await fit()
      await click('imp:find:2')
      await fit()
      await click('imp:label')
      await fit()
      await click('close')
    }
    // Exercise the production controls, including reopen and the imported recipe above.
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.reload()
    const theme = () => page.getAttribute('html', 'data-theme')
    assert.equal(await theme(), 'dark')
    await page.click('#appearance')
    await page.reload()
    assert.equal(await theme(), 'light')
    await page.click('#appearance')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.reload()
    assert.equal(await theme(), 'dark')
    assert.equal(await page.getAttribute('#appearance', 'aria-checked'), 'true')
    await page.setViewportSize({ width: 320, height: 730 })
    await click('meal:1')
    await click('imp:custom')
    await page.waitForSelector('.customForm')
    await click('imp:saveOptions')
    assert.equal(await page.locator('[data-a="imp:todayOnly"]').count(), 0)
    await click('close')
    await click('recipes')
    await click('recipe:b9')
    await click('imp:custom')
    await fit()
    const ingredientCount = await page.locator('.customForm .impRow').count()
    const oldTotal = await page.innerText('#liveServing')
    await click('imp:find:2')
    await page.fill('#impQuery', 'onion')
    await click('imp:select:0')
    await page.fill('[data-mass="0"]', '140')
    assert.notEqual(await page.innerText('#liveServing'), oldTotal)
    await page.click('#liveServing')
    await page.waitForSelector('.customDiff[open]')
    await fit()
    assert.match(await page.innerText('.customDiff tbody'), /Vitamin K\s+Unavailable/)
    assert.match(await page.innerText('[data-nutrient="1"]'), /\+/)
    await page.locator('.customDiff summary').click()
    await click('imp:remove:3')
    await click('imp:add')
    await page.fill('#impQuery', 'ris')
    await click('imp:moreFoods')
    assert.ok((await page.locator('.impResult').count()) > 20)
    await page.fill('#impQuery', 'squash')
    await click('imp:select:0')
    assert.equal(await page.locator('[data-mass]').last().inputValue(), '')
    await page.locator('[data-mass]').last().fill('75')
    await click('imp:fit')
    await page.waitForSelector('.fitNote')
    await fit()
    await click('imp:saveOptions')
    await fit()
    await click('imp:todayOnly')
    await page.reload()
    const breakfast = () => page.evaluate(() => day(sel)[0])
    const one = await breakfast()
    assert.ok(one.v[0] >= 520 && one.v[0] <= 600 && one.v[1] >= 32)
    assert.ok(!one.q.spinach && !one.q.pepper && one.q.yellow)
    assert.equal(await page.evaluate(() => libraryCopies().length), 2)
    assert.deepEqual((await model()).q, m.q)
    await click('meal:0')
    await click('imp:original')
    assert.equal((await breakfast()).id, 'b9')
    assert.equal((await breakfast()).q.spinach, 65)
    await click('meal:0')
    await click('imp:custom')
    await click('imp:remove:2')
    await click('imp:resetCustom')
    assert.equal(await page.locator('.customForm .impRow').count(), ingredientCount)
    await click('imp:remove:2')
    await click('imp:saveOptions')
    await page.fill('[data-imp="title"]', 'My omelette')
    await click('imp:version')
    await page.waitForSelector('.recipehead')
    assert.match(await page.locator('.kitchenTip').innerText(), /Cooking notes for your version/)
    assert.match(await page.locator('.kitchenTip').innerText(), /Skip those parts/)
    assert.ok((await page.locator('.cookPart').count()) > 1)
    await fit()
    await click('close')
    assert.equal((await breakfast()).id, 'b9')
    await page.reload()
    await click('recipes')
    await click('category:My versions')
    const version = await page.evaluate(() => recipeList({ group: 'My versions' })[0].m.id)
    await click('recipe:' + version)
    const personalText = await copy()
    assert.match(personalText, /^My omelette\n/)
    assert.doesNotMatch(personalText.split('\nMethod\n')[0], /Frozen spinach/i)
    await click('like:' + version)
    await click('assign:' + version)
    await click('choose:0:' + version)
    assert.equal((await breakfast()).id, version)
    assert.equal((await breakfast()).q.spinach, undefined)
    await click('log:0')
    await page.reload()
    assert.ok((await breakfast()).done)
    assert.ok((await model()).done)
    assert.ok(
      await page.evaluate(async () => {
        const { data } = await decodeBackup(await encodeBackup(state))
        return data.imports[data.dates[sel][0].id].origin.id === 'b9'
      }),
    )
    console.log(
      'PASS light and dark modes, editing, nutrient changes, serving fit, both save paths, undo edits, backup and log protection at 320px',
    )

    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await click('prefs')
    assert.equal(await page.locator('[name="heat"]:checked').inputValue(), 'hot')
    await page.click('[name="heat"][value="extra hot"] + span')
    await page.click('button[form="settings"]')
    await click('meal:1')
    await fit()
    assert.match(await page.locator('.taste').innerText(), /Extra hot/i)
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('Denied')) },
        configurable: true,
      })
      document.execCommand = () => false
    })
    await click('copyRecipe')
    const selection = page.locator('.recipeSelection textarea')
    await selection.waitFor()
    assert.ok(
      await selection.evaluate(
        (field) =>
          field.selectionStart === 0 &&
          field.selectionEnd === field.value.length &&
          field.value.includes('Extra hot') &&
          field.value.includes('Method'),
      ),
    )
    await fit()
    await page.evaluate(() => delete navigator.clipboard)
    assert.match(await copy(), /Extra hot/)
    assert.equal(await selection.count(), 0)
    await click('close')
    await click('log:1')
    await click('shop')
    await page.locator('.cupboard summary').click()
    await click('own:cayenne')
    await fit()
    await page.reload()
    assert.ok(await page.evaluate(() => state.cupboard.cayenne && state.heat === 'extra hot'))
    await click('prefs')
    await page.click('[name="heat"][value="mild"] + span')
    await page.click('button[form="settings"]')
    assert.deepEqual(await page.evaluate(() => [day(sel)[1].flavour.heat, day(sel)[3].flavour.heat]), [
      'extra hot',
      'mild',
    ])
    await click('shop')
    await click('week:7')
    await page.locator('.cupboard summary').click()
    assert.equal(await page.getAttribute('[data-a="own:cayenne"]', 'aria-pressed'), 'true')
    await click('own:cayenne')
    assert.ok(await page.evaluate(() => !state.cupboard.cayenne))
    console.log('PASS heat control, logged meal, cupboard, next week and reload at 320px')

    assert.deepEqual(errors, [])
    console.log(
      'PASS recipe review, nutrition, optimisation, favourites, meal plan, shopping, reload, labels, simulated barcode response, restore and mobile widths',
    )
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
