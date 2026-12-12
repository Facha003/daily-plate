'use strict'
// A composed dish uses the same ingredient roles, food keys and portion snapshot as any recipe.
// Keep these weights stable for existing logs. Grains are dry and proteins are raw.
const plateRoles = {
  thigh: ['Protein', { thigh: 175, breast: 175, salmon: 150, beef: 175 }],
  rice: ['Carbs', { rice: 70, white: 70, pasta: 70, potato: 300, wrap: 80 }],
  cabbage: ['Greens', { cabbage: 120, spinach: 120, cucumber: 120 }],
  pepper: ['Colour', { pepper: 100, carrot: 100 }],
  salsa: ['Finish', { salsa: 45, lemon: 15, soy: 10, skyr: 50, yog: 50 }],
  oil: ['Oil', { oil: 5, olive: 5 }],
  garlic: ['Garlic', { garlic: 5, none: 0 }],
}
DATA.r.plate = Object.fromEntries(
  Object.entries(plateRoles).map(([role, [, weights]]) => [role, weights[role]]),
)
DATA.meals.plate = ['My plate', '']
const plateLabel = {
  thigh: 'Chicken thigh',
  breast: 'Chicken breast',
  salmon: 'Salmon',
  beef: 'Beef mince',
  rice: 'Brown rice',
  white: 'Jasmine rice',
  pasta: 'Wholewheat pasta',
  potato: 'Potatoes',
  wrap: 'Tortillas',
  cabbage: 'Cabbage',
  spinach: 'Spinach',
  cucumber: 'Cucumber',
  pepper: 'Red pepper',
  carrot: 'Carrot',
  salsa: 'Salsa',
  lemon: 'Lemon juice',
  soy: 'Soy sauce',
  skyr: 'Q Skyr Naturell',
  yog: 'Lactose-free Greek yoghurt',
}
function serving(id, k, to, g) {
  return id === 'plate' ? plateRoles[k][1][to] : portion(k, to, g)
}
function plateName(a) {
  const protein = { thigh: 'Chicken thigh', breast: 'Chicken breast', beef: 'Beef', salmon: 'Salmon' }[
    a.thigh
  ]
  const finish = { salsa: 'salsa', lemon: 'lemon', soy: 'soy', skyr: 'Skyr', yog: 'yoghurt' }[a.salsa]
  return (
    protein +
    ' ' +
    { rice: 'rice bowl', white: 'rice bowl', pasta: 'pasta', potato: '& potatoes', wrap: 'wraps' }[
      a.rice
    ] +
    ' with ' +
    finish
  )
}
function plateMethod(m) {
  const a = m.map
  return [
    a.rice === 'potato'
      ? 'Dice the potatoes and simmer in water until fork-tender. Drain.'
      : a.rice === 'wrap'
        ? 'Warm the tortillas just before filling.'
        : 'Cook the ' + word(a.rice) + ' following the pack. Drain if needed.',
    (a.pepper === 'pepper' ? 'Slice the pepper thinly. ' : 'Grate the carrot. ') +
      {
        cabbage: 'Shred the cabbage finely.',
        spinach: 'Cook the frozen spinach as directed on the pack and let excess water evaporate.',
        cucumber: 'Dice the cucumber.',
      }[a.cabbage],
    'Heat the ' +
      word(a.oil) +
      ' in a pan. ' +
      {
        thigh: 'Dice the halal thigh meat and sear until the centre reaches 74°C.',
        breast: 'Slice the halal breast evenly and pan-fry to 74°C in the thickest piece.',
        salmon: 'Sear the salmon, turning until it reaches 63°C in the centre. Flake with a clean fork.',
        beef: 'Crumble the halal mince into the pan and brown it thoroughly to 71°C.',
      }[a.thigh] +
      (a.garlic === 'garlic' ? ' Stir in minced garlic for the final minute.' : ''),
    {
      salsa: 'Spoon the salsa over the filling.',
      soy: 'Toss the cooked protein with soy sauce and a splash of water off the heat.',
      lemon: 'Squeeze the lemon juice over the vegetables.',
      skyr: 'Thin the Skyr with water and drizzle over the filling.',
      yog: 'Whisk the yoghurt with a splash of water and drizzle over the filling.',
    }[a.salsa] +
      ' ' +
      (a.rice === 'wrap'
        ? 'Divide the filling between the wraps, fold and serve extra vegetables alongside.'
        : 'Layer everything over the ' + word(a.rice) + '.'),
  ]
}
// A visual memory aid, not a plot of grams or calories.
function plateArt(cls = '') {
  return `<svg viewBox="0 0 120 120" class="plateArt ${cls}" aria-hidden="true" fill="none">
 <circle cx="60" cy="61" r="56" fill="#234a321c"/><circle cx="60" cy="58" r="55" fill="#fff"/><circle cx="60" cy="58" r="48" stroke="#e2eddf" stroke-width="2"/>
 <path d="M58 13a45 45 0 0 0 0 90Z" fill="#badd81"/><path d="M62 13a45 45 0 0 1 43 43H62Z" fill="#ffbb94"/><path d="M62 60h43a45 45 0 0 1-43 43Z" fill="#ffe190"/>
 <g transform="rotate(-25 36 55)" fill="#4c873e"><path d="M38 68Q15 56 33 31Q51 51 38 68"/><path d="M38 67Q38 46 54 45Q55 63 38 67" fill="#206547"/><path d="M38 67Q19 65 18 52Q33 50 38 67" fill="#317b4b"/><path d="M38 73L34 45" stroke="#eff9bb" stroke-width="2.5" stroke-linecap="round"/></g>
 <g transform="rotate(-40 79 40)"><rect x="68" y="31" width="22" height="16" rx="6" fill="#d96a3b"/><path d="M75 31v16m7-16v16" stroke="#ffdbb7" stroke-width="2.5"/></g>
 <g stroke="#c58b2a" stroke-width="4" stroke-linecap="round"><path d="m71 72 4 3m4-7 3 2m-9 13 4-3m5-4 4 2m2-8 3-2"/></g></svg>`
}
function plateBanner() {
  return `<button class="buildBanner" data-a="build">${plateArt()}<span class="grow"><b>Build your own plate</b><span>Mix ingredients and see what changes.</span></span>${svg('ChevronRight', 19)}</button>`
}
function platePair(a) {
  const why = {
    salsa: 'Salsa adds acidity and a little heat. Spoon it on last to keep the vegetables crisp.',
    lemon: 'Lemon brightens the whole dish. Taste a bite before and after adding it.',
    soy: 'A little soy goes a long way. It adds a savoury edge and salt, so taste before seasoning.',
    skyr: 'Tangy Skyr makes a thick, cool sauce. Thin it with water and add it off the heat.',
    yog: 'Cool yoghurt softens spicy flavours. Add it off the heat to keep it smooth.',
  }
  const base = {
    wrap: 'Keep wet fillings light so the wrap holds together. Serve extra crunch on the side.',
    potato: 'Crush a few potatoes with a fork so the edges catch the dressing.',
    rice: 'Nutty brown rice stands up to a bold sauce.',
    white: 'Mild jasmine rice lets the topping stand out.',
    pasta: 'Toss the pasta while warm so the dressing spreads evenly.',
  }
  return base[a.rice] + ' ' + why[a.salsa]
}
function plateKey(map) {
  return Object.keys(plateRoles)
    .map((k) => map[k])
    .join('/')
}
function savedPlateIndex(m) {
  return state.plates.findIndex(
    (a) => plateKey(a) === plateKey(m.map) && portionKey(a.size) === portionKey(m.size),
  )
}
function plateHeart(m, where = 'draft') {
  const on = savedPlateIndex(m) >= 0
  return icon(
    'Heart',
    'savePlate:' + where,
    on ? 'Remove this plate from saved recipes' : 'Save this plate to recipes',
    'heart ' + (on ? 'liked' : ''),
  )
}
function togglePlate(where, b) {
  let m = where === 'draft' ? currentMeal() : day(sel)[Number(where)]
  const i = savedPlateIndex(m)
  if (i < 0) state.plates.unshift({ ...m.map, size: m.size })
  else state.plates.splice(i, 1)
  save()
  render()
  if (sheet.open) b.outerHTML = plateHeart(m)
}
function savedPlateCards() {
  if (!['Saved', 'All'].includes(category)) return ''
  return state.plates
    .map((a, i) => {
      const m = sizedMeal('plate', state.dairy, a, a.size)
      if (
        search &&
        !searchKey(
          [m.name, ...Object.keys(m.q).flatMap((k) => [label(k), norsk[k]])].join(' '),
        ).includes(searchKey(search))
      )
        return ''
      return `<article class="food myFood"><button data-a="savedPlate:${i}" class="main">${plateArt()}<span class="copy"><span class="tag">My plate</span><b>${m.name}</b><span class="meta">${plateLabel[a.cabbage]} · ${plateLabel[a.pepper]}<br>${summary(m.v)}<span class="recipeCost">~${money(m.price)}</span></span></span></button></article>`
    })
    .join('')
}
function showBuilder(base, size) {
  const m = sizedMeal('plate', state.dairy, base || {}, size)
  draft = { id: 'plate', i: null, preview: false, size, custom: { ...m.map }, original: m }
  const fields = Object.entries(plateRoles)
    .slice(0, 5)
    .map(
      ([k, [name, amounts]]) =>
        `<label>${name}<select data-role="${k}">${Object.entries(amounts)
          .map(
            ([v, g]) =>
              `<option ${m.map[k] === v ? 'selected' : ''} value="${v}">${plateLabel[v]} · ${v === m.map[k] ? m.parts[k] : scaledGrams(g, size?.pct)} g</option>`,
          )
          .join('')}</select></label>`,
    )
    .join('')
  modal(
    'Build your own plate',
    `<div class="plateKey">${plateArt()}<div><b>Start with a rough guide</b><p>½ vegetables, ¼ protein food, ¼ carbs. Adjust portions to your needs.</p></div></div>
 <div class="plateFields">${fields}</div><p class="meta plateNote">Raw meat, fish and potatoes, dry rice or pasta. Includes ${m.q.oil || m.q.olive} g oil${m.q.garlic ? ' and ' + m.q.garlic + ' g garlic' : ''}. Edit these in the recipe.</p>
 <div id="plateResult" tabindex="-1" aria-live="polite"></div>`,
    btn('See my recipe', 'platePreview', 'CookingPot'),
  )
  plateResult(m)
}
function plateResult(m, prev, paired = false) {
  for (const field of sheet.querySelectorAll('.plateFields select')) {
    const k = field.dataset.role
    for (const opt of field.options)
      opt.textContent =
        plateLabel[opt.value] +
        ' · ' +
        (opt.value === m.map[k] ? m.parts[k] : scaledGrams(plateRoles[k][1][opt.value], m.size?.pct)) +
        ' g'
  }
  const delta = prev
    ? '· ' +
      signed(m.v[0] - prev.v[0], ' kcal') +
      ' · ' +
      signed(m.v[1] - prev.v[1], ' g protein') +
      ' · ' +
      signed(m.v[4] - prev.v[4], ' g fibre')
    : ''
  $('#plateResult').innerHTML =
    `<div class="row"><b>${m.name}</b><span>~${money(m.price)}</span></div>${factbar(m.v)}
 ${prev ? `<p class="changeNote">Last change ${delta}</p>` : ''}${paired ? '' : `<p class="small">${plateTip(m, prev)}</p>`}${pairingCard(m)}`
}
function plateTip(m, prev) {
  let a = m.map,
    k = prev && Object.keys(a).find((k) => a[k] !== prev.map[k])
  if (k === 'thigh')
    return {
      salmon: 'Salmon adds omega-3 fats and vitamin D. Lemon is a good match for a rich fish.',
      breast: 'Chicken breast is lean. A spoonful of salsa or yoghurt can keep each bite moist.',
      thigh: 'Thigh has more fat than breast and stays juicy when browned.',
      beef: 'Beef provides iron. Brown the mince in a wide pan to get crisp edges.',
    }[a[k]]
  if (k === 'rice')
    return {
      rice: 'Brown rice gives you more fibre than jasmine. Try both and compare how full you feel later.',
      white: 'Jasmine rice has less fibre than brown rice. Keep the veg for crunch and fibre.',
      potato:
        'A larger weight of potatoes can give similar calories to a smaller weight of dry rice. Water accounts for much of the difference.',
      wrap: 'Tortillas take the place of a grain side. A wholewheat wrap brings fibre too.',
      pasta: 'Wholewheat pasta contributes fibre and some protein alongside its carbs.',
    }[a[k]]
  if (k === 'cabbage' || k === 'pepper')
    return {
      spinach: 'Spinach has plant iron. Pair it with red pepper for vitamin C to help you absorb it.',
      cabbage: 'Cabbage is inexpensive and stays crisp after dressing. Slice thinly for a softer bite.',
      cucumber: 'Cucumber adds cool crunch and water. It has less fibre than cabbage.',
      pepper: 'Red pepper adds sweetness and vitamin C, which helps you absorb plant iron.',
      carrot: 'Carrot adds crunch and beta-carotene, which your body can turn into vitamin A.',
    }[a[k]]
  if (k === 'salsa' && a.salsa === 'skyr')
    return 'Q Skyr Naturell is lactose-reduced. Use lactose-free Greek yoghurt if you need it.'
  if (k === 'salsa') return platePair(a)
  if (a.salsa === 'skyr')
    return 'Q Skyr Naturell is lactose-reduced. Switch to lactose-free yoghurt if needed.'
  return a.rice !== 'rice'
    ? 'Switch one food at a time. See how the price, fibre and protein change.'
    : 'Try switching the base to jasmine rice. Compare the fibre and calories while keeping the other ingredients the same.'
}
function changePlate(field) {
  const prev = currentMeal(),
    k = field.dataset.role
  if (!Object.hasOwn(plateRoles, k) || !Object.hasOwn(plateRoles[k][1], field.value)) return
  draft.size = withoutEdits(draft.size, [k])
  draft.custom[k] = field.value
  plateResult(currentMeal(), prev)
}

// A suggested starting point for flavour and texture. Users can still choose any combination.
function pairingFor(protein) {
  const [rice, cabbage, pepper, salsa, reason] = {
    thigh: [
      'rice',
      'cabbage',
      'carrot',
      'soy',
      'Juicy chicken pairs well with crisp slaw. Brown rice soaks up the savoury pan juices and carrot adds sweetness.',
    ],
    breast: [
      'pasta',
      'spinach',
      'pepper',
      state.dairy,
      'A cool, creamy sauce keeps lean chicken moist. Soft spinach clings to the pasta, while red pepper adds crunch.',
    ],
    salmon: [
      'potato',
      'spinach',
      'pepper',
      'lemon',
      'Lemon balances the richness of salmon. Soft potatoes catch the juices, while red pepper adds bite alongside the spinach.',
    ],
    beef: [
      'wrap',
      'cabbage',
      'pepper',
      'salsa',
      'Crumbly mince tucks neatly into warm tortillas. Cabbage adds crunch and tangy salsa balances the browned meat.',
    ],
  }[protein]
  return { map: { rice, cabbage, pepper, salsa }, reason }
}
function pairingCard(m) {
  const { map, reason } = pairingFor(m.map.thigh)
  const matched = Object.keys(map).every((k) => map[k] === m.map[k])
  return `<div class="pairIdea"><b>${matched ? 'Why these go together' : 'A pairing for ' + foodText(m.map.thigh)}</b>
 <p>${reason}</p>${matched ? '' : `<button class="textbtn" data-a="pairIdeas">${svg('ChefHat', 17)} Try this combination</button>`}</div>`
}
function applyPairing() {
  const prev = currentMeal(),
    { map } = pairingFor(prev.map.thigh)
  draft.size = withoutEdits(
    draft.size,
    Object.keys(map).filter((k) => map[k] !== draft.custom[k]),
  )
  Object.assign(draft.custom, map)
  sheet
    .querySelectorAll('.plateFields select')
    .forEach((el) => (el.value = draft.custom[el.dataset.role]))
  plateResult(currentMeal(), prev, true)
  const result = $('#plateResult')
  result.focus({ preventScroll: true })
  result.scrollIntoView({ block: 'nearest' })
}
