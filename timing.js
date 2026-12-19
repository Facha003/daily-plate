'use strict'
let fuelEdit = null
function fuelRows(m) {
  const split = timedParts(m)
  const row = (label, v, carbs) =>
    `<span class="fuelLine"><span>${label}</span><span>${num(v[0])} kcal</span><span>${carbs ? num(v[2]) + ' g carbs' : num(v[1]) + ' g protein'}</span></span>`
  return `<span class="fuelRows">${row('Before', split?.before || m.v, true)}${split ? row('After', split.later, false) + row('Total', m.v, false) : ''}</span>`
}
function timingPhase(when, food, values, kind) {
  return `<div class="timingPhase"><div><b>${when}</b><span>${num(values[0])} kcal · ${kind === 'carbs' ? num(values[2]) : num(values[1])} g ${kind}</span></div><span>${food}</span></div>`
}
function timingTip(m) {
  if (m.q.oldBagel) return 'Logged with the previous homemade bagel estimate.'
  if (m.id === 's11' && m.q.dates <= 50)
    return 'Sip water alongside. If the dates feel heavy, try Banana & orange juice.'
  return timingGuide[m.id].tip
}
function timingNote(m) {
  const guide = timingGuide[m.id]
  if (!guide) return ''
  const split = timedParts(m)
  return `<div class="timingNote"><strong>${svg('Clock3', 16)} Pre-workout · ${guide.time}</strong>
 ${
   split
     ? `${timingPhase('Before', split.nowFood, split.before, 'carbs')}
 ${timingPhase('After', split.laterFood, split.later, 'protein')}
 <p class="timingLog">Check off once after both parts.</p>`
     : ['s6', 's4'].includes(m.id)
       ? timingPhase('Before', 'Whole snack', m.v, 'carbs')
       : ''
 }<p>${timingTip(m)}</p>${datesButtons(m)}</div>`
}
function timingCard(ms) {
  const saved = state.fuelDays[sel],
    snack = ms[2]
  const detail = saved
    ? snack.done
      ? 'Snack logged'
      : timingGuide[snack.id]?.slot === 2
        ? mealTime(sel, snack) + ' · ' + snack.name
        : 'Usual snack · Edit timing'
    : 'Choose food by time before lifting.'
  return `<section class="fuelCard"><button data-a="preMenu" class="fuelMain"><span class="icon">${svg('Clock3', 20)}</span><span class="grow"><b>${saved ? 'Training at ' + saved.time : 'Pre-workout meals'}</b><span class="meta">${detail}</span></span></button>
 <button class="dayToggle" role="switch" aria-label="Training day" aria-checked="${!!saved}" data-a="dayToggle"><i></i>${saved ? 'Training' : 'Rest day'}</button></section>`
}
function dayToggle() {
  const saved = state.fuelDays[sel]
  if (!saved) {
    timingMenu(false, true)
    return
  }
  const restore = saved.rest && !day(sel)[2].done
  const titleRest = restore ? title(saved.rest.id || DATA.week[dow(sel)][2]) : ''
  modal(
    'Switch to a rest day?',
    `<p>${fmt(sel)} · ${restore ? 'Your previous snack will return (' + titleRest + '). This replaces the unlogged training snack and any changes to it.' : 'Your meals and logs will stay as they are.'}</p>`,
    btn('Cancel', 'close', '', 'ghost') + btn('Rest day', 'restDay'),
  )
}
function datePortion(m) {
  return scaledGrams(m.standardParts?.dates ?? DATA.r.s11.dates, m.size?.pct)
}
function setDatesAmount(g) {
  if (!draft || draft.id !== 's11' || draft.original.done || draft.preview) return
  const fitted = datePortion(currentMeal())
  if (![50, 70, fitted].includes(g)) return
  const pct = draft.size?.pct || 100,
    grams = { ...draft.size?.grams }
  if (g === fitted) delete grams.dates
  else grams.dates = g
  draft.size = compactSize(pct, grams)
  persistDraft()
  showMeal()
}
function datesButtons(m) {
  if (m.id !== 's11' || m.done || draft?.preview) return ''
  return `<div class="datesChoice" role="group" aria-label="Dates portion"><b>Dates</b>${[
    ...new Set([50, 70, datePortion(m)]),
  ]
    .sort((a, b) => a - b)
    .map((g) => `<button data-a="datesAmount:${g}" aria-pressed="${m.q.dates === g}">${g} g</button>`)
    .join('')}</div>`
}
function lunchSuggestion() {
  const choices = lunchChoices(sel, fuelEdit.time, fuelEdit.free)
  if (!choices.length) return ''
  const lunch = day(sel)[1]
  const intro =
    choices.length > 1
      ? 'If you prefer a lighter lunch, preview a swap.'
      : 'If this feels heavy before training, preview a lighter lunch.'
  return `<section class="lunchSuggestion"><b>Lunch · ${state.times[1]}</b>
  <p class="small">${lunch.name} · ${Number(lunch.v[3].toFixed(1))} g fat · ${Number(lunch.v[4].toFixed(1))} g fibre. ${intro}</p>
  ${choices.map((m) => `<button data-a="lunchPick:${m.id}" class="cardbutton suggestion">${im(m.id, 'thumb')}<span class="grow"><b>${m.name}</b><span class="small">${Number(m.v[3].toFixed(1))} g fat · ${Number(m.v[4].toFixed(1))} g fibre</span><span class="preCaption">Preview swap</span></span>${svg('ChevronRight', 17)}</button>`).join('')}</section>`
}
function openLunchChoice(id) {
  if (!fuelEdit?.active || fuelEdit.key !== sel) return
  const m = lunchChoices(sel, fuelEdit.time, fuelEdit.free).find((item) => item.id === id)
  if (!m) {
    renderSuggestion()
    return
  }
  selecting = 1
  recipe(m.id, null, false, m.size, m)
}
function fuelImpact(m) {
  const ms = planned(sel),
    totals = projectMeal(m, 2, ms).plan,
    preview = projectWeek(m, 2, sel)
  return `<span class="fuelImpact">Day · ${summary(totals)}<br>${signed(m.v[0] - ms[2].v[0], ' kcal')} · ${signed(m.v[1] - ms[2].v[1], ' g protein')} vs current snack<br>Weekly average · ${preview.microDiv ? goalCount(preview, true) + '/19 nutrient goals' : 'Micronutrients not tracked'}</span>`
}
function renderSuggestion() {
  const out = $('#fuelPreview')
  if (!out || !fuelEdit) return
  if (!validTime(fuelEdit.time)) {
    out.innerHTML = '<p class="small">Choose a start time for this date.</p>'
    return
  }
  const { m, reason, at } = fuelSuggestion(sel, fuelEdit.time, fuelEdit.free)
  const saved = state.fuelDays[sel]
  const info = m && timedParts(m)
  const same = m && m.i === 2
  out.innerHTML = `<p class="small">${reason}</p>
 ${
   m
     ? `<button class="cardbutton suggestion" data-a="prePick:${m.id}">${im(m.id, 'thumb')}<span class="grow"><span class="preCaption">${at} · ${same ? 'Already planned' : 'Suggested snack'}</span><b>${m.name}</b><span class="small suggestedMacros"><span>${num((info?.before || m.v)[2])} g carbs before</span> <span>${num(m.v[0])} kcal total</span></span></span>${svg('ChevronRight', 18)}</button>
 ${fuelImpact(m)}
 <button class="btn full" data-a="saveSnack:${m.id}">${same ? 'Save snack time' : 'Use snack & save time'}</button>`
     : ''
 }
 ${!m || !same ? `<button class="btn full ghost" data-a="saveTime">${saved ? 'Update time only' : 'Save time only'}</button>` : ''}
 ${lunchSuggestion()}
 <p class="small footHint">Based on your usual meal times and checkmarks. This affects ${fmt(sel)} only.</p>`
}
function saveTiming(id) {
  if (!fuelEdit || fuelEdit.key !== sel || !validTime(fuelEdit.time)) return
  const choice = id ? timingChoice(id, day(sel), fuelEdit.free) : null
  if (id && (!choice || choice.slot !== 2)) {
    renderSuggestion()
    return
  }
  applyFuelDay(sel, fuelEdit.time, choice?.m)
}
function timingMenu(onlyFree, activate = false) {
  selecting = null
  draft = null
  const ms = day(sel),
    saved = state.fuelDays[sel]
  if (!fuelEdit || fuelEdit.key !== sel)
    fuelEdit = {
      key: sel,
      active: !!saved || activate,
      time: saved?.time || startSuggestion(),
      free: false,
    }
  if (typeof onlyFree === 'boolean') fuelEdit.free = onlyFree
  const { active, time, free } = fuelEdit
  function option(id) {
    const { m, slot, planned } = timingChoice(id, ms, free)
    if (free && !dairyFree(m)) return ''
    const label = planned ? 'In plan · ' + slots[slot] : timeLabel(m) + ' prep'
    return `<button data-a="prePick:${id}" class="cardbutton prePick${planned ? ' included' : ''}">
     <span class="pickHead">${im(id, 'thumb')}<span class="grow"><b>${m.name}</b><span class="preCaption">${label}${dairyFree(m) ? ' · Dairy-free' : ''}</span></span>${svg('ChevronRight', 17)}</span>
     ${fuelRows(m)}
    </button>`
  }
  const groups = [
    ['15–30 min', 's13', 's11'],
    ['30–60 min', 's7', 's9'],
    ['45–60 min', 's12', 's14', 's4'],
    ['1–2 hours', 's6', 's10'],
    ['2–3 hours', 'l11'],
    ['About 3 hours', 'l12', 'b6'],
  ]
  const menu = groups
    .map(([name, ...ids]) => {
      const rows = ids.map(option).join('')
      return rows ? '<h3>' + name + '</h3>' + rows : ''
    })
    .join('')
  modal(
    'Pre-workout meals',
    `<div class="timingList">
 <div class="dayTitle"><b>${dayName(sel)}, ${fmt(sel)}</b><button data-a="mealMode" role="switch" aria-checked="${active}" class="dayToggle inSheet"><i></i>Training day</button></div>
 ${active ? `<section class="fuelPlan"><label>Training starts<input id="fuelTime" type="time" required value="${time}"></label><div id="fuelPreview" aria-live="polite"></div></section>` : '<p class="small">Choose a meal below or switch on Training day for a timed suggestion.</p>'}
 <div class="timeTabs fuelTabs"><button data-a="allFuel" aria-pressed="${!free}">All meals</button><button data-a="freeMenu" aria-pressed="${free}">Dairy-free</button></div>
 ${menu}
 <p class="small">Eat a main meal a few hours before training if you can. A small bite can top it up. Sip water beforehand and bring a bottle. Choose a portion that feels comfortable.</p>
 <p class="small">Dairy-free choices use the ingredients shown. Check packaged foods for milk. Timing guidance from <a href="https://olympiatoppen.no/fagomrader/idrettspsernaering/faktaark/fakta-om-mat-og-drikke-for-trening/" target="_blank" rel="noopener noreferrer">Olympiatoppen ↗</a></p></div>`,
  )
  renderSuggestion()
}
function openTimedMeal(id) {
  const { m, slot, planned } = timingChoice(id, day(sel), fuelEdit?.free)
  const assignTimed =
    slot === 2 && timingGuide[id].slot === 2 && fuelEdit?.active && validTime(fuelEdit.time)
  const onDay = planned && !assignTimed
  selecting = onDay ? null : slot
  recipe(id, onDay ? slot : null, false, m.size, onDay ? undefined : m)
}
function timingActions(m, inDay) {
  if (view !== 'home' || !timingGuide[m.id]) return ''
  const useTime =
    fuelEdit?.active && validTime(fuelEdit.time) && selecting === 2 && timingGuide[m.id].slot === 2
  return `${useTime ? `<div class="fuelPlan"><b>Training at ${fuelEdit.time} · ${fmt(sel)}</b>${fuelImpact(m)}</div>` : ''}<div class="preActions">${textbtn('All timing options', 'preMenu', 'ChevronLeft')}${!inDay && selecting !== null ? textbtn('Change slot', 'assign:' + m.id) : ''}</div>`
}
