# Daily Plate nutrition audit

Checked 12 December 2026. The results below use the default seven days, four meals a day, with no ingredient swaps, portion edits or extra food.

## What the weekly plan provides

| Estimated daily average | Q Skyr Naturell | Greek yoghurt |
| --- | ---: | ---: |
| Energy | 2,199 kcal | 2,214 kcal |
| Protein | 152.8 g | 146.3 g |
| Carbohydrate | 214.8 g | 214.3 g |
| Fat | 74.1 g | 78.7 g |
| Fibre | 34.4 g | 34.4 g |
| Iodine | 179 µg | 186 µg |
| Vitamin D | 10.3 µg | 10.6 µg |
| Calcium | 1,225 mg | 1,304 mg |
| Iron | 14.5 mg | 14.5 mg |
| Folate | 412 µg | 412 µg |
| Vitamin B12 | 10.4 µg | 9.6 µg |
| Magnesium | 518 mg | 549 mg |
| Selenium | 86.9 µg | 97.2 µg |
| Vitamin C | 244 mg | 244 mg |
| Potassium | 5,245 mg | 5,639 mg |
| Zinc | 15.3 mg | 16.8 mg |
| Vitamin A | 1,723 µg RE | 1,770 µg RE |
| Vitamin E | 20.3 mg | 20.5 mg |
| Thiamin | 1.75 mg | 1.85 mg |
| Riboflavin | 2.08 mg | 2.23 mg |
| Niacin | 52.9 mg NE | 58.5 mg NE |
| Vitamin B6 | 2.98 mg | 3.11 mg |
| Phosphorus | 2,186 mg | 2,553 mg |
| Copper | 1,694 µg | 1,745 µg |
| Sodium before extra salt | 1,385 mg | 1,385 mg |

**How to read this table.** These are estimates from the available food values. The default Skyr week reaches 18 of the 19 tracked references on average with the usual sun setting. Selenium is the one below its reference of 90 µg. Skyr has no selenium value in this dataset. The difference between the two columns partly reflects how much information is available for each food. It cannot establish a deficiency or tell you which product is healthier. Both vitamin D estimates fall below the 20 µg reference for little or no sun exposure. The app excludes supplements.

The figures use Norwegian [recommended and adequate intakes](https://www.helsedirektoratet.no/rapporter/referanseverdier-for-energi-og-naeringsstoffer/anbefalinger-om-energi-og-naeringsstoffer-ved-planlegging-av-kosthold/vitaminer-og-mineraler) for men aged 18–24 and selected [upper levels](https://www.helsedirektoratet.no/rapporter/referanseverdier-for-energi-og-naeringsstoffer/vurdering-av-inntak-av-naeringsstoffer-i-kostholdsundersokelser/vitaminer-og-mineraler). These population references describe usual intake over time. The app does not estimate individual energy requirements.

## What changed

- Corrected iodine per 100 g for pasta, honey, carrots, cucumber, broccoli, lemon juice, burger buns, chicken breast and bread. Corrected phosphorus for 1% milk and added sodium for cream used in earlier recipes. Energy and protein for the standard plan are unchanged.
- Vitamin A from carotenoids contributes to the intake goal. A separate upper-level check now compares available preformed vitamin A with 3,000 µg per day. A missing retinol value can make that comparison incomplete.
- Vitamin B1 and niacin use 0.1 mg and 1.6 mg NE per megajoule of full planned energy. One kcal converts to 0.004184 MJ. Display rounding happens after calculating totals and comparing references.
- Sodium has a separate daily maximum of 2,300 mg. It is excluded from the 19 goals. Salt in grams multiplied by 400 gives sodium in milligrams. There is no upper-level warning for naturally occurring food magnesium based on a supplement limit.

## Optional recipe library

The twelve new recipes are alternatives. The plan above changes only when a recipe is assigned. Each adaptation links to the original inspiration below the steps. The illustrations show the starting dish and stay the same after a swap.

The extra ingredients use values for [fresh mango](https://www.matvaretabellen.no/mango-ra/), [peeled orange](https://www.matvaretabellen.no/appelsin-ra/) and [peanut butter](https://www.matvaretabellen.no/peanottsmor/). Weigh fruit after discarding the skin and stone. Prices are editable estimates for the amount used. A whole pack can cost more. Chilli peanut noodles use wholewheat spaghetti. The alternative made with almonds also contains nuts.

A swap preview recalculates the selected day and the Monday–Sunday average. It replaces exactly one serving in the calculation and leaves the actual plan alone until you confirm. Changing only Monday breakfast from raspberry almond crunch to Turkish chilli eggs in the default Skyr plan raises the estimated weekly daily average from 86.9 to 90.4 µg of selenium. Both estimates have missing data.

## How portions are calculated

1. Start with the recipe weight for the selected ingredient. A swap can change the standard weight. For example, dry rice and raw potatoes have different serving weights.
2. Apply the portion percentage, rounded to 0.1 g, or use the specific weight entered for that ingredient. Add amounts when the same food appears twice.
3. Multiply each per-100-g value by the edible weight divided by 100. Use the source's energy value, which may differ from reconstructing calories using rounded macros. Sum without rounding individual food contributions.
4. Add all meals for **Planned**, only checked meals for **Logged** and all unchecked meals for **Left**. Weekly averages divide each total by seven, including days with no logs. Meal prices, preparation and shopping use the same food weights.

Rice, pasta and oats are dry. Meat and fish are raw unless labelled otherwise. Milk uses roughly 1 g per ml. A shelled egg counts as 55 g and edible kiwi as 80 g. Oil, sauces and breading count in full. Actual package weights, drained fat, cooking losses, salt added at home, spices and unlogged food can change intake. The app counts no contribution for a missing value and displays an asterisk for a partial total or a dash when all values are missing.

## Sources and reproducibility

The [Norwegian Food Composition Table](https://www.matvaretabellen.no/api/nb/foods.json) supplies generic values. Product labels take priority for the fields they provide. Greek yoghurt, both milks and the wrap use comparable table entries for other nutrients. The app lists individual links in **Preferences → Nutrition and ingredients**. The food IDs, links and data are in [menu.js](menu.js).

- [Q Skyr Naturell](https://www.skyr.no/produkter/skyr-naturell) and [TINE Greek yoghurt](https://www.tine.no/produkter/tine-yoghurt-gresk-naturell)
- [TINE 0.5% milk](https://www.tine.no/merkevarer/tine-laktosefri/produkter/tine-laktosefri-lettmelk-0-5-fett), [TINE 1% milk](https://www.tine.no/merkevarer/tine-laktosefri/produkter/tine-laktosefri-lettmelk-1fett-1%2C75L) and [TINE cooking cream](https://www.tine.no/merkevarer/tine-fl%C3%B8te/produkter/tine-matfl%C3%B8te-laktosefri)
- [Santa Maria wholewheat tortillas on Kassal](https://kassal.app/vare/89934-tortilla-whole-wheat-medium-8-pack-320g-santa-maria-7311311020636)

The source comparison covers 47 ingredients × 26 fields, including a separate retinol field. **1,181 numeric values matched and 41 were unavailable.** Missing values remain null. The comparison uses manually transcribed label values, so check packaging when products change.

An independent decimal calculation multiplied the default ingredients by their source values for each of 33 recipes with both dairy choices. The resulting 66 × 25 totals in [tests/reference.json](tests/reference.json) serve as regression checks. Separate tests exercise substitutions, the 2,400 plate combinations, edited servings and weekly totals. See [testing instructions](README.md#tests) to run the checks.
