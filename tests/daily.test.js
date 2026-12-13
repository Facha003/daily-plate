const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { webcrypto: crypto } = require('node:crypto')
const reference = require('./reference.json')
const read = (f) => fs.readFileSync(__dirname + '/../' + f, 'utf8')
const scripts = Array.from(read('index.html').matchAll(/<script src="\.\/(.*?)"/g), (m) => m[1])
const monday = '2026-12-14'

// Use the same no-build scripts as the browser. Only app.js starts the UI.
function runtime() {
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
  return { run, files, localStorage }
}
function near(a, b) {
  assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-7, a + ' differs from ' + b)
}
const plain = (x) => JSON.parse(JSON.stringify(x))
test('all application scripts are included in the offline cache', () => {
  for (const file of scripts) assert.ok(read('sw.js').includes('./' + file), file)
})
test('all 45 recipes, two dairy options and 25 nutrient columns match the independent decimal calculation', () => {
  const { run } = runtime()
  assert.equal(Object.keys(reference).length, 90)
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
    run(`state.larger=false;state.dairy='${dairy}'`)
    const w = run(`nutritionStats('${monday}',true)`)
    const totals = Array(25).fill(0)
    for (const id of run('DATA.week.flat()'))
      reference[dairy + '/' + id].forEach((n, i) => (totals[i] += n))
    const micros = run(`goalRows(nutritionStats('${monday}',true),true).map(row=>row.value.total)`)
    ;[...w.plan, ...micros].forEach((v, i) => near(v, totals[i] / 7))
    assert.equal(run(`goalCount(nutritionStats('${monday}',true),true)`), 19)
    const expected = plain(run('DATA.qty'))
    if (dairy === 'skyr') {
      expected.skyr = expected.yog
      delete expected.yog
    }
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
test('an edited meal updates the daily rollup, shop, log and remainder exactly once', () => {
  const { run } = runtime()
  const before = run(`nutritionStats('${monday}')`)
  run(`state.dates['${monday}']={1:{done:false,id:'l1',size:compactSize(100,{rice:60}),swaps:{}}}`)
  const after = run(`nutritionStats('${monday}')`)
  near(before.plan[0] - after.plan[0], 145.6)
  assert.equal(run(`weekTotals('${monday}').qty.rice`), 325)
  assert.equal(after.logged[0], 0)
  run(
    `Object.assign(state.dates['${monday}'][1],{done:true,dairy:'skyr',portionVersion:2,swaps:day('${monday}')[1].map}); state.dairy='yog';state.budget.thigh='breast'`,
  )
  const logged = run(`nutritionStats('${monday}')`)
  assert.equal(logged.l.thigh, 200)
  assert.equal(logged.l.skyr, 40)
  assert.equal(logged.l.rice, 60)
  logged.plan.forEach((v, i) => near(v, logged.left[i] + logged.logged[i]))
})
test('swap resets only the affected role, scales alternatives and sums duplicate foods', () => {
  const { run } = runtime()
  const m = run(
    "changedFood(composeMeal('d1',{size:compactSize(125,{salmon:115,potato:500})}),'potato','rice')",
  )
  near(m.q.rice, 75)
  near(m.q.salmon, 115)
  const merged = run(
    "composeMeal('l1',{swaps:{pepper:'carrot',cucumber:'carrot'},size:compactSize(100,{pepper:60,cucumber:77.5})})",
  )
  near(merged.q.carrot, 137.5)
  assert.equal(run("parseGrams('75,5')"), 75.5)
  for (const x of ['', '0', '-1', '1.333', '-0.1', 'NaN', 'Infinity'])
    assert.equal(run('parseGrams(' + JSON.stringify(x) + ')'), null)
  assert.match(run("method(composeMeal('l4',{size:compactSize(200)})).join(' ')"), /70 g.*30 g/)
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
  assert.equal(run('recipeList().length'), 45)
  assert.equal(run('new Set(photoOrder).size'), 24)
  assert.ok(
    run(
      'photoOrder.every(id=>(timingPhotos.includes(id)||optionPhotos.includes(id)||quickPhotos.includes(id)||DATA.sources[id])&&collection[id]&&prepMinutes[id])',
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
  assert.equal(run("recipeList({group:'New'}).length"), 24)
  assert.equal(run("recipeList({group:'Saved'}).length"), 0)
  const filtered = "recipeList({group:'New',limits:{protein:40,cost:40,time:20,kcal:700}})"
  assert.deepEqual(plain(run(filtered + '.map(r=>r.m.id)')), ['d11'])
  run(
    "state.prices.salmon=400;state.likes=['b5'];state.plates=[{...buildMeal('plate').map,size:compactSize(75)}]",
  )
  assert.equal(run(filtered + '.length'), 0)
  assert.equal(run("recipeList({group:'Saved'}).length"), 2)
  assert.equal(run("recipeList({group:'Saved'})[0].m.q.rice"), 52.5)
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
  const projection = run("projectWeek(buildMeal('b4'),0,'2026-12-14')")
  assert.equal(run('JSON.stringify(state)'), start)
  assert.equal(run("goalCount(projectWeek(buildMeal('b4'),0,'2026-12-14'),true)"), 19)
  assert.equal(Math.round(projection.plan[0]), 2350)
  assert.equal(Math.round(projection.plan[1]), 156)
  run("state.dates['2026-12-14']={0:{id:'b4',done:false,swaps:{}}}")
  const actual = run("nutritionStats('2026-12-14',true)")
  assert.deepEqual(plain(projection.plan), plain(actual.plan))
  assert.deepEqual(plain(projection.p), plain(actual.p))
})
test('new recipe swaps and portions survive a backup and update groceries', async () => {
  const { run } = runtime()
  run(
    "state.dates['2026-12-14']={3:{id:'d9',done:true,portionVersion:2,dairy:'skyr',swaps:buildMeal('d9','skyr',{thigh:'breast'}).map,size:compactSize(100,{orange:150})}}",
  )
  const result = await run('encodeBackup(state).then(decodeBackup)')
  assert.deepEqual(plain(result.data), plain(run('state')))
  assert.equal(run("weekTotals('2026-12-14').qty.orange"), 150)
  assert.equal(run("nutritionStats('2026-12-14').l.breast"), 175)
  assert.equal(run("weekTotals('2026-12-14').qty.salmon"), 430)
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
    "state.dates['2026-12-15']={2:{id:'s2',done:true,portionVersion:2,dairy:'skyr',swaps:buildMeal('s2').map}}",
  )
  assert.deepEqual(plain(run("nutritionStats('2026-12-15').logged")), plain(run("buildMeal('s2').v")))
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
      assert.equal(s.nowFood, honey === 'none' ? '95 g banana' : '95 g banana + 10 g honey')
      m.v.forEach((total, i) => near(s.before[i] + s.later[i], total))
    }
})

test('both serving presets and both dairy settings agree with the independent weekly totals', () => {
  const { run } = runtime()
  const totals = [
    [
      2353.445714285714, 155.7617142857143, 243.3057142857143, 76.52285714285713, 38.097857142857144,
      188.67357142857142, 12.015714285714285, 1189.6000000000001, 16.590714285714288, 451.3357142857143,
      11.355714285714285, 566.5142857142857, 94.57142857142857, 235.97142857142856, 5341.242857142856,
      16.27357142857143, 1681.7714285714285, 21.265428571428572, 1.9025, 2.1166428571428573,
      54.596428571428575, 3.1087142857142855, 2287.4357142857143, 1889.7857142857142, 1311.2142857142858,
    ],
    [
      2368.96, 149.29742857142858, 242.78857142857143, 81.17714285714285, 38.097857142857144,
      195.13785714285714, 12.274285714285714, 1269.7571428571428, 16.590714285714288, 451.3357142857143,
      10.58, 597.5428571428572, 104.91428571428571, 235.97142857142856, 5736.857142857143, 17.825,
      1728.314285714286, 21.524, 2.0059285714285715, 2.271785714285714, 60.285000000000004, 3.238,
      2657.192857142857, 1941.5, 1311.2142857142858,
    ],
    [
      2220.638571428571, 151.50957142857143, 219.07785714285714, 75.09142857142857, 34.92642857142857,
      188.13214285714284, 12.015714285714285, 1175.75, 15.475, 436.24285714285713, 11.355714285714285,
      521.6285714285715, 92.02857142857144, 232.07142857142858, 5082.914285714286, 15.444999999999999,
      1681.7714285714285, 21.09257142857143, 1.7359285714285715, 2.0852142857142857, 52.36714285714286,
      2.972142857142857, 2162.5714285714284, 1746.4285714285713, 1297.7,
    ],
    [
      2236.152857142857, 145.0452857142857, 218.56071428571428, 79.74571428571429, 34.92642857142857,
      194.59642857142856, 12.274285714285714, 1255.9071428571428, 15.475, 436.24285714285713, 10.58,
      552.6571428571428, 102.37142857142858, 232.07142857142858, 5478.528571428571, 16.99642857142857,
      1728.314285714286, 21.351142857142857, 1.839357142857143, 2.240357142857143, 58.05571428571428,
      3.1014285714285714, 2532.328571428571, 1798.142857142857, 1297.7,
    ],
  ]
  for (const larger of [true, false])
    for (const dairy of ['skyr', 'yog']) {
      run('state.larger=' + larger + ";state.dairy='" + dairy + "'")
      const expected = totals.shift()
      const actual = run(
        "(()=>{const w=nutritionStats('2026-12-14',true);return [...w.plan,...goalRows(w,true).map(r=>r.value.total)]})()",
      )
      actual.forEach((v, i) => near(v, expected[i]))
      assert.equal(run("goalCount(nutritionStats('2026-12-14',true),true)"), 19)
      run('state.lowSun=true')
      assert.equal(run("goalCount(nutritionStats('2026-12-14',true),true)"), 18)
      run('state.lowSun=false')
    }
})
test('target is independent of meals and portion presets leave old logs and edits untouched', async () => {
  const { run } = runtime()
  assert.equal(run('state.kcal'), 2350)
  assert.equal(run("day('2026-12-14')[1].q.rice"), 100)
  run(
    "state.dates['2026-12-14']={0:{id:'b1',size:compactSize(100,{oats:67}),swaps:{},done:false},1:{id:'l1',done:true,dairy:'skyr',portionVersion:2,swaps:buildMeal('l1').map}}",
  )
  const logged = run("nutritionStats('2026-12-14').logged")
  assert.equal(run("day('2026-12-14')[1].q.rice"), 75)
  run('state.kcal=2345;state.larger=false')
  assert.equal(run("day('2026-12-14')[0].q.oats"), 67)
  assert.deepEqual(plain(run("nutritionStats('2026-12-14').logged")), plain(logged))
  const result = await run('encodeBackup(state).then(decodeBackup)')
  assert.equal(result.data.kcal, 2345)
  assert.equal(result.data.larger, false)
  assert.throws(() => run('readState({...state,kcal:0})'))
  assert.throws(() => run("readState({...state,larger:'false'})"))
  const prev = run('(()=>{const s={...state};delete s.kcal;delete s.larger;return readState(s)})()')
  assert.equal(prev.dates['2026-12-14'][1].id, 'l1')
})
test('dairy-free list checks ingredients and pre-workout servings use the chosen portion preset', () => {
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
  near(run("timedParts(timingChoice('s7',day('2026-12-14')).m).before[2]"), 35.475)
  assert.equal(run("timingChoice('s6',day('2026-12-14')).m.q.corn"), 40)
  assert.equal(run("grams('milkSoy',300)"), '300 ml')
  assert.equal(run("weekTotals('2026-12-14').qty.salmon"), 580)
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
        if (free) assert.equal(m.q.milkSoy, 300)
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
    "state.dates['2026-12-14'][2]={id:'s2',done:true,portionVersion:2,dairy:'skyr',swaps:buildMeal('s2').map}",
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
