'use strict'
// Keep released recipe roles stable for old swaps and backups. Extras are
// measured seasonings or new components included in all downstream totals.
const kitchenDefaults = {
  b4: { oil: 'butter' },
  b6: { oil: 'butter' },
  b16: { oil: 'butter', peanut: 'none' },
  s2: { milk: 'none' },
  d4: { yog: 'cream' },
  d11: { yog: 'cream' },
  d16: { breast: 'thigh' },
  b9: { breast: 'thigh' },
}
function kitchenMeal(id, opts, heat) {
  const dish = cookbook[id],
    base = DATA.r[id],
    amounts = Object.assign({}, ...Object.values(dish.groups))
  const weights = {},
    garnish = {}
  for (const role of Object.keys(base)) weights[role] = heatWeight(role, amounts[role], heat)
  const m = composeBase(id, {
    ...opts,
    weights,
    plannedDefaults: kitchenDefaults[id],
    hotSauce: id === 'l21',
  })
  for (const [k, v] of Object.entries(amounts))
    if (!Object.hasOwn(base, k)) garnish[k] = scaledGrams(heatWeight(k, v, heat), m.size?.pct)
  addQty(m.q, garnish)
  if (id === 's1' && !m.q.egg)
    for (const k in garnish) {
      delete m.q[k]
      delete garnish[k]
    }
  if (id === 's16' && m.map.nut === 'none') m.name = m.name.replace(' almond', '')
  if (id === 's17' && m.map.cucumber !== 'cucumber')
    m.name = 'Egg salad toast with ' + word(m.map.cucumber)
  if (id === 's1') m.name = m.q.egg ? 'Chilli lime eggs and fruit' : 'Fruit with chilled yoghurt'
  if (id === 's3') m.name = 'Fruit crunch with cinnamon milk'
  if (id === 'b3' && !m.q.egg) m.name = m.q.bread ? 'Cinnamon fruit toast' : 'Cinnamon oat crunch'
  m.cookbook = true
  m.v = calculate(m.q)
  m.price = cost(m.q)
  if (id === 'b16' && !m.q.peanut) m.name = 'Caramelised banana French toast'
  if (id === 'l10' && !m.q.peanut) m.name = m.name.replace(/peanut/i, 'almond')
  if (id === 'b14' && m.q.yog) m.name = 'Menemen with garlic yoghurt'
  if (id === 's2' && m.map.kiwi === 'banana') m.name = 'Banana crunch pot'
  if (id === 'd14' && !m.q.pepper) m.name = 'Roast ' + word(m.map.pepper) + ' and beef rice bake'
  m.flavour = {
    title: id === 's1' && !m.q.egg ? 'Chilled fruit bowl' : dish.title,
    heat,
    garnish,
    originalWeights: base,
    integrated: false,
  }
  return m
}
function kitchenMinutes(m) {
  if (m.id === 'b2' && m.q.oats) return Infinity
  if (m.id === 's1' && !m.q.egg) return 3
  if (m.id === 'b3' && !m.q.egg) return 10
  if (m.id === 's6' && m.q.oats) return 7
  let mins = cookbook[m.id].minutes
  if (m.q.cookedRice) mins = Math.max(12, mins - (m.id === 'l7' ? 15 : 5))
  if (m.q.cookedThigh || m.q.cookedBreast) mins = Math.max(7, mins - 4)
  if (m.q.rice) mins = Math.max(mins, 40)
  if ((m.size?.pct || 100) > 125 && (m.q.thigh || m.q.breast || m.q.beef || m.q.salmon)) mins += 8
  return mins
}
function ingredientSections(m) {
  const personal = state.imports[m.id]?.origin
  const dish = cookbook[personal?.id || m.id]
  if (m.id === 'plate' && m.flavour) {
    const groups = {
      Base: ['rice'],
      Protein: ['thigh', 'paprika', 'salt', 'oil'],
      Vegetables: ['cabbage', 'pepper', 'garlic'],
      Finish: ['salsa', 'cayenne', 'parsley', 'vinegar'],
    }
    return Object.entries(groups).map(([name, roles]) => [
      name,
      roles.map((role) => ({
        role,
        k: m.map[role] || role,
        g: m.parts[role] ?? m.flavour.garnish[role],
      })),
    ])
  }
  if (!m.cookbook && !personal) return [['', Object.entries(m.q).map(([k, g]) => ({ k, g }))]]
  const grouped = new Map()
  const put = (name, row) => {
    if (!grouped.has(name)) grouped.set(name, [])
    grouped.get(name).push(row)
  }
  if (m.cookbook) {
    for (const [name, group] of Object.entries(dish.groups))
      for (const role in group) {
        const k = m.map[role] || role
        const g = m.parts[role] ?? m.flavour.garnish[role]
        if (k === 'none' || g)
          put(m.id === 's1' && !m.q.egg && name === 'Eggs' ? 'Cold bowl' : name, { role, k, g })
      }
  } else {
    const namesByRole = {}
    for (const [name, group] of Object.entries(dish?.groups || {}))
      for (const k in group) {
        namesByRole[k] = name
        const swap = personal.swaps?.[k] || kitchenDefaults[personal.id]?.[k]
        if (swap) namesByRole[swap] = name
      }
    const find = (k) =>
      namesByRole[k] ||
      namesByRole[pantryEquivalent(k)] ||
      namesByRole[state.foods[k]?.ref] ||
      namesByRole[
        { skyr: 'yog', white: 'rice', cookedRice: 'white', thigh: 'breast', breast: 'thigh' }[k]
      ]
    for (const [role, g] of Object.entries(m.parts)) {
      const k = m.map[role]
      put(find(role) || find(k) || 'Your additions', { role, k, g })
    }
    for (const [k, g] of Object.entries(m.flavour?.garnish || {})) put(find(k) || 'Seasoning', { k, g })
  }
  return [...grouped].filter(([, items]) => items.length)
}
function kitchenRows(m, locked) {
  return ingredientSections(m)
    .map(([name, items]) => {
      if (locked && !items.some((x) => x.g)) return ''
      const rows = items
        .map(({ role, k, g }) => {
          const omitted = k === 'none'
          const swap = !locked && role && Object.hasOwn(m.map, role) && options(m.id, role).length
          if (omitted && !swap) return ''
          const title = label(omitted ? role : k)
          const action = swap ? icon('ArrowLeftRight', 'alt:' + role, 'Swap ' + title, 'miniSwap') : ''
          if (omitted)
            return `<div class="ingLine kitchenOmit"><span class="grow">${esc(title)} · optional</span>${action}</div>`
          const count = k === 'egg' && g % 55 === 0 ? ` · ${g / 55} egg${g === 55 ? '' : 's'}` : ''
          return `<div class="ingLine"><button class="item ingredient" data-a="mark" aria-pressed="false">${tick(false)}<span class="grow">${ingredientName(k, title)}${count}</span><strong>${g} g</strong></button>${action}</div>`
        })
        .join('')
      return rows ? `<section class="cookPart"><h4>${esc(name)}</h4>${rows}</section>` : ''
    })
    .join('')
}
// Look at the foods actually saved on this device. Advice is separate from
// the author's instructions. No missing item is put back into a personal copy.
function personalTips(m) {
  const r = state.imports[m.id],
    id = r.origin.id
  const q = personalFoods(m)
  const tips = [],
    dairy = (q.yog || 0) + (q.skyr || 0)
  const text = r.steps.join(' ')
  const expected = {
    spinach: /spinach/i,
    peanut: /peanut butter/i,
    egg: /\beggs?\b/i,
    garlic: /\bgarlic(?! powder)/i,
    soy: /soy sauce/i,
    banana: /banana/i,
    butter: /\bbutter\b/i,
    lemon: /lemon/i,
    kiwi: /kiwi/i,
    pepper: /bell pepper/i,
  }
  const absent = Object.entries(expected)
    .filter(([k, re]) => !q[k] && re.test(text) && !(k === 'butter' && q.peanut))
    .map(([k]) => word(k))
  if (absent.length)
    tips.push(
      'Your saved steps mention ' +
        absent.join(', ') +
        '. Skip those parts and use the foods listed below.',
    )
  if (!dairy && /skyr|yogh?urt/i.test(text))
    tips.push('Your version omits the cold dairy. Skip any yoghurt topping in the saved method.')
  if (q.cookedRice) tips.push(riceSafety)
  if (q.cookedThigh || q.cookedBreast)
    tips.push('The chicken is already cooked. Warm it once to 74°C near the end to avoid drying it out.')
  if (q.egg && q.bread && ['b6', 'b16', 's8'].includes(id)) {
    const dip = Math.min(q.milk || q.milk1 || 0, Math.round(q.bread * 0.55))
    if (dip > 0)
      tips.push(
        'Whisk ' +
          dip +
          ' g milk into the egg for the dip. Keep any remaining milk to drink separately.',
      )
  }
  if (
    q.bread &&
    q.egg &&
    /toast|custard|soak/i.test(r.name + ' ' + r.steps.join(' ')) &&
    (q.banana || q.berry || q.cinnamon)
  ) {
    tips.push(
      'Dry the bread briefly in a toaster. Dip each face for 3–5 seconds and drain on a rack. Cook in a medium-low pan for 2–3 minutes per side, to 71°C in the centre.',
    )
    if (dairy)
      tips.push(
        'Keep the ' +
          flavourRound(dairy) +
          ' g cold dairy beside the toast. Dip a cut corner just before each bite.',
      )
  } else if (q.pasta || q.penne) {
    tips.push(
      'Reserve ' +
        flavourRound((q.pasta || q.penne) * 0.8) +
        ' g starchy water before draining. Toss in small splashes until the sauce clings.' +
        (dairy ? ' Temper the cold dairy with a splash of warm water and fold it in off the heat.' : ''),
    )
  } else if (q.oats && dairy) {
    tips.push(
      q.oats > 0.32 * dairy
        ? 'This ratio can turn pasty. Keep half the oats dry, toast them on medium for 3–4 minutes and add at the table.'
        : 'Toast the oats until nutty and let them cool before layering with the cold dairy.',
    )
  } else if (q.wrap || q.bun || q.pita || q.bread)
    tips.push(
      'Toast the cut surfaces in a dry pan. Drain the filling, then assemble right before eating.',
    )
  if (q.breast || q.thigh) {
    const meat = q.breast || q.thigh
    tips.push(
      (meat > 220 ? 'Brown in two batches. ' : '') +
        (q.breast
          ? 'Flatten the breast to an even thickness. Check early and remove at 74°C.'
          : 'Pat the thigh dry. Let one side brown before turning and check the thickest part reaches 74°C.'),
    )
  } else if (q.salmon)
    tips.push(
      'Pat the salmon dry and sear the presentation side first. Cook to 63°C. Spoon any glaze on just before serving.',
    )
  else if (q.beef)
    tips.push('Let the mince form a crust for 90 seconds before breaking it up. Cook to 71°C.')
  if (q.spinach)
    tips.push('Cook frozen spinach according to the pack and press it dry before mixing it in.')
  if (q.berry || q.blue)
    tips.push(
      'Boil imported frozen berries for at least 1 minute. Reduce until thick and cool before serving.' +
        (q.lemon && dairy
          ? ' Add lemon gradually only after tasting the dairy and berries together.'
          : ''),
    )
  if ((q.soy && q.salt) || (q.stock && q.salt))
    tips.push(
      'Hold back the measured salt until the sauce is reduced. Taste the cooked dish before adding it.',
    )
  if (dairy && q.kiwi)
    tips.push('Fold in the kiwi immediately before serving so the dairy stays fresh-tasting.')
  if (q.egg && !tips.length)
    tips.push(
      'Cook eggs gently over low heat until set. For mixed egg dishes aim for 71°C in the centre.',
    )
  if (
    q.egg &&
    ['b9', 'b14'].includes(id) &&
    (q.pepper || 0) + (q.spinach || 0) + (q.thigh || 0) + (q.breast || 0) + (q.yellow || 0) > q.egg
  )
    tips.push(
      'The filling outweighs the egg. Reduce vegetable juices until the pan is dry.' +
        (id === 'b9' ? ' Fold only a narrow strip inside and serve the rest alongside.' : ''),
    )
  if (q.corn && (q.thigh || q.breast))
    tips.push(
      'Press crushed flakes onto a thin coating. Cook in one layer at 190°C. Check the centre from 10 minutes. Keep sauce on the side.',
    )
  if ((q.honey || q.jam) && (q.soy || q.hotSauce) && !q.corn)
    tips.push(
      'Reduce the sweet sauce over medium-low heat in the empty pan. Stop when bubbles turn glossy and coat the cooked food off the heat.',
    )
  if ((q.thigh || q.breast || q.salmon || q.beef) && dairy && !q.pasta && !q.penne)
    tips.push(
      'Set aside the dipping portion in a clean cup before touching raw food. Add at the table to protect the browned edges.',
    )
  if (q.banana && q.egg && q.oats && !q.bread)
    tips.push(
      'Grind oats first. Rest the batter for 4 minutes. Keep pancakes small and use medium-low heat until the centre sets at 71°C.',
    )
  if (q.banana && q.corn && !q.egg)
    tips.push('Mash half the banana into the base. Keep the flakes dry until the last moment.')
  if (q.cocoa && (q.milk || q.milkSoy || q.milk1))
    tips.push(
      'Dissolve cocoa in a little warm milk first. Whisk until the dark paste is smooth before adding the cold ingredients.',
    )
  if (q.salt && q.salt > 0.012 * Object.values(q).reduce((a, b) => a + b, 0))
    tips.unshift(
      'This is a high proportion of salt. Reserve most of it, taste the fully cooked food first and adjust the amount in Customise recipe.',
    )
  if (q.dates)
    tips.push('Remove the stones before weighing the fruit. Keep the pre-training portion separate.')
  if (q.bagel)
    tips.push('Split and toast the cut faces for 2–3 minutes. Cool them open to keep the edges crisp.')
  if (q.cakes && q.jam)
    tips.push(
      'Keep the cakes wrapped until serving. Spread jam thinly and press on the fruit at the last moment.',
    )
  if (q.mango && (q.milk || q.milkSoy))
    tips.push(
      'Blend ripe fruit smooth first, then pulse briefly with the cold drink to keep a creamy texture.',
    )
  if (!tips.length)
    tips.push(
      'Prepare the ingredients in the groups below. Use your saved amounts for this serving and taste before adding any final seasoning.',
    )
  return tips
}
function cookTip(m) {
  if (m.id === 's1' && !m.q.egg) return 'Let the fruit sweeten the dairy and serve the milk on the side.'
  if (m.id === 'b4' && !m.q.garlic)
    return 'A warm red pepper drizzle gives contrast to the cold base. Stop heating as soon as the pepper foams.'
  if (m.id === 'b16' && !m.q.butter)
    return 'Brown the banana on its cut face. Serve the cold side separately to keep the toast crisp.'
  if (m.id === 'b3' && (!m.q.egg || m.q.bread))
    return 'Keep the warm fruit separate until you are ready to eat to protect the crisp base.'
  return cookbook[m.id].tip
}
function kitchenPanel(m) {
  if (!m.cookbook && !state.imports[m.id]?.origin) return ''
  const saved = !m.cookbook
  const tips = saved ? personalTips(m) : [cookTip(m)]
  return `<aside class="kitchenTip"><b>${svg('ChefHat', 17)}${saved ? 'Cooking notes for your version' : 'Cook’s tip'}</b>${tips.map((t) => `<p>${esc(t)}</p>`).join('')}${saved ? savedAdvice(m) : ''}</aside>`
}

// The method and the ingredient list resolve against the same portion and swaps.
function kitchenSteps(m) {
  const { id, map: a, q, parts: p, size } = m
  const scale = (g) => scaledGrams(g, size?.pct)
  function step(text) {
    if (text.startsWith('!')) return cookTechnique(text.slice(1), m, scale)
    const measures = {
      pickleHoney: flavourRound(p.honey / 4),
      pickleSoy: flavourRound(p.soy / 4),
      mayoChilli: flavourRound(p.spicy / 4),
      milkPart: Math.min(p.milk, scale(35)),
      stock: p.stock,
      slaw: Math.round((p.yog - flavourRound(p.yog * 0.35)) * 10) / 10,
      binder: id === 'd9' ? p.yog : flavourRound(p.yog * 0.35),
      riceWater: Math.max(0, Math.round(2.3 * p.basmati - p.stock)),
    }
    return text
      .replace(/\[(.*?)\]/g, (_, s) =>
        Object.keys(a).some((k) => a[k] === 'none' && s.includes('{' + k + '}')) ? '' : s,
      )
      .replace(/\{(\w+)\}/g, (_, k) => measures[k] ?? word(a[k] || k))
  }
  let steps = cookbook[id].steps
  if (id === 's1' && !q.egg)
    steps = [
      '!berry',
      'Cut the fruit over a bowl to catch the juice. Fold it into the cold dairy.',
      'Serve the milk cold in a separate glass.',
    ]
  return steps
    .flatMap(step)
    .filter(Boolean)
    .map((s) => {
      if (id === 'd21') s = s.replace('and cinnamon stick', 'and the ' + scale(2) + ' g cinnamon stick')
      if (a.salmon && a.salmon !== 'salmon')
        s = s
          .replace(/fish/g, 'chicken')
          .replace('Break into large pieces with a fork', 'Slice across the grain')
      if (a.potato && a.potato !== 'potato')
        s = s
          .replace(
            /beside the wedges in a single layer for the final 15 minutes/,
            'in a single layer at 220°C for 15 minutes',
          )
          .replace('the tray for the last 15 minutes', 'a tray for 15 minutes at 220°C')
          .replace(/fries/g, 'cooked side')
      if (a.pasta && a.pasta !== 'pasta')
        s = s.replace('noodles', 'rice').replace('the strands', 'the grains')
      if (a.rice === 'pasta') s = s.replace(/\brice\b/g, 'pasta')
      if (id === 'b16' && !q.butter) s = s.replace('melt the reserved butter', 'warm the reserved oil')
      if (id === 'd7' && a.salsa === 'none') s = s.replace(' Drain the salsa.', '')
      if (id === 'b3' && (!q.egg || q.bread))
        s = s.replace(
          'Serve the warm compote over the stack. Keep the chilled dairy alongside.',
          'Serve the compote and cold dairy beside the crisp base.',
        )
      if (id === 'b3' && a.banana === 'yog')
        s = s.replace(p.banana + ' g of the dairy', p.banana + ' g lactose-free yoghurt')
      if (id === 'b4' && q.wrap)
        s = s.replace(
          /Toast the .* until the edges are golden\./,
          'Warm the tortillas in a dry pan for 15 seconds per side.',
        )
      if (id === 's5' && a.nut === 'oats' && s.startsWith('Split'))
        s = 'Toast the oats in a dry pan for 2–3 minutes on medium and let them cool. ' + s
      if (id === 'b5' && q.mango) s = s.replace('Mash the mango', 'Purée the mango')
      if (id === 'l21' && a.cucumber !== 'cucumber')
        s = s.replace('the cucumber', 'the ' + word(a.cucumber))
      if (id === 'b5' && q.choc)
        s = s
          .replace(' and scatter chopped dark chocolate over it', '')
          .replace('Serve the cold', 'Scatter chopped dark chocolate on the warm oats. Serve the cold')
      if (id === 'd6' || id === 'd2' || id === 'd7')
        if (!q.potato)
          s = s.replace('Spread fries in a single layer', 'Spread the cooked side on a plate')
      if (id === 'b13')
        s = s.replace('Pour in the glaze', 'Keep the chicken in the pan. Pour in the glaze')
      if (id === 'd7' && a.salsa === 'ketchup') s = s.replace('Drain the salsa. ', '')
      if (a.onion === 'garlic') s = s.replace('sliced garlic', 'finely minced garlic')
      if (id === 's2' && a.kiwi === 'banana')
        s = s.replace(
          'Mash the ripe banana',
          'Mash the banana in the fruit group, reserving the other portion for the topping',
        )
      if (id === 'l19' && a.cabbage !== 'cabbage')
        s = s.replace('Shred cabbage', 'Shred ' + word(a.cabbage))
      if (id === 'l3' && a.onion === 'garlic' && s.startsWith('Slice'))
        s = 'Keep the minced garlic for the glaze. ' + s
      if (id === 'd5' && !q.soy && !q.honey && s.includes('then mix'))
        s += ' Loosen with ' + scale(20) + ' g water.'
      if (id === 'l5')
        s = s.replace('Let the grain cool', q.pasta ? 'Let the pasta cool' : 'Let the rice cool')
      if (id === 's17' && a.cucumber !== 'cucumber') s = s.replace('cucumber', 'vegetable')
      if (id === 's19' && a.cucumber !== 'cucumber') s = s.replace('cucumber', word(a.cucumber))
      if (id === 'd12' && a.cucumber !== 'cucumber') s = s.replace('cucumber pickle', 'vegetable pickle')
      if (id === 's8' && q.blue && s.startsWith('Cut'))
        s =
          'If using imported frozen berries, boil for at least 1 minute and cool. ' +
          s.replace('Cut the fruit', 'Rinse fresh fruit')
      if (q.skyr || q.yog) s = s.replace(/\bdairy\b/g, q.skyr ? 'Skyr' : 'yoghurt')
      return s
    })
}
function cookTechnique(key, m, scale) {
  const { id, q, map: a, parts: p } = m
  const poultry = q.breast || q.thigh,
    ready = q.cookedThigh || q.cookedBreast
  const chicken = q.breast ? 'chicken breast' : 'chicken thigh'
  const fat = q.butter ? 'butter' : q.olive && !q.oil ? 'olive oil' : 'oil'
  const grain = q.pasta || q.penne
  const tortillas = q.wrap
  const shell = tortillas
    ? 'Warm the tortillas in a dry pan over medium heat for 15 seconds on each side. Cover in a clean towel to keep them flexible.'
    : 'Toast the cut faces of the bread in a dry pan over medium heat for 1–2 minutes until the edges feel crisp.'
  const water = scale(id === 'd20' ? 60 : 80)
  switch (key) {
    case 'berry':
      return q.berry || q.blue
        ? 'Rinse fresh berries. For imported frozen berries, boil for at least 1 minute. Cool on a clean plate before combining with cold food.'
        : ''
    case 'granola':
      return [
        q.oats || q.nut
          ? 'Dry-toast ' +
            [q.oats ? 'oats' : '', q.nut ? 'chopped almonds' : ''].filter(Boolean).join(' and ') +
            ' in a wide pan over medium heat for 3–4 minutes, stirring until fragrant.'
          : 'Break the cornflakes into large flakes.',
        'Lower the heat. Melt the butter in a clear spot. Stir in honey and cinnamon for 20 seconds until bubbling.' +
          (q.corn ? ' Fold in the cornflakes off the heat.' : ' Stir until the flakes look glossy.'),
        'Press the mixture into a thin layer on baking paper. Cool untouched for 5 minutes to crisp up.' +
          (q.choc ? ' Chop the chocolate and add only once cool.' : ''),
      ]
    case 'nuts':
      return q.choc
        ? 'Chop cold chocolate into shards. Keep chilled.'
        : 'Toast ' +
            (q.oats ? 'the oats' : 'chopped almonds') +
            ' in a dry pan over medium heat for 2–3 minutes until fragrant, then cool on a plate.'
    case 'overnight':
      return q.corn
        ? 'Pour over the cornflakes just before serving so they keep their crunch.'
        : 'Mix in the oats. Cover and refrigerate for 6–12 hours. Stir once before serving.'
    case 'pancakes':
      if (q.bread)
        return (
          'Brush bread with oil. Toast in a pan over medium heat 2 minutes per side. Dust with cinnamon.' +
          (q.egg
            ? ' Fry the eggs over low heat, covered, for 4–6 minutes until fully set. Serve separately.'
            : '') +
          (q.banana ? ' Slice banana onto the toast.' : '')
        )
      if (!q.egg)
        return (
          'Toss oats in oil and toast over medium heat for 3–4 minutes until golden. Sprinkle with cinnamon, cool and layer with the dairy' +
          (q.banana ? ' and sliced banana.' : '.')
        )
      return [
        'Blend oats to flour. Add cinnamon, eggs and ' +
          (q.banana ? 'ripe banana' : p.banana + ' g of the dairy') +
          '. Blend just until smooth and rest for 4 minutes.',
        'Brush a nonstick pan with oil over medium-low heat. Pour small rounds about 8 cm across. Cook for 2–3 minutes until the edges set and bubbles stay open.',
        'Slide a thin spatula fully under each pancake. Flip once. Cook another 1–2 minutes to a springy centre at 71°C.',
      ]
    case 'french':
      return [
        'Lightly dry the bread in a toaster for 30–60 seconds without browning it. Whisk egg, milk and cinnamon in a shallow dish until no egg streaks remain.',
        'Dip one slice at a time for 3–5 seconds per side. Drain on a rack for 30 seconds. The middle should still hold its shape.',
        (id === 'b16' ? 'Reserve a third of the ' + fat + ' for the banana. ' : '') +
          (q.butter
            ? 'Melt ' +
              (id === 'b16' ? 'the remaining ' : 'the ') +
              'butter over medium-low heat until foaming.'
            : 'Warm the oil over medium-low heat.') +
          ' Lay the bread flat. Cook for 2–3 minutes per side until deep gold with a set centre at 71°C.',
        'Rest the slices separately on a clean rack. Cook any leftover custard in the pan until set at 71°C.',
      ]
    case 'boil':
      return 'Lower the eggs into gently boiling water. Simmer for 10–11 minutes until the yolks are firm. Cool under cold water and peel.'
    case 'scramble':
      return 'Use low heat. Pour in the eggs. Draw a spatula slowly across the pan in broad folds for 1–2 minutes. As soon as the curds are set at 71°C, slide them onto a clean plate.'
    case 'cereal':
      return q.corn
        ? 'Scatter the cornflakes over just before eating.'
        : 'Toast oats in a dry pan over medium heat until golden, about 3 minutes. Cool and scatter over just before eating.'
    case 'after':
      return (
        'Keep the ' +
        word(a.yog) +
        ' chilled. Have it separately after training if splitting this snack.'
      )
    case 'rice':
    case 'friedRice':
    case 'pasta':
      if (q.cookedRice)
        return (
          riceSafety +
          (id === 'l7'
            ? ' Break up clumps while cold and keep chilled until the frying step.'
            : ' Heat covered with ' + scale(10) + ' g water just before serving.')
        )
      if (grain)
        return (
          'Bring a pot of water to a rolling boil. Add ' +
          (id === 'l10' ? 'wholewheat spaghetti' : q.penne ? 'penne' : 'wholewheat pasta') +
          ' and stir. Cook to the lower end of the packet time, usually 8–11 minutes, until just firm in the centre.' +
          (['l14', 'd4', 'd11', 'd20'].includes(id) ? ' Reserve ' + water + ' g pasta water.' : '') +
          ' Drain well.'
        )
      return (
        'Rinse the ' +
        (q.rice ? 'brown rice' : 'jasmine rice') +
        ' until the water runs nearly clear. Add the water listed on the packet, bring to a boil, cover and simmer on low for ' +
        (q.rice ? '25–35' : '10–12') +
        ' minutes or the packet time. Leave covered off heat for 5 minutes.' +
        (id === 'l7'
          ? ' Spread on a clean tray for 5 minutes to let steam escape. Fry straight away.'
          : ' Start the next step while it cooks.')
      )
    case 'riceEgg':
      return q.egg
        ? 'Lower heat. Scramble the beaten eggs in the same pan for 1–2 minutes until set at 71°C. Lift out beside the chicken.'
        : ''
    case 'greens':
      return q.spinach
        ? 'Cook the frozen spinach according to the packet until steaming. Press firmly in a sieve with the back of a spoon. Chop any long strands.'
        : 'Finely shred the ' +
            word(a.spinach) +
            '. Steam for 2–3 minutes until just tender, drain well and use as the greens.'
    case 'wedges':
    case 'fries': {
      const tray = key === 'wedges'
      if (!q.potato)
        return (
          (tray ? 'Preheat the oven to 220°C conventional. ' : '') +
          cookTechnique('rice', m, scale) +
          ' Toss with the oil' +
          (id === 'd3' ? ' and half the salt' : '') +
          '.'
        )
      return (
        (tray
          ? 'Preheat the oven to 220°C conventional. Cut potato into 2 cm wedges.'
          : 'Cut potatoes into 1 cm sticks. Rinse in cold water.') +
        ' Pat completely dry and toss with the oil' +
        (id === 'd3' ? ' and half the salt' : '') +
        '. ' +
        (tray
          ? 'Spread cut-side down on a tray. Roast 28–34 minutes until golden and tender, turning halfway. Prepare the vegetables now.'
          : 'Air-fry in a loose layer at 200°C for 18–25 minutes until golden and tender, shaking every 7 minutes. Prepare the rest as they cook.')
      )
    }

    case 'chicken':
    case 'chickenHalf':
    case 'chickenRest':
    case 'chickenDry': {
      const dry = key === 'chickenDry'
      const oil =
        key === 'chickenHalf' && id !== 'd19'
          ? 'half the '
          : key === 'chickenRest' || id === 'd19'
            ? 'the remaining '
            : 'the '
      const spices = ['b8', 'b9', 'b10', 'b12', 's15', 'l17', 'd4', 'd7', 'd19'].includes(id)
      const season = spices
        ? ' Toss with the spices' +
          (q.salt && id !== 'l17' ? ' and salt' : '') +
          ' in the chicken group' +
          (id === 'l17' ? ' and the remaining salt.' : '.')
        : ''
      const heat = dry
        ? 'Heat a nonstick pan over medium-high.'
        : 'Warm ' +
          oil +
          fat +
          ' in a large pan over ' +
          (q.butter ? 'medium' : 'medium-high') +
          ' heat.'
      if (ready)
        return (
          'Slice the cooked chicken.' +
          season +
          ' ' +
          heat +
          ' Toss for 2–4 minutes until steaming throughout at 74°C. Transfer to a clean plate.'
        )
      return [
        'Pat the ' + chicken + ' dry. Cut into even 1.5 cm pieces.' + season + ' ' + heat,
        'Lay in one layer and leave undisturbed for 2 minutes. Turn and cook ' +
          (q.breast ? '2–4' : '3–6') +
          ' minutes more, until golden and 74°C in the thickest piece.' +
          (dry && a.garlic !== 'none'
            ? ' Stir in minced ' + word(a.garlic) + ' for the last 20 seconds.'
            : '') +
          (['b13', 'd19'].includes(id) ? '' : ' Move to a clean plate.'),
      ]
    }
    case 'marinate':
      return (
        'Pat the ' +
        chicken +
        ' dry. ' +
        (id === 'd20'
          ? 'Flatten to 1.5 cm. Rub with the salt and spices in the chicken group.'
          : 'Cut across the grain into strips 1.5 cm thick. Coat with the spices, salt and oil listed with the meat.') +
        ' Cover and chill for 15 minutes while preparing the rest. Wash your hands and use a clean board.'
      )
    case 'sear':
      return (
        'Heat a wide nonstick pan over medium-high. Lay the chicken in a single layer. Brown without moving for ' +
        (id === 'd20'
          ? '4 minutes. Turn and cook for 4–6 minutes more'
          : '2 minutes. Turn and cook for another ' + (q.breast ? '2–4' : '3–5') + ' minutes') +
        ' until the thickest part reaches 74°C. Rest on a clean plate for 3 minutes.' +
        (id === 'd20' ? ' Slice across the grain.' : '')
      )
    case 'fish': {
      const seasoning =
        {
          d3: ' Rub with paprika and the remaining salt.',
          d10: ' Rub with paprika, cayenne and salt.',
          d11: ' Season with salt and black pepper.',
          d13: ' Rub with paprika, cayenne and the remaining salt.',
        }[id] || ''
      const pan = ['d10', 'd11'].includes(id)
        ? 'Warm the oil in a nonstick pan'
        : 'Heat a dry nonstick pan'
      if (poultry)
        return (
          'Pat the ' +
          chicken +
          ' dry and flatten to 1.5 cm.' +
          seasoning +
          ' ' +
          pan +
          ' over medium heat. Sear 4–6 minutes per side until browned and 74°C in the centre. Rest on a clean plate for 3 minutes.'
        )
      return (
        'Pat salmon dry.' +
        seasoning +
        ' ' +
        pan +
        ' over medium heat. Sear the broad face 3–5 minutes until golden. Turn once and cook 2–4 minutes more, until the centre reaches 63°C. Lift out onto a clean plate.'
      )
    }
    case 'glaze':
      return (
        'Lower the empty pan to medium-low. Pour in the mixed glaze. Stir for 30–75 seconds until bubbles thicken and a spatula leaves a brief trail. If it catches, loosen with ' +
        scale(10) +
        ' g water. Turn off the heat. ' +
        (q.salmon ? 'Spoon over the salmon.' : 'Turn the chicken in the glaze once.')
      )
    case 'nutSauce':
      return (
        (q.nut ? 'Grind the almonds to a fine meal. ' : '') +
        'Grate ginger' +
        (q.garlic || a.garlic === 'onion' ? ' and ' + word(a.garlic || 'garlic') : '') +
        '. Mince fresh chilli. Whisk with ' +
        (q.nut ? 'the ground nuts' : 'peanut butter') +
        [
          q.soy ? 'soy sauce' : '',
          q.honey ? 'honey' : '',
          q.lime ? 'lime juice' : '',
          q.lemon ? 'lemon juice' : '',
        ]
          .filter(Boolean)
          .map((f) => ', ' + f)
          .join('') +
        ' in a bowl, adding ' +
        scale(25) +
        ' g warm water gradually until it falls in a thick ribbon.'
      )
    case 'crunch':
      return [
        'Heat air fryer to 190°C. ' +
          (q.oats
            ? 'Pulse the oats into coarse crumbs.'
            : 'Crush cornflakes into small flakes, leaving some texture.') +
          ' Mix crumbs with salt and the spices in the crust group on a plate.',
        'Pat the ' +
          chicken +
          ' dry and cut into strips 1.5 cm thick. Coat lightly in ' +
          (id === 'd9' ? p.yog + ' g dairy' : 'the reserved dairy') +
          '. Press firmly into crumbs. Discard any coating that touched raw chicken.',
        'Brush the crust with oil. Air-fry in a single layer for 10–16 minutes, turning halfway until golden and 74°C in the middle. Rest on a rack for 2 minutes.',
      ]
    case 'shell':
      return shell
    case 'wrap':
      return (
        shell +
        (tortillas
          ? ' Add grated vegetable, sliced chicken and a little drained salsa. Fold in the sides, roll firmly and toast seam-side down for 40 seconds.'
          : ' Layer with the grated vegetable, hot chicken and drained salsa.')
      )
    case 'mince':
      return (
        'Press mince into a thin layer in the hot pan over medium-high heat. Leave 90 seconds for a brown crust. Turn in chunks. Season with ' +
        (id === 'b11' ? 'the spices and salt in the beef group' : 'salt and black pepper') +
        '. Break up and cook for 3–5 minutes until 71°C throughout.'
      )
    case 'smash':
    case 'smashTaco':
    case 'patties': {
      const taco = key === 'smashTaco'
      const start = taco
        ? 'Warm the oil in a wide pan over medium-high heat. '
        : 'Heat a large nonstick pan over medium-high. '
      if (q.steak)
        return (
          start +
          'Pat the steak dry. Season with salt and black pepper. Sear for 2–4 minutes per side to 63°C. Rest at least 3 minutes on a clean plate before slicing across the grain.'
        )
      if (poultry)
        return [
          start +
            'Flatten the ' +
            chicken +
            ' to 1.5 cm and season with salt and pepper. Sear 4–6 minutes per side until 74°C in the centre. Rest on a clean plate for 3 minutes, then slice.',
          taco ? shell : '',
        ]
      if (taco && tortillas)
        return (
          start +
          'Press a thin, even layer of mince onto each tortilla right to the edges. Season with salt and pepper. Cook meat-side down 3–4 minutes until deeply browned. Flip and toast for 30–60 seconds. Check the meat reaches 71°C. Cook any excess as a separate patty.'
        )
      return [
        start +
          'Loosely shape two equal balls of mince. Flatten into thin patties with a spatula as soon as they hit the pan. Season with salt and pepper. Cook undisturbed 2–3 minutes until the edges brown. Scrape under the crust and flip. Cook 1–2 minutes more until 71°C inside.',
        taco ? shell : '',
      ]
    }
    case 'kofta':
      return (
        'Mix beef with salt, dry spices' +
        (id === 'd17' ? ', squeezed yellow onion and parsley' : ' and oregano') +
        ' just until sticky. Shape into flat ovals 1.5 cm thick. Warm ' +
        (id === 'd17' ? 'the remaining' : 'the') +
        ' oil over medium-high. Sear 3–4 minutes per side until browned and 71°C inside.'
      )
    case 'bowlMeat':
      return (
        (q.egg ? 'Keep the rest of the oil for the egg. ' : 'Add remaining oil. ') +
        (poultry
          ? 'Cut the ' +
            chicken +
            ' into thin strips. Sear in the hot pan over medium-high for 2–4 minutes per side to 74°C.'
          : 'Press the beef in a thin layer over medium-high heat. Brown 90 seconds. Break up and fry 3–5 minutes to 71°C.')
      )
    case 'bowlEgg':
      return q.egg
        ? 'Wipe the pan. Warm remaining oil over medium-low. Fry egg, covered, for 4–6 minutes until firm throughout. Place on top.'
        : ''
    case 'soup':
      return (
        'Cut the ' +
        (ready ? 'cooked chicken' : chicken) +
        ' into 1.5 cm cubes. Lower into the soup. Simmer gently for ' +
        (ready ? '3–4' : '7–10') +
        ' minutes until 74°C in the centre. Stir in the drained greens and heat until steaming.'
      )
    case 'stuff':
      return q.pepper
        ? 'Halve peppers lengthways, remove seeds and lay cut-side down on a tray. Roast 12 minutes to lightly soften. Pour away trapped juices.'
        : 'Thinly slice the ' +
            word(a.pepper) +
            '. Spread in a shallow baking dish and roast for 12 minutes.'
    case 'finishStuff':
      return (
        (q.pepper
          ? 'Turn the halves over. Spoon in the filling and pile extra filling alongside.'
          : 'Spread filling over the roasted vegetables.') +
        ' Bake 8–10 minutes until the edges start to brown.'
      )
    case 'cream':
      return (
        (q.cream
          ? 'Reduce heat to low. Stir in the cream with a splash of ' +
            (grain ? 'reserved pasta' : 'warm') +
            ' water. Simmer gently for 1–2 minutes until it coats the spoon.'
          : 'Take the pan off the heat. Whisk a splash of warm water into the dairy in a cup. When the pan stops bubbling, fold it in gently. Do not reboil.') +
        ' Toss with the ' +
        (grain ? 'drained pasta' : 'rice') +
        '.'
      )
    default:
      throw Error('Unknown cooking step ' + key)
  }
}

// Reconcile a private copy only when every measured item has an unambiguous
// place. Never infer a missing ingredient or overwrite a manually edited method.
function personalFoods(m) {
  const q = {}
  for (const [k, g] of Object.entries(m.q)) {
    const key = (state.foods[k]?.source === 'brand' && state.foods[k].ref) || pantryEquivalent(k)
    q[key] = (q[key] || 0) + g
  }
  return q
}
function matchedCopy(m) {
  const r = state.imports[m.id],
    origin = r?.origin
  if (!origin || !cookbook[origin.id] || m.done) return null
  const q = personalFoods(m)
  const id = origin.id
  const source = composeMeal(id, { ...origin, heat: r.seasonAt || 'hot', budget: {} })
  const map = { ...source.map },
    parts = {}
  const available = new Set(Object.keys(q))
  for (const k of Object.keys(source.flavour.garnish)) if (!available.delete(k)) return null
  // Reserve identically named ingredients before considering alternatives.
  for (const k in map) if (map[k] !== 'none' && available.delete(map[k])) parts[k] = q[map[k]]
  for (const k in map)
    if (!parts[k]) {
      const allowed = [k, ...options(id, k)]
      const matches = allowed.filter((x) => available.has(x))
      if (!matches.length && allowed.includes('none')) map[k] = 'none'
      else if (matches.length === 1) {
        map[k] = matches[0]
        parts[k] = q[map[k]]
        available.delete(map[k])
      } else return null
    }
  if (available.size) return null
  const adjusted = { ...source, map, parts, q, size: m.size || origin.size }
  const steps = kitchenSteps(adjusted)
  const original = r.steps.join('\n')
  if (steps.join('\n') === original) return null
  const machine = [
    source,
    composeMeal(id, { ...origin, classic: true, budget: {}, heat: r.seasonAt || 'hot' }),
    composeMeal(id, { ...origin, budget: {}, heat: null }),
  ].some((v) => method(v, true).join('\n') === original)
  return { steps, machine }
}
function savedAdvice(m) {
  if (!state.imports[m.id]?.origin) return ''
  const match = matchedCopy(m)
  if (!match) return ''
  const steps = match.machine ? state.imports[m.id].steps : match.steps
  return `<details class="kitchenAlt"><summary>${match.machine ? 'View saved instructions' : 'Alternative method for your ingredients'}</summary><ol>${steps.map((s) => '<li>' + esc(s) + '</li>').join('')}</ol></details>`
}

function composedSteps(m) {
  const a = m.map
  const base =
    a.rice === 'potato'
      ? 'Cut potatoes into 2 cm cubes. Simmer 10–13 minutes until tender. Drain and leave to steam dry for 2 minutes.'
      : a.rice === 'wrap'
        ? 'Set the tortillas aside to warm just before filling.'
        : cookTechnique('rice', m, (g) => scaledGrams(g, m.size?.pct))
  const veg =
    a.pepper === 'carrot' ? 'Cut the carrot into matchsticks.' : 'Slice red pepper into thin strips.'
  const green = {
    cabbage: 'Shred the cabbage finely.',
    spinach: 'Cook spinach according to the pack and press it dry.',
    cucumber: 'Slice cucumber and pat dry. Keep it cold.',
  }[a.cabbage]
  const meat = {
    beef: 'Press mince flat and sear for 90 seconds. Break into chunks and brown for 3–5 minutes to 71°C.',
    salmon: 'Pat salmon dry. Sear 3–5 minutes, turn and cook another 2–4 minutes to 63°C.',
    breast: 'Slice chicken breast into 1.5 cm strips. Brown for 2–3 minutes per side to 74°C.',
    thigh: 'Cut chicken thigh into 2 cm pieces. Brown for 3–4 minutes per side to 74°C.',
  }[a.thigh]
  const finish = {
    soy: 'Pour soy around the edge of the hot pan. Toss for 15 seconds.',
    lemon: 'Take off the heat and squeeze lemon over the vegetables.',
    salsa: 'Drain the salsa and spoon over at the table.',
    yog: 'Serve the cold yoghurt as a dip.',
    skyr: 'Serve Skyr in a separate dipping bowl.',
  }[a.salsa]
  return [
    base,
    veg + ' ' + green + ' Chop parsley finely and mix with vinegar and cayenne in a clean cup.',
    'Pat the protein dry. Season with salt and smoked paprika. Warm the ' +
      word(a.oil) +
      ' in a wide nonstick pan over medium-high heat. ' +
      meat +
      ' Transfer to a clean plate.',
    'Stir-fry the ' +
      word(a.pepper) +
      (a.cabbage === 'cabbage' ? ' and cabbage' : '') +
      ' in the hot pan for 2–3 minutes until lightly browned.' +
      (a.cabbage === 'spinach' ? ' Fold in the hot spinach.' : '') +
      (a.garlic === 'garlic' ? ' Add minced garlic for the last 20 seconds.' : '') +
      ' ' +
      finish,
    (m.q.wrap
      ? 'Warm wraps 15 seconds per side in a dry pan. Add meat and vegetables and roll. Serve excess filling alongside.'
      : 'Layer the protein and vegetables over the ' + word(a.rice) + '.') +
      ' Spoon the parsley dressing over the hot edges.',
  ]
}
