'use strict'
// Shared local dates, food names, units and the weekly measurement series.
const pad = (n) => String(n).padStart(2, '0'),
  key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const date = (k) => new Date(k + 'T12:00:00'),
  shift = (k, n) => {
    let d = date(k)
    d.setDate(d.getDate() + n)
    return key(d)
  },
  dow = (k) => (date(k).getDay() + 6) % 7,
  monday = (k) => shift(k, -dow(k))
const clock = () =>
    new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }),
  now = () => key(new Date())
const fmt = (k, params = { day: 'numeric', month: 'short' }) =>
    date(k).toLocaleDateString('en-GB', params),
  dayName = (k) => fmt(k, { weekday: 'long' }),
  weekName = (k) => fmt(k) + ' – ' + fmt(shift(k, 6))
const num = (x) => Math.round(x).toLocaleString('en-GB'),
  esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
const ids = Object.keys(DATA.r),
  slots = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
const types = (id) =>
  importedID(id)
    ? state.imports[id].kind
    : id === 'plate'
      ? 'My recipe'
      : { b: 'Breakfast', s: 'Snack', l: 'Lunch', d: 'Dinner', q: 'No cook' }[id[0]]
const title = (id) => DATA.meals[id][0],
  names = {
    ...DATA.names,
    thigh: 'Chicken thighs, skinless',
    bean: 'Black beans, drained',
    pepper: 'Red bell pepper',
    yog: 'Lactose-free Greek yoghurt',
    skyr: 'Q Skyr Naturell',
    egg: 'Eggs',
    cream: 'Lactose-free cream, 18%',
    milk: 'Lactose-free milk, 0.5%',
    bun: 'Burger buns',
    oil: 'Rapeseed oil',
    choc: 'Dairy-free dark chocolate',
    wrap: 'Wholewheat tortillas',
    beef: 'Lean beef mince, 4.5%',
    steak: 'Sirloin steak',
    shrimp: 'Prawns, cooked & peeled',
    rice: 'Brown rice, dry',
    pasta: 'Wholewheat pasta, dry',
    berry: 'Raspberries',
    nut: 'Almonds',
  }

const isDrink = (k) => k.startsWith('milk') || k === 'juice'
function grams(k, g) {
  if (k === 'egg' && g % 55) return g + ' g egg'
  if (k === 'kiwi' && g % 80) return g + ' g'
  if ((k === 'wrap' && g % 40) || (k === 'bun' && g % 70)) return g + ' g'
  if (k === 'egg') return `${g / 55} ${g === 55 ? 'egg' : 'eggs'}`
  if (isDrink(k)) return g >= 1000 ? `${g / 1000} L` : `${g} ml`
  if (k === 'kiwi') return `${g / 80} (${g} g)`
  if (k === 'wrap' || k === 'bun') return `${g / (k === 'wrap' ? 40 : 70)} × ${k === 'wrap' ? 40 : 70} g`
  return g >= 1000 ? `${g / 1000} kg` : `${g} g`
}
const label = (k) => names[k][0].toUpperCase() + names[k].slice(1)
const norsk = {
  dates: 'Tørkede dadler uten stein',
  bagel: 'Hatting Bagels (85 g per stk.)',
  oldBagel: 'Bagel (tidligere estimat)',
  juice: 'Appelsinjuice fra konsentrat',
  cakes: 'Riskaker uten salt',
  jam: 'Jordbærsyltetøy',
  milkSoy: 'Soyadrikk, usøtet med kalsium, B2, B12 og D-vitamin',
  mango: 'Mango, uten skall og stein',
  orange: 'Appelsin, uten skall',
  peanut: 'Peanøttsmør',
  thigh: 'Lårfilet av kylling, uten skinn',
  beef: 'Karbonadedeig av storfe',
  steak: 'Ytrefilet av storfe',
  salmon: 'Laksefilet',
  cod: 'Torskefilet',
  shrimp: 'Pillede reker, kokte',
  egg: 'Egg',
  yog: 'Laktosefri yoghurt, gresk type naturell',
  skyr: 'Q Skyr Naturell',
  milk: 'Laktosefri lettmelk 0,5 % med D-vitamin',
  cream: 'Laktosefri matfløte 18 %',
  rice: 'Fullkornsris (naturris)',
  oats: 'Havregryn',
  pasta: 'Fullkornspasta',
  wrap: 'Fullkornstortilla',
  bun: 'Hamburgerbrød',
  corn: 'Cornflakes',
  nut: 'Mandler',
  choc: 'Melkefri mørk sjokolade 70 %',
  berry: 'Bringebær',
  banana: 'Bananer',
  kiwi: 'Kiwi',
  potato: 'Poteter',
  broccoli: 'Brokkoli',
  cucumber: 'Agurk',
  carrot: 'Gulrøtter',
  pepper: 'Rød paprika',
  cabbage: 'Hodekål',
  onion: 'Vårløk',
  garlic: 'Hvitløk',
  bean: 'Svarte bønner, avrent',
  lemon: 'Sitronsaft',
  oil: 'Rapsolje',
  soy: 'Soyasaus',
  salsa: 'Salsa',
  ketchup: 'Ketchup',
  honey: 'Honning',
  extra0: 'Røkt paprikapulver',
  extra1: 'Sort pepper',
  extra2: 'Kajennepepper',
  extra3: 'Chiliflak',
  extra4: 'Kanel',
  extra5: 'Salt med jod',
  extra6: 'Koffeinfri espresso (valgfritt)',
}
const ingredientName = (k, en, shop = false) => {
  const nb = norsk[k]
  if (!nb || en.toLowerCase() === nb.toLowerCase()) return esc(en)
  const local = '<span lang="nb">' + esc(nb) + '</span>'
  return (
    (shop ? local : esc(en)) + '<span class="meta translation">' + (shop ? esc(en) : local) + '</span>'
  )
}
const searchKey = (s) =>
  s
    .toLowerCase()
    .trim()
    .replaceAll('ø', 'o')
    .replaceAll('æ', 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

// One ingredient row retains its recipe role even when two swaps use the same food.
Object.assign(norsk, {
  breast: 'Kyllingfilet uten skinn',
  spinach: 'Fryst spinat',
  bread: 'Grovt brød',
  white: 'Jasminris (hvit ris)',
  blue: 'Blåbær',
  olive: 'Olivenolje',
  milk1: 'Laktosefri lettmelk 1 %',
})
const short = {
  dates: 'dates',
  bagel: 'Hatting bagel',
  oldBagel: 'bagel',
  juice: 'orange juice',
  cakes: 'rice cakes',
  jam: 'strawberry jam',
  milkSoy: 'soy drink',
  mango: 'mango',
  orange: 'orange',
  peanut: 'peanut butter',
  thigh: 'chicken thigh',
  breast: 'chicken breast',
  beef: 'lean minced beef',
  steak: 'sirloin steak',
  salmon: 'salmon',
  yog: 'yoghurt',
  skyr: 'Skyr',
  oil: 'rapeseed oil',
  olive: 'olive oil',
  milk: 'milk',
  milk1: '1% milk',
  carrot: 'carrot',
  cabbage: 'cabbage',
  rice: 'brown rice',
  white: 'jasmine rice',
  pasta: 'wholewheat pasta',
  blue: 'blueberries',
  bread: 'wholegrain bread',
  spinach: 'spinach',
  wrap: 'tortillas',
  bun: 'burger bun',
  pepper: 'red pepper',
  nut: 'almonds',
  egg: 'eggs',
}
const word = (k) => short[k] || DATA.names[k] || label(k)
const validTime = (t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
const validDate = (k) => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && key(date(k)) === k
const money = (n) => Math.round(n).toLocaleString('en-GB') + ' kr'
const signed = (x, d = '') => (Math.round(x) > 0 ? '+' : '') + Math.round(x) + d
const groups = [
  ['Meat, seafood & eggs', 'thigh breast beef steak salmon cod shrimp egg'],
  ['Dairy & alternatives', 'yog skyr milk milk1 cream milkSoy'],
  ['Grains & bread', 'rice white oats pasta wrap bun bread corn cakes bagel oldBagel'],
  ['Nuts & chocolate', 'nut choc peanut'],
  [
    'Fruit & vegetables',
    'dates juice mango orange berry blue banana kiwi potato spinach broccoli cucumber carrot pepper cabbage onion garlic bean',
  ],
  ['Sauces, oil & spreads', 'lemon oil olive soy salsa ketchup honey jam'],
  ['Seasonings & extras', 'extras'],
]
const extras = [
  'Smoked paprika',
  'Black pepper',
  'Cayenne',
  'Chilli flakes',
  'Cinnamon',
  'Iodised salt',
  'Decaf espresso (optional)',
]
function stats(w) {
  let days = Array.from({ length: 7 }, (_, i) => ({ k: shift(w, i), ...state.entries[shift(w, i)] })),
    v = days.map((x) => x.weight).filter((x) => x > 0)
  return {
    days,
    count: v.length,
    avg: v.length >= 3 ? v.reduce((a, b) => a + b, 0) / v.length : null,
    waist: days.find((x) => x.waist)?.waist || null,
  }
}
const savings = { berry: 'blue', kiwi: 'banana', thigh: 'breast', pepper: 'carrot' }
