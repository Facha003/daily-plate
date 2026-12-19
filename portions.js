'use strict'
// Portion changes stay in the sheet until Apply. Overrides use edible grams or ml.
const minPortion = 25,
  maxPortion = 250
function sizeName(size) {
  if (!size) return '1 serving'
  if (size.pct === 100 && Object.keys(size.grams).length) return 'Adjusted serving'
  return size.pct + '%' + (Object.keys(size.grams).length ? ' · adjusted' : ' of recipe')
}
function portionKey(size) {
  return JSON.stringify([size?.pct || 100, Object.entries(size?.grams || {}).sort()])
}
function sizeButton(m) {
  return `<button class="resizeLink" data-a="resize">${svg('SlidersHorizontal', 18)}<span class="grow">Adjust portion</span><span>${sizeName(m.size)}</span>${svg('ChevronRight', 16)}</button>`
}
function openPortion(reset = false) {
  if (!draft || draft.preview || draft.original.done) return
  const m = currentMeal()
  if (!reset) draft.learning = !!sheet.querySelector('.why[open]')
  const size = reset ? undefined : m.size
  const pct = size?.pct || 100
  draft.edit = { original: m, anchors: {}, pct }
  for (const [role, g] of Object.entries(size?.grams || {})) draft.edit.anchors[role] = { g, pct }
  const fields = Object.keys(m.parts)
    .map((role) => {
      const k = m.map[role],
        unit = !m.cookbook && !importedID(m.id) && isDrink(k) ? 'ml' : 'g'
      return `<label class="gramRow"><span class="grow">${ingredientName(k, label(k))}</span><span class="control"><input data-grams="${role}" inputmode="decimal" autocomplete="off" maxlength="6" aria-label="${esc(label(k))} in ${unit}">${unit}</span></label>`
    })
    .join('')
  modal(
    'Adjust portion',
    `<form id="portionForm">
 <div class="row"><h3>${m.name}</h3><button class="textbtn" type="button" data-a="portionReset">${svg('RotateCcw', 16)} Reset</button></div>
 <section class="portionBox"><div class="row"><b>Whole meal</b><strong id="sizeNow">${pct}%</strong></div>
 <input type="range" aria-label="Percentage of recipe" id="portionPct" min="${minPortion}" max="${maxPortion}" step="5" value="${pct}">
 <div class="portionChoices">${[50, 75, 100, 125, 150, 200].map((n) => `<button type="button" data-a="percent:${n}">${n}%</button>`).join('')}</div></section>
 <div id="portionResult" aria-live="polite"></div>
 <div class="warn" role="alert"></div>
 <h3>Ingredient amounts</h3><p class="small">Change just one amount or scale them all together. Seasonings scale with the meal. Use Customise recipe to edit them separately. Weigh grains dry and meat raw unless labelled cooked. Weigh eggs without shells.</p>
 ${fields}
 <p class="small space">${draft.i === null ? 'Preview only. Add the recipe to your plan to use this portion.' : 'Changes only this meal on ' + fmt(sel) + '. Nutrition and shopping update together.'}</p></form>`,
    btn('Cancel', 'backMeal', '', 'ghost') + btn('Apply portion', 'applySize', 'Check'),
  )
  setPortionPercent(pct)
}
function setPortionPercent(pct) {
  const edit = draft.edit,
    m = edit.original
  edit.pct = pct
  $('#portionPct').value = pct
  $('#sizeNow').textContent = pct + '%'
  sheet
    .querySelectorAll('.portionChoices button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === 'percent:' + pct)))
  for (const input of sheet.querySelectorAll('[data-grams]')) {
    const role = input.dataset.grams,
      a = edit.anchors[role]
    const base = m.standardParts?.[role] ?? serving(m.id, role, m.map[role], m.weights[role])
    input.value = a ? Math.max(0.1, Math.round((a.g * pct * 10) / a.pct) / 10) : scaledGrams(base, pct)
  }
  previewPortion()
}
function parseGrams(s) {
  const text = s.trim().replace(',', '.')
  if (!/^\d{1,4}(\.\d)?$/.test(text)) return null
  const n = Number(text)
  return n >= 0.1 && n <= 5000 ? n : null
}
function portionInput(field) {
  if (field.id === 'portionPct') return setPortionPercent(Number(field.value))
  const { anchors, pct } = draft.edit,
    g = parseGrams(field.value)
  if (g !== null) anchors[field.dataset.grams] = { g, pct }
  previewPortion()
}
function previewPortion() {
  const edit = draft.edit,
    { original: m, pct } = edit,
    overrides = {}
  let valid = true
  for (const input of sheet.querySelectorAll('[data-grams]')) {
    const k = input.dataset.grams,
      g = parseGrams(input.value)
    input.setAttribute('aria-invalid', String(g === null))
    if (g === null) {
      valid = false
      continue
    }
    if (g !== scaledGrams(m.standardParts?.[k] ?? serving(m.id, k, m.map[k], m.weights[k]), pct))
      overrides[k] = g
  }
  $('#portionForm .warn').textContent = valid
    ? ''
    : 'Use 0.1 to 5,000 per ingredient, with at most one decimal place. Use swaps to omit optional items.'
  $('[data-a="applySize"]').disabled = !valid
  const output = $('#portionResult')
  if (!valid) {
    output.innerHTML = ''
    return false
  }
  edit.next = compactSize(pct, overrides)
  const next = sizedMeal(m.id, m.dairy, m.map, edit.next, m.slot, m.goals),
    v = next.v
  const slot = draft.i ?? selecting
  const dayV = slot === null ? null : projectMeal(next, slot).plan
  output.innerHTML = `${factbar(v, partialFibre(next.q))}<div class="portionDelta">${signed(v[0] - m.v[0], ' kcal')} · ${signed(v[1] - m.v[1], ' g protein')} · ${costText(next)}</div>${dayV ? `<p class="small">Day with this portion · ${summary(dayV)}</p>` : ''}`
  return true
}
function applyPortion() {
  if (!draft?.edit || draft.original.done || draft.preview || !previewPortion()) return
  draft.size = draft.edit.next
  delete draft.edit
  persistDraft()
  showMeal()
}
function persistDraft() {
  const { i, id, size, custom } = draft
  if (i === null) return
  state.dates[sel] ??= {}
  state.dates[sel][i] = { id, done: false, size, swaps: custom, used: state.dates[sel][i]?.used }
  save()
  render()
}
