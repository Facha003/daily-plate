const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { webcrypto: crypto } = require('node:crypto')
const baseline = require('./reference.json')
const archived = require('./seasoned.json')
const reference = require('./cooking.json')
const read = (f) => fs.readFileSync(__dirname + '/../' + f, 'utf8')
const scripts = Array.from(read('index.html').matchAll(/<script src="\.\/(.*?)"/g), (m) => m[1])
const monday = '2026-12-14'

// Use the same no-build scripts as the browser. Only app.js starts the UI.
function runtime(selectedDate = monday) {
  const files = new Map()
  const localStorage = {
    getItem: (k) => files.get(k) ?? null,
    setItem: (k, v) => files.set(k, v),
    removeItem: (k) => files.delete(k),
  }
  const context = vm.createContext({ crypto, TextEncoder, localStorage })
  const run = (code) => vm.runInContext(code, context)
  for (const file of scripts)
    if (file !== 'app.js') vm.runInContext(read(file), context, { filename: file })
  // Mirror the browser's selected calendar day, including for dated recipe fixtures.
  run(`let sel=${JSON.stringify(selectedDate)}`)
  return { run, files, localStorage }
}
function near(a, b) {
  assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-7, a + ' differs from ' + b)
}
const plain = (x) => JSON.parse(JSON.stringify(x))
test('all application scripts are included in the offline cache', () => {
  assert.ok(read('sw.js').includes('dailyplate-static-26'))
  for (const file of scripts) assert.ok(read('sw.js').includes('./' + file), file)
})
test('all 81 recipes, two dairy options and 25 nutrient columns match the independent decimal calculation', () => {
  const { run } = runtime()
  assert.equal(Object.keys(reference).length, 162)
  for (const [key, values] of Object.entries(reference)) {
    const [d, id] = key.split('/')
    const actual = run(
      `(()=>{const m=buildMeal('${id}','${d}');return [...m.v,...microLabels.map((_,i)=>microData(m.q,i).total)]})()`,
    )
    values.forEach((v, i) => near(actual[i], v))
  }
})
test('weekly quantities and goal totals for both menus use unrounded food weights', () => {
  const { run } = runtime()
  for (const dairy of ['skyr', 'yog']) {
    run(`state.dairy='${dairy}'`)
    const w = run(`nutritionStats('2026-12-07',true)`)
    const totals = Array(25).fill(0)
    for (const id of run('DATA.week.flat()'))
      reference[dairy + '/' + id].forEach((n, i) => (totals[i] += n))
    const micros = run(`goalRows(nutritionStats('2026-12-07',true),true).map(row=>row.value.total)`)
    ;[...w.plan, ...micros].forEach((v, i) => near(v, totals[i] / 7))
    assert.equal(run(`goalCount(nutritionStats('2026-12-07',true),true)`), dairy === 'skyr' ? 18 : 19)
    const expected = {
      skyr: {
        skyr: 1868,
        oats: 384,
        berry: 540,
        nut: 74,
        butter: 15,
        honey: 113,
        cinnamon: 3.7,
        thigh: 1200,
        white: 259,
        cucumber: 255,
        pepper: 515,
        cabbage: 450,
        garlic: 38,
        lemon: 79,
        oil: 72,
        paprika: 14.4,
        peppercorn: 4.7,
        cayenne: 9.9,
        cardamom: 0.2,
        salt: 9.7,
        red: 78,
        vinegar: 31,
        mint: 9,
        milk: 1940,
        egg: 880,
        kiwi: 480,
        lime: 28,
        salmon: 600,
        potato: 1095,
        carrot: 630,
        soy: 46,
        root: 25,
        sesame: 9,
        onion: 88,
        banana: 550,
        choc: 37,
        cocoa: 10,
        spinach: 385,
        bread: 85,
        garlicDust: 3.7,
        parsley: 35,
        beef: 380,
        bun: 140,
        ketchup: 38,
        mayo: 9,
        wrap: 80,
        corn: 34,
        pasta: 206,
        cream: 80,
        yellow: 32,
        paste: 12,
        oregano: 0.5,
        olive: 4,
      },
      yog: {
        yog: 1868,
        oats: 384,
        berry: 540,
        nut: 74,
        butter: 15,
        honey: 113,
        cinnamon: 3.7,
        thigh: 1200,
        white: 259,
        cucumber: 255,
        pepper: 515,
        cabbage: 450,
        garlic: 38,
        lemon: 79,
        oil: 72,
        paprika: 14.4,
        peppercorn: 4.7,
        cayenne: 9.9,
        cardamom: 0.2,
        salt: 9.7,
        red: 78,
        vinegar: 31,
        mint: 9,
        milk: 1940,
        egg: 880,
        kiwi: 480,
        lime: 28,
        salmon: 600,
        potato: 1095,
        carrot: 630,
        soy: 46,
        root: 25,
        sesame: 9,
        onion: 88,
        banana: 550,
        choc: 37,
        cocoa: 10,
        spinach: 385,
        bread: 85,
        garlicDust: 3.7,
        parsley: 35,
        beef: 380,
        bun: 140,
        ketchup: 38,
        mayo: 9,
        wrap: 80,
        corn: 34,
        pasta: 206,
        cream: 80,
        yellow: 32,
        paste: 12,
        oregano: 0.5,
        olive: 4,
      },
    }[dairy]
    assert.deepEqual(plain(w.p), expected)
  }
})
test('19 references, sodium ceiling, sun preference, copper and energy units', () => {
  const { run } = runtime()
  assert.deepEqual(plain(run('dailyRefs(2200)')), [
    150,
    10,
    1000,
    9,
    330,
    4,
    350,
    90,
    110,
    3500,
    12.7,
    800,
    11,
    0.1 * (2200 * 0.004184),
    1.6,
    1.6 * (2200 * 0.004184),
    1.8,
    550,
    900,
    2300,
  ])
  assert.equal(run('dailyRefs(2200,true)[1]'), 20)
  assert.equal(run('nutUnit(18)'), 'µg')
  assert.equal(run('microData({oats:100},18).total'), 370)
  assert.equal(run('microData({milk1:250},17).total'), 250)
  assert.equal(run('microData({wrap:80},19).total'), 384)
  assert.equal(run('microData({carrot:100},0).total'), 0.7)
  assert.equal(run('microData({cream:100},19).total'), 32)
})
test('carotenoids count towards the goal but not the preformed vitamin A upper level', () => {
  const { run } = runtime()
  const goals = (q) => run(`goalRows({plan:[2200],p:${JSON.stringify(q)},div:1},true)`)
  assert.equal(goals({ carrot: 400 })[11].met, true)
  assert.equal(goals({ carrot: 400 })[11].high, false)
  assert.equal(goals({ egg: 1800 })[11].high, true)
  assert.equal(goals({ soy: 100 })[19].high, true)
  assert.equal(goals({ skyr: 300 })[7].value.empty, true)
  assert.equal(goals({ skyr: 300, egg: 55 })[7].value.missing[0], 'skyr')
  assert.equal(goals({ skyr: 300, egg: 55 })[7].value.empty, false)
})
test('each allowed substitution and every plate uses the same ingredient quantities for nutrients and price', () => {
  const { run } = runtime()
  const db = run('DATA.db'),
    prices = run('DATA.prices'),
    micros = run('DATA.micros')
  function check(m) {
    const cost = Object.keys(m.q).reduce(
      (s, k) => s + (m.q[k] * prices[k]) / (k === 'egg' ? 55 : k === 'kiwi' ? 80 : 1000),
      0,
    )
    near(cost, m.price)
    for (let i = 0; i < 25; i++) {
      const total = Object.keys(m.q).reduce(
        (s, k) => s + ((i < 5 ? db[k][i] : micros[k][i - 5] || 0) * m.q[k]) / 100,
        0,
      )
      near(m.actual[i], total)
    }
    assert.doesNotMatch(m.instructions, /undefined|NaN|[{}]/)
  }
  run(
    'function inspectMeal(m){return {q:m.q,price:m.price,actual:[...m.v,...microLabels.map((_,i)=>microData(m.q,i).total)],instructions:method(m).join(" ")}}',
  )
  for (const m of run(
    `ids.filter(id=>id!=='plate').flatMap(id=>Object.keys(DATA.r[id]).flatMap(k=>options(id,k).map(to=>inspectMeal(composeMeal(id,{swaps:{[k]:to},size:{pct:125,grams:{}}})))))`,
  ))
    check(m)
  const plates = run(
    `Object.entries(plateRoles).reduce((list,[k,[,weights]])=>list.flatMap(a=>Object.keys(weights).map(food=>({...a,[k]:food}))),[{}]).map(a=>inspectMeal(buildMeal('plate','skyr',a)))`,
  )
  assert.equal(plates.length, 2400)
  for (const m of plates) check(m)
})
test('rice dishes, plate pairings and shopping use dry white jasmine rice by default', () => {
  const { run } = runtime()
  for (const [id, dry] of Object.entries({
    l1: 68,
    l3: 65,
    d5: 74,
    l7: 52,
    d9: 56,
    d8: 75,
    plate: 70,
    l11: 85,
  })) {
    const meal = run("buildMeal('" + id + "')")
    assert.equal(meal.q.white, dry, id)
    assert.equal(meal.q.rice, undefined, id)
    assert.match(run("method(buildMeal('" + id + "')).join(' ')"), /jasmine rice/i)
  }
  assert.equal(run("pairingFor('thigh').map.rice"), 'white')
  const qty = run("weekTotals('2026-12-07').qty")
  assert.equal(qty.white, 259)
  assert.equal(qty.rice, undefined)
  const swapped = run("changedFood(buildMeal('d1'),'potato','white')")
  assert.match(swapped.name, /rice/)
  assert.equal(swapped.q.white, 50)
})
test('brown rice logs and explicit swaps survive restore alongside new white rice servings', async () => {
  const { run } = runtime()
  run(`state.dates['2026-12-07']={1:{id:'l1',done:true,portionVersion:4,dairy:'skyr',swaps:buildMeal('l1','skyr',{rice:'rice'}).map}}
    state.dates['2026-12-09']={1:{id:'l3',done:false,swaps:{rice:'rice'}}}
    state.dates['2026-12-11']={3:{id:'d5',done:true,portionVersion:4,dairy:'skyr',swaps:buildMeal('d5').map}}`)
  await run('encodeBackup(state).then(decodeBackup).then(x=>state=x.data)')
  const old = run("day('2026-12-07')[1]")
  assert.equal(old.q.rice, 75)
  near(old.v[0], 690.5)
  assert.match(run("method(day('2026-12-07')[1]).join(' ')"), /brown rice/)
  assert.equal(run("day('2026-12-09')[1].q.rice"), 65)
  assert.equal(run("day('2026-12-11')[3].q.white"), 90)
  const qty = run("weekTotals('2026-12-07').qty")
  assert.equal(qty.rice, 140)
  assert.equal(qty.white, 142)
})
test('an edited meal updates the daily rollup, shop, log and remainder exactly once', () => {
  const { run } = runtime()
  const before = run(`nutritionStats('2026-12-07')`)
  run(`state.dates['2026-12-07']={1:{done:false,id:'l1',size:compactSize(100,{rice:60}),swaps:{}}}`)
  const after = run(`nutritionStats('2026-12-07')`)
  near(before.plan[0] - after.plan[0], 28.4)
  assert.equal(run(`weekTotals('2026-12-07').qty.white`), 251)
  assert.equal(after.logged[0], 0)
  run(
    `Object.assign(state.dates['2026-12-07'][1],{done:true,dairy:'skyr',portionVersion:2,swaps:day('2026-12-07')[1].map}); state.dairy='yog';state.budget.thigh='breast'`,
  )
  const logged = run(`nutritionStats('2026-12-07')`)
  assert.equal(logged.l.thigh, 200)
  assert.equal(logged.l.skyr, 40)
  assert.equal(logged.l.white, 60)
  logged.plan.forEach((v, i) => near(v, logged.left[i] + logged.logged[i]))
})
test('swap resets only the affected role, scales alternatives and sums duplicate foods', () => {
  const { run } = runtime()
  const m = run(
    "changedFood(composeMeal('d1',{size:compactSize(125,{salmon:115,potato:500})}),'potato','rice')",
  )
  near(m.q.rice, 62.5)
  near(m.q.salmon, 115)
  const merged = run(
    "composeMeal('l1',{swaps:{pepper:'carrot',cucumber:'carrot'},size:compactSize(100,{pepper:60,cucumber:77.5})})",
  )
  near(merged.q.carrot, 137.5)
  assert.equal(run("parseGrams('75,5')"), 75.5)
  for (const x of ['', '0', '-1', '1.333', '-0.1', 'NaN', 'Infinity'])
    assert.equal(run('parseGrams(' + JSON.stringify(x) + ')'), null)
  assert.match(run("method(composeMeal('l4',{size:compactSize(200)})).join(' ')"), /35 g.*65 g/)
})
test('legacy recipe weights and additional meal history survive import', () => {
  const { run } = runtime()
  const data = run(`defaults()`)
  delete data.extraFood
  data.lifts = { [monday]: { done: true, mode: 'fruit' } }
  data.dates[monday] = {
    0: { id: 'b1', done: true, dairy: 'yog', swaps: {} },
    1: { id: 'l1', done: true, dairy: 'yog' },
  }
  run('state=readState(' + JSON.stringify(data) + ')')
  const ms = run(`planned('${monday}')`)
  assert.equal(ms[0].q.yog, 150)
  assert.equal(ms[1].old, true)
  assert.equal(ms[4].q.banana, 100)
})
test('backup versions, edited grams and dormant data round-trip. Damaged payloads fail before a write', async () => {
  const { run, files } = runtime()
  run(
    `state.dates['${monday}']={0:{id:'b1',done:false,size:compactSize(125,{yog:211}),swaps:{}}};state.entries['${monday}']={weight:80,energy:4,note:'Old note'};state.plates=[{...buildMeal('plate').map,size:compactSize(50)}]`,
  )
  const raw = await run('encodeBackup(state)')
  for (const input of [raw, JSON.stringify({ version: 1, data: run('state') })]) {
    const result = await run('decodeBackup(' + JSON.stringify(input) + ')')
    assert.deepEqual(plain(result.data), plain(run('state')))
  }
  for (const bad of [
    raw.replace('211', '212'),
    raw.slice(0, -2),
    '{"version":9}',
    '{"version":1,"data":{}}',
  ])
    await assert.rejects(run('decodeBackup(' + JSON.stringify(bad) + ')'))
  assert.equal(files.size, 0)
})
test('invalid times, slots, dates, amounts and unsupported foods fail validation', () => {
  const { run } = runtime()
  for (const edit of [
    "v.times[1]='07:00'",
    "v.dates['2026-02-30']={}",
    "v.entries['2026-12-12']={waist:-1}",
    'v.plates=[{}]',
    "v.dates['2026-12-12']={0:{id:'b1',done:false,swaps:{oats:'missing'}}}",
    "v.dates['2026-12-12']={0:{id:'b1',done:false,size:{pct:0,grams:{}}}}",
    "v.dates['2026-12-12']={4:{id:'d1',done:true}}",
  ]) {
    assert.throws(() => run(`(()=>{let v=defaults();${edit};return readState(v)})()`))
  }
})
test('previous save, restore rollback and write failure preserve current data', () => {
  const { run, files, localStorage } = runtime(),
    ns = run('ns')
  run("state.dairy='yog';save();state.lowSun=true;save()")
  assert.equal(run('readCopy(priorKey).data.lowSun'), false)
  const saved = files.get(ns)
  const write = localStorage.setItem
  for (const key of [ns, run('restoreKey')]) {
    localStorage.setItem = (k, v) => {
      if (k === key) throw Error('quota')
      write(k, v)
    }
    assert.throws(() => run('commitRestore(defaults())'))
    assert.equal(files.get(ns), saved)
    assert.equal(run('state.lowSun'), true)
  }
  localStorage.setItem = write
  run('commitRestore(defaults())')
  assert.equal(run('state.lowSun'), false)
  run('commitRestore(readCopy(restoreKey).data)')
  assert.equal(run('state.lowSun'), true)
  assert.equal(run('state.dairy'), 'yog')
})
test('unreadable or externally changed storage is never silently overwritten', () => {
  const { run, files } = runtime(),
    ns = run('ns')
  files.set(ns, '{')
  run('loadLocal()')
  assert.equal(run('save()'), false)
  assert.equal(files.get(ns), '{')
  files.set(ns, '{}')
  assert.equal(run('save()'), false)
  assert.equal(files.get(ns), '{}')
})

test('a failed second restore preserves the previous recovery copy', () => {
  const { run, files, localStorage } = runtime(),
    ns = run('ns')
  run("state.dairy='yog';save();commitRestore(defaults())")
  const old = files.get(ns),
    undo = files.get(run('restoreKey')),
    write = localStorage.setItem
  localStorage.setItem = (k, v) => {
    if (k === ns) throw Error('quota')
    write(k, v)
  }
  assert.throws(() => run('commitRestore(readCopy(restoreKey).data)'), /quota/)
  assert.equal(files.get(ns), old)
  assert.equal(files.get(run('restoreKey')), undo)
  assert.equal(run('readCopy(restoreKey).data.dairy'), 'yog')
})
test('storage that ignores writes cannot report a successful import or save', () => {
  const { run, files, localStorage } = runtime(),
    ns = run('ns')
  run("state.dairy='yog';save()")
  const old = files.get(ns),
    write = localStorage.setItem
  localStorage.setItem = (k, v) => {
    if (k !== ns) write(k, v)
  }
  assert.throws(() => run('commitRestore(defaults())'), /verification/)
  assert.equal(run('state.dairy'), 'yog')
  assert.equal(run('state.lowSun=true;save()'), false)
  assert.equal(run('persistent'), false)
  assert.equal(files.get(ns), old)
})

test('illustrated dishes have prices, shopping groups and steps plus sources for adaptations', () => {
  const { run } = runtime()
  assert.equal(run('recipeList().length'), 81)
  assert.equal(run('new Set(photoOrder).size'), 60)
  assert.ok(
    run(
      'photoOrder.every(id=>(timingPhotos.includes(id)||optionPhotos.includes(id)||quickPhotos.includes(id)||fresh[id]||DATA.sources[id])&&collection[id]&&prepMinutes[id])',
    ),
  )
  assert.ok(read('sw.js').includes('./images/collection.webp'))
  for (const id of run('photoOrder')) {
    const m = run("buildMeal('" + id + "')")
    assert.ok(!['cod', 'shrimp', 'bean', 'broccoli', 'steak'].some((k) => m.q[k]))
    if (['d', 'l'].includes(id[0])) assert.ok(m.v[0] >= 590 && m.v[0] < 700 && m.v[1] >= 40)
    assert.ok(run("method(buildMeal('" + id + "')).length") >= 3)
    for (const key of Object.keys(m.q)) {
      assert.ok(run("groups.some(([,keys])=>keys.split(' ').includes('" + key + "'))"))
      assert.ok(run("norsk['" + key + "']&&baseRates['" + key + "']>0"))
    }
  }
})
test('combined filters, Norwegian search, personal prices and saved portions', () => {
  const { run } = runtime()
  assert.equal(run("recipeList({text:'kylling appelsin'})[0].m.id"), 'd9')
  assert.equal(run("recipeList({text:'mango LAKS'})[0].m.id"), 'd10')
  assert.equal(run("recipeList({text:'peanottsmor'})[0].m.id"), 'l10')
  assert.equal(run("recipeList({group:'New'}).length"), 60)
  assert.equal(run("recipeList({group:'Saved'}).length"), 0)
  const filtered = "recipeList({group:'New',limits:{protein:40,cost:45,time:20,kcal:700}})"
  assert.deepEqual(plain(run(filtered + '.map(r=>r.m.id)')), ['b8', 'b9', 'b10', 'b12'])
  run(
    "state.prices.thigh=600;state.likes=['b5'];state.plates=[{...buildMeal('plate').map,size:compactSize(75)}]",
  )
  assert.equal(run(filtered + '.length'), 2)
  assert.equal(run("recipeList({group:'Saved'}).length"), 2)
  assert.equal(run("recipeList({group:'Saved'})[0].m.q.white"), 52.5)
  assert.equal(run("recipeList({group:'Saved',text:'blåbær'})[0].m.id"), 'b5')
})
test('all nutrient sorts use actual amounts and sodium sorts low to high', () => {
  const { run } = runtime()
  for (let i = 0; i < 20; i++) {
    const totals = run("recipeList({sort:'micro-" + i + "'}).map(({m})=>microData(m.q," + i + ').total)')
    for (let j = 1; j < totals.length; j++)
      assert.ok(i === 19 ? totals[j - 1] <= totals[j] : totals[j - 1] >= totals[j])
  }
  assert.equal(
    run("recipeList({sort:'closest',target:buildMeal('b1'),group:'Breakfast'})[0].m.id"),
    'b4',
  )
})
test('weekly preview agrees with the actual swap without editing the schedule', () => {
  const { run } = runtime()
  const start = run('JSON.stringify(state)')
  const projection = run("projectWeek(buildMeal('b4'),0,'2026-12-07')")
  assert.equal(run('JSON.stringify(state)'), start)
  assert.equal(run("goalCount(projectWeek(buildMeal('b4'),0,'2026-12-07'),true)"), 18)
  assert.equal(Math.round(projection.plan[0]), 2205)
  assert.equal(Math.round(projection.plan[1]), 147)
  run("state.dates['2026-12-07']={0:{id:'b4',done:false,swaps:{}}}")
  const actual = run("nutritionStats('2026-12-07',true)")
  assert.deepEqual(plain(projection.plan), plain(actual.plan))
  assert.deepEqual(plain(projection.p), plain(actual.p))
})
test('new recipe swaps and portions survive a backup and update groceries', async () => {
  const { run } = runtime()
  run(
    "state.dates['2026-12-07']={3:{id:'d9',done:true,portionVersion:2,dairy:'skyr',swaps:buildMeal('d9','skyr',{thigh:'breast'}).map,size:compactSize(100,{orange:150})}}",
  )
  const result = await run('encodeBackup(state).then(decodeBackup)')
  assert.deepEqual(plain(result.data), plain(run('state')))
  assert.equal(run("weekTotals('2026-12-07').qty.orange"), 150)
  assert.equal(run("nutritionStats('2026-12-07').l.breast"), 175)
  assert.equal(run("weekTotals('2026-12-07').qty.salmon"), 450)
})

test('pre-workout choices use four slots and preserve logged snacks from earlier menus', () => {
  const { run } = runtime()
  assert.ok(read('sw.js').includes('./images/preworkout.webp'))
  assert.deepEqual(plain(run('DATA.week.map(row=>row[2])')), ['s1', 's2', 's1', 's8', 's1', 's5', 's3'])
  assert.deepEqual(plain(run("recipeList({group:'Pre-workout'}).map(({m})=>m.id)")), [
    's13',
    's11',
    's7',
    's9',
    's12',
    's14',
    's4',
    's6',
    's10',
    'l11',
    'l12',
    'b6',
  ])
  assert.equal(run("recipeList({text:'før trening'}).length"), 12)
  assert.equal(run("nutritionStats('2026-12-14',true).days.flatMap(d=>d.items).length"), 28)
  run(
    "state.dates['2026-12-15']={2:{id:'s2',done:true,portionVersion:2,dairy:'skyr',swaps:composeMeal('s2',{heat:null}).map}}",
  )
  assert.deepEqual(plain(run("nutritionStats('2026-12-15').logged")), baseline['skyr/s2'].slice(0, 5))
  assert.equal(run("timingChoice('s6',day('2026-12-15')).slot"), null)
  assert.equal(run("timingChoice('s7',day('2026-12-17')).planned"), false)
})
test('both parts of the toast snack add back to the full serving with swaps and custom amounts', () => {
  const { run } = runtime()
  for (const d of ['skyr', 'yog'])
    for (const honey of ['honey', 'none']) {
      const { m, s } = run(
        "(()=>{let m=sizedMeal('s7','" +
          d +
          "',{honey:'" +
          honey +
          "',milk:'milk1'},compactSize(125,{banana:95}));return {m,s:timedParts(m)}})()",
      )
      assert.equal(s.nowFood, honey === 'none' ? '95 g banana' : '95 g banana + 18.8 g honey')
      m.v.forEach((total, i) => near(s.before[i] + s.later[i], total))
    }
})

test('standard portions with both dairy settings agree with the independent weekly totals', () => {
  const { run } = runtime()
  const totals = [
    [
      2204.2877142857146, 146.8477142857143, 210.15472857142865, 79.68265714285712, 33.218857142857146,
      203.89235714285715, 11.831857142857144, 1074.1152857142856, 15.114942857142855, 424.2692857142856,
      11.049857142857144, 456.30514285714287, 84.9777142857143, 235.6664285714286, 4870.434,
      14.449128571428572, 1740.2168571428572, 22.42787142857143, 1.4955114285714284, 2.083175714285715,
      48.79777142857143, 3.0572528571428577, 1923.695428571429, 1696.1057142857142, 1897.3004285714283,
    ],
    [
      2220.299142857143, 140.1762857142857, 209.62101428571435, 84.48608571428574, 33.218857142857146,
      210.56378571428573, 12.098714285714284, 1156.841, 15.114942857142855, 424.2692857142856,
      10.249285714285715, 488.328, 95.65200000000002, 235.6664285714286, 5278.725428571429,
      16.05027142857143, 1788.2511428571427, 22.694728571428573, 1.6022542857142856, 2.2432900000000005,
      54.668628571428556, 3.1906814285714296, 2305.301142857143, 1749.4771428571423, 1897.3004285714283,
    ],
  ]
  for (const dairy of ['skyr', 'yog']) {
    run("state.dairy='" + dairy + "'")
    const expected = totals.shift()
    const actual = run(
      "(()=>{const w=nutritionStats('2026-12-07',true);return [...w.plan,...goalRows(w,true).map(r=>r.value.total)]})()",
    )
    actual.forEach((v, i) => near(v, expected[i]))
    assert.equal(run("goalCount(nutritionStats('2026-12-07',true),true)"), dairy === 'skyr' ? 18 : 19)
    run('state.lowSun=true')
    assert.equal(run("goalCount(nutritionStats('2026-12-07',true),true)"), dairy === 'skyr' ? 17 : 18)
    run('state.lowSun=false')
  }
})
test('the default is 2000 with 152 g of protein and historical logs and edits remain exact', async () => {
  const { run } = runtime()
  assert.equal(run('state.kcal'), 2000)
  assert.equal(run('state.protein'), 152)
  assert.equal(run("day('2026-12-14')[1].q.white"), 68)
  run(
    "state.dates['2026-12-14']={0:{id:'b1',size:compactSize(100,{oats:67}),swaps:{},done:false},1:{id:'l1',done:true,dairy:'skyr',portionVersion:2,swaps:buildMeal('l1').map}}",
  )
  const logged = run("nutritionStats('2026-12-14').logged")
  assert.equal(run("day('2026-12-14')[1].q.white"), 75)
  run('state.kcal=2125')
  assert.equal(run("day('2026-12-14')[0].q.oats"), 67)
  assert.deepEqual(plain(run("nutritionStats('2026-12-14').logged")), plain(logged))
  const result = await run('encodeBackup(state).then(decodeBackup)')
  assert.equal(result.data.kcal, 2125)
  assert.ok(!Object.hasOwn(result.data, 'larger'))
  assert.throws(() => run('readState({...state,kcal:0})'))
  assert.throws(() => run("readState({...state,larger:'false'})"))
  const prev = run('(()=>{const s={...state};delete s.kcal;delete s.larger;return readState(s)})()')
  assert.equal(prev.dates['2026-12-14'][1].id, 'l1')
})
test('dairy-free list checks ingredients and pre-workout servings use standard weights', () => {
  const { run } = runtime()
  assert.ok(read('sw.js').includes('./images/options.webp'))
  assert.deepEqual(
    plain(run("recipeList({group:'Pre-workout'}).filter(({m})=>dairyFree(m)).map(({m})=>m.id)")),
    ['s9', 's14', 's10', 'l11', 'l12'],
  )
  assert.ok(
    run(
      "recipeList({group:'Dairy-free'}).every(({m})=>!['milk','milk1','cream','yog','skyr'].some(k=>m.q[k]))",
    ),
  )
  near(run("timedParts(timingChoice('s7',day('2026-12-07')).m).before[2]"), 35.475)
  assert.equal(run("timingChoice('s6',day('2026-12-07')).m.q.corn"), 40)
  assert.equal(run("grams('milkSoy',300)"), '300 ml')
  assert.equal(run("weekTotals('2026-12-07').qty.salmon"), 600)
})
test('calorie review uses only finished days and needs three measurements per interval', () => {
  const { run } = runtime()
  run(
    "for(let j=0;j<3;j++)state.entries[shift('2026-12-14',j)]={weight:81};state.entries['2026-12-21']={weight:80.5};state.entries['2026-12-22']={weight:80.5}",
  )
  assert.equal(run("reviewWindow('2026-12-27').change"), null)
  run(
    "state.entries['2026-12-23']={weight:80.5};state.dates['2026-12-14']=day('2026-12-14').map(m=>({id:m.id,done:true,size:m.size,swaps:m.map,portionVersion:2,dairy:m.dairy}))",
  )
  const window = run("reviewWindow('2026-12-27')")
  near(window.change, -0.5)
  assert.equal(window.intervals[0].count, 1)
  near(window.intervals[0].avg, run("nutritionStats('2026-12-14').logged[0]"))
  assert.equal(window.intervals[1].avg, null)
})

test('quick bites split all nutrients once, including soy alternatives', () => {
  const { run } = runtime()
  assert.ok(read('sw.js').includes('./images/quick-bites.webp'))
  for (const dairy of ['yog', 'skyr'])
    for (const free of [true, false])
      for (const id of ['s13', 's11', 's12', 's9', 's7']) {
        if (free && id === 's7') continue
        const { m, split, isFree } = run(
          "(()=>{state.dairy='" +
            dairy +
            "';const m=timingChoice('" +
            id +
            "',day('2026-12-14')," +
            free +
            ').m;return {m,split:timedParts(m),isFree:dairyFree(m)}})()',
        )
        assert.equal(isFree, free || id === 's9')
        if (free) assert.equal(m.q.milkSoy, id === 's9' ? 215 : 300)
        m.v.forEach((x, i) => near(split.before[i] + split.later[i], x))
        if (id === 's13') assert.match(split.nowFood, /250 ml orange juice/)
      }
})
test('time suggestions account for the gap, a logged meal and the selected date', () => {
  const { run } = runtime()
  const suggest = (time, free = false) =>
    run("fuelSuggestion('2026-12-14','" + time + "'," + free + ",'2026-12-14','12:30')")
  assert.equal(suggest('12:29').m, undefined)
  assert.equal(suggest('12:42').m, undefined)
  assert.equal(suggest('12:55').m.id, 's13')
  assert.equal(suggest('13:10').m.id, 's7')
  assert.equal(suggest('18:00').m.id, 's6')
  assert.equal(suggest('13:35', true).m.id, 's14')
  run(
    "state.dates['2026-12-14']={1:{id:'l1',done:true,portionVersion:2,dairy:'skyr',swaps:buildMeal('l1').map}}",
  )
  assert.equal(suggest('12:55').m, undefined)
  assert.equal(suggest('15:45').m.id, 's7')
  run(
    "state.dates['2026-12-14'][2]={id:'s2',done:true,portionVersion:2,dairy:'skyr',swaps:composeMeal('s2',{heat:null}).map}",
  )
  assert.equal(suggest('18:00').m, undefined)
})
test('a day switch preserves customised and logged food, old backups, and usual times', async () => {
  const { run } = runtime()
  run(
    "const k='2026-12-14';const manual={id:'s5',done:false,swaps:{},size:compactSize(125,{})};state.dates[k]={2:manual};const choice=timingChoice('s13',day(k),true); const plan=fuelStateFor(k,'07:00',choice.m,k,'06:43');state.fuelDays[k]=plan.schedule;state.dates[k][2]=plan.slot",
  )
  assert.equal(run('mealTime(k,day(k)[2])'), '06:43')
  assert.equal(run('eatingOrder(k,day(k))[0].i'), 2)
  assert.equal(run("mealTime('2026-12-15',day('2026-12-15')[2])"), '16:00')
  const { data } = await run('encodeBackup(state).then(decodeBackup)')
  assert.equal(data.fuelDays[monday].time, '07:00')
  assert.equal(data.fuelDays[monday].rest.id, 's5')
  assert.deepEqual(plain(run('fuelStateFor(k,null).slot')), plain(run('manual')))
  run('state.dates[k][2].done=true')
  assert.equal(run('fuelStateFor(k,null).slot.id'), 's13')
  assert.equal(run("fuelStateFor(k,'17:25',buildMeal('s6')).slot.id"), 's13')
  assert.deepEqual(plain(run('readState({ ...defaults(),fuelDays:undefined }).fuelDays')), {})
  for (const bad of [
    "{[k]:{time:'25:30'}}",
    "{invalid:{time:'12:23'}}",
    "{[k]:{time:'12:10',from:'15:00'}}",
    "{[k]:{time:'12:10',rest:{id:'miss',done:false}}}",
  ])
    assert.throws(() => run('readState({...defaults(),fuelDays:' + bad + '})'))
})

test('the Hatting portion and honey use package macros and correctly converted sodium', () => {
  const { run } = runtime()
  const m = run("buildMeal('s12')")
  assert.equal(m.q.bagel, 85)
  assert.equal(m.q.honey, 15)
  const bite = run("timedParts(buildMeal('s12')).before")
  ;[287.25, 6.93, 59.01, 1.785, 2.55].forEach((x, i) => near(bite[i], x))
  near(run('microData({bagel:85},19).total'), 408)
  near(run("timedParts(sizedMeal('s11','skyr',{},compactSize(100,{dates:50}))).before[2]"), 34)
})
test('a verified older backup switches the retired default and preserves all 25 logged values', async () => {
  const { run } = runtime()
  const older = [
    [
      'l4',
      [
        636.9, 41.44, 64.09, 22.1, 8.17, 9.19, 0, 146.2, 2.14, 60.1, 0.65, 75, 21.2, 21.4, 998.2, 3.21,
        696.7, 3.975, 0.451, 0.498, 14.67, 0.784, 460.9, 360, 656.1,
      ],
    ],
    [
      'l5',
      [
        657.2, 49.145, 61.95, 21.775, 8.76, 11.88, 0, 138.3, 4.915, 108.85, 0.7, 146.05, 35.1, 102.75,
        1289.65, 5.04, 124, 4.97, 0.674, 0.542, 20.825, 1.067, 656.85, 600, 194.8,
      ],
    ],
    [
      'd6',
      [
        643.96, 50.426, 66.5, 17.435, 11.2, 9.8, 0.2, 113.8, 7.39, 178.25, 3.6, 182.55, 16.1, 164.9,
        2975.3, 11.535, 88.8, 4.189, 0.41, 0.347, 25.11, 1.148, 590.65, 643, 122.5,
      ],
    ],
    [
      'l7',
      [
        706.2, 48.25, 54.92, 31.17, 6.6, 72.2, 2.75, 132.3, 5.09, 196.1, 1.73, 146.8, 52.4, 110.1,
        1209.3, 5.36, 1268.6, 10.295, 0.692, 0.871, 21.11, 1.291, 733.2, 410, 1003.3,
      ],
    ],
    [
      'd11',
      [
        684.08, 46.408, 58.23, 27.57, 9.115, 14.68, 9.1, 259.4, 4.55, 91.7, 7.345, 157.5, 36.95, 6.25,
        1378, 3.85, 730.9, 5.397, 0.431, 0.402, 21.22, 1.0155, 607.6, 582.5, 130.15,
      ],
    ],
    [
      's3',
      [
        302.35, 25.7, 23.745, 10.735, 4.05, 88.725, 3.6, 714.9, 0.67, 46.7, 3.085, 91.5, 9.3, 72.95,
        1067.75, 1.925, 3.2, 4.31, 0.066, 0.504, 5.55, 0.1865, 529.65, 278, 166.95,
      ],
    ],
    [
      's12',
      [
        369.25, 19.865, 53.675, 7.85, 3.6, 18.975, 0.63, 167.6, 1.32, 30.9, 0.79, 40.8, 3.6, 1.05, 167.1,
        1.11, 38.7, 0.72, 0.216, 0.227, 2.73, 0.093, 131.1, 195, 478,
      ],
    ],
  ]
  for (const [id, values] of older) {
    const exportOld =
      "(async()=>{const id='" +
      id +
      "',data={...defaults(),larger:true,kcal:2350,dates:{'2026-12-14':{2:{id,done:true,portionVersion:2,dairy:'skyr',swaps:composeMeal(id,{heat:null,dairy:'skyr',swaps:{rice:'rice'}}).map}}}},payload={version:2,exportedAt:'2026-12-13T19:00:00Z',data}; const restored=await decodeBackup(JSON.stringify({...payload,sha256:await checksum(payload)}));state=(await decodeBackup(await encodeBackup(restored.data))).data;const meal=day('2026-12-14')[2];return [...meal.v,...microLabels.map((_,i)=>microData(meal.q,i).total)]})()"
    const got = await run(exportOld)
    values.forEach((v, i) => near(got[i], v))
    assert.equal(run('state.kcal'), 2200)
    assert.equal(run("day('2026-12-14')[1].q.white"), 68)
  }
  run("state.dates['2026-12-14'][2].size=compactSize(125,{bagel:100})")
  near(run("day('2026-12-14')[2].v[0]"), 293 + 3.17 * 18.8 + 125 * 0.58)
  run(
    "state.dates['2026-12-14'][2]={id:'s12',swaps:buildMeal('s12').map,portionVersion:3,dairy:'skyr',done:true}",
  )
  const next = await run('encodeBackup(state).then(decodeBackup)')
  assert.equal(next.data.dates[monday][2].portionVersion, 3)
  near(run("day('2026-12-14')[2].v[0]"), 345.25)
  assert.equal(run('readState({...defaults(),kcal:2100,larger:true}).kcal'), 2100)
})
test('lunch swaps depend on actual portion, timing and logs and never mutate the plan', () => {
  const { run } = runtime()
  const choices = (at, now = '11:00') =>
    plain(run("lunchChoices('2026-12-15','" + at + "',false,'2026-12-15','" + now + "').map(m=>m.id)"))
  const before = run('JSON.stringify(state)')
  assert.deepEqual(choices('11:30'), [])
  assert.deepEqual(choices('14:29'), [])
  assert.deepEqual(choices('14:30'), ['l11'])
  assert.deepEqual(choices('15:30'), ['l11', 'l12'])
  assert.deepEqual(choices('16:29'), ['l11', 'l12'])
  assert.deepEqual(choices('16:30'), [])
  assert.deepEqual(choices('15:45', '14:30'), [])
  assert.equal(run('JSON.stringify(state)'), before)
  run("state.dates['2026-12-15']={1:{id:'b7',size:compactSize(50),done:false,swaps:{}}}")
  assert.deepEqual(choices('15:30'), [])
  run(
    "state.dates['2026-12-15'][1]={id:'b7',done:true,portionVersion:3,swaps:buildMeal('b7').map,dairy:'skyr'}",
  )
  assert.deepEqual(choices('15:30'), [])
  run("state.times[1]='11:00';state.dates={}")
  assert.deepEqual(choices('15:30'), [])
  assert.deepEqual(choices('13:00'), ['l11'])
})
test('prefill uses the last saved start time, leaves elapsed times empty and round trips', async () => {
  const { run } = runtime()
  const pref = (day, now) => run("startSuggestion('2026-12-" + day + "','2026-12-14','" + now + "')")
  assert.equal(pref(14, '15:24'), '17:00')
  assert.equal(pref(14, '17:00'), '')
  assert.equal(pref(14, '21:01'), '')
  assert.equal(pref(15, '23:59'), '17:00')
  run("state.lastFuelTime='10:30'")
  assert.equal(pref(14, '10:31'), '')
  assert.equal(pref(14, '10:30'), '')
  assert.equal(pref(14, '09:40'), '10:30')
  assert.equal(pref(15, '18:30'), '10:30')
  assert.equal(pref(13, '09:00'), '')
  assert.equal((await run('encodeBackup(state).then(decodeBackup)')).data.lastFuelTime, '10:30')
  assert.throws(() => run("readState({...state,lastFuelTime:'24:10'})"))
})

// Totals from the preceding release, independently of the live recipe weights.
// Each dairy column contains full calories, full protein and carbs eaten before.
const snackCases = {
  s7: {
    grams: { bread: 25, banana: 120, honey: 15, yog: 110, milk: 150 },
    skyr: [325.56, 22.904, 22.072],
    yog: [332.16, 20.154, 22.072],
    now: [323.2, 21.04, 35.475],
  },
  s6: {
    grams: { corn: 40, banana: 75, yog: 120, milk: 95 },
    skyr: [318.75, 22.625, 51.975],
    yog: [324.75, 20.125, 51.775],
    now: [317.45, 20.19, 55.56],
  },
  s4: {
    grams: { mango: 90, banana: 120, yog: 150, milk: 155 },
    skyr: [286.1, 26.26, 39.51],
    yog: [295.1, 22.51, 39.21],
    now: [285.65, 23.425, 43.235],
  },
  s9: {
    grams: { cakes: 32, jam: 20, banana: 90, milkSoy: 215 },
    skyr: [291.6, 14.05, 42.546],
    yog: [291.6, 14.05, 42.546],
    now: [291.6, 11.545, 47.978],
  },
}
test('rebalanced snacks add pre-training carbs with both dairy settings and respect unrounded limits', () => {
  const { run } = runtime()
  for (const [id, c] of Object.entries(snackCases)) {
    assert.deepEqual(plain(run('DATA.r.' + id)), c.grams)
    for (const dairy of ['skyr', 'yog']) {
      const [energy, protein, carbs] = c[dairy]
      const [kcal, p, pre] = run(
        "(()=>{state.dairy='" +
          dairy +
          "';const m=timingChoice('" +
          id +
          "',day('2026-12-14')).m;return [m.v[0],m.v[1],(timedParts(m)?.before||m.v)[2]]})()",
      )
      assert.ok(Math.abs(kcal - energy) <= 15, id + ' calories')
      const bare = run(`composeMeal('${id}',{dairy:'${dairy}',heat:null})`)
      assert.ok(bare.v[0] <= energy + 1e-8 && energy - bare.v[0] <= 15)
      near(kcal, reference[dairy + '/' + id][0])
      assert.ok(p >= protein - 3, id + ' protein')
      assert.ok(pre > carbs, id + ' carbs before')
      if (dairy === 'skyr') {
        const old = run(
          `(()=>{const m=composeMeal('${id}',{heat:null});return [m.v[0],m.v[1],(timedParts(m)?.before||m.v)[2]]})()`,
        )
        old.forEach((x, i) => near(x, c.now[i]))
        assert.ok(pre >= c.now[2] - 1e-7)
      }
    }
  }
})
test('each snack updates one shopping slot, including cereal, milk and soy drink', () => {
  for (const [id, c] of Object.entries(snackCases)) {
    const { run } = runtime()
    const old = run("weekTotals('2026-12-14').qty")
    const expected = { ...old }
    const original = run("day('2026-12-14')[2].q")
    for (const [k, g] of Object.entries(original)) expected[k] -= g
    for (const [role, g] of Object.entries({
      ...c.grams,
      ...run('buildMeal("' + id + '").flavour.garnish'),
    })) {
      const food = role === 'yog' ? 'skyr' : role
      expected[food] = (expected[food] || 0) + g
    }
    run(
      "const k='2026-12-14',choice=timingChoice('" +
        id +
        "',day(k));const saved=fuelStateFor(k,'18:00',choice.m,k,'10:00');state.dates[k]={2:saved.slot};state.fuelDays[k]=saved.schedule",
    )
    assert.equal(run('day(k).length'), 4)
    const got = run('weekTotals(k).qty')
    for (const key of new Set([...Object.keys(got), ...Object.keys(expected)]))
      near(got[key] || 0, expected[key] || 0)
    near(run('day(k)[2].v[0]'), reference['skyr/' + id][0])
  }
})
test('older snack logs retain their recorded servings across backup, newer logs use the new standard', async () => {
  const { run } = runtime()
  for (const [id, c] of Object.entries(snackCases))
    for (const version of [2, 3, 4]) {
      run(
        "state.dates['2026-12-14']={2:{id:'" +
          id +
          "',portionVersion:" +
          version +
          ",done:true,dairy:'skyr',swaps:buildMeal('" +
          id +
          "').map}}",
      )
      await run('encodeBackup(state).then(decodeBackup).then(result=>{state=result.data})')
      const numbers = run(
        "(()=>{const m=day('2026-12-14')[2];return [m.v[0],m.v[1],(timedParts(m)?.before||m.v)[2]]})()",
      )
      numbers.forEach((v, i) => near(v, (version < 4 ? c.skyr : c.now)[i]))
    }
  run(
    "state.dates['2026-12-14'][2]={id:'s7',portionVersion:3,done:true,dairy:'skyr',swaps:buildMeal('s7').map,size:compactSize(100,{banana:105})}",
  )
  assert.equal(run("day('2026-12-14')[2].q.banana"), 105)
  assert.equal(run("day('2026-12-14')[2].q.bread"), 50)
})

function importRuntime() {
  const runtimeWithFoods = runtime()
  runtimeWithFoods.run('useNorway(' + read('foods-nb.json') + ')')
  return runtimeWithFoods
}
test('local lookup distinguishes raw, cooked, decimal commas, ambiguous amounts, and named ingredients', () => {
  const { run } = importRuntime()
  const parsed = run(
    `parseRecipe("Chicken bowl (2 servings)\\n0,5 kg chicken breast\\nRice 75g\\n150 g cooked jasmine rice\\n2 cloves garlic\\nA drizzle of olive oil\\n1.5 tbsp soy sauce\\nMethod: Mix the sauce.\\n2. Cook the rice.")`,
  )
  assert.equal(parsed.title, 'Chicken bowl')
  assert.equal(parsed.count, 2)
  assert.equal(parsed.steps, 'Mix the sauce.\nCook the rice.')
  assert.deepEqual(plain(parsed.rows.map((r) => r.grams)), [500, 75, 150, 10, 5, 22.5])
  assert.equal(parsed.rows[1].ambiguous, true)
  assert.equal(parsed.rows[4].estimated, true)
  assert.equal(parsed.rows[1].food.n[0], 355)
  assert.equal(parsed.rows[2].food.n[0], 115)
  assert.equal(run("ingredientRow('1 chicken breast (200g)').food.key"), 'breast')
  assert.equal(run("ingredientRow('1 banana').estimated"), true)
  assert.equal(run("ingredientRow('0,75 kg kyllingfilet').grams"), 750)
  assert.equal(run("ingredientRow('100 g kokt ris').food.n[0]"), 115)
  assert.equal(run("ingredientRow('100 g unlisted product XYZ').food"), undefined)
  assert.equal(run('mtList.length'), 2121)
  assert.ok(
    run('mtList.filter(f=>supportedRecord(f)).every(f=>validProduct({...f,dairy:false,meat:false}))'),
  )
})
test('dietary conflicts require a new match and meat confirmation does not come from a generic name', () => {
  const { run } = importRuntime()
  for (const name of ['bacon', 'pork', 'cream', 'skinke', 'milk', 'butter', 'wine']) {
    assert.equal(run(`ingredientRow('100 g ${name}').food`), undefined)
    assert.ok(run(`dietaryIdea('${name}')`))
  }
  assert.equal(run("autoFood('Skyr').key"), 'skyr')
  assert.equal(run("autoFood('lactose-free milk').n[12]"), null)
  run(`imp=parseRecipe("150 g chicken breast\\n100 g white rice");imp.title="Chicken bowl"`)
  assert.throws(() => run('validateImport(true)'), /Confirm/)
  run('imp.rows[1].confirmed=true')
  assert.throws(() => run('validateImport(true)'), /halal/)
  run('imp.meat=true')
  assert.equal(run('validateImport(true).length'), 2)
})
test('online adapters keep missing nutrients unknown, normalize mass units and reject incomplete data', () => {
  const { run } = runtime()
  const off = run(
    `fromOFF({code:'4006381333931',product_name:'Sample',nutriments:{'energy-kcal_100g':180,proteins_100g:9,carbohydrates_100g:24,fat_100g:5,salt_100g:0.8,calcium_100g:0.12,'vitamin-b12_100g':0.000001,selenium_100g:0}})`,
  )
  assert.deepEqual(plain(off.n.slice(0, 8)), [180, 9, 24, 5, null, null, null, 120])
  assert.equal(off.n[10], 1)
  assert.equal(off.n[12], 0)
  assert.equal(off.n[24], 320)
  assert.ok(
    run("productIssues(fromOFF({code:'4006381333931',product_name:'Sample',nutriments:{fat_100g:2}}))"),
  )
  const fdc = run(
    `fromUS({fdcId:42,description:'Example',foodNutrients:[[1008,165,'KCAL'],[1003,25,'G'],[1004,3,'G'],[1005,12,'G'],[1079,3,'G'],[1098,0.45,'MG'],[1103,19,'UG']].map(([nutrientId,value,unitName])=>({nutrientId,value,unitName}))})`,
  )
  assert.deepEqual(plain(fdc.n.slice(0, 5)), [165, 25, 9, 3, 3])
  assert.equal(fdc.n[23], 450)
  assert.equal(fdc.n[12], 19)
  assert.equal(fdc.n[20], null)
})
test('offline imported recipe survives a fresh backup restore with price, weighed amounts and logged swap', async () => {
  const { run } = importRuntime()
  run(`const recordKey=rememberFood(autoFood('cooked rice')), recipeKey=importKey('r')
 state.imports[recipeKey]={name:'Rice bowl',kind:'Lunch',minutes:20,steps:['Cook'],parts:{[recordKey]:150,thigh:170},estimated:['thigh']}
 state.likes=[recipeKey];state.prices[recordKey]=24;state.basket['2026-12-14']={[recordKey]:true}
 installBook()
 state.dates['2026-12-14']={1:{id:recipeKey,done:true,dairy:'skyr',swaps:buildMeal(recipeKey,'skyr',{thigh:'breast'}).map,portionVersion:4,size:compactSize(100,{[recordKey]:200})}}`)
  const value = await run('encodeBackup(state)')
  const uneaten = runtime()
  const b = uneaten.run
  await b('decodeBackup(' + JSON.stringify(value) + ').then(x=>commitRestore(x.data))')
  const m = b("day('2026-12-14')[1]")
  assert.equal(m.q.breast, 170)
  near(m.v[0], 230 + 1.7 * run('DATA.db.breast[0]'))
  assert.equal(b("recipeList({group:'Imported'}).length"), 1)
  assert.equal(b("recipeList({group:'Saved'})[0].m.name"), 'Rice bowl')
  assert.equal(b("weekTotals('2026-12-14').qty[Object.keys(state.foods)[0]]"), 200)
  assert.throws(() => b('readState({...state,foods:{}})'))
  assert.throws(() => b('readState({...state,imports:{}})'))
  assert.throws(() => b('readState({...state,foods:{bad:{}}})'))
  assert.throws(() =>
    b(
      "readState({...state,imports:{...state.imports,[state.likes[0]]:{...state.imports[state.likes[0]],name:'<script>bad</script>'}}})",
    ),
  )
  assert.equal(b("recipeList({group:'Imported'}).length"), 1)
})
test('quantity optimiser previews six objectives without touching the plan', () => {
  const { run } = importRuntime()
  run(`imp=parseRecipe('175 g chicken breast, 75 g dry jasmine rice, 20 g olive oil, 80 g red bell pepper')
 const ctx={kcal:2200,rest:[1600],micros:Array(19).fill(0)}`)
  const original = run('JSON.stringify([state,imp])')
  for (let i = 0; i <= 5; i++) {
    const opt = run(`suggestRecipe(imp.rows,1,${i},ctx)`)
    assert.ok(opt, String(i))
    assert.ok(opt.n[1] >= opt.initial[1] - 3)
    if (i === 0) assert.ok(Math.abs(opt.n[0] - 600) < Math.abs(opt.initial[0] - 600))
    if (i === 1) assert.ok(opt.n[1] > opt.initial[1])
    if (i === 3) assert.ok(opt.n[0] < opt.initial[0])
    if (i === 4) assert.ok(opt.price[1] < opt.price[0])
    if (i === 5) assert.ok(opt.n[2] > opt.initial[2])
  }
  assert.equal(run('JSON.stringify([state,imp])'), original)
})
test('offline camera decoder checks real EAN guard patterns, parity and check digit', () => {
  const { run } = runtime()
  const code = '4006381333931'
  const digits = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112']
  const pattern =
    '111' +
    [...'006381']
      .map((n, i) => ('LGLLGG'[i] === 'L' ? digits[n] : [...digits[n]].reverse().join('')))
      .join('') +
    '11111' +
    [...'333931'].map((n) => digits[n]).join('') +
    '111'
  assert.equal(run('decodeRuns(' + JSON.stringify([...pattern].map((n) => n * 3)) + ')'), code)
  assert.equal(run("validEAN('4006381333930')"), false)
})

test('36 additional standard servings meet their slot targets with either dairy choice', () => {
  const { run } = runtime()
  const before = run('JSON.stringify(state)')
  const counts = { b: 0, s: 0, l: 0, d: 0 }
  const limits = { b: [520, 600, 32], s: [280, 350, 22], l: [620, 700, 42], d: [620, 700, 42] }
  const photos = new Set()
  const dishes = run('freshOrder')
  assert.equal(dishes.length, 36)
  for (const id of dishes) {
    if (!run('fresh.' + id + '.original')) counts[id[0]]++
    const [lo, hi, min] = limits[id[0]]
    const image = run(`collectionPhoto('${id}','')`)
    const file = image.match(/href="\.\/([^"]+)"/)[1]
    photos.add(image)
    assert.ok(read('sw.js').includes(file))
    assert.equal(read(file).slice(0, 4), 'RIFF')
    for (const dairy of ['skyr', 'yog']) {
      const m = run(`buildMeal('${id}','${dairy}')`)
      assert.ok(m.v[0] >= lo && m.v[0] <= hi && m.v[1] >= min, id + ' ' + m.v)
      assert.ok(m.price > 0)
      assert.ok(!m.q.cod && !m.q.shrimp && !m.q.broccoli)
      assert.ok(run(`collection.${id}.lesson.length>40&&Object.keys(collection.${id}.swaps).length>0`))
      const steps = run(`method(buildMeal('${id}','${dairy}')).join(' ')`)
      assert.doesNotMatch(steps, /undefined|NaN|[{}]/)
      if (m.q.thigh || m.q.breast) assert.match(steps, /74°C/)
      if (m.q.beef) assert.match(steps, /71°C/)
      const slot = run(`slots.indexOf(types('${id}'))`)
      assert.ok(run(`inCategory(buildMeal('${id}'),slots[${slot}])`))
    }
  }
  assert.deepEqual(counts, { b: 10, s: 6, l: 8, d: 8 })
  assert.equal(photos.size, 36)
  assert.ok(run("freshOrder.filter(id=>id[0]==='b'&&prepTime(buildMeal(id))<=20).length") >= 8)
  assert.equal(run('JSON.stringify(state)'), before)
})
test('extended pantry uses the bundled 26 Matvaretabellen fields and covers every shopping key', () => {
  const { run } = runtime(),
    rows = new Map(JSON.parse(read('foods-nb.json')).map(([, slug, n]) => [slug, n.slice(0, 26)]))
  for (const [key, ref, en, no, rate, proxy, n] of run('pantryFoods')) {
    assert.deepEqual(plain(n), rows.get(ref), key)
    assert.ok(rate > 0 && en && no)
  }
  assert.ok(
    run("Object.keys(DATA.db).every(k=>groups.filter(([,s])=>s.split(' ').includes(k)).length===1)"),
  )
})
test('four submitted dishes preserve the originals and separately counted cheese', () => {
  const { run } = runtime()
  for (const [id, kcal] of Object.entries({ d20: 759.62, l21: 1020.51, l22: 621.92, d21: 823.5 })) {
    const m = run(`composeMeal('${id}',{heat:null,size:compactSize(100,fresh.${id}.original)})`)
    const revised = run(`composeMeal('${id}',{classic:true,size:compactSize(100,fresh.${id}.original)})`)
    assert.ok(Math.abs(revised.v[0] - kcal) <= 30 && revised.v[1] >= m.v[1])
    near(m.v[0], kcal)
    assert.equal(m.q.parm, undefined)
    assert.equal(m.q.cheddar, undefined)
  }
  assert.equal(run("buildMeal('l22','skyr',{cheddar:'cheddar'}).q.cheddar"), 20)
  assert.equal(run("buildMeal('d20','skyr',{parm:'parm'}).q.parm"), 15)
  assert.match(
    run("method(composeMeal('l21',{heat:null,size:compactSize(100,fresh.l21.original)})).join(' ')"),
    /11 g sriracha, 21 g honey, 16 g soy/,
  )
  assert.equal(run("buildMeal('d21').q.olive"), 7)
})
test('leftover parser handles both languages, cooked weights and invalid or ambiguous text', () => {
  const { run } = runtime()
  for (const [s, amounts] of [
    ['120 g chicken thigh', { thigh: 120 }],
    ['0,12 kg halal kyllinglår', { thigh: 120 }],
    ['2 eggs and 150 g cooked rice', { egg: 110, cookedRice: 150 }],
    ['2 egg og 150 g kokt ris', { egg: 110, cookedRice: 150 }],
    ['80g dry rice, 10 g rice', { white: 90 }],
    ['cooked chicken thigh 115g', { cookedThigh: 115 }],
    ['100 g avocado + 50g pepper', { avocado: 100, pepper: 50 }],
  ]) {
    assert.deepEqual(plain(run('parseLeftovers(' + JSON.stringify(s) + ')')), {
      have: amounts,
      errors: [],
    })
  }
  for (const s of ['250 g unknown', '0 g thigh', 'ten eggs', '3 cooked rice', '123 kg potatoes'])
    assert.equal(run(`parseLeftovers('${s}').errors.length`), 1)
})
test('leftover previews cover all slots and cooked rice uses its own food, grams and method', () => {
  const { run } = runtime()
  const old = run('JSON.stringify(state)')
  const rows = run(`leftoverMatches({thigh:120},'${monday}')`)
  assert.equal(new Set(rows.map((row) => row.i)).size, 4)
  for (const r of rows) assert.equal(r.meal.q.thigh, 120)
  run(`const matches=leftoverMatches({egg:110,cookedRice:150},'${monday}')`)
  assert.deepEqual(plain(run('matches.slice(0,2).map(r=>r.meal.id).sort()')), ['b13', 'l7'])
  for (const row of run('matches.slice(0,2)')) {
    assert.equal(row.meal.q.cookedRice, 150)
    assert.equal(row.meal.q.egg, 110)
    assert.equal(row.meal.q.white, undefined)
    assert.equal(row.meal.q.rice, undefined)
    assert.deepEqual(plain(row.remaining), {})
  }
  assert.ok(
    run(
      "matches.slice(0,2).every(r=>method(r.meal).join(' ').includes('74°C')&&!method(r.meal).join(' ').includes('Cook the cooked'))",
    ),
  )
  assert.ok(
    run("leftoverMatches({thigh:900},'2026-12-14').every(r=>r.taken.thigh+r.remaining.thigh===900)"),
  )
  assert.equal(run('JSON.stringify(state)'), old)
})
test('leftover credits survive a backup across weeks, never reduce nutrition and follow portion edits', async () => {
  const { run } = runtime()
  run(`const w='2026-12-21',old=weekTotals(w),first=leftoverMatches({egg:110,cookedRice:150},w,0)[0]
 state.dates[w]={0:leftoverUpdate(first)};state.packs.thigh=450`)
  assert.equal(run('weekTotals(w).qty.cookedRice'), undefined)
  near(run('weekTotals(w).qty.egg'), run('old.qty.egg'))
  near(run('weekTotals(w,undefined,true).qty.egg'), run('old.qty.egg') + 110)
  near(run('day(w)[0].v[0]'), run('first.meal.v[0]'))
  assert.deepEqual(plain(run(`weekTotals('2026-12-28').qty`)), plain(run('old.qty')))
  run(
    'Object.assign(state.dates[w][0],{done:true,portionVersion:6,goals:{kcal:2000,protein:152},heat:state.heat,dairy:state.dairy,swaps:day(w)[0].map})',
  )
  const copy = await run('(async()=>decodeBackup(await encodeBackup(state)))()')
  assert.equal(copy.data.packs.thigh, 450)
  assert.deepEqual(plain(copy.data.dates['2026-12-21'][0].used), { egg: 110, cookedRice: 75 })
  assert.equal(run('first.remaining.cookedRice'), 75)
  assert.ok(run('leftoverFit(first.meal,0)'))
  run('state=readState(state);state.dates[w][0].size.grams.egg=165')
  near(run('weekTotals(w).qty.egg'), run('old.qty.egg') + 55)
  run('state.dates[w][0].size.grams.egg=55')
  near(run('weekTotals(w).qty.egg'), run('old.qty.egg'))
  run('delete state.dates[w][0]')
  assert.deepEqual(plain(run('weekTotals(w).qty')), plain(run('old.qty')))
  assert.throws(() => run("readMeal({id:'b8',done:false,used:{egg:-1}})"))
  assert.throws(() => run('readState({...state,packs:{thigh:0}})'))
})
test('pack suggestions count only net extra food, skip logged slots and keep the whole pack on the list', () => {
  const { run } = runtime()
  run(
    `const w='2026-12-07';state.dates[w]={1:{id:'l1',size:compactSize(100,{thigh:165}),swaps:{},done:false}};const pack=packBalances(w).find(p=>p.key==='thigh'),before=JSON.stringify(state),ideas=packIdeas(w,pack,'2026-12-10')`,
  )
  assert.equal(run('JSON.stringify(state)'), run('before'))
  assert.equal(run('pack.left'), 25)
  assert.equal(run('ideas[0].net'), 25)
  assert.ok(run("ideas.every(r=>r.k>'2026-12-10'&&r.k<='2026-12-13'&&leftoverFit(r.meal,r.i))"))
  assert.equal(run("packIdeas(w,pack,'2026-12-13').length"), 0)
  run('const r=ideas[0];state.dates[r.k]={[r.i]:leftoverUpdate(r)}')
  assert.equal(run('weekTotals(w).qty.thigh'), 1200)
  assert.equal(run('packBalances(w).find(p=>p.key==="thigh").left'), 0)
  run('Object.assign(state.dates[r.k][r.i],{done:true,portionVersion:4,dairy:state.dairy})')
  assert.ok(run("packIdeas(w,{...pack,left:50},'2026-12-10').every(x=>x.k!==r.k||x.i!==r.i)"))
})

test('every built-in recipe can start a custom serving without changing the catalogue', () => {
  const { run } = importRuntime()
  const saved = plain(run('DATA.r'))
  for (const id of Object.keys(reference)
    .filter((k) => k.startsWith('skyr/'))
    .map((k) => k.slice(5))) {
    const result = run(`(()=>{
     const m=buildMeal('${id}')
     imp=customDraft(m,null)
     const parts=validateImport(true)
     const compare=customCompare(imp.edit.before,parts)
     return [compare.slice(0,5).map(r=>r.after),compare.every(r=>r.diff===null||r.diff===0),readMeal(imp.edit.origin).id]
   })()`)
    result[0].forEach((v, i) =>
      v == null
        ? assert.ok(run(`partialFibre(buildMeal('${id}').q)`) && i === 4)
        : near(v, reference['skyr/' + id][i]),
    )
    assert.equal(result[1], true, id)
    assert.equal(result[2], id)
  }
  assert.deepEqual(plain(run('DATA.r')), saved)
})
test('custom swaps, grams, removal and additions use the offline rows for all 30 nutrient changes', () => {
  const { run } = importRuntime()
  run(`reviewImport=()=>{}
 imp=customDraft(buildMeal('b9'),0)
 imp.selected=2; selectFood(customFoods('onion')[0])
 imp.rows[0].grams=124.5
 imp.rows.splice(3,1)
 imp.selected=imp.rows.length;selectFood(customFoods('squash')[0])
 `)
  assert.equal(run('imp.rows[2].grams'), 65)
  assert.equal(run('imp.rows[2].food.key'), 'yellow')
  assert.ok(run('Number.isNaN(imp.rows.at(-1).grams)'))
  assert.throws(() => run('validateImport(true)'), /weight/)
  run('imp.rows.at(-1).grams=46')
  const lookup = new Map(JSON.parse(read('foods-nb.json')).map(([, ref, n]) => [ref, n]))
  const expected = (rows) =>
    Array.from({ length: 30 }, (_, i) => {
      let total = 0
      for (const { grams, food } of rows) {
        const amount = lookup.get(food.ref)[i]
        if (amount == null) return null
        total += (grams * amount) / 100
      }
      return total
    })
  const a = expected(run('imp.edit.before')),
    b = expected(run('imp.rows'))
  // Missing fields on unchanged spices cancel. Check the delta from the net
  // weight change of each actual table row, including repeated foods.
  const net = new Map()
  for (const [rows, sign] of [
    [run('imp.edit.before'), -1],
    [run('imp.rows'), 1],
  ])
    for (const { food, grams } of rows) {
      net.set(food.ref, { food, grams: (net.get(food.ref)?.grams || 0) + sign * grams })
    }
  const changes = expected([...net.values()].filter((x) => Math.abs(x.grams) > 1e-8))
  const result = run('customCompare(imp.edit.before,imp.rows)')
  assert.equal(result.length, 30)
  result.forEach(({ before, after, diff, percent }, i) => {
    if (a[i] === null || b[i] === null) {
      if (changes[i] === null) assert.equal(diff, null)
      else near(diff, changes[i])
      assert.equal(percent, null)
      return
    }
    near(before, a[i])
    near(after, b[i])
    near(diff, b[i] - a[i])
    if (a[i]) near(percent, (100 * (b[i] - a[i])) / a[i])
    else assert.equal(percent, null)
  })
  assert.ok(result.some((x) => x.diff > 0))
  assert.ok(result.some((x) => x.diff < 0))
  assert.equal(run('Object.keys(state.foods).length'), 0)
  run('resetCustom()')
  assert.deepEqual(plain(run('imp.rows')), plain(run('imp.edit.before')))
  assert.deepEqual(plain(run("buildMeal('b9').q")), plain(run('originalServing(imp.edit.origin).q')))
})
test('fit meets both slot targets or declines an impossible combination, with no implicit save', () => {
  const { run } = importRuntime()
  run(
    `const foods=[{food:productFor('breast'),grams:85},{food:productFor('white'),grams:120},{food:productFor('oil'),grams:3}]`,
  )
  for (let slot = 0; slot < 4; slot++) {
    const ranges = run('slotRanges[' + slot + ']')
    const fit = run('fitServing(foods,' + slot + ')')
    assert.ok(fit)
    const sum = (i) => fit.reduce((acc, r) => acc + (r.grams * r.food.n[i]) / 100, 0)
    assert.ok(sum(0) >= ranges[0] && sum(0) <= ranges[1])
    assert.ok(sum(1) >= ranges[2])
    assert.equal(fit[2].grams, 3)
  }
  assert.equal(run('fitServing([foods[1]],0)'), null)
  assert.equal(run('foods[0].grams'), 85)
  assert.equal(run('Object.keys(state.imports).length'), 0)
})
test('editing enforces halal, dairy and gram checks even when automatic fitting merges duplicate rows', () => {
  const { run } = importRuntime()
  run(`reviewImport=()=>{};imp=customDraft(buildMeal('b9'),0)
 const addFood=(query,g)=>{imp.selected=imp.rows.length;selectFood(customFoods(query)[0]);imp.rows.at(-1).grams=g}
 addFood('chicken',85);fitCustom()`)
  assert.throws(() => run('validateImport(true)'), /halal/)
  run("addFood('melk',100);imp.meat=true")
  assert.throws(() => run('validateImport(true)'), /lactose-free/)
  run('imp.dairy=true;validateImport(true)')
  assert.match(run("productIssues(customFoods('pork')[0])"), /halal/)
  assert.equal(run("foodFlags('Tomato sauce').meat"), false)
  assert.equal(run("foodFlags('Hvitvin, musserende').reject"), true)
  assert.equal(run("foodFlags('Bogskinke, hermetisk').reject"), true)
  assert.equal(run("ruleChecks([{food:customFoods('skyr')[0]}]).dairy"), false)
  run('imp.rows[0].estimated=true')
  assert.throws(() => run('validateImport(true)'), /actual grams/)
})
test('today-only updates shopping, day and weekly totals and respects existing food and logs', async () => {
  const { run } = importRuntime()
  run(`const k='2026-12-14'
 state.dates[k]={0:{id:'b9',swaps:{},done:false,used:{thigh:70}},1:{id:'l1',swaps:buildMeal('l1').map,done:true,portionVersion:4}}
 const previous=day(k),previousShop=weekTotals(k).qty,weekly=nutritionStats(k,true),daily=nutritionStats(k)
 imp=customDraft(previous[0],0)
 imp.rows[2]={food:customFoods('onion')[0],grams:63}
 imp.rows[0].grams=123
 const id=commitCustom(true,k)
 loadLocal()
 `)
  const before = run('previous[0]'),
    after = run('day(k)[0]')
  assert.equal(run('day(k)[0].id===id&&state.imports[id].once'), true)
  assert.equal(run('libraryCopies().includes(id)'), false)
  assert.equal(run("recipeList({group:'My versions'}).length"), 0)
  assert.deepEqual(plain(run('day(k).slice(1)')), plain(run('previous.slice(1)')))
  assert.deepEqual(plain(run('daily.logged')), plain(run('nutritionStats(k).logged')))
  near(run('weekTotals(k).qty.thigh'), run('previousShop.thigh') + 28)
  near(run('weekTotals(k).qty.spinach||0'), run('previousShop.spinach') - 65)
  near(run('weekTotals(k).qty.yellow'), (run('previousShop.yellow') || 0) + 63)
  const updated = run('nutritionStats(k,true)'),
    was = run('weekly'),
    current = run('nutritionStats(k)')
  const today = run('daily')
  after.v.forEach((v, i) => {
    near(updated.plan[i], was.plan[i] + (v - before.v[i]) / 7)
    near(current.plan[i], today.plan[i] + v - before.v[i])
  })
  const changes = run('customCompare(imp.edit.before,imp.rows)')
  for (let i = 0; i < 20; i++) {
    near(
      run(`microData(nutritionStats(k,true).p,${i},7).total-microData(weekly.p,${i},7).total`),
      changes[5 + i].diff / 7,
    )
  }
  const copy = await run('encodeBackup(state).then(decodeBackup)')
  assert.equal(copy.data.imports[after.id].origin.id, 'b9')
  run('imp=customDraft(day(k)[1],1)')
  assert.throws(() => run('commitCustom(true,k)'), /logged/)
  assert.equal(run('day(k)[1].done'), true)
})
test('saved versions of imports can be edited repeatedly, backed up and reset to the source', async () => {
  const { run } = importRuntime()
  run(`const k='2026-12-14',base=importKey('r')
 state.imports[base]={name:'Original',kind:'Lunch',minutes:18,steps:['Stir.'],parts:{egg:110,white:60},estimated:[]}
 state.likes=[base];state.lowSun=true;installBook()
 const start=day(k)
 imp=customDraft(buildMeal(base),1)
 imp.rows[1].grams=88;imp.title='Bigger portion'
 const mine=commitCustom(false,k)
 imp=customDraft(buildMeal(mine),1)
 imp.rows.push({food:customFoods('squash')[0],grams:90})
 const newer=commitCustom(false,k)
 loadLocal()`)
  assert.deepEqual(plain(run('day(k)')), plain(run('start')))
  assert.equal(run("recipeList({group:'My versions'}).length"), 2)
  assert.equal(run("recipeList({group:'Imported'}).length"), 1)
  assert.equal(run('state.imports[newer].origin.id===base'), true)
  assert.equal(run('buildMeal(mine).q.white'), 88)
  assert.equal(run('buildMeal(base).q.white'), 60)
  assert.equal(run('state.likes[0]===base&&state.lowSun'), true)
  await run('encodeBackup(state).then(decodeBackup).then(x=>{state=x.data; installBook()})')
  assert.deepEqual(plain(run('originalServing(state.imports[newer].origin).q')), { egg: 110, white: 60 })
  assert.throws(() =>
    run('const bad=JSON.parse(JSON.stringify(state));bad.imports[mine].origin.id=mine;readState(bad)'),
  )
})
test('custom label data excludes undeclared micros and keeps the grocery key. A failed save rolls back', () => {
  const { run, localStorage } = importRuntime()
  run(`const k='2026-12-14'
 state.dates[k]={2:{id:'s6',done:false,swaps:{}}}
 const q=weekTotals(k).qty
 imp=customDraft(day(k)[2],2)
 const milkRow=imp.rows.find(r=>r.food.ref==='milk')
 imp.rows.find(r=>r.food.key==='banana').grams+=20`)
  assert.equal(run('customCompare(imp.edit.before,imp.rows)[5].before'), null)
  near(run('customCompare(imp.edit.before,imp.rows)[5].diff'), run('DATA.micros.banana[0]/5'))
  run(`milkRow.grams+=25
 commitCustom(true,k)`)
  assert.equal(run('milkRow.food.n[5]'), null)
  assert.equal(run('customCompare(imp.edit.before,imp.rows)[5].diff'), null)
  near(run('weekTotals(k).qty.milk'), run('q.milk') + 25)
  localStorage.setItem = () => {
    throw Error('quota')
  }
  const old = plain(run('state'))
  run(`imp=customDraft(buildMeal('b9'),0);imp.rows.push({food:customFoods('squash')[0],grams:65})`)
  assert.throws(() => run('commitCustom(true,k)'), /Could not save/)
  assert.deepEqual(plain(run('state')), old)
  assert.equal(run('libraryCopies().length'), 0)
})

test('archived v23 servings of all 81 recipes keep the pre-seasoning calorie and protein bounds at every heat and both dairy choices', () => {
  const { run } = runtime()
  assert.equal(Object.keys(baseline).length, 162)
  for (const [key, prev] of Object.entries(baseline)) {
    const [dairy, id] = key.split('/')
    const results = run(`heatLevels.map(heat=>{
     const id='${id}',m=composeMeal(id,{classic:true,heat,dairy:'${dairy}'})
     return {heat,v:m.v,check:calculate(m.q),fit:!fresh[id]||leftoverFit(m,slots.indexOf(types(id))),panel:tastePanel(m),steps:method(m).join(' '),chilli:Object.entries(m.q).filter(([k])=>heatKey(k))}
   })`)
    let last = {}
    for (const { heat, v, check, fit, panel, steps, chilli } of results) {
      const info = key + ' ' + heat
      assert.ok(Math.abs(v[0] - prev[0]) <= 30 + 1e-9, info + ' kcal')
      assert.ok(v[1] >= prev[1] - 1e-9, info + ' protein')
      assert.ok(fit, info + ' slot')
      v.forEach((x, i) => near(x, check[i]))
      assert.match(panel, /\d+(?:\.\d+)? g added salt/, info)
      assert.doesNotMatch(steps, /undefined|NaN|~/, info)
      for (const [k, g] of chilli) assert.ok(g > (last[k] || 0), info + ' ' + k)
      last = Object.fromEntries(chilli)
    }
    if (!Object.keys(last).length) assert.deepEqual(results[0].v, results[3].v, key)
  }
})
test('heat changes measured sauce, shopping and nutrition and leaves past logs intact across restore', async () => {
  const { run } = runtime()
  assert.equal(run('state.heat'), 'hot')
  run(`const k='2026-12-14', original=weekTotals(k).qty.cayenne
 state.dates[k]={1:{id:'l1',swaps:buildMeal('l1').map,done:true,dairy:'skyr',portionVersion:4},3:{id:'l21',done:true,portionVersion:4,dairy:'skyr',swaps:buildMeal('l21').map,heat:'hot'}}
 state.heat='mild';state.cupboard.cayenne=true;save();loadLocal()`)
  const restored = await run('encodeBackup(state).then(decodeBackup)')
  assert.equal(restored.data.cupboard.cayenne, true)
  assert.equal(restored.data.heat, 'mild')
  assert.equal(restored.data.dates[monday][3].heat, 'hot')
  assert.equal(run('day(k)[1].flavour'), undefined)
  run('day(k)[1].v').forEach((n, i) => near(n, baseline['skyr/l1'][i]))
  run('day(k)[3].v').forEach((n, i) => near(n, archived['skyr/l21'][i]))
  assert.equal(run('day(k)[3].q.hotSauce'), 10)
  assert.equal(run("buildMeal('l21').q.hotSauce"), 2)
  assert.equal(run('DATA.micros.hotSauce[19]'), 3880)
  assert.match(run("tastePanel(buildMeal('l21'))"), /alcohol-free/)
  assert.ok(run('weekTotals(k).qty.cayenne<original'))
  assert.throws(() => run("readState({...state,heat:'unknown'})"))
  assert.throws(() => run('readState({...state,cupboard:{unknown:true}})'))
})
test('existing personal versions gain seasoning without changing their stored recipes or undoing omissions', () => {
  const { run } = runtime()
  const results = run(`(()=>{
 const copies=[]
 for(const id of ids.filter(k=>k!=='plate')){
   const m=composeMeal(id,{heat:null}),key=importKey('r')
   if(id==='b9')delete m.q.spinach
   state.imports[key]={name:m.name,kind:slots.includes(types(id))?types(id):'Lunch',minutes:20,parts:m.q,estimated:[],steps:baseMethod(m),origin:recipeOrigin(m),once:false}
   copies.push({id,key,v:calculate(m.q)})
 }
 installBook()
 const before=JSON.stringify(state.imports)
 const failures=[]
 for(const {id,key,v} of copies)for(const heat of heatLevels){
   const m=composeMeal(key,{heat})
   if(!m.flavour||Math.abs(m.v[0]-v[0])>30||m.v[1]<v[1]-1e-9||id==='b9'&&m.q.spinach||!method(m).length)failures.push([id,heat])
 }
 return [copies.length,JSON.stringify(state.imports)===before,failures]
 })()`)
  assert.deepEqual(plain(results), [81, true, []])
})
test('saving a newly seasoned version captures the selected grams once, even after repeated editing', () => {
  const { run } = importRuntime()
  run(`const k='2026-12-14', meal=buildMeal('d4')
 imp=customDraft(meal,3)
 const mine=commitCustom(false,k)
 loadLocal()`)
  assert.equal(run('state.imports[mine].seasonAt'), 'hot')
  assert.deepEqual(plain(run('buildMeal(mine).q')), plain(run('meal.q')))
  run(
    "state.heat='mild';imp=customDraft(buildMeal(mine),3);const second=commitCustom(false,k);loadLocal()",
  )
  assert.deepEqual(plain(run('buildMeal(second).q')), plain(run('buildMeal(mine).q')))
  assert.ok(run('buildMeal(second).q.cayenne<meal.q.cayenne'))
  assert.equal(run('buildMeal(second).q.salt'), run('meal.q.salt'))
})

test('every seasoned recipe can be saved, reloaded and opened with the same measured ingredients', () => {
  const { run } = importRuntime()
  const result = run(`(()=>{
 const originals=[]
 for(const id of ids.filter(k=>k!=='plate')){
   const m=buildMeal(id)
   imp=customDraft(m,slots.indexOf(types(id)))
   const mine=commitCustom(false,'2026-12-14')
   originals.push([mine,m.v])
 }
 loadLocal()
 return [libraryCopies().length,originals.filter(([id,v])=>buildMeal(id).v.some((n,i)=>Math.abs(n-v[i])>1e-7))]
 })()`)
  assert.deepEqual(plain(result), [81, []])
})
test('a swap preview and a small portion apply heat exactly once, including the sriracha and the crust', () => {
  const { run } = runtime()
  for (const heat of ['mild', 'medium', 'hot', 'extra hot']) {
    run(`state.heat='${heat}'`)
    const swapped = run(`changedFood(buildMeal('l21'),'thigh','breast')`)
    assert.deepEqual(plain(swapped.q), plain(run(`buildMeal('l21','skyr',{thigh:'breast'}).q`)))
    const small = run("composeMeal('l21',{size:compactSize(25)})")
    assert.equal(small.q.salt, 0.1)
    assert.ok(small.q.cayenne > 0)
    assert.ok(small.q.hotSauce > 0)
  }
})

test('recipe copy includes the full current serving, every ingredient and every method step', () => {
  const { run } = runtime()
  const results = run(`ids.map(id=>{
    const m=buildMeal(id)
    return { name:m.name, text:recipeText(m), ingredients:Object.entries(m.q).map(([k,g])=>g+' g '+label(k)), steps:method(m) }
  })`)
  for (const { name, text, ingredients, steps } of results) {
    assert.ok(text.startsWith(name + '\n1 serving · '), name)
    assert.match(text, /kcal · \d+ g protein · \d+ g carbs · \d+ g fat · /)
    const [intro, body] = text.split('\n\nIngredients\n')
    assert.ok(intro.includes('g added salt'))
    const [list, method] = body.split('\n\nMethod\n')
    for (const ingredient of ingredients)
      assert.ok(list.split('\n').includes(ingredient), name + ' ' + ingredient)
    assert.equal(method, steps.map((s, i) => i + 1 + '. ' + s).join('\n'))
    assert.doesNotMatch(text, /undefined|NaN|<button|data-a=|&amp;/)
  }
})
test('copy reflects portions, spice preference, swaps, optional extras and pre-workout splits', () => {
  const { run } = runtime()
  const revised = run(
    `recipeText(composeMeal('l1',{heat:'extra hot',swaps:{thigh:'breast'},size:compactSize(125,{rice:60.5})}))`,
  )
  assert.match(revised, /125% · adjusted/)
  assert.match(revised, /237.5 g Chicken breast/)
  assert.match(revised, /60.5 g White jasmine rice, dry/)
  assert.match(revised, /Extra hot/)
  assert.match(revised, /1.9 g Ground cayenne/)
  assert.doesNotMatch(revised, /Chicken thighs/)
  assert.doesNotMatch(run("recipeText(buildMeal('d20'))"), /Parmesan-style/)
  assert.match(
    run("recipeText(buildMeal('d20','skyr',{parm:'parm'}))"),
    /15 g Halal lactose-free Parmesan-style cheese/,
  )
  assert.match(
    run("recipeText(composeMeal('d20',{size:compactSize(150)}))"),
    /90 g reserved pasta water/,
  )
  assert.match(run("recipeText(composeMeal('d21',{size:compactSize(150)}))"), /3 g cinnamon stick/)
  assert.match(
    run("recipeText(buildMeal('s7'))"),
    /Before training — 120 g banana.*\nAfter training — 25 g wholegrain bread/,
  )
  assert.match(run("recipeText(buildMeal('l21'))"), /fibre \(partial\)/)
})
test('copy preserves plain text in imports and personal versions without changing the saved data', () => {
  const { run } = importRuntime()
  run(`const id=importKey('r')
 state.imports[id]={name:'Lemon & oats',kind:'Breakfast',minutes:5,parts:{oats:70,lemon:8},estimated:['lemon'],steps:['Mix oats & lemon.',"Don't overmix."]}
 installBook()
 const original=JSON.stringify(state)`)
  const text = run('recipeText(buildMeal(id))')
  assert.match(text, /^Lemon & oats\n/)
  assert.match(text, /Estimated quantities for Lemon juice/)
  assert.ok(text.endsWith("1. Mix oats & lemon.\n2. Don't overmix."))
  assert.equal(run('JSON.stringify(state)===original'), true)
  run(`imp=customDraft(buildMeal('d4'),3)
 imp.rows=imp.rows.filter(r=>r.food.key!=='spinach')
 imp.steps="Sear & stir.\\nDon't scorch the garlic."
 const mine=commitCustom(false,'2026-12-14')`)
  const copied = run('recipeText(buildMeal(mine))')
  assert.doesNotMatch(copied, /spinach|&amp;|&#39;/i)
  assert.ok(copied.endsWith("1. Sear & stir.\n2. Don't scorch the garlic."))
})

test('cookbook has 81 complete component lists, reconciled servings, usable methods and checked temperatures', () => {
  const { run } = runtime()
  assert.deepEqual(
    plain(run('Object.keys(cookbook).sort()')),
    plain(run("ids.filter(id=>id!=='plate').sort()")),
  )
  const errors = run(`(()=>{
  const errors=[]
  for(const id of Object.keys(cookbook)) for(const dairy of ['skyr','yog'])for(const heat of heatLevels){
    const m=composeMeal(id,{dairy,heat}),unit=[id,dairy,heat].join('/'),q={},text=recipeText(m)
    const fail=message=>errors.push(unit+' '+message)
    for (const [title,rows] of ingredientSections(m)){
      if (!title)fail('group')
      for(const {k,g} of rows){
        if(k==='none')continue
        if(!Number.isFinite(g)||g<=0||!baseRates[k])fail('invalid amount or cost '+k)
        addQty(q,{[k]:g})
      }
    }
    if(Object.keys(q).length!==Object.keys(m.q).length||Object.keys(q).some(k=>q[k]!==m.q[k]))fail('totals')
    if(!m.price||Math.abs(m.price-cost(q))>1e-6)fail('cost')
    if(!cookTip(m)||!cookbook[id].minutes||method(m).length<2||/undefined|NaN|[{}]|^!|teaspoon|tablespoon/m.test(text))fail('method')
    if((q.breast||q.thigh)&&!text.includes('74°C'))fail('chicken')
    if(q.salmon&&!text.includes(id==='d18'?'71°C':'63°C'))fail('fish')
    if(q.beef&&!text.includes('71°C'))fail('beef')
    if(fresh[id]&&!leftoverFit(m,slots.indexOf(types(id))))fail('slot')
    if(['cod','prawn','shrimp','cottage','tuna','wine','mirin'].some(k=>q[k]))fail('avoid')
    if((q.blue||q.berry)&&!text.includes('1 minute'))fail('berries')
    if(['b1','b2','b3','b5','b6','b16','b17','quick','s2','s3','s4','s5','s6','s7','s8','s9','s10','s11','s12','s13','s14','s16','s18','s20'].includes(id)
      &&(q.salt||q.garlic||Object.keys(q).some(heatKey)))fail('sweet dish')
  }
  return errors
 })()`)
  assert.deepEqual(plain(errors), [])
})
test('heat and method respond to the actual sauce, cooking fat and substitutions', () => {
  const { run } = runtime()
  const levels = run(
    `Object.keys(cookbook).map(id=>heatLevels.map(heat=>Object.entries(composeMeal(id,{heat}).q).reduce((n,[k,g])=>n+(heatKey(k)?g:0),0)))`,
  )
  for (const amounts of levels) {
    for (let i = 1; i < 4; i++) assert.ok(amounts[i] >= amounts[i - 1])
    if (amounts[0]) assert.ok(amounts[3] > amounts[0])
  }
  assert.ok(run("!buildMeal('b16').q.peanut && buildMeal('b16').q.butter"))
  assert.doesNotMatch(run("recipeText(buildMeal('b16'))"), /peanut/i)
  assert.match(run("recipeText(buildMeal('b16','skyr',{peanut:'peanut'}))"), /10 g Peanut butter/i)
  assert.match(run("method(buildMeal('b16')).join(' ')"), /3–5 seconds per side/)
  assert.doesNotMatch(run("method(buildMeal('b4','skyr',{garlic:'none'})).join(' ')"), /garlic/)
  assert.equal(run("buildMeal('s2').q.milk"), undefined)
  assert.equal(run("buildMeal('s2','skyr',{milk:'milk'}).q.milk"), 300)
  for (let id of ['d4', 'd11']) {
    assert.equal(run(`buildMeal('${id}').q.cream`), 40)
    assert.match(run(`method(buildMeal('${id}','skyr',{yog:'skyr'})).join(' ')`), /Do not reboil/)
  }
  assert.match(run("method(buildMeal('d11','skyr',{salmon:'thigh'})).join(' ')"), /74°C/)
  assert.doesNotMatch(run("method(buildMeal('l7','skyr',{egg:'none'})).join(' ')"), /egg/)
})
test('prior recipe logs retain all archived values and new portions lock after a reload', async () => {
  const { run } = runtime()
  for (const [key, values] of Object.entries(archived)) {
    const [dairy, id] = key.split('/')
    const v = run(`(()=>{const m=composeMeal('${id}',{classic:true,dairy:'${dairy}'})
    state.dates['${monday}']={0:{id:m.id,swaps:m.map,dairy:m.dairy,done:true,heat:'hot',portionVersion:4}}
    const stored=day('${monday}')[0]
    return [...stored.v,...microLabels.map((_,i)=>microData(stored.q,i).total)]})()`)
    values.forEach((x, i) => near(x, v[i]))
  }
  run(`const modern=['b16','d4','s2','l21'].map(id=>composeMeal(id,{heat:'medium',size:compactSize(125)}))
 state.dates['${monday}']=modern.map(m=>({id:m.id,done:true,swaps:m.map,size:m.size,portionVersion:5,heat:'medium',dairy:m.dairy})).reduce((a,b,i)=>({...a,[i]:b}),{})
 state.dairy='yog';state.heat='extra hot'`)
  await run('encodeBackup(state).then(decodeBackup).then(r=>state=r.data)')
  assert.deepEqual(plain(run(`day('${monday}').map(m=>m.q)`)), plain(run('modern.map(m=>m.q)')))
})
test('personal cooking notes use local food weights, protect authored text and skip removed ingredients', () => {
  const { run } = importRuntime()
  run(`const original=buildMeal('b9');imp=customDraft(original,0)
 imp.rows=imp.rows.filter(r=>r.food.key!=='spinach')
 imp.steps='My method. Cook the spinach first.'
 const edited=commitCustom(false,'${monday}')
 imp=customDraft(buildMeal('b16'),0)
 imp.rows.find(r=>r.food.key==='bread').grams=45
 const toast=commitCustom(false,'${monday}')
 const beforeBook=JSON.stringify(state.imports)`)
  const panel = run("personalTips(buildMeal(edited)).join(' ')")
  assert.match(panel, /Skip those parts/)
  assert.match(panel, /narrow strip/)
  assert.match(run('recipeText(buildMeal(edited))'), /My method/)
  assert.equal(run('buildMeal(edited).q.spinach'), undefined)
  assert.match(run("personalTips(buildMeal(toast)).join(' ')"), /25 g milk/)
  assert.equal(run('JSON.stringify(state.imports)'), run('beforeBook'))
})

test('manual replacements preserve the recipe, portion and check-off for every slot', () => {
  const { run } = runtime()
  run(`const k='${monday}', data={name:"Kebab at a friend's",v:[587,35.5,null,0,null]}
 state.dates[k]={1:{id:'l11',done:true,size:{pct:125,grams:{}},portionVersion:5,swaps:{},heat:'hot'}}`)
  const original = plain(run('day(k)'))
  const baseline = plain(run('state.dates'))
  const goal = run('sum(day(k))[1]')
  for (let i = 0; i < 4; i++) run(`putManual(k,${i},data)`)
  assert.equal(run('day(k).every(m=>m.manual && m.done)'), true)
  assert.deepEqual(plain(run('nutritionStats(k).logged')), [2348, 142, 0, 0, 0])
  assert.equal(run('remainingNutrition(k).kcal'), -148)
  near(run('remainingNutrition(k).protein'), goal - 142)
  assert.equal(run('reviewWindow(k).intervals[1].avg'), 2348)
  assert.throws(() => run('putManual(k,1,data)'))
  run(`const updated=putManual(k,1,{name:'Correction',v:[625,39,71,18,3]}, {key:day(k)[1].entry.key})`)
  assert.equal(run('manualFor(k).length'), 4)
  assert.equal(run('nutritionStats(k).logged[0]'), 2386)
  assert.equal(run('nutritionStats(k).logged[4]'), 3)
  assert.deepEqual(plain(run('state.dates')), baseline)
  run('for(const e of manualFor(k))deleteManual(k,e.key)')
  assert.deepEqual(plain(run('day(k)')), original)
  assert.equal(run('manualFor(k).length'), 0)
  assert.equal(run('reviewWindow(k).intervals[1].avg'), null)
})
test('extras, quick items and old snacks count exactly once in daily, weekly and progress totals', () => {
  const { run } = runtime()
  run(`const k='${monday}', data={name:'Biryani',v:[510,28,74,11,1.5]}
 state.extraFood[k]='toast'
 const initial=nutritionStats(k),before=nutritionStats(k,true),goal=remainingNutrition(k).proteinGoal
 const item=putManual(k,1,data,{extra:true,quick:true})
 const also=putManual(k,1,state.quickItems[0],{extra:true})`)
  assert.equal(run('planned(k).length'), 7)
  assert.equal(run('planned(k)[4].id'), 'fuel')
  assert.equal(run('day(k)[1].done'), false)
  assert.equal(run('state.quickItems.length'), 1)
  assert.equal(run('item.key!==also.key && also.key!==state.quickItems[0].key'), true)
  for (let i = 0; i < 5; i++) {
    near(run(`nutritionStats(k).plan[${i}]-initial.plan[${i}]`), run(`2*data.v[${i}]`))
    near(run(`nutritionStats(k,true).logged[${i}]-before.logged[${i}]`), run(`2*data.v[${i}]/7`))
  }
  near(run('remainingNutrition(k).protein'), run('goal-initial.logged[1]-56'))
  run('putManual(k,1,{name:"New",v:[400,30,null,null,null]},{key:item.key,extra:false})')
  near(run('nutritionStats(k).plan[0]'), run('initial.plan[0]-initial.items[1].v[0]+910'))
  near(run('nutritionStats(k,true).plan[1]'), run('before.plan[1]+(58-initial.items[1].v[1])/7'))
  assert.equal(run('state.quickItems[0].name'), 'Biryani')
  assert.equal(run('day(k)[1].done'), true)
  run('deleteManual(k,also.key)')
  assert.equal(run('extraMeals(k).length'), 0)
  assert.equal(run('state.quickItems[0].v[0]'), 510)
})
test('micro coverage excludes manual days, including extras, without discarding calories or inventing zeros', () => {
  const { run } = runtime()
  run(`const k='${monday}', t=shift(k,1), data={name:'',v:[540,32,null,null,null]}
 const add=putManual(k,0,data,{extra:true})
 const single=nutritionStats(k), weekly=nutritionStats(k,true)`)
  assert.equal(run('single.logMicroDiv'), 0)
  assert.equal(run('goalRows(single,false).every(row=>row.value.empty&&!row.met)'), true)
  assert.equal(run('weekly.microDiv'), 6)
  assert.equal(run('weekly.logMicroDiv'), 0)
  run(`state.dates[t]={1:{id:'l11',done:true,swaps:{},portionVersion:5}}
 const other=nutritionStats(t),w=nutritionStats(k,true)`)
  assert.equal(run('w.logMicroDiv'), 1)
  near(run('goalRows(w,false)[0].value.total'), run('goalRows(other,false)[0].value.total'))
  near(
    run('goalRows(w,true)[2].value.total'),
    run('w.days.slice(1).reduce((n,d)=>n+goalRows(nutritionStats(d.key),true)[2].value.total,0)/6'),
  )
  near(run('projectWeek(day(t)[2],2,t).microDiv'), 6)
  run('for(let i=1;i<7;i++)putManual(shift(k,i),0,data,{extra:true})')
  assert.equal(run('nutritionStats(k,true).microDiv'), 0)
  assert.equal(
    run('goalRows(nutritionStats(k,true),true).every(r=>r.value.empty&&Number.isFinite(r.value.total))'),
    true,
  )
  assert.match(run('mineralPanel(nutritionStats(k,true),true)'), /Not tracked/)
  assert.doesNotMatch(run('mineralPanel(nutritionStats(k,true),true)'), /0 of 19/)
  near(run('nutritionStats(k,true).logged[0]'), run('540+other.logged[0]/7'))
})
test('shopping keeps purchases by default, deducts only unchecked amounts on request and restores on delete', () => {
  const { run } = runtime()
  run(`const k='${monday}', data={name:'Cafe',v:[710,40,null,null,0]}
 const q=day(k)[1].q, start=weekTotals(k).qty
 state.basket[k]={white:true}
 const m=putManual(k,1,data)`)
  assert.deepEqual(plain(run('weekTotals(k).qty')), plain(run('start')))
  near(run('weekTotals(k,undefined,true).qty.white'), run('start.white-q.white'))
  run('putManual(k,1,data,{key:m.key,removeUnbought:true})')
  near(run('weekTotals(k).qty.white'), run('start.white'))
  near(run('weekTotals(k).qty.thigh'), run('start.thigh-q.thigh'))
  run('state.basket[k].thigh=true;putManual(k,1,data,{key:m.key,removeUnbought:true})')
  near(run('weekTotals(k).qty.thigh'), run('start.thigh-q.thigh'))
  run('deleteManual(k,m.key)')
  assert.deepEqual(plain(run('weekTotals(k).qty')), plain(run('start')))
  assert.equal(run('state.basket[k].white'), true)
})
test('manual food, quick items and purchases survive reload and verified backups, older data is untouched', async () => {
  const { run } = runtime()
  run(`const k='${monday}', data={name:'<b>Mezze</b>',v:[333,23.2,0,null,null]}
 const older=defaults();delete older.manual;delete older.quickItems
 state=readState(older)
 state.entries[k]={weight:80,waist:85}
 state.basket[k]={white:true}
 const m=putManual(k,1,data,{quick:true,removeUnbought:true})
 putManual(k,1,state.quickItems[0],{extra:true})`)
  assert.match(run('day(k)[1].name'), /^&lt;b&gt;/)
  assert.equal(run('save()'), true)
  const raw = await run('encodeBackup(state)')
  const expected = plain(run('[state.manual,state.quickItems,state.entries]'))
  run('state=defaults();loadLocal()')
  assert.deepEqual(plain(run('[state.manual,state.quickItems,state.entries]')), expected)
  const copy = await run(`decodeBackup(${JSON.stringify(raw)})`)
  assert.deepEqual(plain([copy.data.manual, copy.data.quickItems, copy.data.entries]), expected)
  assert.ok(copy.data.manual[monday][0].kept.includes('white'))
  for (const corrupt of [
    'x.slot=4',
    'x.v[0]=null',
    'x.v[1]=-10',
    'x.v[2]="0"',
    'x.v.pop()',
    'bad.manual[k].push({...x,key:importKey("m")})',
    'x.kept=[42]',
    'bad.quickItems[0].key=x.key',
  ]) {
    assert.throws(() =>
      run(
        `{const bad=JSON.parse(JSON.stringify(state));const x=bad.manual[k][0];${corrupt};readState(bad)}`,
      ),
    )
  }
})
test('blank optional macros are distinct from zero, decimal commas work, and changing training leaves a manual snack intact', () => {
  const { run } = runtime()
  for (const s of [
    'manualNumber("",0)',
    'manualNumber(" ",1)',
    'manualNumber("-1",3)',
    'manualNumber("1.2.3",1)',
  ])
    assert.throws(() => run(s))
  assert.equal(run('manualNumber("0",3)'), 0)
  assert.equal(run('manualNumber("",3)'), null)
  assert.equal(run('manualNumber("17,6",1)'), 17.6)
  run(`const k='${monday}', m=putManual(k,2,{name:'',v:[330,22,0,null,null]})`)
  assert.equal(run('manualAmount(planned(k).filter(x=>x.done),3,0)'), 'Not entered')
  assert.equal(run('manualAmount(planned(k).filter(x=>x.done),2,0)'), '0 g')
  assert.equal(run('fuelStateFor(k,"17:00",day(k)[0]).slot.id'), undefined)
  assert.equal(run('day(k)[2].entry.key'), run('m.key'))
})

const newWeek = '2026-12-21'
test('all seven days meet the new goals with either dairy and every spice setting', () => {
  const { run } = runtime(newWeek)
  assert.deepEqual(plain(run('slots.map((_,i)=>slotGoal(i).kcal)')), [480, 600, 300, 620])
  assert.equal(run('slots.reduce((p,_,i)=>p+slotGoal(i).protein,0)'), 152)
  for (const heat of run('heatLevels'))
    for (const dairy of ['skyr', 'yog']) {
      run(`state.heat='${heat}';state.dairy='${dairy}'`)
      const days = run('Array.from({length:7},(_,i)=>sum(day(shift(sel,i))))')
      for (const [i, [cal, protein]] of days.entries()) {
        assert.ok(Math.abs(cal - 2000) <= 15, [heat, dairy, i, cal].join('/'))
        assert.ok(protein >= 152, [heat, dairy, i, protein].join('/'))
      }
      const mean = run('nutritionStats(sel,true).plan')
      mean.forEach((v, i) => near(v, days.reduce((n, d) => n + d[i], 0) / 7))
      assert.ok(mean[1] >= 152)
      assert.deepEqual(
        plain(run('weekTotals(sel).qty')),
        plain(
          run(
            '(()=>{const q={};for(let i=0;i<7;i++)for(const m of day(shift(sel,i)))addQty(q,shoppingKeys(m));return q})()',
          ),
        ),
      )
    }
  assert.equal(run('day(shift(sel,1))[1].id'), 'b7')
  assert.ok(Math.abs(run('day(shift(sel,1))[1].v[0]') - 600) <= 15)
  assert.ok(Math.abs(run("buildMeal('b7').v[0]") - 480) <= 15)
})
test('all 81 standard servings fit the new calorie split, keeping protein portions and seasoning', () => {
  const { run } = runtime(newWeek)
  assert.equal(run('Object.keys(cookbook).length'), 81)
  const errors = run(`(()=>{
 const errors=[]
 for(const heat of heatLevels)for(const dairy of ['skyr','yog'])for(const id of Object.keys(cookbook)){
 const m=composeMeal(id,{heat,dairy}),raw=standardMeal(id,{heat,dairy})
 const check=(ok,msg)=>{if(!ok)errors.push([heat,dairy,id,msg].join('/'))}
 check(Math.abs(m.v[0]-slotGoal(m.slot).kcal)<=15,'kcal '+m.v[0])
 for(const [k,g] of Object.entries(raw.q)){
  if(mainProteins.has(k)||['skyr','yog','egg','milk','milkSoy'].includes(k)) check(m.q[k]>=g,k)
  if(heatKey(k)||k==='salt')check(m.q[k]===g,k)
 }
 const q={}
 for(const [,items] of ingredientSections(m))for(const {k,g} of items)if(k!=='none')addQty(q,{[k]:g})
 check(calculate(q).every((x,i)=>Math.abs(x-m.v[i])<1e-6),'nutrition')
 check(Math.abs(m.price-cost(q))<1e-6,'price')
 }
 return errors
 })()`)
  assert.deepEqual(plain(errors), [])
})
test('dated goals resize the plan and shopping while keeping meal check-offs and manual food through restore', async () => {
  const { run } = runtime(newWeek)
  run(`const k=sel,m=day(k)[1],oldShop=weekTotals(k).qty
 state.dates[k]={1:{id:m.id,swaps:m.map,done:true,heat:state.heat,dairy:m.dairy,portionVersion:6,goals:{kcal:2000,protein:152}}}
 putManual(k,2,{name:'Dinner out',v:[420,22,null,null,null]},{extra:true,quick:true})
 setTargets(sel,2200,152)`)
  assert.equal(run('state.protein'), 152)
  assert.equal(run('day(k)[1].q.white'), 46)
  assert.ok(run('weekTotals(k).qty.white>oldShop.white'))
  assert.equal(run('targetAt(shift(k,-1)).kcal'), 2000)
  assert.equal(run('targetAt("2026-12-18").kcal'), 2200)
  run('setTargets(sel,2200,155)')
  assert.equal(run('state.targets.length'), 2)
  assert.equal(run('remainingNutrition(k).proteinGoal'), 155)
  near(run('remainingNutrition(k).protein'), 155 - 22 - run('m.v[1]'))
  near(run('remainingNutrition(k).kcal'), 2200 - 420 - run('m.v[0]'))
  run("setTargets('2026-12-23',2000,152)")
  assert.deepEqual(plain(run('weekTarget(k,true)')), { kcal: 2057, protein: 153 })
  const restored = await run('(async()=> (await decodeBackup(await encodeBackup(state))).data)()')
  assert.deepEqual(plain(restored.targets), plain(run('state.targets')))
  assert.deepEqual(plain(restored.manual), plain(run('state.manual')))
  assert.equal(restored.quickItems.length, 1)
  run('state=readState(' + JSON.stringify(restored) + ')')
  assert.deepEqual(plain(run('day(k)[1].q')), plain(run('m.q')))
  assert.deepEqual(plain(run('day(k)[1].v')), plain(run('m.v')))
  assert.throws(() => run('setTargets(sel,2000,0)'))
  assert.throws(() => run('readState({...state,protein:-5})'))
})
test('upgrade from the old settings keeps earlier goals and historical recipe quantities', () => {
  const { run } = runtime(newWeek)
  run(`const prev=defaults()
 delete prev.targets;delete prev.protein;delete prev.beforeKcal;prev.kcal=2200
 prev.dates[sel]={1:{id:'l1',swaps:standardMeal('l1').map,done:true,heat:'hot',dairy:'skyr',portionVersion:5}}
 state=readState(prev)`)
  assert.deepEqual(plain(run('[state.kcal,state.protein]')), [2000, 152])
  assert.equal(run('day(sel)[1].q.white'), 68)
  assert.equal(run("day('2026-12-14')[1].q.white"), 68)
  assert.equal(run('day(shift(sel,7))[1].q.white'), 46)
  assert.equal(run('targetAt("2026-12-19").protein'), 152)
  run('prev.kcal=2125;state=readState(prev)')
  assert.equal(run('targetAt("2026-12-18").kcal'), 2125)
})
test('existing saved versions refit without changing source data, new edits are honoured and imports use slot targets', () => {
  const { run } = importRuntime()
  run(`sel='${newWeek}'
 const id=importKey('r')
 state.imports[id]={name:'Custom chicken',kind:'Lunch',minutes:20,steps:['Fry chicken.'],parts:{thigh:190,white:85,oil:6,pepper:75},estimated:[],origin:{id:'l1',done:false,swaps:{}},once:false,seasonAt:'hot'}
 installBook()
 const source=JSON.stringify(state.imports[id]),first=buildMeal(id)
 const bowl=[{food:productFor('breast'),grams:165},{food:productFor('white'),grams:140},{food:productFor('oil'),grams:5}]
 const fit=()=>fitServing(bowl,1)
 const improve=()=>suggestRecipe(bowl,1,0,{goals:targetAt(sel),slot:1,kcal:state.kcal,rest:[state.kcal-slotGoal(1).kcal,105],micros:Array(19).fill(0)})`)
  assert.ok(Math.abs(run('first.v[0]') - 600) < 5)
  assert.ok(run('first.q.thigh>=190&&first.q.white<85'))
  assert.ok(run('fit()[0].grams>=165&&fit()[1].grams<140'))
  assert.ok(Math.abs(run('improve().n[0]') - 600) < 5)
  run(`imp=customDraft(buildMeal('l1'),1)
 imp.rows.find(r=>r.food.key==='white').grams=74
 const saved=commitCustom(false,sel)`)
  assert.equal(run('buildMeal(saved).q.white'), 74)
  run('setTargets(sel,2200,152)')
  assert.ok(Math.abs(run('buildMeal(id).v[0]') - 660) < 5)
  assert.ok(Math.abs(run('improve().n[0]') - 660) < 5)
  assert.ok(Math.abs(run('buildMeal(saved).v[0]') - 660) < 5)
  assert.equal(run('JSON.stringify(state.imports[id])===source'), true)
  assert.equal(run('state.imports[saved].parts.white'), 74)
})
