'use strict'
const freshOrder = Object.keys(fresh)
const readyChicken = ['cookedThigh', 'cookedBreast']
for (const [id, f] of Object.entries(fresh)) {
  const swaps = {}
  for (const k of Object.keys(DATA.r[id])) {
    const choicesForRole = {
      thigh: ['breast'],
      breast: ['thigh'],
      white: ['cookedRice'],
      penne: ['pasta'],
      oil: ['olive'],
      olive: ['oil'],
      milk: ['milk1'],
      yog: ['skyr'],
      skyr: ['yog'],
      berry: ['blue'],
      blue: ['berry'],
      cucumber: ['carrot'],
      carrot: ['pepper'],
      pepper: ['carrot'],
      cabbage: ['carrot'],
      parm: ['none'],
      cheddar: ['none'],
    }[k]
    if (choicesForRole) swaps[k] = choicesForRole
  }
  if (['b8', 'b13', 's15', 'l20'].includes(id))
    swaps[DATA.r[id].thigh ? 'thigh' : 'breast'].push(...readyChicken)
  if (id === 's18') swaps.honey = ['jam']
  collection[id] = { lesson: f.lesson, swaps, steps: (_, m) => freshSteps(m) }
  prepMinutes[id] = f.minutes
  featuredNutrient[id] = DATA.r[id].salmon
    ? 1
    : DATA.r[id].beef
      ? 3
      : DATA.r[id].spinach
        ? 4
        : DATA.r[id].egg
          ? 5
          : DATA.r[id].yog
            ? 2
            : 7
}
photoOrder.push(...freshOrder)
for (const [key, , , no] of pantryFoods) norsk[key] = no
Object.assign(short, {
  penne: 'penne',
  lightK: 'reduced-sugar ketchup',
  cookedRice: 'cooked jasmine rice',
  cookedThigh: 'cooked chicken thigh',
  cookedBreast: 'cooked chicken breast',
})
groups.splice(
  groups.length - 1,
  0,
  ['More produce', 'tomato parsley apple lettuce avocado red yellow lime zest'],
  ['Bread, rice & pasta', 'pita ciabatta penne basmati cookedRice'],
  ['Chilled', 'butter parm cheddar cookedThigh cookedBreast'],
  [
    'Tins & condiments',
    'stock crushed paste coconut pine pickles mustard vinegar spicy mayo worc lightK',
  ],
  ['Spices & baking', 'garlicDust ginger chilli salt starch peppercorn paprika sesame'],
)
norsk.hotSauce = 'Sriracha, Go-Tan Original'
groups.splice(
  groups.length - 1,
  0,
  ['Fresh aromatics', 'redChilli root mint'],
  ['Flavour cupboard', 'hotSauce cayenne oregano cinnamon cocoa cardamom'],
)
function freshPhoto(id, cls) {
  const pos = freshOrder.indexOf(id),
    tile = pos % 12
  return `<svg class="dishPhoto ${cls}" aria-hidden="true" viewBox="${(tile % 4) * 298 + 7} ${Math.floor(tile / 4) * 298 + 7} 284 284" preserveAspectRatio="xMidYMid slice"><image href="./images/fresh${Math.floor(pos / 12)}.webp" width="1192" height="894"/></svg>`
}
const riceSafety =
  'Use rice chilled within an hour and refrigerated for no more than 24 hours. Reheat once to 74°C.'
function freshSteps(m) {
  const a = m.map,
    p = m.parts
  const gramsOf = (k, f) => Math.round(p[k] * f * 10) / 10
  let steps = [...fresh[m.id].steps]
  if (m.q.cookedBreast || m.q.cookedThigh) {
    const chicken = word(a.breast || a.thigh)
    const changes = {
      b8: [
        0,
        [
          'Shred the cabbage and dice the {pepper}.',
          'Soften the diced vegetables in {oil}, add sliced ' + chicken + ' and reheat once to 74°C.',
        ],
      ],
      b13: [
        1,
        [
          'Heat spinach in half the {oil}. Stir in sliced ' +
            chicken +
            ' and soy. Reheat the chicken once to 74°C.',
        ],
      ],
      s15: [0, ['Slice the ' + chicken + ', toss with paprika and reheat once in {oil} to 74°C.']],
      l20: [
        1,
        [
          'Add tomatoes and prepared stock. Simmer for 8 minutes. Add the ' +
            chicken +
            ' and spinach. Reheat once to 74°C and shred with two forks.',
        ],
      ],
    }[m.id]
    steps.splice(changes[0], changes[1].length, ...changes[1])
  }
  const tokens = {
    riceStep: m.q.cookedRice ? riceSafety : 'Cook the jasmine rice according to the packet. Keep hot.',
    withCheddar: m.q.cheddar ? ' and grated cheddar' : '',
    withParm: m.q.parm ? ' and grated cheese' : '',
    sweet: gramsOf('honey', 3 / 4),
    salty: gramsOf('soy', 16 / 19),
    hot: gramsOf('spicy', 11 / 14),
    pastaWater: Math.round((60 * (m.size?.pct || 100)) / 100),
    stick: scaledGrams(2, m.size?.pct),
  }
  return steps.map((s) => s.replace(/\{(\w+)\}/g, (match, k) => tokens[k] ?? match))
}
function freshDetails(m, locked) {
  const f = fresh[m.id]
  if (!f) return ''
  let note = ''
  if (f.original && Object.keys(f.original).length) {
    const size = compactSize(100, { ...f.original })
    const alt = composeMeal(m.id, { budget: {}, size })
    const isOriginal = Object.entries(alt.parts).every(
      ([k, g]) => m.map[k] === alt.map[k] && m.parts[k] === g,
    )
    const other = isOriginal ? composeMeal(m.id, { budget: {} }) : alt
    note = `<section class="sourcePortion"><b>${isOriginal ? 'Plan serving' : 'Original serving'} · ${summary(other.v)}</b>
   <span>${Object.keys(f.original)
     .map((k) => word(k) + ' ' + other.parts[k] + ' g')
     .join(' · ')}</span>
   ${locked ? '' : '<span>Resets ingredient edits for this serving.</span>' + textbtn('Use ' + (isOriginal ? 'plan' : 'original') + ' serving', 'sourceSize:' + (isOriginal ? 0 : 1), 'ArrowLeftRight')}</section>`
  }
  const proxies = Object.keys(m.q).filter((k) => pantryProxy[k])
  return (
    note +
    (proxies.length
      ? `<details class="foodProxy small"><summary>Nutrition matches · ${proxies.length} approximate</summary>${proxies.map((k) => `<p>${label(k)} · <a href="${DATA.urls[k]}" target="_blank" rel="noopener">${pantryProxy[k]} ↗</a></p>`).join('')}<p>Closest Matvaretabellen foods. Check your pack for differences.</p></details>`
      : '')
  )
}
function sourceSize(original) {
  if (!draft || draft.original.done || draft.preview || !fresh[draft.id]?.original) return
  draft.custom = composeMeal(draft.id, { budget: {} }).map
  draft.size = original ? compactSize(100, { ...fresh[draft.id].original }) : undefined
  persistDraft()
  showMeal()
}
