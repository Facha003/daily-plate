'use strict'
// Keep the original on-device key. Export format 2 adds a timestamp and integrity check.
const ns = 'dailyplate.v1',
  priorKey = ns + '.previous',
  restoreKey = ns + '.beforeRestore'
const defaults = () => ({
  dates: {},
  basket: {},
  extraFood: {},
  manual: {},
  quickItems: [],
  fuelDays: {},
  packs: {},
  prices: {},
  budget: {},
  plates: [],
  imports: {},
  foods: {},
  likes: [],
  entries: {},
  times: ['08:00', '12:30', '16:00', '19:00'],
  dairy: 'skyr',
  lowSun: false,
  heat: 'hot',
  cupboard: {},
  kcal: 2000,
  protein: 152,
  beforeKcal: 2200,
  targets: [{ from: '2026-12-19', kcal: 2000, protein: 152 }],
})
let state = defaults(),
  persistent = true,
  storageError = '',
  pending = null,
  lastRead = null
const record = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
function requireData(ok) {
  if (!ok) throw Error('Invalid Daily Plate data')
}
function pairs(x) {
  requireData(record(x))
  return Object.entries(x)
}
function validSize(id, size, swaps, book = state) {
  if (size === undefined) return
  requireData(
    record(size) &&
      Number.isInteger(size.pct) &&
      size.pct >= minPortion &&
      size.pct <= maxPortion &&
      size.pct % 5 === 0,
  )
  const grams = {}
  for (const [k, v] of pairs(size.grams)) {
    requireData(
      Object.hasOwn(book.imports[id]?.parts || DATA.r[id], k) &&
        swaps?.[k] !== 'none' &&
        typeof v === 'number' &&
        parseGrams(String(v)) === v,
    )
    grams[k] = v
  }
  return compactSize(size.pct, grams)
}
function checkedSwaps(id, map, book = state) {
  const result = {}
  for (const [k, to] of pairs(map)) {
    requireData(
      Object.hasOwn(book.imports[id]?.parts || DATA.r[id], k) &&
        ([k, ...options(id, k)].includes(to) || (id === 'l21' && k === 'spicy' && to === 'hotSauce')),
    )
    result[k] = to
  }
  if (id === 'plate') requireData(Object.keys(result).length === Object.keys(plateRoles).length)
  return result
}
function readMeal(x, book = state) {
  requireData(record(x))
  if (!Object.keys(x).length) return {} // Empty slot written by Undo in older versions.
  requireData(typeof x.id === 'string' && knownMeal(x.id, book) && typeof x.done === 'boolean')
  const meal = { id: x.id, done: x.done }
  if (Object.hasOwn(x, 'dairy')) {
    requireData([null, 'skyr', 'yog'].includes(x.dairy))
    meal.dairy = x.dairy
  }
  if (x.heat !== undefined) {
    requireData(heatLevels.includes(x.heat))
    if (x.done) meal.heat = x.heat
  }
  if (x.portionVersion !== undefined) {
    requireData([1, 2, 3, 4, 5, 6].includes(x.portionVersion))
    if (x.portionVersion === 6) {
      requireData(
        x.done && record(x.goals) && validTarget(x.goals.kcal) && validProtein(x.goals.protein),
      )
      meal.goals = { kcal: x.goals.kcal, protein: x.goals.protein }
    }
    if (x.portionVersion >= 2) meal.portionVersion = x.portionVersion
  }
  if (x.swaps !== undefined) meal.swaps = checkedSwaps(x.id, x.swaps, book)
  else
    requireData(
      x.id !== 'plate' &&
        !x.size &&
        (!x.done || (!x.portionVersion && Object.hasOwn(DATA.legacy, x.id))),
    )
  if (x.done && x.portionVersion >= 2)
    requireData(
      Object.keys(meal.swaps || {}).length ===
        Object.keys(book.imports[x.id]?.parts || DATA.r[x.id]).length,
    )
  if (x.size !== undefined) meal.size = validSize(x.id, x.size, meal.swaps, book)
  if (x.used !== undefined) {
    meal.used = {}
    for (const [key, g] of pairs(x.used)) {
      requireData(knownKey(key, book) && typeof g === 'number' && parseGrams(String(g)) === g)
      meal.used[key] = g
    }
  }
  // Hidden legacy fields remain round-trippable.
  for (const [k, values] of Object.entries({
    hunger: ['Hungry', 'Satisfied', 'Too full'],
    alertness: ['Sleepy', 'Okay', 'Alert'],
  })) {
    if (x[k] !== undefined) {
      requireData(values.includes(x[k]))
      meal[k] = x[k]
    }
  }
  return meal
}
function readState(v) {
  requireData(record(v) && ['yog', 'skyr'].includes(v.dairy))
  requireData(
    Array.isArray(v.times) &&
      v.times.length === 4 &&
      v.times.every((t, i) => validTime(t) && (!i || t > v.times[i - 1])),
  )
  const book = readBook(v)
  requireData(
    Array.isArray(v.likes) && v.likes.every((id) => typeof id === 'string' && knownMeal(id, book)),
  )
  const out = { ...defaults(), ...book, times: [...v.times], likes: [...v.likes], dairy: v.dairy }
  readManual(v, out, book)
  readTargets(v, out)
  if (v.heat !== undefined) {
    requireData(heatLevels.includes(v.heat))
    out.heat = v.heat
  }
  if (v.cupboard !== undefined)
    for (const [k, owned] of pairs(v.cupboard)) {
      requireData(Object.hasOwn(cupboardPacks, k) && typeof owned === 'boolean')
      if (owned) out.cupboard[k] = true
    }
  if (v.lowSun !== undefined) {
    requireData(typeof v.lowSun === 'boolean')
    out.lowSun = v.lowSun
  }
  for (const [k, entry] of pairs(v.entries)) {
    requireData(validDate(k) && record(entry))
    const clean = {}
    for (const field of ['weight', 'waist', 'energy', 'sleep']) {
      const n = entry[field]
      if (n === undefined) continue
      requireData(
        Number.isFinite(n) &&
          (field === 'energy'
            ? Number.isInteger(n) && n >= 1 && n <= 5
            : field === 'sleep'
              ? n >= 0 && n <= 24
              : n > 0 && n < 1000),
      )
      clean[field] = n
    }
    if (entry.note !== undefined) {
      requireData(typeof entry.note === 'string' && entry.note.length <= 600)
      clean.note = entry.note
    }
    if (entry.strength !== undefined) {
      requireData(['Improving', 'Steady', 'Down', 'Rest week'].includes(entry.strength))
      clean.strength = entry.strength
    }
    out.entries[k] = clean
  }
  for (const [k, items] of pairs(v.dates)) {
    requireData(validDate(k))
    out.dates[k] = {}
    for (const [i, x] of pairs(items)) {
      requireData(/^[0-3]$/.test(i))
      out.dates[k][i] = readMeal(x, book)
    }
  }
  for (const [k, items] of pairs(v.basket)) {
    requireData(validDate(k))
    out.basket[k] = {}
    for (const [food, checked] of pairs(items)) {
      requireData(
        (knownKey(food, book) || extras.some((_, i) => food === 'extra' + i)) &&
          typeof checked === 'boolean',
      )
      out.basket[k][food] = checked
    }
  }
  if (v.fuelDays !== undefined) {
    for (const [k, f] of pairs(v.fuelDays)) {
      requireData(validDate(k) && record(f) && validTime(f.time))
      const value = { time: f.time }
      if (f.from !== undefined) {
        requireData(validTime(f.from) && f.from < f.time)
        value.from = f.from
      }
      if (f.rest !== undefined) {
        value.rest = readMeal(f.rest, book)
        requireData(!value.rest.done)
      }
      out.fuelDays[k] = value
    }
  }
  if (v.lastFuelTime !== undefined) {
    requireData(validTime(v.lastFuelTime))
    out.lastFuelTime = v.lastFuelTime
  } else if (Object.keys(out.fuelDays).length) {
    // Older backups have no save timestamp. Use the last inserted date as a fallback.
    out.lastFuelTime = Object.values(out.fuelDays).at(-1).time
  }
  if (v.extraFood !== undefined)
    for (const [day, mode] of pairs(v.extraFood))
      requireData(validDate(day) && ['toast', 'plain', 'fruit'].includes(mode))
  out.extraFood = readExtraFood(v)
  if (v.plates !== undefined) {
    requireData(Array.isArray(v.plates))
    for (const plate of v.plates) {
      requireData(record(plate))
      const { size, ...map } = plate,
        clean = checkedSwaps('plate', map)
      if (size !== undefined) clean.size = validSize('plate', size, map)
      out.plates.push(clean)
    }
  }
  if (v.packs !== undefined)
    for (const [key, g] of pairs(v.packs)) {
      requireData(Object.hasOwn(usualPacks, key) && Number.isInteger(g) && g >= 1 && g <= 10000)
      out.packs[key] = g
    }
  if (v.prices !== undefined)
    for (const [k, n] of pairs(v.prices)) {
      requireData(knownKey(k, book) && Number.isFinite(n) && n >= 0 && n < 100000)
      out.prices[k] = n
    }
  if (v.budget !== undefined)
    for (const [k, to] of pairs(v.budget)) {
      requireData(Object.hasOwn(savings, k) && savings[k] === to)
      out.budget[k] = to
    }
  return out
}
function failStorage(reason) {
  storageError = reason
  persistent = false
}
function loadLocal() {
  try {
    lastRead = localStorage.getItem(ns)
    if (lastRead !== null) state = readState(JSON.parse(lastRead))
    installBook()
    persistent = true
    storageError = ''
  } catch {
    failStorage(
      'Could not read saved progress. The original data is untouched. Open Preferences to recover a copy.',
    )
  }
}
function verifiedWrite(key, raw) {
  localStorage.setItem(key, raw)
  if (localStorage.getItem(key) !== raw) throw Error('Storage verification failed')
}
function snapshot(key, data) {
  verifiedWrite(key, JSON.stringify({ at: new Date().toISOString(), data }))
}
function save() {
  try {
    const old = localStorage.getItem(ns)
    if (old !== lastRead) throw Error('Progress changed in another window')
    const previous = old !== null ? readState(JSON.parse(old)) : null
    const raw = JSON.stringify(state)
    readState(JSON.parse(raw))
    if (old !== raw) {
      // A failed extra copy should never prevent an ordinary save in limited storage.
      if (previous)
        try {
          snapshot(priorKey, previous)
        } catch {}
      verifiedWrite(ns, raw)
      lastRead = raw
    }
    persistent = true
    storageError = ''
    return true
  } catch {
    failStorage(
      'Changes are only in this tab. Export a backup before closing. Check storage or changes in another window.',
    )
    return false
  }
}
function readCopy(key) {
  try {
    const copy = JSON.parse(localStorage.getItem(key))
    if (copy && Number.isFinite(Date.parse(copy.at))) return { at: copy.at, data: readState(copy.data) }
  } catch {}
  return null
}
const stamp = (at) =>
  new Date(at).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
function recoveryControls() {
  return [
    [restoreKey, 'Before last restore'],
    [priorKey, 'Previous save'],
  ]
    .map(([k, title], i) => {
      const copy = readCopy(k)
      return copy ? plain('recover:' + i, 'History', title + ' · ' + stamp(copy.at)) : ''
    })
    .join('')
}
async function checksum(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('')
}
async function encodeBackup(value) {
  const payload = { version: 2, exportedAt: new Date().toISOString(), data: readState(value) }
  return JSON.stringify({ ...payload, sha256: await checksum(payload) })
}
async function decodeBackup(raw) {
  const parsed = JSON.parse(raw)
  requireData(record(parsed) && [1, 2].includes(parsed.version))
  if (parsed.version === 2) {
    const { sha256, ...payload } = parsed
    requireData(
      typeof parsed.exportedAt === 'string' &&
        Number.isFinite(Date.parse(parsed.exportedAt)) &&
        sha256 === (await checksum(payload)),
    )
  }
  return { data: readState(parsed.data), at: parsed.version === 2 ? parsed.exportedAt : null }
}
async function backup() {
  try {
    const raw = await encodeBackup(state)
    await decodeBackup(raw)
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'Daily-Plate-' + now() + '-' + clock().replace(':', '') + '.json'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  } catch {
    modal(
      'Backup unavailable',
      '<p>Could not verify an export. Your saved entries are unchanged. Open Daily Plate over HTTPS and try again.</p>',
      btn('Preferences', 'prefs'),
    )
  }
}
function previewRestore(copy, source) {
  if (!copy) return badBackup()
  pending = copy.data
  const days = Object.values(pending.entries).filter((e) => e.weight || e.waist).length
  const manualEntries = Object.values(pending.manual).flat().length
  const meals = Object.entries(pending.dates).flatMap(([k, list]) =>
    Object.entries(list).filter(
      ([i, m]) => m.done && !pending.manual[k]?.some((e) => !e.extra && e.slot === Number(i)),
    ),
  ).length
  modal(
    'Restore progress?',
    `<p><b>${source}</b>${copy.at ? ' · ' + stamp(copy.at) : ''}</p><p>${meals} logged recipes · ${manualEntries} manual entries · ${pending.quickItems.length} quick items · ${days} measurement days · ${pending.plates.length} saved plates · ${Object.keys(pending.imports).length} imports</p>
 <p>This replaces your current plan and progress on this device. You can recover the previous version in Preferences.</p>`,
    btn('Cancel', 'close', '', 'ghost') + btn('Restore', 'applyrestore'),
  )
}
function badBackup() {
  pending = null
  modal(
    'Unable to restore',
    '<p>This file is incomplete, damaged or unsupported. Your current data is unchanged.</p>',
    btn('Back to preferences', 'prefs'),
  )
}
async function restore(file) {
  pending = null
  const picker = $('#restore')
  try {
    requireData(file.size > 0 && file.size <= 16000000)
    const copy = await decodeBackup(await file.text())
    if (picker && (!sheet.open || picker !== $('#restore'))) return
    previewRestore(copy, copy.at ? 'Verified backup' : 'Older backup · format checked')
  } catch {
    if (!picker || sheet.open) badBackup()
  }
}
function commitRestore(next) {
  // Persist a way back first. If either write fails, never report success.
  const raw = JSON.stringify(readState(next)),
    existing = localStorage.getItem(ns)
  if (existing !== lastRead) throw Error('Storage changed')
  let damaged = false
  if (existing !== null) {
    try {
      readState(JSON.parse(existing))
    } catch {
      verifiedWrite(ns + '.unreadable', existing)
      damaged = true
    }
  }
  const earlierCopy = localStorage.getItem(restoreKey)
  if (!damaged) snapshot(restoreKey, readState(state))
  try {
    verifiedWrite(ns, raw)
  } catch (error) {
    // A quota failure leaves the old log intact. Preserve the earlier undo point too.
    if (!damaged && localStorage.getItem(ns) === existing) {
      if (earlierCopy === null) localStorage.removeItem(restoreKey)
      else verifiedWrite(restoreKey, earlierCopy)
    }
    throw error
  }
  lastRead = raw
  state = JSON.parse(raw)
  installBook()
  pending = null
  storageError = ''
  persistent = true
}
function applyRestore() {
  if (!pending) return
  try {
    commitRestore(pending)
  } catch {
    pending = null
    modal(
      'Restore stopped',
      '<p>Could not safely save the replacement. Check available storage and close other copies of the app before trying again.</p>',
      btn('Preferences', 'prefs'),
    )
    return
  }
  goto('home')
  notify('Backup restored')
}
