# Daily Plate

[Open Daily Plate](https://facha003.github.io/daily-plate/) · [Nutrition audit](NUTRITION.md)

Daily Plate opens on today's meals. Check off food, change a portion, swap ingredients or shop for a week. Your log stays on your device.

## On your phone

In Safari, tap **Share → Add to Home Screen**, enable **Open as Web App** and tap **Add**. Launch it from the icon while online so the offline files can finish loading. After an update, close and reopen the app while connected.

- The default week averages about **2,200 kcal and 151 g protein per day** with Skyr. Use **Edit target** on Today for a custom comparison. Changes to the target leave serving sizes alone. The menu has four meals per day.
- The training time starts with your last saved choice or 17:00. If that time has already passed on the selected day, enter a time. When lunch is within two to four hours of training, you may see a lighter lunch suggestion. Tap it for a preview and confirm to replace lunch. The date portion buttons change only the dates in the snack.
- **Progress → Calorie review** compares two seven-day periods. Each food average counts only fully logged days. A weight comparison needs three or more measurements per period.
- On **Today**, pick a date and tap the switch beside **Pre-workout meals**. Set the start time and preview a snack. **Use snack & save time** replaces the existing snack and updates your shopping list. You can also save only the time. Switch back to a rest day to restore the previous unlogged snack. Logged food stays in place.
- Tap **Pre-workout meals** to browse the 12 choices by time or filter for dairy-free options. For a split snack, check it off once after both parts. The app uses your usual meal times and checkmarks to estimate gaps. It does not record the time you actually ate. Each training time applies to one date and stays on your device with your food data. It is included in backups.
- Tap the scale on **Today** for morning weight and weekly waist. Choose a day in **Progress** to edit a measurement.
- Open a recipe and tap **Adjust portion**. Pick a percentage from 25% to 250% or enter specific grams or millilitres. Commas and decimal points both work. Review the change before applying it. For a logged meal, undo the log before editing and log it again afterwards.
- Changing one ingredient resets its individual weight to the replacement's scaled serving. Other edits stay in place. **Reset** in the portion editor restores the standard serving for your chosen ingredients.
- Open **Why this meal?** to learn how ingredients work together. Go to **Recipes → Build a plate** to try a combination and tap the heart to save that version. Catalogue edits affect your day only once assigned to a meal.
- In **Nutrition**, switch between **Planned** (default) and **Logged**. Open **Vitamin D** to compare a supplement temporarily. Tap a bar to see the foods contributing to it. Numbers are estimates. Photos illustrate the dishes.

## Finding a recipe

Open **Recipes → New** for the 24 illustrated additions in the 45-recipe library. **Dairy-free** filters by the listed ingredients. Check labels for milk. Search for multiple ingredients in English or Norwegian. Combine **Filters** for cost, time, protein and calories. **Sort by** ranks meals by cost, preparation time, protein, fibre or one of the 19 tracked nutrients. Sodium sorts from lowest to highest. Tap a nutrient in **Nutrition** to jump straight to that ranking.

Open the meal you want to replace, tap the swap arrows and choose a recipe. Expand **Day with this swap** to see the effect on the day and on weekly averages. You can try different ingredient amounts before committing.

## Backup and recovery

Use **Preferences → Back up progress** and keep the downloaded JSON somewhere private outside the app. A browser and a Home Screen installation may have separate data. Clearing site data can erase the log and its recovery copies. There is no cloud sync.

**Restore a backup** checks the file and previews the date and counts before confirmation. Version 2 uses a SHA-256 checksum to detect accidental changes. Files are unencrypted. Version 1 files receive format checks only. **Recover an earlier save** offers the previous local save when space allows and a snapshot taken before a restore. If another window saved changes, export any unsaved work before reopening.

## Development

Static HTML, CSS and JavaScript with no build step. Serve this folder from localhost for development. The service worker caches the application files listed in `sw.js`. Update the cache version when changing the app and include new runtime scripts in both `index.html` and `sw.js`.

- `menu.js` holds the data. `model.js`, `meals.js` and `nutrition.js` handle units, recipe composition and totals.
- `portions.js`, `recipes.js`, `guide.js` and `plate.js` handle recipe interactions. `nutrition-view.js` renders the nutrition screens.
- `energy.js` handles calorie targets and review periods. `fuel.js` handles meal timing and split portions. `timing.js` displays the suggestions, time controls and preview.
- `storage.js` validates and saves progress. `checkin.js` handles measurements. `app.js` connects screens and actions.

## Tests

Use Node.js 22 or newer. The core suite needs no packages or network access.

```sh
npm test
```

Optional mobile browser test with Playwright and Chromium. Set `CHROMIUM_PATH` to use an existing executable.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
```

To compare the food values with a local copy of the Norwegian table, run the following commands. Product overrides are recorded in `scripts/verify-foods.js`. Check changes to the external dataset before updating test expectations.

```sh
curl -fsSL https://www.matvaretabellen.no/api/nb/foods.json -o /tmp/daily-plate-foods.json
npm run audit:foods -- /tmp/daily-plate-foods.json
```
