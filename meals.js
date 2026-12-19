'use strict'
const choices = {
  thigh: ['breast'],
  rice: ['white', 'pasta'],
  pasta: ['white', 'rice'],
  yog: ['skyr'],
  milk: ['milk1'],
  spinach: ['cabbage', 'carrot'],
  carrot: ['cabbage', 'pepper'],
  cucumber: ['carrot', 'pepper'],
  cabbage: ['carrot', 'cucumber'],
  pepper: ['carrot', 'cabbage'],
  berry: ['blue', 'banana'],
  kiwi: ['banana', 'blue'],
  nut: ['oats', 'choc'],
  choc: ['nut', 'honey'],
  banana: ['kiwi', 'berry'],
  oats: ['corn'],
  corn: ['oats'],
  wrap: ['bun', 'bread'],
  bun: ['wrap', 'bread'],
  potato: ['white', 'pasta', 'rice'],
  oil: ['olive'],
  honey: ['none'],
  onion: ['garlic', 'none'],
  garlic: ['onion', 'none'],
  lemon: ['none'],
  soy: ['lemon', 'none'],
  ketchup: ['salsa', 'none'],
  salsa: ['ketchup', 'none'],
  salmon: ['thigh', 'breast'],
  beef: ['breast'],
  egg: ['yog'],
}
function options(id, k) {
  if (importedID(id)) return importedSwaps(k)
  if (k === 'yog' && ['d4', 'd11'].includes(id)) return ['cream', 'skyr']
  if (k === 'milk' && id === 's2') return ['milk1', 'none']
  if (k === 'peanut' && id === 'b16') return ['none']
  if (k === 'oil' && ['b4', 'b6', 'b16'].includes(id)) return ['butter', 'olive']
  if (collection[id]) return collection[id].swaps[k] || []
  if (id === 'plate') return Object.keys(plateRoles[k][1]).filter((to) => to !== k)
  if (k === 'beef' && id === 'd6') return ['steak', 'thigh', 'breast']
  if (k === 'egg' && id === 'l7') return ['none']
  if (k === 'egg' && id === 'b3') return ['yog']
  if (k === 'oats' && id === 'b3') return ['bread']
  if (k === 'banana' && id === 'b3') return ['yog']
  if (k === 'banana' && (id === 'b2' || id === 'quick')) return ['berry', 'blue']
  if (k === 'cabbage' && id === 'd6') return ['carrot', 'pepper']
  if (k === 'rice' && id === 'l7') return ['white', 'cookedRice']
  return choices[k] || []
}
function portion(from, to, g) {
  if (to === from) return g
  if (to === 'cookedRice' || readyChicken.includes(to))
    return Math.round((g * DATA.db[from === 'rice' ? 'white' : from][0]) / DATA.db[to][0])
  if (to === 'none') return 0
  if (to === 'kiwi') return 80
  if (to === 'bun') return 70
  if (to === 'wrap') return 80
  if (to === 'bread') return from === 'oats' ? 90 : 80
  if (from === 'potato') return Math.round((g * 0.22) / 5) * 5
  if (from === 'garlic' && to === 'onion') return 20
  if (from === 'onion' && to === 'garlic') return 5
  if (from === 'beef' && to === 'steak') return 175
  if (from === 'egg' && to === 'yog') return 150
  if (from === 'choc' && to === 'honey') return 10
  if (from === 'nut' && to === 'oats') return 25
  return g
}
const baseRates = DATA.prices,
  rateUnit = (k) => (k === 'kiwi' || k === 'egg' ? 'each' : isDrink(k) ? 'L' : 'kg')
const unitCost = (k, g) =>
  ((state.prices?.[k] ?? baseRates[k] ?? 0) * g) / (k === 'egg' ? 55 : k === 'kiwi' ? 80 : 1000)
const cost = (q) => Object.entries(q).reduce((p, [k, g]) => p + unitCost(k, g), 0)
function choiceMap(id, dairy, custom = {}, fixed = false, budget = state.budget || {}) {
  let map = {}
  for (let k of Object.keys(DATA.r[id])) {
    if (importedID(id)) {
      map[k] = importedSwaps(k).includes(custom[k]) ? custom[k] : k
      continue
    }
    let to = fresh[id]?.optional === k ? 'none' : k
    // Keep the rice role for saved gram edits. Logged meals use their original food keys.
    if (!fixed && k === 'rice') to = 'white'
    if (!fixed && k === 'yog' && dairy === 'skyr') to = 'skyr'
    if (!fixed && budget[k] && options(id, k).includes(budget[k])) to = budget[k]
    if (custom[k] === k || options(id, k).includes(custom[k])) to = custom[k]
    map[k] = to
  }
  return map
}
function buildMeal(id, dairy = state.dairy, swaps = {}) {
  return composeMeal(id, { dairy, swaps })
}
function composeBase(
  id,
  {
    dairy = state.dairy,
    swaps = {},
    locked = false,
    old = false,
    budget,
    plannedDefaults,
    hotSauce = false,
    previousBagel = false,
    weights = DATA.r[id],
    size,
  } = {},
) {
  const parts = {}

  const map = choiceMap(id, dairy, swaps, locked, budget),
    q = {}
  if (plannedDefaults && !locked)
    for (const [k, food] of Object.entries(plannedDefaults))
      if (!swaps[k] && !size?.grams?.[k] && !(budget || state.budget)?.[k]) map[k] = food
  if (hotSauce) map.spicy = 'hotSauce'
  if (previousBagel) map.bagel = 'oldBagel'
  if (old) {
    Object.assign(q, DATA.legacy[id])
    if (dairy === 'skyr' && q.yog) {
      q.skyr = q.yog
      delete q.yog
    }
  } else
    for (const [role, g] of Object.entries(weights)) {
      const food = map[role]
      if (food === 'none') continue
      // Scale the chosen food only after the swap has set its standard quantity.
      parts[role] = size?.grams?.[role] ?? scaledGrams(serving(id, role, food, g), size?.pct)
      addQty(q, { [food]: parts[role] })
    }
  let name = old ? DATA.origMethods[id][0] : title(id)
  if (importedID(id))
    return { id, dairy, map, q, weights, parts, size, old, name, v: calculate(q), price: cost(q) }
  if (!old && collection[id]) name = specialName(id, map)
  else if (!old) {
    if (map.salmon && map.salmon !== 'salmon') name = name.replace(/salmon/i, 'chicken')
    if (map.beef === 'steak') name = 'Garlic steak and fries'
    if (map.beef === 'thigh' || map.beef === 'breast')
      name = id === 'd6' ? 'Garlic chicken and fries' : 'Chicken burger and fries'
    if (map.kiwi && map.kiwi !== 'kiwi')
      name = name.replace(/kiwi/i, (m) =>
        m === 'Kiwi' ? (map.kiwi === 'banana' ? 'Banana' : 'Blueberry') : map.kiwi,
      )
    if (id === 'b1' && map.berry !== 'berry')
      name = name.replace('Raspberry', map.berry === 'blue' ? 'Blueberry' : 'Banana')
    if (id === 's1' && map.egg !== 'egg') name = name.replace('eggs', 'yoghurt')
    if (id === 'l7' && map.egg === 'none') name = 'Chicken fried rice'
    if (map.oats === 'corn') name = id === 'b2' ? 'Chocolate fruit cereal' : 'Fruit crunch bowl'
    if (id === 'b3' && map.oats === 'bread') name = 'Fruit toast and yoghurt'
    if (id === 'b3' && map.banana !== 'banana' && map.oats !== 'bread') name = 'Yoghurt oat pancakes'
    if (id === 'b2' && map.banana !== 'banana') name = 'Berry breakfast bowl'
    if (map.nut && map.nut !== 'nut')
      name = name.replace('almond', map.nut === 'oats' ? 'oat' : 'chocolate')
    if (id === 'l6' && map.corn === 'oats') name = 'Crispy oat chicken burger'
    if (map.choc && map.choc !== 'choc')
      name = name.replace('Chocolate', map.choc === 'honey' ? 'Honey' : 'Almond')
    if (map.pasta && map.pasta !== 'pasta') name = name.replace('pasta', 'rice')
    if (map.rice === 'pasta') name = name.replace('rice', 'pasta')
    if (map.potato && map.potato !== 'potato')
      name =
        id === 'd7'
          ? 'Loaded chicken bowl'
          : name.replace(/fries|wedges|potatoes/, map.potato === 'pasta' ? 'pasta' : 'rice')
    if (map.bun && map.bun !== 'bun')
      name = name.replace('burger', map.bun === 'wrap' ? 'wrap' : 'sandwich')
    if (map.wrap && map.wrap !== 'wrap') name = 'Toasted chicken sandwich'
    if (id === 'd5' && map.honey === 'none') name = name.replace('Honey chilli', 'Chilli')
    if (id === 'd1' && (map.soy !== 'soy' || map.honey === 'none'))
      name = name.replace('Teriyaki', 'Roasted')
    if (id === 'quick')
      name =
        (map.yog === 'skyr' ? 'Skyr' : 'Greek yoghurt') +
        (map.oats === 'oats' ? ' oat bowl' : ' cereal bowl')
    if (id === 'plate') name = plateName(map)
    if (map.garlic === 'none' || map.garlic === 'onion') name = name.replace(/garlic /i, '')
    if (map.lemon === 'none') name = name.replace('Lemon ', '')
    name = name[0].toUpperCase() + name.slice(1)
  }
  if (id === 'l2' && map.wrap === 'wrap' && q.wrap !== 80) name = 'Toasted chicken wraps'
  return { id, dairy, map, q, weights, parts, size, old, name, v: calculate(q), price: cost(q) }
}
function amounts(id, dairy) {
  return buildMeal(id, dairy).q
}
function metrics(id, dairy) {
  return buildMeal(id, dairy).v
}
function recipeDay(k, budget, dairy = state.dairy, goals = targetAt(k), heat = state.heat) {
  return DATA.week[dow(k)].map((base, i) => {
    let item = state.dates[k]?.[i] || {},
      id = item.id || base
    let old = !!(item.done && !item.swaps && id !== 'plate')
    // Prior logs retain their original quantities, including individual overrides.
    const logVersion = item.done ? item.portionVersion || 1 : 5
    const weights =
      logVersion < 4
        ? {
            ...DATA.r[id],
            ...DATA.v3Weights[id],
            ...(logVersion < 3 && DATA.v2Weights[id]),
            ...(logVersion < 2 && DATA.previousWeights[id]),
          }
        : DATA.r[id]
    const meal = composeMeal(id, {
      heat: item.done ? item.heat || null : heat,
      goals: item.done ? item.goals : goals,
      slot: i,
      classic: logVersion < 5,
      previousBagel: logVersion < 3 && id === 's12',
      dairy: item.dairy || dairy,
      swaps: item.swaps,
      locked: !!item.done,
      old,
      budget,
      weights,
      size: item.size,
    })
    return { ...meal, base, i, done: !!item.done, custom: item.swaps || {} }
  })
}
// Keep food already logged in older versions. Future days always start with four meals.
function readExtraFood(saved) {
  const out = {},
    valid = (x) => ['toast', 'fruit', 'plain'].includes(x)
  if (saved.extraFood && typeof saved.extraFood === 'object') {
    for (const [k, mode] of Object.entries(saved.extraFood))
      if (validDate(k) && valid(mode)) out[k] = mode
  } else {
    for (const [k, t] of Object.entries(saved.lifts || {}))
      if (validDate(k) && t?.done === true && valid(t.mode)) out[k] = t.mode
  }
  return out
}
function withLegacyFood(ms, k) {
  const mode = state.extraFood?.[k]
  if (!mode) return ms
  const q =
    mode === 'fruit'
      ? { banana: 100 }
      : mode === 'plain'
        ? { banana: 100, bread: 50 }
        : { banana: 100, bread: 50, honey: 10 }
  const name = { fruit: 'Banana', plain: 'Banana & toast', toast: 'Banana & honey toast' }[mode]
  return [...ms, { id: 'fuel', name, i: 4, q, v: calculate(q), price: cost(q), done: true }]
}
function planned(k, budget) {
  return withSavedFood(day(k, budget), k)
}
// A customised branded food uses only its label's nutrients. Keep its
// existing shopping row, prices and leftover credit under the original key.
function shoppingKeys(m, q = m.q) {
  if (!state.imports[m.id]?.origin) return { ...q }
  const out = {}
  for (const [k, g] of Object.entries(q)) {
    const f = state.foods[k]
    addQty(out, { [f?.source === 'brand' ? f.ref : k]: g })
  }
  return out
}
function weekTotals(w, budget, gross = false) {
  let qty = {},
    costs = 0,
    days = []
  for (let j = 0; j < 7; j++) {
    const d = planned(shift(w, j), budget)
    days.push(d)
    d.forEach((row) => {
      // Kept purchases still cost money, but never count towards meal prep or food eaten.
      if (row.manual && (!row.original || gross)) return
      const m = row.original || row
      const kept = row.entry?.kept
      const used = state.dates[shift(w, j)]?.[m.i]?.used
      const groceries = shoppingKeys(m)
      if (kept) for (const id of Object.keys(groceries)) if (!kept.includes(id)) delete groceries[id]
      const buy = used && !gross ? neededFood(groceries, shoppingKeys(m, used)) : groceries
      addQty(qty, buy)
      costs += cost(buy)
    })
  }
  return { qty, costs, days }
}

// Explicit gram adjustments apply only to the role that was edited.
function scaledGrams(g, pct = 100) {
  const scaled = Math.round((g * pct) / 10) / 10
  return g > 0 && pct > 0 ? Math.max(0.1, scaled) : scaled
}
function compactSize(pct = 100, grams = {}) {
  return pct === 100 && !Object.keys(grams).length ? undefined : { pct, grams }
}
function withoutEdits(size, roles) {
  if (!size) return
  const grams = { ...size.grams }
  for (const k of roles) delete grams[k]
  return compactSize(size.pct, grams)
}
function changedFood(m, k, to) {
  return composeMeal(m.id, {
    dairy: m.dairy,
    slot: m.slot,
    goals: m.goals,
    swaps: { ...m.map, [k]: to },
    weights: m.flavour?.originalWeights || m.weights,
    size: withoutEdits(m.size, [k]),
  })
}
function sizedMeal(id, dairy, swaps, size, slot, goals) {
  return composeMeal(id, { dairy, swaps, size, slot, goals })
}
