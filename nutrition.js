'use strict'
// All ingredient amounts refer to edible grams. Milk uses the plan’s 1 ml ≈ 1 g convention.
const addQty = (out, q) => {
  for (const [k, g] of Object.entries(q)) out[k] = Math.round(((out[k] || 0) + g) * 10) / 10
  return out
}
function calculate(q) {
  const v = [0, 0, 0, 0, 0]
  for (const [k, g] of Object.entries(q)) {
    if (!Number.isFinite(g) || g < 0 || !Object.hasOwn(DATA.db, k)) throw Error('Invalid food quantity')
    DATA.db[k].forEach((a, j) => (v[j] += a * g))
  }
  return v.map((x) => x / 100)
}
const sum = (ms) => [0, 1, 2, 3, 4].map((j) => ms.reduce((n, m) => n + (m.v[j] ?? 0), 0))
// The order matches the nutrient columns in menu.js. Values per 100 g, copper in µg.
const microLabels = [
  'Iodine',
  'Vitamin D',
  'Calcium',
  'Iron',
  'Folate (B9)',
  'Vitamin B12',
  'Magnesium',
  'Selenium',
  'Vitamin C',
  'Potassium',
  'Zinc',
  'Vitamin A',
  'Vitamin E',
  'Thiamin (B1)',
  'Riboflavin (B2)',
  'Niacin (B3)',
  'Vitamin B6',
  'Phosphorus',
  'Copper',
  'Sodium',
]
const sodiumIndex = 19
const nutUnit = (i) => ([0, 1, 4, 5, 7, 11, 18].includes(i) ? 'µg' : 'mg')
const adequate = new Set([0, 5, 6, 7, 9, 12, 17])
const upper = {
  0: 600,
  1: 100,
  2: 2500,
  3: 60,
  7: 255,
  10: 25,
  11: 3000,
  12: 300,
  16: 12,
  17: 3000,
  18: 5000,
}
const dailyRefs = (kcal, lowSun = state.lowSun) => {
  const mj = kcal * 0.004184
  return [
    150,
    lowSun ? 20 : 10,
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
    0.1 * mj,
    1.6,
    1.6 * mj,
    1.8,
    550,
    900,
    2300,
  ]
}
// A manual log carries no micronutrient observations. For a day, show the
// recipe subtotal. For weekly averages exclude the whole affected date,
// including its recipes, from both the numerator and denominator.
function microCoverage(days) {
  const manualCount = days.reduce((n, d) => n + d.items.filter((m) => m.manual).length, 0)
  const weekly = days.length === 7
  const clean = weekly && manualCount ? days.filter((d) => !d.items.some((m) => m.manual)) : days
  const observed = clean.flatMap((d) => d.items).filter((m) => !m.manual)
  const eaten = observed.filter((m) => m.done)
  const qty = (items) => items.reduce((q, m) => addQty(q, m.q), {})
  const planDays = observed.length || !manualCount ? clean.length : 0
  const loggedDays = manualCount
    ? clean.filter((d) => d.items.some((m) => m.done && !m.manual)).length
    : days.length
  return { manualCount, microDiv: planDays, logMicroDiv: loggedDays, p: qty(observed), l: qty(eaten) }
}
function microDays(info, plan) {
  return (plan ? info.microDiv : info.logMicroDiv) ?? info.div
}
function goalRows(info, plan) {
  const divP = microDays(info, true),
    div = microDays(info, plan)

  return dailyRefs(info.plan[0]).map((goal, i) => {
    const whole = microData(info.p, i, divP || 1),
      value = plan ? whole : microData(info.l, i, div || 1)
    if (!divP) whole.empty = true
    if (!div) value.empty = true
    // Vitamin A's reference includes carotenoids. Its upper level applies only to preformed vitamin A.
    const exposure =
      i === 11 ? contributions(plan ? info.p : info.l, div || 1, (k) => DATA.retinol[k]) : value
    if (!div) exposure.empty = true
    const fraction = value.total / goal,
      limit = i === sodiumIndex
    const high = limit ? value.total > goal + 1e-9 : upper[i] && exposure.total > upper[i] + 1e-9
    return {
      i,
      goal,
      whole,
      value,
      exposure,
      fraction,
      limit,
      high: !!high,
      met: !limit && !value.empty && fraction >= 1 - 1e-10,
    }
  })
}
function goalCount(info, plan = false) {
  return goalRows(info, plan).filter((r) => r.met && !r.high).length
}
function microData(q, i, div = 1) {
  return contributions(q, div, (k) => DATA.micros[k]?.[i])
}
function contributions(q, div, read) {
  let entries = [],
    missing = [],
    total = 0
  for (const [k, g] of Object.entries(q)) {
    const n = read(k)
    if (n == null) {
      missing.push(k)
      continue
    }
    const amount = (g * n) / 100
    total += amount
    if (amount > 0) entries.push([k, amount / div])
  }
  return {
    total: total / div,
    missing,
    entries: entries.sort((a, b) => b[1] - a[1]),
    empty: missing.length > 0 && Object.keys(q).length === missing.length,
  }
}
function nutritionStats(k, week = false) {
  const div = week ? 7 : 1,
    start = week ? monday(k) : k,
    days = Array.from({ length: div }, (_, j) => ({
      key: shift(start, j),
      items: planned(shift(start, j)).filter((m) => m.manual || Object.keys(m.q).length),
    }))
  const items = days.flatMap((d) => d.items),
    eaten = items.filter((m) => m.done)
  const scale = (list) => sum(list).map((n) => n / div)
  return {
    div,
    days,
    items,
    eaten,
    plan: scale(items),
    logged: scale(eaten),
    left: scale(items.filter((m) => !m.done)),
    ...microCoverage(days),
  }
}
