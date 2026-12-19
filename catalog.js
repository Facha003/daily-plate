'use strict'
// Approximate total time. Overnight oats need additional chilling.
const prepMinutes = {
  s11: 1,
  s12: 8,
  s13: 1,
  s14: 4,
  s9: 3,
  s10: 5,
  l12: 25,
  b7: 25,
  s6: 3,
  s7: 5,
  s8: 12,
  l11: 25,
  b1: 10,
  b2: 5,
  b3: 20,
  b4: 15,
  b5: 35,
  b6: 15,
  s1: 12,
  s2: 5,
  s3: 5,
  s4: 5,
  s5: 5,
  l1: 35,
  l2: 20,
  l3: 35,
  l4: 25,
  l5: 25,
  l6: 25,
  l7: 40,
  l8: 20,
  l9: 20,
  l10: 25,
  d1: 35,
  d2: 30,
  d3: 35,
  d4: 25,
  d5: 35,
  d6: 30,
  d7: 30,
  d8: 35,
  d9: 40,
  d10: 20,
  d11: 20,
  quick: 2,
}
const featuredNutrient = {
  s11: 9,
  s12: 2,
  s13: 8,
  s14: 2,
  s9: 2,
  s10: 2,
  l12: 8,
  b7: 7,
  s6: 2,
  s7: 9,
  s8: 8,
  l11: 8,
  b1: 6,
  b2: 6,
  b3: 7,
  s1: 0,
  s2: 2,
  s3: 2,
  l1: 8,
  l2: 8,
  l3: 7,
  l4: 8,
  l5: 7,
  l6: 8,
  l7: 7,
  d1: 1,
  d2: 10,
  d3: 1,
  d4: 4,
  d5: 1,
  d6: 3,
  d7: 9,
  quick: 6,
  d9: 7,
  d8: 3,
  d10: 1,
  l8: 8,
  l10: 6,
  l9: 10,
  b4: 0,
  b5: 6,
  b6: 8,
  d11: 7,
  s4: 2,
  s5: 6,
}
const tags = [
  'All',
  'Pre-workout',
  'New',
  'My versions',
  'Imported',
  'Saved',
  'Mains',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snack',
  'No cook',
  'Dairy-free',
]
const defaultFilters = () => ({ cost: 0, protein: 0, time: 0, kcal: 0 })
let filters = defaultFilters(),
  sortMode = 'featured'
function resetCatalog() {
  category = 'All'
  search = ''
  filters = defaultFilters()
  sortMode = selecting === null ? 'featured' : 'closest'
}
function prepTime(m) {
  if (m.cookbook) return kitchenMinutes(m)
  if (importedID(m.id)) return state.imports[m.id].minutes
  if (m.q.cookedRice && ['l7', 'b13'].includes(m.id)) return m.id === 'l7' ? 20 : 15
  if (m.id === 'plate') return m.q.rice ? 40 : m.q.potato ? 30 : m.q.white ? 25 : 20
  if (m.id === 'b2' && m.q.oats) return Infinity
  return Math.max(prepMinutes[m.id] || 20, m.q.rice ? 35 : 0)
}
const timeLabel = (m) =>
  Number.isFinite(prepTime(m)) ? prepTime(m) + ' min' : m.cookbook ? '5 min + overnight' : 'Overnight'
const noCooking = (m) =>
  ['quick', 's4', 's9', 's10', 's11', 's13', 's14'].includes(m.id) ||
  (m.id === 's6' && !m.q.oats) ||
  (m.id === 's2' && !!m.q.choc) ||
  (m.id === 's1' && !m.q.egg)
const libraryKey = (text) =>
  searchKey(text)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const keywords = {
  s11: 'medjool dadler',
  s13: 'juice appelsin',
  s14: 'dairy free mango banana',
  d8: 'korean koreansk risbolle bibimbap',
  d9: 'air fryer airfryer sprø crispy',
  d10: 'air fryer airfryer',
  l8: 'tzatziki greek kebab',
  l10: 'satay nudler spaghetti',
  l9: 'tortilla smashburger taco',
  b4: 'cilbir tyrkiske egg',
  b5: 'baked oats bakt havregrøt',
  b6: 'arme riddere',
  s4: 'shake smoothie',
  s5: 'banansplitt dessert',
  l4: 'air fryer airfryer',
  l6: 'air fryer airfryer',
  d1: 'air fryer airfryer',
  d2: 'air fryer airfryer',
  d6: 'air fryer airfryer',
  d7: 'air fryer airfryer',
}
const byNutrient = (mode) => (mode.startsWith('micro-') ? Number(mode.slice(6)) : null)
function dairyFree(m) {
  if (Object.keys(m.q).some((k) => state.foods[k]?.dairy)) return false
  return !['skyr', 'yog', 'milk', 'milk1', 'cream', 'parm', 'butter', 'cheddar'].some((k) => m.q[k])
}
function inCategory(m, group) {
  if (group === 'Dairy-free') return dairyFree(m)
  if ((group === 'Mains' || group === 'Lunch') && m.id === 'b7') return true
  if (group === 'Pre-workout') return !!timingGuide[m.id]
  if (group === 'My versions') return !!state.imports[m.id]?.origin
  if (group === 'Imported') return importedID(m.id) && !state.imports[m.id]?.origin
  if (group === 'All') return true
  if (group === 'New') return !!collection[m.id]
  if (group === 'Saved') return m.id === 'plate' || state.likes.includes(m.id)
  if (group === 'Mains') return ['Lunch', 'Dinner', 'My recipe', 'No cook'].includes(types(m.id))
  if (group === 'No cook') return noCooking(m)
  return types(m.id) === group
}
function recipeList({
  group = 'All',
  text = '',
  sort = 'featured',
  limits = defaultFilters(),
  target = null,
} = {}) {
  const saved = state.plates.map((a, index) => ({
    m: sizedMeal('plate', state.dairy, a, a.size, target?.i),
    index,
  }))
  const menu = [
    ...libraryCopies().reverse(),
    ...quickPhotos,
    ...optionPhotos,
    ...photoOrder.filter((id) => !optionPhotos.includes(id) && !quickPhotos.includes(id)),
    ...ids.filter((id) => id !== 'plate' && !collection[id]),
  ]
  const terms = libraryKey(text).split(' ').filter(Boolean)
  const focus = byNutrient(sort)
  const list = [...saved, ...menu.map((id) => ({ m: composeMeal(id, { slot: target?.i }) }))].filter(
    ({ m }) => {
      if (!inCategory(m, group)) return false
      if (
        (limits.cost && (partialCost(m.q) || m.price > limits.cost)) ||
        (limits.protein && m.v[1] < limits.protein) ||
        (limits.time && prepTime(m) > limits.time) ||
        (limits.kcal && m.v[0] > limits.kcal)
      )
        return false
      if (!terms.length) return true
      const q = m.q
      const words = libraryKey(
        [
          m.name,
          types(m.id),
          keywords[m.id],
          dairyFree(m) ? 'dairy free dairyfree melkefri' : '',
          timingGuide[m.id] ? 'pre workout preworkout før trening gym' : '',
          q.salmon && q.pasta ? 'laksepasta' : '',
          q.salmon && q.wrap ? 'laksetaco' : '',
          q.orange && (q.thigh || q.breast) ? 'appelsinkylling' : '',
          q.wrap && (q.thigh || q.breast) ? 'kyllingwrap' : '',
          ...Object.keys(q).flatMap((k) => [label(k), norsk[k], word(k)]),
        ].join(' '),
      )
      return terms.every((t) => words.includes(t))
    },
  )
  function rank(m) {
    if (
      sort === 'featured' &&
      ['All', 'New'].includes(group) &&
      !terms.length &&
      !Object.values(limits).some(Boolean)
    ) {
      if (importedID(m.id) || m.id === 'plate') return -3
      if (fresh[m.id]) return fresh[m.id].original ? -2 : -1
    }
    if (group === 'Pre-workout' && sort === 'featured') return Object.keys(timingGuide).indexOf(m.id)
    if (focus !== null) {
      const n = microData(m.q, focus)
      if (n.empty) return Infinity
      return focus === sodiumIndex ? n.total : -n.total
    }
    if (sort === 'price') return partialCost(m.q) ? Infinity : m.price
    if (sort === 'time') return prepTime(m)
    if (sort === 'protein') return -m.v[1]
    if (sort === 'fibre') return -m.v[4]
    if (sort === 'closest' && target) {
      if (m.id === target.id && JSON.stringify(m.q) === JSON.stringify(target.q)) return Infinity
      return Math.abs(m.v[0] - target.v[0])
    }
    return 0
  }
  for (const row of list) row.rank = rank(row.m)
  return list.sort((a, b) => a.rank - b.rank)
}
function projected(list, div, days = [{ items: list }]) {
  return { div, ...microCoverage(days), plan: sum(list).map((n) => n / div) }
}
function projectMeal(m, i, ms = planned(sel)) {
  return projected(
    ms.map((item) => (item.i === i ? m : item)),
    1,
  )
}
function projectWeek(m, i, dateKey, week = nutritionStats(dateKey, true)) {
  const days = week.days.map(({ key, items }) => ({
    key,
    items: items.map((item) => (key === dateKey && item.i === i ? m : item)),
  }))
  return projected(
    days.flatMap((d) => d.items),
    7,
    days,
  )
}
function assignedDay(m, i) {
  const projected = projectMeal(m, i),
    focus = byNutrient(sortMode)
  const d = focus === null ? null : microData(projected.p, focus)
  return (
    summary(projected.plan) +
    (d
      ? `<br>${microLabels[focus]} · ${measureMicro(d.total, focus)}${d.missing.length ? '*' : ''}`
      : '')
  )
}
function swapPreview(m, i) {
  const ms = planned(sel),
    before = projectMeal(ms[i], i, ms),
    after = projectMeal(m, i, ms)
  const old = goalRows(before, true),
    rows = goalRows(after, true)
  const met = (r) => r.met && !r.high,
    count = (list) => list.filter(met).length
  const week = nutritionStats(sel, true),
    projection = projectWeek(m, i, sel, week)
  const weekBefore = goalRows(week, true),
    weekAfter = goalRows(projection, true)
  const weekChange = weekAfter
    .filter((row) => met(row) !== met(weekBefore[row.i]))
    .map((row) => (met(row) ? '+ ' : '− ') + microLabels[row.i])
  const focus = byNutrient(sortMode)
  const changes = rows.filter(
    (r) => r.i === focus || r.high !== old[r.i].high || met(r) !== met(old[r.i]),
  )
  return `<details class="newDay"><summary><span><b>Day with this swap</b><span class="small">${summary(after.plan)}</span></span>${svg('ChevronDown', 17)}</summary>
 <p>${signed(after.plan[0] - before.plan[0], ' kcal')} · ${signed(after.plan[1] - before.plan[1], ' g protein')} · ${partialCost(m.q) || partialCost(ms[i].q) ? 'Price incomplete' : signed(m.price - ms[i].price, ' kr')}</p>
 <p>Daily goals · ${count(old)} → ${count(rows)} of 19</p>
 ${changes.map(({ i, value, high }) => `<div class="dayShift"><b>${microLabels[i]}</b><span>${measureMicro(old[i].value.total, i)}${old[i].value.missing.length ? '*' : ''} → ${measureMicro(value.total, i)}${value.missing.length ? '*' : ''}${high ? ' · Review' : ''}</span></div>`).join('')}
 <p>Weekly average · ${week.microDiv && projection.microDiv ? `${count(weekBefore)} → ${count(weekAfter)} of 19 goals` : 'Micronutrients not tracked for a full comparison'}</p>
 <span class="small">${summary(projection.plan)} per day${weekChange.length ? '<br>' + weekChange.join(' · ') : ''}</span>
 <p class="small">${before.manualCount || projection.manualCount ? 'Micronutrients use recipe subtotals for the day and exclude days with manual food from weekly averages. ' : ''}Estimates for planned meals. * Some food values are missing.</p></details>`
}
const catalogRows = () =>
  recipeList({
    group: category,
    text: search,
    sort: sortMode,
    limits: filters,
    target: selecting === null ? null : day(sel)[selecting],
  })
function cardBadge(m, focus) {
  if (category === 'Pre-workout' && focus === null)
    return `<span class="foodBadge">${timingGuide[m.id].time + ' before'}</span>`
  let i = focus ?? featuredNutrient[m.id] ?? (m.q.salmon ? 1 : m.q.beef ? 10 : 7),
    d = microData(m.q, i)
  if (focus === null && (d.empty || d.total <= 0)) {
    i = 7
    d = microData(m.q, i)
  }
  return `<span class="foodBadge">${microLabels[i]} <strong>${d.empty ? '—' : measureMicro(d.total, i) + (d.missing.length ? '*' : '')}</strong></span>`
}
function catalogCards(rows) {
  const focus = byNutrient(sortMode)
  if (
    !rows.length &&
    category === 'My versions' &&
    !libraryCopies().some((id) => state.imports[id].origin)
  )
    return '<div class="empty libEmpty"><b>Make a recipe your own</b>Open any recipe, tap Customise recipe, then save your version here.</div>'
  if (!rows.length)
    return `<div class="empty libEmpty"><b>${category === 'Saved' && !state.likes.length && !state.plates.length ? 'Tap a heart to save a recipe.' : 'No matches with these filters.'}</b>${textbtn('Show all recipes', 'libClear', 'RotateCcw')}</div>`
  const cards = rows
    .map(({ m, index }) => {
      const action = m.id === 'plate' ? 'savedPlate:' + index : 'recipe:' + m.id
      return `<article class="food${m.id === 'plate' ? ' myFood' : ''}">
   <button data-a="${action}" class="main">${im(m.id, '', true)}
   <div class="copy">
    <span class="libCaption"><span>${types(m.id)}</span><span>${costText(m)}</span></span>
    <h3>${m.name}</h3><span class="libMacros"><span>${num(m.v[0])} kcal</span><span>${num(m.v[1])} g protein</span></span>
    ${cardBadge(m, focus)}</div><span class="foodTime">${svg('Clock3', 13)}${timeLabel(m)}</span>
   </button>${m.id === 'plate' ? '' : fav(m.id)}</article>`
    })
    .join('')
  return (
    cards +
    '<p class="small libFoot">Estimated times and food costs per serving. AI-generated food photos illustrate serving ideas. Dairy-free uses the listed ingredients. Check packaged foods for milk. * Some nutrient values are missing. Overnight oats take 5 minutes to mix, then chill overnight.</p>'
  )
}
const activeFilters = () => Object.values(filters).filter(Boolean).length
const resultText = (rows) => rows.length + ' recipe' + (rows.length === 1 ? '' : 's')
function updateCards() {
  const rows = catalogRows()
  $('.catalog').innerHTML = catalogCards(rows)
  $('#libCount').textContent = resultText(rows)
}
function sortOptions() {
  const items = {
    ...(selecting === null ? {} : { closest: 'Similar calories' }),
    featured: 'Featured',
    price: 'Lowest cost',
    time: 'Quickest',
    protein: 'Most protein',
    fibre: 'Most fibre',
  }
  const option = (k, t) => `<option value="${k}" ${sortMode === k ? 'selected' : ''}>${t}</option>`
  return (
    Object.entries(items)
      .map(([k, t]) => option(k, t))
      .join('') +
    '<optgroup label="Most per serving">' +
    microLabels
      .slice(0, sodiumIndex)
      .map((name, i) => option('micro-' + i, name))
      .join('') +
    '</optgroup>' +
    option('micro-' + sodiumIndex, 'Lowest sodium')
  )
}
function recipesPage() {
  const rows = catalogRows(),
    active = activeFilters(),
    mic = byNutrient(sortMode)
  const selected = selecting !== null ? day(sel)[selecting] : null
  return `<div class="heading libHead">
 <div class="row"><h1>${selected ? 'Swap ' + slots[selecting].toLowerCase() : 'Recipes'}</h1>
 ${selected ? textbtn('Cancel', 'cancel') : `<button class="libBuild importAdd" data-a="imp:start">${svg('Plus', 17)} Import recipe</button>`}</div>
 ${selected ? '' : `<div class="importShort">${textbtn('Build a plate', 'build', 'Salad')}${textbtn('Scan barcode', 'imp:quick', 'Smartphone')}</div>`}
 ${leftoverShortcut()}
 <div class="libSearch"><div class="search">${svg('Search', 19)}<input id="search" type="search" placeholder="Chicken, laks, taco…" aria-label="Search recipes in English or Norwegian" value="${esc(search)}"></div>
 <button class="libFilter ${active ? 'selected' : ''}" data-a="filters">${svg('SlidersHorizontal', 18)} Filters${active ? ' · ' + active : ''}</button></div></div>
 ${selected ? `<p class="currentSwap">${fmt(sel)} · Replacing <b>${selected.name}</b> · ${summary(selected.v)}</p>` : ''}
 <div class="tabs libTabs">${tags.map((t) => `<button aria-pressed="${category === t}" class="pill ${category === t ? 'on' : ''}" data-a="category:${t}">${t === 'Saved' ? svg('Heart', 15) : ''}${t}${t === 'New' ? ' · ' + photoOrder.length : ''}</button>`).join('')}</div>
 <div class="libSort"><span class="small" id="libCount" aria-live="polite">${resultText(rows)}</span>
 <label><span>Sort by</span><select aria-label="Sort recipes" id="libOrder">${sortOptions()}</select>${svg('ChevronDown', 15)}</label></div>
 ${active || mic !== null ? `<div class="libActive"><span>${[filters.time && filters.time + ' min or less', filters.cost && 'Up to ' + filters.cost + ' kr', filters.protein && filters.protein + ' g protein or more', filters.kcal && 'Up to ' + filters.kcal + ' kcal', mic !== null && (mic === sodiumIndex ? 'Lowest sodium first' : 'Most ' + microLabels[mic].toLowerCase() + ' first')].filter(Boolean).join(' · ')}</span>${textbtn('Clear', 'libClear')}</div>` : ''}
 <div class="catalog">${catalogCards(rows)}</div>`
}
function filterDialog() {
  function field(k, title, unit, options) {
    return `<label class="field">${title}<select name="${k}"><option value="0">Any</option>${options.map((n) => `<option value="${n}" ${filters[k] === n ? 'selected' : ''}>${n} ${unit}</option>`).join('')}</select></label>`
  }
  modal(
    'Filter recipes',
    `<form id="libraryFilters">
 ${field('time', 'Maximum time', 'min', [5, 10, 15, 20, 25, 30, 40])}
 ${field('cost', 'Maximum cost per serving', 'kr', [25, 30, 35, 40, 45, 50, 55, 60, 70])}
 ${field('protein', 'Minimum protein', 'g', [15, 20, 25, 30, 35, 40, 45, 50])}
 ${field('kcal', 'Maximum calories', 'kcal', [300, 350, 450, 500, 550, 600, 650, 700, 750])}
 <p class="small">Based on unrounded amounts and your prices. Sort by a vitamin or mineral to see which recipes provide the most per serving.</p></form>`,
    btn('Reset', 'filterReset', '', 'ghost') +
      '<button class="btn" type="submit" form="libraryFilters" id="useFilters">Show recipes</button>',
  )
  countFiltered()
}
function readFilters() {
  const data = new FormData($('#libraryFilters'))
  return Object.fromEntries(Object.keys(filters).map((k) => [k, Number(data.get(k))]))
}
function countFiltered() {
  const n = recipeList({ group: category, text: search, limits: readFilters() }).length
  $('#useFilters').textContent = 'Show ' + n + ' recipe' + (n === 1 ? '' : 's')
}
