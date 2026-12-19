'use strict'
// The goal is independent of individually edited meals.
const validTarget = (value) => Number.isInteger(value) && value > 0 && value <= 9999
function energyDifference(kcal, target = state.kcal) {
  const delta = Math.round(kcal) - target
  return Math.abs(delta) <= 25
    ? 'Within 25 kcal of target'
    : num(Math.abs(delta)) + ' kcal ' + (delta > 0 ? 'above' : 'below') + ' target'
}
function energyControls() {
  return `<section class="energySetup"><h3>Daily targets</h3>
 <label class="goalInput">Daily calorie target<span><input required type="number" inputmode="numeric" min="1" max="9999" step="1" name="kcal" value="${state.kcal}"> kcal</span></label>
 <label class="goalInput">Daily protein target<span><input required type="number" inputmode="numeric" min="1" max="999" step="1" name="protein" value="${state.protein}"> g</span></label>
 <div class="planForecast" aria-live="polite" id="goalPreview"></div>
 <p class="small">Save to refit servings from today. Protein stays at your chosen goal. Logged food and manual entries keep their exact values. Your gram edits take priority.</p></section>`
}
function previewEnergy() {
  const f = $('#settings')
  if (!f) return
  const fields = f.elements,
    out = $('#goalPreview')
  const goals = { kcal: Number(fields.kcal.value), protein: Number(fields.protein.value) }
  if (!validTarget(goals.kcal) || !validProtein(goals.protein)) {
    out.textContent = 'Enter whole numbers for calories and protein.'
    return
  }
  const start = now()
  const meals = Array.from({ length: 7 }, (_, i) => {
    const k = shift(start, i)
    return withSavedFood(day(k, state.budget, fields.dairy.value, goals, fields.heat.value), k)
  }).flat()
  const mean = sum(meals).map((n) => n / 7)
  const difference = mean[1] - goals.protein
  out.innerHTML = `<div class="targetSplit">${slots.map((s, i) => `<span>${s}<b>${num(slotGoal(i, goals).kcal)}</b></span>`).join('')}</div><small>kcal per meal · 24% / 30% / 15% / 31%</small>
 <b>Next 7 days · daily average</b><span>${summary(mean)}</span><span>${energyDifference(mean[0], goals.kcal)} · ${difference < -0.05 ? 'Short by ' + Number((-difference).toFixed(1)) + ' g protein' : 'Protein goal met'}</span>
 ${difference < -0.05 || Math.abs(goals.kcal - mean[0]) > 25 ? '<small>These portions don’t fully match your targets. Check swaps, logged meals and edited portions.</small>' : ''}`
}
function targetProgress(w) {
  const end = shift(w, 6)
  const changes = state.targets.filter((t) => t.from > w && t.from <= end)
  const days = [w, ...changes.map((t) => t.from)]
  const history = days
    .map((start, i) => {
      const t = targetAt(start),
        finish = days[i + 1] ? shift(days[i + 1], -1) : end
      const range = start === finish ? fmt(start) : fmt(start) + ' – ' + fmt(finish)
      return `<div class="targetPeriod"><span>${range}</span><b>${num(t.kcal)} kcal${t.protein ? ' · ' + t.protein + ' g protein' : ''}</b></div>`
    })
    .join('')
  const active = targetAt(end)
  return `<section class="panel targetWeek"><div class="row"><h2>Daily targets</h2>${textbtn('Edit', 'prefs', 'SlidersHorizontal')}</div>
 ${history}<p class="small">${active.from ? 'Target changed to ' + num(active.kcal) + ' kcal and ' + active.protein + ' g protein on ' + fmt(active.from, { day: 'numeric', month: 'short', year: 'numeric' }) + '.' : 'Earlier plan · protein followed the recipes.'}</p></section>`
}
function servingGoal(m) {
  if (!m.goals?.protein || m.done) return ''
  const t = slotGoal(m.slot, m.goals)
  const outside = Math.abs(m.v[0] - t.kcal) > Math.max(10, 0.04 * t.kcal)
  return `<p class="servingGoal small">${slots[m.slot]} aim · ${num(t.kcal)} kcal · ${t.protein} g protein${outside ? ' · Outside the calorie range. Check your portion.' : m.v[1] < t.protein - 0.5 ? ' · Allow for the remaining protein in other meals.' : ''}</p>`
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
  return `<section class="panel rules energyReview"><div class="row"><h2>Calorie review</h2>${textbtn(num(targetAt(end).kcal) + ' kcal', 'prefs', 'SlidersHorizontal')}</div>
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
