'use strict'
// One serving. Salt is the TOTAL amount to add. The other weights below
// supplement existing ingredients. The listed oil is shared with the base method.
const heatLevels = ['mild', 'medium', 'hot', 'extra hot']
const flavours = {
  b1: [
    'Cardamom berry ripple',
    0.2,
    { cinnamon: 0.7, cardamom: 0.3, lemon: 6 },
    'Stir the cardamom and salt through the ~. Once the fruit is ready, crush half with lemon and leave the rest whole.',
    'Swirl the sharp fruit through the cream in two strokes. Keep the toasted layer on top until the first bite.',
  ],
  b2: [
    'Dark cocoa & cardamom',
    0.2,
    { cocoa: 5, cardamom: 0.3 },
    'Warm a little of the measured milk. Whisk in the cocoa, salt and cardamom to make a smooth dark paste. Cool and stir it through the base.',
    'Keep the topping in chunky pieces for contrast with the cold, creamy oats.',
  ],
  b3: [
    'Cinnamon pancakes & lemon cream',
    0.3,
    { cinnamon: 1, cardamom: 0.3, lemon: 8 },
    'Add the salt and cinnamon to the batter. Reserve the lemon and cardamom for the ~ you serve on top.',
    'Whip the topping until fluffy. Spoon it onto the warm pancakes and crush some fruit over it.',
  ],
  b4: [
    'Turkish red pepper oil',
    0.4,
    { paprika: 1.5, cayenne: 0.7, mint: 3, lemon: 8 },
    'Stir lemon, salt and half the torn mint into the ~. Keep it cool. Measure the smoked paprika and cayenne for the warm oil.',
    'Spoon the fragrant oil into the hollows around the eggs and tear over the remaining mint.',
  ],
  b5: [
    'Warm cardamom & blueberry crumble',
    0.2,
    { cinnamon: 0.8, cardamom: 0.4, lemon: 6 },
    'Mix the cardamom and salt into the wet ingredients. Save the lemon for the cold ~.',
    'Smear the lemon cream across the centre, leaving the crisp edges exposed.',
  ],
  b6: [
    'Tangy berry & ginger French toast',
    0.2,
    { cinnamon: 0.8, ginger: 0.4, lemon: 8 },
    'Add the ground ginger to the fruit as it heats. Finish the cooked sauce with lemon off the heat. Add the salt to the egg mixture.',
    'Pour the fruit down the middle to keep the browned corners crisp.',
  ],
  b7: [
    'Smoked chilli hash & lemon relish',
    0.6,
    { paprika: 2, peppercorn: 0.5, garlicDust: 1, cayenne: 0.6, lemon: 10, parsley: 5 },
    'Chop the parsley finely. Mix with lemon, half the cayenne and a little of the measured salt. Reserve this relish.',
    'Leave the potato crust intact as you lift each portion. Spoon the green relish over the eggs.',
  ],
  b8: [
    'Smoky salsa roja wrap',
    0.2,
    { paprika: 1.5, cayenne: 0.7, garlicDust: 1, lemon: 8, red: 12 },
    'Mince the red onion. Rub it with lemon and salt, then fold into the salsa. Season the chicken with garlic powder, smoked paprika and cayenne.',
    'Toast the seam in the hot dry pan for 30 seconds. Serve with the last spoonful of onion salsa.',
  ],
  b9: [
    'Masala omelette & mint relish',
    0.4,
    { yellow: 25, root: 4, cayenne: 0.7, paprika: 1, mint: 3, lemon: 8 },
    'Crush the mint with lemon and a little salt. Grate the ginger and finely dice the onion. Season the strips with the remaining salt.',
    'Spoon the mint relish along the fold and use the toast to catch the juices.',
  ],
  b10: [
    'Chilli butter eggerøre',
    0.3,
    { garlicDust: 1, cayenne: 0.6, paprika: 1, lemon: 8 },
    'Season chicken with garlic powder and smoked paprika. Chop tomato and spring onion, then toss them with lemon and salt.',
    'Spoon the bright tomato relish over the soft eggs just before eating.',
  ],
  b11: [
    'Chipotle-style potato burrito',
    0.2,
    { oregano: 0.6, cayenne: 0.8, garlicDust: 1, red: 15, lime: 9 },
    'Dice the red onion finely and massage with lime and salt. Stir it into the salsa. Crush the oregano between your palms.',
    'Brown the rolled burrito seam-side down in the dry pan. Spoon any extra salsa over the cut ends.',
  ],
  b12: [
    'Chilli avocado smash',
    0.4,
    { redChilli: 7, garlicDust: 1, paprika: 1.5 },
    'Finely chop the red chilli. Mash half into the avocado with the salt and lemon. Rub chicken with garlic powder and smoked paprika.',
    'Scatter the remaining chilli over the egg and tomato for a fresh bite.',
  ],
  b13: [
    'Ginger, chilli & toasted sesame',
    0,
    { root: 5, cayenne: 0.6, garlic: 3, vinegar: 6 },
    'Dry-toast the sesame until fragrant and set aside. Stir grated ginger, garlic, cayenne and vinegar into the soy sauce.',
    'Spoon the glossy pan juices over the eggs and crush the toasted seeds lightly as you scatter them.',
  ],
  b14: [
    'Turkish pepper eggs & mint cream',
    0.4,
    { cayenne: 0.7, oregano: 0.6, mint: 3, lemon: 7 },
    'Crush the oregano. Mix it with the cayenne and paprika. Set aside chopped mint and lemon for the garlic dip.',
    'Stir the lemon and mint through the garlic ~. Drag the toast through the hot eggs and cool sauce.',
  ],
  b15: [
    'Lemon chilli salmon & quick pickles',
    0.4,
    { redChilli: 7, vinegar: 7, ginger: 0.6 },
    'Slice the red chilli into thin rings. Rub the salmon with ground ginger and half the salt. Save the rest for the pickle.',
    'Drain the vegetables briefly before piling them on the eggs. Spoon a few drops of the chilli pickle juice over the salmon.',
  ],
  b16: [
    'Salted peanut & cinnamon toast',
    0.2,
    { cinnamon: 1, cardamom: 0.3 },
    'Whisk cinnamon into the egg. Mix the salt and cardamom into the peanut butter to draw out its roasted flavour.',
    'Press banana slices against the hot pan for 30 seconds before putting them on the toast.',
  ],
  b17: [
    'Mint, lemon & blueberry ripple',
    0.2,
    { mint: 3, cardamom: 0.3 },
    'Bruise the mint with the back of a spoon, chop finely and mix into the lemon juice. Stir the salt and cardamom into the ~.',
    'Toast the almonds in a dry pan until fragrant and cool them before scattering.',
  ],
  quick: [
    'Cinnamon bun crunch',
    0.2,
    { cinnamon: 1, cardamom: 0.4 },
    'Mix salt and cardamom with the ~. Rub cinnamon into the crunchy topping with your fingertips.',
    'Keep the topping separate until you eat so the texture stays crisp.',
  ],
  s1: [
    'Chilli lime eggs',
    0.3,
    { cayenne: 0.4, paprika: 1, lime: 7 },
    'Stir lime, smoked paprika, cayenne and salt into a bright red paste.',
    'Halve the boiled eggs and dab the paste onto the yolks. Keep the fruit cold.',
  ],
  s2: [
    'Mint & lime crunch',
    0.1,
    { mint: 2, lime: 6, cardamom: 0.2 },
    'Bruise the mint, chop it finely and mix with lime and fruit. Whip cardamom and salt into the ~.',
    'Keep the crunchy layer dry until serving.',
  ],
  s3: [
    'Ginger citrus & cinnamon latte',
    0.1,
    { ginger: 0.3, lemon: 5, cinnamon: 0.5 },
    'Toss the chopped fruit with lemon and ground ginger. Stir salt into the ~.',
    'Warm a little milk and whisk in the cinnamon until frothy. Pour it over the rest of the milk.',
  ],
  s4: [
    'Cardamom mango lassi',
    0.2,
    { cardamom: 0.4, lime: 8, mint: 2 },
    'Rub the mint leaves between your fingers and blend them with the fruit, lime, salt and cardamom. Keep the dairy cold.',
    'Pulse briefly at the end for a frothy top.',
  ],
  s5: [
    'Salted dark chocolate & orange',
    0.2,
    { orange: 20, cocoa: 1.5 },
    'Chop the peeled orange finely and catch its juice. Stir the juice, salt and cocoa into the ~.',
    'Scatter the orange pieces over the split for a juicy contrast.',
  ],
  s6: [
    'Cinnamon crunch & salted cream',
    0.2,
    { cinnamon: 0.8, cardamom: 0.3 },
    'Whisk salt and cardamom into the ~ before adding any fruit. Set aside the cinnamon for the top.',
  ],
  s7: [
    'Spiced cream on warm toast',
    0.1,
    { cinnamon: 0.8, cardamom: 0.3 },
    'For the toast after training, beat the salt and cardamom into the ~. Keep the first part of the snack as listed.',
  ],
  s8: [
    'Cardamom custard & citrus toast',
    0.2,
    { cinnamon: 0.8, cardamom: 0.3, lemon: 4 },
    'Add salt and cardamom to the egg with the cinnamon. Keep the lemon for the sliced fruit.',
    'Finish the fruit with lemon just before serving.',
  ],
  s9: [
    'Ginger jam & lime',
    0.1,
    { ginger: 0.3, lime: 5 },
    'Stir the lime, salt and ground ginger into the jam. Spread right before you eat to keep the cakes crisp.',
  ],
  s10: [
    'Mango, mint & fresh ginger',
    0.1,
    { root: 3, mint: 2, lime: 7 },
    'Grate the ginger very finely. Add it, the mint leaves, lime and salt to the blender with the fruit.',
  ],
  s11: [
    'Cardamom cinnamon dip',
    0.1,
    { cardamom: 0.3, cinnamon: 0.4 },
    'For after training, whisk cinnamon, cardamom and salt through the chilled ~. Let the spices infuse while you train.',
  ],
  s12: [
    'Honey bagel & cinnamon whip',
    0.1,
    { cinnamon: 0.8, cardamom: 0.2 },
    'Whisk cinnamon, cardamom and salt through the ~ for the second part.',
  ],
  s13: [
    'Orange & ginger cream',
    0.1,
    { ginger: 0.4, cardamom: 0.2 },
    'Fold the salt, ginger and cardamom into the ~ and refrigerate for after training. Leave the banana and juice for before.',
  ],
  s14: [
    'Honey, lime & cardamom',
    0.1,
    { lime: 9, cardamom: 0.4 },
    'Stir the salt and cardamom into the honey. Blend with the fruit and lime, then add the cold soy drink.',
  ],
  s15: [
    'Tandoori-style chicken & mint dip',
    0.3,
    { cayenne: 0.5, garlicDust: 0.8, ginger: 0.5, lemon: 6, mint: 2 },
    'Season the chicken with cayenne, garlic powder and ginger. Chop the mint finely, then stir it into ~ with lemon and salt.',
    'Serve any extra mint dip alongside.',
  ],
  s16: [
    'Lemon ginger berry swirl',
    0.1,
    { ginger: 0.4, lemon: 7 },
    'Season the ~ with the measured salt. Once the berries are cooked and cool, stir in ground ginger and lemon.',
    'Dry-toast the almonds and crush them coarsely over the berry swirl.',
  ],
  s17: [
    'Chilli mustard egg salad',
    0.2,
    { cayenne: 0.5, paprika: 0.8, lemon: 6 },
    'Stir the cayenne, lemon, salt and half the smoked paprika into the mustard before making the dressing.',
    'Dust the remaining paprika over the eggs.',
  ],
  s18: [
    'Cinnamon apple pie toast',
    0.2,
    { cinnamon: 1, ginger: 0.3 },
    'Toss the apple slices with cinnamon, ground ginger and salt before softening them.',
    'Spoon the syrupy pan juices over the toast.',
  ],
  s19: [
    'Hot garlic bites & lemon dip',
    0.5,
    { cayenne: 0.7, garlicDust: 1, peppercorn: 0.4, parsley: 3 },
    'Rub salt, garlic powder, black pepper and half the cayenne into the chicken before coating.',
    'Fold chopped parsley and remaining cayenne into the lemon dip.',
  ],
  s20: [
    'Salted cocoa & cardamom shake',
    0.2,
    { cocoa: 4, cardamom: 0.3 },
    'Mix the cocoa, salt and cardamom with a little warm milk from the serving to make a smooth paste. Blend with the remaining milk.',
  ],

  l1: [
    'Shawarma chicken & mint pickles',
    1.1,
    { paprika: 2, peppercorn: 0.5, cayenne: 0.8, cardamom: 0.2, red: 18, mint: 3, vinegar: 6 },
    'Toss the diced chicken with smoked paprika, black pepper, cardamom, cayenne and most of the salt. Chill for 15 minutes or overnight if you can. Rub thin red onion slices with vinegar and the remaining salt.',
    'Fold chopped mint through the dressing and drizzle over the bowl. Scatter the sharp onions over the browned chicken.',
  ],
  l2: [
    'Smoked chilli & lime crema',
    0.1,
    { paprika: 2, cayenne: 0.7, garlicDust: 1, lime: 9, red: 16 },
    'Toss chicken strips with smoked paprika, garlic powder and half the cayenne. Chill for 15 minutes if time allows. Dice the onion and rub with lime and the salt.',
    'Serve the cool chilli dip beside the crisp wrap.',
  ],
  l3: [
    'Black pepper & ginger pan sauce',
    0,
    { peppercorn: 1.3, root: 7, cayenne: 0.7, vinegar: 7, honey: 3 },
    'Crush the black pepper coarsely. Grate the ginger and stir it with cayenne, honey, vinegar and the pepper to make the base for the pan sauce.',
    'Scrape the glossy sauce from the pan over the bowl.',
  ],
  l4: [
    'Chilli lime crunch & pink onion',
    0.3,
    { paprika: 2, cayenne: 0.8, garlicDust: 1, lime: 9, red: 18 },
    'Finely slice the red onion, rub with lime and leave to soften. Mix salt, garlic powder and half the cayenne into the chicken coating. Keep the other half for the cool slaw.',
    'Tuck the pink onion under the crispy chicken just before you eat.',
  ],
  l5: [
    'Pepper chicken & lemon herb cream',
    1,
    { peppercorn: 1, cayenne: 0.7, oregano: 0.7, parsley: 6, paprika: 1.5 },
    'Rub the chicken with black pepper, smoked paprika, cayenne and most of the salt. Refrigerate for 15 minutes or overnight. Crush the oregano and chop the parsley.',
    'Streak the last spoonful of herb dressing over the sliced chicken.',
  ],
  l6: [
    'Hot chicken & smoky garlic dip',
    0.4,
    { cayenne: 0.9, paprika: 2, garlicDust: 1, vinegar: 6 },
    'Mix the smoked paprika into the crumbs. Stir the vinegar, garlic powder and half the cayenne into the serving sauce. Season the chicken with salt before it touches the coating.',
    'Add the slaw last to keep the crust crisp.',
  ],
  l7: [
    'Ginger chilli fried rice',
    0,
    { root: 5, cayenne: 0.7, vinegar: 7, sesame: 2, garlicDust: 0.8 },
    'Toast the sesame in the dry pan until fragrant and set aside. Grate ginger and mix it with garlic powder and cayenne. Save vinegar for the finish.',
    'Turn the heat off. Splash in vinegar and scrape up the crisp rice. Crush the toasted sesame over the bowl.',
  ],
  l8: [
    'Turkish pepper rub & mint tzatziki',
    0.4,
    { paprika: 2, peppercorn: 0.6, cayenne: 0.8, oregano: 0.8, mint: 4 },
    'Chop mint finely and fold into the cucumber dip as you make it. Crush the oregano and mix with cayenne, paprika, pepper and salt for the meat.',
    'Add a stripe of mint sauce just before rolling the warm wrap.',
  ],
  l9: [
    'Smoky smash sauce & pickled onion',
    0.4,
    { paprika: 1.6, peppercorn: 0.6, cayenne: 0.7, red: 20, vinegar: 8, garlicDust: 1 },
    'Slice red onion paper-thin, toss with vinegar and set aside. Stir garlic powder and cayenne into the burger sauce. Reserve half the pepper and the salt for the meat just before searing.',
    'Drain the pickled onion lightly and press into the sauce.',
  ],
  l10: [
    'Thai-style ginger, chilli & lime',
    0,
    { root: 6, redChilli: 8, lime: 8, mint: 3 },
    'Grate the ginger and chop the red chilli very finely. Stir half of each into the nut sauce as you mix it. Save the remainder for the hot pan.',
    'Squeeze the lime over the noodles and tear the mint leaves on top.',
  ],
  l11: [
    'Honey garlic & hot ginger glaze',
    0,
    { root: 6, cayenne: 0.6, vinegar: 5, onion: 10 },
    'Grate the ginger. Whisk it with vinegar and cayenne into the glaze. Thinly slice the spring onion, keeping white and green parts separate.',
    'Scatter the green tops over the glazed chicken and rice.',
  ],
  l12: [
    'Sticky chilli chicken & ginger slaw',
    0,
    { root: 6, cayenne: 0.7, vinegar: 6, sesame: 2 },
    'Toast sesame in a dry pan for 45 seconds, then set aside. Grate ginger into the glaze with the cayenne. Massage vinegar into the shredded vegetables.',
    'Sprinkle the toasted seeds over the filling and slaw. Tuck in the ends and roll tightly. Toast the wrap seam-side down for 30 seconds.',
  ],
  l13: [
    'Hot mustard slaw & garlic crust',
    0.2,
    { paprika: 2, cayenne: 0.7, peppercorn: 0.5, red: 16, vinegar: 6 },
    'Mix smoked paprika, pepper, salt and half the cayenne. Rub onto chicken and chill for 15 minutes or overnight if you can. Work vinegar into thin slices of red onion. Fold them and the remaining cayenne into the slaw before assembly.',
    'Cut the sandwich in half and serve any extra hot mustard slaw alongside.',
  ],
  l14: [
    'Turkish chilli beef & parsley relish',
    1.2,
    { paprika: 2, cayenne: 0.9, oregano: 0.7, lemon: 10, parsley: 7 },
    'Chop parsley, mix with lemon and a little of the salt, then set aside. Combine crushed oregano, paprika and cayenne for the tomato base.',
    'Stir the bright green relish into the top layer of penne just before eating.',
  ],
  l15: [
    'Sizzling ginger & chilli ribbons',
    0,
    { redChilli: 7, garlic: 4, vinegar: 6, honey: 3 },
    'Chop the red chilli, mixing half with vinegar for the vegetable ribbons. Finely grate garlic into the soy with the remaining chilli, honey and ginger.',
    'Spoon the reduced glaze over the salmon. Crush the sesame lightly to bring out its nuttiness.',
  ],
  l16: [
    'Charred pineapple salsa & lime cream',
    0.4,
    { redChilli: 8, lime: 8, garlicDust: 1, oregano: 0.6 },
    'Pat the pineapple dry and sear it in a hot dry pan until the edges darken. Chop the red chilli into the salsa with half the salt. Mix garlic powder, crushed oregano and the remaining salt with the paprika.',
    'Spoon any pineapple juices over the filling at the table.',
  ],
  l17: [
    'Smoky chilli chicken & pickle dressing',
    0.7,
    { paprika: 2, cayenne: 0.7, garlicDust: 1, pickles: 18, parsley: 4 },
    'Cut chicken into cubes. Coat with garlic powder, smoked paprika, cayenne and half the salt. Let it season in the fridge while the potatoes cook. Season potatoes with the rest of the salt.',
    'Keep a few crisp potatoes for the top.',
  ],
  l18: [
    'Kofta pockets & mint garlic sauce',
    0.4,
    { cayenne: 0.9, oregano: 0.6, mint: 4, vinegar: 7 },
    'Slice red onion and rub with vinegar. Crush oregano and mix with cayenne and salt for the beef. Chop the mint into the garlic sauce.',
    'Layer the pickled onions next to the hot patties. Spoon the cold mint sauce over the exposed edges.',
  ],
  l19: [
    'Thai mango & hot peanut dressing',
    0,
    { root: 6, redChilli: 8, mint: 4, garlic: 4 },
    'Pound or finely grate the ginger and garlic with half the chopped chilli. Whisk into the peanut dressing before splitting it in two. Keep the serving half clean.',
    'Bruise the mint lightly and toss with the diced mango and remaining chilli. Spoon this relish over the warm chicken.',
  ],
  l20: [
    'Smoky tomato broth & parsley salsa',
    0,
    { paprika: 2, cayenne: 0.8, oregano: 0.5, parsley: 8, lemon: 12, garlicDust: 1 },
    'Stir chopped parsley, garlic powder and lemon together for a sharp green topping. Crush oregano with the paprika and cayenne. Dilute the measured prepared stock with an equal weight of water.',
    'Swirl the parsley salsa into the soup off the heat. Dip the browned garlic toast as you eat.',
  ],
  l21: [
    'Lime glaze & chilli mayo',
    0.1,
    { cayenne: 0.6, garlic: 5, onion: 8 },
    'Reserve the salt for the crust and mix in the cayenne. Grate the fresh garlic into the glaze. Keep the cucumber and onion salad away from raw chicken.',
    'Put the salad on top of the chicken to keep the bottom of the roll crisp.',
  ],
  l22: [
    'Smoky burger sauce & onion crust',
    0.2,
    { cayenne: 0.8, vinegar: 7, garlicDust: 1, parsley: 4 },
    'Mix half the cayenne into the potato seasoning. Reserve the rest for the burger sauce with garlic powder and vinegar.',
    'Stir chopped parsley through the pickle sauce. Drizzle over the browned beef, leaving the potatoes crisp.',
  ],

  d1: [
    'Ginger chilli teriyaki & sesame',
    0,
    { root: 7, cayenne: 0.7, vinegar: 7, sesame: 2, onion: 8 },
    'Toast sesame in a dry pan until fragrant. Mix grated ginger, vinegar and cayenne with honey, soy and garlic. Set aside a clean spoonful before brushing the protein. Spread the vegetables in a single layer so they brown.',
    'Spoon the clean glaze over the cooked pieces. Finish with sliced spring onion and toasted sesame.',
  ],
  d2: [
    'Smoky chilli smash & pink onion',
    0.6,
    { paprika: 2, cayenne: 0.9, red: 20, vinegar: 8, garlicDust: 1, peppercorn: 0.6 },
    'Rub thin red onion slices with vinegar. Stir smoked paprika, garlic powder and cayenne into the sauce. Season the outside of the meat with salt and cracked pepper immediately before searing.',
    'Set the onions on the crisp browned edges and spoon the sauce over them.',
  ],
  d3: [
    'Garlic salmon & green chilli cream',
    1.2,
    { mint: 4, parsley: 7, cayenne: 0.7, paprika: 2 },
    'Pat the protein dry and dust with smoked paprika and half the salt. Season the vegetables with the rest. Mince the parsley and mint and stir them with cayenne into the ~.',
    'Dot the reserved green sauce over the hot crust.',
  ],
  d4: [
    'Pakistani-style chilli garlic cream',
    1.1,
    { paprika: 2, cayenne: 0.8, root: 5, yellow: 22, lemon: 9, parsley: 5 },
    'Cut the chicken into bite-size pieces. Rub with smoked paprika, half the cayenne, grated ginger and most of the salt. Chill for 15 minutes or overnight if you can. Finely dice the yellow onion.',
    'Off the heat, add lemon and chopped parsley. Taste before using the reserved salt.',
  ],
  d5: [
    'Hot honey, ginger & sesame crunch',
    0,
    { root: 6, cayenne: 0.9, sesame: 2, vinegar: 7 },
    'Dry-toast sesame until it smells nutty. Toss vinegar into the vegetable ribbons. Grate the ginger and stir it into the glaze with the cayenne.',
    'Crush sesame over the bowl just before serving.',
  ],
  d6: [
    'Pepper crust & chilli salsa verde',
    1.2,
    { peppercorn: 1, cayenne: 0.8, parsley: 10, mint: 3, lemon: 12, red: 20, vinegar: 6 },
    'Mince the red onion and crush with lemon, vinegar and a little of the salt. Stir in chopped parsley, mint and cayenne. Reserve the pepper and remaining salt for the meat.',
    'Spoon the sharp green salsa over the hot meat and serve the rest for dipping.',
  ],
  d7: [
    'Smoked chilli fries & lime crema',
    0.5,
    { paprika: 2.5, cayenne: 0.9, lime: 10, red: 17, oregano: 0.5 },
    'Rub red onion slices with half the lime. Mix the rest of the lime into the ~. Crush oregano and mix with smoked paprika, salt and cayenne.',
    'Scatter the onion over the fries. Drizzle the lime cream in thin lines so there are still crunchy spots.',
  ],
  d8: [
    'Korean-style sesame & chilli glaze',
    0,
    { root: 5, cayenne: 0.7, sesame: 2, vinegar: 7, onion: 10 },
    'Dry-toast the sesame and crush half. Whisk grated ginger and the crushed seeds into the chilli sauce. Toss the raw salad vegetables with vinegar.',
    'Scatter the remaining sesame and sliced spring onion over the bowl, then mix at the table.',
  ],
  d9: [
    'Orange ginger fire glaze',
    0,
    { paprika: 1.5, peppercorn: 0.5, cayenne: 0.7, root: 6, vinegar: 5 },
    'Grate the ginger finely and mix with vinegar for the fruit glaze. Season the crumbs with the listed paprika and pepper. Keep them dry until coating.',
    'Leave a few edges exposed for crunch.',
  ],
  d10: [
    'Chilli mango salsa & smoked crust',
    0.5,
    { paprika: 2, cayenne: 0.6, redChilli: 6, mint: 3 },
    'Finely chop the fresh chilli and mint. Mix into the fruit salsa with a little salt. Combine the remaining salt with smoked paprika and cayenne for the crust.',
    'Let the warm filling rest a minute before adding the cold slaw and juicy salsa.',
  ],
  d11: [
    'Chilli garlic & parsley cream',
    1.1,
    { cayenne: 0.7, peppercorn: 0.6, parsley: 7, oregano: 0.5, paprika: 1.5 },
    'Rub the protein with half the salt and smoked paprika. Chop the parsley and crush the oregano. Reserve the remaining salt and black pepper for the ~.',
    'Fold in the chopped parsley after taking the pan off the heat so it stays bright.',
  ],
  d12: [
    'Sticky ginger chicken & chilli pickle',
    0,
    { root: 5, cayenne: 0.7, vinegar: 7, redChilli: 5 },
    'Slice cucumber and fresh chilli thinly, toss with vinegar and let them pickle while you cook. Stir finely grated ginger and cayenne into the honey glaze.',
    'Drain the cucumber lightly. Serve it cold against the sticky sesame crust.',
  ],
  d13: [
    'Orange chilli salmon & mint cream',
    1.1,
    { paprika: 1.5, cayenne: 0.8, ginger: 0.5, mint: 4, lemon: 6 },
    'Catch any juice when you cut the orange. Season the fish with smoked paprika, ginger, half the cayenne and half the salt. Season the potatoes with the rest of the salt.',
    'Stir the reserved orange juice, lemon, chopped mint and the rest of the cayenne into the ~. Serve with the orange segments.',
  ],
  d14: [
    'Turkish stuffed peppers & mint yoghurt',
    1.2,
    { cayenne: 0.8, oregano: 0.8, mint: 5, lemon: 12, peppercorn: 0.5 },
    'Mix crushed oregano and cayenne with the paprika. Season beef with salt and pepper just before browning.',
    'Chop the mint and stir it into the ~ with lemon. Spoon it over the hot stuffed peppers at the table.',
  ],
  d15: [
    'Lemon chicken & herby red chilli dip',
    1,
    { cayenne: 0.8, oregano: 0.8, peppercorn: 0.5, parsley: 6 },
    'Crush oregano and mix with black pepper, salt and half the cayenne. Rub into the chicken 15 minutes ahead or refrigerate overnight. Add the lemon just before roasting.',
    'Fold finely chopped parsley and remaining cayenne into the lemon dip. Scrape the browned tray juices over the vegetables.',
  ],
  d16: [
    'Karahi-style ginger chilli coconut',
    1.1,
    { cardamom: 0.3, cinnamon: 0.5, cayenne: 0.7, redChilli: 7, mint: 4 },
    'Season the chicken with salt, cardamom and half the cayenne. Cover and refrigerate for 15 minutes if possible. Mix the cinnamon and remaining cayenne with the ground ginger, chilli powder and smoked paprika.',
    'Slice fresh chilli paper-thin. Scatter it over the curry with torn mint and a few drops of the measured lemon.',
  ],
  d17: [
    'Chilli kofta & sharp onion relish',
    1.2,
    { cayenne: 0.9, peppercorn: 0.7, red: 22, vinegar: 7, mint: 4 },
    'Massage vinegar and a little salt into thin slices of red onion. Add the remaining salt, pepper and cayenne to the kofta mix. Keep it cold while the rice cooks.',
    'Tear mint through the onion relish. Serve it on top of the hot kofta with the garlic sauce.',
  ],
  d18: [
    'Thai-style chilli fishcakes',
    0.9,
    { root: 4, redChilli: 7, cayenne: 0.5, mint: 4 },
    'Finely grate ginger and mince the red chilli for the fishcake mixture. Mix the cayenne into the lemon slaw dressing. Reserve the salt for the patties.',
    'Tear mint through the slaw. Spoon a little of its chilli dressing over the crisp patties.',
  ],
  d19: [
    'Roasted garlic & chilli enchiladas',
    0,
    { cayenne: 0.8, oregano: 0.6, garlic: 6, lime: 10 },
    'Finely mince the garlic. Crush the oregano into the paprika and cayenne. Set the lime aside for the cold ~.',
    'Whisk lime into the ~ and drizzle over the browned tortillas as they come out of the oven.',
  ],
  d20: [
    'Smoked chilli garlic pan cream',
    0.6,
    { cayenne: 0.8, oregano: 0.7, red: 18 },
    'Finely mince the red onion. Mix the cayenne into the garlic powder and paprika.',
    'Scrape the last of the garlicky pan sauce over the dark seared edges.',
  ],
  d21: [
    'Pakistani-style paprika pulao',
    0.3,
    { cayenne: 0.7, root: 7, cardamom: 0.3, mint: 4 },
    'Dilute the stock with water for the rice.',
    'Rest the covered rice for 3 minutes while the chicken rests. Fluff with a fork and tear mint over the steam.',
  ],
  plate: [
    'Chilli & herb dressing',
    0.4,
    { paprika: 1.5, cayenne: 0.7, parsley: 6, vinegar: 6 },
    'Rub the salt and smoked paprika onto the protein. Finely chop the parsley and combine with vinegar and cayenne.',
    'Spoon the bright herb dressing over the browned edges just before eating.',
  ],
}

// Quantities are calibrated per ingredient, relative to the standard hot serving.
// Sweet dishes keep their aromatic spices at every level.
const heatCurve = {
  cayenne: [0.125, 0.43, 1, 1.85],
  redChilli: [0.15, 0.5, 1, 1.75],
  chilli: [0.2, 0.6, 1, 1.8],
  spicy: [0.2, 0.5, 1, 1.4],
  hotSauce: [0.2, 0.5, 1, 1.4],
}
const flavourRound = (g) => Math.max(0.1, Math.round(g * 10) / 10)
function heatKey(key) {
  if (Object.hasOwn(heatCurve, key)) return key
  const f = state.foods[key]
  if (!f) return
  if (/sriracha|harissa|gochujang|sambal/i.test(f.name)) return 'hotSauce'
  if (/chili-(rod|gronn)-ra/.test(f.ref)) return 'redChilli'
  if (
    /cayenne|kajenne|chili{1,2}pulver|chill?iflak|chill?i flakes|chill?i powder|fresh (?:red |green )?chill?i/i.test(
      f.name,
    )
  )
    return 'cayenne'
}
function heatWeight(key, g, heat, from = 'hot') {
  const curve = heatCurve[heatKey(key)]
  if (!curve || heat === from) return g
  return Math.min(
    5000,
    flavourRound((g * curve[heatLevels.indexOf(heat)]) / curve[heatLevels.indexOf(from)]),
  )
}
// Old copies are local to the user's device. Layer measured seasoning over
// their actual foods without overwriting the stored recipe or bringing back
// removed components of the base dish.
function savedSeasoning(id, weights) {
  const item = state.imports[id],
    keys = Object.keys(weights)
  const known = new Set(keys.map(pantryEquivalent))
  for (const k of keys) if (state.foods[k]?.source === 'brand') known.add(state.foods[k].ref)
  const has = (...ks) => ks.some((k) => known.has(k))
  const sweet =
    !(item.origin.id === 's1' && has('egg')) &&
    !has(
      'thigh',
      'breast',
      'cookedThigh',
      'cookedBreast',
      'salmon',
      'beef',
      'steak',
      'soy',
      'salsa',
      'garlic',
      'tomato',
      'potato',
      'spinach',
      'mustard',
      'pepper',
      'yellow',
      'onion',
      'white',
      'rice',
      'basmati',
      'pasta',
      'penne',
      'crushed',
      'stock',
      'salsa',
      'carrot',
      'cabbage',
    ) &&
    has(
      'oats',
      'corn',
      'apple',
      'kiwi',
      'mango',
      'banana',
      'dates',
      'jam',
      'orange',
      'berry',
      'blue',
      'choc',
      'juice',
      'honey',
      'nut',
      'peanut',
      'cocoa',
    )
  const source = flavours[item.origin.id]
  const named = source?.[2].cayenne || source?.[2].redChilli
  const name = sweet ? 'Cardamom & cinnamon' : named ? source[0] : 'Chilli & lemon relish'
  const base = sweet
    ? { cinnamon: 0.7, cardamom: 0.3 }
    : named
      ? source[2]
      : { cayenne: 0.7, lemon: 9, parsley: 5 }
  const additions = {}
  const hasHeat = keys.some((k) => heatKey(k))
  for (const [k, g] of Object.entries(base)) {
    if (known.has(k) || (hasHeat && heatKey(k))) continue
    // Never introduce a new dairy, meat, nut or sauce to a personal version.
    if (['sesame', 'honey', 'pickles', 'cocoa'].includes(k)) continue
    const root = DATA.r[item.origin.id]
    if (root && Object.hasOwn(root, k)) continue
    additions[k] = g
  }
  const sodium = microData(weights, 19)
  const salt =
    has('salt') ||
    keys.some((k) => /^salt-bordsalt/.test(state.foods[k]?.ref || '')) ||
    sodium.missing.length ||
    sodium.total > 600
      ? 0
      : sweet
        ? 0.1
        : 0.5
  return [name, salt, additions]
}
function standardMeal(id, options = {}) {
  const { heat = state.heat, weights = DATA.r[id] } = options
  const saved = state.imports[id]
  if (!heat || options.old || (!flavours[id] && !saved?.origin)) return composeBase(id, options)
  if (!options.classic && cookbook[id]) return kitchenMeal(id, options, heat)
  const integrated = !!saved?.seasonAt
  const eggSwap = id === 's1' && options.swaps?.egg === 'yog'
  const [title, salt, extra] = eggSwap
    ? ['Mint & lime cream', 0.1, { mint: 2, lime: 6, cardamom: 0.2 }]
    : integrated
      ? ['Your seasoning', 0, {}]
      : saved
        ? savedSeasoning(id, weights)
        : flavours[id]
  const adjusted = { ...weights }
  const additions = { ...extra }
  if (!saved && Object.hasOwn(weights, 'salt')) adjusted.salt = salt
  else if (salt) additions.salt = salt
  // Replace some prepared stock with water. The pan stays just as full.
  const oil = {
    l1: 3.5,
    l3: 6,
    l4: 2,
    l5: 2,
    l6: 3.5,
    l7: 2,
    l10: 2.8,
    b7: 3.5,
    d1: 4,
    d2: 3,
    d3: 3.5,
    d4: 3,
    d6: 2,
  }
  if (Object.hasOwn(oil, id)) adjusted.oil = oil[id]
  if (id === 'b2') adjusted.choc = 7
  if (id === 'd5') adjusted.honey = 6
  if (id === 'l20') adjusted.stock = 110
  if (id === 'd21') adjusted.stock = 100
  if (id === 'l21') adjusted.soy = 10
  for (const [k, g] of Object.entries(weights)) {
    if (!heatKey(k)) continue
    const proposed = heatWeight(k, g, heat, saved?.seasonAt)
    if (saved && !integrated) {
      // Bound the adjustment on an arbitrary existing portion. Cover the
      // protein removed with a little more of its existing protein source.
      const chilliCount = Object.keys(weights).filter(heatKey).length
      const limit = Math.floor(1000 / Math.max(1, DATA.db[k][0]) / chilliCount) / 10
      const target = flavourRound(Math.max(g - limit, Math.min(g + limit, proposed)))
      if (target < g) {
        const lost = (g - target) * DATA.db[k][1]
        const protein = Object.keys(weights)
          .filter((x) => !heatKey(x) && DATA.db[x][1] > 0 && weights[x] < 4900)
          .sort((a, b) => DATA.db[b][1] / DATA.db[b][0] - DATA.db[a][1] / DATA.db[a][0])[0]
        if (lost && (!protein || (DATA.db[protein][0] * lost) / DATA.db[protein][1] > 400 / chilliCount))
          continue
        if (lost)
          adjusted[protein] = flavourRound(
            adjusted[protein] + Math.ceil((lost * 10) / DATA.db[protein][1]) / 10,
          )
      }
      adjusted[k] = target
    } else adjusted[k] = proposed
  }
  const m = composeBase(id, { ...options, weights: adjusted, hotSauce: id === 'l21' })
  const garnish = {}
  for (const [k, g] of Object.entries(additions)) {
    if (!g) continue
    garnish[k] = flavourRound((heatWeight(k, g, heat) * (m.size?.pct || 100)) / 100)
  }
  if (saved && !integrated) {
    // Account for the calorie cost of changes to sauces before adding herbs.
    const room =
      (29 * (m.size?.pct || 100)) / 100 + (calculate(weights)[0] * (m.size?.pct || 100)) / 100 - m.v[0]
    if (calculate(garnish)[0] > room) {
      for (const k of Object.keys(garnish).reverse()) {
        if (calculate(garnish)[0] <= room) break
        if (!heatKey(k) && k !== 'salt') delete garnish[k]
      }
    }
  }
  m.flavour = { title, heat, garnish, integrated, originalWeights: weights }
  addQty(m.q, garnish)
  m.v = calculate(m.q)
  m.price = cost(m.q)
  return m
}

// Keep the existing substitution-specific instructions and food safety steps.
// Each hook is tied to one recipe and runs before the preparation/finish notes.
function flavourStep(id, s, m) {
  s = s
    .replaceAll('chilli flakes', 'cayenne')
    .replaceAll('a pinch of ', '')
    .replaceAll('a spoonful of water', 'a splash of water')
  switch (id) {
    case 'b4':
      return s.replace('Drizzle over the red oil and serve', 'Serve')
    case 'b6':
      return s.replace(' and pour the warm berry sauce over the top', '')
    case 'b7':
      return s.replace(
        'Brown the potatoes',
        'Salt the potatoes. Leave them undisturbed for 2 minutes to build a crust, then toss with garlic powder and the remaining cayenne. Brown them',
      )
    case 'b9':
      return s
        .replace(
          'Add spinach',
          'Move the cooked chicken to a clean plate. Brown the onion in the same pan for 2 minutes. Lower the heat and stir in ginger, paprika and cayenne for 20 seconds. Add spinach',
        )
        .replace(
          'Pour over the filling, cover on low until fully set and fold.',
          'Slide the filling onto the plate with the chicken. Pour in the eggs. When the edges set, put half the hot filling on one side. Fold, cover and cook until fully set. Serve the rest of the filling alongside.',
        )
    case 'b10':
      return s
        .replace('with chicken, spring onion and tomato.', 'with the chicken.')
        .replace('Slice the tomato and spring onion. ', '')
        .replace('Add beaten eggs', 'Swirl cayenne in the melted butter for 10 seconds. Add beaten eggs')
    case 'b11':
      return s.replace(
        'Add beef and paprika, breaking up the mince.',
        'Push the potatoes aside and flatten the mince into a thin layer. Let a crust form before breaking it up. Stir in the garlic powder, cayenne, paprika and oregano for 20 seconds.',
      )
    case 'b12':
      return s.replace('Mash the avocado with lemon juice. ', '')
    case 'b14':
      return s
        .replace('Fry in', 'Season with half the salt. Fry in')
        .replace(
          'Stir in paprika and chopped tomatoes',
          'Stir the spice mix in the oil for 15 seconds, then add the chopped tomatoes',
        )
        .replace('Grate garlic', 'Stir the remaining salt and finely grated garlic')
    case 'b15':
      return s.replace(
        'Top wholegrain',
        'Toss the vegetables with vinegar, chilli and the remaining salt. Let them pickle for 2 minutes. Top wholegrain',
      )
    case 'b16':
      return s.replace(' and finish with sliced banana.', '.')
    case 'b17':
      return s.replace('chopped almonds and the remaining fruit', 'the remaining fruit')
    case 's16':
      return s.replace(' and chopped almonds.', '.')
    case 's19':
      return s.replace(' and serve as a dip with chicken and cucumber sticks.', ' for the dip.')
    case 's4':
      return s.replace('Taste and add cinnamon if you like. ', '')
    case 's18':
      return s.replace(
        'Soften it in a covered pan with a splash of water.',
        'Soften it in a covered pan with a splash of water. Uncover for the last minute to reduce the juices to a syrup.',
      )
    case 'l1':
      return s
        .replace('Drizzle with the dressing.', '')
        .replace(/^Season diced .*pepper\.$/, '')
        .replace('Sear in', 'Sear the meat in a single layer in')
        .replace(
          'and add garlic near the end.',
          '. Brown the first side before turning. Add garlic near the end.',
        )
        .replace(' .', '.')
    case 'l4':
      return s.replace('Mix shredded cabbage', 'Mix the remaining cayenne and shredded cabbage')
    case 'b13':
      return s
        .replace('spring onion and sesame.', 'spring onion.')
        .replace('soy sauce', 'seasoned soy sauce')
    case 'l2':
      return s
        .replace(' with paprika and chilli.', ' until the edges brown.')
        .replace(
          'Top the warm',
          'Add the onion to the filling and stir its lime juice and the remaining cayenne into the dip. Top the warm',
        )
    case 'l3':
      return s
        .replace(
          'Return the meat with',
          'Pour in the ginger mixture to loosen the browned bits. Return the meat with',
        )
        .replace(
          ', a splash of water and cracked pepper.',
          ' and a splash of water. Bubble until the sauce clings to the browned edges.',
        )
    case 'l5':
      return s
        .replace('Sear peppered', 'Sear the seasoned')
        .replace(
          'Toss with diced',
          'Fold in the herbs and remaining salt. Reserve a spoonful of dressing. Toss with diced',
        )
    case 'l6':
      return s
        .replace('and cayenne', 'and the remaining cayenne')
        .replace(
          'Serve on the toasted',
          'Toast the cut sides on a dry pan. Spread sauce on both sides. Serve on the warm',
        )
    case 'l7':
      return s
        .replace(
          'Stir in the',
          'Push the vegetables aside. Stir the ginger mix in the hot oil for 15 seconds. Stir in the',
        )
        .replace(
          'and heat through',
          'and heat through, then press the grains flat for 45 seconds to crisp',
        )
    case 'l8':
      return s
        .replace(
          ', then roll up the chicken with the vegetables and cool cucumber sauce.',
          ' and layer with the chicken and vegetables.',
        )
        .replace('smoked paprika, black pepper', 'the pepper rub')
        .replace(
          'Sear in a hot pan',
          'Marinate for 15 minutes in the fridge if you have time. Sear in a hot pan',
        )
    case 'l9':
      return s.replace('Season with pepper.', 'Season with the reserved pepper and salt.')
    case 'l10':
      return s
        .replace(/,? cayenne and/, ' and')
        .replace(
          'Stir-fry the vegetables',
          'Add the reserved chilli and ginger to the pan for 15 seconds. Stir-fry the vegetables',
        )
    case 'l11':
      return s.replace('Stir-fry the vegetables', 'Add the spring onion whites. Stir-fry the vegetables')
    case 'l12':
      return s
        .replace('tuck in the ends and roll tightly.', 'leaving room to fold.')
        .replace('Serve any extra slaw alongside.', '')
    case 'l14':
      return s
        .replace(
          'then brown the',
          'push it to one side and press the mince flat. Leave for 90 seconds to crust, then break up and brown the',
        )
        .replace(
          'Add chopped tomatoes',
          'Bloom the spices in the pan for 15 seconds, then add chopped tomatoes',
        )
    case 'l16':
      return s.replace('Spread with', 'Whip the lime into the dairy. Spread with')
    case 'l17':
      return s
        .replace('Dice the chicken', 'Brown the seasoned chicken')
        .replace('and cook in remaining oil', 'in the remaining oil')
        .replace(
          'Combine with potatoes',
          'Fold chopped parsley and pickles into the dressing. Combine with potatoes',
        )
    case 'l20':
      return s.replace(
        'Add tomato paste',
        'Let the onion edges turn gold. Bloom the spice mix in the oil for 15 seconds. Add tomato paste',
      )
    case 'l21':
      return s
        .replace(
          /Simmer [\d.]+ g sriracha, [\d.]+ g honey, [\d.]+ g soy sauce/,
          'Reserve a quarter of the sriracha for the mayo, and a quarter each of the honey and soy for the salad. Simmer the rest with the grated garlic',
        )
        .replace('Mix the remaining', 'Mix the reserved')
        .replace('Split and toast', 'Stir in thinly sliced spring onion. Split and toast')
    case 'l22':
      return s
        .replace('Top with burger sauce and sesame.', 'Scatter over the sesame.')
        .replace(
          'Add lean beef mince, break it up',
          'Press lean beef mince into a thin layer. Let a dark crust form, then break it up',
        )
    case 'd18':
      return s.replace(
        'Finely chop salmon and mix with',
        'Finely chop salmon. Mix the ginger, fresh chilli and salt into the fish with',
      )
    case 'd1':
      return s.replace('brushing with honey, soy sauce and garlic', 'brushing with the ginger glaze')
    case 'd3':
      return s.replace(
        'Take the pan off',
        'Save a spoonful of green sauce for the top. Take the pan off',
      )
    case 'd4':
      return s
        .replace('Brown diced', 'Brown the seasoned')
        .replace(
          'until cooked through.',
          'in one layer until cooked through. Lift onto a clean plate. Soften the yellow onion in the same pan. Stir the rest of the cayenne in the pan for 15 seconds. Loosen the browned bits with cooking water.',
        )
        .replace('Remove from the heat', 'Return the chicken. Remove from the heat')
    case 'd5':
      return s.replace('and cayenne', 'and the ginger-cayenne mix')
    case 'd7':
      return s.replace('with smoked paprika, chilli', 'with the spice mix')
    case 'd6':
      return s.replace(
        /(Form two|Pat the steak|Sear thin)/,
        'Season the meat with the reserved salt and pepper. $1',
      )
    case 'd9':
      return s
        .replace('Simmer with', 'Add the ginger and vinegar. Simmer with')
        .replace('Add cayenne to taste.', 'Stir in the cayenne off the heat.')
    case 'd10':
      return s.replace(
        'Layer on the slaw, hot filling and fruit salsa.',
        'Divide the filling between them.',
      )
    case 'd13':
      return s.replace(/Finish with orange and a dollop of [^.]+\./, '')
    case 'd11':
      return s.replace(
        'Take the pan off',
        'Bloom the oregano and cayenne in the pan for 15 seconds. Take the pan off',
      )
    case 'd14':
      return s.replace('Stir in paprika and', 'Toast the spice mix in the pan for 20 seconds. Stir in')
    case 'd16':
      return s
        .replace('finish with lemon', 'finish with most of the lemon')
        .replace('Soften in', 'Brown the onion in')
        .replace(
          'then stir in ginger, chilli and paprika',
          'add the garlic, then stir in the ground spices',
        )
        .replace('turn to coat', 'let the sides brown before turning')
    case 'd19':
      return s
        .replace(/Finish with (Skyr|lactose-free yoghurt)\./, '')
        .replace('until soft', 'over high heat until the edges blister')
        .replace(
          'and paprika.',
          'and sear without crowding the pan. Add the garlic and spice mix for the last 30 seconds.',
        )
    case 'd20':
      return s
        .replace(
          'garlic powder, paprika, salt and pepper.',
          'the spice mix, salt and pepper. Cover and refrigerate for 15 minutes or overnight if you can.',
        )
        .replace(
          'Sauté minced garlic',
          'Soften the minced onion in the butter for 2 minutes. Rub in the oregano. Sauté minced garlic',
        )
    case 'd21':
      return s
        .replace(
          'smoked paprika, chilli',
          'grated ginger, cardamom, cayenne, smoked paprika, chilli powder',
        )
        .replace(
          /Coat the (chicken [^.]+)\./,
          'Coat the $1. Refrigerate for 15 minutes while you prep the vegetables.',
        )
        .replace(' Serve chicken on top.', '')
    default:
      return s
  }
}

function method(m, plainText = false) {
  if (m.cookbook) return kitchenSteps(m)
  if (m.id === 'plate' && m.flavour) return composedSteps(m)
  if (state.imports[m.id]?.origin) {
    const match = matchedCopy(m)
    if (match?.machine) return match.steps
  }
  let base = baseMethod(m, plainText)
  if (!m.flavour || m.flavour.integrated) return base
  const {
    q,
    id,
    flavour: { garnish },
  } = m
  if (importedID(id)) {
    const keys = Object.keys(garnish)
    const list = (ks) => ks.map((k) => word(k)).join(', ')
    const origin = state.imports[id]?.origin?.id
    // Older copies may still mention amounts for the old sauce split.
    if (origin === 'l21')
      base = base.map((s) =>
        s.replace(
          /Simmer [\d.]+ g sriracha, [\d.]+ g honey, [\d.]+ g soy sauce/,
          'Reserve a quarter each of the sriracha, honey and soy. Simmer the rest with',
        ),
      )
    if (!keys.length) return base
    const instructions = [],
      finish = []
    const dry = keys.filter((k) => Object.hasOwn(cupboardPacks, k) && k !== 'vinegar')
    const fresh = keys.filter((k) => !dry.includes(k))
    const has = (...ks) => Object.keys(q).some((k) => ks.includes(pantryEquivalent(k)))
    if (m.flavour.title === 'Cardamom & cinnamon') {
      if (dry.length)
        instructions.push(
          'Mix the measured ' +
            list(dry) +
            ' together. Stir into the ' +
            (has('skyr', 'yog') ? 'cold dairy' : has('oats') ? 'oats' : 'fruit or topping') +
            ' before serving.',
        )
      return [...instructions, ...base]
    }
    if (dry.length) {
      const rub = 'Mix the measured ' + list(dry) + '. '
      instructions.push(
        rub +
          (has('thigh', 'breast')
            ? 'Rub into the raw chicken. If time allows, cover and refrigerate for 15 minutes. Leave space between pieces when browning.'
            : has('beef', 'steak', 'salmon')
              ? 'Season both sides before searing. Let the surface brown before turning.'
              : 'Fold through your filling or stir into the dressing.'),
      )
    }
    const aromatics = fresh.filter((k) => ['yellow', 'root', 'garlic'].includes(k))
    if (aromatics.length)
      instructions.push(
        'Finely mince the ' +
          list(aromatics) +
          '. Soften in the hot pan after browning, then scrape the browned bits into the sauce.',
      )
    const bright = fresh.filter((k) => !aromatics.includes(k))
    const chopped = bright.filter((k) => !['lemon', 'lime', 'vinegar'].includes(k))
    const acid = bright.filter((k) => !chopped.includes(k))
    if (bright.length)
      finish.push(
        (chopped.length ? 'Finely chop the ' + list(chopped) + '. ' : '') +
          (acid.length
            ? (chopped.length ? 'Dress with ' : 'Finish off the heat with ') + list(acid) + '. '
            : '') +
          (chopped.length ? 'Spoon over the finished dish for a fresh, sharp bite.' : ''),
      )
    return [...instructions, ...base, ...finish]
  }

  let [, , , prep, finish] = flavours[id]
  const dairy = q.skyr ? 'Skyr' : 'lactose-free yoghurt'
  if (id === 'b3' && q.bread) {
    prep = 'Mix the cinnamon, salt and cardamom into the dairy topping with lemon.'
    finish = 'Spread over the warm toast just before serving.'
  }
  if (id === 's1' && !q.egg) {
    prep = 'Stir mint, lime and cardamom through the chilled dairy with the measured salt.'
    finish = 'Spoon over the sliced fruit.'
  }
  if (id === 'd21')
    prep = 'Mix the prepared stock with ' + flavourRound(q.stock * 0.6) + ' g water for the rice.'
  if (id === 'l20') prep = prep.replace('an equal weight of water', q.stock + ' g water')
  if (id === 'd13' && !q.salmon) prep = prep.replace('the fish', 'the chicken')
  if (id === 'l10' && q.nut) prep = prep.replace('nut sauce', 'almond sauce')
  if (id === 'b2' && q.corn) finish = ''
  if (id === 'b1' && q.corn) finish = 'Scatter the cereal over the fruit ripple just before eating.'
  if (id === 's18' && q.jam) finish = 'Spoon the apple juices over the jam.'
  if (id === 'b3' && !q.bread)
    finish = 'Whip the lemon topping until fluffy. Spoon it onto the warm pancakes.'
  if (id === 'l7' && !q.white) finish = finish.replace('crisp rice', 'browned bits')
  if (id === 'l2' && !q.wrap) finish = finish.replace('wrap', 'sandwich')
  const tweaks =
    m.id === 'b2' && q.corn
      ? 'Blend the cocoa paste with the cold dairy before adding the crunchy topping.'
      : finish
  const out = [prep, ...base.map((s) => flavourStep(id, s, m)), tweaks].filter(Boolean)
  return out.map((s) => s.replaceAll('~', dairy))
}

// Suggested pack sizes and rounded NOK budgets, not live retail offers.
// Only the required grams of a food contribute to nutrition.
const cupboardPacks = {
  salt: [500, 15],
  paprika: [40, 32],
  cayenne: [30, 32],
  peppercorn: [40, 29],
  garlicDust: [40, 25],
  ginger: [25, 23],
  chilli: [35, 24],
  oregano: [10, 22],
  cinnamon: [40, 22],
  cardamom: [20, 26],
  cocoa: [250, 58],
  sesame: [150, 26],
  vinegar: [250, 34],
  soy: [250, 45],
  hotSauce: [215, 45],
  mustard: [250, 24],
  worc: [150, 49],
}
const capital = (s) => s[0].toUpperCase() + s.slice(1)
function heatControls() {
  return `<fieldset class="heatSettings"><legend>Spice level</legend>
 <div>${heatLevels.map((level) => `<label><input type="radio" name="heat" value="${level}" ${level === state.heat ? 'checked' : ''}><span>${capital(level)}</span></label>`).join('')}</div>
 <p class="small">Changes chilli in unlogged meals. Sweet recipes keep their warm spices. Marinate covered in the fridge. The times on recipes exclude marinating.</p>
 </fieldset>`
}
function cupKey(k) {
  if (k === 'spicy') return 'hotSauce'
  return Object.hasOwn(cupboardPacks, k) ? k : null
}
function cupboardPanel(w) {
  const qty = weekTotals(w).qty,
    all = Object.keys(cupboardPacks)
  const need = (k) => (qty[k] || 0) + (k === 'hotSauce' ? qty.spicy || 0 : 0)
  const buy = all.filter((k) => need(k) && !state.cupboard[k])
  const sum = buy.reduce((s, k) => s + cupboardPacks[k][1], 0)
  const row = (k) => {
    const owned = !!state.cupboard[k],
      [size, price] = cupboardPacks[k]
    const title = k === 'paprika' ? 'Smoked paprika' : label(k)
    return `<button data-a="own:${k}" aria-pressed="${owned}" class="item cupboardItem ${owned ? 'done' : ''}">${tick(owned)}
 <span class="grow">${ingredientName(k, title, true)}
 <small>${size} ${['hotSauce', 'vinegar', 'soy', 'worc'].includes(k) ? 'ml' : 'g'} pack${need(k) ? ' · ' + flavourRound(need(k)) + ' g this week' : ''}</small></span><b>~${price} kr</b></button>`
  }
  return `<details class="panel cupboard"><summary><span class="grow">Spice cupboard<small>${buy.length ? buy.length + ' to buy this week · ~' + money(sum) : 'Covered for this week'}</small></span>${svg('ChevronDown', 18)}</summary>
 <p class="small">Tick what you have. It stays here across weeks until you untick it. Prices are rough pack budgets in Norway. Only missing packs needed this week count above.</p>
 <p class="small">Choose smoked paprika and plain cayenne. Check soy, sriracha, vinegar and Worcestershire labels for halal suitability and zero alcohol. Use alcohol-free alternatives only.</p>
 ${buy.map(row).join('')}
 ${[false, true]
   .map((owned) => {
     const keys = all.filter((k) => !!state.cupboard[k] === owned && !buy.includes(k))
     return keys.length
       ? `<h3>${owned ? 'Already have' : 'For other recipes'} · ${keys.length}</h3>${keys.map(row).join('')}`
       : ''
   })
   .join('')}</details>`
}
function toggleCupboard(k) {
  if (!Object.hasOwn(cupboardPacks, k)) return
  const query = '[data-a="own:' + k + '"]'
  const top = $(query).getBoundingClientRect().top
  if (state.cupboard[k]) delete state.cupboard[k]
  else state.cupboard[k] = true
  save()
  render()
  $('.cupboard').open = true
  // Keep consecutive checks near the same point even when a row moves.
  const next = $('.cupboardItem:not(.done)') || $('.cupboard summary')
  next.focus({ preventScroll: true })
  if (top < 100) next.scrollIntoView({ block: 'center' })
}
function seasoningDetails(m) {
  const { title, heat } = m.flavour
  const hasChilli = Object.keys(m.q).some(heatKey)
  const checks = Object.keys(m.q).filter(
    (k) =>
      ['hotSauce', 'soy', 'spicy', 'worc', 'stock', 'vinegar', 'salsa'].includes(k) ||
      (state.foods[k] &&
        /gochujang|mirin|soy sauce|teriyaki|sambal|harissa|sriracha|stock|buljong|vinegar/i.test(
          label(k),
        )),
  )
  const salt = Object.entries(m.q)
    .filter(([k]) => k === 'salt' || /^salt-bordsalt/.test(state.foods[k]?.ref || ''))
    .reduce((s, [, g]) => s + g, 0)
  const meat =
    ['thigh', 'beef', 'steak', 'breast', 'cookedThigh', 'cookedBreast'].some((k) => m.q[k]) ||
    Object.keys(m.q).some((k) => state.foods[k]?.meat)
  return {
    title,
    level: hasChilli ? capital(heat) : '',
    saltNote: `${Number(salt.toFixed(1))} g added salt · ${salt ? 'use this amount across the whole serving' : 'no extra salt needed'}`,
    checkNote: (
      (meat ? 'Use halal meat. ' : '') +
      (checks.length
        ? 'Check for halal, alcohol-free ' +
          checks.map((k) => (k === 'salsa' ? 'mild salsa' : word(k))).join(', ') +
          '.'
        : '')
    ).trim(),
  }
}
function tastePanel(m) {
  if (!m.flavour) return ''
  const { title, level, saltNote, checkNote } = seasoningDetails(m)
  return `<section class="taste">
 <div><b>${esc(title)}</b>${level ? `<span class="heatBadge">${level}</span>` : ''}</div>
 <p>${saltNote}</p>
 ${checkNote ? `<small>${esc(checkNote)}</small>` : ''}</section>`
}
function flavourIngredients(m) {
  if (m.cookbook || m.id === 'plate' || state.imports[m.id]?.origin) return ''
  if (!m.flavour) return ''
  return Object.entries(m.flavour.garnish)
    .map(
      ([k, g]) =>
        `<div class="ingLine"><button class="item ingredient" data-a="mark" aria-pressed="false">${tick(false)}<span class="grow">${ingredientName(k, k === 'paprika' ? 'Smoked paprika' : label(k))}</span><strong>${g} g</strong></button></div>`,
    )
    .join('')
}
