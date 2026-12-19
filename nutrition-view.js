'use strict'
const foodIdeas = [
  [
    ['egg', 110],
    ['milk', 250],
    ['yog', 150],
  ],
  [
    ['milk', 250],
    ['egg', 110],
    ['salmon', 150],
  ],
  [
    ['milk', 250],
    ['yog', 150],
    ['nut', 25],
  ],
  [
    ['oats', 60],
    ['egg', 110],
    ['beef', 100],
  ],
  [
    ['pepper', 100],
    ['egg', 110],
    ['spinach', 100],
  ],
  [
    ['milk', 250],
    ['egg', 110],
    ['salmon', 100],
  ],
  [
    ['oats', 60],
    ['nut', 25],
    ['pasta', 75],
  ],
  [
    ['egg', 110],
    ['thigh', 150],
    ['salmon', 150],
  ],
  [
    ['pepper', 100],
    ['kiwi', 80],
    ['potato', 200],
  ],
  [
    ['potato', 200],
    ['banana', 120],
    ['milk', 250],
  ],
  [
    ['oats', 60],
    ['egg', 110],
    ['beef', 100],
  ],
  [
    ['carrot', 80],
    ['spinach', 100],
    ['egg', 110],
  ],
  [
    ['nut', 25],
    ['egg', 110],
    ['oil', 10],
  ],
  [
    ['oats', 60],
    ['bread', 80],
    ['pasta', 75],
  ],
  [
    ['egg', 110],
    ['yog', 150],
    ['nut', 25],
  ],
  [
    ['thigh', 150],
    ['breast', 150],
    ['salmon', 100],
  ],
  [
    ['potato', 200],
    ['banana', 120],
    ['salmon', 100],
  ],
  [
    ['oats', 60],
    ['egg', 110],
    ['milk', 250],
  ],
  [
    ['oats', 60],
    ['nut', 25],
    ['potato', 200],
  ],
]
let microPlan = true,
  gapsOnly = false
const precise = (n) => Number(n.toFixed(2)).toLocaleString('en-GB')
function measureMicro(n, i) {
  const value = n > 0 && n < 0.005 ? '&lt;0.01' : n < 20 ? precise(n) : num(n)
  return value + ' ' + nutUnit(i)
}
const pctText = (ratio) =>
  ratio > 0 && ratio < 0.01
    ? '&lt;1%'
    : (ratio < 1 ? Math.min(99, Math.round(ratio * 100)) : Math.round(ratio * 100)) + '%'
function foodLine(k, g, v, i, div = 1, price = false) {
  const portion = div === 1 ? grams(k, g) : precise(g / div) + (isDrink(k) ? ' ml' : ' g') + '/day'
  return `<div class="sourceLine"><span>${label(k)}<small>${portion}${price ? ' · ' + money(unitCost(k, g)) + ' est. · ' + num((DATA.db[k][0] * g) / 100) + ' kcal' : ''}</small></span><b>${measureMicro(v, i)}</b></div>`
}
function rankedFoods(d, q, i, div = 1) {
  const rows = d.entries.map(([k, v]) => foodLine(k, q[k], v, i, div))
  const rest =
    rows.length > 3
      ? `<details class="otherFoods"><summary>${rows.length - 3} more sources</summary>${rows.slice(3).join('')}</details>`
      : ''
  return (
    rows.slice(0, 3).join('') +
    rest +
    (d.missing.length
      ? `<p class="small">* Missing values for ${d.missing.map(label).join(', ')}. The estimate may be low.</p>`
      : '')
  )
}
function nextMeals(info, i) {
  const list = info.items
    .filter((m) => !m.done)
    .map((m) => ({ m, v: microData(m.q, i).total }))
    .filter((o) => o.v > 0)
    .sort((a, b) => b.v - a.v)
  if (!list.length) return ''
  return `<div class="foodCaption">Still on the menu</div>${list
    .slice(0, 2)
    .map(({ m, v }) => {
      return `<button class="sourceLine" data-a="mealNut:${m.i}"><span>${slots[m.i]}<small>${m.name}</small></span><b>+${measureMicro(v, i)} ${svg('ChevronRight', 15)}</b></button>`
    })
    .join('')}`
}
function sourceDetail(row, info, plan) {
  const { i, goal, value, whole, limit, high, met, exposure } = row,
    week = info.div === 7
  const plannedTotal = whole.empty
    ? 'unknown'
    : measureMicro(whole.total, i) + (whole.missing.length ? '*' : '')
  const remaining = Math.max(0, goal - value.total)
  let note = value.empty
    ? 'No values available for these foods.'
    : limit
      ? `${measureMicro(value.total, i)} sodium is about ${precise(value.total * 0.0025)} g salt. Measured salt is included in seasoned recipes.`
      : high
        ? `Above the adult upper level of ${measureMicro(upper[i], i)} a day. Check your usual intake and any supplements with a clinician if this repeats.`
        : met
          ? 'Reference reached. Going above 100% alone is no reason to cut a food.'
          : `${measureMicro(remaining, i)} below the reference${value.missing.length ? ' in the available data' : ''}.`
  if (!plan && !whole.empty)
    note += ` ${info.manualCount ? 'Planned recipes' : 'Full plan'} · ${plannedTotal}${week ? ' per day' : ''}.`
  const sources = value.entries.length
    ? `<div class="foodCaption">${plan ? 'In the plan' : 'From your log'}${week ? ' · daily average' : ''}</div>`
    : ''
  const more = !plan && !week && !met && !limit && !high ? nextMeals(info, i) : ''
  let advice = ''
  if (limit) {
    const k = ['soy', 'ketchup', 'salsa'].find((key) =>
      (plan ? info.items : info.eaten).some((meal) => meal.q[key] >= 5),
    )
    advice = k
      ? `<p class="small">Using 5 g less ${label(k).toLowerCase()} in one meal cuts about ${measureMicro(DATA.micros[k][i] * 0.05, i)} of sodium.</p>`
      : '<p class="small">Compare salt per 100 g on sauce, wrap and bread labels. Choose a lower-salt option if you often go over.</p>'
  } else if (!whole.empty && whole.total < goal - 1e-8 && !met && foodIdeas[i]) {
    const choices = foodIdeas[i]
      .map(([k, g]) => [k, g, (DATA.micros[k][i] * g) / 100])
      .filter(([, g, v]) => v > 0)
    advice = `<div class="foodCaption">Food ideas · one portion</div>${choices.map(([k, g, v]) => foodLine(k, g, v, i, 1, true)).join('')}<p class="small">Options for a future meal. These portions are outside the totals.</p>`
  }
  let ref = limit
    ? 'Daily maximum · 5.75 g of salt'
    : (adequate.has(i) ? 'Adequate intake (AI)' : 'Recommended intake (RI)') +
      ' · ' +
      measureMicro(goal, i) +
      '/day'
  if (i === 1)
    ref += state.lowSun
      ? ' for little or no sun exposure.'
      : ' with usual sun exposure. For little or no sun, choose 20 µg in Preferences.'
  if (i === 13 || i === 15) ref += ` · ${i === 13 ? '0.1 mg' : '1.6 mg NE'} per MJ of planned energy.`
  if (i === 11)
    ref +=
      ' · Retinol equivalents (RE). The upper level only covers preformed vitamin A. ' +
      (exposure.empty
        ? 'Retinol data unavailable.'
        : 'Known retinol · ' +
          measureMicro(exposure.total, i) +
          (exposure.missing.length ? ' (partial)' : '') +
          '.')
  if (i === 12) ref += ' · Alpha-tocopherol equivalents.'
  if (upper[i] && !high) ref += ` Adult upper level · ${measureMicro(upper[i], i)}/day over time.`
  return `<div class="nutSources goalDetail"><p>${note}</p>${sources}${rankedFoods(value, plan ? info.p : info.l, i, microDays(info, plan) || 1)}${more}${advice}${textbtn(i === sodiumIndex ? 'Find lower-sodium recipes' : 'Find recipes with ' + microLabels[i], 'findNutrient:' + i, 'BookOpen')}<p class="small goalRef">${ref}</p>${i === 1 ? vitaminContext(value.total) : ''}</div>`
}
function progressRow(row, info, plan) {
  const { i, goal, value, fraction, met, high, limit } = row,
    name = microLabels[i]
  const pct = value.empty ? '—' : pctText(met ? Math.max(1, fraction) : fraction)
  const amount = value.empty
    ? '—'
    : (value.total < goal && !met && measureMicro(value.total, i) === measureMicro(goal, i)
        ? '&lt;'
        : '') +
      measureMicro(value.total, i) +
      (value.missing.length ? '*' : '')
  const flag = high ? (limit ? 'Over limit' : 'Review') : met ? 'Met' : limit ? 'of limit' : ''
  const fill = Math.max(0, Math.min(fraction * 100, 100))
  return `<details class="goalRow${limit ? ' ceiling' : ''}${high ? ' caution' : ''}"><summary>
 <span class="goalName">${name} ${svg('ChevronDown', 15)}</span><span class="goalPct">${met && !high ? svg('Check', 17) : ''}${flag ? '<span>' + flag + '</span> ' : ''}${pct}</span>
 <span class="goalTrack" aria-hidden="true"><span style="width:${fill.toFixed(3)}%"></span></span>
 <span class="goalStats"><span>${amount} / ${measureMicro(goal, i)}</span><span>${value.empty ? 'No data' : limit ? 'Maximum' : high ? 'Above upper level' : met ? 'Goal reached' : value.missing.length ? 'Partial data' : measureMicro(goal - value.total, i) + ' to goal'}</span></span>
 </summary>${sourceDetail(row, info, plan)}</details>`
}
function goalNotes() {
  return `<details class="nutAbout"><summary>How to read these goals</summary>
 <p>Norwegian daily references for men aged 18–24. Use them to review patterns across weeks. A shortfall in the log cannot diagnose a deficiency or explain tiredness.</p>
 <p>RI means recommended intake. AI is an estimate used when a recommendation is less certain. Going above either does not automatically mean too much. “Review” flags selected adult upper levels for regular intake. Sodium has a separate maximum.</p>
 <p>Food only. Supplements, unmeasured salt, cooking losses and food outside your logged meals are excluded. Estimates use Matvaretabellen and package labels. * marks a partial value. Brands, cooking and rounding can change totals.</p>
 <p>Vitamin D uses ${state.lowSun ? 20 : 10} µg/day. You can change sun exposure in Preferences. B1 and B3 use the energy in the full plan. Milk uses 1 ml ≈ 1 g. Egg weights exclude shells.</p>
 <p><a href="${DATA.refs.nordic}" target="_blank" rel="noopener">Norwegian reference values</a> · <a href="${DATA.refs.upper}" target="_blank" rel="noopener">Upper levels</a></p>
 <p>For the <a href="${DATA.urls.bagel}" target="_blank" rel="noopener">Hatting bagel</a>, energy, macros, fibre and salt come from the label. Other nutrients use a <a href="${DATA.refs.bagel}" target="_blank" rel="noopener">plain white roll</a> estimate.</p>
 <p>Similar foods used for some values include <a href="${DATA.refs.wrap}" target="_blank" rel="noopener">wheat wraps</a>, <a href="${DATA.refs.yog}" target="_blank" rel="noopener">Greek yoghurt</a> and lactose-free milk (<a href="${DATA.refs.milk}" target="_blank" rel="noopener">0.5%</a> or <a href="${DATA.refs.milk1}" target="_blank" rel="noopener">1%</a>).</p>
 ${textbtn('Preferences and food labels', 'prefs', 'Info')}</details>
 <details class="nutAbout"><summary>7 more nutrients without food data</summary>
 <p>We don’t have enough food values to track these reliably. These are daily adequate intakes for the same group.</p>
 ${[
   ['Vitamin K', '75 µg'],
   ['Pantothenic acid (B5)', '5 mg'],
   ['Biotin (B7)', '40 µg'],
   ['Choline', '400 mg'],
   ['Fluoride', '3.8 mg'],
   ['Manganese', '3 mg'],
   ['Molybdenum', '65 µg'],
 ]
   .map(([k, v]) => `<div class="sourceLine"><span>${k}</span><b>${v}</b></div>`)
   .join('')}</details>`
}
function mineralPanel(info, staticPlan = false) {
  const plan = staticPlan || microPlan,
    filter = !staticPlan && gapsOnly,
    week = info.div === 7
  const coverage = microDays(info, plan)
  const scope = info.manualCount
    ? week
      ? `<p class="manualNote">Based on ${coverage} of 7 days. Days with manual food${plan ? '' : ' and days without logged recipes'} are excluded from these averages.</p>`
      : '<p class="manualNote">Recipe subtotal only. Micronutrients in manual entries are not tracked. Actual intake may be higher.</p>'
    : ''
  if (!coverage)
    return `<h2>Vitamins & minerals</h2><p class="goalPartial">Not tracked</p>${week ? scope : '<p class="manualNote">Manual food has no vitamin or mineral data. Recipe meals will show up here when logged.</p>'}`
  const rows = goalRows(info, plan),
    sodium = rows.pop(),
    met = rows.filter((r) => r.met && !r.high).length
  const shown = rows
    .filter((r) => !filter || !r.met || r.high)
    .sort((a, b) => Number(b.high) - Number(a.high) || a.whole.total / a.goal - b.whole.total / b.goal)
  const empty = !plan && !info.eaten.length
  const count = `<div class="goalSummary"><b aria-live="polite">${met} of ${rows.length} goals met</b>${staticPlan ? '' : `<button class="focusGaps" data-a="microFilter" aria-pressed="${filter}">${filter ? 'Show all' : 'Show gaps'}</button>`}</div>`
  const hint = empty
    ? `Log meals to fill the bars. The full plan covers ${goalCount(info, true)} of ${rows.length} goals.`
    : plan
      ? 'Planned food, including meals already logged.'
      : 'Only meals marked as eaten count.'
  return `<h2>Vitamins & minerals</h2>${scope}${count}
 <p class="small goalHint">${week && !info.manualCount ? 'Totals divided by 7, including unlogged days. ' : ''}${hint} Tap a bar for food sources.</p>
 ${rows.some((r) => r.value.missing.length) ? '<p class="small goalPartial">* Some food data is missing.</p>' : ''}
 <div class="barList">${shown.map((row) => progressRow(row, info, plan)).join('') || '<p class="allMet">All 19 references reached.</p>'}</div>
 <div class="limitTitle">Daily limit</div><p class="small">Keep below this amount. Includes salt in the ingredient list.</p>${progressRow(sodium, info, plan)}
 <p class="small goalEnd">Men 18–24 · Norwegian references. Look at your usual intake over time. A low bar alone doesn’t mean you have a deficiency.</p>${goalNotes()}`
}
function mineralTable(q) {
  const refs = dailyRefs(nutritionStats(sel).plan[0])
  return `<p class="small">This portion · share of the daily reference. Tap for sources.</p><div class="nutTable">${microLabels
    .map((name, i) => {
      const d = microData(q, i),
        amount = d.empty ? '—' : measureMicro(d.total, i) + (d.missing.length ? '*' : '')
      return `<details class="nutMineral"><summary><span class="nutDataLine single"><span>${svg('ChevronDown', 15)}${name}</span><b>${amount}${d.empty ? '' : `<small>${pctText(d.total / refs[i])} of ${i === sodiumIndex ? 'limit' : 'goal'}</small>`}</b></span></summary><div class="nutSources">${rankedFoods(d, q, i) || 'No contribution from these foods.'}</div></details>`
    })
    .join(
      '',
    )}</div><p class="small nutNote">* Partial estimate. A dash means no data. Food only, before cooking losses.</p>`
}
function weeklyNutrition(w) {
  const info = nutritionStats(w, true)
  modal(
    'Nutrition · ' + weekName(w),
    `<h3>Daily average for this week</h3>${factbar(info.plan, partialFibre(info.p), info.items)}${missingMacros(info.items)}<div class="weekGoals">${mineralPanel(info, true)}</div>`,
  )
}

let showMacroTable = false
let nutWeek = false
const macros = ['Calories', 'Protein', 'Carbs', 'Fat', 'Fibre']
const roundedAmount = (n, s = '') => num(Math.max(0, n)) + s

function showValue(n, i) {
  if (n === 0) return '0'
  if (n < 0.05) return '<0.1'
  return n < 20 ? Number(n.toFixed(1)).toLocaleString('en-GB') : num(n)
}
function foodMicros(k, g) {
  const known = DATA.micros[k] || []
  const rows = known
    .map((v, i) => ({ i, n: v == null ? null : (v * g) / 100 }))
    .filter((d) => d.n > 0)
    .map(
      ({ i, n }) =>
        `<span class="sourceLine"><span>${microLabels[i]}</span><b>${measureMicro(n, i)}</b></span>`,
    )
  return (
    '<div class="microContrib"><span class="meta">Vitamins & minerals in this portion</span>' +
    rows.join('') +
    (!rows.length ? '<span class="small">No contributions recorded.</span>' : '') +
    (known.includes(null) ? '<span class="small">Some values are unavailable.</span>' : '') +
    '</div>'
  )
}
function perIngredient(m) {
  return `<div class="nutIngredients">${Object.entries(m.q)
    .map(([k, g]) => {
      let v = calculate({ [k]: g })
      return `<details class="nutFood"><summary><span class="row"><span class="grow">${label(k)}<span class="meta">${grams(k, g)}</span></span><b>${num(v[0])} kcal</b>${svg('ChevronDown', 16)}</span></summary><div class="nutContrib">${macros
        .slice(1)
        .map(
          (t, j) =>
            `<span>${t}<b>${DATA.db[k][j + 1] == null ? '—' : showValue(v[j + 1]) + ' g'}</b></span>`,
        )
        .join('')}</div>${foodMicros(k, g)}${perHundred(productFor(k))}</details>`
    })
    .join('')}</div>`
}
function expandRecipeNutrition(m) {
  return `<details class="recipeNut"><summary>${svg('Leaf', 18)} Nutrition by ingredient ${svg('ChevronDown', 18)}</summary>${perIngredient(m)}<h3>Vitamins & minerals</h3>${mineralTable(m.q)}<p class="small nutNote">Estimates for this portion. Product labels and preparation can change these values.</p></details>`
}
function dailyNutrition() {
  const info = nutritionStats(sel, nutWeek),
    { items, eaten, plan, logged, left, days } = info
  const goals = weekTarget(sel, nutWeek)
  const shown = microPlan ? plan : logged
  const frac = (i) =>
    Math.min(
      1,
      shown[i] / (i === 0 ? goals.kcal : i === 1 && goals.protein ? goals.protein : plan[i] || 1),
    )
  const when = nutWeek
    ? weekName(monday(sel))
    : fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' })
  const nav = nutWeek
    ? `<div class="nutWeekNav">${icon('ChevronLeft', 'dayweek:-7', 'Previous week')}<b>${when}</b>${icon('ChevronRight', 'dayweek:7', 'Next week')}</div>`
    : calendar()
  const total = `<section class="nutTotal"><div class="row"><div><div class="tag">${microPlan ? 'Planned' : 'Logged'}${nutWeek ? ' · daily average' : ''}</div><div class="nutBig">${num(shown[0])}<span> / ${num(goals.kcal)} kcal</span></div><div class="nutRest">${energyDifference(shown[0], goals.kcal)}${goals.protein ? ' · ' + num(shown[1]) + ' / ' + goals.protein + ' g protein' : ''} · <button data-a="prefs" class="editTarget">Edit</button></div></div><div class="nutGauge"><svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="39" stroke="#ffffff30"/><circle cx="45" cy="45" r="39" stroke="var(--lime)" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - frac(0) * 100}"/></svg><b>${Math.round((shown[0] / goals.kcal) * 100)}%</b></div></div></section>
 <div class="nutActions"><button data-a="expandMacros" aria-expanded="${showMacroTable}" aria-controls="macroRows">Macros & fibre ${svg('ChevronDown', 16)}</button><button data-a="jumpMeals">${nutWeek ? 'Days' : 'Meals'} ${svg('ChevronDown', 16)}</button></div><section class="panel macroTable" id="macroRows"><div class="macroLine nutLegend"><span>${nutWeek ? 'Per day' : 'Grams'}</span><span>Logged</span><span>Left</span><span>Planned</span></div>${macros
   .slice(1)
   .map(
     (t, j) =>
       `<div class="macroLine"><span>${t}</span><b>${manualAmount(eaten, j + 1, logged[j + 1])}</b><span>${roundedAmount(left[j + 1])} g</span><b>${manualAmount(items, j + 1, plan[j + 1])}</b><span class="nutRail"><i style="width:${frac(j + 1) * 100}%"></i></span></div>`,
   )
   .join(
     '',
   )}${missingMacros(items)}<p class="small nutNote">${partialFibre(info.p) ? 'Fibre totals exclude products with no fibre value. ' : ''}${nutWeek ? 'Daily averages over all seven days. Logged includes checked meals and manual food.' : 'Left is the food on your plan that you haven’t logged yet.'}</p></section>`
  const list = nutWeek
    ? days
        .map(({ key: k, items: ms }) => {
          let v = sum(ms),
            a = sum(ms.filter((m) => m.done))
          return `<button class="nutDish" data-a="nutDate:${k}"><span class="grow"><b>${dayName(k)} · ${fmt(k)}</b><span class="meta">${num(a[0])} of ${num(v[0])} kcal logged · ${num(v[1])} g protein planned</span></span>${svg('ChevronRight', 18)}</button>`
        })
        .join('')
    : items
        .map((m) => {
          if (m.manual) return manualRow(m)
          return `<button class="nutDish" data-a="mealNut:${m.i}">${im(m.id, 'thumb')}<span class="grow"><span class="tag">${slots[m.i] || 'Extra snack'}${m.done ? ' · Logged' : ''}</span><b>${m.name}</b><span class="meta">${summary(m.v)}</span></span>${svg('ChevronRight', 17)}</button>`
        })
        .join('')
  return `<div class="heading nutHead"><div><div class="line"><h1>Nutrition</h1>${(nutWeek ? monday(sel) !== monday(today) : sel !== today) ? textbtn(nutWeek ? 'This week' : 'Today', 'nutNow') : ''}</div><p class="dim">${nutWeek ? 'Plan and food log' : when}</p></div>${nav}</div>
 <div class="row nutSwitch"><div class="timeTabs">${['Day', 'Week'].map((t, i) => `<button aria-pressed="${nutWeek === !!i}" data-a="nutSpan:${i}">${t}</button>`).join('')}</div><span class="meta">${eaten.length} of ${items.length} logged</span></div>
 <div class="timeTabs microTabs" role="group" aria-label="Nutrition totals"><button data-a="microMode:1" aria-pressed="${microPlan}">Planned</button><button data-a="microMode:0" aria-pressed="${!microPlan}">Logged</button></div>
 <div class="nutLayout"><div class="nutMain">${total}${!nutWeek && (goals.protein || info.manualCount) ? remainingPanel(sel) : ''}</div><section class="panel nutMinerals">${mineralPanel(info)}</section>
 <section class="panel nutMeals"><h2>${nutWeek ? 'Daily breakdown' : 'Meal breakdown'}</h2>${list}</section></div>`
}
function mealNutrition(i) {
  const m = planned(sel).find((row) => row.i === i)
  if (m?.manual) return manualDetails(sel, m.entry)
  if (!m) return
  const controls =
    i === 4
      ? btn('Undo log', 'unlogExtra', 'RotateCcw')
      : btn('Recipe', 'meal:' + i, '', 'ghost') +
        btn(m.done ? 'Undo log' : 'Log food', 'log:' + i, m.done ? 'RotateCcw' : 'Check')
  modal(
    (slots[i] || 'Extra snack') + ' · ' + fmt(sel),
    `<div class="recipehead">${im(m.id)}<div><h2>${m.name}</h2><p class="small">${m.done ? 'Logged' : 'Planned'} · ${sizeName(m.size)}</p></div></div>${factbar(m.v, partialFibre(m.q))}${importedNotes(m)}${explainMeal(m)}<h3>Nutrition by ingredient</h3><p class="small">Tap an ingredient for macros, vitamins and minerals.</p>${perIngredient(m)}<h3>Vitamins & minerals</h3>${mineralTable(m.q)}`,
    controls,
  )
}
