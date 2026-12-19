'use strict'
let imp = null
function leaveImport() {
  stopScanner()
  imp = null
}
const importButton = (text, action, n = '', cls = '') => btn(text, 'imp:' + action, n, cls)
const importLink = (text, action, n = '') => textbtn(text, 'imp:' + action, n)
function importPanel(title, body, foot = '', back = '') {
  stopScanner()
  modal(
    title,
    `<div class="importer">${body}<div id="impWarning" role="alert"></div></div>`,
    foot,
    back ? icon('ChevronLeft', 'imp:' + back, 'Back') : '',
  )
}
function importError(e) {
  const w = $('#impWarning')
  if (w) {
    w.textContent =
      typeof e === 'string' ? e : e?.message || 'Could not read this. Check the entries and try again.'
    w.scrollIntoView({ block: 'nearest' })
  }
}
function startImport() {
  imp = { ...parseRecipe(''), selected: null, results: [] }
  pasteView()
  const token = imp
  loadNorway()
    .then(() => {
      if (imp === token && $('#dbStatus'))
        $('#dbStatus').textContent =
          mtList.length.toLocaleString('en-GB') + ' Norwegian foods available offline'
    })
    .catch((e) => {
      if (imp === token) importError(e)
    })
}
function pasteView() {
  importPanel(
    'Import recipe',
    `<div class="impLead"><span>${svg('NotebookPen', 24)}</span><div><b>Bring a recipe you like</b><p>Paste ingredients and steps from a post, your notes or a recipe. English and Norwegian work best.</p></div></div>
 <label class="impField">Recipe text<textarea id="impPaste" maxlength="18000" rows="8" placeholder="Honey garlic chicken&#10;Serves 2&#10;350 g chicken thighs&#10;150 g dry jasmine rice&#10;20 g honey&#10;2 cloves garlic&#10;A drizzle of olive oil">${esc(imp.text)}</textarea></label>
 <div class="impModes">${importLink('Screenshot', 'image', 'Upload')}${importLink('Barcode', 'quick', 'Smartphone')}${importLink('Manual', 'manual', 'Plus')}</div>
 <p class="meta" id="dbStatus">${mtList.length ? mtList.length.toLocaleString('en-GB') + ' Norwegian foods available offline' : 'Loading Norwegian foods…'}</p><p class="meta">Recipe text stays on this device. Online searches send only the search term or barcode to the selected database.</p>`,
    importButton('Review ingredients', 'parse', 'ListChecks'),
  )
}
function numeric(s) {
  return Number(String(s).replace(',', '.'))
}
function updateImport(e) {
  const el = e.target
  if (!imp) return
  if (el.id === 'impPaste') imp.text = el.value
  if (el.id === 'impQuery') {
    imp.query = el.value
    localSearch()
    return
  }
  if (e.type === 'change' && el.id === 'impPhoto' && el.files[0]) {
    scanPhoto(el.files[0], imp)
    return
  }
  if (el.dataset.imp !== undefined) imp[el.dataset.imp] = el.value
  if (el.dataset.num !== undefined) imp[el.dataset.num] = numeric(el.value)
  if (el.dataset.mass !== undefined) {
    const row = imp.rows[Number(el.dataset.mass)]
    row.grams = numeric(el.value)
    row.estimated = false
    const card = el.closest('.impRow')
    card.querySelector('.impQty').textContent = 'Entered'
    card.querySelector('.impQty').className = 'impQty'
  }
  if (el.dataset.check !== undefined) imp.rows[Number(el.dataset.check)].confirmed = el.checked
  if (el.dataset.approve) imp[el.dataset.approve] = el.checked
  if (imp.edit && (el.dataset.mass !== undefined || el.dataset.imp === 'kind')) imp.fitNote = ''
  if ($('#impStats') && (!imp.edit || el.dataset.mass !== undefined || el.dataset.imp === 'kind'))
    refreshStats()
}
function ruleChecks(rows) {
  const items = rows.map((r) => r.food).filter(Boolean)
  return {
    meat: items.some((f) => f.meat || foodFlags(f.name).meat),
    dairy: items.some(
      (f) =>
        (f.dairy || foodFlags(f.name).dairy) &&
        !foodFlags(f.name).free &&
        !['milk', 'milk1', 'cream', 'yog', 'skyr'].includes(f.key),
    ),
    label: items.some((f) => ['off', 'manual', 'us'].includes(f.source)),
  }
}
const approvalText = {
  meat: 'I’ll use halal meat and have checked its source.',
  dairy: 'I’ve checked this dairy is lactose-free.',
  label: 'I checked the product ingredients and values per 100 g against my dietary rules.',
}
function showRow(r, i) {
  const f = r.food,
    issue = productIssues(f)
  const hint = r.inherited ? '' : !f || issue ? dietaryIdea(r.query) : dietaryIdea(f.name)
  return `<article class="impRow ${issue ? 'missingFood' : ''}" id="impRow${i}">
 <div class="impRaw"><span>${esc(imp.edit ? 'Ingredient ' + (i + 1) : r.raw || 'Ingredient ' + (i + 1))}</span>${icon('X', 'imp:remove:' + i, 'Remove ingredient ' + (i + 1))}</div>
 <div class="impMatch"><button data-a="imp:find:${i}"><b>${esc(f?.name || 'Not found')}</b><span>${imp.edit ? 'Swap ingredient' : f ? 'Change match' : 'Find ingredient'} ${svg('ChevronRight', 14)}</span></button>
 <label><span class="impQty ${r.estimated ? 'estimated' : ''}">${r.estimated ? 'Estimated' : 'Grams'}</span><span class="impMass"><input aria-label="Grams for ${esc(r.query)}" inputmode="decimal" data-mass="${i}" value="${Number.isFinite(r.grams) ? r.grams : ''}"> g</span></label></div>
 ${issue ? `<p class="impCaution">${esc(issue === 'Not found' ? 'Pick a match or enter values from the label.' : issue)}</p>` : ''}
 ${hint ? importLink('Use ' + (hint === 'thigh' ? 'halal chicken thigh' : hint === 'vann-drikkevann' ? 'water' : label(hint)), 'swap:' + i, 'ArrowLeftRight') : ''}
 ${f && r.ambiguous ? `<label class="impCheck"><input type="checkbox" data-check="${i}" ${r.confirmed ? 'checked' : ''}>I checked this match and weight.</label>` : ''}
 ${f ? perHundred(f) : ''}</article>`
}
function reviewImport(focus) {
  if (imp.edit) return customReview(focus)
  const checks = ruleChecks(imp.rows)
  importPanel(
    'Review recipe',
    `<label class="impField">Recipe name<input data-imp="title" maxlength="90" placeholder="Name your recipe" value="${esc(imp.title)}"></label>
 <div class="impGrid"><label>Meal<select data-imp="kind">${recipeKinds.map((k) => `<option ${imp.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>Servings<input inputmode="numeric" data-num="count" value="${imp.count}"></label><label>Minutes<input inputmode="numeric" data-num="minutes" value="${imp.minutes}"></label></div>
 <div class="impStats" id="impStats" aria-live="polite"></div>
 <div class="impBetween"><h3>Whole recipe</h3>${importLink('Add food', 'add', 'Plus')}</div>
 <p class="small">Check dry or cooked weights and portion count. Edit any estimate in grams. Review all matches before saving.</p>
 ${imp.rows.map(showRow).join('')}
 <div class="impModes">${importLink('Add ingredient', 'add', 'Plus')}${importLink('Barcode', 'barcode', 'Smartphone')}</div>
 <label class="impField">Method · one step per line<textarea data-imp="steps" maxlength="12000" rows="4" placeholder="Add your cooking steps here">${esc(imp.steps)}</textarea></label>
 <p class="meta">Check the method after substitutions. A database entry can't certify halal meat or dairy suitability.</p>
 ${Object.keys(checks)
   .filter((k) => checks[k])
   .map(
     (k) =>
       `<label class="impCheck"><input type="checkbox" data-approve="${k}" ${imp[k] ? 'checked' : ''}>${approvalText[k]}</label>`,
   )
   .join('')}`,
    importButton('Optimise', 'optimise', 'SlidersHorizontal', 'ghost') +
      importButton('Save recipe', 'save', 'Check'),
    'paste',
  )
  refreshStats()
  if (focus != null) $('#impRow' + focus)?.scrollIntoView({ block: 'center' })
}
function refreshStats() {
  if (imp.edit) {
    const stats = $('#impStats')
    $('#impWarning').textContent = ''
    if (stats.querySelector('.customDiff')) imp.expand = stats.querySelector('.customDiff').open
    stats.innerHTML = customStats()
    const live = $('#liveServing')
    const cells = stats.querySelectorAll('.customMacros b')
    if (live) {
      live.hidden = !cells.length
      if (cells.length)
        live.innerHTML = `<b>${cells[0].textContent} kcal</b>${cells[1].textContent} g protein`
    }
    return
  }
  const bad = imp.rows.filter((r) => productIssues(r.food) || !parseGrams(String(r.grams))).length
  let stats = 'Add ingredients to see nutrition per serving.'
  if (bad)
    stats = bad + ' ingredient' + (bad === 1 ? ' needs' : 's need') + ' a match or a valid weight.'
  else if (!Number.isInteger(imp.count) || imp.count < 1 || imp.count > 100)
    stats = 'Check the number of servings.'
  else if (imp.rows.length) {
    const sums = importedTotals(singleServing(imp.rows, imp.count))
    const goal = slotGoal(recipeKinds.indexOf(imp.kind))
    stats = `<b>Per serving</b>${targetAt(sel).protein ? ' · ' + imp.kind + ' aim ' + goal.kcal + ' kcal / ' + goal.protein + ' g protein' : ''}${factbar(
      sums.map((s) => s.total),
      sums[4].missing,
    )}${sums[4].missing ? '<p>Fibre is incomplete.</p>' : ''}<p>${imp.rows.some((r) => r.estimated) ? 'Includes estimated weights. ' : ''}${sums.slice(5, 24).filter((s) => !s.missing).length} of 19 vitamin and mineral totals have complete data.</p>`
  }
  $('#impStats').innerHTML = stats
}
function editSearch(i, barcode = false) {
  imp.selected = i
  if (imp.edit) {
    imp.query = ''
    return customSearch()
  }
  imp.query = barcode ? '' : imp.rows[i]?.query || ''
  importPanel(
    'Find ingredient',
    `<label class="impField">Food, brand or barcode<input id="impQuery" maxlength="130" autocomplete="off" placeholder="Chicken, kylling, EAN…" value="${esc(imp.query)}"></label>
 <div class="impModes">${importLink('Scan', 'camera', 'Smartphone')}${importLink('Enter label', 'label', 'NotebookPen')}</div>
 <div class="impSources">${['Norway', 'Open Food Facts', 'USDA'].map((text, j) => `<button data-a="imp:lookup:${j}" aria-pressed="${!j}">${text}</button>`).join('')}</div>
 <p id="impSourceNote" class="meta"></p><div id="foodResults"></div>`,
    importButton('Back to review', 'review', '', 'ghost'),
  )
  localSearch()
  if (barcode) $('#impQuery').focus()
}
function showMatches(rows, source) {
  const el = $('#foodResults')
  if (!el) return
  imp.results = rows
  $('#impSourceNote').textContent = source
  el.innerHTML = rows.length
    ? rows
        .map((f, j) => {
          const issue = productIssues(f)
          return `<div class="impResult"><div class="impBetween"><b>${esc(f.name)}</b>${issue ? '' : importLink('Choose', 'select:' + j, 'Plus')}</div><p class="meta">${issue ? esc(issue) : f.n[0] + ' kcal · ' + f.n[1] + ' g protein per 100 g'}</p>${perHundred(f)}</div>`
        })
        .join('')
    : imp.edit
      ? `<div class="impBlank"><b>${imp.query ? 'No offline match' : 'Search in Norwegian or English'}</b><p class="small">Try “onion”, “løk” or a shorter food name. Check raw and cooked weights.</p></div>`
      : `<div class="impBlank"><b>${imp.query ? 'Not found' : 'Search your saved foods and the Norwegian table'}</b><p class="small">Try a shorter name, search Open Food Facts for a brand or use USDA for another ingredient.</p>${importLink('Enter product label', 'label', 'Plus')}</div>`
}
function searchSource(j) {
  for (const [n, el] of Array.from(document.querySelectorAll('.impSources button')).entries())
    el.setAttribute('aria-pressed', String(n === j))
}
function localSearch(limit = 20) {
  if (imp.edit) {
    const matches = customFoods(imp.query, limit + 1)
    showMatches(
      matches.slice(0, limit),
      'Matvaretabellen · ' + mtList.length.toLocaleString('en-GB') + ' foods and local product labels',
    )
    if (matches.length > limit)
      $('#foodResults').insertAdjacentHTML(
        'beforeend',
        importLink('Show more foods', 'moreFoods', 'Plus'),
      )
    return
  }
  $('#impWarning').textContent = ''
  imp.request = (imp.request || 0) + 1
  searchSource(0)
  showMatches(searchFoods(imp.query), 'On this device · saved products and Matvaretabellen')
}
async function onlineSearch(index) {
  if (!index) return localSearch()
  const token = imp,
    request = ++imp.request,
    el = $('#foodResults')
  if (!el) return
  searchSource(index)
  el.innerHTML = ''
  $('#impSourceNote').textContent = 'Searching…'
  $('#impWarning').textContent = ''
  const current = () => imp === token && request === imp.request && el === $('#foodResults')
  try {
    const list = await remoteFoods(index === 1 ? 'off' : 'us', imp.query)
    if (!current()) return
    showMatches(
      list,
      index === 1
        ? 'Open Food Facts · ODbL · confirm the package matches'
        : 'USDA FoodData Central · limited public lookup. Carbs exclude fibre where reported.',
    )
  } catch (e) {
    if (current()) {
      showMatches([], 'Search unavailable')
      importError(
        e.name === 'AbortError'
          ? 'Request timed out.'
          : e instanceof TypeError
            ? 'Could not connect. Try a saved item or the label.'
            : e,
      )
    }
  }
}
function manualLabel() {
  importPanel(
    'Product label',
    `<p class="small">Enter the values printed per 100 g. Leave missing nutrients blank. Use grams for weight and the displayed unit for each nutrient.</p>
 <label class="impField">Product name<input id="impName" value="${esc(imp.query)}" maxlength="150"></label>
 <div class="labelFields">${ingredientFields.map((s, i) => `${i === 5 ? '</div><details class="impOptional"><summary>Vitamins, minerals and salt</summary><div class="labelFields"><label>Salt (g)<input id="impSalt" inputmode="decimal"></label>' : ''}<label>${s} (${ingredientUnits[i]})${i < 4 ? ' *' : ''}<input data-label="${i}" inputmode="decimal"></label>`).join('')}</div></details><p class="meta">* Required. Salt is converted to sodium if sodium is blank.</p>`,
    importButton('Use label', 'useLabel', 'Check'),
    'returnFind',
  )
}
function labelRecord() {
  const name = cleanFoodText($('#impName').value)
  const read = (el) => {
    if (!el.value.trim()) return null
    const n = numeric(el.value)
    if (!cleanValue(n)) throw Error('Check the numbers on your label.')
    return n
  }
  const n = Array.from(document.querySelectorAll('[data-label]'), read),
    salt = read($('#impSalt'))
  if (n[24] == null && salt != null) n[24] = salt * 400
  const f = { name, n, ref: '', source: 'manual', extra: [], ...foodFlags(name) }
  if (!name || productIssues(f))
    throw Error('Check name, kcal, protein, carbs and fat per 100 g. Choose a suitable halal product.')
  return f
}
function selectFood(f) {
  if (!f || productIssues(f)) return
  const i = imp.selected ?? imp.rows.length,
    prev = imp.rows[i]
  if (!prev && imp.rows.length >= 80) throw Error('Use up to 80 ingredients per recipe.')
  // Keep selected online and label records locally even before the recipe is finished.
  if (!f.key && !imp.edit) {
    const previous = Object.keys(state.foods).length
    const key = rememberFood(f)
    installBook()
    if (!save()) {
      if (Object.keys(state.foods).length > previous) delete state.foods[key]
      installBook()
      throw Error(storageError)
    }
    f = productFor(key)
  }
  imp.rows[i] = {
    raw: imp.edit ? f.name : prev?.raw || f.name,
    query: f.name,
    grams: prev?.grams ?? (imp.edit ? NaN : 100),
    estimated: prev?.estimated ?? !imp.edit,
    food: f,
  }
  if (imp.edit) imp.fitNote = ''
  imp.meat = imp.label = imp.dairy = false
  reviewImport(i)
}
function validateImport(final) {
  if (!imp.rows.length || imp.rows.length > 80) throw Error('Use between 1 and 80 ingredients.')
  if (!Number.isInteger(imp.count) || imp.count < 1 || imp.count > 100)
    throw Error('Use 1 to 100 servings.')
  if (!Number.isInteger(imp.minutes) || imp.minutes < 0 || imp.minutes > 1440)
    throw Error('Check the preparation time.')
  for (const r of imp.rows) {
    if (productIssues(r.food) || !parseGrams(String(r.grams)))
      throw Error('Check the match and weight for ' + r.raw + '.')
    if (imp.edit && r.estimated) throw Error('Enter the actual grams for ' + r.raw + '.')
    if (r.ambiguous && !r.confirmed)
      throw Error('Confirm the match for ' + r.raw + ' or choose a different food.')
  }
  const parts = singleServing(imp.rows, imp.count)
  if (parts.some((r) => !parseGrams(String(r.grams))))
    throw Error('Each ingredient must weigh 0.1–5,000 g per serving.')
  if (final) {
    if (!cleanText(cleanFoodText(imp.title), 90)) throw Error('Give your recipe a name.')
    for (const [k, v] of Object.entries(
      ruleChecks(imp.edit ? imp.rows.filter((r) => !r.inherited) : imp.rows),
    ))
      if (v && !imp[k]) throw Error(approvalText[k])
  }
  return parts
}
function saveImported() {
  const parts = validateImport(true)
  const id = importKey('r'),
    recipeData = {
      basis: servingBasis(),
      name: cleanFoodText(imp.title),
      kind: imp.kind,
      minutes: imp.minutes,
      steps: imp.steps.split('\n').map(cleanFoodText).filter(Boolean),
      parts: {},
      estimated: [],
    }
  if (recipeData.steps.length > 70 || recipeData.steps.some((t) => t.length > 2000))
    throw Error('Shorten the method or split long steps onto separate lines.')
  for (const r of parts) {
    const k = rememberFood(r.food)
    recipeData.parts[k] = r.grams
    if (r.estimated) recipeData.estimated.push(k)
  }
  state.imports[id] = recipeData
  installBook()
  const ok = save()
  closeSheet()
  resetCatalog()
  category = 'Imported'
  view = 'recipes'
  render()
  if (ok) recipe(id)
  else notify('Export a backup before closing.')
}

const aimNames = [
  'Fit my day',
  'More protein',
  'More micronutrients',
  'Fewer calories',
  'Lower cost',
  'Pre-workout',
]
function suggestRecipe(rows, count, goal, context) {
  const parts = singleServing(rows, count),
    totals = (p) => importedTotals(p).map((n) => n.total),
    initial = totals(parts)
  const price = (p) => p.reduce((v, r) => v + unitCost(r.food.key, r.grams), 0)
  const costOK = parts.every((r) => r.food.key && !partialCost({ [r.food.key]: 1 }))
  if ((goal === 4 && !costOK) || (goal === 5 && parts.some((r) => r.food.n[4] == null))) return null
  const ref = dailyRefs(context.kcal),
    target = context.kcal - context.rest[0]
  if (goal === 0 && context.goals?.protein) {
    const fitted = fitServing(parts, context.slot, context.goals)
    if (fitted && fitted.some((r, i) => r.grams !== parts[i].grams)) {
      return {
        parts: fitted,
        before: parts,
        initial,
        n: totals(fitted),
        target,
        price: costOK ? [price(parts), price(fitted)] : null,
      }
    }
    if (fitted) return null
  }
  const coverage = (n) =>
    ref.slice(0, 19).reduce((a, v, i) => a + Math.min(1, (context.micros[i] + n[i + 5]) / v), 0)
  const score = (p, n) => {
    switch (goal) {
      case 0:
        return (
          -Math.abs(n[0] - target) -
          Math.max(0, (context.goals?.protein || 0) - (context.rest[1] || 0) - n[1]) * 6
        )
      case 1:
        return n[1]
      case 2:
        return coverage(n)
      case 3:
        return -n[0]
      case 4:
        return -price(p)
      case 5:
        return n[2] - 1.5 * n[3] - n[4]
    }
  }
  let best = score(parts, initial),
    result = null
  // Only adjust quantities. Each option keeps the other meals and the ingredient list intact.
  const adjustable = parts
    .map((r, i) => (r.grams >= 15 && r.food.n[0] * r.grams >= 1200 ? i : -1))
    .filter((i) => i >= 0)
    .slice(0, 24)
  for (const i of adjustable)
    for (const j of [-1, ...adjustable]) {
      if (i === j) continue
      for (const pct of [-0.25, -0.1, 0.1, 0.25]) {
        const p = parts.map((r) => ({ ...r }))
        p[i].grams = Math.max(1, Math.round(p[i].grams * (1 + pct)))
        if (j >= 0) {
          const delta = ((p[i].grams - parts[i].grams) * p[i].food.n[0]) / p[j].food.n[0]
          p[j].grams = Math.round(
            p[j].grams - Math.max(-0.25 * p[j].grams, Math.min(0.25 * p[j].grams, delta)),
          )
        }
        if (p.some((r) => r.grams > 5000)) continue
        const n = totals(p)
        if (
          context.goals?.protein &&
          goal === 0 &&
          p.some(
            (r, j) => r.grams < parts[j].grams && r.food.n[1] >= 7 && r.food.n[1] / r.food.n[0] > 0.07,
          )
        )
          continue
        if (n[1] < initial[1] - 3 || n[0] > initial[0] + (goal === 0 ? 150 : 15)) continue
        if (goal === 5 && (n[2] <= initial[2] || n[3] > initial[3] + 0.1 || n[4] > initial[4] + 0.1))
          continue
        if (goal === 2 && coverage(n) - coverage(initial) < 0.01) continue
        const s = score(p, n)
        if (s > best + 0.001) {
          best = s
          result = {
            parts: p,
            before: parts,
            initial,
            n,
            target,
            price: costOK ? [price(parts), price(p)] : null,
          }
        }
      }
    }
  return result
}
function optimiseImport(goal = 0) {
  validateImport(false)
  const index = recipeKinds.indexOf(imp.kind),
    items = planned(sel).filter((m) => m.i !== index)
  const rest = sum(items),
    q = items.reduce((q, m) => addQty(q, m.q), {})
  const suggested = suggestRecipe(imp.rows, imp.count, goal, {
    kcal: targetAt(sel).kcal,
    slot: index,
    goals: targetAt(sel),
    rest,
    micros: microLabels.map((_, i) => microData(q, i).total),
  })
  imp.suggestion = suggested
  const explanations = [
    'Fits your slot’s calorie and protein goals when possible, then checks the rest of the day.',
    'Prioritises protein with at most 15 extra kcal.',
    'Prioritises known nutrients that are below the day’s references. Missing data can affect this comparison.',
    'Reduces calories while keeping protein within 3 g of the original or higher.',
    'Uses your prices to reduce the cost per serving. Add missing prices in Shopping.',
    'Looks for more carbs while keeping fat and fibre level or lower.',
  ]
  const changes = suggested?.parts
    .map((r, i) =>
      r.grams === suggested.before[i].grams
        ? ''
        : `<div class="sourceLine"><span>${esc(r.food.name)}</span><b>${suggested.before[i].grams} → ${r.grams} g</b></div>`,
    )
    .join('')
  let nutrient = ''
  if (goal === 2 && suggested) {
    const refs = dailyRefs(targetAt(sel).kcal)
    const largest = microLabels
      .slice(0, 19)
      .map((name, i) => ({ name, i, gain: (suggested.n[5 + i] - suggested.initial[5 + i]) / refs[i] }))
      .filter((x) => microData(q, x.i).total + suggested.initial[5 + x.i] < refs[x.i])
      .sort((a, b) => b.gain - a.gain)[0]
    if (largest)
      nutrient = `<p>${largest.name} · ${measureMicro(suggested.initial[5 + largest.i], largest.i)} → ${measureMicro(suggested.n[5 + largest.i], largest.i)}</p>`
  }
  importPanel(
    'Optimise recipe',
    `<div class="impGoals">${aimNames.map((n, i) => `<button aria-pressed="${goal === i}" data-a="imp:goal:${i}">${n}</button>`).join('')}</div>
 <p>${explanations[goal]}</p><p class="meta">If used for ${imp.kind.toLowerCase()} on ${fmt(sel)}. Your other meals stay as planned.</p>
 ${
   suggested
     ? `<section class="impStats"><b>Original serving</b>${factbar(
         suggested.initial.slice(0, 5),
         imp.rows.some((r) => r.food.n[4] == null),
       )}<b>Suggested serving</b>${factbar(
         suggested.n.slice(0, 5),
         imp.rows.some((r) => r.food.n[4] == null),
       )}</section>
 ${changes}${nutrient}<p>Day total · ${num(rest[0] + suggested.initial[0])} → <b>${num(rest[0] + suggested.n[0])} kcal</b></p>
 ${suggested.price ? `<p>Estimated cost · ${suggested.price.map((v) => v.toFixed(2) + ' kr').join(' → ')}</p>` : ''}
 <p class="meta">Changes only this draft. Check any quantities mentioned in the steps.</p>`
     : '<div class="impBlank">No suitable adjustment with these ingredients and available data.</div>'
 }`,
    importButton('Back', 'review', '', 'ghost') +
      (suggested ? importButton('Apply to draft', 'apply', 'Check') : ''),
  )
}
async function importAction(action, x) {
  const i = Number(x)
  if (action === 'start' || (action === 'quick' && !imp)) startImport()
  if (action === 'custom') return startCustom()
  if (action === 'original') return restoreSource()
  if (!imp) return
  switch (action) {
    case 'cancelCustom':
      leaveImport()
      return showMeal()
    case 'moreFoods':
      return localSearch(imp.results.length + 20)
    case 'compare': {
      const details = $('.customDiff')
      if (details) {
        details.open = true
        sheet.scrollTop = 0
      }
      return
    }
    case 'resetCustom':
      return resetCustom()
    case 'fit':
      return fitCustom()
    case 'saveOptions':
      return saveOptions()
    case 'todayOnly':
      return saveCustom(true)
    case 'version':
      return saveCustom(false)
    case 'paste':
      return pasteView()
    case 'parse': {
      if (!imp.text.trim()) return importError('Paste some text or choose Manual.')
      const current = imp
      await loadNorway().catch(() => {})
      if (imp !== current || !$('#impPaste')) return
      const p = parseRecipe(imp.text)
      if (p.rows.length > 80)
        return importError('Use up to 80 ingredient lines. Put cooking directions under Method.')
      imp = p
      return reviewImport()
    }
    case 'manual':
      imp = { ...parseRecipe(''), text: imp.text }
      return reviewImport()
    case 'copy': {
      const m = currentMeal()
      imp = {
        ...parseRecipe(''),
        title: m.name,
        kind: types(m.id),
        minutes: prepTime(m),
        rows: Object.entries(m.q).map(([k, g]) => ({
          query: label(k),
          raw: label(k),
          food: productFor(k),
          estimated: state.imports[m.id].estimated.includes(k),
          grams: g,
        })),
        steps: state.imports[m.id].steps.join('\n'),
      }
      loadNorway().catch(() => {})
      return reviewImport()
    }
    case 'review':
      return reviewImport()
    case 'remove':
      imp.rows.splice(i, 1)
      if (imp.edit) imp.fitNote = ''
      return reviewImport(Math.min(i, imp.rows.length - 1))
    case 'swap': {
      const target = dietaryIdea(imp.rows[i].food?.name || imp.rows[i].query)
      const f = fixedFoods.has(target) ? importProduct(target) : mtList.find((m) => m.ref === target)
      if (!f) return editSearch(i)
      imp.selected = i
      imp.rows[i].estimated = true
      return selectFood(f)
    }
    case 'add':
      return editSearch(imp.rows.length)
    case 'find':
      return editSearch(i)
    case 'lookup':
      return onlineSearch(i)
    case 'select':
      return selectFood(imp.results[i])
    case 'label':
      return manualLabel()
    case 'useLabel':
      return selectFood(labelRecord())
    case 'returnFind':
      return editSearch(imp.selected)
    case 'save':
      return saveImported()
    case 'optimise':
      return optimiseImport()
    case 'goal':
      return optimiseImport(i)
    case 'apply': {
      const result = imp.suggestion
      if (!result) return
      imp.rows = result.parts.map((r, j) => ({
        raw: r.food.name,
        query: r.food.name,
        food: r.food,
        estimated: r.estimated && r.grams === result.before[j].grams,
        grams: Math.round(r.grams * imp.count * 10) / 10,
      }))
      return reviewImport()
    }
    case 'quick':
    case 'barcode':
      imp.selected = imp.rows.length
      return openScanner()
    case 'camera':
      return openScanner()
    case 'scanNow':
      return startScanner()
    case 'scanCode':
      return barcodeLookup($('#impCode').value)
    case 'image':
      return openImageImport()
  }
}
