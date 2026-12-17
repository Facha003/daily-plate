// Optional external audit. Supply the Norwegian foods.json from Matvaretabellen.
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  vm = require('node:vm')
const menu = vm.runInNewContext(
  ['menu', 'pantry'].map((f) => fs.readFileSync(__dirname + '/../' + f + '.js', 'utf8')).join('\n') +
    '; DATA',
)
if (!process.argv[2]) throw Error('Specify the path to Matvaretabellen foods.json')
const foods = new Map(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).foods.map((f) => [f.uri, f]))
const fields = [
  'kcal',
  'Protein',
  'Karbo',
  'Fett',
  'Fiber',
  'I',
  'Vit D',
  'Ca',
  'Fe',
  'Folat',
  'Vit B12',
  'Mg',
  'Se',
  'Vit C',
  'K',
  'Zn',
  'Vit A RE',
  'Vit E',
  'Vit B1',
  'Vit B2',
  'NIAEQ',
  'Vit B6',
  'P',
  'Cu',
  'Na',
  'Retinol',
]
// Per 100 g, label transcriptions on 12 Dec 2026. Labels override generic proxies.
// Salt in grams converts to sodium in mg by multiplying by 400. No fibre in plain dairy.
const branded = {
  hotSauce: { kcal: 132, Protein: 2.1, Karbo: 29, Fett: 0.3, Na: 9.7 * 400 },
  // Hatting 201411, 13 Dec 2026. Other micronutrients use the plain white roll proxy.
  bagel: { kcal: 282, Protein: 8.1, Karbo: 55.5, Fett: 2.1, Fiber: 3, Na: 1.2 * 400 },
  skyr: {
    kcal: 58,
    Protein: 11,
    Karbo: 3.5,
    Fett: 0.2,
    Fiber: 0,
    Ca: 110,
    'Vit B2': 0.14,
    'Vit B12': 0.7,
    I: 13.5,
    Na: 0.1 * 400,
  },
  yog: { kcal: 64, Protein: 8.5, Karbo: 3.3, Fett: 2, Fiber: 0, 'Vit B12': 0.4, Na: 0.1 * 400 },
  milk: {
    kcal: 31,
    Protein: 3.5,
    Karbo: 3.1,
    Fett: 0.5,
    Fiber: 0,
    K: 160,
    Ca: 130,
    'Vit D': 0.8,
    'Vit B12': 0.6,
    P: 96,
    I: 17,
    Na: 0.08 * 400,
  },
  milk1: {
    kcal: 35,
    Protein: 3.5,
    Karbo: 3.1,
    Fett: 1,
    Fiber: 0,
    K: 150,
    Ca: 120,
    'Vit B12': 0.48,
    P: 100,
    I: 17,
    Na: 0.08 * 400,
  },
  cream: { kcal: 188, Protein: 2.9, Karbo: 3.7, Fett: 18, Fiber: 0, Na: 0.08 * 400 },
  wrap: { kcal: 280, Protein: 8, Karbo: 47, Fett: 5.5, Fiber: 5.2, Na: 1.2 * 400 },
}
let known = 0,
  missing = 0
const errors = []
for (const k of Object.keys(menu.db)) {
  const source = foods.get(menu.refs[k] || menu.urls[k])
  if (!['skyr', 'cream', 'hotSauce'].includes(k)) assert.ok(source, 'Missing food ' + k)
  const values = Object.fromEntries((source?.constituents || []).map((c) => [c.nutrientId, c.quantity]))
  values.kcal = source?.calories.quantity
  if (values.Cu != null) values.Cu *= 1000
  Object.assign(values, branded[k])
  const actual = [...menu.db[k], ...menu.micros[k], menu.retinol[k]]
  assert.equal(actual.length, fields.length)
  fields.forEach((n, i) => {
    const target = values[n] ?? null
    if (target == null) missing++
    else known++
    if (
      target === null
        ? actual[i] !== null
        : !Number.isFinite(actual[i]) || Math.abs(actual[i] - target) > 1e-9
    )
      errors.push({ food: k, nutrient: n, expected: target, app: actual[i] })
  })
}
console.log({ foods: Object.keys(menu.db).length, known, missing, differences: errors.length })
assert.deepEqual(errors, [])
