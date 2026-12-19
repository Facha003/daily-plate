'use strict'
// A custom recipe is a new immutable recipe. A one-meal copy uses the same
// nutrition / shopping path but is private to its slot and omitted from search.
const libraryCopies = () => Object.keys(state.imports).filter((id) => !state.imports[id].once)
function recipeOrigin(m) {
  const parent = state.imports[m.id]?.origin
  if (parent) return parent
  if (m.old || m.map.bagel === 'oldBagel') return recipeOrigin(buildMeal(m.id, m.dairy))
  // Preserve the chosen plate composition, swaps and any gram overrides.
  return { id: m.id, done: false, swaps: { ...m.map }, size: m.size, dairy: m.dairy }
}
function originalServing(origin, slot) {
  return composeMeal(origin.id, { swaps: origin.swaps, size: origin.size, dairy: origin.dairy, slot })
}
function recipeRows(m) {
  return Object.entries(m.q).map(([key, grams]) => {
    // Do not carry generic micronutrient proxies over to a branded label.
    const food = importProduct(key)
    // The offline table also includes RAE, beta-carotene and plain niacin.
    const source = food.source === 'mt' && mtList.find((f) => f.ref === food.ref)
    if (source && !food.extra.length) food.extra = source.extra
    return {
      raw: label(key),
      query: label(key),
      food,
      grams,
      estimated: !!state.imports[m.id]?.estimated.includes(key) && !m.size?.grams?.[key],
      inherited: true,
    }
  })
}
function recipeMethodText(m) {
  return importedID(m.id) && !m.flavour
    ? state.imports[m.id].steps.join('\n')
    : method(m)
        .map((s) => s.replaceAll('&amp;', '&'))
        .join('\n')
}
function customDraft(m, i) {
  const slot = i ?? m.slot ?? mealSlot(m.id)
  const origin = recipeOrigin(m),
    original = originalServing(origin, slot)
  return {
    title: (state.imports[m.id]?.origin ? m.name : 'My ' + m.name).slice(0, 90),
    kind: slots[slot] || 'Lunch',
    minutes: Number.isFinite(prepTime(m)) ? prepTime(m) : 5,
    count: 1,
    rows: recipeRows(m),
    steps: recipeMethodText(m),
    selected: null,
    results: [],
    edit: { origin, original, before: recipeRows(original), source: m.id, kind: slots[slot] || 'Lunch' },
  }
}
function customTools(m, inDay, locked) {
  const origin = state.imports[m.id]?.origin
  const reset =
    origin && !locked
      ? importLink(inDay ? 'Reset meal to original' : 'Open original recipe', 'original', 'RotateCcw')
      : ''
  return `<div class="customTools"><button class="customOpen" data-a="imp:custom">${svg('NotebookPen', 19)}<span class="grow">Customise recipe</span>${svg('ChevronRight', 16)}</button>${reset}</div>`
}
async function startCustom() {
  if (!draft) return
  const current = draft,
    m = currentMeal()
  imp = { loading: true }
  const token = imp
  importPanel('Customise recipe', '<p>Opening the offline food table…</p>', '', 'cancelCustom')
  await loadNorway()
  if (imp !== token || draft !== current) return
  imp = customDraft(m, draft.i ?? selecting)
  reviewImport()
}
function restoreSource() {
  if (!draft) return
  const origin = state.imports[draft.id]?.origin
  if (!origin || draft.preview || draft.original.done) return
  const i = draft.i
  if (i == null) {
    const original = originalServing(origin)
    recipe(origin.id, null, false, origin.size, { ...original, custom: origin.swaps })
    return
  }
  if (day(sel)[i].done) return
  changeMeal(sel, i, { ...origin, used: state.dates[sel]?.[i]?.used }, 'Original recipe restored')
}
function resetCustom() {
  const m = imp.edit.original
  imp.rows = recipeRows(m)
  imp.kind = imp.edit.kind
  imp.steps = recipeMethodText(m)
  imp.title = ('My ' + m.name).slice(0, 90)
  imp.minutes = Number.isFinite(prepTime(m)) ? prepTime(m) : 5
  imp.meat = imp.dairy = imp.label = false
  imp.fitNote = ''
  reviewImport()
}
// Search every Norwegian row including those already mapped to menu foods.
// Keep ingredient names, quantities and biochemical values attached to one record.
function customFoods(query, limit = 20) {
  const t = foodTerm(query),
    q = foodQuery(query) || t
  if (!q) return []
  const alias =
    aliasMap.get(q) ||
    { milk: 'milk', butter: 'smor', wrap: 'wrap', 'meat stock': 'kjottbuljong-tilberedt', pork: 'svin' }[
      q
    ]
  const byRef = new Map(pantryFoods.filter((row) => !row[5]).map(([key, slug]) => [slug, key]))
  const words = (q === 'pork' ? 'svin' : q).split(' ')
  const matches = []
  const branded = ['skyr', 'cream', 'milk', 'milk1', 'yog', 'bagel', 'wrap', 'hotSauce'].map(
    importProduct,
  )
  for (const item of [...mtList, ...branded]) {
    const key = item.key || (item.source === 'mt' ? byRef.get(item.ref) : item.ref)
    const name = foodTerm(item.name)
    const local =
      key && fixedFoods.has(key)
        ? foodTerm([word(key), label(key), norsk[key], aliasesFor(key)].join(' '))
        : ''
    const hay = (item.text || name) + ' ' + local
    const rank =
      name === t
        ? 0
        : item.ref === alias || (key && key === alias)
          ? 0
          : name === t || name === q
            ? 1
            : name.startsWith(q + ' ')
              ? 2
              : words.every((w) => hay.includes(w))
                ? 3
                : 4
    if (rank === 4) continue
    const food = key && item.source === 'mt' ? { ...item, key } : item
    matches.push({ food, rank })
  }
  return matches
    .sort((a, b) => a.rank - b.rank || a.food.name.length - b.food.name.length)
    .slice(0, limit)
    .map((row) => row.food)
}
function customCompare(before, after) {
  function totals(rows) {
    const v = importedTotals(rows)
    return v.concat(
      moreFields.map(([name, unit]) => {
        let total = 0,
          missing = false
        for (const row of rows) {
          const match = row.food.extra.find(([n, , u]) => n === name && u === unit)
          if (match) total += (row.grams * match[1]) / 100
          else missing = true
        }
        return { total, missing }
      }),
    )
  }
  // Missing nutrients on an unchanged ingredient cancel in the difference.
  // A missing value on a changed ingredient always leaves the difference unknown.
  const net = new Map()
  for (const [list, sign] of [
    [before, -1],
    [after, 1],
  ]) {
    for (const { food, grams } of list) {
      const key = food.key || food.source + '/' + food.ref
      net.set(key, { food, grams: (net.get(key)?.grams || 0) + sign * grams })
    }
  }
  const changed = totals([...net.values()].filter((r) => Math.abs(r.grams) > 1e-8))
  const old = totals(before),
    next = totals(after)
  return next.map((row, i) => {
    const prev = old[i]
    const diff = changed[i].missing ? null : changed[i].total
    return {
      name: ingredientFields[i] || moreFields[i - ingredientFields.length][0],
      unit: ingredientUnits[i] || moreFields[i - ingredientFields.length][1],
      before: prev.missing ? null : prev.total,
      after: row.missing ? null : row.total,
      diff,
      percent: diff === null || prev.missing || !prev.total ? null : (100 * diff) / prev.total,
    }
  })
}
function deltaNumber(value, unit = '', signedValue = false) {
  if (value == null) return '—'
  const precision = Math.abs(value) < 1 ? 3 : unit === 'kcal' || unit === '%' ? 0 : 1
  const rounded = Number(value.toFixed(precision))
  const sign = signedValue && rounded > 0 ? '+' : ''
  return sign + rounded + (unit === '%' ? '' : ' ') + unit
}
function customStats() {
  const bad = imp.rows.some((r) => productIssues(r.food) || !parseGrams(String(r.grams)))
  if (!imp.rows.length || bad)
    return (
      '<p class="small">' +
      (bad ? 'Enter the weight in grams for each ingredient.' : 'Add an ingredient to start.') +
      '</p>'
    )
  if (imp.rows.some((r) => r.estimated))
    return '<p class="small">Enter actual weights for the estimated ingredients to see the nutrition changes.</p>'
  const changes = customCompare(imp.edit.before, imp.rows)
  const [low, high, protein] = slotRange(slots.indexOf(imp.kind))
  const macros = changes
    .slice(0, 5)
    .map(
      ({ after, diff, unit }, i) =>
        `<div><b>${after == null ? '—' : num(after)}</b><span>${['kcal', 'Protein', 'Carbs', 'Fat', 'Fibre'][i]}</span><small>${deltaNumber(diff, unit === 'kcal' ? '' : unit, true)}</small></div>`,
    )
    .join('')
  const table = changes
    .map(
      (r, i) =>
        `<tr data-nutrient="${i}"><th scope="row">${r.name}<small>${r.unit}</small></th><td>${deltaNumber(r.before)}</td><td>${deltaNumber(r.after)}</td><td>${deltaNumber(r.diff, '', true)}${r.percent == null ? '' : `<small>${deltaNumber(r.percent, '%', true)}</small>`}</td></tr>`,
    )
    .join('')
  return `<div class="customMacros">${macros}</div>
 <p class="small">${imp.kind} target · ${low}–${high} kcal · ${protein} g protein minimum</p>
 <details class="customDiff" ${imp.expand ? 'open' : ''}><summary>Nutrition changes vs original</summary>
 <table><thead><tr><th>Nutrient</th><th>Original</th><th>Now</th><th>Change</th></tr></thead><tbody>${table}<tr><th scope="row">Vitamin K</th><td colspan="3">Unavailable</td></tr></tbody></table>
 <p class="meta">A dash means data is missing. You may still see a change if the missing values belong to foods you left untouched. Percentages need a known, non-zero starting value.</p></details>
 ${imp.fitNote ? `<p class="fitNote">${esc(imp.fitNote)}</p>` : ''}`
}
// Find a common scale first. If protein is low, exchange calories from
// lower-protein foods for higher-protein foods. Quantities stay in tenths of a gram.
function fitServing(rows, slot, goals = targetAt(targetDate())) {
  const [low, high, min] = slotRange(slot, goals)
  const base = singleServing(rows, 1)
  const sumOf = (p, i) => p.reduce((n, r) => n + (r.grams * r.food.n[i]) / 100, 0)
  const calories = sumOf(base, 0),
    protein = sumOf(base, 1)
  if (calories >= low && calories <= high && protein >= min) return base
  if (goals.protein) {
    const parts = base.map((r) => ({
      key: r.food.key || (r.food.source === 'brand' ? r.food.ref : ''),
      g: r.grams,
      n: r.food.n,
    }))
    const fitted = rebalance(parts, slotGoal(slot, goals), slot)
    const result = base.map((r, i) => ({ ...r, grams: fitted[i] }))
    if (sumOf(result, 0) >= low && sumOf(result, 0) <= high && sumOf(result, 1) >= min) return result
  }
  const pool = base
    .map((r, i) => {
      const g = r.grams,
        per = r.food.n[0] / 100
      return {
        i,
        g,
        per,
        ratio: per ? r.food.n[1] / r.food.n[0] : 0,
        lo:
          goals.protein &&
          ((r.food.n[1] >= 7 && r.food.n[1] / r.food.n[0] > 0.07) ||
            ['milk', 'milk1', 'milkSoy'].includes(r.food.key))
            ? g
            : Math.max(1, Math.ceil(g * 0.25 * 10) / 10),
        hi: Math.min(5000, Math.floor(g * 3 * 10) / 10),
      }
    })
    .filter((f) => f.per > 0 && f.g >= 15 && f.g * f.per >= 12)
  if (!pool.length) return null
  const varying = pool.reduce((sum, x) => sum + x.g * x.per, 0),
    fixed = calories - varying
  pool.sort((a, b) => a.ratio - b.ratio)
  for (const goal of [(low + high) / 2, high - 1, low + 1, high, low]) {
    const scale = (goal - fixed) / varying
    if (scale < 0.25 - 1e-9 || scale > 3 + 1e-9) continue
    const trial = base.map((r) => ({ ...r }))
    for (const { i, g, lo, hi } of pool) trial[i].grams = Math.max(lo, Math.min(hi, g * scale))
    let deficit = min + 0.05 - sumOf(trial, 1)
    for (const highP of [...pool].reverse()) {
      for (const lowP of pool) {
        const gain = highP.ratio - lowP.ratio
        if (deficit <= 0 || gain <= 0) break
        const a = trial[lowP.i],
          b = trial[highP.i]
        const kcal = Math.min(
          (a.grams - lowP.lo) * lowP.per,
          (highP.hi - b.grams) * highP.per,
          deficit / gain,
        )
        if (kcal <= 0) continue
        a.grams -= kcal / lowP.per
        b.grams += kcal / highP.per
        deficit -= kcal * gain
      }
    }
    for (const r of trial) r.grams = Math.round(r.grams * 10) / 10
    const energy = sumOf(trial, 0)
    if (energy >= low && energy <= high && sumOf(trial, 1) >= min) return trial
  }
  return null
}
function fitCustom() {
  validateImport(false)
  const next = fitServing(imp.rows, slots.indexOf(imp.kind))
  if (!next)
    return importError(
      'Couldn’t meet both targets with these foods and portion limits. Try adding a protein source or changing the amounts.',
    )
  const old = singleServing(imp.rows, 1)
  const changes = []
  imp.rows = next.map((r, i) => {
    const key = (f) => f.key || f.source + '/' + f.ref
    const group = imp.rows.filter((x) => key(x.food) === key(r.food))
    const row = group[0]
    if (r.grams !== old[i].grams) changes.push(r.food.name + ' ' + old[i].grams + ' → ' + r.grams + ' g')
    return { ...row, inherited: group.every((x) => x.inherited), grams: r.grams, estimated: false }
  })
  imp.fitNote = changes.length ? changes.join(' · ') : 'This serving already meets both targets.'
  reviewImport()
}

function customReview(focus) {
  const checks = ruleChecks(imp.rows.filter((r) => !r.inherited))
  const approvals = Object.keys(checks)
    .filter((k) => checks[k])
    .map(
      (k) =>
        `<label class="impCheck"><input type="checkbox" data-approve="${k}" ${imp[k] ? 'checked' : ''}>${approvalText[k]}</label>`,
    )
    .join('')
  const proxy = imp.rows.filter((r) => r.food?.key && pantryProxy[r.food.key])
  importPanel(
    'Customise recipe',
    `<div class="customForm">
 <div class="customTop"><b class="grow">${esc(imp.edit.original.name)}</b>${importLink('Reset to original', 'resetCustom', 'RotateCcw')}</div>
 <div id="impStats" class="impStats" aria-live="polite"></div>
 <div class="customSlot"><label>Meal slot<select data-imp="kind">${slots.map((t) => `<option ${imp.kind === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
 ${importButton('Fit to my targets', 'fit', 'SlidersHorizontal', 'ghost')}</div>
 <div class="impBetween"><h3>One serving</h3>${importLink('Add ingredient', 'add', 'Plus')}</div>
 <p class="meta">Tap a food to swap it. Use the listed raw or cooked weight in grams.</p>
 ${imp.rows.some((r) => r.food?.source === 'brand') ? '<p class="meta">Branded foods use published label values only. Undeclared nutrients stay unavailable.</p>' : ''}
 ${proxy.length ? `<p class="impCaution">Existing table matches · ${proxy.map((r) => esc(r.food.name) + ' → ' + esc(pantryProxy[r.food.key])).join(', ')}. Swap for an exact match if needed.</p>` : ''}
 ${imp.rows.some((r) => r.estimated) ? '<p class="impCaution">Your import contains estimated weights. Enter the actual grams before fitting or saving.</p>' : ''}
 ${imp.rows.map(showRow).join('')}
 ${imp.rows.length > 2 ? importLink('Add ingredient', 'add', 'Plus') : ''}
 <label class="impField">Method · check after swaps<textarea rows="4" data-imp="steps" maxlength="12000">${esc(imp.steps)}</textarea></label>
 <p class="meta">Update the original steps to match your ingredients. Choose halal meat and lactose-free dairy or Skyr.</p>
 ${approvals}</div>`,
    `<button id="liveServing" class="textbtn" data-a="imp:compare" aria-label="See nutrition changes"></button>` +
      importButton('Save changes', 'saveOptions', 'Check'),
    'cancelCustom',
  )
  refreshStats()
  if (focus != null) $('#impRow' + focus)?.scrollIntoView({ block: 'center' })
}
function customSearch() {
  importPanel(
    'Find ingredient',
    `<label class="impField">Offline food search<input id="impQuery" maxlength="130" autocomplete="off" placeholder="Onion, løk, chicken…" value="${esc(imp.query)}"></label>
 <p id="impSourceNote" class="meta"></p><div id="foodResults"></div>`,
    importButton('Back to recipe', 'review', '', 'ghost'),
  )
  localSearch()
  $('#impQuery').focus()
  $('#impQuery').select()
}
function saveOptions() {
  const parts = validateImport(false)
  const required = ruleChecks(imp.rows.filter((r) => !r.inherited))
  for (const [k, check] of Object.entries(required))
    if (check && !imp[k]) {
      sheet.querySelector('[data-approve="' + k + '"]')?.focus()
      throw Error(approvalText[k])
    }
  const i = slots.indexOf(imp.kind),
    current = day(today)[i]
  const v = importedTotals(parts).map((r) => r.total)
  const plan = projectMeal({ q: {}, v }, i, planned(today)).plan
  importPanel(
    'Save changes',
    `<div class="saveChoices">
 <div class="impStats"><b>${imp.kind} · one serving</b>${factbar(v, importedTotals(parts)[4].missing)}</div>
 <h3>Just this meal today</h3>
 ${
   current.done
     ? '<p>Today’s ' +
       imp.kind.toLowerCase() +
       ' is already logged. Undo the log first or save a separate version.</p>'
     : `<p>Replaces ${esc(current.name)} on ${fmt(today)}. Your library stays unchanged.</p>
 <p><b>New day · ${summary(plan)}</b></p>${importButton('Use for today only', 'todayOnly', 'CalendarDays')}`
 }
 <h3>Save as my own version</h3>
 <p>Keep a separate recipe in My versions. Your meal plan stays as it is.</p>
 <label class="impField">Recipe name<input data-imp="title" maxlength="90" value="${esc(imp.title)}"></label>
 ${importButton('Save my version', 'version', 'BookOpen', 'ghost')}</div>`,
    '',
    'review',
  )
}
// Store the selected Matvaretabellen rows only on confirmation. A failed write
// restores the entire previous working copy, including the existing food index.
function commitCustom(once, dateKey) {
  const parts = validateImport(true),
    i = slots.indexOf(imp.kind)
  if (i < 0 || !validDate(dateKey)) throw Error('Choose a valid meal slot.')
  const previous = state,
    oldSlot = previous.dates[dateKey]?.[i]
  if (once && (oldSlot?.done || replacedMeal(dateKey, i)))
    throw Error('This meal has already been logged.')
  const id = importKey('r')
  const item = {
    name: cleanFoodText(imp.title),
    kind: imp.kind,
    minutes: imp.minutes,
    steps: imp.steps.split('\n').map(cleanFoodText).filter(Boolean),
    parts: {},
    estimated: [],
    basis: servingBasis(),
    seasonAt: state.heat,
    origin: imp.edit.origin,
    once,
  }
  if (item.steps.length > 70 || item.steps.some((s) => s.length > 2000))
    throw Error('Shorten the cooking steps.')
  try {
    state = { ...previous, foods: { ...previous.foods }, imports: { ...previous.imports, [id]: item } }
    for (const part of parts) {
      const k = rememberFood(part.food)
      addQty(item.parts, { [k]: part.grams })
      if (!parseGrams(String(item.parts[k])))
        throw Error('Check the combined weight of ' + part.food.name + '.')
      if (part.estimated) item.estimated.push(k)
    }
    if (once) {
      const used = oldSlot?.id === imp.edit.source ? oldSlot.used : undefined
      state.dates = {
        ...previous.dates,
        [dateKey]: { ...previous.dates[dateKey], [i]: { id, done: false, swaps: {}, used } },
      }
    }
    installBook()
    if (!save())
      throw Error(
        'Could not save changes. Your original is safe. Check storage or reload if another window changed the plan.',
      )
    return id
  } catch (error) {
    state = previous
    installBook()
    throw error
  }
}
function saveCustom(once) {
  if (once) imp.title = ('Today · ' + imp.edit.original.name).slice(0, 90)
  const id = commitCustom(once, today)
  closeSheet()
  selecting = null
  resetCatalog()
  if (once) {
    sel = today
    view = 'home'
    render()
    notify('Today’s meal updated')
  } else {
    view = 'recipes'
    category = 'My versions'
    render()
    recipe(id)
  }
  window.scrollTo(0, 0)
}
