'use strict'
// One edible serving per dish. Keep the order in sync with the three photo sheets.
const fresh = {}
function dish(id, name, minutes, weights, lesson, steps, original, optional) {
  DATA.r[id] = weights
  DATA.meals[id] = [name]
  fresh[id] = { minutes, lesson, steps, original, optional }
}
dish(
  'b8',
  'Chicken & egg breakfast wrap',
  15,
  { breast: 110, egg: 110, wrap: 60, pepper: 60, cabbage: 40, oil: 4, salsa: 35 },
  'A thin layer of egg holds a wrap together. Crunchy cabbage adds volume without making it soggy.',
  [
    'Shred the cabbage and dice the {pepper}. Slice the {breast} thinly on a separate board.',
    'Sear the meat in {oil} until it reaches 74°C. Add the diced vegetables and soften for a minute.',
    'Pour in beaten egg. Stir gently until set, then pile onto a warm tortilla with cabbage and salsa. Fold in both ends and roll.',
  ],
)
dish(
  'b9',
  'Garden chicken omelette',
  15,
  { breast: 90, egg: 110, spinach: 80, pepper: 70, bread: 85, oil: 5, peppercorn: 0.5 },
  'Cook the water out of frozen spinach first. That keeps the eggs tender and leaves the toast crisp.',
  [
    'Dice the {pepper} and cut the {breast} into small strips. Cook the strips in {oil} to 74°C.',
    'Add spinach and diced vegetables. Cook until piping hot and the pan is nearly dry.',
    'Beat the eggs with black pepper. Pour over the filling, cover on low until fully set and fold. Serve with toast.',
  ],
)
dish(
  'b10',
  'Chicken eggerøre on toast',
  12,
  { thigh: 100, egg: 110, bread: 80, tomato: 100, onion: 12, butter: 4 },
  'Take the pan off the heat once the curds set. A little butter carries flavour through the eggs while the bread adds fibre.',
  [
    'Slice the tomato and spring onion. Toast the bread.',
    'Slice the {thigh} very thinly and sear in a nonstick pan until the centre reaches 74°C. Transfer to a clean plate.',
    'Melt the butter on low heat. Add beaten eggs, drawing a spatula slowly across the pan until just set. Layer on toast with chicken, spring onion and tomato.',
  ],
)
dish(
  'b11',
  'Beef & potato breakfast burrito',
  15,
  { beef: 100, potato: 100, egg: 55, wrap: 80, salsa: 45, oil: 4, paprika: 2, spinach: 40 },
  'Grate the potato so it cooks quickly. Potato and tortilla together make this a more substantial breakfast.',
  [
    'Coarsely grate the potato and squeeze out moisture. Fry in {oil} until tender and golden.',
    'Add beef and paprika, breaking up the mince. Cook to 71°C. Add the spinach and cook until hot and dry.',
    'Stir a beaten egg through until set. Divide the filling and salsa across the warm tortillas and roll tightly.',
  ],
)
dish(
  'b12',
  'Avocado chicken toast',
  15,
  { breast: 120, egg: 55, bread: 90, avocado: 60, lemon: 10, tomato: 80, oil: 3 },
  'Mashed avocado makes a creamy spread. Lemon cuts through its richness, so you can get a bright finish without a second sauce.',
  [
    'Mash the avocado with lemon juice. Slice the tomato and toast the bread.',
    'Slice the {breast} thinly and pan-fry in {oil} until it reaches 74°C. Move to a clean plate.',
    'Fry the egg in the same pan until fully set. Spread the toast with avocado, then layer on tomato, chicken and egg.',
  ],
)
dish(
  'b13',
  'Golden egg & chicken rice bowl',
  22,
  { white: 55, egg: 110, thigh: 100, spinach: 75, onion: 15, soy: 10, oil: 4, sesame: 3 },
  'Think of rice as a breakfast base, like toast. A little soy seasons the whole bowl and toasted sesame adds crunch.',
  [
    '{riceStep}',
    'Slice the {thigh} thinly and sear in half the {oil} until it reaches 74°C. Add spinach, cook until hot and stir through the soy sauce.',
    'Fry the eggs in the remaining oil until fully set. Layer chicken and eggs over rice, then scatter on sliced spring onion and sesame.',
  ],
)
dish(
  'b14',
  'Menemen with garlicky Skyr',
  15,
  { egg: 110, crushed: 150, pepper: 100, garlic: 4, oil: 6, bread: 80, yog: 150, paprika: 2 },
  'Simmer the tomato down first so the egg sets softly. The cool dairy on the side gives the toast extra protein.',
  [
    'Finely chop the {pepper}. Fry in {oil} for 3 minutes. Stir in paprika and chopped tomatoes, then cook until thick.',
    'Stir beaten eggs into the sauce over low heat until fully set.',
    'Grate garlic into {yog}. Toast the bread and scoop up alternating bites of eggs and the cool dip.',
  ],
)
dish(
  'b15',
  'Laks & egg brødskiver',
  15,
  { salmon: 85, egg: 110, bread: 80, cucumber: 80, lemon: 10, onion: 10 },
  'One small piece of salmon flakes over several slices. It gives these open sandwiches both protein and vitamin D.',
  [
    'Pan-sear the salmon in a nonstick pan until 63°C inside. Transfer to a clean plate and flake with lemon juice.',
    'Scramble the beaten eggs over low heat until set. Thinly slice the {cucumber} and spring onion.',
    'Top wholegrain bread with egg, salmon and vegetables. Leave the sandwiches open.',
  ],
)
dish(
  'b16',
  'Peanut banana French toast',
  12,
  { bread: 80, egg: 55, banana: 90, yog: 190, peanut: 13, oil: 3 },
  'Wholegrain bread soaks up the egg. A little peanut butter spread through the topping flavours every bite.',
  [
    'Beat the egg with a little water and soak the bread on both sides.',
    'Heat {oil} in a nonstick pan. Fry until the centre is fully set and both sides are golden.',
    'Swirl peanut butter through {yog}. Spoon it over the toast and finish with sliced banana.',
  ],
)
dish(
  'b17',
  'Lemon blueberry oat pot',
  8,
  { oats: 65, yog: 260, blue: 100, lemon: 8, nut: 16, honey: 6 },
  'Lemon brightens the berries. Keeping the nuts separate until serving gives the soft oats a contrasting crunch.',
  [
    'Mix oats with {yog}, lemon juice and a splash of cold water.',
    'Crush half the {blue} with honey and ripple through. Rest for 5 minutes, or cover and refrigerate overnight.',
    'Scatter over chopped almonds and the remaining fruit.',
  ],
)
dish(
  's15',
  'Chicken wrap bites',
  12,
  { breast: 90, wrap: 40, cucumber: 55, yog: 45, oil: 4, pepper: 40, paprika: 2 },
  'A thick yoghurt spread keeps the pinwheels together. Dry the vegetables before rolling if you are packing them.',
  [
    'Cut the {breast} into fine strips. Toss in paprika and fry in {oil} to 74°C.',
    'Cut cucumber and {pepper} into matchsticks. Spread {yog} over the tortilla.',
    'Add chicken and vegetables in a narrow strip. Roll tightly and cut across into bite-sized rounds.',
  ],
)
dish(
  's16',
  'Raspberry almond Skyr cup',
  5,
  { yog: 230, berry: 100, nut: 16, honey: 12 },
  'The fruit brings fibre and the dairy supplies protein. Crush a few raspberries so their juice sweetens the whole cup.',
  [
    'Spoon {yog} into a cup.',
    'Crush half the {berry} with honey and swirl through.',
    'Top with the rest of the fruit and chopped almonds.',
  ],
)
dish(
  's17',
  'Cucumber & egg salad toast',
  12,
  { egg: 110, bread: 42, yog: 55, cucumber: 60, mustard: 5, onion: 8 },
  'Thick dairy and mustard bind chopped egg into a spread. Cucumber adds a fresh crunch.',
  [
    'Boil the eggs until firm, about 10 minutes. Cool, peel and chop.',
    'While they cook, toast the bread and slice the {cucumber} and spring onion.',
    'Fold egg into {yog} and mustard. Pile onto toast and finish with the sliced vegetables.',
  ],
)
dish(
  's18',
  'Warm apple & honey toast',
  8,
  { yog: 215, bread: 45, apple: 90, honey: 8 },
  'Heating the apple draws out its juice, so a small amount of honey goes a long way.',
  [
    'Thinly slice the apple. Soften it in a covered pan with a splash of water.',
    'Toast the bread and spread with a thick layer of {yog}.',
    'Top with apple and drizzle with {honey}. Serve the remaining dairy alongside.',
  ],
)
dish(
  's19',
  'Smoky chicken crunch bites',
  15,
  { breast: 115, starch: 15, paprika: 3, oil: 5, yog: 70, lemon: 8, cucumber: 80 },
  'A light dusting of starch crisps the surface. Pat the chicken dry so the coating sticks.',
  [
    'Cut the {breast} into small cubes, pat dry and toss with starch and smoked paprika.',
    'Sear in {oil}, turning until golden all over and 74°C inside.',
    'Stir lemon juice into {yog} and serve as a dip with chicken and {cucumber} sticks.',
  ],
)
dish(
  's20',
  'Dark chocolate banana shake',
  5,
  { yog: 210, banana: 95, milk: 120, choc: 10 },
  'Banana thickens a cold drink. Grating a little dark chocolate distributes its flavour through the whole glass.',
  [
    'Peel the banana and break into chunks.',
    'Blend it with {yog} and cold {milk} until smooth.',
    'Finely grate the chocolate, blend half through and sprinkle the rest on top.',
  ],
)
dish(
  'l13',
  'Garlic chicken slaw sandwich',
  20,
  { breast: 170, bread: 130, cabbage: 90, yog: 55, mustard: 7, garlic: 4, oil: 7, lemon: 10 },
  'Finely shredded cabbage stays crunchy under a hot filling. Garlic, mustard and lemon make a thick dressing with no cheese needed.',
  [
    'Shred the {cabbage}. Mix with {yog}, mustard, lemon and crushed garlic.',
    'Flatten the {breast} and cook in {oil} to 74°C, turning halfway. Rest on a clean plate and slice.',
    'Toast the bread in the pan. Sandwich the chicken and slaw between the slices and press gently.',
  ],
)
dish(
  'l14',
  'Beef & spinach tomato penne',
  25,
  { beef: 155, penne: 85, crushed: 160, spinach: 100, garlic: 5, yellow: 60, oil: 7, paste: 10 },
  'Browning the tomato paste with the beef gives depth to a quick sauce. Serve the spinach in the same pan to soak up the juices.',
  [
    'Boil the {penne} following the packet. Reserve a little cooking water and drain.',
    'Soften chopped onion in {oil}, then brown the mince to 71°C. Stir in minced garlic and tomato paste for a minute.',
    'Add chopped tomatoes and spinach. Simmer until piping hot and thick, then toss with pasta and a splash of pasta water.',
  ],
)
dish(
  'l15',
  'Ginger salmon ribbon bowl',
  25,
  {
    salmon: 180,
    white: 54,
    cucumber: 100,
    carrot: 80,
    soy: 12,
    ginger: 2,
    onion: 15,
    sesame: 4,
    lemon: 10,
  },
  'Peeling vegetables into ribbons gives more surface for the dressing. The fish supplies its own fat for pan cooking.',
  [
    '{riceStep}',
    'Use a peeler to shave cucumber and {carrot} into ribbons. Toss with lemon and sliced spring onion.',
    'Cook salmon in a nonstick pan, turning once. Add ginger and soy with a splash of water near the end. Cook to 63°C inside.',
    'Serve the salmon and ribbons over rice with the pan juices and sesame.',
  ],
)
dish(
  'l16',
  'Pineapple chicken tacos',
  20,
  { thigh: 185, wrap: 80, pine: 100, red: 35, tomato: 75, lemon: 10, paprika: 3, oil: 4, yog: 70 },
  'Fruit, onion and acid make a fast salsa. Drain the pineapple first to keep the tortillas from tearing.',
  [
    'Chop pineapple, tomato and red onion very finely. Mix with lemon juice.',
    'Cut {thigh} into strips and dust with paprika. Sear in {oil} to 74°C.',
    'Warm the tortillas on a dry pan. Spread with {yog}, add chicken and spoon over the salsa.',
  ],
)
dish(
  'l17',
  'Crispy chicken potato salad',
  30,
  { thigh: 140, potato: 270, egg: 55, spinach: 75, yog: 75, oil: 8, mustard: 9, lemon: 12, onion: 12 },
  'Mustard and lemon turn thick yoghurt into a tangy dressing. Toss with the warm potatoes so the edges pick up the flavour.',
  [
    'Cube the potatoes, toss with half the {oil} and air-fry at 200°C for 18–24 minutes, shaking halfway.',
    'Boil the egg until firm. Peel and chop. Mix {yog}, mustard, lemon and sliced spring onion in a bowl.',
    'Dice the {thigh} and cook in remaining oil to 74°C. Add spinach and cook until hot and dry.',
    'Combine with potatoes and dressing. Scatter the egg over the top.',
  ],
)
dish(
  'l18',
  'Pepper beef pita pockets',
  20,
  {
    beef: 175,
    pita: 120,
    tomato: 90,
    red: 40,
    yog: 75,
    lemon: 10,
    garlic: 6,
    oil: 8,
    peppercorn: 1,
    paprika: 3,
  },
  'Thin patties brown quickly. Letting them rest before filling the pita keeps the juices inside the meat.',
  [
    'Mix beef with paprika, black pepper and half the crushed garlic. Shape into small flat patties.',
    'Heat {oil} and cook patties on both sides to 71°C inside. Rest while warming the pita.',
    'Mix {yog} with lemon and remaining garlic. Split the pita and fill with patties, sliced tomato, onion and sauce.',
  ],
)
dish(
  'l19',
  'Mango peanut chicken bowl',
  25,
  { breast: 160, white: 67, peanut: 18, mango: 100, cabbage: 100, soy: 10, oil: 5, lemon: 10 },
  'Whisk warm water into peanut butter to make a dressing. Mango adds sweetness and shredded cabbage adds bite.',
  [
    '{riceStep}',
    'Shred {cabbage}, dice the mango and whisk the peanut butter with lemon juice, soy and a little warm water.',
    'Dice the {breast} and fry in {oil} until 74°C inside. Fold through half the dressing.',
    'Serve over rice with mango, vegetables and the remaining dressing.',
  ],
)
dish(
  'l20',
  'Tomato chicken soup & garlic toast',
  25,
  {
    thigh: 170,
    crushed: 240,
    spinach: 100,
    garlic: 6,
    bread: 100,
    oil: 7,
    yellow: 55,
    stock: 220,
    paste: 14,
  },
  'A broth stretches a few vegetables into a whole bowl. Toast gives you something crisp to dip in the soup.',
  [
    'Finely chop onion and half the garlic. Soften in {oil}. Add tomato paste and stir for a minute.',
    'Add chopped tomatoes and prepared stock. Cut {thigh} into small pieces, add and simmer until 74°C inside.',
    'Add spinach and bring back to a simmer until hot. Shred the chicken in the broth with two forks.',
    'Toast the bread, rub with the rest of the garlic and serve alongside.',
  ],
)
dish(
  'd12',
  'Sticky sesame chicken',
  25,
  { thigh: 200, white: 60, starch: 10, soy: 14, honey: 10, sesame: 5, cucumber: 100, garlic: 5, oil: 5 },
  'A thin glaze sticks best to dry, crisp chicken. Add it at the end so the honey does not burn.',
  [
    '{riceStep}',
    'Dice the {thigh}, pat dry and coat in cornstarch. Fry in {oil} until crisp and 74°C inside.',
    'Mix honey, soy, crushed garlic and a splash of water. Pour into the pan and turn the chicken until glossy.',
    'Scatter on sesame and serve with rice and thinly sliced {cucumber}.',
  ],
)
dish(
  'd13',
  'Orange salmon & smashed potatoes',
  30,
  { salmon: 170, potato: 215, orange: 85, spinach: 100, oil: 4, garlic: 5, yog: 50 },
  'Crushing boiled potatoes creates edges that crisp with very little oil. Serve the orange fresh for a bright contrast.',
  [
    'Simmer small potatoes until soft. Drain, flatten gently, brush with {oil} and air-fry at 200°C for 8–10 minutes.',
    'Cook salmon in a nonstick pan to 63°C in the centre. Lift onto a plate.',
    'Sauté minced garlic and spinach in the pan until hot. Segment the orange.',
    'Plate the fish with potatoes and spinach. Finish with orange and a dollop of {yog}.',
  ],
)
dish(
  'd14',
  'Beef & rice stuffed peppers',
  35,
  {
    beef: 175,
    white: 60,
    pepper: 210,
    crushed: 130,
    yellow: 55,
    garlic: 5,
    oil: 6,
    yog: 60,
    paprika: 3,
  },
  'Roasting the pepper halves while the rice cooks brings out their sweetness. The halves hold the filling together.',
  [
    '{riceStep}',
    'Heat the oven to 210°C. Halve and deseed the peppers and roast cut side up for 12 minutes.',
    'Soften diced onion and garlic in {oil}. Brown the beef to 71°C. Stir in paprika and chopped tomatoes and simmer until thick.',
    'Fold in the hot rice, spoon into pepper halves and bake for 8 minutes until piping hot. Serve extra filling alongside with {yog}.',
  ],
)
dish(
  'd15',
  'Lemon chicken traybake',
  35,
  { thigh: 195, potato: 280, carrot: 120, red: 60, lemon: 20, oil: 7, garlic: 6, paprika: 3, yog: 45 },
  'Spread everything out on a wide tray. Space between the pieces lets them brown as moisture escapes.',
  [
    'Heat the oven to 220°C. Cut potato and {carrot} into thin wedges and slice the red onion. Toss with half the {oil} and roast for 10 minutes.',
    'Rub {thigh} with smoked paprika, crushed garlic, half the lemon and the remaining oil. Add to the tray.',
    'Roast another 18–22 minutes until the chicken reaches 74°C and vegetables are tender. Mix {yog} with the rest of the lemon and serve alongside.',
  ],
)
dish(
  'd16',
  'Golden coconut chicken curry',
  25,
  {
    breast: 180,
    white: 68,
    coconut: 130,
    spinach: 80,
    yellow: 60,
    garlic: 6,
    ginger: 2,
    paprika: 4,
    chilli: 0.5,
    oil: 5,
    lemon: 10,
  },
  'Warm ginger and paprika in oil to release their aroma. Light coconut milk softens the chilli without using cream.',
  [
    '{riceStep}',
    'Chop onion and garlic. Soften in {oil}, then stir in ginger, chilli and paprika for 20 seconds.',
    'Add diced {breast} and turn to coat. Pour in coconut milk and simmer gently, stirring occasionally, until 74°C inside.',
    'Stir in spinach, simmer until hot, then finish with lemon and serve with rice.',
  ],
)
dish(
  'd17',
  'Garlic kofta with tomato rice',
  30,
  {
    beef: 180,
    white: 68,
    tomato: 105,
    yellow: 50,
    garlic: 6,
    parsley: 7,
    paprika: 3,
    oil: 7,
    yog: 90,
    lemon: 12,
  },
  'Grating the onion spreads moisture through lean mince. Cold lemon yoghurt balances the browned edges.',
  [
    '{riceStep}',
    'Grate the onion and squeeze out excess liquid. Mix with beef, chopped parsley, paprika and half the crushed garlic. Form short, even logs.',
    'Pan-fry in {oil}, turning until browned and 71°C inside. Dice the tomato and stir through the hot rice.',
    'Stir lemon and remaining garlic into {yog}. Spoon alongside the kofta and rice.',
  ],
)
dish(
  'd18',
  'Salmon cakes & cucumber slaw',
  30,
  {
    salmon: 145,
    potato: 205,
    egg: 55,
    cucumber: 80,
    cabbage: 75,
    lemon: 12,
    yog: 65,
    oil: 5,
    onion: 15,
  },
  'Finely chopping some of the fish helps the cakes hold together. Keep the rest chunky for texture.',
  [
    'Dice and boil the potatoes until tender. Drain, mash a third and let it steam dry.',
    'Shred the {cabbage} and slice cucumber. Toss with lemon and {yog}.',
    'Finely chop salmon and mix with mashed potato, sliced spring onion and beaten egg. Shape small patties.',
    'Fry gently in {oil} until golden on both sides and 71°C inside. Serve with the slaw and remaining potatoes.',
  ],
)
dish(
  'd19',
  'Smoky chicken enchiladas',
  30,
  { thigh: 180, wrap: 80, crushed: 150, salsa: 65, pepper: 95, yellow: 50, oil: 5, paprika: 4, yog: 75 },
  'A layer of tomato under the rolls keeps the bottoms soft while the exposed edges turn crisp.',
  [
    'Heat the oven to 210°C. Slice onion and {pepper}. Fry in {oil} until soft.',
    'Add thin strips of {thigh} and paprika. Stir until the meat reaches 74°C.',
    'Mix tomatoes and salsa and spread a little in a baking dish. Fill tortillas with chicken and vegetables, roll and lay seam down in the dish.',
    'Spoon over the remaining sauce and bake for 10 minutes until hot. Finish with {yog}.',
  ],
)
// Reader recipes. Original weights are overrides relative to the plan serving.
// Repeated ingredients are combined for shopping and split in the instructions.
dish(
  'd20',
  'Creamy garlic chicken penne',
  30,
  {
    thigh: 180,
    garlicDust: 3,
    paprika: 3,
    peppercorn: 1,
    salt: 1,
    penne: 65,
    butter: 4,
    garlic: 6,
    stock: 30,
    cream: 55,
    parm: 15,
    lemon: 10,
    parsley: 5,
  },
  'Starchy pasta water helps a smaller pour of cream coat every piece. Take the pan off the heat before adding lemon.',
  [
    'Pat the {thigh} dry and season with garlic powder, paprika, salt and pepper. Sear in a nonstick pan over medium heat until golden and 74°C inside. Rest on a clean plate.',
    'Boil {penne} for a minute less than the pack suggests. Reserve {pastaWater} g pasta water, then drain.',
    'Melt the butter in the chicken pan. Sauté minced garlic for 30 seconds. Pour in the prepared halal chicken stock and scrape up the browned bits.',
    'Add the lactose-free cream{withParm} and simmer for 3–5 minutes.',
    'Toss in the drained pasta, adding the reserved water gradually until creamy. Remove from heat, add lemon juice and finish with sliced chicken and chopped parsley.',
  ],
  { penne: 75, butter: 7, cream: 80 },
  'parm',
)
dish(
  'l21',
  'Crispy honey-lime chicken sandwich',
  30,
  {
    thigh: 190,
    starch: 12,
    paprika: 2,
    garlicDust: 3,
    peppercorn: 2,
    ginger: 2,
    salt: 1.5,
    oil: 3,
    spicy: 10,
    honey: 12,
    soy: 19,
    lime: 8,
    zest: 1,
    cucumber: 100,
    red: 30,
    vinegar: 8,
    mayo: 5,
    ciabatta: 60,
  },
  'Separate the hot glaze from the cool salad. Drain the salad before stacking so the crisp coating stays crunchy.',
  [
    'Pat the boneless {thigh} dry. Coat with cornstarch, paprika, garlic powder, pepper, ginger and salt. Brush with {oil}.',
    'Air-fry at 200°C for 16–20 minutes, turning halfway. Check the thickest part reaches 74°C.',
    'Simmer {hot} g sriracha, {sweet} g honey, {salty} g soy sauce, lime juice and zest until glossy. Turn the cooked chicken in the glaze.',
    'Thinly slice the cucumber and red onion. Toss with rice vinegar, remaining honey and remaining soy sauce. Drain.',
    'Mix the remaining sriracha into the mayonnaise. Split and toast the ciabatta, spread with spicy mayo and layer in chicken and salad.',
  ],
  { thigh: 200, starch: 28, spicy: 14, honey: 28, mayo: 20, ciabatta: 100 },
)
dish(
  'l22',
  'Burger bowl',
  30,
  {
    potato: 250,
    paprika: 4,
    oil: 5,
    salt: 1,
    beef: 150,
    yellow: 60,
    paste: 8,
    mustard: 10,
    worc: 10,
    garlic: 5,
    peppercorn: 1,
    cheddar: 20,
    skyr: 80,
    lightK: 25,
    pickles: 30,
    lettuce: 50,
    tomato: 80,
    sesame: 3,
  },
  'Fold finely chopped pickles through thick Skyr. It spreads the sharp burger flavour through the bowl and adds protein.',
  [
    'Dice potatoes, toss with {oil}, paprika and salt. Air-fry at 200°C for 18–25 minutes, shaking halfway.',
    'Soften diced onion and minced garlic in a nonstick pan with a splash of water. Add lean beef mince, break it up and brown to 71°C.',
    'Stir in tomato paste, mustard, halal-compatible Worcestershire sauce and pepper.',
    'Combine {skyr}, reduced-sugar ketchup and finely chopped pickles.',
    'Layer potatoes, shredded lettuce, chopped tomatoes and beef. Top with burger sauce and sesame{withCheddar}.',
  ],
  {},
  'cheddar',
)
dish(
  'd21',
  'One-pan paprika chicken and rice',
  35,
  {
    thigh: 200,
    paste: 8,
    olive: 7,
    paprika: 4,
    chilli: 0.5,
    lemon: 15,
    salt: 1,
    basmati: 65,
    stock: 160,
    red: 60,
    carrot: 60,
    spinach: 100,
    garlic: 5,
  },
  'Browning the chicken first seasons the pan. The covered rice then absorbs those juices as it cooks.',
  [
    'Mix tomato paste, half the extra virgin olive oil, smoked paprika, chilli, lemon juice and salt. Coat the {thigh}.',
    'Heat remaining oil in a deep frying pan. Brown chicken for 6–8 minutes and set aside. Rinse and drain the rice.',
    'Soften diced red onion, {carrot} and garlic in the same pan for 3 minutes. Add a little prepared halal stock and loosen the browned bits.',
    'Add {stick} g cinnamon stick, rinsed basmati and remaining stock. Put the chicken on top, cover and simmer on low for 15–20 minutes until the rice is tender and chicken reaches 74°C. Add water if needed.',
    'Remove the cinnamon stick. Add spinach, cover for 2 minutes or until piping hot, then fold it through. Serve chicken on top.',
  ],
  { olive: 14, basmati: 90, stock: 220 },
)
