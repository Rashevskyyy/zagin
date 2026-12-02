# Загін

Mobile party autobattler: five heroes run M+-style dungeon keys; you lead the raid
(interrupts, ults, positioning); Diablo-style loot decides the build.

## Stack
- TypeScript + Vite (single-file build via `vite-plugin-singlefile`)
- Spine 4.3 runtime (`@esotericsoftware/spine-canvas`); characters are generated in code
  (`src/art`) and assembled from skins: `body/<class>` + `armor/<class>/tN` + `weapon/<class>/tN`
- Canvas 2D renderer for now (the render layer is isolated so it can move to PixiJS later)

## Layout
```
src/
  data/       heroes, skills, enemies, rooms, affixes, loot tables
  art/        paint helpers, procedural parts, Spine rig + animations, actors/drawing
  audio.ts    synthesised SFX + generative music (WebAudio)
  game.ts     items, save, camp UI, combat simulation, VFX, rendering, input, tutorial
  main.ts     entry
tests/
  smoke.cjs     headless: 12 runs + camp actions (equip, upgrade, reroll, salvage)
  tutorial.cjs  headless: full first-run tutorial, compare, equip best, codex, imprint
  sim.cjs       bot balance sims: node tests/sim.cjs <runs> <offset> <levels> <gearRarity>
  e2e.py        Chrome at phone size: camp -> room -> boss, screenshots in .test/shots
```

## Commands
```
npm run dev        # local dev server
npm run build      # dist/index.html (self-contained)
npm test           # headless smoke + tutorial
npm run sim -- 8 0 1,5,9 b
```
