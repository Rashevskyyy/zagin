# Zagin world assets

- `camp-grounds.png` is the unmodified PixelLab Creator landscape export.
- `camp-props-source.png` is the unmodified PixelLab Creator props export.
  The six `camp-*.png` prop sprites are lossless rectangular crops, prepared by
  `tools/pack_pixellab_world.py`. No graphical details were drawn by code.
- The camp layout, hover and touch targets, ordering and responsive transforms
  are runtime logic. The dynamic firepit and feedback effects are not part of
  this static scenery export.

## Courtyard, dungeons, equipment and effects

- `courtyard.png` is a single original PixelLab Creator scene replacing the
  old camp collage. The layout maps gameplay hit areas to landmarks in the PNG.
- `side-mines.png`, `side-temple.png`, `side-crypt.png` are the side-on battle
  backdrops: original PixelLab images in `assets/px-src/backdrops/` (back wall, open
  floor, foreground lip; the mines also have a separately generated floor stretch in
  the same palette). `tools/pack_side_backdrops.py` assembles each tall column from
  row bands of those images, joined along minimal-difference seams (slab floors on
  their mortar lines), so the floor reaches below the lowest lane on tall phones.
  The column is drawn 1:1 with the hero pixel; its wall base sits at the top of the
  walkable field. Layout and collision geometry are unchanged.
- `fire-sheet.png`, `gear-sheet.png`, and `fx-sheet.png` are original
  sheets. Corresponding folders contain unchanged crops made with
  `tools/pack_pixellab_props.py`. Motion and event timing remain game code.
- Three animated dungeon boss atlases live in `src/art/px/lab-bosses`,
  packed from PixelLab's native 96 px character exports using
  `tools/pack_pixellab_bosses.py`.
- `fx/flight-arrow.png` is a lossless 48×11 crop from PixelLab Creator's
  original projectile gallery sheet (gallery:1796476321091, x=72, y=5).
  The arrow is positioned by its tip and rotated with the flight direction;
  the former green flare remains a separate VFX motif.
- `encounter-props.png` is the original PixelLab encounter sheet
  (gallery:1796475725433). Sprites under `encounter/` are lossless rectangular
  crops. Only progress/target indicators, countdowns and layout are rendered
  live. Their positions, hit areas and game rules are unchanged.
- Ordinary enemies and companions use 18 native 64 px PixelLab character
  exports plus 72 native animations (idle, run, attack, cast). The runtime
  atlases are losslessly packaged by `tools/pack_pixellab_mobs.py`. The
  game mirrors south-east facing at draw time and keeps all combat rules.
- `combat-detail` uses crops from the original hazard, signals, and trim
  galleries `1796478639719`, `1796478640205`, and `1796478640666`.
  Moving and clipping a sprite does not change hazard shapes, impact timing,
  or accessibility. `tools/pack_pixellab_combat_signals.py` reproduces crops.
