'use strict'
// The time belongs to this date only. A saved choice never rotates behind the user's back.
const timingGuide = {
  s13: {
    time: '15–30 min',
    lead: 20,
    slot: 2,
    after: ['yog'],
    tip: 'Sip the juice at a comfortable pace. Estimates use juice from concentrate and about 1 g per ml.',
  },
  s11: {
    time: '15–30 min',
    lead: 25,
    slot: 2,
    after: ['yog'],
    tip: 'If dates feel heavy this close to training, try 50 g or choose Banana & orange juice. Sip water alongside.',
  },
  s7: {
    time: '30–60 min',
    lead: 40,
    slot: 2,
    after: ['bread', 'yog', 'milk'],
    tip: 'For the whole snack together allow about 1–2 hours.',
  },
  s9: {
    time: '30–60 min',
    lead: 45,
    slot: 2,
    after: ['milkSoy'],
    tip: 'Top the rice cakes just before eating so they stay crisp.',
  },
  s12: {
    time: '45–60 min',
    lead: 60,
    slot: 2,
    after: ['yog'],
    tip: 'One Hatting bagel weighs 85 g. Check the label of your bagel.',
  },
  s14: {
    time: '45–60 min',
    lead: 55,
    slot: 2,
    tip: 'A dairy-free option without oats. Allow longer if a full drink feels heavy.',
  },
  s4: {
    time: '45–60 min',
    lead: 60,
    slot: 2,
    tip: 'Sip the cold smoothie slowly or give yourself more time.',
  },
  s6: {
    time: 'About 1 hour',
    lead: 60,
    slot: 2,
    tip: 'The estimate includes the bowl and milk before training. Give yourself more time if they feel heavy.',
  },
  s10: {
    time: '1–2 hours',
    lead: 90,
    slot: 2,
    tip: 'The oats add fibre. Try the honey mango smoothie when time is short.',
  },
  l11: {
    time: '2–3 hours',
    lead: 150,
    slot: 1,
    tip: 'Rice provides most of the carbs. The chicken adds protein. Allow time for a full bowl to settle.',
  },
  l12: {
    time: 'About 3 hours',
    lead: 180,
    slot: 1,
    tip: 'Give the slaw and wholegrain tortillas extra time to settle.',
  },
  b6: {
    time: 'About 3 hours',
    lead: 180,
    slot: 0,
    tip: 'This breakfast has more fat and fibre. Allow a longer gap before lifting.',
  },
}
const minuteOfDay = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
const timeText = (n) => pad(Math.floor(n / 60)) + ':' + pad(n % 60)
function timedParts(m) {
  const after = timingGuide[m.id]?.after
  if (!after) return null
  const parts = [{}, {}]
  for (const [role, g] of Object.entries(m.parts))
    addQty(parts[+after.includes(role)], { [m.map[role]]: g })
  if (m.flavour) addQty(parts[m.id === 's9' ? 0 : 1], m.flavour.garnish)
  const list = (q) =>
    Object.entries(q)
      .map(([k, g]) => grams(k, g) + ' ' + word(k))
      .join(' + ')
  return {
    before: calculate(parts[0]),
    later: calculate(parts[1]),
    nowFood: list(parts[0]),
    laterFood: list(parts[1]),
  }
}
function mealTime(k, m) {
  const f = state.fuelDays[k],
    guide = timingGuide[m.id]
  if (m.i !== 2 || !f || guide?.slot !== 2) return state.times[m.i]
  const n = Math.max(0, minuteOfDay(f.time) - guide.lead)
  return timeText(Math.max(n, f.from ? minuteOfDay(f.from) : 0))
}
function eatingOrder(k, ms) {
  return [...ms].sort((a, b) => mealTime(k, a).localeCompare(mealTime(k, b)) || a.i - b.i)
}
function timingChoice(id, ms, onlyFree = false) {
  const planned = ms.find((m) => m.id === id && !m.done && (timingGuide[id].slot !== 2 || m.i === 2))
  if (planned && (!onlyFree || dairyFree(planned))) return { m: planned, slot: planned.i, planned: true }
  const target = timingGuide[id].slot
  const slot = !ms[target].done ? target : target === 1 && !ms[3].done ? 3 : null
  const soy = onlyFree && ['s11', 's12', 's13'].includes(id)
  const custom = soy ? { yog: 'milkSoy' } : {}
  const m = sizedMeal(id, state.dairy, custom, soy ? compactSize(100, { yog: 300 }) : undefined, slot)
  return { m: { ...m, custom }, slot, planned: false }
}
// Only suggest replacing an upcoming, unlogged lunch. These are optional comfort cues.
function lunchChoices(k, time, free = false, currentDay = now(), currentTime = clock()) {
  if (!validTime(time) || k < currentDay) return []
  const ms = day(k),
    lunch = ms[1]
  if (lunch.done || lunch.id === 'l11' || lunch.id === 'l12') return []
  const lunchAt = minuteOfDay(state.times[1])
  const current = k === currentDay ? minuteOfDay(currentTime) : 0
  if (current > lunchAt + 30) return []
  const gap = minuteOfDay(time) - Math.max(lunchAt, current)
  if (gap < 120 || gap >= 240) return []
  const highFat = lunch.v[3] > 20,
    highFibre = lunch.v[4] > 8
  if (!highFat && !highFibre) return []
  const ids = gap < 180 ? ['l11'] : ['l11', 'l12']
  return ids
    .map((id) => composeMeal(id, { goals: targetAt(k), slot: 1 }))
    .filter(
      (m) =>
        (!free || dairyFree(m)) &&
        (!highFat || m.v[3] < lunch.v[3]) &&
        (!highFibre || m.v[4] < lunch.v[4]),
    )
}
function startSuggestion(k = sel, currentDay = now(), currentTime = clock()) {
  const preferred = state.lastFuelTime || '17:00'
  return k < currentDay || (k === currentDay && preferred <= currentTime) ? '' : preferred
}
// Meal times are preferences, not measured eating times. Do not infer a fast from missing checkmarks.
function fuelSuggestion(k, time, free = false, currentDay = now(), currentTime = clock()) {
  const ms = day(k),
    start = minuteOfDay(time)
  const current = k === currentDay ? minuteOfDay(currentTime) : 0
  const left = start - current
  if (ms[2].done) return { reason: 'Your snack is logged. Your food and totals will stay as they are.' }
  if (k < currentDay || left <= 0)
    return {
      reason: 'This start time has passed. Choose a later time or save it without changing food.',
    }
  if (left < 15)
    return {
      reason: 'Less than 15 minutes left. Skip the last-minute rush. You can keep your snack for later.',
    }
  const anchors = ms
    .filter((m) => m.i !== 2 && m.v[0] >= 300)
    .map((m) => ({
      m,
      at:
        m.done && k === currentDay
          ? Math.min(current, minuteOfDay(state.times[m.i]))
          : minuteOfDay(state.times[m.i]),
    }))
    .filter((a) => a.at <= start && (a.m.done || a.at >= current || k !== currentDay))
    .sort((a, b) => b.at - a.at)
  const clash = anchors.find((a) => !a.m.done && start - a.at < 120)
  const anchor = anchors.find((a) => a !== clash),
    gap = anchor ? start - anchor.at : Infinity
  const lead = clash
    ? slots[clash.m.i] +
      ' is close to training. If you save that meal for later, try this snack beforehand. '
    : anchor
      ? slots[anchor.m.i] +
        (anchor.m.done ? ' logged' : ' planned') +
        ' · ' +
        (anchor.m.v[2] == null ? 'carbs not entered. ' : num(anchor.m.v[2]) + ' g carbs. ')
      : ''
  if (gap < 120)
    return {
      reason:
        (clash ? 'You also have another meal close to your start. ' : lead) +
        'That meal is close to training by your usual times. Keep the snack for later if you feel full.',
    }
  const recent = gap <= 240 && anchor.m.v[2] >= 45
  let id
  if (left <= 30) id = 's13'
  else if (left < 55 || recent || (clash && start - clash.at < 60)) id = free ? 's9' : 's7'
  else if (left < 60) id = free ? 's14' : 's4'
  else id = free ? (left < 90 ? 's14' : 's10') : 's6'
  const { m } = timingChoice(id, ms, free)
  const at = timeText(Math.max(current, start - timingGuide[id].lead))
  const reason = clash
    ? lead
    : lead +
      (left <= 30
        ? 'A quick bite with protein saved for later.'
        : recent
          ? 'A smaller top-up should fit here.'
          : anchor
            ? 'There’s room for a snack before you lift.'
            : 'No recent main meal shown. If you already ate, adjust the portion to suit you.')
  return { reason, m, at }
}
function fuelStateFor(k, time, meal, currentDay = now(), currentTime = clock()) {
  const old = state.fuelDays[k]
  const snack = state.dates[k]?.[2] || {}
  const locked = snack.done || !!replacedMeal(k, 2)
  if (!time) return { schedule: null, slot: locked ? snack : (old?.rest ?? snack) }
  if (!validTime(time)) throw Error('Invalid start time')
  const schedule = { time }
  if (old?.rest) schedule.rest = old.rest
  if (locked || !meal) {
    if (old?.time === time && old.from) schedule.from = old.from
    return { schedule, slot: snack }
  }
  if (!timingGuide[meal.id] || timingGuide[meal.id].slot !== 2) throw Error('Invalid snack')
  schedule.rest ??= snack
  if (k === currentDay && currentTime < time) schedule.from = currentTime
  return { schedule, slot: { id: meal.id, size: meal.size, swaps: meal.custom || {}, done: false } }
}
function applyFuelDay(k, time, meal) {
  const previousTime = state.lastFuelTime,
    previous = state.fuelDays[k],
    saved = state.dates[k]?.[2]
  const { schedule, slot } = fuelStateFor(k, time, meal)
  const update = (value, food, preferred) => {
    state.lastFuelTime = preferred
    if (value) state.fuelDays[k] = value
    else delete state.fuelDays[k]
    if (food && Object.keys(food).length) {
      state.dates[k] ??= {}
      state.dates[k][2] = food
    } else if (state.dates[k]) delete state.dates[k][2]
    save()
    render()
  }
  selecting = null
  closeSheet()
  update(schedule, slot, time || previousTime)
  notify(time ? 'Food plan saved for ' + fmt(k) : 'Rest day saved', () =>
    update(previous, saved, previousTime),
  )
}
