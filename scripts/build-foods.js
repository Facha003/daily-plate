// node scripts/build-foods.js /path/to/foods.json
// Source: Matvaretabellen, https://www.matvaretabellen.no/api/nb/foods.json
const fs = require('node:fs')
const fields = [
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
  'Vit A',
  'B-karo',
  'Niacin',
  'Kolest',
]
const rows = JSON.parse(fs.readFileSync(process.argv[2])).foods.map((f) => {
  const values = Object.fromEntries(f.constituents.map((x) => [x.nutrientId, x.quantity]))
  if (values.Cu != null) values.Cu = Math.round(values.Cu * 1e6) / 1000
  const n = [f.calories.quantity, ...fields.map((k) => values[k] ?? null)]
  if (!n.slice(1, 5).every(Number.isFinite)) throw Error(f.uri)
  return [f.foodName, f.uri.replace('https://www.matvaretabellen.no/', '').replace(/\/$/, ''), n]
})
fs.writeFileSync('foods-nb.json', JSON.stringify(rows) + '\n')
console.log(rows.length)
