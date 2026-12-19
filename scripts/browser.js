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
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(16000)
    const control = async (name) =>
      ((await page.locator('dialog[open]').count()) ? page.locator('#sheet') : page)
        .locator('[data-a="' + name + '"]:visible')
        .first()
    const click = async (name) => (await control(name)).click()
    const copy = async (action = 'copyRecipe') => {
      const button = await control(action)
      await button.click()
      await button.filter({ hasText: 'Copied!' }).waitFor()
      return page.evaluate(() => navigator.clipboard.readText())
    }
    const model = () => page.evaluate(() => day(sel)[1])
    const fill = async (k, v) => page.fill('[data-grams="' + k + '"]', v)
    await page.clock.setFixedTime(new Date('2026-12-14T11:30:00Z'))
    await page.goto('http://127.0.0.1:' + server.address().port + '/')
    assert.equal(await page.locator('[data-a="entry:2026-12-14"]').count(), 1)
    assert.equal(await page.getByText(/Quick check-in/i).count(), 0)
    await click('meal:1')
    assert.match(await page.locator('#sheet').innerText(), /White jasmine rice, dry/)
    assert.match(await page.locator('#sheet').innerText(), /Rinse the jasmine rice/)
    await page.locator('.ingredient').first().click()
    const recipeBefore = await page.evaluate(() => JSON.stringify(state))
    const copied = await copy()
    assert.match(copied, /^Smoky garlic chicken bowl\n1 serving/)
    assert.match(
      copied,
      /Ingredients\n\nRice\n68 g White jasmine rice, dry\n\nShawarma\n190 g Chicken thighs, skinless/,
    )
    assert.match(copied, /Method\n1\. Pat the chicken thigh/)
    assert.match(copied, /6\. Layer the grain/)
    assert.equal(await page.locator('.ingredient').first().getAttribute('aria-pressed'), 'true')
    assert.equal(await page.evaluate(() => JSON.stringify(state)), recipeBefore)
    await click('close')
    await click('shop')
    const jasmine = await page.locator('[data-a="bought:white"]').innerText()
    assert.match(jasmine, /Jasminris/)
    assert.match(jasmine, /239 g/)
    assert.equal(await page.locator('[data-a="bought:rice"]').count(), 0)
    await click('home')
    await click('prefs')
    assert.equal(await page.locator('[data-a^="preset:"]').count(), 0)
    assert.equal(await page.locator('[name=kcal]').inputValue(), '2000')
    assert.equal(await page.locator('[name=protein]').inputValue(), '152')
    assert.match(await page.locator('#goalPreview').innerText(), /2,004 kcal/)
    await click('close')
    // 14 December precedes the target change. Keep all earlier quantities.
    assert.equal((await model()).q.white, 68)
    await click('nutrition')
    assert.equal(await page.locator('[data-a="microMode:1"]').getAttribute('aria-pressed'), 'true')
    assert.match(await page.locator('.nutBig').innerText(), /2,202/)
    await click('microMode:0')
    assert.match(await page.locator('.nutBig').innerText(), /^0/)
    await click('microMode:1')
    await page
      .locator('.goalRow')
      .filter({ hasText: 'Taking vitamin D?' })
      .locator('summary')
      .first()
      .click()
    await page.locator('.vitCheck summary').click()
    await page.selectOption('.vitInputs select', '40')
    await page.fill('.vitInputs input', '2000')
    assert.match(await page.locator('.vitCheck output').innerText(), /50 µg/)
    await click('prefs')
    assert.equal(await page.locator('[name=kcal]').inputValue(), '2000')
    await page.locator('button[form=settings]').click()
    assert.equal((await model()).q.white, 68)
    await click('home')
    await click('dayToggle')
    assert.equal(await page.locator('#fuelTime').inputValue(), '17:00')
    assert.equal(await page.locator('.lunchSuggestion').count(), 0)
    await page.fill('#fuelTime', '15:00')
    assert.equal(await page.locator('.lunchSuggestion button').count(), 1)
    await page.fill('#fuelTime', '15:45')
    assert.equal(await page.locator('.lunchSuggestion button').count(), 2)
    await click('lunchPick:l11')
    assert.equal((await model()).id, 'l1')
    assert.ok(await page.locator('.newDay').isVisible())
    await click('choose:1:l11')
    assert.equal((await model()).id, 'l11')
    assert.equal(await page.evaluate(() => state.lastFuelTime), '15:45')
    await click('undo')
    assert.equal((await model()).id, 'l1')
    assert.equal(await page.evaluate(() => state.lastFuelTime), undefined)
    await click('dayToggle')
    await page.fill('#fuelTime', '12:55')
    await click('prePick:s11')
    assert.equal(await page.locator('[data-a="datesAmount:70"]').getAttribute('aria-pressed'), 'true')
    await click('datesAmount:50')
    assert.match(await page.locator('.timingNote').innerText(), /50 g dates/)
    await click('choose:2:s11')
    assert.equal(await page.evaluate(() => day(sel)[2].q.dates), 50)
    assert.equal(await page.evaluate(() => day(sel)[2].q.skyr), 200)
    await page.reload()
    assert.equal(await page.evaluate(() => weekTotals(sel).qty.dates), 50)
    await click('meal:2')
    await click('datesAmount:70')
    assert.equal(await page.evaluate(() => weekTotals(sel).qty.dates), 70)
    await click('log:2')
    await click('meal:2')
    assert.equal(await page.locator('.datesChoice').count(), 0)
    await click('log:2')
    await click('dayToggle')
    await click('restDay')
    await click('dayToggle')
    assert.equal(await page.locator('#fuelTime').inputValue(), '12:55')
    await page.fill('#fuelTime', '12:55')
    await click('saveSnack:s13')
    await page.reload()
    assert.equal(await page.evaluate(() => day(sel)[2].id), 's13')
    assert.equal(await page.evaluate(() => mealTime(sel, day(sel)[2])), '12:35')
    assert.equal(await page.evaluate(() => weekTotals(sel).qty.juice), 250)
    assert.equal(await page.evaluate(() => day(sel).length), 4)
    await click('dayToggle')
    await click('restDay')
    assert.equal(await page.evaluate(() => day(sel)[2].id), 's1')
    await click('date:2026-12-16')
    await click('preMenu')
    await click('mealMode')
    assert.equal(await page.locator('#fuelTime').inputValue(), '12:55')
    await page.fill('#fuelTime', '07:30')
    await click('freeMenu')
    await click('prePick:s13')
    await click('choose:2:s13')
    assert.equal(await page.evaluate(() => day(sel)[2].q.milkSoy), 300)
    assert.equal(await page.evaluate(() => mealTime(sel, day(sel)[2])), '07:10')
    await click('log:2')
    await click('preMenu')
    await page.fill('#fuelTime', '18:00')
    assert.match(await page.locator('#fuelPreview').innerText(), /snack is logged/)
    await click('saveTime')
    await click('dayToggle')
    await click('restDay')
    await page.reload()
    assert.equal(await page.evaluate(() => day('2026-12-16')[2].done), true)
    assert.equal(await page.evaluate(() => day('2026-12-16')[2].q.milkSoy), 300)
    await click('date:2026-12-16')
    await click('log:2')
    await click('meal:2')
    await click('choose:2:s1')
    await click('date:2026-12-14')
    await click('preMenu')
    await click('freeMenu')
    assert.equal(await page.locator('.prePick').count(), 8)
    const riceCard = page.locator('.prePick[data-a="prePick:s9"]')
    assert.deepEqual(
      await riceCard
        .locator('.fuelLine')
        .evaluateAll((rows) => rows.map((r) => Array.from(r.children, (c) => c.textContent))),
      [
        ['Before', '223 kcal', '48 g carbs'],
        ['After', '69 kcal', '8 g protein'],
        ['Total', '292 kcal', '12 g protein'],
      ],
    )
    await click('prePick:s9')
    assert.match(await page.locator('.timingPhase').last().innerText(), /215 ml/)
    await click('choose:2:s9')
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.milkSoy), 215)
    assert.equal(await page.evaluate(() => state.kcal), 2000)
    await click('undo')
    await click('recipes')
    assert.equal(await page.locator('.food').count(), 81)

    await click('category:Pre-workout')
    assert.equal(await page.locator('.food').count(), 12)
    await click('category:New')
    assert.equal(await page.locator('.food .dishPhoto').count(), 60)
    await page.fill('#search', 'laks mango')
    assert.equal(await page.locator('.food').count(), 1)
    await click('recipe:d10')
    assert.match(await page.locator('.inspiration').innerText(), /Godfisk/)
    await click('close')
    await page.fill('#search', '')
    await click('filters')
    for (const [k, v] of Object.entries({ cost: '45', time: '20', protein: '40' }))
      await page.selectOption('#libraryFilters [name=' + k + ']', v)
    await page.locator('#useFilters').click()
    assert.equal(await page.locator('.food').count(), 4)
    await click('libClear')
    await click('recipe:d11')
    await click('alt:salmon')
    await click('pick:salmon:thigh')
    assert.match(await page.locator('.recipehead').innerText(), /Lemon chicken pasta/)
    await click('close')
    await page.selectOption('#libOrder', 'micro-7')
    assert.equal(await page.locator('.food .main').first().getAttribute('data-a'), 'recipe:l7')
    await click('nutrition')
    await page.locator('.goalRow').filter({ hasText: 'Selenium' }).locator('summary').first().click()
    await click('findNutrient:7')
    assert.equal(await page.inputValue('#libOrder'), 'micro-7')
    await click('home')
    await click('meal:0')
    await click('swap:0')
    await click('recipe:b4')
    await page.locator('.newDay summary').click()
    assert.match(await page.locator('.newDay').innerText(), /Weekly average · 18 → 18/)
    await click('choose:0:b4')
    assert.equal(await page.evaluate(() => day(sel)[0].id), 'b4')
    await click('meal:0')
    await click('choose:0:b1')

    await click('preMenu')
    assert.equal(await page.locator('.prePick').count(), 12)
    for (const [id, carbs] of [
      ['s7', 35],
      ['s6', 56],
      ['s4', 43],
    ]) {
      const card = page.locator('.prePick[data-a="prePick:' + id + '"]')
      assert.equal(
        await card.locator('.fuelLine').first().locator('span').last().textContent(),
        carbs + ' g carbs',
      )
    }
    await click('prePick:s7')
    assert.match(await page.locator('.timingNote').innerText(), /120 g banana .* 15 g honey/)
    await click('alt:honey')
    await click('pick:honey:none')
    assert.doesNotMatch(await page.locator('.timingNote').innerText(), /honey/)
    await click('choose:2:s7')
    await click('log:2')
    await page.reload()
    assert.equal(await page.evaluate(() => planned(sel).length), 4)
    assert.deepEqual(
      await page.evaluate(() => nutritionStats(sel).logged),
      await page.evaluate(() => sizedMeal('s7', 'skyr', { honey: 'none' }).v),
    )
    await click('preMenu')
    await click('prePick:s6')
    await click('assign:s6')
    await click('choose:2:s6')
    assert.match(await page.locator('.modalhead').innerText(), /Replace logged meal/)
    await click('close')
    await click('log:2')
    await click('meal:2')
    await click('choose:2:s1')
    await click('date:2026-12-15')
    await click('preMenu')
    await click('prePick:s6')
    assert.ok(await (await control('choose:2:s6')).isVisible())
    await click('preMenu')
    await click('prePick:l11')
    await click('alt:breast')
    await click('pick:breast:thigh')
    await click('assign:l11')
    await click('choose:3:l11')
    assert.equal(await page.evaluate(() => day(sel)[3].q.thigh), 165)
    await click('undo')
    assert.equal(await page.evaluate(() => day(sel)[3].id), 'd2')
    await click('home')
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
    assert.equal((await model()).q.white, 60.5)
    assert.equal((await model()).q.thigh, 237.5)
    await click('alt:thigh')
    await click('pick:thigh:breast')
    const changed = await model()
    assert.equal(changed.q.breast, 237.5)
    assert.equal(changed.q.white, 60.5)
    const adjusted = await copy()
    assert.match(
      adjusted,
      /60.5 g White jasmine rice, dry\n\nShawarma\n237.5 g Chicken breast, skinless/,
    )
    assert.doesNotMatch(adjusted, /Chicken thighs/)
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.white), 231.5)
    await click('log:1')
    await page.reload()
    assert.deepEqual(await page.evaluate(() => nutritionStats(sel).logged), changed.v)
    await click('meal:1')
    assert.equal(await page.locator('#sheet [data-a=resize]').count(), 0)
    assert.equal(await copy(), adjusted)
    await click('log:1')
    await click('meal:1')
    await click('resize')
    await click('portionReset')
    await click('applySize')
    assert.equal((await model()).q.breast, 190)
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
    assert.equal(await page.locator('select[data-role="rice"]').inputValue(), 'white')
    await click('platePreview')
    await click('resize')
    await click('percent:75')
    await fill('rice', '60')
    await click('applySize')
    await click('savePlate:draft')
    await click('assign:plate')
    await click('choose:1:plate')
    const sized = await model()
    assert.equal(sized.q.white, 60)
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
    await page.locator('#restore').setInputFiles({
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
      if (width === 320)
        assert.deepEqual(
          await page.evaluate(() => {
            const failures = []
            for (const id of ids) {
              recipe(id)
              const m = currentMeal()
              const invalid = [...sheet.querySelectorAll('[data-a^="alt:"]')].some(
                (b) => !Object.hasOwn(m.map, b.dataset.a.slice(4)),
              )
              if (
                invalid ||
                sheet.scrollWidth > sheet.clientWidth + 1 ||
                !sheet.querySelector('.cookPart') ||
                !sheet.querySelector('.step')
              )
                failures.push(id)
              closeSheet()
            }
            return failures
          }),
          [],
        )
      await click('recipes')
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'catalogue width ' + width,
      )
      await click('home')

      assert.ok(await page.locator('.headDiary').isVisible())
      await click('prefs')
      assert.ok(
        await page.evaluate(() => sheet.scrollWidth <= sheet.clientWidth + 1),
        'preference width ' + width,
      )
      await click('close')
      await click('preMenu')
      assert.ok(
        await page.evaluate(() => sheet.scrollWidth <= sheet.clientWidth + 1),
        'meal picker width ' + width,
      )
      assert.ok(
        await page
          .locator('.fuelLine')
          .evaluateAll((rows) =>
            rows.every((row) =>
              Array.from(row.children).every(
                (s) => s.scrollWidth <= s.clientWidth + 1 && s.offsetHeight < 32,
              ),
            ),
          ),
        'nutrient row fits at ' + width,
      )
      await click('prePick:s7')
      assert.ok(
        await page.evaluate(() => sheet.scrollWidth <= sheet.clientWidth + 1),
        'timing note width ' + width,
      )
      await click('close')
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
    // Start a separate clean plan for the two leftover paths.
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.setViewportSize({ width: 375, height: 812 })
    await click('recipes')
    await click('recipe:l21')
    await click('sourceSize:1')
    assert.equal(await page.evaluate(() => currentMeal().q.ciabatta), 100)
    await click('sourceSize:0')
    assert.equal(await page.evaluate(() => currentMeal().q.ciabatta), 60)
    await click('close')
    await click('recipe:d20')
    await click('alt:parm')
    await click('pick:parm:parm')
    assert.equal(await page.evaluate(() => currentMeal().q.parm), 15)
    await click('close')
    await click('left:open')
    await page.fill('#leftInput', '2 eggs and 150 g cooked rice')
    await click('left:find')
    await click('left:day:1')
    await click('left:slot:0')
    assert.match(await page.locator('.matchCard').first().innerText(), /Golden egg/)
    await page.locator('.matchCard summary').first().click()
    const leftoversText = await copy('copyRecipe:0')
    assert.match(leftoversText, /150 g Cooked jasmine rice/)
    assert.match(leftoversText, /Method\n1\. /)
    assert.deepEqual(await page.evaluate(() => state.dates), {})
    await click('left:use:0')
    assert.equal(await page.evaluate(() => sel), '2026-12-15')
    assert.equal(await page.evaluate(() => day(sel)[0].q.cookedRice), 150)
    await click('log:0')
    await page.reload()
    assert.ok(await page.evaluate(() => day('2026-12-15')[0].done))
    await click('shop')
    assert.match(await page.locator('.packIntro').innerText(), /150 g cooked jasmine rice/)
    assert.equal(await page.locator('[data-a="bought:cookedRice"]').count(), 0)
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.egg), 880)
    await click('left:packs')
    await page.fill('#packSize', '450')
    await click('left:packSize')
    assert.equal(await page.evaluate(() => state.packs.thigh), 450)
    const row = await page.evaluate(() => leftovers.rows[0])
    assert.ok(row.k > '2026-12-14')
    await click('left:use:0')
    assert.equal(await page.evaluate(() => sel), row.k)
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.thigh), row.pack.total + row.net)
    await click('undo')
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.thigh), row.pack.total)
    await click('home')
    await click('left:open')
    await click('left:example:0')
    for (const width of [320, 390, 430]) {
      await page.setViewportSize({ width, height: 812 })
      assert.ok(await page.evaluate(() => sheet.scrollWidth <= sheet.clientWidth + 1))
    }
    await click('left:slot:2')
    await click('left:use:0')
    assert.equal(await page.evaluate(() => day(sel)[2].q.thigh), 120)
    await click('shop')
    assert.match(await page.locator('.packIntro').innerText(), /120 g chicken thigh/)
    await click('recipes')
    assert.ok(
      await page.evaluate(() =>
        freshOrder.every((id) => {
          recipe(id)
          const ok =
            sheet.scrollWidth <= sheet.clientWidth + 1 &&
            sheet.querySelector('.why') &&
            sheet.querySelector('.dishPhoto')
          closeSheet()
          return ok
        }),
      ),
    )
    console.log(
      'PASS submitted servings, today and tomorrow, credits, pack changes, undo and all new cards',
    )

    // Isolate the food log scenarios from the preceding swaps in this test context.
    await page.evaluate(() => localStorage.clear())
    await page.setViewportSize({ width: 320, height: 760 })
    await page.reload()
    assert.equal(await page.locator('[data-a^="manual:new:"]').count(), 4)
    const oldGroceries = await page.evaluate(() => weekTotals(monday(sel)).qty)
    await click('meal:1')
    await click('manual:new:1')
    const inputManual = (name, val) => page.fill('#manualForm [name="' + name + '"]', val)
    const submitFood = () => page.click('button[form=manualForm]')
    assert.equal(await page.locator('#manualForm select').inputValue(), 'keep')
    await page.selectOption('#manualForm select', 'remove')
    await inputManual('food', "Kebab <test> at a friend's")
    await inputManual('n0', '640')
    await submitFood()
    assert.equal(await page.locator('#manualForm:invalid').count(), 1)
    await inputManual('n1', '38,5')
    await page.check('#manualForm input[name=quick]')
    await submitFood()
    const loggedText = await page.locator('#sheet').innerText()
    assert.match(loggedText, /Remaining today\s+1,560 kcal/)
    assert.match(loggedText, /Carbs\s+Not entered/)
    assert.match(loggedText, /Fat\s+Not entered/)
    assert.match(loggedText, /Micronutrients\s+Not tracked/)
    assert.match(loggedText, /Kebab <test>/)
    const ids = await page.evaluate(() => [day(sel)[1].entry.key, state.quickItems[0].key])
    assert.equal(await page.evaluate(() => weekTotals(monday(sel)).qty.white), oldGroceries.white - 68)
    await click('manual:edit:' + ids[0])
    await inputManual('n0', '660')
    await inputManual('n3', '0')
    await submitFood()
    assert.match(await page.locator('#sheet').innerText(), /Fat\s+0 g/)
    await click('close')
    await click('manual:new:2')
    await page.check('input[value="extra"]')
    assert.equal(await page.locator('.manualShop:visible').count(), 0)
    await click('manual:quick:' + ids[1])
    assert.match(await page.locator('#sheet').innerText(), /Remaining today\s+900 kcal/)
    await page.reload()
    assert.equal(await page.locator('.manualRow').count(), 2)
    const extraKey = await page.evaluate(() => extraMeals(sel)[0].entry.key)
    assert.deepEqual(await page.evaluate(() => nutritionStats(sel).logged.slice(0, 2)), [1300, 77])
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await click('nutrition')
    await click('microMode:0')
    assert.match(await page.locator('.nutMinerals').innerText(), /Not tracked/)
    assert.doesNotMatch(await page.locator('.nutMinerals').innerText(), /0 of 19/)
    await click('microMode:1')
    assert.match(await page.locator('.nutMinerals').innerText(), /Recipe subtotal only/)
    await click('nutSpan:1')
    assert.match(await page.locator('.nutMinerals').innerText(), /6 of 7 days/)
    await click('progress')
    assert.match(await page.locator('.dietAverage').innerText(), /2 manual entries/)
    await click('shop')
    await click('home')
    for (const id of [extraKey, ids[0]]) {
      await click('manual:detail:' + id)
      await click('manual:ask:' + id)
      await click('manual:delete:' + id)
    }
    assert.deepEqual(await page.evaluate(() => weekTotals(monday(sel)).qty), oldGroceries)
    assert.equal(await page.evaluate(() => manualFor(sel).length), 0)
    await click('manual:new:3')
    await click('manual:forget:' + ids[1])
    assert.equal(await page.locator('.manualQuick').count(), 0)
    await click('close')
    console.log(
      'PASS all four manual slots, optional macros, quick food, edits, daily and weekly coverage, shopping and delete',
    )

    await page.clock.setFixedTime(new Date('2026-12-21T11:30:00Z'))
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    assert.equal((await model()).q.white, 46)
    await click('prefs')
    assert.equal(await page.inputValue('#settings [name=kcal]'), '2000')
    assert.equal(await page.inputValue('#settings [name=protein]'), '152')
    assert.deepEqual(await page.locator('.targetSplit b').allTextContents(), [
      '480',
      '600',
      '300',
      '620',
    ])
    await page.fill('#settings [name=kcal]', '2200')
    assert.deepEqual(await page.locator('.targetSplit b').allTextContents(), [
      '528',
      '660',
      '330',
      '682',
    ])
    assert.equal(await page.inputValue('#settings [name=protein]'), '152')
    await page.locator('button[form=settings]').click()
    await page.reload()
    const largerLunch = await model()
    assert.equal(largerLunch.q.white, 63)
    assert.equal(await page.evaluate(() => weekTotals(sel).qty.white), 205)
    await click('log:1')
    await click('prefs')
    await page.fill('#settings [name=kcal]', '2000')
    await page.fill('#settings [name=protein]', '155')
    await page.locator('button[form=settings]').click()
    await page.reload()
    assert.deepEqual((await model()).q, largerLunch.q)
    assert.equal((await model()).done, true)
    assert.equal(await page.evaluate(() => remainingNutrition(sel).proteinGoal), 155)
    await click('recipes')
    await click('recipe:s11')
    const datesDefault = await page.evaluate(() => currentMeal().q.dates)
    assert.equal(
      await page.locator('[data-a="datesAmount:' + datesDefault + '"]').getAttribute('aria-pressed'),
      'true',
    )
    await click('datesAmount:70')
    assert.equal(await page.evaluate(() => currentMeal().q.dates), 70)
    await click('datesAmount:' + datesDefault)
    assert.equal(await page.evaluate(() => currentMeal().q.dates), datesDefault)
    await click('close')
    await click('progress')
    assert.match(await page.locator('.targetWeek').innerText(), /2,000 kcal and 155 g protein on 21 Dec/)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(
      'PASS adjustable targets, instant split preview, shopping, dated progress and protected logs',
    )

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
