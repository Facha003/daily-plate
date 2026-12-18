'use strict'
// Component amounts are edible grams for one serving, before substitutions.
// ! steps are shared cooking techniques. {roles} follow swaps in kitchen.js.
const cookbook = {
  b1: {
    minutes: 12,
    title: 'Honey almond clusters',
    tip: 'Cool the clusters on a plate before they touch the yoghurt. Hot oats steam and soften in the bowl.',
    groups: {
      'Skillet crunch': {
        oats: 56,
        nut: 14,
        butter: 4,
        honey: 12,
        cinnamon: 0.5,
      },
      'Cold bowl': {
        yog: 210,
        berry: 100,
      },
    },
    steps: [
      '!berry',
      '!granola',
      'Crush a third of the fruit with a fork. Fold the juice through the cold dairy once so you still see streaks.',
      'Add the whole fruit. Break the cold clusters over it at the last moment.',
    ],
  },
  b2: {
    minutes: 5,
    title: 'Dark cocoa and ripe banana',
    tip: 'A ripe banana sweetens cocoa. Mixing the cocoa with warm milk first gets rid of the dusty pockets.',
    groups: {
      'Chocolate base': {
        milk: 135,
        cocoa: 5,
        honey: 8,
      },
      'Overnight jar': {
        oats: 58,
        yog: 155,
        banana: 100,
      },
      Finish: {
        choc: 12,
      },
    },
    steps: [
      '!berry',
      'Warm a little of the {milk} for 15 seconds in the microwave. Rub the cocoa and honey into it until shiny. Whisk in the remaining milk.',
      'Mash half the fruit. Stir it into the chocolate milk and cold dairy.',
      '!overnight',
      'Slice the remaining fruit and scatter it over the top with the {choc} just before eating.',
    ],
  },
  b3: {
    minutes: 20,
    title: 'Golden banana pancakes',
    tip: 'Small pancakes turn cleanly. Let the oats hydrate and wait for the edges to set before flipping.',
    groups: {
      Batter: {
        oats: 50,
        egg: 110,
        banana: 90,
        cinnamon: 0.6,
      },
      Pan: {
        oil: 4,
      },
      'Berry compote': {
        berry: 85,
        honey: 8,
      },
      'On the side': {
        yog: 85,
      },
    },
    steps: [
      '!berry',
      'Simmer the topping fruit with honey over medium heat for 2–3 minutes, crushing just enough to make a thick syrup. Set aside.',
      '!pancakes',
      'Serve the warm compote over the stack. Keep the chilled dairy alongside.',
    ],
  },
  b4: {
    minutes: 15,
    title: 'Çılbır with red pepper butter',
    tip: 'A cool garlic base and a warm butter drizzle give each bite contrast. Stop heating as soon as the pepper foams.',
    groups: {
      'Garlic yoghurt': {
        yog: 145,
        garlic: 2,
        mint: 3,
      },
      'Chilli butter': {
        oil: 8,
        paprika: 1,
        cayenne: 0.6,
      },
      'Eggs and toast': {
        egg: 110,
        bread: 85,
        cucumber: 95,
        salt: 0.5,
      },
    },
    steps: [
      '[Finely grate the {garlic} into the dairy. ]Mix in half the salt and spread on a plate. Slice the {cucumber}. Tear the mint.',
      'Bring 5 cm of water to a bare simmer. Crack the eggs into individual cups and slide into the water. Poach 5–7 minutes, until whites and yolks are set. Lift out and drain well.',
      'Toast the {bread} until the edges are golden. Warm the {oil} in a small pan over low heat. Take off the heat and stir in paprika and cayenne for 10 seconds.',
      'Nestle eggs into the cold base. Add remaining salt, the warm red drizzle and mint. Serve with the toast and sliced vegetables.',
    ],
  },
  b5: {
    minutes: 35,
    title: 'Blueberry crumble oats',
    tip: 'Spread the batter in a shallow dish. A deep mug leaves a wet centre long after the edges have dried out.',
    groups: {
      'Baked oats': {
        oats: 55,
        egg: 55,
        milk: 95,
        banana: 70,
        cinnamon: 0.6,
      },
      Crumble: {
        blue: 90,
        nut: 10,
        honey: 8,
      },
      'Cold side': {
        yog: 120,
      },
    },
    steps: [
      'Heat the oven to 190°C conventional. Line a shallow 15 cm oven dish with baking paper.',
      '!berry',
      'Mash the {banana} and beat in the egg and milk. Fold in cinnamon and oats. Pour into the dish.',
      'Dot with berries. Drizzle honey over the top[ and scatter chopped {nut} over it].',
      'Bake 22–27 minutes, until the edges lift, the centre no longer ripples and it reaches 71°C. Rest 3 minutes. Serve the cold dairy separately.',
    ],
  },
  b6: {
    minutes: 18,
    title: 'Raspberry compote on French toast',
    tip: 'Dry the bread surface first. A shallow dip keeps the middle custardy without turning it to wet sponge.',
    groups: {
      Custard: {
        egg: 55,
        milk: 55,
        cinnamon: 0.6,
      },
      Toast: {
        bread: 100,
        oil: 6,
      },
      'Fruit sauce': {
        berry: 95,
        honey: 13,
      },
      'Serve separately': {
        yog: 135,
      },
    },
    steps: [
      '!berry',
      'Simmer the berries[ with {honey}] in a small pan over medium heat for 3–5 minutes. Stop when a spoon leaves a trail. Take off the heat.',
      '!french',
      'Pour the berry sauce along the centre, leaving the browned edges dry. Serve the dairy cold on the side.',
    ],
  },
  b7: {
    minutes: 28,
    title: 'Crisp hash with pepper relish',
    tip: 'Steam-drying the potato cubes and squeezing the greens keeps the skillet hot enough to make a crust.',
    groups: {
      Potatoes: {
        potato: 205,
        oil: 6,
        paprika: 1.5,
        salt: 0.7,
      },
      'Eggs and greens': {
        egg: 165,
        spinach: 75,
        pepper: 70,
        garlicDust: 0.8,
        cayenne: 0.5,
      },
      'Relish and toast': {
        parsley: 6,
        lemon: 7,
        bread: 40,
      },
    },
    steps: [
      'Cut potatoes into 1 cm cubes. Simmer in a saucepan 6–8 minutes until just tender. Drain and let steam escape for 2 minutes.',
      '!greens',
      'Mix chopped parsley with lemon. Dice the {pepper}. Warm the oil in a large frying pan on medium-high.',
      'Spread the potatoes in one layer. Leave for 3 minutes, then turn and add the diced vegetable. Cook 3–4 minutes. Lower the heat and toss in the drained greens, spices and salt for 20 seconds.',
      'Make hollows for the eggs. Crack them in, cover and cook on low for 4–6 minutes until the whites and yolks are set. Toast the bread. Spoon the parsley relish over the eggs.',
    ],
  },
  b8: {
    minutes: 18,
    title: 'Salsa roja breakfast wrap',
    tip: 'Drain the salsa and keep excess filling beside the wrap. An overfilled tortilla splits as it browns.',
    groups: {
      Chicken: {
        breast: 110,
        oil: 4,
        paprika: 1.5,
        garlicDust: 0.8,
        cayenne: 0.6,
        salt: 0.3,
      },
      Crunch: {
        pepper: 50,
        cabbage: 35,
      },
      'Onion salsa': {
        red: 15,
        lime: 8,
        salsa: 35,
      },
      Wrap: {
        egg: 110,
        wrap: 60,
      },
    },
    steps: [
      'Dice the red onion, toss with lime and salsa and leave in a sieve over a bowl. Shred the vegetables finely. Beat the eggs separately.',
      '!chicken',
      'Stir-fry the shredded vegetables in the same pan for 90 seconds. Transfer to the chicken plate.',
      '!scramble',
      'Warm the tortilla in the dry pan for 10 seconds per side. Add a narrow strip of chicken, egg, vegetables and drained salsa. Roll tightly. Brown seam-side down for 40 seconds. Serve extra filling alongside.',
    ],
  },
  b9: {
    minutes: 20,
    title: 'Masala omelette and mint relish',
    tip: 'Keep most of the filling beside the folded eggs. A mound of wet vegetables tears a two-egg omelette.',
    groups: {
      'Mint relish': {
        mint: 4,
        lemon: 8,
      },
      Chicken: {
        breast: 95,
        paprika: 1,
        cayenne: 0.6,
        salt: 0.5,
      },
      Filling: {
        yellow: 22,
        root: 4,
        pepper: 55,
        spinach: 65,
      },
      Omelette: {
        egg: 110,
        oil: 6,
        peppercorn: 0.3,
        bread: 80,
      },
    },
    steps: [
      'Chop mint and mix with lemon in a cup. Mince the onion, grate ginger and dice the {pepper}. Beat the eggs with black pepper.',
      '!greens',
      '!chickenHalf',
      'Brown the onion and {pepper} over medium heat for 3 minutes. Stir in ginger for 20 seconds, then the greens. When the pan is dry, tip onto the chicken plate. Toast the bread.',
      'Wipe the pan. Warm remaining oil over medium-low. Pour in the eggs and pull the set edges inward for 30 seconds, tilting to fill gaps.',
      'When just a thin film remains, put a narrow line of hot filling on one half. Fold and cook 1–2 minutes until set at 71°C. Serve with relish, toast and the remaining filling.',
    ],
  },
  b10: {
    minutes: 15,
    title: 'Butter-soft eggerøre with chicken',
    tip: 'Make the eggs last in a clean pan. Tomato juice goes into the relish, away from the toast.',
    groups: {
      Chicken: {
        thigh: 100,
        paprika: 1,
        garlicDust: 0.7,
        cayenne: 0.5,
        salt: 0.4,
      },
      'Tomato relish': {
        tomato: 100,
        onion: 12,
        lemon: 6,
      },
      'Eggs and toast': {
        egg: 110,
        butter: 6,
        bread: 80,
      },
    },
    steps: [
      'Dice the tomato, drain in a sieve and toss with sliced spring onion and lemon. Beat the eggs in a bowl.',
      '!chickenHalf',
      'Toast the bread until crisp. Wipe the pan, return to low heat and melt the remaining butter until foamy.',
      '!scramble',
      'Layer the hot chicken and eggs on the toast. Lift the relish out of its juices and spoon on top just before eating.',
    ],
  },
  b11: {
    minutes: 24,
    title: 'Smoky beef and crisp potato burritos',
    tip: 'Grating and squeezing the potato gives it a head start. Brown the mince separately so it tastes grilled.',
    groups: {
      'Potato crust': {
        potato: 100,
        oil: 4,
      },
      'Spiced beef': {
        beef: 100,
        paprika: 1.6,
        garlicDust: 0.8,
        oregano: 0.5,
        cayenne: 0.7,
        salt: 0.3,
      },
      'Egg filling': {
        egg: 55,
        spinach: 40,
        wrap: 80,
      },
      'Lime salsa': {
        red: 15,
        lime: 9,
        salsa: 45,
      },
    },
    steps: [
      'Mix diced onion, lime and salsa. Beat the egg. Grate the potato and squeeze firmly in a clean towel.',
      '!greens',
      'Heat oil in a wide pan on medium-high. Press potato into a thin layer. Fry 3–4 minutes per side until tender with a brown crust. Transfer to a plate.',
      '!mince',
      'Fold in the greens and broken-up potato. Reduce heat to low, add the beaten egg and stir for 1–2 minutes until set at 71°C.',
      'Warm the tortillas. Roll the filling tightly inside, keeping the salsa separate. Toast each seam for 40 seconds. Dip the cut ends in salsa.',
    ],
  },
  b12: {
    minutes: 16,
    title: 'Chilli avocado toast',
    tip: 'Lemon and fresh chilli cut the richness of the avocado. Drain tomato slices so the bread stays crisp.',
    groups: {
      Chicken: {
        breast: 120,
        oil: 4,
        garlicDust: 1,
        paprika: 1.3,
        salt: 0.4,
      },
      'Avocado smash': {
        avocado: 60,
        redChilli: 6,
        lemon: 9,
      },
      Toast: {
        egg: 55,
        tomato: 80,
        bread: 86,
      },
    },
    steps: [
      'Slice tomato and pat dry. Mash avocado coarsely with lemon and finely chopped chilli.',
      '!chickenHalf',
      'Toast the bread on both sides until firm. Add the rest of the oil to the pan on medium-low. Crack in the egg, cover and cook 4–6 minutes until white and yolk are set.',
      'Spread avocado to the edges. Add tomato and chicken, then the egg. Serve while the base still crackles.',
    ],
  },
  b13: {
    minutes: 27,
    title: 'Ginger chicken and sesame eggs',
    tip: 'Keep the pan hot and the sauce concentrated. Soy and toasted seeds season the rice without soaking it.',
    groups: {
      Rice: {
        white: 55,
      },
      Chicken: {
        thigh: 100,
        oil: 4,
      },
      Glaze: {
        soy: 10,
        root: 5,
        garlic: 3,
        cayenne: 0.6,
        vinegar: 5,
      },
      'Eggs and greens': {
        spinach: 75,
        egg: 110,
        sesame: 3,
        onion: 15,
      },
    },
    steps: [
      '!rice',
      '!greens',
      'Toast sesame in a dry skillet on medium for 45 seconds and tip into a cup. Grate garlic and ginger and mix with soy, cayenne and vinegar.',
      '!chickenHalf',
      'Pour in the glaze and toss for 30 seconds until glossy. Spoon over the rice. Warm the greens in the pan until steaming and set beside the chicken.',
      'Wipe the pan. Fry eggs in the remaining oil over medium-low heat, covered, 4–6 minutes until fully set. Add to the bowl with the seeds and sliced spring onion.',
    ],
  },
  b14: {
    minutes: 18,
    title: 'Menemen with a cool garlic dip',
    tip: 'Cook the tomatoes down before adding eggs. Excess water dilutes the pepper flavour and makes the eggs weep.',
    groups: {
      'Pepper base': {
        pepper: 100,
        crushed: 155,
        paprika: 1.5,
        cayenne: 0.6,
        oil: 7,
        salt: 0.5,
      },
      'Eggs and bread': {
        egg: 110,
        bread: 80,
      },
      'Garlic dip': {
        yog: 135,
        garlic: 2,
        mint: 3,
      },
    },
    steps: [
      'Grate garlic into the dairy with chopped mint. Leave in a separate bowl. Beat the eggs lightly.',
      'Dice the {pepper} finely. Soften in the oil over medium heat for 4 minutes. Add paprika and cayenne, stir for 10 seconds, then add tomatoes and salt.',
      'Bubble 5–7 minutes until the mixture holds a line drawn with a spatula. Toast the bread.',
      'Turn heat to low. Add eggs and fold slowly for 2–3 minutes until set at 71°C but still glossy. Serve straight from the pan with the dip and bread.',
    ],
  },
  b15: {
    minutes: 16,
    title: 'Salmon brødskiver and quick pickles',
    tip: 'A sharp cucumber pickle lifts rich salmon. Drain it before it touches the open sandwiches.',
    groups: {
      Pickle: {
        cucumber: 85,
        onion: 10,
        vinegar: 8,
        redChilli: 5,
      },
      Salmon: {
        salmon: 85,
        lemon: 8,
        salt: 0.4,
      },
      'Eggs and toast': {
        egg: 110,
        bread: 80,
        butter: 4,
      },
    },
    steps: [
      'Thinly slice the {cucumber}, spring onion and chilli. Toss with vinegar. Beat eggs in a separate bowl.',
      'Pat the salmon dry and season with salt. Sear in a nonstick pan over medium heat for 3–4 minutes each side until opaque and 63°C inside. Flake on a clean plate with lemon.',
      'Toast the bread. Wipe the pan and melt the butter over low heat.',
      '!scramble',
      'Spread eggs on the toast, top with flaked salmon and finish with the drained pickle.',
    ],
  },
  b16: {
    minutes: 16,
    title: 'Butter-browned banana French toast',
    tip: 'The butter and caramelised banana belong on the toast. Keep the cold side separate so the crust stays crisp.',
    groups: {
      Custard: {
        egg: 55,
        milk: 40,
        cinnamon: 0.6,
      },
      Toast: {
        bread: 90,
        oil: 7,
      },
      'Caramelised fruit': {
        banana: 90,
        honey: 9,
        peanut: 10,
      },
      'Cold side': {
        yog: 165,
      },
    },
    steps: [
      'Choose thick slices of bread. Cut the ripe banana lengthways. Leave the cold dairy in a separate bowl.',
      '!french',
      'With the toast resting on a rack, melt the reserved butter over medium heat. Lay the banana cut-side down and leave for 60–90 seconds until amber. Flip for 20 seconds and turn off the heat.',
      'Lay the banana on the toast. Drizzle honey over the fruit[ and add a thin ribbon of {peanut}]. Serve immediately.',
    ],
  },
  b17: {
    minutes: 15,
    title: 'Blueberry compote with a hint of lemon',
    tip: 'Simmer the fruit until the juice thickens. A small amount of lemon brightens the honey without making the oats sour.',
    groups: {
      'Oat base': {
        oats: 62,
        yog: 220,
        milk: 45,
      },
      Compote: {
        blue: 110,
        honey: 13,
        lemon: 4,
      },
      Crunch: {
        nut: 16,
      },
    },
    steps: [
      '!berry',
      'Simmer the berries and honey for 3–4 minutes over medium heat. When the juice coats a spoon, switch off, stir in lemon and spread on a plate to cool.',
      'Mix oats with milk and cold dairy. Let them soften for 8 minutes while the berries cool.',
      'Toast chopped almonds in a dry pan over medium heat 2 minutes. Cool, then layer the oat base with the compote and finish with the nuts.',
    ],
  },
  quick: {
    minutes: 3,
    title: 'Banana cream and almond crunch',
    tip: 'Use ripe fruit to soften the oats. A little chopped almond at the end gives contrast without another pan.',
    groups: {
      Bowl: {
        yog: 280,
        oats: 75,
        banana: 125,
      },
      Topping: {
        nut: 16,
        honey: 9,
      },
    },
    steps: [
      '!berry',
      'Mash half the ripe fruit and stir through the cold dairy. Fold in the {oats}. If using oats, leave 2 minutes to soften.',
      'Slice the rest of the fruit. Top with {nut} and a thin drizzle of honey. Eat before the topping softens.',
    ],
  },
  s1: {
    minutes: 16,
    title: 'Smoky lime eggs with fruit',
    tip: 'Keep the chilli on the eggs. The cold fruit and milk make a clean finish.',
    groups: {
      Eggs: {
        egg: 110,
        paprika: 0.8,
        cayenne: 0.3,
        lime: 6,
        salt: 0.3,
      },
      Fruit: {
        kiwi: 80,
      },
      Drink: {
        milk: 400,
      },
    },
    steps: [
      '!berry',
      '!boil',
      'Mix lime, salt, paprika and cayenne into a paste. Halve the eggs, dab the paste onto the yolks and eat alongside the sliced fruit.',
      'Serve milk cold or warm it until steaming. Split into two drinks if preferred.',
    ],
  },
  s2: {
    minutes: 5,
    title: 'Kiwi, banana and toasted almonds',
    tip: 'Ripe banana rounds out the acidity of kiwi. Add the kiwi last so its juice stays out of the dairy until you eat.',
    groups: {
      Fruit: {
        kiwi: 80,
        banana: 65,
      },
      'Cold bowl': {
        yog: 200,
        honey: 5,
      },
      Crunch: {
        nut: 15,
      },
      'Optional drink': {
        milk: 300,
      },
    },
    steps: [
      '!berry',
      '!nuts',
      'Mash the ripe banana with honey and swirl through the chilled dairy.',
      'Dice the {kiwi} and spoon on just before eating. Scatter the cooled topping over it.[ Serve {milk} separately.]',
    ],
  },
  s3: {
    minutes: 6,
    title: 'Warm cinnamon milk and kiwi crunch',
    tip: 'Cinnamon works in warm milk. Keeping the kiwi separate prevents the drink from splitting.',
    groups: {
      Drink: {
        milk: 220,
        cinnamon: 0.4,
      },
      'Fruit cup': {
        yog: 150,
        kiwi: 80,
        honey: 8,
      },
      Topping: {
        nut: 10,
      },
    },
    steps: [
      '!berry',
      '!nuts',
      'Warm the milk on low for 2–3 minutes until there is steam but no bubbles. Whisk in the cinnamon until foamy.',
      'Spoon honey over the dairy. Top with diced {kiwi} and the cooled topping. Serve beside the warm milk.',
    ],
  },
  s4: {
    minutes: 5,
    title: 'Ripe mango lassi',
    tip: 'Ripe mango and cold dairy need very little seasoning. Use the banana for body and add milk only after the fruit is smooth.',
    groups: {
      Fruit: {
        mango: 90,
        banana: 120,
      },
      Lassi: {
        yog: 150,
        milk: 155,
        cardamom: 0.2,
      },
    },
    steps: [
      '!berry',
      'Peel the ripe fruit where needed and cut into 2 cm pieces.',
      'Blend the fruit with the cold dairy and cardamom for 25 seconds, until no fibres are visible. Scrape down the jug.',
      'Pour in the cold milk. Blend another 10 seconds and serve immediately, before the foam settles.',
    ],
  },
  s5: {
    minutes: 8,
    title: 'Banana split with chocolate shards',
    tip: 'Dark chocolate is the topping. Let the berry syrup cool so the chocolate keeps its snap.',
    groups: {
      Fruit: {
        banana: 105,
        berry: 70,
      },
      'Cold scoop': {
        yog: 165,
      },
      Topping: {
        choc: 13,
        nut: 7,
      },
    },
    steps: [
      '!berry',
      'Crush half the berries. Simmer with the remaining berries over medium heat for 2–3 minutes until glossy. Cool on a plate.',
      'Split the banana lengthways. Nestle a scoop of chilled dairy between the halves.',
      'Spoon the cooled berries over the top. Finish with {choc}[ and {nut}] just before eating.',
    ],
  },
  s6: {
    minutes: 4,
    title: 'Banana cereal crunch',
    tip: 'Add the cereal last. A ripe mashed banana sweetens the cream without soaking the crunchy layer.',
    groups: {
      Cream: {
        yog: 120,
        banana: 75,
      },
      Crunch: {
        corn: 40,
        cinnamon: 0.5,
      },
      Drink: {
        milk: 95,
      },
    },
    steps: [
      'Mash half the banana into the dairy with cinnamon until smooth. Slice the rest over it.',
      '!cereal',
      'Serve milk separately so the topping stays crisp.',
    ],
  },
  s7: {
    minutes: 5,
    title: 'Honey banana and crisp toast',
    tip: 'Keep the toast dry until you are ready for the second half. The fruit is sweet enough to stand alone.',
    groups: {
      'Before training': {
        banana: 120,
        honey: 15,
      },
      'After training': {
        bread: 25,
        yog: 110,
        milk: 150,
        cinnamon: 0.5,
      },
    },
    steps: [
      'Slice the banana[ and drizzle with {honey}]. Eat before training if splitting the snack.',
      'Keep dairy and milk refrigerated. Afterwards, toast the bread 2–3 minutes to deep gold. Rest it upright for 30 seconds so steam escapes.',
      'Stir cinnamon into the dairy and serve it as a dip with the hot toast. Drink the milk separately.',
    ],
  },
  s8: {
    minutes: 13,
    title: 'Cinnamon custard toast',
    tip: 'Sweeten the custard lightly, then brown slowly. The egg should set inside before the outside gets too dark.',
    groups: {
      Custard: {
        egg: 55,
        milk: 250,
        cinnamon: 0.6,
      },
      Toast: {
        bread: 45,
        butter: 3,
        honey: 6,
      },
      Fruit: {
        kiwi: 80,
      },
    },
    steps: [
      'Cut the fruit and set aside. Whisk egg, cinnamon and {milkPart} g of the milk in a shallow dish. Keep the rest cold.',
      'Quickly dip both sides of the bread. Let excess custard drip back into the dish.',
      'Melt butter over medium-low heat. Cook bread 2–3 minutes per side, until golden and set at 71°C. Cook leftover custard beside it until set at 71°C.',
      'Drizzle honey on the hot toast. Serve with the fruit and remaining milk.',
    ],
  },
  s9: {
    minutes: 3,
    title: 'Jam and banana rice cakes',
    tip: 'The jam acts as glue. Assemble at the last moment to keep the rice cakes brittle.',
    groups: {
      'Before training': {
        cakes: 32,
        jam: 20,
        banana: 90,
      },
      'After training': {
        milkSoy: 215,
      },
    },
    steps: [
      'Cut banana into thin coins. Leave the rice cakes sealed until you are ready to eat.',
      'Spread {jam} edge to edge and press banana slices into it. Eat immediately.',
      'Shake the chilled soy drink and save it for after training if splitting the snack.',
    ],
  },
  s10: {
    minutes: 6,
    title: 'Mango oat smoothie',
    tip: 'Grinding the oats first prevents a gritty drink. The small amount of fresh ginger keeps the sweet fruit lively.',
    groups: {
      Smoothie: {
        oats: 25,
        milkSoy: 300,
        banana: 80,
        mango: 100,
      },
      Finish: {
        root: 2,
      },
    },
    steps: [
      'Pulse dry oats in a blender for 15 seconds to a flour. Add half the soy drink, swirl and leave 3 minutes.',
      'Peel the fruit. Add the fruit and finely grated ginger. Blend 30 seconds.',
      'Add the rest of the cold soy drink and blend 15 seconds until silky. Serve before the oats thicken further.',
    ],
  },
  s11: {
    minutes: 2,
    title: 'Soft dates and chilled side',
    tip: 'Use plump dates and keep the pre-training bite simple. Save the chilled side for later.',
    groups: {
      'Before training': {
        dates: 70,
      },
      'After training': {
        yog: 200,
      },
    },
    steps: [
      'Split dates lengthways, remove the pits and check the edible weight.',
      'Eat with water.',
      '!after',
    ],
  },
  s12: {
    minutes: 10,
    title: 'Warm bagel with honey',
    tip: 'A thin layer of honey melts into a freshly toasted bagel. Avoid closing the warm halves together or steam will soften them.',
    groups: {
      'Before training': {
        bagel: 85,
        honey: 15,
      },
      'After training': {
        yog: 100,
      },
    },
    steps: [
      'Bake the bagel according to the pack if needed. Split and toast cut-side up until golden at the edges, about 2–3 minutes.',
      'Spread the {honey} over both warm halves. Keep open until cool if packing.',
      '!after',
    ],
  },
  s13: {
    minutes: 2,
    title: 'Banana and chilled orange juice',
    tip: 'Leave the orange juice and dairy apart. Each stays smooth and the pre-training portion stays light.',
    groups: {
      'Before training': {
        banana: 120,
        juice: 250,
      },
      'After training': {
        yog: 200,
      },
    },
    steps: [
      'Peel the banana and weigh the edible fruit.',
      'Pour cold orange juice separately. Eat the banana and sip the juice.',
      '!after',
    ],
  },
  s14: {
    minutes: 4,
    title: 'Mango and lime cooler',
    tip: 'Just enough lime lifts ripe mango. Blend the soy drink in last and drink promptly.',
    groups: {
      Fruit: {
        mango: 100,
        banana: 100,
        honey: 15,
        lime: 5,
      },
      Smoothie: {
        milkSoy: 300,
      },
    },
    steps: [
      'Peel and chop the fruit.',
      'Blend with lime[ and {honey}] for 20 seconds until smooth.',
      'Add chilled soy drink and blend briefly for 10 seconds. Pour straight into a glass.',
    ],
  },
  s15: {
    minutes: 15,
    title: 'Pepper chicken and mint roll-ups',
    tip: 'Cut the filling thin and pat it dry. A thin stripe of dip holds the wrap together without making it wet.',
    groups: {
      Chicken: {
        breast: 90,
        paprika: 1.2,
        cayenne: 0.5,
        garlicDust: 0.6,
        oil: 4,
        salt: 0.4,
      },
      'Mint dip': {
        yog: 40,
        mint: 3,
        lemon: 5,
      },
      Wrap: {
        wrap: 40,
        cucumber: 45,
        pepper: 35,
      },
    },
    steps: [
      'Chop mint finely. Mix with the dairy and lemon in a clean cup. Cut the vegetables into matchsticks and pat dry.',
      '!chicken',
      'Warm the wrap in a dry pan for 10 seconds per side. Spread a thin layer of dip. Add one row of chicken and vegetables. Keep extra filling alongside.',
      'Roll firmly. Rest seam-side down for 30 seconds, then slice across with a sharp knife. Serve with the remaining dip.',
    ],
  },
  s16: {
    minutes: 10,
    title: 'Honey almond sundae',
    tip: 'Sweeten the berries while they are warm. Cool them on a plate so the dairy stays thick.',
    groups: {
      'Berry ripple': {
        berry: 105,
        honey: 13,
      },
      Cup: {
        yog: 220,
        nut: 17,
      },
    },
    steps: [
      '!berry',
      'Simmer berries with honey over medium heat for 3 minutes. Mash half to thicken the juices and cool on a wide plate.',
      'Toast the chopped almonds in a dry pan for 2 minutes over medium heat until fragrant. Cool.',
      'Spoon the fruit over chilled dairy. Scatter almonds over it just before serving.',
    ],
  },
  s17: {
    minutes: 17,
    title: 'Mustard egg salad and cucumber',
    tip: 'A little mayonnaise rounds off mustard. Keep cucumber slices out of the egg salad so it stays creamy.',
    groups: {
      'Egg salad': {
        egg: 110,
        mustard: 5,
        onion: 9,
        mayo: 6,
        yog: 32,
        cayenne: 0.3,
        salt: 0.2,
      },
      Toast: {
        bread: 44,
        cucumber: 65,
      },
    },
    steps: [
      '!boil',
      'Stir mustard, mayonnaise, cold dairy, cayenne and finely sliced spring onion in a bowl. Chop the cooled eggs coarsely and fold into the dressing. Season with the salt.',
      'Toast the bread until firm. Slice the {cucumber} thinly and pat dry. Pile the salad on the toast and serve the slices alongside.',
    ],
  },
  s18: {
    minutes: 12,
    title: 'Butter-fried apple and honey',
    tip: 'Brown the apples before adding honey. Any earlier and the sugars scorch before the centres soften.',
    groups: {
      'Pan apples': {
        apple: 100,
        butter: 4,
        cinnamon: 0.7,
        honey: 8,
      },
      Serve: {
        bread: 42,
        yog: 214,
      },
    },
    steps: [
      'Core the apple and cut into slices about 4 mm thick. Melt butter over medium heat and lay the slices flat.',
      'Cook 2–3 minutes per side until golden with a little bite. Toast the bread while the second side cooks.',
      'Remove the pan from the heat, add cinnamon and {honey} and turn the slices to coat. Lift onto toast. Serve the cold dairy separately with any pan juices.',
    ],
  },
  s19: {
    minutes: 20,
    title: 'Smoky popcorn chicken',
    tip: 'A light coating crisps faster than a thick one. Keep the dip off the crust.',
    groups: {
      Chicken: {
        breast: 115,
        paprika: 1.6,
        garlicDust: 0.8,
        salt: 0.6,
        peppercorn: 0.3,
        starch: 15,
        oil: 5,
      },
      Dip: {
        yog: 65,
        lemon: 6,
        cayenne: 0.5,
        parsley: 4,
        cucumber: 80,
      },
    },
    steps: [
      'Mix chopped parsley, lemon, cayenne and dairy in a cup. Slice cucumber into sticks.',
      'Preheat air fryer to 195°C. Pat the chicken dry, cut into 2 cm pieces and rub with garlic powder, salt, paprika and pepper.',
      'Toss with cornstarch until just dusted. Brush with oil to moisten floury patches. Air-fry in one layer for 8–12 minutes, turning halfway, until crisp and 74°C inside.',
      'Rest 2 minutes on a rack. Serve cucumber and dip alongside.',
    ],
  },
  s20: {
    minutes: 6,
    title: 'Dark chocolate banana cream',
    tip: 'Bloom cocoa in warm milk for a glossy chocolate base. Ripe banana gives the drink enough sweetness.',
    groups: {
      Chocolate: {
        choc: 12,
        cocoa: 4,
        milk: 165,
      },
      Shake: {
        banana: 105,
        yog: 160,
      },
    },
    steps: [
      'Chop the chocolate. Heat a little of the measured milk in a cup until steaming.',
      'Whisk in the cocoa, add chocolate and stir until it melts.',
      'Mix with remaining cold milk to cool. Blend with a very ripe banana and chilled dairy for 30 seconds. Stop when the shake is glossy and smooth.',
    ],
  },
  l1: {
    minutes: 30,
    title: 'Shawarma chicken with mint sauce',
    tip: 'Dry spices cling to the meat. A separate mint sauce keeps the browned crust intact until the first bite.',
    groups: {
      Rice: {
        rice: 68,
      },
      Shawarma: {
        thigh: 190,
        paprika: 2,
        peppercorn: 0.5,
        cayenne: 0.8,
        cardamom: 0.2,
        salt: 1.1,
        oil: 4,
      },
      'Quick pickle': {
        red: 18,
        vinegar: 6,
      },
      'Chopped salad': {
        cucumber: 80,
        pepper: 80,
        cabbage: 80,
      },
      'Mint sauce': {
        yog: 45,
        garlic: 3,
        lemon: 6,
        mint: 3,
      },
    },
    steps: [
      '!marinate',
      '!rice',
      'Thinly slice the red onion into a bowl with vinegar. Leave 10 minutes. In a separate cup stir chopped mint[, grated {garlic}][ and {lemon}] into the dairy.',
      'Dice the salad vegetables and shred the leaves. Keep dry.',
      '!sear',
      'Layer the grain, crisp salad and hot chicken. Spoon the onion out of the vinegar and streak the mint sauce across the top.',
    ],
  },
  l2: {
    minutes: 30,
    title: 'Toasted chicken and lime salsa',
    tip: 'Dry the filling and brown the folded seam. Keep the dip outside so the tortilla crackles.',
    groups: {
      Chicken: {
        thigh: 175,
        paprika: 1.8,
        garlicDust: 1,
        cayenne: 0.7,
        salt: 0.4,
        oil: 5,
      },
      Salsa: {
        red: 15,
        lime: 8,
        salsa: 40,
      },
      Wraps: {
        wrap: 80,
        carrot: 75,
      },
      'Cool dip': {
        yog: 40,
        cucumber: 75,
        pepper: 60,
      },
    },
    steps: [
      '!marinate',
      'Finely dice red onion, mix with lime[ and {salsa}] and drain. Grate the {carrot} and pat dry. Slice the remaining vegetables into sticks. Set out the dip.',
      '!sear',
      '!wrap',
      'Dip the hot edges into the cold dairy. Serve sticks and extra filling alongside.',
    ],
  },
  l3: {
    minutes: 25,
    title: 'Black pepper and ginger stir-fry',
    tip: 'Coarse black pepper smells floral when briefly heated. Reducing the glaze before returning the meat prevents overcooking.',
    groups: {
      Rice: {
        rice: 65,
      },
      Chicken: {
        thigh: 190,
        oil: 6,
      },
      Vegetables: {
        carrot: 85,
        pepper: 75,
        onion: 18,
      },
      'Pepper glaze': {
        peppercorn: 1.1,
        root: 7,
        garlic: 5,
        soy: 12,
        honey: 5,
        vinegar: 5,
        cayenne: 0.6,
      },
    },
    steps: [
      '!rice',
      'Slice the vegetables thinly. Coarsely crush black pepper. Grate ginger[ and {garlic}]. Mix them with honey, vinegar, cayenne[ and {soy}] in a cup.',
      '!chickenHalf',
      'Turn heat to high. Add remaining oil, stir-fry the vegetables for 2 minutes until bright with a bite and push them aside.',
      'Bubble the pepper glaze in the centre for 20–40 seconds until glossy. Return chicken, toss once and spoon over the grain.',
    ],
  },
  l4: {
    minutes: 27,
    title: 'Crunchy tacos and lime slaw',
    tip: 'Only a thin film of dairy belongs on the chicken. Use the rest for a crisp slaw and drain the pickles.',
    groups: {
      Crust: {
        thigh: 155,
        corn: 17,
        paprika: 1.6,
        garlicDust: 1,
        cayenne: 0.7,
        salt: 0.6,
        oil: 4,
      },
      'Binder and slaw': {
        yog: 50,
        cabbage: 85,
        carrot: 60,
        lemon: 6,
      },
      Pickle: {
        red: 20,
        lime: 10,
      },
      Shells: {
        wrap: 80,
      },
    },
    steps: [
      'Mix sliced red onion with lime. Shred the slaw vegetables and pat dry. Put {binder} g of dairy in a separate bowl for raw chicken. Mix the other {slaw} g[ with {lemon}] for the slaw.',
      '!crunch',
      'Toss the dry slaw in the dressing at the last moment. Drain the onions.',
      '!shell',
      'Build in this order. Slaw first, hot chicken on top, onions last. Eat before the coating softens.',
    ],
  },
  l5: {
    minutes: 30,
    title: 'Lemon pepper pasta salad',
    tip: 'Dress the pasta while just warm, then add the cold vegetables. Olive oil carries the pepper aroma without a heavy dairy coating.',
    groups: {
      Pasta: {
        pasta: 72,
      },
      Chicken: {
        thigh: 180,
        peppercorn: 0.9,
        paprika: 1,
        cayenne: 0.6,
        salt: 1,
        oil: 6,
      },
      Dressing: {
        yog: 35,
        lemon: 12,
        garlic: 2,
        parsley: 6,
        oregano: 0.5,
      },
      Crunch: {
        cucumber: 95,
        pepper: 65,
        onion: 15,
      },
    },
    steps: [
      '!marinate',
      '!pasta',
      'Stir chopped parsley and crushed oregano[ with {lemon}][ and grated {garlic}] into the dairy. Dice the remaining vegetables and blot dry.',
      '!sear',
      'Let the grain cool until it stops steaming. Toss with the dressing. Fold through the diced vegetables, then arrange the chicken over the top.',
    ],
  },
  l6: {
    minutes: 26,
    title: 'Crispy chicken and smoky burger sauce',
    tip: 'A rough crust traps little pockets of air. Brush dry patches with oil and cool the chicken on a rack.',
    groups: {
      Crust: {
        thigh: 175,
        corn: 17,
        paprika: 1.8,
        cayenne: 0.8,
        salt: 0.5,
        oil: 4,
      },
      'Binder and burger sauce': {
        yog: 38,
        ketchup: 18,
        mayo: 5,
        garlicDust: 0.6,
      },
      Slaw: {
        cabbage: 75,
        carrot: 55,
        lemon: 8,
      },
      Bun: {
        bun: 70,
      },
    },
    steps: [
      'Shred the slaw vegetables. Toss[ with {lemon}] and leave in a sieve. Separate {binder} g dairy for raw chicken. Mix the rest with mayo, garlic powder[ and {ketchup}].',
      '!crunch',
      '!shell',
      'Spread sauce on the cut surfaces. Add chicken and a small tangle of drained slaw. Serve the rest of the slaw separately.',
    ],
  },
  l7: {
    minutes: 35,
    title: 'Wok-style chicken and egg rice',
    tip: 'Steam is the enemy of a good crust. Spread fresh rice out while you fry the chicken and add the sauce at the hot edge of the pan.',
    groups: {
      Rice: {
        rice: 52,
      },
      Chicken: {
        thigh: 145,
        oil: 5,
      },
      Vegetables: {
        carrot: 85,
        pepper: 75,
        onion: 20,
      },
      Seasoning: {
        root: 6,
        garlicDust: 0.7,
        cayenne: 0.6,
        soy: 12,
        sesame: 3,
      },
      Eggs: {
        egg: 110,
      },
    },
    steps: [
      '!friedRice',
      'Dice the vegetables small. Grate the ginger. Toast sesame in a dry pan for 45 seconds and reserve.',
      '!chickenHalf',
      '!riceEgg',
      'Heat remaining oil on high. Fry vegetables 2 minutes. Add ginger, garlic powder and cayenne for 15 seconds. Spread the rice thinly and leave for 45 seconds before tossing.',
      '[Pour {soy} around the edge of the pan. ]Return chicken[ and {egg}]. Stir-fry until steaming throughout, 74°C for reheated food. Finish with sesame.',
    ],
  },
  l8: {
    minutes: 30,
    title: 'Garlic gyros and cucumber dip',
    tip: 'Squeezing grated cucumber gives a thick garlic dip. Char the meat in small batches so it stays juicy.',
    groups: {
      'Garlic rub': {
        thigh: 175,
        paprika: 2,
        peppercorn: 0.4,
        cayenne: 0.7,
        oregano: 0.8,
        salt: 0.7,
        oil: 6,
      },
      Dip: {
        yog: 80,
        cucumber: 80,
        garlic: 4,
        lemon: 8,
        mint: 4,
      },
      Wraps: {
        wrap: 80,
        cabbage: 80,
        pepper: 55,
      },
    },
    steps: [
      '!marinate',
      'Grate the {cucumber} and squeeze in a clean towel. Stir into the dairy with chopped mint[, grated {garlic}][ and {lemon}]. Refrigerate while you cook.',
      'Shred the remaining vegetables very finely.',
      '!sear',
      '!shell',
      'Spread a thin stripe of dip across the warm bread. Add vegetables and browned chicken. Keep the remaining dip for the sides.',
    ],
  },
  l9: {
    minutes: 22,
    title: 'Smash tacos with sharp pink onions',
    tip: 'Press a thin layer of mince onto the tortilla. A dark meat crust and cool pickled onion do more than extra seasoning.',
    groups: {
      Meat: {
        beef: 175,
        peppercorn: 0.6,
        salt: 0.5,
        oil: 4,
      },
      Tortillas: {
        wrap: 80,
      },
      'Burger sauce': {
        yog: 35,
        ketchup: 18,
        mayo: 8,
        paprika: 1,
        cayenne: 0.7,
        garlicDust: 0.6,
      },
      Salad: {
        cabbage: 70,
        cucumber: 70,
        carrot: 55,
        lemon: 6,
        red: 20,
        vinegar: 8,
      },
    },
    steps: [
      'Slice onion very thinly and soak in vinegar. Shred the salad vegetables[ and toss with {lemon}]. Mix all burger sauce ingredients in a cup.',
      '!smashTaco',
      'Spoon a little sauce over the browned meat. Top with drained onions and a small handful of salad. Serve remaining salad separately.',
    ],
  },
  l10: {
    minutes: 25,
    title: 'Thai-style chilli peanut noodles',
    tip: 'Warm water turns stiff nut butter into a silky dressing. Keep it off direct heat to stop the oil separating.',
    groups: {
      Noodles: {
        pasta: 63,
      },
      Chicken: {
        thigh: 155,
        oil: 4,
      },
      Vegetables: {
        carrot: 80,
        pepper: 80,
        onion: 16,
      },
      'Nut dressing': {
        peanut: 20,
        soy: 11,
        lemon: 5,
        lime: 8,
        garlic: 3,
        root: 5,
        redChilli: 7,
        honey: 5,
      },
    },
    steps: [
      '!pasta',
      '!nutSauce',
      'Slice the vegetables into thin strips.',
      '!chickenHalf',
      'Heat remaining oil on high. Stir-fry the vegetables for 2 minutes until lightly blistered. Turn off the heat.',
      'Toss the chicken and noodles with the dressing in the warm pan. Loosen with warm water until it coats the strands without pooling.',
    ],
  },
  l11: {
    minutes: 25,
    title: 'Honey garlic chicken and rice',
    tip: 'Reduce the sauce by itself. Add chicken back for a few seconds so the honey glazes it without burning.',
    groups: {
      Rice: {
        white: 85,
      },
      Chicken: {
        breast: 165,
        oil: 5,
      },
      Vegetables: {
        carrot: 80,
        pepper: 80,
        onion: 12,
      },
      'Honey glaze': {
        soy: 11,
        garlic: 5,
        honey: 13,
        lemon: 6,
        root: 5,
        cayenne: 0.6,
      },
    },
    steps: [
      '!rice',
      'Cut vegetables into matchsticks. Grate ginger and mince garlic into a cup. Stir in honey, soy, cayenne[ and {lemon}].',
      '!chickenHalf',
      'Stir-fry the vegetables over high heat in the remaining oil for 2 minutes. Lift onto the rice.',
      '!glaze',
      'Spoon the glossy chicken over the vegetables and scrape over the pan juices.',
    ],
  },
  l12: {
    minutes: 24,
    title: 'Sticky garlic wraps and sesame slaw',
    tip: 'Drain the slaw and reduce the sauce until it clings. A wet filling quickly turns a toasted wrap limp.',
    groups: {
      Chicken: {
        breast: 191,
        oil: 6,
      },
      Glaze: {
        garlic: 5,
        soy: 11,
        honey: 15,
        root: 6,
        cayenne: 0.6,
      },
      Slaw: {
        cabbage: 65,
        pepper: 60,
        carrot: 45,
        lemon: 7,
        sesame: 3,
      },
      Wraps: {
        wrap: 80,
      },
    },
    steps: [
      'Shred the vegetables. Toss with lemon and leave to drain. Toast sesame in a dry pan for 45 seconds and stir into the slaw.',
      'Mix finely grated ginger and minced garlic with honey and cayenne[ and {soy}].',
      '!chicken',
      '!glaze',
      'Warm the wraps. Place slaw and chicken in the centre, fold in the sides and roll. Toast seam-side down in a dry pan 40 seconds.',
    ],
  },
  l13: {
    minutes: 30,
    title: 'Mustard slaw and garlic chicken',
    tip: 'Salt the chicken early. Keep the acid in the slaw and toast the bread just before assembly.',
    groups: {
      Chicken: {
        breast: 170,
        oil: 6,
        paprika: 1.4,
        cayenne: 0.6,
        peppercorn: 0.4,
        salt: 0.5,
      },
      Slaw: {
        cabbage: 85,
        red: 15,
        vinegar: 5,
        yog: 35,
        mustard: 8,
        garlic: 2,
        lemon: 5,
        mayo: 6,
      },
      Bread: {
        bread: 120,
      },
    },
    steps: [
      '!marinate',
      'Slice the red onion and {cabbage} thinly. Toss with vinegar. Mix the rest of the slaw ingredients, grating the garlic. Drain vegetables and fold into the dressing.',
      '!sear',
      'Wipe the pan. Toast the bread in the hot dry pan for 45 seconds per side. Rest upright for 30 seconds. Layer with chicken and slaw and cut across.',
    ],
  },
  l14: {
    minutes: 35,
    title: 'Turkish-style beef and tomato penne',
    tip: 'Frying the tomato paste until brick red adds depth. Reduce the sauce before adding pasta.',
    groups: {
      Pasta: {
        penne: 85,
      },
      Beef: {
        beef: 155,
        salt: 1,
        peppercorn: 0.4,
      },
      'Tomato sauce': {
        oil: 7,
        yellow: 60,
        garlic: 5,
        paste: 13,
        crushed: 165,
        paprika: 1.6,
        oregano: 0.6,
        cayenne: 0.8,
        spinach: 90,
      },
      Finish: {
        parsley: 7,
        lemon: 6,
      },
    },
    steps: [
      '!greens',
      'Finely dice onion, mince garlic and chop parsley. Warm half the oil in a broad pan over medium-high.',
      '!mince',
      'Transfer beef to a bowl. Soften onion in the remaining oil for 4 minutes. Add tomato paste and fry 1 minute until dark red. Add garlic, paprika, cayenne and oregano for 20 seconds.',
      'Pour in crushed tomatoes. Return beef and simmer uncovered on medium-low for 10 minutes, until thick.',
      '!pasta',
      'Stir greens and pasta into the sauce. Toss with enough reserved water to coat. Finish with parsley and lemon off the heat.',
    ],
  },
  l15: {
    minutes: 26,
    title: 'Ginger salmon and chilli ribbons',
    tip: 'Salt comes from soy. Pickle the ribbons separately so their water cannot thin the glaze.',
    groups: {
      Rice: {
        white: 54,
      },
      Fish: {
        salmon: 180,
      },
      Glaze: {
        soy: 12,
        ginger: 1,
        garlic: 3,
        honey: 6,
      },
      Pickle: {
        cucumber: 95,
        carrot: 75,
        redChilli: 6,
        vinegar: 8,
        lemon: 5,
      },
      Finish: {
        sesame: 4,
        onion: 14,
      },
    },
    steps: [
      '!rice',
      'Shave vegetables into ribbons with a peeler. Toss with sliced chilli, vinegar and lemon. Stir grated garlic, ginger, honey and soy in a separate cup.',
      'Toast sesame for 45 seconds in a dry pan and set aside.',
      '!fish',
      '!glaze',
      'Drain the ribbons. Spoon fish and glaze over rice, add ribbons alongside and finish with sesame and sliced spring onion.',
    ],
  },
  l16: {
    minutes: 30,
    title: 'Charred pineapple salsa tacos',
    tip: 'Char the pineapple before chopping. This concentrates its juices and keeps the tortilla dry.',
    groups: {
      Chicken: {
        thigh: 185,
        paprika: 2,
        oregano: 0.6,
        garlicDust: 0.8,
        oil: 5,
        salt: 0.7,
      },
      'Pineapple salsa': {
        pine: 100,
        tomato: 70,
        red: 28,
        redChilli: 7,
        lime: 9,
      },
      'Cold dip': {
        yog: 45,
        lemon: 6,
      },
      Tortillas: {
        wrap: 80,
      },
    },
    steps: [
      '!marinate',
      'Blot pineapple slices dry and sear in a hot dry pan for 90 seconds per side. Dice and mix with chopped tomato, onion, chilli and lime. Leave to drain.',
      'Stir lemon into the dairy. Set aside.',
      '!sear',
      '!shell',
      'Spread a thin layer of dip on each tortilla. Add chicken and drained salsa. Serve extra salsa beside the tacos.',
    ],
  },
  l17: {
    minutes: 36,
    title: 'Crispy potato and chicken salad',
    tip: 'Dress the greens first. Reserve the crispest potatoes for the top and keep them away from the dressing.',
    groups: {
      Potatoes: {
        potato: 270,
        oil: 8,
        salt: 0.7,
      },
      Chicken: {
        thigh: 145,
        paprika: 1.6,
        cayenne: 0.7,
        garlicDust: 0.8,
      },
      Dressing: {
        yog: 55,
        mustard: 9,
        lemon: 8,
        pickles: 18,
        onion: 12,
        parsley: 4,
      },
      Salad: {
        spinach: 75,
        egg: 55,
      },
    },
    steps: [
      'Dice potatoes into 1.5 cm pieces. Dry, toss with half the oil and half the salt, then air-fry at 200°C for 18–23 minutes. Shake halfway. They should be brown and tender.',
      '!boil',
      '!greens',
      'Finely chop pickles, spring onion and parsley and mix with mustard, dairy and lemon.',
      '!chickenRest',
      'Toss greens with half the dressing. Add chicken and potatoes. Quarter the egg, lay on top and dot dressing around the crisp edges.',
    ],
  },
  l18: {
    minutes: 24,
    title: 'Pepper kofta pockets',
    tip: 'Keep the beef cold and shape it gently. Thin patties sear quickly and fit flat inside the pita.',
    groups: {
      Kofta: {
        beef: 175,
        paprika: 2,
        peppercorn: 0.6,
        cayenne: 0.8,
        oregano: 0.5,
        salt: 0.7,
        oil: 7,
      },
      'Garlic mint dip': {
        yog: 65,
        lemon: 8,
        garlic: 3,
        mint: 4,
      },
      'Pita and pickles': {
        pita: 120,
        tomato: 90,
        red: 35,
        vinegar: 7,
      },
    },
    steps: [
      'Thinly slice the onion and soak in vinegar. Slice the tomato. Mix grated garlic, chopped mint, lemon and dairy in a cup.',
      '!kofta',
      'Warm the pita in a dry pan for 30 seconds per side. Cut into pockets, spread garlic dip inside and fill with the hot meat, tomato and drained onion.',
    ],
  },
  l19: {
    minutes: 25,
    title: 'Mango chicken with peanut dressing',
    tip: 'Sweet fruit and a sharp, spicy dressing work best against crunchy raw cabbage. Keep the mango out of the hot pan.',
    groups: {
      Rice: {
        white: 67,
      },
      Chicken: {
        breast: 160,
        oil: 5,
      },
      Salad: {
        mango: 100,
        cabbage: 100,
        mint: 4,
      },
      'Nut dressing': {
        peanut: 18,
        soy: 11,
        lemon: 12,
        root: 5,
        redChilli: 7,
        garlic: 3,
      },
    },
    steps: [
      '!rice',
      '!nutSauce',
      'Shred cabbage finely, dice mango and tear mint. Mix in a cold bowl.',
      '!chicken',
      'Toss chicken with half the dressing. Spoon over rice. Add the mango salad beside it and drizzle with remaining dressing.',
    ],
  },
  l20: {
    minutes: 32,
    title: 'Tomato and paprika soup and garlic toast',
    tip: 'Brown tomato paste before adding stock. Simmer chicken gently so that it stays tender.',
    groups: {
      Soup: {
        thigh: 170,
        yellow: 55,
        oil: 7,
        garlic: 6,
        paste: 16,
        crushed: 240,
        stock: 110,
        spinach: 90,
        paprika: 1.5,
        cayenne: 0.7,
        oregano: 0.6,
      },
      'Garlic toast': {
        bread: 100,
      },
      'Herb topping': {
        parsley: 7,
        lemon: 9,
      },
    },
    steps: [
      '!greens',
      'Dice the onion. Halve the garlic and mince half. Soften onion in oil over medium heat for 5 minutes until the edges colour.',
      'Add paste and cook until brick red, about 1 minute. Stir in minced garlic, paprika, oregano and cayenne for 15 seconds. Add tomatoes, prepared stock and {stock} g water. Scrape the base and bring to a simmer.',
      '!soup',
      'Toast the bread and rub the hot cut surfaces with reserved garlic. Chop parsley and mix with lemon. Swirl over the soup off the heat.',
    ],
  },
  l21: {
    minutes: 35,
    title: 'Hot honey crunch and lime pickle',
    tip: 'Make a thick glaze and brush it on one side only. A light film keeps more crust crisp than soaking the whole piece.',
    groups: {
      'Chicken crust': {
        thigh: 190,
        starch: 12,
        paprika: 1.6,
        garlicDust: 1.5,
        ginger: 0.7,
        peppercorn: 0.4,
        salt: 0.3,
        cayenne: 0.5,
        oil: 4,
      },
      Glaze: {
        spicy: 10,
        honey: 13,
        soy: 10,
        lime: 8,
        zest: 1,
        garlic: 3,
      },
      Pickle: {
        cucumber: 100,
        red: 30,
        vinegar: 8,
      },
      'Chilli mayo': {
        mayo: 7,
        onion: 8,
      },
      Roll: {
        ciabatta: 60,
      },
    },
    steps: [
      'Thinly slice the cucumber and red onion. Toss with the vinegar, {pickleHoney} g honey and {pickleSoy} g soy. Reserve {mayoChilli} g sriracha for the mayo.',
      'Combine the remaining honey, soy and sriracha with grated garlic, lime juice and zest in a small pan. Stir sliced spring onion and reserved sriracha into mayo separately.',
      'Heat air fryer to 200°C. Flatten chicken to 1.5 cm, pat dry and coat in mixed starch, salt and spices. Brush all dusty patches with oil.',
      'Air-fry in a single layer 13–19 minutes, turning halfway, until golden and 74°C inside. Rest on a rack for 2 minutes.',
      'Simmer glaze over medium heat 1–2 minutes until syrupy. Split the roll and dry-toast cut sides until golden. Drain the pickle.',
      'Spread mayo on the bread. Brush the top of the chicken with glaze. Add the drained pickle and close the roll. Serve spare pickle alongside.',
    ],
  },
  l22: {
    minutes: 30,
    title: 'Burger bowl and pickle sauce',
    tip: 'Sear the mince in large craggy pieces. Streak a little tangy sauce over the beef so the potato crust survives.',
    groups: {
      Potatoes: {
        potato: 265,
        paprika: 2,
        oil: 7,
        salt: 0.5,
      },
      Beef: {
        beef: 150,
        yellow: 60,
        garlic: 4,
        paste: 10,
        mustard: 10,
        worc: 8,
        peppercorn: 0.5,
        cheddar: 20,
      },
      'Pickle sauce': {
        skyr: 60,
        lightK: 25,
        pickles: 30,
        cayenne: 0.7,
      },
      Salad: {
        lettuce: 50,
        tomato: 80,
        sesame: 3,
      },
    },
    steps: [
      'Dice potatoes into 1.5 cm cubes. Pat dry and toss with oil, paprika and salt. Air-fry at 200°C for 18–24 minutes until crisp and tender. Shake halfway.',
      'Chop pickles finely and mix with the rest of the pickle sauce ingredients. Slice lettuce and tomato. Dice the onion separately.',
      'Press beef flat in a hot pan on medium-high. Leave for 90 seconds. Flip in chunks, add onion and pepper, and brown 4–5 minutes until the beef reaches 71°C.',
      'Stir minced garlic and paste against the hot base for 30 seconds. Stir through mustard and checked Worcestershire sauce.[ Melt {cheddar} over the meat off the heat.]',
      'Arrange the salad, potatoes and beef separately. Spoon pickle sauce over the beef and scatter sesame.',
    ],
  },
  d1: {
    minutes: 40,
    title: 'Ginger soy lacquer and roasted wedges',
    tip: 'Cook the fish and glaze separately. Honey burns before a thick piece of salmon cooks through.',
    groups: {
      'Roast tray': {
        potato: 235,
        carrot: 115,
        pepper: 75,
        oil: 5,
      },
      Fish: {
        salmon: 150,
      },
      Glaze: {
        honey: 11,
        soy: 11,
        garlic: 4,
        root: 6,
        vinegar: 5,
        cayenne: 0.5,
      },
      Finish: {
        sesame: 3,
        onion: 8,
      },
    },
    steps: [
      '!wedges',
      'Cut the vegetables into thin batons. Roast beside the wedges in a single layer for the final 15 minutes.',
      'Toast sesame in a dry pan for 45 seconds and reserve. Mix grated ginger[, minced {garlic}][, {soy}][ and {honey}] with vinegar and cayenne in a cup.',
      '!fish',
      '!glaze',
      'Plate beside the vegetables. Spoon pan juices over the seared surface and finish with sesame[ and sliced {onion}].',
    ],
  },
  d2: {
    minutes: 32,
    title: 'Double smash and pickle slaw',
    tip: 'Press only once, just as the meat hits the pan. Slide a thin metal spatula right under the crust on a steel pan. Use a heatproof silicone spatula on nonstick.',
    groups: {
      Fries: {
        potato: 150,
        oil: 3,
      },
      Burger: {
        beef: 180,
        bun: 70,
        salt: 0.8,
        peppercorn: 0.5,
      },
      'Burger sauce': {
        ketchup: 20,
        yog: 20,
        mayo: 4,
        paprika: 1,
        cayenne: 0.6,
        garlicDust: 0.6,
      },
      Slaw: {
        cabbage: 85,
        carrot: 55,
        lemon: 7,
        red: 20,
        vinegar: 7,
      },
    },
    steps: [
      '!fries',
      'Slice the red onion and toss in vinegar. Shred the slaw vegetables[ and toss with {lemon}]. Mix all sauce ingredients separately.',
      '!shell',
      '!smash',
      'Spread sauce on the toasted bread. Stack the browned meat and drained onion on top. Serve slaw and fries separately.',
    ],
  },
  d3: {
    minutes: 40,
    title: 'Lemon salmon and cool herb sauce',
    tip: 'Keep the lemon herb sauce cold. Squeeze the spinach dry and sauté it separately so nothing waters down the fish.',
    groups: {
      'Roast tray': {
        potato: 240,
        carrot: 95,
        oil: 6,
      },
      Fish: {
        salmon: 155,
        paprika: 1.5,
        salt: 1.1,
      },
      Greens: {
        spinach: 125,
        garlic: 4,
      },
      'Herb dip': {
        yog: 55,
        lemon: 8,
        mint: 3,
        parsley: 6,
        cayenne: 0.6,
      },
    },
    steps: [
      '!wedges',
      'Cut {carrot} into slim sticks and add to the tray for the last 15 minutes. Chop the herbs and stir into the dairy with cayenne[ and {lemon}].',
      '!greens',
      '!fish',
      'Warm the greens in the hot pan[ with minced {garlic}] for 1 minute. Put the dip beside the fish to keep the seared side crisp.',
    ],
  },
  d4: {
    minutes: 27,
    title: 'Chilli garlic pan cream',
    tip: 'Cook off the vegetable water first. A little starchy water helps the sauce cling. Stop while it still runs slowly off a spoon.',
    groups: {
      Pasta: {
        pasta: 72,
      },
      Chicken: {
        thigh: 165,
        oil: 5,
        paprika: 1.6,
        salt: 1,
        peppercorn: 0.4,
      },
      'Pan sauce': {
        yellow: 32,
        garlic: 7,
        cayenne: 0.7,
        paste: 12,
        yog: 40,
      },
      Greens: {
        spinach: 80,
        onion: 12,
      },
    },
    steps: [
      'Finely dice yellow onion[ and mince {garlic}]. Keep the aromatics separate from the tomato paste.',
      '!greens',
      '!pasta',
      '!chicken',
      'Soften the yellow onion in the same pan for 3 minutes on medium. Fry tomato paste for 45 seconds until rust red.[ Add {garlic} and stir for 20 seconds.] Stir in cayenne for 15 seconds.',
      '!cream',
      'Return chicken and drained greens. Toss until glossy. Finish[ with sliced {onion}] and serve at once.',
    ],
  },
  d5: {
    minutes: 25,
    title: 'Sticky honey salmon and rice',
    tip: 'A quick pickle gives the rice bowl bite. Keep vinegar in the vegetables and honey on the hot fish.',
    groups: {
      Rice: {
        rice: 74,
      },
      Fish: {
        salmon: 150,
      },
      Glaze: {
        honey: 10,
        soy: 11,
        garlic: 4,
        root: 6,
        cayenne: 0.8,
      },
      Pickle: {
        cucumber: 80,
        carrot: 80,
        vinegar: 8,
        lemon: 5,
      },
      Finish: {
        onion: 15,
        sesame: 3,
      },
    },
    steps: [
      '!rice',
      'Peel vegetables into ribbons. Toss with vinegar[ and {lemon}]. Toast sesame in a dry frying pan for 45 seconds and reserve.',
      'Grate ginger[ and {garlic}] into a cup, then mix with cayenne[, {soy}][ and {honey}].',
      '!fish',
      '!glaze',
      'Lay over the rice, add drained ribbons and scatter sesame[ and sliced {onion}].',
    ],
  },
  d6: {
    minutes: 33,
    title: 'Garlic patties with green relish',
    tip: 'Chopped herbs, a little oil and sharp onion make a spoonable relish that also seasons the fries.',
    groups: {
      Fries: {
        potato: 265,
        oil: 7,
      },
      Meat: {
        beef: 200,
        peppercorn: 0.8,
        salt: 1.1,
        garlic: 5,
      },
      Vegetables: {
        cabbage: 125,
        pepper: 75,
      },
      Relish: {
        parsley: 10,
        mint: 3,
        red: 20,
        lemon: 10,
        cayenne: 0.7,
        olive: 4,
      },
    },
    steps: [
      '!fries',
      'Finely chop the relish herbs and red onion. Mix with olive oil, lemon and cayenne. Shred the vegetables.',
      '!patties',
      'Stir-fry the vegetables in the same pan over high heat for 2–3 minutes until brown at the edges.[ Add minced {garlic} for the last 20 seconds.]',
      'Spoon the green relish over the meat and serve the fries alongside.',
    ],
  },
  d7: {
    minutes: 32,
    title: 'Loaded fries with lime crema',
    tip: 'Use a wide plate so steam can escape. A little salsa on each pile works better than a thick wet layer.',
    groups: {
      Fries: {
        potato: 275,
        oil: 6,
      },
      Chicken: {
        thigh: 180,
        paprika: 2,
        oregano: 0.6,
        cayenne: 0.8,
        garlic: 4,
        salt: 0.7,
      },
      Crunch: {
        carrot: 65,
        cucumber: 80,
        cabbage: 60,
        red: 18,
      },
      'Lime crema': {
        yog: 50,
        lime: 10,
        salsa: 45,
      },
    },
    steps: [
      '!fries',
      'Slice onion and rub with half the lime. Mix the remaining lime into the dairy. Drain the salsa. Shred the vegetables.',
      '!chickenDry',
      'Spread fries in a single layer. Top with chicken, drained onion[, {salsa}] and thin streaks of lime cream. Keep the crunchy salad on the side.',
    ],
  },
  d8: {
    minutes: 30,
    title: 'Bibimbap with toasted chilli sesame',
    tip: 'Season and brown each vegetable separately. Mix the rice at the table so the contrasting textures survive.',
    groups: {
      Rice: {
        rice: 75,
      },
      Vegetables: {
        spinach: 100,
        carrot: 75,
        cucumber: 80,
        vinegar: 6,
      },
      Meat: {
        beef: 150,
        oil: 6,
      },
      Sauce: {
        soy: 12,
        honey: 7,
        garlic: 4,
        root: 4,
        cayenne: 0.7,
        sesame: 3,
      },
      Finish: {
        egg: 55,
        onion: 10,
      },
    },
    steps: [
      '!rice',
      '!greens',
      'Shred the {carrot}. Thinly slice the {cucumber} and toss in vinegar. Toast the sesame in a dry pan for 45 seconds. Crush half into a cup with grated ginger[, minced {garlic}][, {honey}][, {soy}] and cayenne.',
      'Use half the oil to stir-fry the shredded vegetables over high heat for 2 minutes. Remove, then warm drained greens separately for 1 minute. Arrange in separate piles over rice.',
      '!bowlMeat',
      'Spoon half the sauce into the pan, toss the meat for 20 seconds and add to the bowl.',
      '!bowlEgg',
      'Add drained pickle, remaining sauce, sesame[ and sliced {onion}]. Mix as you eat.',
    ],
  },
  d9: {
    minutes: 32,
    title: 'Crispy chicken with orange reduction',
    tip: 'Reduce the fruit to a glaze before adding any chicken. Pour at the table so the crust stays crunchy.',
    groups: {
      Rice: {
        rice: 56,
      },
      'Chicken crust': {
        thigh: 175,
        corn: 20,
        yog: 25,
        oil: 4,
        paprika: 1,
        peppercorn: 0.4,
        salt: 0.4,
      },
      'Orange glaze': {
        orange: 120,
        soy: 10,
        garlic: 4,
        root: 5,
        vinegar: 4,
        cayenne: 0.6,
        honey: 6,
      },
      Finish: {
        pepper: 80,
        onion: 15,
      },
    },
    steps: [
      '!rice',
      'Chop and mash the peeled {orange} in a small saucepan, keeping the juice. Stir in grated ginger[, minced {garlic}][, {soy}], honey and vinegar. Slice the {pepper} into thin strips.',
      '!crunch',
      'Simmer the fruit sauce over medium heat 5–8 minutes until a spatula leaves a trail for a second. Strain if you prefer a smooth glaze. Stir in cayenne off the heat.',
      'Place chicken on the rice beside the strips. Spoon a little glaze over the top[ and finish with sliced {onion}]. Serve extra sauce for dipping.',
    ],
  },
  d10: {
    minutes: 23,
    title: 'Mango chilli salsa and blackened fish',
    tip: 'Cold fruit salsa and hot smoked paprika work best together when the fruit is ripe and the taco is warm.',
    groups: {
      Fish: {
        salmon: 145,
        paprika: 2,
        cayenne: 0.6,
        salt: 0.6,
        oil: 4,
      },
      Salsa: {
        mango: 90,
        redChilli: 5,
        mint: 3,
        onion: 15,
        lemon: 10,
      },
      Slaw: {
        cabbage: 80,
        yog: 45,
      },
      Tortillas: {
        wrap: 80,
      },
    },
    steps: [
      'Dice the {mango} and finely chop fresh chilli, mint[ and {onion}]. Combine[ with {lemon}] and drain. Finely shred the {cabbage}.',
      '!shell',
      '!fish',
      'Break into large pieces with a fork. Spread the cold dairy thinly on warm bread, add slaw and hot filling, then spoon over the fruit salsa.',
    ],
  },
  d11: {
    minutes: 25,
    title: 'Lemon garlic cream and salmon',
    tip: 'Lemon goes in off the heat. A little cream and starchy water coat the pasta without burying the seared fish.',
    groups: {
      Pasta: {
        pasta: 62,
      },
      Fish: {
        salmon: 145,
        oil: 3,
        peppercorn: 0.5,
        salt: 0.9,
      },
      'Lemon sauce': {
        yog: 40,
        garlic: 4,
        lemon: 10,
        cayenne: 0.45,
        parsley: 7,
      },
      Greens: {
        spinach: 105,
      },
    },
    steps: [
      '!greens',
      '!pasta',
      '!fish',
      'Lower heat. Add drained greens to the same pan and cook off the moisture.[ Add finely minced {garlic}.] Stir in cayenne for 15 seconds.',
      '!cream',
      'Off the heat, add chopped parsley[ and {lemon} gradually]. Set the seared pieces on top.',
    ],
  },
  d12: {
    minutes: 25,
    title: 'Sticky sesame and chilli cucumber',
    tip: 'The starch forms a thin shell and thickens the glaze. A long simmer would turn the shell into paste.',
    groups: {
      Rice: {
        white: 60,
      },
      'Crisp chicken': {
        thigh: 200,
        starch: 10,
        oil: 5,
      },
      Glaze: {
        soy: 13,
        honey: 11,
        garlic: 5,
        root: 5,
        cayenne: 0.6,
        sesame: 5,
      },
      Pickle: {
        cucumber: 100,
        vinegar: 8,
        redChilli: 5,
      },
    },
    steps: [
      '!rice',
      'Thinly slice the {cucumber} and fresh chilli, toss with vinegar and set aside. Toast sesame in a dry pan 45 seconds. Mix soy, honey, grated garlic, ginger and cayenne in a cup.',
      'Pat chicken dry. Cut into 2 cm chunks and toss in starch. Warm oil over medium-high. Sear in one layer 3 minutes without moving, turn and cook another 3–5 minutes until golden and 74°C inside. Lift onto a clean plate.',
      '!glaze',
      'Toss with sesame and serve over rice with drained cucumber pickle.',
    ],
  },
  d13: {
    minutes: 35,
    title: 'Seared salmon with orange and mint',
    tip: 'Use the juice caught while cutting the orange to make the dressing. It softens the acidity without soaking the potato crust.',
    groups: {
      'Smashed potatoes': {
        potato: 215,
        oil: 5,
        salt: 1,
      },
      Salmon: {
        salmon: 170,
        paprika: 1.5,
        cayenne: 0.6,
      },
      Greens: {
        spinach: 100,
        garlic: 4,
      },
      'Orange dressing': {
        orange: 85,
        yog: 45,
        mint: 4,
        lemon: 4,
      },
    },
    steps: [
      'Halve small potatoes and boil for 12–15 minutes until a knife slides through. Drain, steam-dry 2 minutes, flatten gently with a glass. Brush with oil and season with half the salt.',
      'Air-fry at 200°C for 10–13 minutes until the edges are crisp and golden.',
      '!greens',
      'Segment orange over a bowl. Mix the collected juice with dairy, chopped mint and lemon. Save the segments. Use the remaining salt for the fish.',
      '!fish',
      'Warm greens in the same pan with minced garlic for 1 minute. Plate with salmon and potatoes. Spoon dressing beside the fish and add the orange.',
    ],
  },
  d14: {
    minutes: 40,
    title: 'Turkish-style beef and rice peppers',
    tip: 'Roast the peppers before filling them. Let the tomato mixture thicken so it clings to the rice.',
    groups: {
      Rice: {
        white: 60,
      },
      'Roast vegetables': {
        pepper: 210,
      },
      Filling: {
        beef: 175,
        yellow: 55,
        garlic: 5,
        oil: 6,
        crushed: 130,
        paprika: 2,
        oregano: 0.6,
        cayenne: 0.7,
        peppercorn: 0.4,
        salt: 1,
      },
      'Mint dip': {
        yog: 60,
        lemon: 8,
        mint: 5,
      },
    },
    steps: [
      'Preheat oven to 210°C conventional.',
      '!rice',
      '!stuff',
      'Soften finely chopped onion in oil over medium heat for 4 minutes. Push aside.',
      '!mince',
      'Stir in minced garlic, paprika, cayenne and oregano for 20 seconds. Add tomatoes and simmer briskly for 5 minutes until thick. Fold in rice.',
      '!finishStuff',
      'Mix chopped mint, lemon and dairy. Spoon over just before serving.',
    ],
  },
  d15: {
    minutes: 40,
    title: 'Lemon oregano chicken and crispy edges',
    tip: 'Roast potatoes first. Keep lemon away from their surface until they have browned.',
    groups: {
      'Roast tray': {
        potato: 270,
        carrot: 115,
        red: 60,
        oil: 7,
      },
      Chicken: {
        thigh: 195,
        garlic: 5,
        paprika: 2,
        oregano: 0.8,
        peppercorn: 0.5,
        salt: 1,
        cayenne: 0.7,
      },
      'Herb dip': {
        lemon: 18,
        yog: 45,
        parsley: 6,
      },
    },
    steps: [
      'Preheat oven to 220°C conventional. Cut potatoes and {carrot} into narrow wedges. Slice red onion thickly. Spread out with half the oil. Roast 12 minutes.',
      'Mix half the lemon with crushed garlic, salt, spices, oregano and remaining oil. Coat the chicken in a separate bowl. Refrigerate while vegetables cook.',
      'Turn vegetables and nestle chicken between them without stacking. Roast 16–23 minutes until golden, vegetables tender and chicken 74°C inside.',
      'Rest 3 minutes. Stir remaining lemon and chopped parsley into the cold dairy. Spoon the roasting juices over the meat and serve the dip beside it.',
    ],
  },
  d16: {
    minutes: 32,
    title: 'Ginger chicken and coconut curry',
    tip: 'Build a deeply browned onion and tomato base before adding coconut milk. Gently simmer the meat at the end.',
    groups: {
      Rice: {
        white: 58,
      },
      Chicken: {
        breast: 188,
        salt: 1,
        oil: 6,
      },
      'Curry base': {
        yellow: 75,
        garlic: 6,
        root: 8,
        ginger: 0.5,
        paprika: 2,
        chilli: 0.5,
        cayenne: 0.6,
        paste: 14,
      },
      Sauce: {
        coconut: 110,
        spinach: 60,
        lemon: 7,
        redChilli: 6,
        mint: 4,
      },
    },
    steps: [
      '!rice',
      '!greens',
      'Dice the onion, grate fresh ginger and garlic, and slice the chilli. Pat chicken dry and cut into 2 cm chunks. Season with salt.',
      'Sear the chicken over medium-high heat in half the oil for 2 minutes per side until coloured. It will finish in the sauce. Transfer to a separate bowl.',
      'Add remaining oil and brown onion over medium heat for 7–9 minutes. Stir in garlic and fresh ginger for 30 seconds. Fry tomato paste until brick red, then stir dry spices in for 15 seconds.',
      'Add coconut milk and scrape up browned bits. Return chicken and juices. Simmer gently 4–7 minutes until 74°C inside and the sauce coats a spoon. Stir in greens until steaming.',
      'Add lemon off the heat. Serve over rice with mint and sliced chilli.',
    ],
  },
  d17: {
    minutes: 32,
    title: 'Garlic kofta and tomato rice',
    tip: 'Grated onion keeps the kofta juicy. Squeeze it first so the patties brown without falling apart.',
    groups: {
      'Tomato rice': {
        white: 69,
        tomato: 105,
        oil: 7,
      },
      Kofta: {
        beef: 180,
        yellow: 45,
        parsley: 7,
        paprika: 2,
        peppercorn: 0.5,
        salt: 1,
        cayenne: 0.7,
      },
      'Sharp onions': {
        red: 22,
        vinegar: 7,
        mint: 4,
      },
      'Garlic sauce': {
        yog: 75,
        garlic: 3,
        lemon: 8,
      },
    },
    steps: [
      '!rice',
      'Thinly slice red onion and toss with vinegar. Mix grated garlic, lemon and dairy separately. Dice tomato. Grate yellow onion, squeeze dry and chop parsley.',
      'Simmer diced tomato with half the oil in a wide pan over medium-high heat for 4 minutes until jammy. Fold in hot rice. Transfer to a covered bowl.',
      '!kofta',
      'Toss mint with the drained onion. Spoon over the kofta. Serve with tomato rice and cold garlic sauce.',
    ],
  },
  d18: {
    minutes: 36,
    title: 'Crisp salmon cakes and chilli slaw',
    tip: 'Steam-dry the potato and add beaten egg gradually. Too much binder makes the patties soft and hard to turn.',
    groups: {
      Cakes: {
        salmon: 150,
        potato: 203,
        egg: 55,
        onion: 15,
        root: 4,
        redChilli: 6,
        salt: 0.8,
        oil: 5,
      },
      Slaw: {
        cucumber: 80,
        cabbage: 75,
        lemon: 9,
        yog: 50,
        cayenne: 0.5,
        mint: 4,
      },
    },
    steps: [
      'Dice potatoes into 2 cm pieces. Boil 10–13 minutes until tender. Drain, steam-dry 2 minutes and mash. Spread on a plate to cool.',
      'Shred the slaw vegetables, blot dry and mix with lemon, dairy, cayenne and torn mint. Chill separately.',
      'Finely chop salmon, spring onion and fresh chilli. Mix with potato, grated ginger and salt. Beat egg separately, adding just enough to bind. Shape into flat 1.5 cm patties.',
      'Chill 5 minutes. Heat oil over medium. Fry 4–5 minutes per side, turning only when a firm crust forms. Cook through to 71°C.',
      'Cook any remaining egg separately until set at 71°C. Serve with the hot cakes and cold slaw.',
    ],
  },
  d19: {
    minutes: 34,
    title: 'Smoky chicken enchiladas',
    tip: 'Keep the filling relatively dry. A narrow stripe of tomato sauce leaves crisp, browned edges.',
    groups: {
      Filling: {
        thigh: 180,
        pepper: 95,
        yellow: 50,
        garlic: 5,
        oil: 5,
        paprika: 2,
        oregano: 0.6,
        cayenne: 0.7,
      },
      Sauce: {
        crushed: 150,
        salsa: 65,
      },
      Tortillas: {
        wrap: 80,
      },
      'Lime drizzle': {
        yog: 60,
        lime: 9,
      },
    },
    steps: [
      'Heat oven to 210°C conventional. Simmer tomatoes and salsa over medium heat for 6–8 minutes until thick. Mix lime into the cold dairy separately.',
      'Slice the {pepper} and onion. Sear in half the oil over medium-high heat for 3 minutes until blistered. Set aside.',
      '!chickenHalf',
      'Lower the heat. Add grated garlic and stir for 20 seconds. Fold vegetables back in. Warm the tortillas and roll around the filling.',
      'Place seam-side down in a shallow baking dish. Spoon a stripe of sauce along the middle. Bake 9–12 minutes until bubbling and crisp at the edges. Drizzle lime cream over the centre.',
    ],
  },
  d20: {
    minutes: 38,
    title: 'Garlic butter penne',
    tip: 'Soften the onion before the garlic and reduce stock before adding cream. The sauce should be slightly loose when it leaves the pan.',
    groups: {
      Chicken: {
        thigh: 180,
        garlicDust: 1.5,
        paprika: 1.6,
        salt: 0.6,
        peppercorn: 0.5,
        cayenne: 0.6,
      },
      Pasta: {
        penne: 65,
      },
      'Pan sauce': {
        butter: 5,
        red: 20,
        garlic: 6,
        stock: 30,
        cream: 55,
        parm: 15,
      },
      Finish: {
        lemon: 6,
        parsley: 6,
      },
    },
    steps: [
      '!marinate',
      '!pasta',
      'Dice the red onion and mince the garlic separately. Chop the parsley.',
      '!sear',
      'Lower heat to medium. Melt butter, soften onion 2–3 minutes, then stir in garlic for 30 seconds. Add prepared stock and scrape up the brown bits. Reduce by half.',
      'Turn down to low. Add cream and simmer gently 2–3 minutes, until a spoon leaves a trail. Toss in pasta and add the reserved water gradually until glossy.',
      'Take off the heat.[ Stir in finely grated {parm}.] Add lemon a little at a time. Top with sliced chicken and parsley.',
    ],
  },
  d21: {
    minutes: 52,
    title: 'Paprika chicken pulao',
    tip: 'Brown the chicken first and loosen the fond with stock. Keep the lid on during the final rest so the grains finish steaming evenly.',
    groups: {
      Marinade: {
        thigh: 200,
        paste: 10,
        olive: 7,
        paprika: 3,
        chilli: 0.5,
        lemon: 12,
        salt: 0.4,
        cayenne: 0.6,
      },
      Rice: {
        basmati: 65,
        stock: 100,
        red: 60,
        carrot: 60,
        garlic: 5,
        root: 6,
        cardamom: 0.2,
      },
      Finish: {
        spinach: 85,
        mint: 4,
      },
    },
    steps: [
      'Rub boneless chicken with all the marinade ingredients including the salt and lemon, using only half the oil. Cover and refrigerate while you prepare the vegetables, about 15 minutes.',
      'Rinse basmati until the water is almost clear and drain. Dice onion and {carrot}. Mince garlic and grate ginger. Mix prepared stock with {riceWater} g water.',
      '!greens',
      'Heat the remaining oil in a deep 20 cm lidded pan on medium-high. Brown chicken 3 minutes per side and transfer to a separate plate. It is still raw inside.',
      'Soften red onion and diced vegetables 3 minutes. Stir in ginger, garlic, cardamom and cinnamon stick for 20 seconds. Add the diluted stock and scrape the base. Stir in rice.',
      'Nestle chicken on top. Bring to a simmer, cover and cook on low for 14–19 minutes until the rice is tender and chicken reaches 74°C. If dry before the rice is tender, add a little hot water.',
      'Remove cinnamon stick. Lay hot drained greens on top. Cover off heat for 5 minutes. Fluff gently and finish with torn mint.',
    ],
  },
}
