'use strict'
// English and Norwegian search hints. The displayed source is the actual selected food, never the alias.
const foodTerm = (s) =>
  searchKey(s)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const foodAliases = {
  thigh: 'chicken thigh|chicken thighs|kyllinglar|larfilet|kyllinglarfilet|larfilet av kylling',
  breast:
    'chicken breast|chicken breasts|breast|breasts|kyllingfilet|kyllingbryst|chicken fillet|chicken|kylling',
  'kylling-filet-kokt': 'cooked chicken|cooked chicken breast|kokt kylling|poached chicken breast',
  'kylling-filet-stekt-uten-fett': 'grilled chicken breast|stekt kyllingfilet',
  white: 'rice|white rice|jasmine rice|white jasmine rice|ris|hvit ris|jasminris',
  rice: 'brown rice|brun ris|fullkornsris|naturris',
  'ris-jasmin-kokt': 'cooked rice|cooked white rice|cooked jasmine rice|kokt ris|kokt jasminris',
  'ris-polert-basmatiris-torr': 'basmati|basmati rice|basmatiris',
  'ris-basmati-kokt': 'cooked basmati rice|kokt basmatiris',
  'pasta-naturell-torr': 'pasta|spaghetti|penne',
  'pasta-naturell-kokt': 'cooked pasta|cooked spaghetti|kokt pasta',
  pasta: 'wholewheat pasta|whole wheat pasta|fullkornspasta',
  oil: 'rapeseed oil|canola oil|rapsolje|oil|olje',
  olive: 'olive oil|extra virgin olive oil|olivenolje',
  sesamolje: 'sesame oil',
  salmon: 'salmon|salmon fillet|laks|laksefilet',
  beef: 'lean beef|lean beef mince|lean ground beef|karbonadedeig',
  'kjottdeig-storfe-13-fett-uten-salt-og-vann-ra': 'ground beef|beef mince|minced beef|kjottdeig',
  steak: 'sirloin steak|sirloin|ytrefilet av storfe',
  oats: 'rolled oats|oatmeal|oats|havregryn',
  egg: 'egg|eggs',
  nut: 'almond|almonds|mandler',
  kiwi: 'kiwi|kiwis',
  banana: 'banana|bananas|banan|bananer',
  skyr: 'skyr|q skyr|q skyr naturell|skyr naturell|plain skyr',
  yog: 'lactose free greek yogurt|lactose free greek yoghurt|laktosefri gresk yoghurt',
  milk: 'lactose free milk|laktosefri melk',
  milkSoy: 'soy milk|fortified soy drink',
  cream: 'lactose free cream|laktosefri matflote',
  soy: 'soy sauce|soya sauce|soyasaus',
  garlic: 'garlic|garlic clove|garlic cloves|hvitlok|hvitloksfedd',
  onion: 'green onion|spring onion|scallion|varlok',
  'lok-gul-norsk-ra': 'onion|onions|yellow onion|lok|gul lok',
  hvitlokspulver: 'garlic powder',
  'pepper-sort': 'pepper|black pepper|sort pepper',
  pepper: 'bell pepper|red pepper|red bell pepper|rod paprika',
  paprikapulver: 'paprika|paprika powder|smoked paprika',
  'salt-bordsalt': 'salt|table salt',
  'salt-bordsalt-jodert': 'iodized salt|iodised salt',
  'sukker-hvitt': 'sugar|sukker|white sugar',
  'sukker-brunt': 'brown sugar',
  'vann-drikkevann': 'water|vann',
  'kanel-malt': 'cinnamon|kanel',
  'hvetemel-siktet': 'wheat flour|plain flour|all purpose flour|flour|hvetemel',
  bakepulver: 'baking powder',
  chilipulver: 'chili powder|chilli powder',
  'chili-rod-ra': 'red chili|red chilli|chilli|chili',
  'ingefaer-malt': 'ground ginger',
  maisstivelse: 'cornstarch|corn starch|cornflour|maizena',
  tomatpure: 'tomato paste|tomato puree',
  'avokado-ra': 'avocado|avokado',
  'tomat-norsk-ra': 'tomato|tomatoes|tomat|tomater',
  'tomat-hermetisk': 'canned tomatoes|tinned tomatoes',
  'spinat-ra': 'spinach|fresh spinach|spinat',
  spinach: 'frozen spinach|fryst spinat',
  blue: 'frozen blueberries',
  berry: 'frozen raspberries',
  'jordbaer-ra': 'strawberries|strawberry|jordbaer',
  'klementin-ra': 'clementine|clementines|klementin',
  'sjampinjong-champignon-ra': 'mushroom|mushrooms|sjampinjong',
  'mais-hermetisk': 'canned corn|sweetcorn',
  carrot: 'carrots|carrot|gulrot|gulrotter',
  cucumber: 'cucumber|agurk',
  potato: 'potato|potatoes|potet|poteter',
  cabbage: 'cabbage|hodekal',
  'lime-ra': 'lime',
  'sitron-ra': 'lemon|sitron',
  lemon: 'lemon juice|sitronsaft',
  honey: 'honey|honning',
  orange: 'orange|oranges|appelsin',
  mango: 'mango',
  peanut: 'peanut butter|peanottsmor',
  corn: 'corn flakes|cornflakes',
  bread: 'wholegrain bread|grovt brod',
  wrap: 'wholewheat wrap|whole wheat tortilla|wholewheat tortillas',
  ketchup: 'ketchup',
  salsa: 'salsa|taco sauce',
  jam: 'strawberry jam',
  broccoli: 'broccoli|brokkoli',
  choc: 'dark chocolate',
  cakes: 'rice cake|rice cakes|riskaker',
}
const aliasMap = new Map(
  Object.entries(foodAliases).flatMap(([k, t]) => t.split('|').map((w) => [w, k])),
)
function foodQuery(s) {
  const term = foodTerm(s)
    .replace(/\b(?:chicken breast fillets?|chicken breasts? fillets?)\b/g, 'chicken breast')
    .replace(
      /\b(?:medium|large|small|pieces of|clove of|roughly|ground black|dried|shredded)\b/g,
      (w) => (w === 'ground black' ? 'black' : w === 'dried' ? 'dried' : ' '),
    )
    .replace(
      /\b(raw|uncooked|dry|torr|ra|uncooked weight|halal|skinless|boneless|peeled|chopped|diced|minced garlic(?=$)|sliced|finely|freshly|crushed|freshly ground|fedd|cloves? of|of|to taste|uten skinn|uten bein|ripe)\b/g,
      (w) => (w === 'minced garlic' ? 'garlic' : ' '),
    )
    .replace(/\s+/g, ' ')
    .trim()
  return term.replace(/^(.+) (cooked|kokt)$/, '$2 $1')
}
const aliasesFor = (k) => (Object.hasOwn(foodAliases, k) ? foodAliases[k] : '')
function searchFoods(s, limit = 18) {
  const t = foodTerm(s),
    q = foodQuery(s) || t,
    alias = aliasMap.get(q)
  const saved = Object.keys(state.foods).reverse().map(productFor)
  const base = [...fixedFoods].filter((k) => k !== 'oldBagel' && !pantryKeys.has(k)).map(importProduct)
  if (!q) return saved.slice(0, limit)
  const terms = q.split(' ')
  const matches = []
  for (const f of [...saved, ...base, ...mtList]) {
    if (f.source === 'mt' && f.key && f.text) continue
    const key = f.key || f.ref
    const name = foodTerm(f.name),
      hay = f.text || foodTerm(f.name + ' ' + (norsk[key] || '') + ' ' + aliasesFor(key))
    const rank =
      f.ref === t && t
        ? 0
        : name === t
          ? 1
          : key === alias
            ? 2
            : name === q
              ? 3
              : hay.startsWith(q + ' ')
                ? 4
                : terms.every((w) => hay.includes(w))
                  ? 5
                  : 99
    if (rank < 99) matches.push({ rank, f })
  }
  return matches
    .sort((a, b) => a.rank - b.rank || a.f.name.length - b.f.name.length)
    .slice(0, limit)
    .map((x) => x.f)
}
const meatTerm =
  /chicken|turkey|beef|lamb|meat|duck|sausage|burger patty|salami|veal|steak|kylling|kalkun|storfe|kjott|lam|biff|polse|leverpostei|leverpate|kebab|pepperoni|chorizo|medister|ribbe\b|okse|\bsau(eskrott|ekjott)?\b|hjort|elg|reinsdyr|andekjott|kalv|halal|poultry|gelatin|broth|chicken stock/
const milkTerm =
  /yog[h]?urt|yoghurt|skyr|milk|cream|cheese|butter|dairy|whey|melk|mjolk|flote|ost\b|romme|smor|kefir|myse|kvarg/
const avoidTerm =
  /\b(pork|pancetta|baconpostei|svinekjott|spekk|svin\w*|grise\w*|speke?skinke|lard|prosciutto|bacon\w*|ham|\w*skinke|flesk\w*|vin|rodvin|hvitvin|dessertvin|portvin|rosevin|wine|vodka|rum|ol|pils|likor|gin|cognac|beer|brandy|alcohol|alkohol|brennevin|whisk[e]?y)\b/
function foodFlags(s) {
  const t = foodTerm(s).replace(
    /\b(peanut butter|peanottsmor|cocoa butter|apple cider vinegar|rice wine vinegar|wine vinegar|eggplant|alcohol free|butter beans|butternut|coconut milk|coconut cream|soy milk|almond milk|oat milk|soyabasert drikke|kokosmelk|melkefri|dairy free|havremelk|soyamelk)\b/g,
    '',
  )
  return {
    meat: meatTerm.test(t),
    dairy: milkTerm.test(t),
    reject: avoidTerm.test(t),
    free: /lactose free|laktosefri|skyr/.test(t),
  }
}
function dietaryIdea(s) {
  const t = foodTerm(s),
    a = foodFlags(s)
  if (a.reject) return /wine|vin|alcohol|beer|vodka|whisk/.test(t) ? 'vann-drikkevann' : 'thigh'
  if (a.dairy && !a.free)
    return /butter|smor/.test(t)
      ? 'olive'
      : /cream|flote|romme/.test(t)
        ? 'cream'
        : /milk|melk/.test(t)
          ? 'milk'
          : 'skyr'
}
function autoFood(s) {
  if (dietaryIdea(s)) return
  const q = foodQuery(s),
    a = aliasMap.get(q),
    f = searchFoods(s, 1)[0]
  if (
    f &&
    ((a && (f.key === a || f.ref === a)) || [q, foodTerm(s)].includes(foodTerm(f.name)) || f.ref === q)
  )
    return f
}
function ingredientRow(raw) {
  let text = cleanFoodText(raw)
    .replace(/^[•*–-]+\s*/, '')
    .replace(/(\d),(\d)/g, '$1.$2')
  const vague = /drizzle|pinch|splash|handful|dash|klype|dæsj|neve/i.exec(text)?.[0] || ''
  text = text
    .replace(/^(?:a |en |ett? )?(drizzle|pinch|splash|handful|dash|klype|dæsj|neve)\s+(of |med )?/i, '')
    .replace(/(\d)([½¼¾])/g, (_, n, f) => String(Number(n) + { '½': 0.5, '¼': 0.25, '¾': 0.75 }[f]))
    .replace(/[½¼¾]/g, (v) => ({ '½': '0.5', '¼': '0.25', '¾': '0.75' })[v])
  const amount =
    /(\d+\s+)?(\d+(?:\.\d+)?(?:\/\d+)?)\s*(kilograms?|kg|grams?|grammer|g|gr|ml|dl|litres?|liters?|l|tbsp|tbs|tablespoons?|tsp|teaspoons?|ts|ss|cups?|oz|lbs?|stk|pieces?|cloves?|slices?|fedd)\b/i.exec(
      text,
    ) || /^(\d+\s+)?(\d+(?:\.\d+)?(?:\/\d+)?)\s*()(?=\s|[a-zæøå]|$)/i.exec(text)
  let count = 1,
    unit = '',
    estimated = true
  if (amount) {
    const [num, den = 1] = amount[2].split('/').map(Number)
    count = num / den + Number(amount[1] || 0)
    unit = amount[3].toLowerCase()
    text = text
      .replace(amount[0], ' ')
      .replace(/^[\s,:x-]+|[\s,:-]+$/g, '')
      .replace(/^of /i, '')
  }
  if (/^(kg|kilograms?|g|gr|grammer|grams?|oz|lbs?)$/.test(unit))
    text = text
      .replace(/\(\s*\)/g, '')
      .replace(/^\d+\s+(?=[a-z])/i, '')
      .replace(/[-–:]\s*$/, '')
      .trim()
  const s = text.replace(/^(a|an|one|en|et)\s+/i, '').trim(),
    f = autoFood(s),
    t = foodTerm(s),
    key = f?.key || f?.ref
  const piece = {
    egg: 55,
    breast: 165,
    thigh: 130,
    banana: 120,
    kiwi: 80,
    garlic: 5,
    'lok-gul-norsk-ra': 100,
    pepper: 130,
    carrot: 70,
    orange: 140,
    potato: 150,
    wrap: 40,
    bread: 35,
    lemon: 10,
    salmon: 150,
  }[key]
  let g
  if (/^(kg|kilograms?|g|gr|grammer|grams?|oz|lbs?)$/.test(unit)) {
    g =
      count *
      (unit.startsWith('k') ? 1000 : unit === 'oz' ? 28.3495 : unit.startsWith('lb') ? 453.592 : 1)
    estimated = false
  } else if (/^(ml|dl|l|litres?|liters?)$/.test(unit))
    g = count * (unit === 'ml' ? 1 : unit === 'dl' ? 100 : 1000) * (/oil|olje/.test(t) ? 0.92 : 1)
  else if (/^(tsp|teaspoons?|ts|ss|tbs|tbsp|tablespoons?|cups?)$/.test(unit))
    g =
      count *
      (/cups?/.test(unit) ? 240 : /tsp|teaspoon|^ts$/.test(unit) ? 5 : 15) *
      (/oil|olje/.test(t)
        ? 0.92
        : /honey|honning/.test(t)
          ? 1.4
          : /flour|mel|oats|havre/.test(t)
            ? 0.5
            : 1)
  else if (vague) g = /pinch|klype/i.test(vague) ? 0.5 : /handful|neve/i.test(vague) ? 30 : 5
  else
    g =
      count *
      (piece ||
        (/salt|pepper|spice|paprikapulver|kanel|cinnamon/.test(t)
          ? 1
          : /oil|olje/.test(t)
            ? 5
            : /sauce|saus|honning|honey/.test(t)
              ? 15
              : /rice|ris|pasta/.test(t)
                ? 75
                : 100))
  return {
    raw: cleanFoodText(raw),
    query: s,
    food: f,
    grams: Math.round(g * 10) / 10,
    estimated,
    ambiguous:
      /^(rice|ris|pasta|white rice|jasminris|jasmine rice|chicken|kylling|spaghetti|oil|olje|paprika|beef|kjottdeig|chicken thigh[s]?)$/.test(
        t,
      ) || /(\d\s*[-–x×]\s*\d|with skin|bone in|med skinn|med bein)/i.test(raw),
  }
}
function parseRecipe(input) {
  const text = input.trim().replace(/\r/g, '')
  const count = text.match(
    /(?:serves|servings|portions|porsjoner|makes)\s*[:=-]?\s*(\d+)|(\d+)\s*(?:servings|portions|porsjoner)/i,
  )
  const time = text.match(/(\d+)\s*(?:min(?:utes|utter)?\b)/i)
  const rows = [],
    steps = []
  let title = '',
    method = false,
    started = false
  const lines = text
    .replace(
      /(?:^|\s)(instructions|directions|method|steps|fremgangsmåte|slik gjør du)\s*[:：]/gi,
      '\n$1:\n',
    )
    .replace(/(?:^|\s)(ingredients|ingredienser)\s*[:：]/gi, '\n$1:\n')
    .split('\n')
  for (let raw of lines) {
    let t = cleanFoodText(raw)
      .replace(/#\S+/g, '')
      .replace(/^[^\p{L}\d½¼¾]+/u, '')
      .trim()
    if (!t) continue
    if (!started && !title && !rows.length && /\d+\s*(?:portions?|servings?|porsjoner)/i.test(t)) {
      const plain = t
        .replace(/\(?\s*\d+\s*(?:portions?|servings?|porsjoner)\s*\)?/i, '')
        .replace(/[–|,:-]+\s*$/, '')
        .trim()
      if (plain && !/\d/.test(plain)) title = plain
      if (!plain || title) continue
    }
    if (/^(method|instructions|steps|directions|preparation|slik gjør du|fremgangsmåte):?$/i.test(t)) {
      method = true
      continue
    }
    if (/^(ingredients|ingredienser|for the sauce|for the marinade|sauce|marinade):?$/i.test(t)) {
      started = true
      continue
    }
    if (
      method ||
      /^(?:\d+[.)](?!\d)\s*|cook |bake |fry |mix |blend |add |preheat |heat |stir |chop |serve |boil |combine |marinate |slice |kok |stek |bland |ha i |kutt |varm )/i.test(
        t,
      )
    ) {
      method = true
      steps.push(t.replace(/^\d+[.)](?!\d)\s*/, ''))
      continue
    }
    if (
      /^(?:(?:prep|cook|total) time|time|serves|servings|portions|porsjoner|makes|\d+\s*(?:minutes|min\b|servings|porsjoner|portions|kcal|calories)|nutrition|macros|calories)\b/i.test(
        t,
      )
    )
      continue
    if (
      !started &&
      !title &&
      !rows.length &&
      !/\d|[½¼¾,;]|drizzle|pinch|splash|handful/i.test(t) &&
      !autoFood(t) &&
      !dietaryIdea(t) &&
      lines.length > 1 &&
      (/ingredients|ingredienser/i.test(lines[1]) ||
        (!searchFoods(t, 1).length && t.split(/\s+/).length >= 2))
    ) {
      title = t
      continue
    }
    for (const group of t.split(/;|\s+•\s*|,(?!\d)|\s+\+\s+/i)) {
      const chunks = /^\s*\d+(?:[.,]\d+)?\s*(?:kg|g|ml)\b/i.test(group)
        ? group.split(/\s+(?=\d+(?:[.,]\d+)?\s*(?:kg|g|ml)\s+\p{L})/iu)
        : [group]
      for (const line of chunks) {
        if (line.trim()) rows.push(ingredientRow(line))
      }
    }
  }
  return {
    title: title.slice(0, 90),
    kind: 'Dinner',
    count: Number(count?.[1] || count?.[2] || 1),
    minutes: Number(time?.[1] || 20),
    rows,
    steps: steps.join('\n'),
    text,
  }
}

// Source adapters preserve missing values. Normalize mass units before calculating any serving.
function reported(v) {
  return v != null && String(v).trim() !== '' && cleanValue(Number(v)) ? Number(v) : null
}
function scaledNutrient(v, factor = 1) {
  const n = reported(v)
  return n == null ? null : Number((n * factor).toFixed(8))
}
const offFields = [
  'energy-kcal',
  'proteins',
  'carbohydrates',
  'fat',
  'fiber',
  'iodine',
  'vitamin-d',
  'calcium',
  'iron',
  'folates',
  'vitamin-b12',
  'magnesium',
  'selenium',
  'vitamin-c',
  'potassium',
  'zinc',
  'vitamin-a',
  'vitamin-e',
  'vitamin-b1',
  'vitamin-b2',
  'niacin-equivalents',
  'vitamin-b6',
  'phosphorus',
  'copper',
  'sodium',
  'retinol',
]
function fromOFF(p) {
  if (!p?.code || !p.nutriments || !/^\d{4,18}$/.test(p.code)) return null
  const name = cleanFoodText(
      [p.product_name || p.product_name_no || p.generic_name, p.brands].filter(Boolean).join(' · '),
    )
      .slice(0, 165)
      .trim(),
    a = p.nutriments
  if (!name) return null
  const n = offFields.map((key, i) =>
    scaledNutrient(a[key + '_100g'], i < 5 ? 1 : ingredientUnits[i] === 'µg' ? 1e6 : 1000),
  )
  if (n[24] === null) n[24] = scaledNutrient(a.salt_100g, 400)
  if (n[0] === null) n[0] = scaledNutrient(a['energy-kj_100g'], 1 / 4.184)
  const extra = Object.keys(a)
    .filter(
      (k) =>
        k.endsWith('_100g') &&
        !offFields.includes(k.slice(0, -5)) &&
        /^(vitamin-|biotin|beta-carotene|chloride|chromium|fluoride|folic-acid|manganese|molybdenum|pantothenic-acid|silica|sulphur|choline|phylloquinone|zinc)/.test(
          k,
        ) &&
        reported(a[k]) != null,
    )
    .map((k) => [
      cleanFoodText(k.slice(0, -5).replaceAll('-', ' ')).slice(0, 90),
      scaledNutrient(a[k], 1e6),
      'µg',
    ])
  const flags = foodFlags(name + ' ' + (p.ingredients_text || '') + ' ' + (p.allergens || ''))
  const volume =
    /\b\d*\s*(?:ml|cl|l)\b/i.test(p.quantity || '') || /ml/i.test(p.nutrition_data_per || '')
  return { source: 'off', name, ref: String(p.code), n, extra, ...flags, volume }
}
const usFields = [
  1008,
  1003,
  1005,
  1004,
  1079,
  1100,
  1114,
  1087,
  1089,
  1177,
  1178,
  1090,
  1103,
  1162,
  1092,
  1095,
  null,
  1109,
  1165,
  1166,
  null,
  1175,
  1091,
  1098,
  1093,
  1105,
]
function fromUS(p) {
  if (!p?.fdcId || !p.description || !Array.isArray(p.foodNutrients)) return null
  const name = cleanFoodText(p.description).slice(0, 165).trim()
  const byId = new Map(p.foodNutrients.map((x) => [x.nutrientId, x]))
  const read = (id, u) => {
    const row = byId.get(id)
    if (!row) return null
    const from = String(row.unitName).toLowerCase().replace(/[μµ]/g, 'u'),
      to = u.replace('µ', 'u')
    if (from === to) return reported(row.value)
    const factors = { g: 1, mg: 1e3, ug: 1e6 }
    if (factors[from] && factors[to]) return scaledNutrient(row.value, factors[to] / factors[from])
    return null
  }
  const n = usFields.map((id, i) => read(id, ingredientUnits[i]))
  n[0] ??= read(2048, 'kcal') ?? read(2047, 'kcal')
  const extra = p.foodNutrients
    .filter(
      (x) =>
        !usFields.includes(x.nutrientId) &&
        reported(x.value) != null &&
        /^(vitamin|fol|pantothenic|niacin|retinol|carotene|biotin|fluoride|manganese|choline|betaine|lycopene|cryptoxanthin|lutein|tocopherol|chromium|molybdenum|chloride)/i.test(
          x.nutrientName,
        ) &&
        x.unitName,
    )
    .map((x) => [
      cleanFoodText(x.nutrientName).slice(0, 110).trim(),
      reported(x.value),
      x.unitName.toLowerCase().replace(/^ug$/, 'µg'),
    ])
  // US carb by difference includes dietary fibre. Keep the source total available for inspection.
  if (n[2] != null && n[4] != null && n[2] >= n[4]) {
    extra.push(['Total carbohydrate incl. fibre', n[2], 'g'])
    n[2] = Number((n[2] - n[4]).toFixed(6))
  }
  return { source: 'us', name, ref: String(p.fdcId), n, extra, ...foodFlags(name) }
}
async function remoteFoods(source, query) {
  const q = query.trim(),
    barcode = /^\d{4,18}$/.test(q)
  if (!q) throw Error('Enter a product name or barcode.')
  const fields =
    'code,product_name,product_name_no,brands,ingredients_text,allergens,quantity,nutrition_data_per,nutriments'
  const off = 'https://world.openfoodfacts.org/'
  const url =
    source === 'us'
      ? 'https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&pageSize=12&dataType=Foundation,SR%20Legacy&query=' +
        encodeURIComponent(q)
      : off +
        (barcode
          ? 'api/v2/product/' + q + '.json?'
          : 'cgi/search.pl?action=process&json=1&page_size=12&search_terms=' +
            encodeURIComponent(q) +
            '&') +
        'fields=' +
        fields +
        '&app_name=DailyPlate'
  const ctrl = new AbortController(),
    timer = setTimeout(() => ctrl.abort(), 12000)
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (r.status === 404) return []
    if (!r.ok)
      throw Error(
        r.status === 429
          ? 'Search limit reached. Try again later or enter the label.'
          : 'Lookup unavailable. Try the next source or enter the label.',
      )
    const out = await r.json()
    return (
      source === 'us'
        ? (out.foods || []).map(fromUS)
        : (barcode ? [out.product] : out.products || []).map(fromOFF)
    ).filter(Boolean)
  } finally {
    clearTimeout(timer)
  }
}
function productIssues(f) {
  if (!f) return 'Not found'
  const a = foodFlags(f.name)
  if (a.reject || f.reject) return 'Check ingredients · choose a halal alternative'
  if (f.volume) return 'Values may be per 100 ml. Use a label per 100 g.'
  if (!supportedRecord(f) || f.n[0] > 1000 || f.n.slice(1, 5).some((v) => v > 100))
    return 'Incomplete macros · check the label'
  return ''
}
function rememberFood(f) {
  if (f.key) return f.key
  const flags = foodFlags(f.name)
  const data = validProduct({ ...f, dairy: !!(flags.dairy || f.dairy), meat: !!(flags.meat || f.meat) })
  const key = Object.keys(state.foods).find(
    (k) => JSON.stringify(state.foods[k]) === JSON.stringify(data),
  )
  if (key) return key
  const id = importKey('u')
  state.foods[id] = data
  return id
}
function singleServing(rows, count) {
  const q = new Map()
  for (const r of rows) {
    const key = r.food.key || r.food.source + '/' + r.food.ref
    const p = q.get(key) || { food: r.food, grams: 0, estimated: false }
    p.grams += r.grams
    p.estimated ||= r.estimated
    q.set(key, p)
  }
  return [...q.values()].map((r) => ({ ...r, grams: Math.round((r.grams * 10) / count) / 10 }))
}
function importedTotals(parts) {
  return ingredientFields.map((_, i) => {
    let total = 0,
      missing = false
    for (const { food, grams } of parts)
      if (food?.n[i] != null && Number.isFinite(grams)) total += (food.n[i] * grams) / 100
      else missing = true
    return { total, missing }
  })
}
