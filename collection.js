'use strict'
// Bind the cooking steps to ingredient roles so swaps stay consistent.
const collection = {
  s11: {
    lesson:
      'Dried fruit packs carbs into a small bite. Date sizes vary, so weigh the flesh once to learn what a serving looks like.',
    swaps: { yog: ['skyr', 'milkSoy'] },
    steps: () => [
      'Remove the stones and weigh the dates.',
      'Eat the dates with water. If the fibre feels heavy, start with a smaller portion or allow more time.',
      'Keep the {yog} chilled for after training.',
    ],
  },
  s12: {
    lesson:
      'A plain bagel gives the honey a sturdy base. Bagels vary a lot in size and fat content. Weigh yours and check the pack.',
    swaps: { honey: ['jam'], yog: ['skyr', 'milkSoy'] },
    steps: () => [
      'Bake the bagel as directed on the pack. For a frozen Hatting bagel, air fry at 190°C for 4-6 minutes. Let it rest briefly, then slice.',
      'Spread the {honey} over both halves. Pack them together for the journey.',
      'Have the chilled {yog} later.',
    ],
  },
  s13: {
    lesson:
      'Pairing fruit with juice lets you sip some of the carbs. Pick the portion that feels comfortable and save the protein for later.',
    swaps: { yog: ['skyr', 'milkSoy'] },
    steps: () => [
      'Peel the banana and weigh the edible portion.',
      'Eat it with the orange juice. Sip the juice slowly, or dilute it with water if you prefer.',
      'Keep the {yog} chilled until after your session.',
    ],
  },
  s14: {
    lesson:
      'Ripe fruit thickens the smoothie without oats. For more texture and fibre on a day with more time, try the mango oat smoothie.',
    swaps: { honey: ['none'], mango: ['orange'] },
    steps: (a) => [
      'Peel and weigh the {mango} and banana. Cut into chunks.',
      'Shake the carton and blend the fruit with the soy drink' +
        (a.honey === 'none' ? '.' : ' and honey.'),
      'Blend in a few ice cubes or a splash of cold water to taste.',
    ],
  },
  s9: {
    lesson:
      'Jam acts like glue under the banana. Carry the rice cakes dry and top them just before eating so they stay crisp.',
    swaps: { jam: ['honey'] },
    steps: () => [
      'Weigh the rice cakes. Their size varies by brand.',
      'Spread the {jam} thinly over the cakes. Slice the banana and press the slices on top.',
      'Keep the soy drink chilled. Shake the carton and drink it after training.',
    ],
  },
  s10: {
    lesson:
      'Blend the oats first for a smooth texture. Ripe fruit adds sweetness and a little ice makes the drink thicker.',
    swaps: { mango: ['orange'] },
    steps: () => [
      'Blend the oats to a fine powder. Peel the {mango} and banana. Weigh only the fruit you will eat.',
      'Shake the carton. Pour the cold soy drink into the blender and add the fruit.',
      'Blend until creamy. Thin with cold water or add a few ice cubes and blend again.',
    ],
  },
  l12: {
    lesson:
      'Keep the glaze thick so it stays on the chicken. Toss the slaw with lemon separately for contrast and add the filling just before rolling.',
    swaps: { breast: ['thigh'], oil: ['olive'], pepper: ['cucumber'], soy: ['none'] },
    steps: (a) => [
      'Shred the cabbage and carrot. Slice the {pepper} thinly. Toss with lemon juice.',
      'Mix grated garlic and honey with ' +
        (a.soy === 'none' ? 'a splash of water.' : 'soy sauce and a splash of water.'),
      'Cut the halal {breast} into thin strips on a separate board. Brown in the {oil} until the thickest strip reaches 74°C.',
      'Lower the heat, pour in the glaze and toss until sticky. Warm the tortillas, divide the chicken and slaw between them, tuck in the ends and roll tightly. Serve any extra slaw alongside.',
    ],
  },
  b7: {
    lesson:
      'Let the cooked potatoes steam dry before frying. Dry surfaces get crisp, while a lid traps steam to set the eggs at the end.',
    swaps: { oil: ['olive'], pepper: ['carrot'] },
    steps: () => [
      'Dice the potatoes into 1 cm cubes. Simmer in water until just tender, about 6–8 minutes. Drain and let the steam escape.',
      'Heat the {oil} in a wide pan. Brown the potatoes with diced {pepper}, smoked paprika and black pepper. Cook the frozen spinach as directed on the pack, drain well and stir it in.',
      'Make small gaps in the vegetables. Add the eggs, cover and cook on low until fully set, 71°C in the centre.',
      'Toast the {bread} and serve alongside the crispy hash.',
    ],
  },

  s6: {
    lesson:
      'A soft fruit and a crisp cereal work well together. Slice the banana into the cold dairy first and add the cereal at the last moment so it keeps its crunch.',
    swaps: { corn: ['oats'], yog: ['skyr'], milk: ['milk1'] },
    steps: (a) => [
      'Slice the banana. Mash a few slices into the {yog} to sweeten it.',
      a.corn === 'oats'
        ? 'Soften the oats in a little of the measured {milk}, then fold them into the bowl.'
        : 'Scatter the cornflakes over the bowl just before serving.',
      'Top with the rest of the banana and a pinch of cinnamon. Drink the remaining {milk} alongside.',
    ],
  },
  s7: {
    lesson:
      'Toast gives the soft fruit a crunchy base. For a smaller bite before exercise, divide the ingredients between now and later and keep the dairy chilled.',
    swaps: { honey: ['none'], yog: ['skyr'], milk: ['milk1'] },
    steps: (a) => [
      'Slice the banana' +
        (a.honey === 'none' ? '.' : ' and drizzle with honey.') +
        ' Have this part before training.',
      'Afterwards, toast the {bread}. Spread a spoonful of {yog} on top and serve the rest alongside.',
      'Dust with cinnamon and serve with the {milk}. If eating the whole snack together, layer the banana on the toast.',
    ],
  },
  s8: {
    lesson:
      'Egg binds to the bread and helps the edges brown. A little cinnamon makes the toast fragrant, while tart fruit cuts through the richness.',
    swaps: { kiwi: ['banana'], milk: ['milk1'] },
    steps: (a) => [
      'Whisk the egg with cinnamon and a small splash of the measured {milk}. Dip both sides of the {bread} in the mixture.',
      'Brown both sides in a nonstick pan over medium heat. Cook any leftover egg mixture alongside. Cook the egg through to 71°C.',
      'Slice the peeled {kiwi} over the toast and serve with the rest of the {milk}.',
    ],
  },
  l11: {
    lesson:
      'Build a glaze with something sweet, salty and sharp. Brown the chicken first. Adding honey near the end lets it coat the chicken without burning.',
    swaps: {
      white: ['rice'],
      breast: ['thigh'],
      carrot: ['cabbage'],
      pepper: ['onion'],
      oil: ['olive'],
      lemon: ['none'],
    },
    steps: (a) => [
      'Cook the {white} according to the pack. Cut the {carrot} and {pepper} into thin strips.',
      'Stir together the soy sauce, honey, grated garlic' +
        (a.lemon === 'none' ? '' : ', lemon juice') +
        ' and a spoonful of water in a clean cup.',
      'Cut the halal {breast} into bite-sized pieces. Heat the {oil} in a frying pan and brown the pieces in a single layer. Cook through to 74°C at the centre.',
      'Stir-fry the vegetables with the chicken for 2 minutes. Lower the heat, add the sauce and toss until glossy. Spoon over the rice.',
    ],
  },
  d9: {
    lesson:
      'Reduce the fruit in a separate pan. A drizzle over the hot chicken gives you a sticky orange flavour while the crumbs stay crunchy.',
    swaps: {
      thigh: ['breast'],
      rice: ['white'],
      corn: ['oats'],
      yog: ['skyr'],
      orange: ['mango'],
      pepper: ['carrot'],
      soy: ['none'],
      garlic: ['none'],
      onion: ['none'],
      oil: ['olive'],
    },
    steps: (a) => [
      'Cook the {rice} according to the pack. Heat the air fryer to 190°C. Crush the {corn} into coarse crumbs with smoked paprika and black pepper.',
      'Cut the {thigh} into even bites. Toss with the {yog}, press into the crumbs and mist with {oil}. Discard leftover coating that touched raw chicken.',
      'Air-fry in a single layer. Turn after 6 minutes, check at 10 minutes and cook to 74°C in the thickest bite.',
      'Finely chop and mash the peeled {orange} with its juice. Simmer with ' +
        (a.soy === 'none' ? 'a splash of water' : 'the {soy}') +
        (a.garlic === 'none' ? '' : ' and grated garlic') +
        ' until it coats a spoon. Add chilli flakes to taste.',
      'Pile the chicken over the rice with thin strips of {pepper}. Drizzle the glaze on just before eating' +
        (a.onion === 'none' ? '.' : ' and scatter sliced spring onion on top.'),
    ],
  },
  d8: {
    lesson:
      'Let the meat brown before adding the sauce. Keep the crunchy vegetables separate until you stir the bowl together, so each bite has a mix of textures.',
    swaps: {
      beef: ['thigh', 'breast'],
      rice: ['white'],
      egg: ['none'],
      spinach: ['cabbage'],
      carrot: ['pepper'],
      cucumber: ['cabbage'],
      oil: ['olive'],
      soy: ['lemon'],
      honey: ['none'],
      garlic: ['none'],
    },
    steps: (a) => [
      'Cook the {rice} following the pack. Mix {soy} with ' +
        (a.honey === 'none' ? '' : '{honey}, ') +
        (a.garlic === 'none' ? '' : 'grated garlic, ') +
        'chilli flakes and a spoonful of water.',
      'Cut {carrot} and {cucumber} into matchsticks. ' +
        (a.spinach === 'spinach'
          ? 'Cook the frozen spinach as directed and press out the liquid.'
          : 'Shred and soften the cabbage in a hot pan.'),
      'Heat {oil} in a wide pan. ' +
        (a.beef === 'beef'
          ? 'Brown the mince in a thin layer, breaking it up as it cooks. Cook to 71°C.'
          : 'Dice the {beef} and sear to 74°C in the centre.') +
        ' Add the sauce and toss until glossy.',
      a.egg === 'none' ? '' : 'Fry the egg in the same pan until the white and yolk are firm.',
      'Arrange the toppings in piles over the rice. Mix at the table so the browned bits season every bite.',
    ],
  },
  d10: {
    lesson:
      'A sweet, sharp fruit salsa balances the rich filling. Keep the crunchy slaw separate until you are ready to serve.',
    swaps: {
      salmon: ['thigh', 'breast'],
      wrap: ['bread'],
      mango: ['orange'],
      cabbage: ['carrot'],
      yog: ['skyr'],
      onion: ['none'],
      lemon: ['none'],
    },
    steps: (a) => [
      'Dice the peeled {mango} and toss with ' +
        (a.onion === 'none' ? '' : 'sliced spring onion and ') +
        (a.lemon === 'none' ? 'a pinch of chilli flakes.' : 'half the lemon juice.'),
      'Shred {cabbage} finely and toss with {yog}' +
        (a.lemon === 'none' ? '.' : ' and the remaining lemon juice.'),
      'Pat the {salmon} dry, cut into even chunks and rub with smoked paprika and a pinch of cayenne. Air-fry in one layer at 190°C. ' +
        (a.salmon === 'salmon'
          ? 'Check after 6 minutes and cook to 63°C in the centre.'
          : 'Check after 10 minutes and cook to 74°C in the centre.'),
      (a.wrap === 'bread' ? 'Toast the bread.' : 'Warm the tortillas in a dry pan.') +
        ' Layer on the slaw, hot filling and fruit salsa.',
    ],
  },
  l8: {
    lesson:
      'Squeeze the cucumber before stirring it into the sauce. The sauce will cling to the hot chicken and the bread will stay firmer.',
    swaps: {
      thigh: ['breast'],
      wrap: ['bread'],
      yog: ['skyr'],
      garlic: ['none'],
      lemon: ['none'],
      cabbage: ['carrot'],
      pepper: ['carrot'],
      oil: ['olive'],
    },
    steps: (a) => [
      'Grate the cucumber and squeeze it dry. Mix with the {yog}' +
        (a.garlic === 'none' ? '' : ' and half the crushed garlic') +
        (a.lemon === 'none' ? '.' : '. Add half the lemon juice.') +
        ' Keep this sauce separate from raw chicken.',
      'Slice the {thigh} thinly. Toss with {oil}, smoked paprika, black pepper' +
        (a.garlic === 'none' ? '' : ', the remaining garlic') +
        (a.lemon === 'none' ? '' : ' and remaining lemon juice') +
        '.',
      'Sear in a hot pan in small batches. Turn when the edges brown and cook to 74°C in the thickest piece.',
      'Shred the {cabbage} and slice the {pepper}. ' +
        (a.wrap === 'bread' ? 'Toast the bread and pile on' : 'Warm the tortillas, then roll up') +
        ' the chicken with the vegetables and cool cucumber sauce.',
    ],
  },
  l10: {
    lesson:
      'Loosen a thick nut sauce with a spoonful of hot water at a time. Stop when the sauce will coat the back of your spoon.',
    swaps: {
      thigh: ['breast'],
      pasta: ['white', 'rice'],
      peanut: ['nut'],
      soy: ['none'],
      lemon: ['none'],
      garlic: ['none'],
      carrot: ['cabbage'],
      pepper: ['carrot'],
      onion: ['none'],
      oil: ['olive'],
    },
    steps: (a) => [
      a.pasta === 'pasta'
        ? 'Use wholewheat spaghetti. Boil until just tender. Save a mug of cooking water, then drain.'
        : 'Cook the {pasta} following the pack. Set aside a mug of hot water.',
      (a.peanut === 'nut'
        ? 'Grind the almonds to a paste in a small blender. Stir it'
        : 'Stir the peanut butter') +
        ' with ' +
        (a.soy === 'none' ? '' : '{soy}, ') +
        (a.lemon === 'none' ? '' : '{lemon}, ') +
        'chilli flakes and enough hot water to make a smooth sauce.',
      'Slice {carrot} and {pepper} into fine strips. In a hot pan, brown thin pieces of {thigh} in {oil} until the centre reaches 74°C.',
      'Stir-fry the vegetables' +
        (a.garlic === 'none' ? '' : ' with minced garlic') +
        ' for 2 minutes. Take the pan off the heat. Fold in the {pasta} and nut sauce, loosening with hot water as needed.' +
        (a.onion === 'none' ? '' : ' Finish with sliced spring onion.'),
    ],
  },
  l9: {
    lesson:
      'A thin layer of meat browns quickly against a hot pan. Dress the vegetables separately so the base stays crisp.',
    swaps: {
      beef: ['breast'],
      wrap: ['bun', 'bread'],
      yog: ['skyr'],
      ketchup: ['salsa', 'none'],
      cabbage: ['carrot'],
      cucumber: ['pepper'],
      carrot: ['cabbage'],
      lemon: ['none'],
      oil: ['olive'],
    },
    steps: (a) => [
      'Stir the {yog}' +
        (a.ketchup === 'none' ? '' : ' and {ketchup}') +
        ' with smoked paprika and black pepper. Finely shred the {cabbage} and {carrot}. Slice the {cucumber}' +
        (a.lemon === 'none' ? '.' : ' and toss the vegetables with {lemon}.'),
      a.beef === 'breast'
        ? 'Butterfly the chicken breast, season with paprika and pan-fry in {oil} to 74°C. Slice thinly.'
        : a.wrap === 'wrap'
          ? 'Spread the mince right to the edges of the tortillas in a very thin layer. Season with pepper. Cook any excess mince separately.'
          : 'Form the mince into thin patties. Season with black pepper.',
      a.beef === 'breast'
        ? 'Toast the {wrap} in a dry pan.'
        : a.wrap === 'wrap'
          ? 'Heat a film of {oil} in a skillet. Cook meat-side down, pressing with a spatula. Flip to crisp the tortilla and check the beef reaches 71°C. Use a clean spatula for serving.'
          : 'Fry the patties in {oil} until browned on both sides and 71°C in the centre. Toast the {wrap}.',
      'Add the vegetables and a generous zigzag of sauce. Serve hot.',
    ],
  },
  b4: {
    lesson:
      'Warm the spices gently in oil and stop the cooking before they darken. This spreads the chilli flavour through the whole bowl.',
    swaps: { yog: ['skyr'], bread: ['wrap'], cucumber: ['pepper'], garlic: ['none'], oil: ['olive'] },
    steps: (a) => [
      'Stir the {yog} with ' +
        (a.garlic === 'none' ? '' : 'finely grated garlic and ') +
        'a splash of water until silky. Spread over a shallow bowl.',
      'Bring a small pan of water to a gentle simmer. Slip in the eggs one at a time. Poach until both whites and yolks are firm, then lift out with a slotted spoon.',
      'Toast the {bread} and slice the {cucumber}. Warm the {oil} gently with smoked paprika and chilli flakes for 20 seconds. Take off the heat before the spices scorch.',
      'Nestle the warm eggs in the cool sauce. Drizzle over the red oil and serve with the {cucumber} and toasted {bread}.',
    ],
  },
  b5: {
    lesson:
      'Mashed fruit adds sweetness and moisture. Leaving a few oats whole gives you a golden top and a soft centre.',
    swaps: { blue: ['berry'], milk: ['milk1'], banana: ['mango'], yog: ['skyr'], nut: ['choc', 'none'] },
    steps: (a) => [
      'Heat the oven to 180°C. Mash the ripe {banana}. Beat in the egg and {milk}, then stir in oats and cinnamon.',
      'Fold through most of the {blue}. Pour into a shallow ovenproof dish. Scatter over the remaining fruit' +
        (a.nut === 'nut' ? ' and chopped almonds.' : '.'),
      'Bake for 20–25 minutes until the centre is set and reaches 71°C. Larger portions may take longer.',
      'Rest for 5 minutes. Spoon the cold {yog} on top' +
        (a.nut === 'choc' ? ' and finish with chopped dark chocolate.' : '.'),
    ],
  },
  b6: {
    lesson:
      'Slightly stale bread soaks up the egg mixture without falling apart. Crushing warm berries makes a quick sauce with very little sweetener.',
    swaps: { milk: ['milk1'], yog: ['skyr'], berry: ['blue'], honey: ['none'], oil: ['olive'] },
    steps: (a) => [
      'Heat the {berry} with a spoonful of water. Boil for at least 1 minute, then crush with a fork' +
        (a.honey === 'none' ? '.' : ' and stir in the honey.'),
      'Whisk the egg, {milk} and a pinch of cinnamon in a shallow dish. Let thick slices of wholegrain bread soak up the mixture on both sides.',
      'Heat the {oil} over medium heat. Fry until golden on both sides, cooking any extra egg mixture alongside. Cook the centre to 71°C.',
      'Cut into triangles. Add a thick spoonful of {yog} and pour the warm berry sauce over the top.',
    ],
  },
  d11: {
    lesson: 'Stir in the dairy off the heat. A little warm water makes a glossy sauce without cream.',
    swaps: {
      salmon: ['thigh', 'breast'],
      pasta: ['white', 'rice'],
      spinach: ['cabbage'],
      yog: ['skyr'],
      lemon: ['none'],
      garlic: ['none'],
      oil: ['olive'],
    },
    steps: (a) => [
      a.pasta === 'pasta'
        ? 'Boil the wholewheat pasta until just tender. Save a mug of cooking water before draining.'
        : 'Cook {pasta} according to the pack. Set aside a mug of hot water.',
      'Cut the {salmon} into even chunks. Sear in {oil} until the centre reaches ' +
        (a.salmon === 'salmon' ? '63°C.' : '74°C.') +
        ' Transfer to a clean plate.',
      (a.spinach === 'spinach'
        ? 'Cook the frozen spinach in the pan according to the pack. Let excess water evaporate.'
        : 'Finely slice the cabbage and fry it in the same pan until tender.') +
        (a.garlic === 'none' ? '' : ' Add minced garlic for the last minute.'),
      'Whisk {yog} with ' +
        (a.lemon === 'none' ? '' : '{lemon}, ') +
        'black pepper and a splash of warm water from the mug. Take the pan off the heat. Fold the sauce and {pasta} through the greens and add the {salmon} on top.',
    ],
  },
  s4: {
    lesson:
      'Blend the fruit and dairy first. Add the milk in stages to control the thickness. Ripe fruit adds sweetness without syrup.',
    swaps: { mango: ['berry', 'blue'], banana: ['kiwi'], yog: ['skyr'], milk: ['milk1'] },
    steps: () => [
      'Weigh the edible fruit, discarding peels and stones. Cut into chunks.',
      'Blend the {mango}, {banana} and {yog} until smooth. Pour in the cold {milk} a little at a time.',
      'Taste and add a pinch of cinnamon if you like. Serve cold. For a thicker drink, freeze the chopped fruit ahead.',
    ],
  },
  s5: {
    lesson:
      'A thin drizzle of topping spreads further. Keep the base cold and add the finishing touches just before serving.',
    swaps: { yog: ['skyr'], berry: ['blue'], choc: ['honey'], nut: ['oats', 'none'] },
    steps: (a) => [
      'Split the banana lengthwise and spoon the cold {yog} between the halves. Add the {berry}.',
      a.choc === 'choc'
        ? 'Melt the dairy-free chocolate in a dry bowl in short microwave bursts, stirring every 10 seconds. Drizzle it over the cold topping.'
        : 'Drizzle the honey over the fruit.',
      (a.nut === 'none'
        ? ''
        : a.nut === 'nut'
          ? 'Scatter chopped almonds over the top. '
          : 'Sprinkle the oats on top. ') + 'Serve immediately.',
    ],
  },
}
const quickPhotos = ['s11', 's12', 's13', 's14']
const optionPhotos = ['s9', 's10', 'l12', 'b7']
const timingPhotos = ['s6', 's7', 's8', 'l11']
const photoOrder = [
  'd9',
  'd8',
  'd10',
  'l8',
  'l10',
  'l9',
  'b4',
  'b5',
  'b6',
  'd11',
  's4',
  's5',
  ...timingPhotos,
  ...optionPhotos,
  ...quickPhotos,
]
function collectionPhoto(id, cls) {
  if (fresh[id]) return freshPhoto(id, cls)
  const sheetName = quickPhotos.includes(id)
    ? 'quick-bites'
    : optionPhotos.includes(id)
      ? 'options'
      : 'preworkout'
  const tile = (
    sheetName === 'quick-bites' ? quickPhotos : sheetName === 'options' ? optionPhotos : timingPhotos
  ).indexOf(id)
  if (tile >= 0)
    return `<svg class="dishPhoto ${cls}" aria-hidden="true" viewBox="${(tile % 2) * 627 + 5} ${Math.floor(tile / 2) * 627 + 5} 617 617" preserveAspectRatio="xMidYMid slice"><image href="./images/${sheetName}.webp" width="1254" height="1254"/></svg>`
  const index = photoOrder.indexOf(id)
  return `<svg class="dishPhoto ${cls}" aria-hidden="true" viewBox="${(index % 3) * 362 + 4} ${Math.floor(index / 3) * 362 + 4} 354 354" preserveAspectRatio="xMidYMid slice"><image href="./images/collection.webp" width="1086" height="1448"/></svg>`
}
function specialName(id, a) {
  const base = title(id)
  if (id === 's16')
    return (
      (a.berry === 'blue' ? 'Blueberry' : 'Raspberry') +
      ' almond ' +
      (a.yog === 'skyr' ? 'Skyr' : 'yoghurt') +
      ' cup'
    )
  if (id === 's18' && a.honey === 'jam') return 'Warm apple & jam toast'
  if (id === 'b14' && a.yog !== 'skyr') return 'Menemen with garlic yoghurt'
  if (id === 'b17' && a.blue === 'berry') return 'Lemon raspberry oat pot'
  if ((id === 'd20' || id === 'l14') && a.penne === 'pasta') return base.replace('penne', 'pasta')
  switch (id) {
    case 's12':
      return a.honey === 'jam' ? 'Jam bagel' : base
    case 's14':
      return (
        (a.honey === 'none' ? '' : 'Honey ') + (a.mango === 'orange' ? 'orange' : 'mango') + ' smoothie'
      )
    case 's9':
      return a.jam === 'honey' ? 'Banana & honey rice cakes' : base
    case 's10':
      return a.mango === 'orange' ? 'Orange oat smoothie' : base
    case 's6':
      return a.corn === 'oats' ? 'Banana oat bowl' : base
    case 's7':
      return a.honey === 'none' ? 'Banana now, toast later' : base
    case 's8':
      return a.kiwi === 'banana' ? 'Cinnamon egg toast & banana' : base
    case 'd9':
      return a.orange === 'mango' ? 'Crispy mango chicken' : base
    case 'd8':
      return a.beef === 'beef' ? base : 'Chicken bibimbap'
    case 'd10':
      return (
        (a.mango === 'orange' ? 'Orange' : 'Mango') +
        (a.salmon === 'salmon' ? ' salmon' : ' chicken') +
        (a.wrap === 'wrap' ? ' tacos' : ' toasts')
      )
    case 'l8':
      return (
        (a.garlic === 'none' ? 'Chicken' : 'Garlic chicken') +
        (a.wrap === 'wrap' ? ' gyros' : ' sandwich')
      )
    case 'l10':
      return (
        'Chilli ' +
        (a.peanut === 'nut' ? 'almond' : 'peanut') +
        (a.pasta === 'pasta' ? ' noodles' : ' rice bowl')
      )
    case 'l9':
      return (
        a.beef === 'breast'
          ? { wrap: 'Chicken tacos', bun: 'Chicken burger', bread: 'Chicken sandwich' }
          : { wrap: base, bun: 'Smash burger', bread: 'Smash burger sandwich' }
      )[a.wrap]
    case 'b5':
      return a.blue === 'berry' ? 'Raspberry baked oats' : base
    case 'b6':
      return a.berry === 'blue' ? 'Blueberry French toast' : base
    case 'd11':
      return (
        (a.lemon === 'none' ? 'Creamy' : 'Lemon') +
        (a.salmon === 'salmon' ? ' salmon' : ' chicken') +
        (a.pasta === 'pasta' ? ' pasta' : ' rice')
      )
    case 's4':
      return a.mango === 'mango' ? base : 'Berry smoothie'
    case 's5':
      return a.choc === 'honey' ? 'Honey banana split' : base
    default:
      return base
  }
}
function specialSteps(m) {
  const a = m.map,
    steps = collection[m.id].steps(a, m)
  if (m.q.egg && m.q.egg % 55) {
    const scramble =
      'Beat the egg, weigh the portion without shell and scramble it in a nonstick pan until fully set.'
    if (m.id === 'b4') steps[1] = scramble
    else if (m.id === 'd8') steps[3] = scramble
    else steps.unshift('Beat the egg and weigh the portion without shell.')
  }
  if ((m.q.berry || m.q.blue) && m.id !== 'b6')
    steps.unshift('If using imported frozen berries, boil for at least 1 minute and cool before use.')
  return steps.filter(Boolean).map((s) => s.replace(/\{(\w+)\}/g, (_, k) => word(a[k])))
}
function inspiration(id) {
  const url = DATA.sources[id]
  if (!url) return ''
  const publisher = {
    'www.matprat.no': 'MatPrat',
    'www.godfisk.no': 'Godfisk',
    'www.tine.no': 'TINE',
    'www.bbcgoodfood.com': 'Good Food',
  }[new URL(url).hostname]
  return `<p class="small inspiration">Adapted from <a href="${url}" target="_blank" rel="noopener noreferrer">${publisher} ↗</a>. Nutrition uses the portions above.</p>`
}
