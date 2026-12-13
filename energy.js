'use strict'
// The chosen calorie target is independent of the menu. Recipes keep their original
// weights so a saved serving remains reproducible, even after changing presets.
function presetSize(id, larger = state.larger) {
  if (!larger || !DATA.larger[id]) return
  return compactSize(100, { ...DATA.larger[id] })
}
const validTarget = (value) => Number.isInteger(value) && value > 0 && value <= 9999
function energyDifference(kcal, target = state.kcal) {
  const delta = Math.round(kcal) - target
  return Math.abs(delta) <= 25
    ? 'Within 25 kcal of target'
    : num(Math.abs(delta)) + ' kcal ' + (delta > 0 ? 'above' : 'below') + ' target'
}
function energyControls() {
  return `<section class="energySetup"><h3>Daily calorie target</h3>
 <p class="small">Choose portions for your usual week. You can also edit the target separately.</p>
 <input type="hidden" name="portions" value="${state.larger ? 'large' : 'standard'}">
 <div class="energyOptions">${[2200, 2350].map((k) => `<button type="button" data-a="preset:${k}" aria-pressed="${state.larger === (k === 2350)}"><strong>${num(k)} kcal</strong><span>${k === 2350 ? 'More carbs' : 'Standard'}</span></button>`).join('')}</div>
 <label class="goalInput">My target <span><input required type="number" inputmode="numeric" min="1" max="9999" step="1" name="kcal" value="${state.kcal}"> kcal</span></label>
 <div class="planForecast" aria-live="polite" id="goalPreview"></div>
 <p class="small">Presets change untouched meals only. More carbs adds oats, fruit, cereal, rice, potatoes or pasta. A custom number changes only the target. These are starting points. Your maintenance needs may differ.</p></section>`
}
function previewEnergy(preset) {
  const f = $('#settings')
  if (!f) return
  const fields = f.elements
  if (preset === 2200 || preset === 2350) {
    fields.kcal.value = String(preset)
    fields.portions.value = preset === 2350 ? 'large' : 'standard'
    for (const b of f.querySelectorAll('.energyOptions button'))
      b.setAttribute('aria-pressed', String(b.dataset.a === 'preset:' + preset))
  }
  const target = Number(fields.kcal.value),
    larger = fields.portions.value === 'large'
  const start = view === 'progress' ? progressWeek : view === 'shop' ? shoppingWeek : monday(sel)
  const meals = Array.from({ length: 7 }, (_, j) => {
    const k = shift(start, j)
    return withSavedFood(day(k, state.budget, larger, fields.dairy.value), k)
  }).flat()
  const mean = sum(meals).map((n) => n / 7)
  $('#goalPreview').innerHTML =
    `<b>${weekName(start)} · per day</b><span>${summary(mean)} planned</span><span>${validTarget(target) ? energyDifference(mean[0], target) : 'Enter a whole number of calories.'}</span>`
}
function reviewWindow(end) {
  const intervals = [-13, -6].map((offset) => {
    const start = shift(end, offset)
    const weights = stats(start)
    const completed = weights.days.filter(({ k }) => day(k).every((m) => m.done))
    const avg = completed.length
      ? completed.reduce((sumDay, { k }) => sumDay + sum(planned(k))[0], 0) / completed.length
      : null
    return { start, avg, count: completed.length, weights }
  })
  const [early, late] = intervals
  return {
    intervals,
    change: early.weights.avg && late.weights.avg ? late.weights.avg - early.weights.avg : null,
  }
}
function calorieReview(w) {
  const end = shift(w, 6) < today ? shift(w, 6) : shift(today, -1)
  const { intervals, change } = reviewWindow(end)
  return `<section class="panel rules energyReview"><div class="row"><h2>Calorie review</h2>${textbtn(num(state.kcal) + ' kcal', 'prefs', 'SlidersHorizontal')}</div>
 <p class="small">Two weeks ending ${fmt(end)}. Calories use only days with all four meals logged.</p>
 ${intervals.map(({ start, avg, count, weights }) => `<div class="reviewRow"><span>${weekName(start)}<small>${count}/7 days complete</small></span><span>${avg === null ? '—' : num(avg) + ' kcal/day'}<small>${weights.avg === null ? weights.count + '/3 weigh-ins' : weights.avg.toFixed(2) + ' kg average'}</small></span></div>`).join('')}
 <p>${change === null ? 'Log weight on at least three mornings in each week to compare averages.' : `<b>${change > 0 ? '+' : ''}${change.toFixed(2)} kg</b> between weekly averages. Compare your waist trend too.`}</p>
 <p class="small">Meal swaps leave the target unchanged. Missing logs and meals out can skew this comparison.</p></section>`
}
function vitaminContext(amount) {
  return `<details class="vitCheck"><summary>Taking vitamin D?</summary>
 <p class="small">The bars count food only. Compare one day’s supplement label with this food estimate. Nothing is saved.</p>
 <div class="vitInputs" data-food="${amount}"><input type="number" min="0" step="any" inputmode="decimal" aria-label="Daily vitamin D from supplements" placeholder="Amount"><select aria-label="Supplement unit"><option value="1">µg</option><option value="40">IU</option></select></div>
 <output aria-live="polite"></output><p class="small">Use the total daily amount across products. This comparison cannot tell you what dose to take. <a href="https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/" target="_blank" rel="noopener noreferrer">Units and upper limits ↗</a></p></details>`
}
function compareVitamin(el) {
  const box = el.closest('.vitInputs')
  if (!box) return
  const input = box.querySelector('input'),
    dose = input.valueAsNumber / Number(box.querySelector('select').value)
  const out = box.parentNode.querySelector('output')
  if (!Number.isFinite(dose) || dose < 0 || dose > 100000) {
    out.textContent = input.value ? 'Check the amount and unit.' : ''
    return
  }
  const total = +box.dataset.food + dose
  out.textContent =
    precise(dose) +
    ' µg from supplements · about ' +
    precise(total) +
    ' µg with food.' +
    (total >= 100
      ? ' This reaches or exceeds the adult upper level of 100 µg/day for regular intake. Discuss with your GP.'
      : '')
}
