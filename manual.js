'use strict'
// Manual meals are a layer over the four recipe slots. Never overwrite a recipe
// record, even when the person is correcting an already checked meal.
const manualLabels = ['Calories', 'Protein', 'Carbs', 'Fat', 'Fibre']
function manualNumber(text, i) {
  const raw = String(text ?? '')
    .trim()
    .replace(',', '.')
  if (!raw && i >= 2) return null
  const n = Number(raw)
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) || !Number.isFinite(n) || n > 99999)
    throw Error('Enter ' + manualLabels[i].toLowerCase() + ' between 0 and 99,999.')
  return n
}
function manualFields(x) {
  requireData(
    record(x) &&
      typeof x.name === 'string' &&
      x.name.length <= 90 &&
      Array.isArray(x.v) &&
      x.v.length === 5,
  )
  for (let j = 0; j < 5; j++) {
    const n = x.v[j]
    requireData((n === null && j >= 2) || (Number.isFinite(n) && n >= 0 && n <= 99999))
  }
  return { name: x.name.trim(), v: [...x.v] }
}
function readManual(raw, out, book) {
  const keys = new Set()
  function row(x) {
    const f = manualFields(x)
    requireData(typeof x.key === 'string' && /^m[a-f0-9]{24}$/.test(x.key) && !keys.has(x.key))
    keys.add(x.key)
    return { key: x.key, ...f }
  }
  if (raw.quickItems !== undefined) {
    requireData(Array.isArray(raw.quickItems))
    out.quickItems = raw.quickItems.map(row)
  }
  if (raw.manual === undefined) return
  for (const [k, entries] of pairs(raw.manual)) {
    requireData(validDate(k) && Array.isArray(entries))
    const taken = new Set()
    out.manual[k] = entries.map((x) => {
      const f = row(x)
      const { slot, extra, kept } = x
      requireData(Number.isInteger(slot) && slot >= 0 && slot < 4 && typeof extra === 'boolean')
      if (!extra) {
        requireData(!taken.has(slot))
        taken.add(slot)
      }
      requireData(
        kept === null ||
          (!extra &&
            Array.isArray(kept) &&
            kept.every((id) => typeof id === 'string' && (id === 'extra4' || knownKey(id, book)))),
      )
      return { ...f, slot, extra, kept: kept === null ? null : [...kept] }
    })
  }
}
const manualFor = (k) => state.manual[k] || []
const replacedMeal = (k, slot) => manualFor(k).find((e) => e.slot === slot && !e.extra)
const manualName = (e) => e.name || (e.extra ? 'Extra food' : 'Manual ' + slots[e.slot].toLowerCase())
function manualMeal(e, i, original) {
  return {
    id: 'manual',
    manual: true,
    entry: e,
    original,
    base: original?.base,
    i,
    done: true,
    name: esc(manualName(e)),
    map: {},
    custom: {},
    q: {},
    v: e.v,
    price: 0,
  }
}
function day(k, budget, dairy = state.dairy, goals, heat) {
  const rows = recipeDay(k, budget, dairy, goals, heat)
  for (const e of manualFor(k)) if (!e.extra) rows[e.slot] = manualMeal(e, e.slot, rows[e.slot])
  return rows
}
function extraMeals(k) {
  return manualFor(k)
    .filter((e) => e.extra)
    .map((e, i) => manualMeal(e, 5 + i))
}
function withSavedFood(ms, k) {
  return [...withLegacyFood(ms, k), ...extraMeals(k)]
}
// Snapshot the ticked ingredient IDs once. Checking a shared ingredient for
// another meal later must not put a cancelled portion back on the list.
function boughtKeys(k, slot) {
  const bag = state.basket[monday(k)] || {}
  return [...Object.keys(shoppingKeys(recipeDay(k)[slot])), 'extra4'].filter(
    (id) => bag[id] || state.cupboard[cupKey(id)],
  )
}
function putManual(k, slot, fields, { extra = false, key, removeUnbought = false, quick = false } = {}) {
  const f = manualFields(fields)
  const list = manualFor(k),
    old = list.find((x) => x.key === key),
    prior = replacedMeal(k, slot)
  requireData(
    validDate(k) && Number.isInteger(slot) && slot >= 0 && slot < 4 && typeof extra === 'boolean',
  )
  requireData(!key || old?.slot === slot)
  requireData(extra || !prior || prior === old)
  const kept = !extra && removeUnbought ? (old?.kept ?? boughtKeys(k, slot)) : null
  const entry = { key: key || importKey('m'), ...f, slot, extra, kept }
  state.manual[k] = old ? list.map((x) => (x === old ? entry : x)) : [...list, entry]
  if (quick) {
    const item = { ...f, v: [...f.v], name: manualName(entry) }
    const existing = state.quickItems.find(
      (t) => t.name.toLowerCase() === item.name.toLowerCase() && t.v.every((n, i) => n === item.v[i]),
    )
    if (!existing) state.quickItems = [{ ...item, key: importKey('m') }, ...state.quickItems]
  }
  return entry
}
function deleteManual(k, key) {
  const list = manualFor(k)
  const removed = list.find((x) => x.key === key)
  if (!removed) return
  if (list.length === 1) delete state.manual[k]
  else state.manual[k] = list.filter((x) => x !== removed)
  return removed
}
function remainingNutrition(k) {
  const eaten = sum(planned(k).filter((m) => m.done))
  // Extra food counts toward the original target, never increases it.
  const { kcal, protein } = targetAt(k)
  const proteinGoal = protein ?? sum(withLegacyFood(recipeDay(k), k))[1]
  return { proteinGoal, kcal: kcal - eaten[0], protein: proteinGoal - eaten[1] }
}
function manualAmount(rows, j, n) {
  const missing = rows.filter((m) => m.v[j] == null).length
  if (missing && missing === rows.length) return 'Not entered'
  return num(n) + (j ? ' g' : '') + (missing ? '*' : '')
}
function homeMacro(done, items, j, logged, target) {
  const amount = manualAmount(done, j, logged)
  if (amount === 'Not entered') return amount
  return amount + ' / ' + manualAmount(items, j, target)
}
function missingMacros(rows) {
  const missing = manualLabels.filter((t, j) => rows.some((m) => m.manual && m.v[j] === null))
  return missing.length
    ? `<p class="manualNote">* Partial totals for ${missing.join(', ').toLowerCase()}. Only entered values count.</p>`
    : ''
}
function remainingPanel(k) {
  const r = remainingNutrition(k)
  const amount = (n, unit) => num(Math.abs(n)) + ' ' + unit + (Math.round(n) < 0 ? ' over' : '')
  return `<div class="manualRemaining" role="status"><b>Remaining ${k === today ? 'today' : 'for ' + fmt(k)}</b><strong>${amount(r.kcal, 'kcal')} · ${amount(r.protein, 'g protein')}</strong><small>Daily goals · ${num(targetAt(k).kcal)} kcal · ${num(r.proteinGoal)} g protein</small></div>`
}

VECTORS.Manual = '<path d="m15 5 4 4M3 21l4.6-1 13-13a2.83 2.83 0 0 0-4-4l-13 13L3 21z"/>'
let manualDraft = null
function manualButton(i) {
  return `<button class="textbtn manualLink" data-a="manual:new:${i}" aria-label="Enter manually for ${slots[i]}">${svg('Manual', 15)}Enter manually</button>`
}
function manualIcon(cls = 'thumb') {
  return `<span class="manualIcon ${cls}">${svg('Manual', 22)}</span>`
}
function manualRow(m) {
  const e = m.entry
  return `<button class="manualRow" data-a="manual:detail:${e.key}">${manualIcon()}<span class="grow"><span class="tag">${slots[e.slot]} · Manual${e.extra ? ' extra' : ''}</span><b>${m.name}</b><span class="meta">${summary(e.v)}</span><small>Micronutrients · Not tracked</small></span>${svg('ChevronRight', 17)}</button>`
}
function manualBlock(m) {
  return `<div class="manualBlock">${m.manual ? manualRow(m) : rowMeal(m)}${manualButton(m.i)}</div>`
}
function manualQuickList() {
  if (!state.quickItems.length) return ''
  return `<section class="manualQuick"><b>Quick items</b><p class="small">Tap to log with the choices above.</p>${state.quickItems.map((t) => `<div class="row"><button type="button" class="grow" data-a="manual:quick:${t.key}"><b>${esc(t.name)}</b><span class="meta">${summary(t.v)}</span></button><button type="button" class="icon" data-a="manual:forget:${t.key}" aria-label="Remove ${esc(t.name)} from quick items">${svg('X', 17)}</button></div>`).join('')}</section>`
}
function manualEditor(k, slot, entry) {
  manualDraft = { k, slot, key: entry?.key }
  const original = recipeDay(k)[slot],
    prior = replacedMeal(k, slot)
  const extra = entry?.extra ?? !!(prior || original.done)
  const locked = prior && prior.key !== entry?.key
  const remove = entry?.kept != null
  modal(
    entry ? 'Edit manual entry' : 'Enter manually',
    `<form id="manualForm">
 <div class="manualSlot">${slots[slot]} · ${dayName(k)}, ${fmt(k)}</div>
 <fieldset class="manualModes"><legend>How should this count?</legend>
 <label><input type="radio" name="mode" value="replace" ${locked ? 'disabled' : ''} ${extra ? '' : 'checked'}><span>Replace meal</span></label>
 <label><input type="radio" name="mode" value="extra" ${extra ? 'checked' : ''}><span>Add extra food</span></label></fieldset>
 <p class="small manualKeep">${locked ? 'Already replaced. Edit the existing entry to change that meal.' : `Keeps ${original.name}${original.done ? ' logged' : ' on the plan'}.`}</p>
 <div class="manualShop"><p class="small">Replaces ${original.done ? 'the logged meal' : 'the plan'} · ${original.name}</p>
 <label>Have you bought the ingredients?
 <select name="shopping"><option value="keep">Yes or unsure · keep on list</option><option value="remove" ${remove ? 'selected' : ''}>No · remove unbought ingredients</option></select></label>
 <small>Checked items stay on this week’s list.</small></div>
 ${entry ? '' : manualQuickList()}
 <div class="manualFields">
 <label>Name <small>Optional</small><input name="food" maxlength="90" placeholder="Mum’s biryani" value="${esc(entry?.name)}"></label>
 ${manualLabels.map((t, i) => `<label>${t} <small>${i ? 'g' : 'kcal'}</small><input name="n${i}" inputmode="decimal" autocomplete="off" ${i < 2 ? 'required placeholder="Required"' : 'placeholder="Not entered"'} value="${entry?.v[i] ?? ''}"></label>`).join('')}
 </div>
 <p class="small">Only calories and protein are required. Micronutrients are not tracked for this entry.</p>
 <label class="manualSave"><input type="checkbox" name="quick">Save as a quick item</label>
 <p class="warn" role="alert"></p>
 </form>`,
    `<button class="btn full" form="manualForm" type="submit">${entry ? 'Save changes' : 'Log food'}</button>`,
  )
}
function manualDetails(k, e, saved = false) {
  manualDraft = { k, slot: e.slot, key: e.key }
  modal(
    saved ? 'Food logged' : 'Manual entry',
    `${saved ? remainingPanel(k) : ''}<div class="manualDetails"><div class="tag">${slots[e.slot]} · ${fmt(k)} · ${e.extra ? 'Extra food' : 'Meal replacement'}</div><h2>${esc(manualName(e))}</h2>
 ${manualLabels.map((t, i) => `<div class="row"><span>${t}</span><b>${e.v[i] === null ? 'Not entered' : e.v[i] + (i ? ' g' : ' kcal')}</b></div>`).join('')}
 <div class="row"><span>Micronutrients</span><b>Not tracked</b></div>
 ${e.extra ? '' : `<p class="small">${e.kept === null ? 'Shopping list unchanged.' : 'Unbought ingredients removed.'} Deleting this entry restores ${recipeDay(k)[e.slot].name}.</p>`}</div>
 ${saved ? '' : remainingPanel(k)}
 <div class="manualTools">${textbtn('Edit entry', 'manual:edit:' + e.key, 'Manual')}${textbtn('Delete entry', 'manual:ask:' + e.key)}</div>`,
    btn('Done', 'close', '', 'full'),
  )
}
function manualWrite(k, update) {
  const list = manualFor(k),
    items = state.quickItems
  const result = update()
  if (save()) {
    // A stale undo for a recipe swap must not overwrite a later food log.
    clearTimeout(timer)
    undoAction = null
    $('#toast').classList.remove('show')
    render()
    return result
  }
  if (list.length) state.manual[k] = list
  else delete state.manual[k]
  state.quickItems = items
  const msg = 'Couldn’t save this change. Check device storage or reload if another tab is open.'
  const warning = sheet.querySelector('.warn')
  if (warning) warning.textContent = msg
  else modal('Change not saved', `<p>${msg}</p>`, btn('Close', 'close'))
}
function submitManual(f, item) {
  if (!manualDraft || !f) return
  const { k, slot, key } = manualDraft,
    data = new FormData(f)
  let fields = item
  if (!item) {
    const v = []
    for (let i = 0; i < 5; i++) {
      try {
        v.push(manualNumber(data.get('n' + i), i))
      } catch (err) {
        f.querySelector('.warn').textContent = err.message
        f.elements['n' + i].focus()
        return
      }
    }
    fields = { name: data.get('food'), v }
  }
  const e = manualWrite(k, () =>
    putManual(k, slot, fields, {
      key,
      extra: data.get('mode') === 'extra',
      removeUnbought: data.get('shopping') === 'remove',
      quick: !item && data.has('quick'),
    }),
  )
  if (e) manualDetails(k, e, true)
}
function manualAction(action, x) {
  if (action === 'new') return manualEditor(sel, Number(x))
  if (action === 'quick' || action === 'forget') {
    const item = state.quickItems.find((e) => e.key === x)
    if (!item) return
    if (action === 'quick') return submitManual($('#manualForm'), item)
    if (
      manualWrite(manualDraft.k, () => {
        state.quickItems = state.quickItems.filter((e) => e !== item)
        return true
      })
    ) {
      const list = sheet.querySelector('.manualQuick')
      list.outerHTML = manualQuickList()
    }
    return
  }
  const k = action === 'detail' ? sel : manualDraft?.k
  const e = manualFor(k).find((t) => t.key === x)
  if (!e) return
  if (action === 'edit') return manualEditor(k, e.slot, e)
  if (action === 'ask')
    return modal(
      'Delete manual entry?',
      `<p>Remove ${esc(manualName(e))} from ${fmt(k)}? ${e.extra ? 'The planned meal stays the same.' : 'This restores ' + recipeDay(k)[e.slot].name + ' and its shopping list.'}</p>`,
      btn('Cancel', 'manual:back:' + x, '', 'ghost') + btn('Delete', 'manual:delete:' + x),
    )
  if (action === 'delete') {
    if (manualWrite(k, () => deleteManual(k, x))) {
      closeSheet()
      notify('Manual entry deleted')
    }
    return
  }
  manualDetails(k, e)
}
