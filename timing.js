'use strict'
// Timing is a serving suggestion. The meal still occupies one of the four existing slots.
const timingGuide = {
  s7: { time: '30–60 min', slot: 2, tip: 'For the whole snack, allow about 1–2 hours.' },
  s6: {
    time: 'About 1 hour',
    slot: 2,
    tip: 'Banana and cereal supply carbs for your session. If the bowl feels too filling, have the milk later.',
  },
  s4: {
    time: 'About 1 hour',
    slot: 2,
    tip: 'Fruit supplies carbs. A smoothie can be handy if you have little appetite. Sip it slowly or give yourself more time.',
  },
  s8: {
    time: '1–2 hours',
    slot: 2,
    tip: 'Bread and fruit provide carbs. Allow a little more time for the egg and milk if they feel heavy.',
  },
  l11: {
    time: '2–3 hours',
    slot: 1,
    tip: 'Rice supplies most of the carbs. The chicken adds protein. Give a full bowl more time to settle than a snack.',
  },
  b6: {
    time: '2–3 hours',
    slot: 0,
    tip: 'Bread and fruit give you carbs after an overnight fast. Eat this full breakfast early enough to let it settle.',
  },
}
function splitToast(m) {
  const before = {},
    later = {}
  for (const [k, g] of Object.entries(m.q)) (k === 'banana' || k === 'honey' ? before : later)[k] = g
  const name = before.honey ? 'Banana & honey' : 'Banana'
  const serving = before.banana + ' g banana' + (before.honey ? ' and ' + before.honey + ' g honey' : '')
  return { before: calculate(before), later: calculate(later), name, serving }
}
function timingNote(m) {
  const guide = timingGuide[m.id]
  if (!guide) return ''
  const split = m.id === 's7' ? splitToast(m) : null
  const details = split
    ? `<p><b>Before</b> · ${split.serving} (${num(split.before[0])} kcal, ${num(split.before[2])} g carbs).</p>
    <p><b>Later</b> · Toast, ${word(m.map.yog)} and milk (${num(split.later[0])} kcal). Check off once after both parts.</p><p>${guide.tip}</p>`
    : `<p>${guide.tip}</p>`
  return `<div class="timingNote"><strong>${svg('Clock3', 16)} Pre-workout · ${guide.time}${split ? ' (split)' : ''}</strong>${details}</div>`
}
function timingCard(ms) {
  const open = ms.filter((m) => !m.done)
  if (!open.length) return ''
  const current = open.find((m) => timingGuide[m.id])
  const sub = current
    ? current.name + ' · ' + timingGuide[current.id].time + (current.id === 's7' ? ' (split)' : '')
    : 'Choose by time before training'
  return `<button data-a="preMenu" class="quick timingCard"><span class="icon">${svg('Clock3', 21)}</span><span class="grow"><b>Pre-workout meals</b><span class="meta">${sub}</span></span>${svg('ChevronRight', 18)}</button>`
}
function timingChoice(id, ms) {
  const planned = ms.find((m) => m.id === id && !m.done)
  if (planned) return { m: planned, slot: planned.i, planned: true }
  const target = timingGuide[id].slot
  const slot = !ms[target].done ? target : target === 1 && !ms[3].done ? 3 : null
  return { m: buildMeal(id), slot, planned: false }
}
function timingMenu() {
  selecting = null
  draft = null
  const ms = day(sel)
  function option(id) {
    const { m, slot, planned } = timingChoice(id, ms)
    const part = id === 's7' ? splitToast(m) : null
    const v = part ? part.before : m.v
    const name = part ? part.name + ' first' : m.name
    const label = planned
      ? 'In plan · ' + slots[slot]
      : part
        ? 'Part of ' + m.name
        : timeLabel(m) + ' prep'
    return `<button data-a="prePick:${id}" class="cardbutton prePick${planned ? ' included' : ''}">${im(id, 'thumb')}<span class="grow"><b>${name}</b><span class="small">${num(v[2])} g carbs · ${num(v[0])} kcal${part ? ' now' : ''}</span><span class="preCaption">${label}</span></span>${svg('ChevronRight', 17)}</button>`
  }
  modal(
    'Pre-workout meals',
    `<div class="timingList">
  <p><b>${dayName(sel)}, ${fmt(sel)}</b> · Choose by time before lifting. Use a meal already in your plan or swap one of your four meals.</p>
  <h3>30–60 min · A small bite</h3>
  ${option('s7')}
  <p class="small">Save the toast and dairy for later. Log the full snack once.</p>
  <h3>1–2 hours · A snack</h3>
  ${option('s6')}${option('s4')}${option('s8')}
  <h3>2–3 hours · A full meal</h3>
  ${option('l11')}${option('b6')}
  <p class="small">These times are a starting point. Drink water and allow longer if a portion feels heavy. Eat earlier or later as needed. Today still shows your usual meal times.</p>
  <p class="small inspiration">Timing guidance from <a href="https://olympiatoppen.no/fagomrader/idrettspsernaering/faktaark/fakta-om-mat-og-drikke-for-trening/" target="_blank" rel="noopener noreferrer">Olympiatoppen ↗</a></p></div>`,
  )
}
function openTimedMeal(id) {
  const { slot, planned } = timingChoice(id, day(sel))
  selecting = planned ? null : slot
  recipe(id, planned ? slot : null)
}
function timingActions(m, inDay) {
  if (view !== 'home' || !timingGuide[m.id]) return ''
  return `<div class="preActions">${textbtn('All timing options', 'preMenu', 'ChevronLeft')}${!inDay && selecting !== null ? textbtn('Change slot', 'assign:' + m.id) : ''}</div>`
}
