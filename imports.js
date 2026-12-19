'use strict'
// Saved recipes use their own immutable ingredient records. A later import never rewrites a logged meal.
const fixedRecipes = new Set(ids),
  fixedFoods = new Set(Object.keys(DATA.db))
const importedID = (k) => typeof k === 'string' && /^r[a-f0-9]{24}$/.test(k)
const productID = (k) => typeof k === 'string' && /^u[a-f0-9]{24}$/.test(k)
const importKey = (prefix) =>
  prefix +
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')
const cleanFoodText = (s) =>
  String(s ?? '')
    .replace(/[<>\x00-\x08\x0b-\x1f]/g, ' ')
    .trim()
const foodSlug = 'https://www.matvaretabellen.no/'
const sourceNames = {
  mt: 'Matvaretabellen',
  off: 'Open Food Facts',
  us: 'USDA FoodData Central',
  manual: 'Product label',
  brand: 'Manufacturer',
}
const ingredientUnits = ['kcal', 'g', 'g', 'g', 'g', ...microLabels.map((_, i) => nutUnit(i)), 'µg']
const ingredientFields = ['Energy', 'Protein', 'Carbohydrate', 'Fat', 'Fibre', ...microLabels, 'Retinol']
const moreFields = [
  ['Vitamin A', 'µg RAE'],
  ['Beta-carotene', 'µg'],
  ['Niacin', 'mg'],
  ['Cholesterol', 'mg'],
]
const extraOf = (n) =>
  moreFields.flatMap(([name, unit], i) => (n[26 + i] == null ? [] : [[name, n[26 + i], unit]]))
const cleanValue = (v) => Number.isFinite(v) && v >= 0 && v <= 1e8
const cleanText = (s, n = 180) =>
  typeof s === 'string' && s.length > 0 && s.length <= n && cleanFoodText(s) === s
const supportedRecord = (f) => f && f.n?.slice(0, 4).length === 4 && f.n.slice(0, 4).every(cleanValue)
function validProduct(f) {
  requireData(
    record(f) && cleanText(f.name) && ['mt', 'off', 'us', 'manual', 'brand'].includes(f.source),
  )
  requireData(
    typeof f.ref === 'string' &&
      (f.source === 'brand'
        ? ['milk', 'milk1', 'bagel', 'yog', 'wrap'].includes(f.ref)
        : f.source === 'mt'
          ? /^[a-z0-9-]{1,210}$/.test(f.ref)
          : f.source === 'us'
            ? /^\d{1,14}$/.test(f.ref)
            : f.source === 'off'
              ? /^\d{4,18}$/.test(f.ref)
              : f.ref === ''),
  )
  requireData(
    Array.isArray(f.n) &&
      f.n.length === 26 &&
      f.n.every((x) => x === null || cleanValue) &&
      supportedRecord(f),
  )
  requireData(f.n[0] <= 1000 && f.n.slice(1, 5).every((x) => x === null || x <= 100))
  requireData(
    Array.isArray(f.extra) &&
      f.extra.length <= 140 &&
      f.extra.every(
        (x) =>
          Array.isArray(x) &&
          x.length === 3 &&
          cleanText(x[0], 120) &&
          cleanValue(x[1]) &&
          cleanText(x[2], 18),
      ),
  )
  requireData(typeof f.dairy === 'boolean' && typeof f.meat === 'boolean')
  return {
    name: f.name,
    source: f.source,
    ref: f.ref,
    n: f.n.slice(),
    extra: f.extra.map((x) => x.slice()),
    dairy: f.dairy,
    meat: f.meat,
  }
}
const knownKey = (k, book) => fixedFoods.has(k) || Object.hasOwn(book.foods, k)
const knownMeal = (id, book) => fixedRecipes.has(id) || Object.hasOwn(book.imports, id)
const recipeKinds = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
function readBook(v) {
  const foods = {},
    imports = {}
  for (const [k, f] of pairs(v.foods === undefined ? {} : v.foods)) {
    requireData(productID(k))
    foods[k] = validProduct(f)
  }
  for (const [id, r] of pairs(v.imports === undefined ? {} : v.imports)) {
    requireData(
      importedID(id) &&
        record(r) &&
        cleanText(r.name, 90) &&
        recipeKinds.includes(r.kind) &&
        Number.isInteger(r.minutes) &&
        r.minutes >= 0 &&
        r.minutes <= 1440,
    )
    requireData(
      Array.isArray(r.steps) && r.steps.length <= 70 && r.steps.every((s) => cleanText(s, 2000)),
    )
    const parts = {}
    for (const [k, g] of pairs(r.parts)) {
      requireData(knownKey(k, { foods }) && typeof g === 'number' && parseGrams(String(g)) === g)
      parts[k] = g
    }
    requireData(
      Object.keys(parts).length > 0 &&
        Object.keys(parts).length <= 80 &&
        Array.isArray(r.estimated) &&
        r.estimated.every((k) => typeof k === 'string' && Object.hasOwn(parts, k)),
    )
    if (r.basis !== undefined)
      requireData(record(r.basis) && validTarget(r.basis.kcal) && validProtein(r.basis.protein))
    imports[id] = {
      ...(r.basis ? { basis: { kcal: r.basis.kcal, protein: r.basis.protein } } : {}),
      name: r.name,
      kind: r.kind,
      minutes: r.minutes,
      steps: r.steps.slice(),
      parts,
      estimated: r.estimated.slice(),
    }
  }
  // Resolve parents after all user recipes have passed ordinary validation.
  for (const [id, r] of pairs(v.imports || {})) {
    if (r.origin === undefined) {
      requireData(r.once === undefined)
      continue
    }
    const origin = readMeal(r.origin, { foods, imports })
    requireData(
      origin.id && !origin.done && !v.imports[origin.id]?.origin && typeof r.once === 'boolean',
    )
    imports[id].origin = origin
    if (r.seasonAt !== undefined) {
      requireData(heatLevels.includes(r.seasonAt))
      imports[id].seasonAt = r.seasonAt
    }
    imports[id].once = r.once
  }
  return { foods, imports }
}
function installBook() {
  // Validation of a backup never calls this. Only change the live catalogue after adopting its state.
  for (const k of Object.keys(DATA.db).filter(productID))
    for (const table of [DATA.db, DATA.micros, DATA.retinol, names, baseRates]) delete table[k]
  for (const id of Object.keys(DATA.r).filter(importedID)) {
    delete DATA.r[id]
    delete DATA.meals[id]
  }
  for (const [k, f] of Object.entries(state.foods)) {
    DATA.db[k] = f.n.slice(0, 5)
    DATA.micros[k] = f.n.slice(5, 25)
    DATA.retinol[k] = f.n[25]
    names[k] = f.name
    baseRates[k] = f.source === 'brand' ? baseRates[f.ref] : 0
  }
  for (const [id, r] of Object.entries(state.imports)) {
    DATA.r[id] = r.parts
    DATA.meals[id] = [r.name, '']
  }
}
const importedSwaps = (k) =>
  ({
    thigh: ['breast'],
    breast: ['thigh'],
    beef: ['thigh', 'breast'],
    salmon: ['thigh', 'breast'],
    white: ['rice', 'pasta'],
    rice: ['white', 'pasta'],
    pasta: ['white', 'rice'],
    oats: ['corn'],
    corn: ['oats'],
    oil: ['olive'],
    olive: ['oil'],
    skyr: ['banana'],
    yog: ['skyr'],
    milk: ['milkSoy'],
    milk1: ['milkSoy'],
    milkSoy: ['skyr'],
    nut: ['peanut'],
    banana: ['mango', 'berry'],
    berry: ['blue', 'banana'],
    blue: ['berry'],
    mango: ['banana'],
    kiwi: ['orange'],
    pepper: ['carrot', 'cucumber'],
    cucumber: ['pepper', 'cabbage'],
    carrot: ['cabbage', 'pepper'],
    spinach: ['cabbage'],
    cabbage: ['spinach', 'carrot'],
    honey: ['jam'],
    jam: ['honey'],
    soy: ['lemon'],
    garlic: ['onion'],
  })[k] || []
const sourceLink = (f) =>
  f.source === 'mt'
    ? foodSlug + f.ref + '/'
    : f.source === 'off'
      ? 'https://world.openfoodfacts.org/product/' + f.ref
      : f.source === 'us'
        ? 'https://fdc.nal.usda.gov/food-details/' + f.ref + '/nutrients'
        : f.source === 'brand'
          ? DATA.urls[f.ref || f.key]
          : ''
let mtList = [],
  mtReady
function useNorway(rows) {
  const baseMap = new Map(
    [...fixedFoods]
      .filter((k) => DATA.urls[k]?.startsWith(foodSlug) && k !== 'oldBagel' && !pantryKeys.has(k))
      .map((k) => [DATA.urls[k].slice(foodSlug.length, -1), k]),
  )
  mtList = rows.map(([name, ref, n]) => ({
    name: cleanFoodText(name.replaceAll('>', 'over ').replaceAll('<', 'under ')),
    ref,
    source: 'mt',
    key: baseMap.get(ref),
    n: n.slice(0, 26),
    extra: extraOf(n),
    text: foodTerm(name + ' ' + ref),
  }))
}
async function loadNorway() {
  if (mtList.length) return
  if (!mtReady)
    mtReady = fetch('./foods-nb.json')
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then(useNorway)
      .catch(() => {
        mtReady = null
        throw Error('Food list unavailable. Reopen online once or use a saved product.')
      })
  return mtReady
}
function productFor(k) {
  if (productID(k)) return { ...state.foods[k], key: k }
  const path = DATA.urls[k] || '',
    mt = path.startsWith(foodSlug)
  const row = mtList.find((f) => f.key === k || (mt && foodSlug + f.ref + '/' === path))
  return {
    name: label(k),
    key: k,
    source: mt ? 'mt' : 'brand',
    ref: mt ? path.slice(foodSlug.length, -1) : '',
    n: [...DATA.db[k], ...DATA.micros[k], DATA.retinol[k] ?? null],
    extra: row?.extra || [],
  }
}
// A built-in brand may use a proxy in the original meal plan. Imported labels keep only published nutrients.
function importProduct(k) {
  const f = productFor(k)
  const declared = {
    bagel: [24],
    wrap: [24],
    milk: [6, 7, 14, 22, 24],
    milk1: [7, 10, 14, 22, 24],
    yog: [10, 24],
  }[k]
  if (!declared) return f
  return {
    source: 'brand',
    ref: k,
    name: f.name,
    n: f.n.map((v, i) => (i < 5 || declared.includes(i) ? v : null)),
    extra: [],
  }
}
function perHundred(f) {
  const link = sourceLink(f),
    proxy = f.key && ['bagel', 'milk', 'milk1', 'wrap', 'yog'].includes(f.key) ? DATA.refs[f.key] : ''
  const sub = link
    ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${sourceNames[f.source]} ↗</a>`
    : sourceNames[f.source]
  return `<details class="hundred"><summary>${sourceNames[f.source]} · per 100 g</summary><div>${sub}${proxy ? ` · <a target="_blank" rel="noopener noreferrer" href="${esc(proxy)}">Similar food for some values ↗</a>` : ''}<p class="meta">A dash means no data.</p>${[...f.n.map((v, i) => [ingredientFields[i], v, ingredientUnits[i]]), ...f.extra].map(([name, v, u]) => `<div class="sourceLine"><span>${esc(name)}</span><b>${v == null ? '—' : Number(v.toFixed(5)) + ' ' + esc(u)}</b></div>`).join('')}</div></details>`
}
const partialCost = (q) =>
  Object.keys(q).some((k) => productID(k) && !baseRates[k] && state.prices[k] == null)
const partialFibre = (q) => Object.keys(q).some((k) => DATA.db[k]?.[4] == null)
const costText = (m) => (partialCost(m.q) ? 'Price incomplete' : '~' + money(m.price))
function importedNotes(m) {
  if (!importedID(m.id)) return ''
  const r = state.imports[m.id]
  const est = r.estimated.filter((k) => m.map[k] === k && !m.size?.grams?.[k])
  const notes = [
    est.length ? 'Estimated quantities for ' + est.map(label).join(', ') + '.' : '',
    partialFibre(m.q) ? 'Fibre is incomplete. Only known values count.' : '',
    partialCost(m.q) ? 'Some prices are missing. Set them in Shopping.' : '',
    r.origin
      ? 'Check the steps against your edited ingredients and weights.'
      : Object.entries(m.map).some(([a, b]) => a !== b) || m.size
        ? 'Steps describe the original recipe. Use the ingredients and weights below for this serving.'
        : '',
  ]
  return notes
    .filter(Boolean)
    .map((t) => `<p class="small">${esc(t)}</p>`)
    .join('')
}
function importedWhy(m, opened) {
  const top = (i) =>
    Object.keys(m.q)
      .filter((k) => DATA.db[k][i] > 0)
      .sort((a, b) => DATA.db[b][i] * m.q[b] - DATA.db[a][i] * m.q[a])[0]
  const notes = [
    '',
    'protein for muscle repair',
    'carbohydrate for energy',
    'fat to help absorb fat-soluble vitamins',
    'fibre that can help you feel full',
  ]
  const details = [1, 2, 4, 3]
    .map((i) => {
      const k = top(i)
      return k && m.v[i] >= 1
        ? `<p><b>${label(k)}</b> contributes ${Number(((m.q[k] * DATA.db[k][i]) / 100).toFixed(1))} g of ${notes[i]}.</p>`
        : ''
    })
    .join('')
  const refs = dailyRefs(targetAt(targetDate()).kcal),
    best = microLabels
      .slice(0, 19)
      .map((t, i) => ({ t, i, d: microData(m.q, i) }))
      .sort((a, b) => b.d.total / refs[b.i] - a.d.total / refs[a.i])[0]
  const micro =
    best.d.total > 0
      ? `<p>${label(best.d.entries[0][0])} contributes the most ${best.t.toLowerCase()} in this meal. Known sources provide ${measureMicro(best.d.total, best.i)} in total.</p>`
      : '<p>There is too little data to highlight a vitamin or mineral.</p>'
  return `<details class="why" ${opened ? 'open' : ''}><summary>${svg('BookOpen', 19)}<span class="grow">Why this meal works</span>${svg('ChevronDown', 18)}</summary><div class="lesson">${details}${micro}<p>${m.v[1] < 10 ? 'If this is a main meal, try pairing it with eggs or halal chicken.' : m.v[4] < 4 ? 'For more fibre, try a side of vegetables or berries.' : 'Protein and fibre may help this meal keep you satisfied.'}</p></div></details>`
}
