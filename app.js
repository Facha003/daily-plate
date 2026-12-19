'use strict'
const $ = (selector) => document.querySelector(selector),
  page = $('#page'),
  sheet = $('#sheet')
// Appearance is local to this display and independent of food backups.
const appearance = $('#appearance')
function showTheme(theme) {
  const dark = theme === 'dark'
  document.documentElement.dataset.theme = theme
  appearance.setAttribute('aria-checked', String(dark))
  appearance.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
  $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement)
    .getPropertyValue('--paper')
    .trim()
}
showTheme(document.documentElement.dataset.theme)
appearance.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  showTheme(theme)
  try {
    localStorage.setItem('dailyplate.theme', theme)
  } catch {
    notify('Theme changed for this session only')
  }
})
let today = now(),
  sel = today,
  shoppingWeek = monday(sel),
  progressWeek = monday(sel),
  view = 'home',
  category = 'All',
  search = '',
  hideBought = false,
  selecting = null,
  recipeCtx = null,
  timer,
  undoAction
const svg = (n, w = 20) =>
  `<svg class="ico" aria-hidden="true" width="${w}" height="${w}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" viewBox="0 0 24 24">${VECTORS[n] || ''}</svg>`
const icon = (n, a, label, add = '') =>
  `<button class="icon ${add}" data-a="${a}" aria-label="${esc(label)}" title="${esc(label)}">${svg(n)}</button>`
const btn = (txt, a, n = '', cls = '') =>
  `<button type="button" data-a="${a}" class="btn ${cls}">${n ? svg(n, 18) : ''}${txt}</button>`
const textbtn = (txt, a, n = '') =>
  `<button data-a="${a}" class="textbtn">${n ? svg(n, 17) : ''}${txt}</button>`
const tick = (done) => `<span class="tick ${done ? 'marked' : ''}">${svg('Check', 16)}</span>`
const im = (id, cls = '', lazy = false) =>
  id === 'manual'
    ? manualIcon(cls)
    : state.imports[id]?.origin
      ? im(state.imports[id].origin.id, cls, lazy)
      : id === 'plate' || importedID(id)
        ? plateArt(cls)
        : collection[id]
          ? collectionPhoto(id, cls)
          : `<img class="${cls}" src="./images/${id === 's3' ? 's2' : id}.webp" alt="" ${lazy ? 'loading="lazy"' : ''}>`
function removeExtraFood() {
  const k = sel,
    previous = state.extraFood[k]
  if (!previous) return
  delete state.extraFood[k]
  save()
  closeSheet()
  render()
  notify('Snack log removed', () => {
    state.extraFood[k] = previous
    save()
    render()
  })
}

const summary = (v) => `${num(v[0])} kcal · ${num(v[1])} g protein`
const fav = (id) =>
  state.imports[id]?.once
    ? ''
    : icon(
        'Heart',
        'like:' + id,
        state.likes.includes(id) ? 'Remove from favourites' : 'Save to favourites',
        'heart ' + (state.likes.includes(id) ? 'liked' : ''),
      )
function focusIndex(ms) {
  const ordered = eatingOrder(sel, ms)
  let undone = ordered.filter((m) => !m.done)
  if (!undone.length) return -1
  if (sel !== today) return undone[0].i
  const t = clock()
  const active = ordered.findLastIndex((m) => mealTime(sel, m) <= t)
  return (ordered.slice(Math.max(0, active)).find((m) => !m.done) || undone.at(-1)).i
}
function notify(msg, undo) {
  if (!persistent) msg = 'Not saved on device. Export a backup before closing.'
  clearTimeout(timer)
  undoAction = undo
  let t = $('#toast')
  t.innerHTML = esc(msg) + (undo ? '<button data-a="undo">Undo</button>' : '')
  t.classList.add('show')
  timer = setTimeout(() => {
    t.classList.remove('show')
    undoAction = null
  }, 4500)
}
function changeMeal(k, i, update, msg, time) {
  const prevTiming = state.fuelDays[k],
    prevTime = state.lastFuelTime
  if (time) {
    state.fuelDays[k] = fuelStateFor(k, time).schedule
    state.lastFuelTime = time
  }
  const previousEntry = replacedMeal(k, i)
  if (previousEntry) deleteManual(k, previousEntry.key)
  let prev = state.dates[k]?.[i]
  state.dates[k] ??= {}
  state.dates[k][i] = update
  save()
  closeSheet()
  render()
  notify(msg, () => {
    if (time) {
      state.lastFuelTime = prevTime
      if (prevTiming) state.fuelDays[k] = prevTiming
      else delete state.fuelDays[k]
    }
    if (previousEntry && !replacedMeal(k, i)) (state.manual[k] ??= []).push(previousEntry)
    state.dates[k][i] = prev || {}
    save()
    render()
  })
}
function toggle(i) {
  const m = day(sel)[i]
  if (m.manual) return manualDetails(sel, m.entry)
  changeMeal(
    sel,
    i,
    {
      id: m.id,
      size: m.size,
      used: state.dates[sel]?.[i]?.used,
      portionVersion: !m.done && m.goals?.protein ? 6 : 5,
      goals: !m.done && m.goals?.protein ? { kcal: m.goals.kcal, protein: m.goals.protein } : undefined,
      heat: m.done ? undefined : state.heat,
      done: !m.done,
      dairy: m.done ? null : m.dairy,
      swaps: m.done ? (m.old ? {} : m.custom) : m.map,
    },
    m.done ? 'Meal unchecked' : slots[i] + ' logged',
  )
}
const pageInfo = {
  home: ['Today', 'CalendarDays'],
  recipes: ['Recipes', 'BookOpen'],
  nutrition: ['Nutrition', 'Leaf'],
  shop: ['Shopping', 'ShoppingBasket'],
  progress: ['Progress', 'ChartNoAxesCombined'],
}
function render() {
  $('nav').innerHTML = Object.entries(pageInfo)
    .map(
      ([k, [t, n]]) =>
        `<button data-a="${k}" ${k === view ? 'class="on" aria-current="page"' : ''}><span class="navicon">${svg(n)}</span>${t}</button>`,
    )
    .join('')
  $('.settings').innerHTML = svg('Settings')
  $('.headDiary')?.remove()
  if (view === 'home')
    $('.settings').insertAdjacentHTML(
      'beforebegin',
      icon('Scale', 'entry:' + sel, 'Log weight or waist for ' + fmt(sel), 'headDiary'),
    )
  page.innerHTML =
    (!persistent ? '<p class="warn" role="alert">' + esc(storageError) + '</p>' : '') +
    {
      home: homePage,
      recipes: recipesPage,
      nutrition: dailyNutrition,
      shop: shopPage,
      progress: progressPage,
    }[view]()
  if (view === 'recipes') {
    const tabs = $('.libTabs'),
      active = tabs.querySelector('button.on')
    if (active)
      tabs.scrollLeft = Math.max(
        0,
        active.getBoundingClientRect().left -
          tabs.getBoundingClientRect().left -
          (tabs.clientWidth - active.offsetWidth) / 2,
      )
  }
  document.title = pageInfo[view][0] + ' · Daily Plate'
}
function goto(v) {
  closeSheet()
  if (v === 'nutrition') {
    nutWeek = false
    microPlan = true
    gapsOnly = false
    if (view === 'shop' && monday(sel) !== shoppingWeek) sel = shoppingWeek
    if (view === 'progress' && monday(sel) !== progressWeek) sel = progressWeek
  }
  view = v
  if (v === 'home') sel = today
  if (v === 'progress') progressWeek = monday(sel)
  if (v === 'recipes') {
    selecting = null
    resetCatalog()
  }
  if (v === 'shop') {
    shoppingWeek = monday(sel)
    hideBought = false
  }
  render()
  window.scrollTo(0, 0)
}
function calendar() {
  return `<div class="calendar">${icon('ChevronLeft', 'dayweek:-7', 'Previous week', 'flat')}<div class="days">${Array.from(
    { length: 7 },
    (_, i) => {
      let k = shift(monday(sel), i)
      return `<button class="${k === sel ? 'on ' : ''}${k === today ? 'now ' : ''}${day(k).every((m) => m.done) ? 'dot' : ''}" data-a="date:${k}" aria-label="${dayName(k)} ${fmt(k)}" aria-pressed="${k === sel}"><span>${dayName(k).slice(0, 3)}</span><b>${date(k).getDate()}</b></button>`
    },
  ).join('')}</div>${icon('ChevronRight', 'dayweek:7', 'Next week', 'flat')}</div>`
}
function hero(m) {
  if (!m)
    return `<section class="complete row"><div><h2>All four meals logged</h2><p>You can still adjust any meal below.</p></div>${svg('CircleCheck', 46)}</section>`
  const { id, v, i } = m
  return `<section class="hero"><div class="desc"><div class="tag">${sel === today ? 'Up next · ' + slots[i] : slots[i]} · ${mealTime(sel, m)}</div><h2><button data-a="meal:${i}">${m.name}</button></h2><div class="meta">${summary(v)}</div><div class="line">${btn('View recipe', 'meal:' + i, 'CookingPot')}${icon('Check', 'log:' + i, 'Log ' + slots[i])}</div><button class="textbtn learnLink" data-a="learn:${i}">${svg('BookOpen', 16)} Why this meal?</button>${manualButton(i)}</div><div class="picture"><button aria-label="View ${esc(m.name)}" data-a="meal:${i}">${im(id)}</button>${id === 'plate' ? plateHeart(m, i) : fav(id)}</div></section>`
}
function rowMeal(m) {
  let { id, i, v, done } = m
  return `<div class="meal ${done ? 'done' : ''}"><button data-a="meal:${i}" class="open">${im(id, 'thumb')}<div class="grow"><div class="when">${slots[i]} <span>${mealTime(sel, m)}</span></div><h3>${m.name}</h3><div class="meta">${summary(v)}</div></div></button><button aria-label="${done ? 'Uncheck' : 'Log'} ${slots[i]}" aria-pressed="${done}" class="check" data-a="log:${i}">${tick(done)}</button></div>`
}

function nutrition(ms) {
  const goals = targetAt(sel),
    items = withSavedFood(ms, sel),
    target = sum(items),
    manual = manualFor(sel).length > 0,
    done = items.filter((m) => m.done),
    ate = sum(done),
    ratio = (j) => Math.min(1, ate[j] / (j === 0 ? goals.kcal : target[j] || 1))
  if (goals.protein) target[1] = goals.protein
  else if (manual) target[1] = remainingNutrition(sel).proteinGoal
  const info = nutritionStats(sel)
  return `<section class="panel nutrition"><div class="row"><h2>Daily nutrition</h2><span>${done.length} of ${items.length} logged</span></div><div class="summary"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="#ffffff30" stroke-width="9"/><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 * (1 - ratio(0))}"/></svg>${svg('Flame', 33)}</div><div class="energy"><strong>${num(ate[0])}</strong><span class="sub"> / ${num(goals.kcal)} kcal</span><p>Logged / goal</p></div></div><div class="macros">${['Protein', 'Carbs', 'Fat'].map((t, i) => `<div class="macro"><b>${t}</b><div class="track"><i style="width:${ratio(i + 1) * 100}%"></i></div><span>${manual && i > 0 ? homeMacro(done, items, i + 1, ate[i + 1], target[i + 1]) : num(ate[i + 1]) + ' / ' + num(target[i + 1]) + ' g'}</span></div>`).join('')}</div>${manual || goals.protein ? missingMacros(items) + remainingPanel(sel) : ''}<button class="goalJump"  data-a="prefs">${svg('SlidersHorizontal', 15)} ${num(target[0])} kcal planned · Edit target</button><button class="nutJump" data-a="nutrition">Nutrition · ${!info.microDiv ? 'Micronutrients not tracked' : goalCount(info, true) + '/19 in ' + (manual ? 'recipes' : 'plan')} ${svg('ChevronRight', 16)}</button></section>`
}
function plain(a, n, t) {
  return `<button class="plainrow" data-a="${a}">${svg(n)}${t}${svg('ChevronRight', 17)}</button>`
}
function homePage() {
  let ms = day(sel),
    idx = focusIndex(ms),
    dateLabel =
      sel === today
        ? 'Today'
        : sel === shift(today, 1)
          ? 'Tomorrow'
          : sel === shift(today, -1)
            ? 'Yesterday'
            : dayName(sel)
  return `<div class="heading"><div><div class="line"><h1>${dateLabel}</h1>${sel !== today ? textbtn('Back to today', 'home') : ''}</div><p class="dim">${fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>${calendar()}</div><div class="columns dashboard"><div class="col">${hero(ms[idx])}${timingCard(ms)}<section class="others"><div class="row sectiontitle listtitle"><h2>${idx < 0 ? 'Meals' : 'Other meals'}</h2><span class="counter">${ms.filter((m) => m.done).length} of 4 logged</span></div><div class="meals">${eatingOrder(
    sel,
    ms,
  )
    .filter((m) => m.i !== idx)
    .map(manualBlock)
    .join(
      '',
    )}${extraMeals(sel).map(manualRow).join('')}</div>${day(shift(sel, 1))[0].id === 'b2' && day(shift(sel, 1))[0].map.oats === 'oats' && !day(shift(sel, 1))[0].done ? `<button data-a="overnight" class="quick"><span class="icon">${svg('CookingPot', 22)}</span><span class="grow"><b>Prep tonight</b><span class="meta">${day(shift(sel, 1))[0].name} · tomorrow</span></span>${svg('ChevronRight')}</button>` : ''}<button data-a="fast" class="quick"><span class="icon">${svg('Timer', 22)}</span><span class="grow"><b>${buildMeal('quick').name} · 2 min</b><span class="meta">No-cook swap · ${summary(metrics('quick'))}</span></span>${svg('ChevronRight')}</button></section></div><div class="col">${nutrition(ms)}<div class="panel shortcuts">${plain('micro', 'Leaf', 'Weekly nutrition')}${plain('left:open', 'Salad', 'Use leftovers')}${plain('prep', 'CookingPot', 'Prep for the week')}${plain('shop', 'ShoppingBasket', 'Weekly shopping list')}${plain('prefs', 'SlidersHorizontal', 'Meal times & preferences')}</div></div></div>`
}

function groceries(w) {
  const { qty: list, days } = weekTotals(w)
  const cinnamon = days
    .flat()
    .map((m) =>
      m.manual && m.original && (!m.entry.kept || m.entry.kept.includes('extra4')) ? m.original : m,
    )
    .filter((m) => m.id === 'd21' || state.imports[m.id]?.origin?.id === 'd21')
    .reduce((s, m) => s + scaledGrams(2, m.size?.pct), 0)
  return [...groups, ['Imported ingredients', Object.keys(list).filter(productID).join(' ')]].map(
    ([g, v]) => [
      g,
      v === 'extras'
        ? extras
            .map((s, i) => [
              'extra' + i,
              i === 4 && cinnamon ? 'Cinnamon stick' : s,
              i === 4 && cinnamon ? grams('stick', Math.round(cinnamon * 10) / 10) : '',
            ])
            .filter(([k]) => k === 'extra6' || (k === 'extra4' && cinnamon))
        : v
            .split(' ')
            .filter((k) => list[k] && !cupKey(k))
            .map((k) => [k, label(k), grams(k, list[k])]),
    ],
  )
}
function weeks(w) {
  return `<div class="navweeks">${icon('ChevronLeft', 'week:-7', 'Previous week')}<b>${weekName(w)}</b>${icon('ChevronRight', 'week:7', 'Next week')}</div>`
}
function shopPage() {
  let w = shoppingWeek,
    gs = groceries(w),
    checked = state.basket[w] || {},
    all = gs.flatMap((g) => g[1]),
    ct = all.filter(([k]) => checked[k]).length
  return `<div class="heading"><div><h1>Shopping list</h1><p class="dim">One week · Norwegian grocery names</p></div>${weeks(w)}</div>${costsCard(w)}${cupboardPanel(w)}${shoppingLeftovers(w)}<div class="row"><button class="pill ${hideBought ? 'on' : ''}" data-a="hide">${hideBought ? 'Show all' : 'Hide checked'}</button>${w !== monday(today) ? textbtn('This week', 'thisweek') : ''}${textbtn('Reset list', 'reset', 'RotateCcw')}</div><div class="row shophead"><div class="grow"><div class="track"><i style="width:${(ct / all.length) * 100}%"></i></div></div><b>${ct} / ${all.length}</b></div>${hideBought && ct === all.length ? '<p class="hint">All items checked for this week.</p>' : ''}<p class="small shopnote">Look for halal labels on chicken and beef. Check dairy packaging for <b lang="nb">laktosefri</b>. Stock varies by store.</p><div class="shopping">${gs
    .map(([g, items]) => {
      let shown = items.filter(([k]) => !hideBought || !checked[k])
      return shown.length
        ? `<section class="panel"><h3>${g}</h3>${shown.map(([k, t, amount]) => `<button data-a="bought:${k}" aria-pressed="${!!checked[k]}" class="item ${checked[k] ? 'done' : ''}">${tick(checked[k])}<span class="grow">${k === 'extra4' && t === 'Cinnamon stick' ? 'Kanelstang · Cinnamon stick' : ingredientName(k, t, true)}</span><strong>${amount}</strong></button>`).join('')}</section>`
        : ''
    })
    .join(
      '',
    )}</div><p class="small">Net weights for the selected week. Swaps update the quantities. Allow extra for trimming. Pantry items are a checklist.</p>${textbtn('Prep for the week', 'prep', 'ChefHat')}`
}
const diff = (a, b, u) => (a && b ? `${a > b ? '+' : ''}${(a - b).toFixed(2)} ${u}` : '—')
function chart(w) {
  let points = Array.from({ length: 28 }, (_, i) => [i, state.entries[shift(w, i - 21)]?.weight]).filter(
    (x) => x[1],
  )
  if (points.length < 2)
    return '<p class="small">Your four-week weight trend will appear after two weigh-ins.</p>'
  let min = Math.min(...points.map((x) => x[1])),
    max = Math.max(...points.map((x) => x[1])),
    coords = points.map(([i, v]) => [12 + i * (376 / 27), 90 - 70 * ((v - min) / (max - min || 1))])
  return `<svg viewBox="0 0 400 128" role="img" aria-label="Four weeks of logged weight, ${min} to ${max} kilograms">${[20, 55, 90].map((y) => `<path d="M10 ${y}H390" stroke="var(--edge)"/>`).join('')}<polyline points="${coords.map((p) => p.join(',')).join(' ')}" fill="none" stroke="var(--green)" stroke-width="2.6"/>${coords.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--green)"/>`).join('')}<g font-size="14" fill="var(--muted)"><text x="9" y="118">${fmt(shift(w, -21))}</text><text x="390" y="118" text-anchor="end">${fmt(shift(w, 6))}</text></g></svg>`
}
function progressPage() {
  let w = progressWeek,
    st = stats(w),
    prev = stats(shift(w, -7)),
    weekInfo = nutritionStats(w, true),
    plan = weekInfo.plan
  return `<div class="heading"><div><h1>Progress</h1><p class="dim">Weekly weight and waist trends.</p></div>${weeks(w)}</div><div class="columns"><div class="col"><section class="panel"><div class="row"><h2>Weekly average</h2><span class="small">${st.count} of 7 weigh-ins</span></div><div class="weights"><div><span>Weight</span><b>${st.avg ? st.avg.toFixed(2) + ' kg' : '—'}</b></div><div><span>vs last week</span><b>${diff(st.avg, prev.avg, 'kg')}</b></div><div><span>Waist change</span><b>${diff(st.waist, prev.waist, 'cm')}</b></div></div><div class="chart">${chart(w)}</div><p class="small">Average from 3 or more mornings. Waist uses the first reading each week.</p></section><section class="panel weekly"><h2>Measurements</h2><p class="small">${weekInfo.eaten.filter((m) => m.i < 4).length} of 28 meals logged</p>${st.days.map(historyDay).join('')}</section></div><div class="col"><section class="panel dietAverage"><h2>Weekly meal plan</h2><p class="small">Daily averages for ${weekName(w)}</p>${factbar(plan, false, weekInfo.items)}${missingMacros(weekInfo.items)}${weekInfo.manualCount ? `<p class="small">Logged per day over 7 days · ${summary(weekInfo.logged)}<br>Includes ${weekInfo.manualCount} manual ${weekInfo.manualCount === 1 ? 'entry' : 'entries'}.</p>` : ''}${plain('micro', 'Leaf', 'Vitamins & minerals')}</section>${targetProgress(w)}${calorieReview(w)}${reviewAdvice()}</div></div>`
}
function modal(t, body, actions = '', head = '') {
  sheet.innerHTML = `<div class="modalhead"><h3 class="grow">${t}</h3>${head}${icon('X', 'close', 'Close')}</div><div class="modalbody">${body}</div>${actions ? `<div class="modalfoot">${actions}</div>` : ''}`
  sheet.setAttribute('aria-label', sheet.querySelector('.modalhead h3').textContent)
  if (!sheet.open) sheet.showModal()
  document.body.classList.add('open')
  sheet.scrollTop = 0
}
function closeSheet() {
  leaveImport()
  manualDraft = null
  fuelEdit = null
  if (view === 'home') selecting = null
  draft = null
  pending = null
  sheet.close()
  document.body.classList.remove('open')
  recipeCtx = null
}

const factbar = (v, incomplete = false, rows = []) =>
  `<div class="facts">${['kcal', 'Protein', 'Carbs', 'Fat', 'Fibre'].map((t, j) => `<div><b>${rows.some((m) => m.v[j] == null) ? manualAmount(rows, j, v[j]) : incomplete && j === 4 ? (v[j] > 0 ? num(v[j]) + ' g*' : '—') : num(v[j]) + (j ? ' g' : '')}</b><span>${t}</span></div>`).join('')}</div>`

function costsCard(w) {
  const { qty } = weekTotals(w)
  const costs = cost(Object.fromEntries(Object.entries(qty).filter(([k]) => !cupKey(k))))
  return `<section class="costPanel"><div class="row"><div><span class="tag">${partialCost(qty) ? 'Partial cost · add missing prices' : 'Estimated food to buy'}</span><h2>~${money(costs)} <span class="meta">· ${money(costs / 7)} / day</span></h2></div>${icon('SlidersHorizontal', 'prices', 'Edit food prices')}</div><p class="meta">Grocery portions only. Spice cupboard packs are priced separately.</p><div class="line">${textbtn('Compare cheaper swaps', 'deals', 'ArrowLeftRight')}${textbtn('Prices', 'prices')}</div></section>`
}
function comparison() {
  const w = shoppingWeek,
    total = weekTotals(w),
    choices = Object.entries(savings)
  modal(
    'Spend less',
    `<form id="economy"><p>Choose swaps for unlogged meals across the plan. Individual recipe changes take priority.</p>
 ${choices
   .map(([from, to]) => {
     const off = { ...state.budget, [from]: null },
       on = { ...off, [from]: to },
       diff = weekTotals(w, on).costs - weekTotals(w, off).costs
     return `<label class="deal"><input type="checkbox" name="${from}" ${state.budget?.[from] ? 'checked' : ''}><span class="grow"><b>${label(to)}</b><span class="meta">Instead of ${word(from)}</span></span><span class="delta">${signed(diff, ' kr')}</span></label>`
   })
   .join('')}
 <div class="hint space" id="savingsTotal">${previewSavings(state.budget)}</div>
 <p class="small">Based on ${weekName(w)}. Breast is leaner. If you feel underfuelled, keep the thighs or add a side. Swapping all peppers or kiwis reduces variety.</p>
 <button type="submit" class="btn full space">Apply choices</button></form>`,
  )
}
function chosenBudget(f) {
  let result = {}
  for (let [k, v] of Object.entries(savings)) if (f.get(k)) result[k] = v
  return result
}
function previewSavings(b) {
  const w = shoppingWeek,
    tot = weekTotals(w, b),
    base = weekTotals(w, {}),
    avg = tot.days.map((d) => sum(d)).reduce((a, v) => a + v[0] / 7, 0)
  return `<b>~${money(tot.costs)} / week</b> · ${signed(tot.costs - base.costs, ' kr')} vs original choices<br>${num(avg)} kcal / day`
}
function editPrices() {
  const actual = weekTotals(shoppingWeek).qty,
    items = Object.keys(baseRates).sort(
      (a, b) => Number(b in actual) - Number(a in actual) || label(a).localeCompare(label(b)),
    )
  modal(
    'Prices in NOK',
    `<form id="rates"><p>Enter the shelf price per kg or litre, or per egg or kiwi. Leave a field blank for its estimate. Your changes stay on this device.</p><details><summary>Where prices come from</summary><p class="small">Illustrative Norwegian prices with selected MENY examples. No live stock or halal price feed. Check the label at REMA 1000, KIWI or MENY and edit as needed. Costs exclude seasonings and coffee.</p>${Object.entries(
      DATA.rates,
    )
      .map(([k, u]) => `<a class="item" href="${u}" target="_blank" rel="noopener">${label(k)}</a>`)
      .join('')}</details>
 ${items.map((k) => `<label class="rate"><span class="grow">${ingredientName(k, label(k), true)}</span><span>kr / ${rateUnit(k)}</span><input aria-label="Price for ${esc(label(k))}" name="${k}" inputmode="decimal" placeholder="${baseRates[k] || '—'}" value="${state.prices?.[k] ?? ''}"></label>`).join('')}
 <p class="warn" role="alert"></p><button type="submit" class="btn full savePrices">Save prices</button></form>`,
  )
}

function prep() {
  const w = view === 'shop' ? shoppingWeek : monday(sel),
    tot = weekTotals(w, undefined, true)
  const keys = [
    'thigh',
    'breast',
    'beef',
    'steak',
    'salmon',
    'rice',
    'white',
    'pasta',
    'penne',
    'basmati',
    'cookedRice',
    'cookedThigh',
    'cookedBreast',
  ]
  modal(
    'Prep · ' + weekName(w),
    `<p>Amounts include your swaps. Separate the following portions before cooking.</p>
 ${keys
   .filter((k) => tot.qty[k])
   .map(
     (k) =>
       `<div class="prepRow"><div class="row"><b>${label(k)}</b><strong>${grams(k, tot.qty[k])}</strong></div><p class="small">${tot.days.flatMap((d, i) => d.filter((m) => m.q[k]).map((m) => dayName(shift(w, i)).slice(0, 3) + ' ' + grams(k, m.q[k]))).join(' · ')}</p></div>`,
   )
   .join('')}
 <h3>Shop once, waste less</h3><p>Compare price per kg. Buy halal chicken and beef, separate portions and freeze extras. Thaw in the fridge. Frozen salmon portions, berries and spinach can be used straight from the freezer when the pack allows. Freeze bread in slices.</p>
 <h3>Rice and pasta</h3><p>Weigh dry. Cool cooked portions promptly in shallow containers, ideally within an hour. Keep only the next day’s rice refrigerated and freeze the rest promptly. Reheat once to 74°C.</p>
 <h3>Cooking</h3><p>Use separate tools for raw meat. Check the centre with a thermometer. Cook poultry to 74°C, mince to 71°C, fish and whole steak to 63°C. Rest steak for 3 minutes. Boil imported frozen berries for 1 minute before using cold.</p>
 <p class="small"><a target="_blank" rel="noopener" href="${DATA.urls.berries}">Mattilsynet · Berries</a> · <a href="${DATA.urls.ricesafe}" target="_blank" rel="noopener">Rice and pasta</a> · <a target="_blank" rel="noopener" href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures">Cooking temperatures</a></p>`,
    view === 'shop' ? btn('Back to shopping', 'close') : btn('Shopping list', 'shop', 'ShoppingBasket'),
  )
}
function extraForm(f, data) {
  if (f.id === 'economy') {
    state.budget = chosenBudget(data)
    save()
    closeSheet()
    render()
    notify('Ingredient choices saved')
    return true
  }
  if (f.id === 'rates') {
    let prices = {}
    for (let k of Object.keys(baseRates)) {
      let s = (data.get(k) || '').trim().replace(',', '.')
      if (!s) continue
      if (!/^\d{1,5}(\.\d{1,2})?$/.test(s)) {
        f.querySelector('.warn').textContent = 'Check the price for ' + label(k)
        return true
      }
      prices[k] = Number(s)
    }
    state.prices = prices
    save()
    closeSheet()
    render()
    notify('Prices saved')
    return true
  }
  return false
}
function prefs() {
  modal(
    'Preferences',
    `<form id="settings">${heatControls()}${energyControls()}<h3>Meal times</h3><p class="small">Your phone’s local time determines the featured meal. These times do not send notifications.</p><div class="measure">${slots.map((t, i) => `<label class="field">${t}<input required type="time" name="time${i}" value="${state.times[i]}"></label>`).join('')}</div><label class="field">Dairy for unlogged meals<select name="dairy"><option value="yog">Lactose-free Greek yoghurt</option><option value="skyr" ${state.dairy === 'skyr' ? 'selected' : ''}>Q Skyr Naturell</option></select></label><p class="small">Skyr is lactose-reduced. Use it if you tolerate it. Portion weights stay the same. The preview above uses your selected dairy. Check the pack for lactose content.</p><label class="field">Vitamin D reference<select name="sun"><option value="usual">Usual sun exposure · 10 µg/day</option><option value="low" ${state.lowSun ? 'selected' : ''}>Little or no sun · 20 µg/day</option></select></label><p class="small">Choose by sun exposure. This reference covers total intake. The bars show food only. Open Vitamin D in Nutrition to compare a supplement separately.</p><div class="warn" role="alert"></div></form>
 <div class="sectionsep"></div><h3>On your iPhone</h3><p>Open in Safari, tap Share and choose Add to Home Screen. Turn on Open as Web App, then tap Add. Open from that icon before you start logging.</p>
 <h3>Your data</h3><p class="small">Saved in this browser or home-screen app only. Export a private file to keep a copy outside the app. Backups include your measurements, meal history and settings.</p>${plain('backup', 'Download', 'Back up progress')}${plain('import', 'Upload', 'Restore a backup')}<input hidden type="file" accept="application/json,.json" id="restore">
 <details><summary>Recover an earlier save</summary><p class="small">The previous save and the copy before a restore stay on this device while space allows. Clearing site data removes both.</p>${recoveryControls() || '<p class="small">No local copies yet.</p>'}</details>
 ${readingLinks()}<details><summary>Nutrition and ingredients</summary><p class="small">Estimates per serving include sauces, breading and cooking oil. Measured spices and added salt count. Optional espresso is excluded. Use lactose-free dairy or Skyr and alcohol-free condiments. Use halal chicken and beef and check packaged ingredients. Values can vary by brand. Photos illustrate the dishes.</p><a class="item" href="https://github.com/Facha003/daily-plate/blob/main/NUTRITION.md" rel="noopener" target="_blank">See the nutrition audit</a>${Object.keys(
   baseRates,
 )
   .sort()
   .map((k) => `<a class="item" href="${DATA.urls[k]}" rel="noopener" target="_blank">${label(k)}</a>`)
   .join('')}</details>`,
    '<button class="btn full" type="submit" form="settings">Save preferences</button>',
  )
  previewEnergy()
}
document.addEventListener('submit', (e) => {
  const f = e.target
  e.preventDefault()
  if (f.id === 'manualForm') return submitManual(f)
  if (f.id === 'libraryFilters') {
    filters = readFilters()
    closeSheet()
    render()
    return
  }
  if (f.id === 'portionForm') return applyPortion()
  const data = new FormData(f)
  if (extraForm(f, data)) return
  if (f.id === 'settings') {
    const times = slots.map((_, i) => data.get('time' + i))
    if (times.some((t, i) => i && t <= times[i - 1])) {
      f.querySelector('.warn').textContent = 'Choose increasing times from breakfast to dinner.'
      return
    }
    const kcal = Number(data.get('kcal'))
    if (!validTarget(kcal)) {
      f.querySelector('.warn').textContent = 'Enter a whole number of calories.'
      return
    }
    const protein = Number(data.get('protein'))
    if (!validProtein(protein)) {
      f.querySelector('.warn').textContent = 'Enter a whole number of grams.'
      return
    }
    setTargets(now(), kcal, protein)
    state.times = times
    state.dairy = data.get('dairy')
    state.heat = data.get('heat')
    state.lowSun = data.get('sun') === 'low'
    save()
    closeSheet()
    render()
    notify('Preferences saved')
    return
  }
  if (f.matches('.checkForm')) saveEntry(f, data)
})
document.addEventListener('keydown', (e) => {
  if (!imp || e.key !== 'Enter') return
  if (e.target.id === 'impCode') {
    e.preventDefault()
    barcodeLookup(e.target.value).catch(importError)
  }
  if (e.target.id === 'impQuery') {
    e.preventDefault()
    if (!imp.edit && /^\d{8,14}$/.test(e.target.value)) barcodeLookup(e.target.value).catch(importError)
    else localSearch()
  }
})
document.addEventListener('input', (e) => {
  if (imp && e.target.closest('.importer')) {
    updateImport(e)
    return
  }
  if (e.target.id === 'fuelTime' && fuelEdit) {
    fuelEdit.time = e.target.value
    renderSuggestion()
    return
  }
  if (e.target.closest('.vitInputs')) compareVitamin(e.target)
  if (e.target.form?.id === 'settings' && ['kcal', 'protein'].includes(e.target.name)) previewEnergy()
  if (e.target.closest('#portionForm')) portionInput(e.target)
  if (e.target.id === 'search') {
    search = e.target.value
    updateCards()
  }
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'impPhoto' && imp) {
    updateImport(e)
    return
  }
  if (e.target.id === 'fuelTime' && fuelEdit) {
    fuelEdit.time = e.target.value
    renderSuggestion()
    return
  }
  if (e.target.matches('.plateFields select')) changePlate(e.target)
  let f = e.target.form
  if (f?.id === 'settings' && ['dairy', 'heat'].includes(e.target.name)) previewEnergy()
  if (e.target.closest('.vitInputs')) compareVitamin(e.target)
  if (f?.id === 'libraryFilters') countFiltered()
  if (e.target.id === 'libOrder') {
    sortMode = e.target.value
    render()
    $('#libOrder').focus({ preventScroll: true })
  }
  if (f?.id === 'economy') $('#savingsTotal').innerHTML = previewSavings(chosenBudget(new FormData(f)))
  if (e.target.id === 'restore' && e.target.files.length) restore(e.target.files[0])
})
sheet.addEventListener('cancel', (e) => {
  e.preventDefault()
  closeSheet()
})
sheet.addEventListener('click', (e) => {
  if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) closeSheet()
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]')
  if (!b) return
  const [a, p, x] = b.dataset.a.split(':'),
    i = Number(p)
  if (a === 'manual') return manualAction(p, x)
  if (a === 'imp') {
    importAction(p, x).catch(importError)
    return
  }
  if (a === 'undo') {
    undoAction?.()
    $('#toast').classList.remove('show')
    undoAction = null
    return
  }
  if (!['mark', 'bought'].includes(a)) $('#toast').classList.remove('show')
  if (pageInfo[a]) {
    goto(a)
    return
  }
  switch (a) {
    case 'sourceSize':
      sourceSize(i)
      break
    case 'left':
      leftoverAction(p, x)
      break
    case 'datesAmount':
      setDatesAmount(i)
      break
    case 'lunchPick':
      openLunchChoice(p)
      break
    case 'microMode':
      microPlan = !!i
      render()
      document.querySelector('[data-a="microMode:' + i + '"]')?.focus?.({ preventScroll: true })
      break
    case 'microFilter':
      gapsOnly = !gapsOnly
      render()
      document.querySelector('[data-a="microFilter"]')?.focus?.({ preventScroll: true })
      break
    case 'expandMacros':
      showMacroTable = !showMacroTable
      b.setAttribute?.('aria-expanded', String(showMacroTable))
      break
    case 'jumpMeals':
      $('.nutMeals')?.scrollIntoView?.({ block: 'start' })
      break
    case 'nutSpan':
      nutWeek = !!i
      render()
      break
    case 'nutNow':
      sel = today
      render()
      break
    case 'nutDate':
      sel = p
      nutWeek = false
      render()
      window.scrollTo(0, 0)
      break
    case 'mealNut':
      mealNutrition(i)
      break
    case 'unlogExtra':
      removeExtraFood()
      break
    case 'micro':
      weeklyNutrition(view === 'progress' ? progressWeek : monday(sel))
      break
    case 'deals':
      comparison()
      break
    case 'prices':
      editPrices()
      break
    case 'alt':
      swapView(p)
      break
    case 'pick':
      editMeal(p, x)
      break
    case 'clearSwaps':
      editMeal()
      break
    case 'backMeal':
      showMeal()
      break
    case 'resize':
      openPortion()
      break
    case 'percent':
      setPortionPercent(i)
      break
    case 'portionReset':
      openPortion(true)
      break
    case 'applySize':
      applyPortion()
      break
    case 'date':
      sel = p
      render()
      break
    case 'dayweek':
      sel = shift(sel, i)
      render()
      break
    case 'week':
      if (view === 'shop') shoppingWeek = shift(shoppingWeek, i)
      else progressWeek = shift(progressWeek, i)
      render()
      break
    case 'thisweek':
      shoppingWeek = monday(today)
      render()
      break
    case 'learn':
      recipe(day(sel)[i].id, i)
      sheet.querySelector('.why').open = true
      break
    case 'meal':
      if (day(sel)[i].manual) return manualDetails(sel, day(sel)[i].entry)
      recipe(day(sel)[i].id, i)
      break
    case 'recipe':
      recipe(p)
      break
    case 'log':
      toggle(i)
      break
    case 'overnight':
      recipe('b2', null, true)
      break
    case 'dayToggle':
      dayToggle()
      break
    case 'mealMode':
      if (fuelEdit?.active && state.fuelDays[sel]) dayToggle()
      else if (fuelEdit) {
        fuelEdit.active = !fuelEdit.active
        timingMenu()
      }
      break
    case 'restDay':
      applyFuelDay(sel, null)
      break
    case 'allFuel':
      timingMenu(false)
      break
    case 'saveTime':
      saveTiming()
      break
    case 'saveSnack':
      saveTiming(p)
      break
    case 'freeMenu':
      timingMenu(true)
      break
    case 'preMenu':
      timingMenu()
      break
    case 'prePick':
      openTimedMeal(p)
      break
    case 'fast':
      recipe('quick')
      break
    case 'like':
      state.likes = state.likes.includes(p) ? state.likes.filter((id) => id !== p) : [...state.likes, p]
      save()
      if (sheet.open) b.outerHTML = fav(p)
      render()
      break
    case 'copyRecipe':
      copyRecipe(b, p === undefined ? currentMeal() : leftovers.rows[i]?.meal)
      break
    case 'mark':
      b.classList.toggle('done')
      b.setAttribute('aria-pressed', String(b.classList.contains('done')))
      break
    case 'assign':
      assign(p)
      break
    case 'choose':
    case 'confirm':
      choose(i, x, a === 'confirm')
      break
    case 'swap':
      goto('recipes')
      selecting = i
      sortMode = 'closest'
      category = ['Breakfast', 'Mains', 'Snack', 'Mains'][i]
      render()
      break
    case 'cancel':
      selecting = null
      view = 'home'
      render()
      break
    case 'filters':
      filterDialog()
      break
    case 'filterReset':
      for (const f of sheet.querySelectorAll('#libraryFilters select')) f.value = '0'
      countFiltered()
      break
    case 'libClear':
      resetCatalog()
      render()
      break
    case 'findNutrient':
      goto('recipes')
      sortMode = 'micro-' + i
      render()
      break
    case 'category':
      category = p
      render()
      document.querySelector('.tabs button.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      break
    case 'entry':
      openEntry(p)
      break
    case 'delete':
      removeMeasurements(p)
      break
    case 'build':
      showBuilder()
      break
    case 'pairIdeas':
      applyPairing()
      break
    case 'revisePlate':
      showBuilder(currentMeal().map, draft.size)
      break
    case 'platePreview':
      showMeal()
      break
    case 'savedPlate': {
      const a = state.plates[i],
        m = sizedMeal('plate', state.dairy, a, a.size)
      draft = { id: 'plate', i: null, original: m, size: a.size, custom: { ...m.map } }
      showMeal()
      break
    }
    case 'savePlate':
      togglePlate(p, b)
      break
    case 'hide':
      hideBought = !hideBought
      render()
      break
    case 'own':
      return toggleCupboard(p)
    case 'bought': {
      let bag = (state.basket[shoppingWeek] ??= {})
      bag[p] = !bag[p]
      save()
      render()
      break
    }
    case 'reset':
      modal(
        'Reset this week’s list?',
        `<p>Clear the checks for ${weekName(shoppingWeek)}. Your meals and other weeks will stay the same.</p>`,
        btn('Cancel', 'close', '', 'ghost') + btn('Reset', 'resetyes'),
      )
      break
    case 'resetyes':
      state.basket[shoppingWeek] = {}
      save()
      hideBought = false
      closeSheet()
      render()
      break
    case 'phone':
      modal('Open on phone', document.getElementById('phoneCode').innerHTML)
      break
    case 'prefs':
      prefs()
      break
    case 'prep':
      prep()
      break
    case 'backup':
      backup()
      break
    case 'import':
      $('#restore').click()
      break
    case 'applyrestore':
      applyRestore()
      break
    case 'recover':
      previewRestore(readCopy(i ? priorKey : restoreKey), i ? 'Previous save' : 'Before last restore')
      break
    case 'close':
      closeSheet()
      break
  }
})
let lastTime = clock()
function refresh() {
  let n = now(),
    t = clock()
  if (sheet.open || document.activeElement?.matches('input,select,textarea')) return
  if (n !== today) {
    today = n
    sel = n
    shoppingWeek = progressWeek = monday(n)
    if (view === 'home') window.scrollTo(0, 0)
    render()
  } else if (
    view === 'home' &&
    sel === today &&
    day(sel).some((m) => lastTime < mealTime(sel, m) && t >= mealTime(sel, m))
  )
    render()
  lastTime = t
}
setInterval(refresh, 20000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh()
})
window.addEventListener('pageshow', refresh)
window.addEventListener('storage', (e) => {
  if (e.key === ns && e.newValue && !sheet.open && persistent) {
    loadLocal()
    render()
  }
})
loadLocal()
render()
if ('serviceWorker' in navigator && location.protocol === 'https:')
  navigator.serviceWorker.register('./sw.js').catch(() => {})
