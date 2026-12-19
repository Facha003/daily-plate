'use strict'
// Daily goals are effective on local calendar dates. Before the first change,
// historical meals use the original cookbook and its recipe-based protein goal.
function targetDate() {
  return typeof sel === 'string' ? sel : now()
}
function targetAt(k) {
  const change = state.targets.findLast((x) => x.from <= k)
  return change || { kcal: state.beforeKcal, protein: null }
}
function setTargets(from, kcal, protein) {
  requireData(validDate(from) && validTarget(kcal) && validProtein(protein))
  if (state.protein === protein && state.kcal === kcal) return
  state.kcal = kcal
  state.protein = protein
  state.targets = state.targets.filter((row) => row.from < from)
  state.targets.push({ from, kcal, protein })
}
const validProtein = (n) => Number.isInteger(n) && n >= 1 && n <= 999
function readTargets(v, out) {
  if (v.kcal !== undefined) requireData(validTarget(v.kcal))
  if (v.larger !== undefined) requireData(typeof v.larger === 'boolean')
  if (v.targets === undefined) {
    // Upgrade old 2,200 defaults once, retaining the old goal for earlier weeks.
    out.beforeKcal = v.larger !== undefined && v.kcal === 2350 ? 2200 : (v.kcal ?? 2200)
    return
  }
  requireData(
    Array.isArray(v.targets) &&
      v.targets.length > 0 &&
      validTarget(v.beforeKcal) &&
      validProtein(v.protein),
  )
  out.beforeKcal = v.beforeKcal
  out.targets = v.targets.map((x, i) => {
    requireData(
      record(x) &&
        validDate(x.from) &&
        (!i || v.targets[i - 1].from < x.from) &&
        validTarget(x.kcal) &&
        validProtein(x.protein),
    )
    return { from: x.from, kcal: x.kcal, protein: x.protein }
  })
  const last = out.targets.at(-1)
  out.kcal = v.kcal ?? last.kcal
  out.protein = v.protein
  if (v.larger !== undefined && v.kcal === 2350) out.kcal = 2200
  last.kcal = out.kcal
  last.protein = out.protein
}
function slotGoal(i, goals = targetAt(targetDate())) {
  const share = [0, 24, 54, 69, 100],
    p = [0, 37, 82, 106, 152]
  const part = (n, split) =>
    Math.round((n * split[i + 1]) / split[4]) - Math.round((n * split[i]) / split[4])
  return {
    kcal: part(goals.kcal, share),
    protein: part(goals.protein || 152, p),
    dailyProtein: goals.protein || 152,
  }
}
function slotRange(i, goals = targetAt(targetDate())) {
  if (!goals?.protein) return slotRanges[i]
  const { kcal, protein } = slotGoal(i, goals)
  const margin = Math.max(10, Math.round(kcal * 0.04))
  return [kcal - margin, kcal + margin, protein]
}
function servingBasis() {
  const { kcal, protein } = targetAt(targetDate())
  return protein ? { kcal, protein } : undefined
}
function mealSlot(id) {
  return id === 'quick' || id === 'plate' ? 1 : slots.indexOf(types(id))
}
function weekTarget(k, weekly) {
  const days = weekly
    ? Array.from({ length: 7 }, (_, i) => targetAt(shift(monday(k), i)))
    : [targetAt(k)]
  return {
    kcal: Math.round(days.reduce((s, t) => s + t.kcal, 0) / days.length),
    protein: days.every((t) => t.protein)
      ? Math.round(days.reduce((s, t) => s + t.protein, 0) / days.length)
      : null,
  }
}
// Adjust only ingredients that can carry a portion change. Keep the spice mix,
// aromatics, vegetables, whole eggs and non-optional cooking steps intact.
const stapleKeys = new Set(
  'white rice cookedRice basmati pasta penne potato bread pita wrap bun ciabatta bagel oats corn cakes starch'.split(
    ' ',
  ),
)
const mainProteins = new Set('thigh breast cookedThigh cookedBreast beef salmon steak'.split(' '))
function foodRole(k) {
  const f = state.foods[k]
  return f?.source === 'brand' ? f.ref : pantryEquivalent(k)
}
function portionBounds(k, g, n, snack) {
  const key = foodRole(k),
    real = productID(key)
  if (mainProteins.has(key)) return [g, Math.max(g, Math.min(g * 1.65, 320)), 1]
  if (['skyr', 'yog'].includes(key))
    return [g, Math.max(g, Math.min(g < 85 ? g + 25 : g + 150, 350)), g < 85 ? 2 : 1]
  if (['milk', 'milk1', 'milkSoy'].includes(key)) return [g, Math.max(g, Math.min(g + 115, 400)), 3]
  if (key === 'egg') return [g, g, 0]
  if (stapleKeys.has(key)) {
    const min = ['wrap', 'bun', 'pita', 'ciabatta', 'bagel'].includes(key)
      ? 0.65
      : ['starch', 'corn'].includes(key) && !snack
        ? 0.62
        : 0.44
    return [g * min, g * 1.9, 0]
  }
  if (['oil', 'olive', 'butter', 'cream', 'coconut', 'mayo'].includes(key))
    return [Math.min(g, Math.max(1.8, g * 0.44)), g * 1.3, 0]
  if (['nut', 'choc', 'peanut', 'avocado'].includes(key)) return [g * 0.5, g * 1.5, 0]
  if (
    ['banana', 'kiwi', 'juice', 'mango', 'apple', 'dates', 'jam', 'honey', 'berry', 'blue'].includes(key)
  )
    return [g * (snack ? 0.5 : 0.76), g * (snack ? 1.45 : 1.15), 4]
  if ((real || !key) && g >= 15 && n[0] > 0) {
    if (n[1] >= 7 && n[1] / n[0] > 0.07) return [g, Math.max(g, Math.min(g * 1.7, 350)), 1]
    if (n[0] >= 75) return [g * 0.45, g * 1.8, 0]
  }
  return [g, g, 0]
}
// Smallest practical weights in grams for specific dishes.
const recipeMinimums = {
  s8: { bread: 30, kiwi: 35 },
  s7: { bread: 20 },
  s6: { corn: 32 },
  s9: { cakes: 28 },
  s10: { oats: 20 },
  b3: { oats: 32 },
  b2: { oats: 32 },
  l15: { white: 34 },
  d1: { potato: 135 },
  d5: { white: 42 },
  d11: { pasta: 42 },
  l7: { white: 32 },
  l21: { ciabatta: 46 },
  l6: { bun: 52 },
}
// Additional protein allocated to the other meals on days with a lower-protein slot.
const proteinShares = {
  b1: 39,
  b2: 39,
  b3: 36,
  s2: 29,
  s3: 29,
  s5: 25,
  l1: 50,
  l4: 48,
  l5: 50,
  l6: 46,
  l7: 49,
  d2: 56,
  d4: 49,
  d6: 53,
}
function rebalance(parts, goal, slot, id) {
  const pool = parts.map(({ key, g, n }) => {
    let [min, max, rank] = portionBounds(key, g, n, slot === 2)
    if (id === 's1' && key === 'kiwi') min = 28
    // Keep enough starch for the dish to work, including its pre-training component.
    if (recipeMinimums[id]?.[key]) min = Math.min(g, recipeMinimums[id][key])
    if (id === 's8' && key === 'milk') max = g
    if (key === 'milkSoy') max = Math.min(max, g + 40)
    if (id === 'b3' && ['banana', 'berry', 'honey'].includes(key)) min = g * 0.53
    if (id === 'b2' && ['banana', 'honey'].includes(key)) min = g * 0.6
    return { g, min, max, rank, cal: n[0] / 100, pro: n[1] / 100 }
  })
  const total = (w, j) => pool.reduce((s, f, i) => s + w[i] * f[j], 0)
  const base = pool.map((f) => f.g)
  // Spread the energy change over starch and fat first, then sweet toppings.
  function balance(grams) {
    for (const rank of [0, 4]) {
      const delta = goal.kcal - total(grams, 'cal')
      const space = pool.map((r, i) => (r.rank === rank ? (delta < 0 ? r.min : r.max) - grams[i] : 0))
      const available = total(space, 'cal')
      if (Math.abs(available) > 1e-7 && delta * available > 0) {
        const factor = Math.min(1, delta / available)
        for (let i = 0; i < pool.length; i++)
          grams[i] = Math.min(pool[i].max, Math.max(pool[i].min, grams[i] + space[i] * factor))
      }
    }
    return grams
  }
  const initial = total(base, 'pro')
  // The hash is a lower protein lunch. Cover that day's balance with the burger
  // and yoghurt rather than more eggs. Likewise keep salmon sides substantial.
  const desired = proteinShares[id] ? (proteinShares[id] * goal.dailyProtein) / 152 : goal.protein
  const want = Math.max(desired, initial) + 0.16
  let grams = balance([...base])
  const order = pool
    .map((r, i) => i)
    .filter((i) => [1, 2, 3].includes(pool[i].rank) && pool[i].max > pool[i].g)
    .sort((a, b) => pool[a].rank - pool[b].rank || pool[b].pro - pool[a].pro)
  for (const i of order) {
    if (total(grams, 'pro') >= want) break
    let l = grams[i],
      h = pool[i].max,
      best = grams
    for (let step = 0; step < 12; step++) {
      const t = (l + h) / 2,
        trial = [...grams]
      trial[i] = t
      balance(trial)
      if (total(trial, 'cal') > goal.kcal + 1 || total(trial, 'pro') >= want) h = t
      else l = t
      if (total(trial, 'cal') <= goal.kcal + 1 && total(trial, 'pro') > total(grams, 'pro')) best = trial
    }
    grams = best
  }
  return grams.map((g, i) =>
    g === base[i]
      ? g
      : Math.max(0.1, pool[i].cal > 4 || g < 10 ? Math.round(g * 10) / 10 : Math.round(g)),
  )
}
function composeMeal(id, opts = {}) {
  const goals = opts.goals ?? targetAt(targetDate()),
    slot = opts.slot ?? mealSlot(id)
  const saved = state.imports[id]
  if (
    !goals.protein ||
    opts.old ||
    opts.classic ||
    opts.heat === null ||
    (opts.locked && !opts.goals) ||
    slot < 0
  ) {
    const m = standardMeal(id, opts)
    if (opts.goals && !opts.locked) m.goals = goals
    return m
  }
  const size = opts.size
  const meal = standardMeal(id, { ...opts, size: undefined })
  const goal = slotGoal(slot, goals)
  const rows = Object.entries(meal.parts).map(([role, g]) => ({
    role,
    key: meal.map[role],
    g,
    n: DATA.db[meal.map[role]],
  }))
  for (const [key, g] of Object.entries(meal.flavour?.garnish || {}))
    rows.push({ key, g, n: DATA.db[key] })
  // A fresh import or explicit edit is an exact serving until the next goal change.
  const exact =
    saved?.basis &&
    saved.basis.kcal === goals.kcal &&
    saved.basis.protein === goals.protein &&
    mealSlot(id) === slot
  const fitted = exact ? rows.map((r) => r.g) : rebalance(rows, goal, slot, id)
  meal.q = {}
  meal.size = size
  meal.standardParts = {}
  meal.slot = slot
  meal.goals = goals
  rows.forEach(({ role, key }, i) => {
    const g =
      role && size?.grams?.[role] !== undefined ? size.grams[role] : scaledGrams(fitted[i], size?.pct)
    if (role) {
      meal.standardParts[role] = fitted[i]
      meal.parts[role] = g
    } else meal.flavour.garnish[key] = g
    addQty(meal.q, { [key]: g })
  })
  meal.v = calculate(meal.q)
  meal.price = cost(meal.q)
  return meal
}
