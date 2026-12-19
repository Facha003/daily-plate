'use strict'
// Leftovers belong to a particular serving. Nutrition always sees the full meal.
// At checkout, subtract only what that serving still uses after any further edits.
function neededFood(amounts, used) {
  const q = { ...amounts }
  for (const [key, amount] of Object.entries(used || {})) {
    if (!q[key]) continue
    const rest = Math.round((q[key] - amount) * 10) / 10
    if (rest > 0) q[key] = rest
    else delete q[key]
  }
  return q
}
const leftoverTerms = {
  'cooked chicken': 'cookedBreast',
  'cooked chicken breast': 'cookedBreast',
  'stekt kylling': 'cookedBreast',
  'cooked chicken thigh': 'cookedThigh',
  'cooked chicken thighs': 'cookedThigh',
  'stekt kyllinglar': 'cookedThigh',
  'chicken thigh fillet': 'thigh',
  'chicken thigh fillets': 'thigh',
  thighs: 'thigh',
  'beef mince': 'beef',
  'minced beef': 'beef',
  'lean mince': 'beef',
  'ground beef': 'beef',
  'meat mince': 'beef',
  beef: 'beef',
  milk: 'milk',
  wraps: 'wrap',
  tortillas: 'wrap',
  toast: 'bread',
  bread: 'bread',
  brod: 'bread',
  'spring onions': 'onion',
  'red onions': 'red',
  'white onion': 'yellow',
  onions: 'yellow',
  onion: 'yellow',
  lok: 'yellow',
  lettuce: 'lettuce',
  pepper: 'pepper',
  peppers: 'pepper',
  blueberries: 'blue',
  raspberries: 'berry',
  spinach: 'spinach',
  butter: 'butter',
  salad: 'lettuce',
  skyr: 'skyr',
  'greek yoghurt': 'yog',
  'greek yogurt': 'yog',
  yoghurt: 'yog',
  yogurt: 'yog',
  'cooked rice': 'cookedRice',
  'rice cooked': 'cookedRice',
  eggs: 'egg',
  egg: 'egg',
  ris: 'white',
  'white rice': 'white',
  stock: 'stock',
  'chicken stock': 'stock',
  penne: 'penne',
  pasta: 'penne',
  oats: 'oats',
}
function leftoverFood(text) {
  const q = foodQuery(text),
    alias = aliasMap.get(q)
  if (Object.hasOwn(leftoverTerms, q)) return leftoverTerms[q]
  if (fixedFoods.has(alias)) return alias
  const candidates = [...fixedFoods].filter((k) => k !== 'oldBagel')
  if (!q) return
  const exact = candidates.find((k) =>
    [word(k), label(k), norsk[k]].some((name) => name && foodQuery(name) === q),
  )
  return (
    exact ||
    candidates.find((k) => !pantryProxy[k] && DATA.urls[k] === foodSlug + alias + '/') ||
    Object.keys(state.foods).find((k) => foodQuery(label(k)) === q)
  )
}
function parseLeftovers(input) {
  const have = {},
    errors = []
  const chunks = input
    .trim()
    .split(/\s+(?:and|og)\s+|\s*(?:\n|;|,(?!\d)|\+|&)\s*/i)
    .filter(Boolean)
  for (const raw of chunks) {
    const line = raw
      .trim()
      .replace(/^[-•*]\s*/, '')
      .replace(/(\d),(\d)/g, '$1.$2')
    const part =
      /^(\d+(?:\.\d+)?)\s*(?:(kilograms?|kg|gram(?:s|mer)?|gr|g|stk\.?|pcs?|ml)(?=\s|$))?\s*(.+)$/i.exec(
        line,
      )
    const reverse = /^(.+?)\s+(\d+(?:\.\d+)?)\s*(g|kg|ml)$/i.exec(line)
    const [, amount, unit = '', name] = reverse ? [null, reverse[2], reverse[3], reverse[1]] : part || []
    const k = name && leftoverFood(name)
    const count = !unit || /^(stk|pc)/i.test(unit)
    const factor = count ? { egg: 55, wrap: 40, kiwi: 80 }[k] : /^k/i.test(unit) ? 1000 : 1
    const g = Math.round(Number(amount) * factor * 10) / 10
    if (
      !k ||
      !factor ||
      !g ||
      g + (have[k] || 0) > 5000 ||
      (/^ml$/i.test(unit) && !isDrink(k)) ||
      (count && !Number.isInteger(+amount))
    ) {
      errors.push(raw)
      continue
    }
    addQty(have, { [k]: g })
  }
  return { have, errors }
}
const slotRanges = [
  [520, 600, 32],
  [620, 700, 42],
  [280, 350, 22],
  [620, 700, 42],
]
function leftoverFit(m, i) {
  const [lo, hi, protein] = slotRange(i, m.goals ?? targetAt(targetDate()))
  return m.v[0] >= lo && m.v[0] <= hi && m.v[1] >= protein
}
// A saved import may use a local key for the very same Norwegian table row.
function pantryEquivalent(k) {
  const f = state.foods[k]
  if (f?.source !== 'mt') return k
  return (
    [...fixedFoods].find((key) => !pantryProxy[key] && DATA.urls[key] === foodSlug + f.ref + '/') || k
  )
}
function matchServing(base, have, i, goals = base.goals ?? targetAt(targetDate())) {
  const map = { ...base.map },
    picked = {},
    reserved = new Set()
  // Reserve direct matches first so a substitution cannot steal another ingredient.
  for (const direct of [true, false]) {
    for (const k of Object.keys(have)) {
      if (picked[k]) continue
      const role = Object.keys(map).find(
        (r) =>
          !reserved.has(r) &&
          (direct
            ? map[r] === k || pantryEquivalent(map[r]) === k
            : [r, ...options(base.id, r)].includes(k)),
      )
      if (!role) continue
      if (!direct) map[role] = k
      reserved.add(role)
      picked[k] = role
    }
  }
  if (!reserved.size) return null
  const m = composeMeal(base.id, { swaps: map, slot: i, goals })
  const used = {},
    taken = {},
    grams = {}
  for (const [k, role] of Object.entries(picked)) {
    // Large packages need several meals. Show the unused balance rather than
    // turning a whole bottle of oil or bag of rice into a single serving.
    const g = Math.min(have[k], scaledGrams(m.parts[role], 200))
    grams[role] = g
    taken[k] = g
    used[map[role]] = g
  }
  const make = () =>
    composeMeal(m.id, { swaps: map, slot: i, goals, size: compactSize(100, { ...grams }) })
  let meal = make()
  // Keep the requested amounts fixed. If needed, balance an unclaimed
  // protein or starch, within a practical range of the normal portion.
  const [lo, hi, min] = slotRange(i, goals)
  const edit = (foods, axis, goal) => {
    const r = Object.keys(map).find(
      (r) => !reserved.has(r) && foods.includes(foodRole(map[r])) && DATA.db[map[r]][axis] > 0,
    )
    if (!r) return
    const g = m.parts[r],
      delta = ((goal - meal.v[axis]) * 100) / DATA.db[map[r]][axis]
    grams[r] = Math.max(1, Math.round(Math.max(g * 0.45, Math.min(g * 1.65, g + delta))))
    meal = make()
  }
  if (!importedID(m.id) || goals.protein) {
    if (meal.v[1] < min) edit(['thigh', 'breast', 'beef', 'salmon', 'skyr', 'yog'], 1, min + 2)
    if (meal.v[0] < lo || meal.v[0] > hi)
      edit(
        ['potato', 'white', 'bread', 'penne', 'oats', 'pasta', 'basmati', 'cookedRice'],
        0,
        (lo + hi) / 2,
      )
  }
  // If a large remainder cannot fit in one serving, try a smaller share and
  // show the balance. Never round a fractional egg up past the available weight.
  if (meal.v[0] > hi && !importedID(m.id)) {
    const byEnergy = Object.keys(picked).sort(
      (a, b) => taken[b] * DATA.db[map[picked[b]]][0] - taken[a] * DATA.db[map[picked[a]]][0],
    )
    for (const k of byEnergy) {
      const r = picked[k],
        food = map[r],
        rate = DATA.db[food][0]
      if (meal.v[0] <= hi || !rate || taken[k] <= m.parts[r] * 1.5) continue
      const target = Math.max(
        m.parts[r],
        Math.floor(taken[k] - ((meal.v[0] - (lo + hi) / 2) * 100) / rate),
      )
      grams[r] = target
      taken[k] = target
      used[food] = target
      meal = make()
    }
  }
  const remaining = neededFood(have, taken)
  const score =
    Object.keys(taken).length * 1000 +
    (!Object.keys(remaining).length ? 500 : 0) +
    (leftoverFit(meal, i) ? 150 : 0) -
    Math.abs(meal.v[0] - (lo + hi) / 2) / 2 -
    Math.max(0, min - meal.v[1]) * 4
  return { meal, used, taken, remaining, score, i }
}
function leftoverMatches(have, k, slot = -1) {
  const meals = day(k),
    result = []
  for (const id of [...ids, ...libraryCopies()]) {
    if (id === 'plate') continue
    const i = id === 'quick' ? 1 : slots.indexOf(types(id))
    if (i < 0 || (slot !== -1 && i !== slot)) continue
    const match = matchServing(composeMeal(id, { goals: targetAt(k), slot: i }), have, i, targetAt(k))
    if (!match) continue
    result.push({ ...match, k, previous: meals[i] })
  }
  return result.sort(
    (a, b) =>
      Number(a.previous.done) - Number(b.previous.done) ||
      b.score - a.score ||
      a.meal.price - b.meal.price,
  )
}
function leftoverUpdate(row) {
  const { meal: m, used, pack } = row
  // A remainder from a pack must still be purchased as part of that pack.
  return { id: m.id, done: false, swaps: m.map, size: m.size, ...(!pack && { used }) }
}
const usualPacks = {
  thigh: 400,
  breast: 400,
  beef: 400,
  salmon: 500,
  skyr: 450,
  yog: 350,
  wrap: 320,
  bread: 750,
  spinach: 450,
  pepper: 300,
  cabbage: 1000,
  potato: 2000,
  carrot: 1000,
  white: 1000,
  pasta: 500,
  penne: 500,
  oats: 1000,
  berry: 400,
  blue: 400,
  cream: 300,
}
function packBalances(w) {
  const { qty } = weekTotals(w)
  return Object.entries(usualPacks)
    .filter(([key]) => qty[key])
    .map(([key, defaultPack]) => {
      const size = state.packs?.[key] || defaultPack,
        total = qty[key],
        count = Math.ceil(total / size)
      return { key, size, total, count, left: Math.round((size * count - total) * 10) / 10 }
    })
}
function packIdeas(w, pack, from) {
  if (!pack?.left) return []
  const { key, left } = pack
  const bases = [...ids, ...libraryCopies()].filter((id) => id !== 'plate').map((id) => buildMeal(id))
  const best = new Map()
  for (let d = 6; d >= 0; d--) {
    const k = shift(w, d)
    if (k <= from) break
    const meals = day(k)
    for (const base of bases) {
      const i = base.id === 'quick' ? 1 : slots.indexOf(types(base.id)),
        previous = meals[i]
      if (!previous || previous.done || state.dates[k]?.[i]?.used) continue
      // Replacing a meal releases its existing allocation from this pack.
      const old = previous.q[key] || 0
      const available = Math.round((old + left) * 10) / 10
      let row = matchServing(base, { [key]: available }, i, targetAt(k))
      if (
        row &&
        (!leftoverFit(row.meal, i) || row.meal.q[key] <= old) &&
        base.q[key] > old &&
        base.q[key] < available
      )
        row = matchServing(base, { [key]: base.q[key] }, i, targetAt(k))
      if (!row || !row.meal.q[key] || row.meal.q[key] <= old || !leftoverFit(row.meal, i)) continue
      const net = Math.round((row.meal.q[key] - old) * 10) / 10
      const score =
        (net === left ? 300 : 0) +
        (net / left) * 200 +
        (previous.id === base.id ? -80 : 0) -
        Math.abs(row.meal.v[0] - previous.v[0]) / 3
      if (!best.has(base.id) || best.get(base.id).score < score)
        best.set(base.id, { ...row, score, k, previous, pack, net })
    }
  }
  return [...best.values()].sort((a, b) => b.score - a.score)
}

// Keep the input in memory until the user chooses a swap.
let leftovers
function leftoverShortcut() {
  return `<button class="useLeft" data-a="left:open">${svg('Salad', 21)}<span class="grow">Use leftovers</span>${svg('ChevronRight', 17)}</button>`
}
const leftSummary = (q) =>
  Object.entries(q)
    .map(([k, g]) => g + ' g ' + esc(word(k)))
    .join(' · ')
function shoppingLeftovers(w) {
  const packs = packBalances(w).filter((p) => p.left)
  const hint = packs.find((p) => ['thigh', 'beef', 'breast', 'skyr', 'yog'].includes(p.key)) || packs[0]
  const preview = hint && packIdeas(w, hint, today)[0]
  const credits = {}
  for (let j = 0; j < 7; j++) {
    const k = shift(w, j)
    if (!state.dates[k]) continue
    for (const m of day(k)) {
      if (m.manual) continue
      const used = state.dates[k]?.[m.i]?.used
      if (used)
        for (const [key, g] of Object.entries(used))
          if (m.q[key]) addQty(credits, { [key]: Math.min(g, m.q[key]) })
    }
  }
  return `<section class="packIntro">${leftoverShortcut()}
 ${Object.keys(credits).length ? `<p class="small">Already on hand · ${leftSummary(credits)}. Deducted below.</p>` : ''}
 <button class="packLink" data-a="left:packs"><span class="grow"><b>Finish a pack</b>
 <span class="meta">${hint ? `${hint.count} × ${hint.size} g ${esc(word(hint.key))} · ${hint.left} g left` : 'Check sizes and remainders'}</span>${preview ? `<span class="meta packIdea">${dayName(preview.k)} · ${preview.meal.name}</span>` : ''}</span>${svg('ChevronRight', 17)}</button></section>`
}
function leftoverStart(text = '') {
  leftovers = { text, k: shift(today, day(today).every((m) => m.done) ? 1 : 0), slot: -1, rows: [] }
  modal(
    'Use leftovers',
    `<div class="leftBox"><label for="leftInput">What do you have?</label>
 <p>Enter grams or count eggs. Separate foods with a comma or “and”. Use raw weights unless you write “cooked”. Choose halal meat and lactose-free dairy or Skyr.</p>
 <textarea id="leftInput" rows="3" maxlength="600" placeholder="2 eggs and 150 g cooked rice">${esc(text)}</textarea>
 <div class="leftExamples">${['120 g chicken thigh', '2 eggs and 150 g cooked rice'].map((s, i) => `<button class="pill" data-a="left:example:${i}">${s}</button>`).join('')}</div>
 <p id="leftError" role="alert"></p>
 <p class="small">English or Norwegian. One egg counts as 55 g without the shell. “Chicken” means breast and “rice” means white jasmine rice.</p>
 <p class="small">Only use safely stored leftovers. ${riceSafety}</p></div>`,
    btn('Find recipes', 'left:find', 'Search'),
  )
}
function matchCard(row, n) {
  const { meal: m, previous, remaining, i, k, pack, net, taken } = row
  const newDay = projectMeal(m, i, planned(k)).plan
  const dateText = k === today ? 'today' : k === shift(today, 1) ? 'tomorrow' : dayName(k) + ' ' + fmt(k)
  return `<article class="matchCard">
 <div class="matchHead">${im(m.id, 'thumb')}<div class="grow"><span class="tag">${slots[i]} · ${timeLabel(m)}</span><b>${m.name}</b><span class="meta">${summary(m.v)} · ${costText(m)}</span></div></div>
 <p class="matchUses">${pack ? `Uses ${net} g more ${esc(word(pack.key))} · ${Math.round((pack.left - net) * 10) / 10} g left` : 'Uses ' + leftSummary(taken)}</p>
 ${!pack && Object.keys(remaining).length ? `<p class="small">Still left · ${leftSummary(remaining)}</p>` : ''}
 ${leftoverFit(m, i) ? '' : '<p class="small deviation">Adjusted portion outside the usual ' + slots[i].toLowerCase() + ' range.</p>'}
 <details><summary>Ingredients & method</summary>
 ${copyRecipeButton(n)}${kitchenPanel(m)}
 <div class="portionList">${ingredientSections(m)
   .map(
     ([name, rows]) =>
       (name ? `<h4>${esc(name)}</h4>` : '') +
       rows
         .filter((r) => r.g)
         .map(({ k, g }) => `<div><span>${esc(label(k))}</span><b>${g} g</b></div>`)
         .join(''),
   )
   .join(
     '',
   )}</div>${Object.keys(m.q).some((key) => pantryProxy[key]) ? '<p class="small">Includes approximate nutrition matches. See the recipe card for sources.</p>' : ''}
 <ol>${method(m)
   .map((t) => `<li>${t}</li>`)
   .join('')}</ol></details>
 <p class="small">${previous.done ? slots[i] + ' already logged. Choose a different day.' : 'Replaces ' + previous.name}</p>
 ${previous.done ? '' : `<p class="matchDay">New day · ${summary(newDay)}</p>${btn('Swap into ' + dateText + ' · ' + slots[i].toLowerCase(), 'left:use:' + n, 'ArrowLeftRight')}`}</article>`
}
function showLeftoverMatches() {
  const { have, k, slot } = leftovers
  const rows = leftoverMatches(have, k, slot)
  leftovers.rows = rows
  const dates = [today, shift(today, 1)]
  modal(
    'Use leftovers',
    `<div class="leftBox">
 <div class="leftTop"><b class="grow">${leftSummary(have)}</b>${textbtn('Edit', 'left:edit')}</div>
 <p class="small">Swap one meal. Only the amount used comes off your shopping list. Nutrition includes the full serving.</p>
 <div class="leftDays">${dates.map((d, i) => `<button data-a="left:day:${i}" aria-pressed="${k === d}">${i ? 'Tomorrow' : 'Today'} · ${fmt(d)}</button>`).join('')}</div>
 <div class="leftExamples">${['All', ...slots].map((title, i) => `<button class="pill ${slot === i - 1 ? 'on' : ''}" data-a="left:slot:${i - 1}" aria-pressed="${slot === i - 1}">${title}</button>`).join('')}</div>
 <p class="small" role="status">${rows.length ? rows.length + ' matches · best fits first' : 'No matches here. Try another meal slot or edit your foods.'}</p>
 ${rows.map(matchCard).join('')}</div>`,
  )
}
function showPacks(w, selected) {
  const packs = packBalances(w)
  const pick =
    packs.find((p) => p.key === selected) ||
    packs.find((p) => p.left && ['thigh', 'beef', 'breast', 'skyr', 'yog'].includes(p.key)) ||
    packs.find((p) => p.left) ||
    packs[0]
  const rows = packIdeas(w, pick, today).slice(0, 4)
  leftovers = { rows, w, pick }
  modal(
    'Finish a pack',
    `<div class="leftBox">
 <p class="small">${weekName(w)} · Pack sizes are examples. Edit the weight to match your package.</p>
 ${
   !pick
     ? '<p>No packs to check this week.</p>'
     : `<label for="packSelect">Ingredient</label><select id="packSelect">${packs.map((p) => `<option value="${p.key}" ${pick.key === p.key ? 'selected' : ''}>${label(p.key)} · ${p.left} g left</option>`).join('')}</select>
 <label for="packSize">Pack size in grams</label><div class="leftTop"><input type="number" id="packSize" min="1" max="10000" inputmode="numeric" value="${pick.size}">${btn('Update', 'left:packSize')}</div>
 <p id="leftError" role="alert"></p>
 <div class="packMath"><span>${pick.count} × ${pick.size} g</span><span>${pick.total} g planned</span><b>${pick.left} g left</b></div>
 <p class="small">${!pick.left ? 'This pack fits your plan exactly.' : rows.length ? 'These later meals use extra food from the same packs. The list includes what you still need to buy.' : shift(w, 6) <= today ? 'No days left after today this week. Use leftovers for today or tomorrow.' : 'No suitable later swap this week. Try another ingredient or use leftovers for a custom portion.'}</p>
 ${textbtn('Use leftovers on hand', 'left:open', 'Salad')}
 ${rows.map(matchCard).join('')}`
 }
 </div>`,
  )
  $('#packSelect')?.addEventListener('change', (e) => showPacks(w, e.target.value))
}
function leftoverAction(action, x) {
  switch (action) {
    case 'open':
      return leftoverStart()
    case 'edit': {
      const { text, k, slot } = leftovers
      leftoverStart(text)
      Object.assign(leftovers, { k, slot })
      return
    }
    case 'example':
      $('#leftInput').value = Number(x) ? '2 eggs and 150 g cooked rice' : '120 g chicken thigh'
      return leftoverAction('find')
    case 'find': {
      const text = $('#leftInput').value
      const { have, errors } = parseLeftovers(text)
      if (errors.length || !Object.keys(have).length) {
        $('#leftError').textContent = errors.length
          ? 'Check the food or amount for “' +
            errors.join('”, “') +
            '”. Try a name from the shopping list and a weight in grams.'
          : 'Enter a food and its amount first.'
        return
      }
      Object.assign(leftovers, { text, have })
      return showLeftoverMatches()
    }
    case 'day':
      leftovers.k = shift(today, Number(x))
      return showLeftoverMatches()
    case 'slot':
      leftovers.slot = Number(x)
      return showLeftoverMatches()
    case 'packs':
      return showPacks(shoppingWeek)
    case 'packSize': {
      const size = Number($('#packSize').value)
      if (!Number.isInteger(size) || size < 1 || size > 10000) {
        $('#leftError').textContent = 'Enter a whole number from 1 to 10,000 g.'
        return
      }
      state.packs[leftovers.pick.key] = size
      save()
      render()
      return showPacks(leftovers.w, leftovers.pick.key)
    }
    case 'use': {
      const row = leftovers.rows[Number(x)]
      if (!row || row.k < today || day(row.k)[row.i].done) return
      selecting = null
      view = 'home'
      sel = row.k
      changeMeal(row.k, row.i, leftoverUpdate(row), slots[row.i] + ' swapped · ' + fmt(sel))
      window.scrollTo(0, 0)
    }
  }
}
