'use strict'
// Recipe preview, ingredient substitutions and meal assignment.
let draft = null
function baseMethod(m, plainText = false) {
  if (importedID(m.id)) {
    const steps = state.imports[m.id].steps
    if (!steps.length)
      return ['No method supplied. Follow your original recipe and the instructions on each package.']
    return plainText ? steps : steps.map(esc)
  }
  if (collection[m.id]) return specialSteps(m)
  if (m.id === 'plate') return plateMethod(m)
  if (m.old)
    return DATA.origMethods[m.id][1]
      .replaceAll('yoghurt', m.dairy === 'skyr' ? 'Skyr' : 'yoghurt')
      .split(/(?<=\.) /)
  const id = m.id,
    a = m.map
  let s = DATA.meals[id][1],
    head = [],
    tail = []
  if (id === 'b2' && a.oats === 'corn')
    s =
      'Cut up the {banana}. Spoon the {yog} over the {oats}, add the fruit and {choc}, then pour on {milk} just before eating.'
  else if (id === 'b2' && a.banana !== 'banana') s = s.replace('Mash half the', 'Crush half the')
  if (id === 'b3' && a.oats === 'bread')
    s =
      (a.egg === 'egg' ? 'Cook the eggs until set and serve on the side. ' : '') +
      'Toast the {oats}. Top with the {yog}, {berry} and ' +
      (a.banana === 'banana' ? 'sliced banana' : 'extra yoghurt') +
      '. ' +
      (a.egg === 'egg'
        ? 'Use the {oil} to fry the eggs.'
        : 'Brush a little {oil} on the bread before toasting.')
  else if (id === 'b3' && (a.egg !== 'egg' || a.banana !== 'banana'))
    s =
      'Grind the {oats} into flour. Mix with ' +
      (a.egg === 'egg' ? 'the eggs' : 'a few spoons of extra yoghurt') +
      (a.banana === 'banana' ? ' and mashed banana' : ' and a spoonful of yoghurt') +
      '. Add water a spoon at a time for thick batter. Rest for 5 minutes. Fry small pancakes in {oil} over medium heat until fully set. Serve with {berry} and all the remaining yoghurt.'
  if (id === 's1' && a.egg !== 'egg')
    s = s.replace('Boil the eggs until firm.', 'Spoon the yoghurt into a bowl.')
  if (a.kiwi === 'blue')
    s = s
      .replace('Slice the {kiwi} and serve alongside', 'Serve the {kiwi} alongside')
      .replace('chopped {kiwi}', '{kiwi}')
  if (id === 'quick' && a.banana !== 'banana')
    s = s.replace('Slice the {banana}. ', '').replace('Top with fruit', 'Top with the {banana}')
  if (id === 'quick' && a.oats === 'corn')
    s = s.replace(
      'Stir the {oats} into the {yog} with a splash of water',
      'Spoon {yog} over {oats} just before eating',
    )
  if (id === 'b1' && a.oats === 'corn')
    s = 'Top {yog} with the {berry}, {oats} and {nut} just before serving.'
  if (id === 'l7' && a.rice === 'cookedRice')
    s = s.replace(
      'Cook the {rice} or use a properly chilled portion. ',
      'Use rice chilled within an hour and refrigerated for up to 24 hours. ',
    )
  if (id === 'l7' && a.egg === 'none')
    s = s
      .replace('Scramble the eggs in a little {oil} and set aside. ', '')
      .replace('remaining oil', '{oil}')
      .replace(', eggs and', ' and')
  if (id === 'd2' && a.beef === 'breast')
    s = s.replace(
      /Smash.*?finish cooking\./,
      'Butterfly the {beef} to an even thickness and pan-sear until cooked through.',
    )
  if (id === 'd6' && a.beef !== 'beef')
    s = s.replace(
      'Form two thin patties from the {beef} and brown both sides in the remaining oil.',
      a.beef === 'steak'
        ? 'Pat the steak dry and sear both sides in the remaining oil.'
        : 'Sear thin slices of {beef} in the remaining oil.',
    )
  if (a.potato && a.potato !== 'potato') {
    s = s
      .replace(
        /^(.*?)(until crisp, checking at 15 minutes\.|Check wedges at 20 minutes and roast until golden\.|until tender, checking after 20 minutes\.) /,
        'Cook the {potato} according to the pack. ' +
          (id === 'd1'
            ? 'Pan-fry {carrot} sticks and sliced {pepper} in {oil} until tender. '
            : id === 'd3'
              ? 'Pan-fry diced {carrot} in {oil} until tender. '
              : id === 'd6'
                ? 'Toss the cooked side with half the {oil}. '
                : ''),
      )
      .replace('over the fries', 'over the {potato}')
      .replace('in a nonstick pan with smoked', 'in {oil} in a nonstick pan with smoked')
      .replace('the roast vegetables', 'the side and carrots')
  }
  if (a.honey === 'none') s = s.replace('{honey}, ', '')
  if (a.garlic === 'none')
    s = s
      .replace(' and add {garlic} near the end', '')
      .replace(' and {garlic}', '')
      .replace('{garlic}, ', '')
      .replace(' with {garlic}', '')
      .replace(', adding {garlic} near the end', '')
      .replace('Add {garlic} for the final minute and cook through', 'Cook through')
  if (a.onion === 'none')
    s = s.replace(' and {onion}', '').replace(', {onion}', '').replace(' and finish with {onion}', '')
  if (a.lemon === 'none')
    s = s
      .replace('Combine {lemon} and {yog}', 'Stir the {yog} with a splash of water')
      .replace('Stir {lemon} into the {yog}', 'Stir the {yog} with a splash of water')
      .replace(' and {lemon}', '')
      .replace('{lemon} and ', '')
      .replaceAll(' with {lemon}', '')
  if (a.soy === 'none')
    s = s
      .replace('{soy}, ', '')
      .replace('{soy} and ', '')
      .replace(' and {soy}', '')
      .replace('brushing with {soy} towards the end', 'until cooked through')
      .replace('brushing with  towards the end', 'until cooked through')
      .replaceAll('{soy}', 'a splash of water')
  if (a.ketchup === 'none')
    s = s.replace('Mix {ketchup} and {yog}', 'Whisk {yog}').replace(' with {ketchup}', '')
  if (a.salsa === 'none') s = s.replace(', {salsa}', '').replace('{salsa} and ', '')
  if (a.wrap && a.wrap !== 'wrap')
    s = s
      .replace('Fold and toast until crisp', 'Close the sandwich and toast until crisp')
      .replace('Fill the warm', 'Toast and fill the')
  if (a.bun === 'wrap') tail.push('Fold the tortilla around the filling and toast seam-side down.')
  if (a.spinach && a.spinach !== 'spinach')
    s = s
      .replaceAll('according to the pack, letting excess liquid evaporate', 'until tender')
      .replace('and cook according to the pack', 'and cook until tender')
  if (a.nut === 'choc' && id === 'b1')
    s = 'Toast the {oats} in a dry pan and let them cool. Top with {berry}, {yog} and chopped {nut}.'
  if (a.nut === 'oats' && id === 'b1' && a.oats === 'oats')
    s =
      'Toast both portions of oats together in a dry pan. Cool, then top with {berry}, {yog} and cinnamon.'
  if (a.nut === 'oats')
    s = s.replace('crushed {nut}', 'extra {nut}').replace('chopped {nut}', 'extra {nut}')
  if (a.lemon === 'none' && id === 'd5')
    s = s.replace(
      'Toss {cucumber} and {carrot} ribbons in {lemon}',
      'Make ribbons from the {cucumber} and {carrot}',
    )
  if (a.pasta === 'rice' || a.pasta === 'white')
    s = s
      .replace('reserving some cooking water', 'following the directions on the pack')
      .replace('a splash of cooking water', 'a splash of warm water')
  if (a.corn === 'oats') head.push('Pulse the extra oats into coarse crumbs before coating the chicken.')
  if (m.q.berry || m.q.blue)
    head.push('If using imported frozen berries, boil for at least 1 minute and cool before serving.')
  if (a.salmon && a.salmon !== 'salmon')
    head.push(
      'Use even, thin chicken pieces. Cook through before glazing. Keep any sauce for serving away from raw chicken.',
    )
  if (m.q.breast)
    head.push(
      'Flatten the breast to an even thickness. Check it earlier than thigh and take it off the heat once the centre reaches 74°C.',
    )
  if (m.q.steak) tail.push('Cook steak to 63°C and rest for at least 3 minutes before slicing.')
  if (m.q.thigh) head.push('When cooking the chicken, check that the thickest part reaches 74°C.')
  if (m.q.salmon) head.push('Cook the fish to 63°C in the centre.')
  if (m.q.beef) head.push('Cook the patties to 71°C in the centre.')
  if (id === 'l7') head.push('Reheat leftover rice only once, to 74°C.')
  s = s.replace(/\{(\w+)\}/g, (_, k) => (a[k] === 'none' ? 'a splash of water' : word(a[k] || k)))
  s = s.replaceAll('potatoes fries', 'potato fries')
  if (m.parts.yog && ['b3', 'l4', 'l6'].includes(id)) {
    const first = Math.round(m.parts.yog * (id === 'b3' ? 35 / 85 : 0.7) * 10) / 10
    s = s
      .replace('35 g', first + ' g')
      .replace('the other 15 g', 'the remaining ' + Math.round((m.parts.yog - first) * 10) / 10 + ' g')
  }
  if (id === 'd2') s = s.replace('two 100 g balls', 'two equal balls')
  if (m.q.egg % 55)
    head.unshift(
      'Weigh the edible egg portion without the shell. Use the listed weight instead of counting whole eggs.',
    )
  for (const key of ['pepper', 'cabbage', 'carrot', 'cucumber', 'onion', 'garlic']) {
    const w = word(key)
    s = s
      .replaceAll(w + ', ' + w + ' and ', 'extra ' + w + ' and ')
      .replaceAll(w + ' and ' + w, 'extra ' + w)
      .replaceAll(w + ', ' + w + ',', 'extra ' + w + ',')
  }
  return [...head, ...s.split(/(?<=\.) /), ...tail]
}
function preparationNotes(m) {
  const notes = []
  if (!importedID(m.id)) {
    if (m.cookbook || m.id === 'plate' || state.imports[m.id]?.origin || fresh[m.id] || m.q.cookedRice)
      notes.push(
        'Choose halal meat and stock, and lactose-free dairy or Skyr. Weigh food raw and grains dry unless labelled cooked.',
      )
    else if (
      ['thigh', 'beef', 'breast', 'steak', 'salmon', 'potato', 'rice', 'white', 'pasta'].some(
        (k) => m.q[k],
      )
    )
      notes.push('Raw meat, fish and potatoes. Dry grains and pasta.')
  }
  if (m.id === 'l10')
    notes.push(
      m.q.peanut ? 'Contains peanuts. Choose wholewheat spaghetti if using pasta.' : 'Contains almonds.',
    )
  if (m.q.milkSoy)
    notes.push(
      'Contains soy. Choose an unsweetened soy drink fortified with calcium, B2, B12 and vitamin D. Check the label, as amounts vary.',
    )
  return notes
}

// Use the displayed serving (including swaps, garnishes and portion edits).
// Keep the clipboard independent of the checklist, account data and HTML.
function recipeText(m) {
  const lines = [m.name]
  const details = [sizeName(m.size), ...(m.old ? ['Original recipe'] : [timeLabel(m), costText(m)])]
  lines.push(details.join(' · '))
  const [kcal, protein, carbs, fat, fibre] = m.v.map(num)
  const fibreText = partialFibre(m.q)
    ? m.v[4] > 0
      ? fibre + ' g fibre (partial)'
      : 'Fibre unavailable'
    : fibre + ' g fibre'
  lines.push(`${kcal} kcal · ${protein} g protein · ${carbs} g carbs · ${fat} g fat · ${fibreText}`)
  if (m.flavour) {
    const { title, level, saltNote, checkNote } = seasoningDetails(m)
    lines.push('', [title, level].filter(Boolean).join(' · '), saltNote)
    if (checkNote) lines.push(checkNote)
  }
  if (importedID(m.id)) {
    const r = state.imports[m.id]
    const estimates = r.estimated.filter((k) => m.map[k] === k && !m.size?.grams?.[k])
    if (estimates.length) lines.push('Estimated quantities for ' + estimates.map(label).join(', ') + '.')
    if (r.origin || m.size || Object.entries(m.map).some(([a, b]) => a !== b))
      lines.push('Use the ingredient amounts below if the original steps differ.')
  }
  if (timingGuide[m.id]) {
    lines.push('', 'Pre-workout · ' + timingGuide[m.id].time)
    const split = timedParts(m)
    if (split) lines.push('Before training — ' + split.nowFood, 'After training — ' + split.laterFood)
    lines.push(timingTip(m))
  }
  const notes = preparationNotes(m)
  if (notes.length) lines.push('', ...notes)
  if (m.cookbook) lines.push('', cookTip(m))
  if (state.imports[m.id]?.origin) lines.push(...personalTips(m))
  lines.push('', 'Ingredients')
  for (const [name, rows] of ingredientSections(m)) {
    if (name && !rows.some((row) => row.g)) continue
    if (name) lines.push('', name)
    for (const { k, g } of rows) if (g > 0) lines.push(g + ' g ' + label(k))
  }
  // These two preparation ingredients are listed outside the nutrient totals.
  if (m.id === 'd21')
    lines.push(scaledGrams(2, m.size?.pct) + ' g cinnamon stick (remove before serving)')
  if (m.id === 'd20')
    lines.push(Math.round((60 * (m.size?.pct || 100)) / 100) + ' g reserved pasta water')
  lines.push('', 'Method', ...method(m, true).map((step, i) => `${i + 1}. ${step}`))
  return lines.join('\n')
}

VECTORS.Copy =
  '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/>'
function copyRecipeButton(index) {
  const action = index === undefined ? 'copyRecipe' : 'copyRecipe:' + index
  return `<button type="button" data-a="${action}" class="recipeCopy" aria-live="polite">${svg('Copy', 16)}Copy recipe</button>`
}

// Select inside the open dialog so iOS and browsers without clipboard access
// can still copy the entire recipe with their native Copy command.
function selectRecipeText(button, text) {
  const box = document.createElement('div')
  box.className = 'recipeSelection'
  box.innerHTML =
    '<p class="small">Automatic copying is blocked. The whole recipe is selected. Choose Copy on your device.</p><textarea readonly rows="5" aria-label="Full recipe"></textarea>'
  const field = box.querySelector('textarea')
  field.value = text
  const anchor = button.closest('.recipehead') || button
  anchor.after(box)
  field.focus({ preventScroll: true })
  field.select()
  field.setSelectionRange(0, text.length)
  try {
    if (document.execCommand('copy')) {
      box.remove()
      button.focus({ preventScroll: true })
      return true
    }
  } catch {
    /* Leave the selection available for manual copying. */
  }
  box.scrollIntoView({ block: 'nearest' })
  return false
}
async function copyRecipe(button, meal) {
  if (!meal || button.hasAttribute('aria-busy')) return
  const text = recipeText(meal)
  sheet.querySelector('.recipeSelection')?.remove()
  button.setAttribute('aria-busy', 'true')
  try {
    // Invoke immediately in the tap handler, before any asynchronous work.
    await navigator.clipboard.writeText(text)
  } catch {
    if (!button.isConnected || !selectRecipeText(button, text)) return
  } finally {
    button.removeAttribute('aria-busy')
  }
  if (!button.isConnected) return
  button.innerHTML = svg('Check', 16) + 'Copied!'
  clearTimeout(button.feedbackTimer)
  button.feedbackTimer = setTimeout(() => {
    button.innerHTML = svg('Copy', 16) + 'Copy recipe'
  }, 1800)
}

function ingredientRows(m, locked) {
  if (m.cookbook || (m.id === 'plate' && m.flavour) || state.imports[m.id]?.origin)
    return kitchenRows(m, locked)
  const q = m.old ? m.q : m.weights
  return Object.entries(q)
    .map(([role, g]) => {
      const k = m.old ? role : m.map[role],
        skip = k === 'none',
        title = skip
          ? label(role) + (fresh[m.id]?.optional === role ? ' · optional' : ' omitted')
          : label(k),
        amount = skip
          ? ''
          : importedID(m.id)
            ? m.parts[role] + ' g'
            : grams(k, m.old ? g : m.parts[role])
      return `<div class="ingLine"><button class="item ingredient" data-a="mark" aria-pressed="false">${tick(false)}<span class="grow">${skip ? title : ingredientName(k, title)}</span><strong>${amount}</strong></button>${locked || !options(m.id, role).length ? '' : icon('ArrowLeftRight', 'alt:' + role, 'Swap ' + title, 'miniSwap')}</div>`
    })
    .join('')
}
function recipe(id, i = null, preview = false, size, initial) {
  const m = preview
    ? day(shift(sel, 1))[0]
    : i === null
      ? initial || sizedMeal(id, state.dairy, {}, size, selecting ?? undefined)
      : day(sel)[i]
  draft = { id, i, preview, custom: m.custom || {}, size: m.size, original: m }
  showMeal()
}
function currentMeal() {
  const r = draft
  return r.original.done || r.preview
    ? r.original
    : sizedMeal(r.id, r.original.dairy, r.custom, r.size, r.i ?? r.original.slot, r.original.goals)
}
function showMeal() {
  const { id, i, preview, original } = draft,
    m = currentMeal(),
    inDay = i !== null,
    locked = preview || original.done
  recipeCtx = { id, i }
  let acts = inDay
    ? `${icon('ArrowLeftRight', 'swap:' + i, 'Swap meal')}${btn(original.done ? 'Undo log' : 'Log ' + slots[i].toLowerCase(), 'log:' + i, original.done ? 'RotateCcw' : 'Check')}`
    : selecting === null
      ? btn('Use on my plan', 'assign:' + id, 'Plus')
      : btn(
          fuelEdit?.active && validTime(fuelEdit.time)
            ? 'Use for ' + slots[selecting].toLowerCase() + ' & save time'
            : 'Use for ' + slots[selecting].toLowerCase(),
          'choose:' + selecting + ':' + id,
          'Check',
        )
  if (id === 'plate' && !inDay) acts = icon('SlidersHorizontal', 'revisePlate', 'Edit my plate') + acts
  if (importedID(id) && !inDay && !preview && !state.imports[id]?.origin)
    acts = icon('NotebookPen', 'imp:copy:' + id, 'Edit a copy with online search') + acts
  if (preview) acts = btn('Close recipe', 'close')
  const info = locked
    ? preview
      ? 'For tomorrow’s breakfast.'
      : original.old
        ? 'Saved with the original ingredients.'
        : 'Undo the log to change ingredients.'
    : inDay
      ? 'Tap the arrows to swap an ingredient for this meal.'
      : 'Try swaps, then add the recipe to your plan.'
  modal(
    preview ? 'Prep for ' + fmt(shift(sel, 1)) : inDay ? slots[i] + ' · ' + fmt(sel) : types(id),
    `<div class="recipehead">${im(id)}<div><h2>${m.name}</h2><p class="small">${sizeName(m.size)} · ${m.old ? 'Original recipe' : costText(m)}${inDay ? ' · ' + mealTime(sel, original) : ''}${m.old ? '' : ' · ' + timeLabel(m)}</p>${copyRecipeButton()}</div></div>${factbar(m.v, partialFibre(m.q))}${servingGoal(m)}${inDay && !preview ? manualButton(i) : ''}${tastePanel(m)}${kitchenPanel(m)}${importedNotes(m)}${timingNote(m)}${timingActions(m, inDay)}${inDay || preview || selecting === null ? '' : swapPreview(m, selecting)}${locked ? '' : sizeButton(m)}${customTools(m, inDay, locked)}${freshDetails(m, locked)}${explainMeal(m, draft.learning, !locked)}${expandRecipeNutrition(m)}<div class="row ingHead"><h3>Ingredients</h3>${!locked && Object.keys(draft.custom).length && id !== 'plate' ? textbtn('Reset swaps', 'clearSwaps', 'RotateCcw') : ''}</div><p class="small">${info}</p>${preparationNotes(
      m,
    )
      .map((note) => '<p class="small">' + esc(note) + '</p>')
      .join(
        '',
      )}${ingredientRows(m, locked)}${flavourIngredients(m)}${m.id === 'd21' ? '<p class="small">Also use ' + scaledGrams(2, m.size?.pct) + ' g cinnamon stick. Discard before serving.</p>' : m.id === 'd20' ? '<p class="small">Reserve ' + Math.round((60 * (m.size?.pct || 100)) / 100) + ' g pasta water.</p>' : ''}<h3>Method</h3>${method(
      m,
    )
      .map(
        (st, j) =>
          `<button class="step" data-a="mark" aria-pressed="false"><span class="tick">${j + 1}</span><span class="grow">${st}</span></button>`,
      )
      .join(
        '',
      )}${inspiration(id)}${inDay && id !== original.base ? textbtn('Restore ' + title(original.base), 'choose:' + i + ':' + original.base, 'RotateCcw') : ''}`,
    acts,
    id === 'plate' ? plateHeart(m) : fav(id),
  )
}
function swapView(k) {
  draft.learning = !!sheet.querySelector('.why[open]')
  const { id, i } = draft,
    m = currentMeal(),
    active = m.map[k]
  let list = [k, ...options(id, k)].filter((alt) => alt !== active)
  const caption =
    active === 'none'
      ? 'Omitted'
      : label(active) + ' · ' + (m.cookbook ? m.parts[k] + ' g' : grams(active, m.parts[k]))
  modal(
    'Change ingredient',
    `<p class="small">${caption} · ${i === null ? 'Recipe preview' : slots[i] + ' on ' + fmt(sel)}</p><h3>Choose a replacement</h3>${list
      .map((alt) => {
        const next = changedFood(m, k, alt),
          v = next.v
        let note =
          {
            breast: 'Flatten to an even thickness and check earlier. Cook to 74°C.',
            thigh: 'Cook to 74°C in the thickest part.',
            steak: 'Use halal steak. Sear, cook to 63°C and rest for 3 minutes.',
            skyr: 'Lactose-reduced. Use only if tolerated.',
            white: 'Follow the pack for water and cooking time.',
            milk1: 'This milk has less vitamin D.',
            none: 'Leave it out for this serving.',
          }[alt] || ''
        if (id === 'plate') {
          if (alt === 'salmon') note = 'Cook the salmon to 63°C in the centre.'
          if (alt === 'beef') note = 'Use halal mince and cook to 71°C.'
          if (alt === 'yog') note = 'Use lactose-free Greek yoghurt.'
        }
        if (k === 'salmon' && alt !== 'salmon')
          note += ' This removes a source of omega-3 and vitamin D.'
        if (k === 'egg' && alt === 'yog')
          note = 'Use lactose-free Greek yoghurt. This changes the egg-based method.'
        return `<button class="altOption" data-a="pick:${k}:${alt}"><span class="row"><b class="grow">${alt === 'none' ? 'Leave out ' + label(k).toLowerCase() : ingredientName(alt, label(alt))}</b><b>${alt === 'none' ? '' : m.cookbook ? next.parts[k] + ' g' : grams(alt, next.parts[k])}</b></span><span class="impact">${signed(v[0] - m.v[0], ' kcal')} · ${signed(v[1] - m.v[1], ' g protein')} · ${signed(v[4] - m.v[4], ' g fibre')} · ${signed(next.price - m.price, ' kr')}</span><span class="meta">New meal · ${summary(v)} · ${costText(next)}</span>${note ? `<span class="meta">${note}</span>` : ''}</button>`
      })
      .join(
        '',
      )}<p class="small">${i === null ? 'This is a preview until you add the recipe.' : 'Changes only this serving and updates the shopping list.'} Prices are estimates.</p>`,
    btn('Back to recipe', 'backMeal', 'ChevronLeft', 'ghost'),
  )
}
function editMeal(k, to) {
  let { id, i, original } = draft
  if (original.done || draft.preview) return
  if (k && ![k, ...options(id, k)].includes(to)) return
  const before = currentMeal().map
  draft.custom = k ? { ...draft.custom, [k]: to } : {}
  const after = choiceMap(id, original.dairy, draft.custom)
  // Unlogged meals can retain a complete ingredient map. Clear only weights for roles that really changed.
  const changed = Object.keys(before).filter((role) => before[role] !== after[role])
  draft.size = withoutEdits(draft.size, changed)
  if (id === 'plate') draft.custom = buildMeal(id, original.dairy, draft.custom).map
  persistDraft()
  showMeal()
}

function assign(id) {
  const servingAt = (i) => sizedMeal(id, draft.original.dairy, draft.custom, draft.size, i)
  modal(
    'Use this meal',
    `<p>Choose a meal to replace on <b>${dayName(sel)}, ${fmt(sel)}</b> with ${currentMeal().name}. Portions fit the selected slot where possible. The shopping list will update too.</p><div class="space">${day(
      sel,
    )
      .map(
        (m) =>
          `<button class="cardbutton" data-a="choose:${m.i}:${id}">${im(m.id, 'thumb')}<span class="grow"><b>${slots[m.i]}${m.done ? ' · Logged' : ''}</b><span class="small">${m.name}</span><span class="meta">${signed(servingAt(m.i).v[0] - m.v[0], ' kcal')} · ${signed(servingAt(m.i).v[1] - m.v[1], ' g protein')}</span><span class='small dayProjection'>Day · ${assignedDay(servingAt(m.i), m.i)}</span></span>${svg('ArrowLeftRight', 17)}</button>`,
      )
      .join('')}</div>`,
  )
}
function choose(i, id, confirmed) {
  let m = day(sel)[i]
  if (m.done && !confirmed) {
    modal(
      'Replace logged meal?',
      `<p>Replacing ${m.name} removes its logged nutrients. ${draft?.id === id ? currentMeal().name : buildMeal(id).name} will take its place.</p>`,
      btn('Cancel', 'close', '', 'ghost') + btn('Replace meal', `confirm:${i}:${id}`),
    )
    return
  }
  const time =
    fuelEdit?.active && validTime(fuelEdit.time) && fuelEdit.key === sel ? fuelEdit.time : null
  if (time && i === 2 && timingGuide[id]?.slot === 2 && !m.done && draft?.id === id) {
    applyFuelDay(sel, time, { ...currentMeal(), custom: draft.custom })
    return
  }
  selecting = null
  view = 'home'
  const restoring = draft?.i === i && draft.id !== id && id === m.base
  const changes = draft?.id === id ? draft.custom : {}
  changeMeal(
    sel,
    i,
    restoring
      ? {}
      : { id, done: false, swaps: changes, size: draft?.id === id ? draft.size : undefined },
    time ? 'Meal and time saved' : 'Meal replaced',
    time,
  )
  window.scrollTo(0, 0)
}
