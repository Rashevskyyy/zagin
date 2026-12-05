# Zagin 1.0.0-rc.1

Standalone release candidate for browser play. Extract the archive and open `index.html`. This is not a public Steam, App Store, or Google Play release.

## What to play
- In camp, select **Кампанія**. The three chapters lead from the Crystal Mines through the Sunken Temple to the Bone Lord in the Forgotten Crypt. A boss clear beyond the time limit still counts; it does not advance your timed key.
- Each dungeon has an authored route and room-specific pixel environments. Crystal Mines keys +3 and higher have seven rooms; the other two routes have five.
- Seven classes, fourteen specializations, twenty-eight linked talents, and the original hero art direction. No energy or attempt limits.
- After the campaign, keep your squad, gear, keys, and progress. Repeat routes, experiment with builds, and use the existing affixes, records, and weekly vault.

## Save compatibility
This build continues to use the previous browser save key and format. Keep the same browser profile and the same location/origin. A legacy Mines clear is credited for chapter 1; finishing the new Temple and Crypt chapters is still required. Test fresh and legacy profiles separately. Do not clear browser data to update.

## Release verification
`npm run build` creates the standalone HTML. Run the core JavaScript suite, talents/masteries, and the Chromium checks from the same commit:

```sh
npm test
npm run test:talents
node tests/masteries.cjs
npm run build
CHROMIUM_BIN=/path/to/chromium python tests/e2e_campaign.py
CHROMIUM_BIN=/path/to/chromium python tests/e2e_mines_expansion.py
CHROMIUM_BIN=/path/to/chromium python tests/e2e_temple_route.py
CHROMIUM_BIN=/path/to/chromium python tests/e2e_crypt_route.py
```

Before public 1.0: choose the storefront and target OS/device list, run blind human playtests of fresh and migrated saves, validate balance without QA shortcuts, complete actual release packaging and storefront review (where required). The standalone HTML is an RC test build, not a store package.
