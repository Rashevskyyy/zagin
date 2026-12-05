# Zagin UI assets
The illustrated UI skin uses PixelLab exports. No manually repainted graphics are used.
- `pixellab-ui-sheet.png`: 256 × 256 source PNG generated in PixelLab UI Creator, December 2026.
- `frame.png`, `plate.png`, `socket.png`, `meter.png`: original pixels cropped from that sheet.
- CSS and Canvas use stretchable slices of the exported frames. Labels, health, progress,
  focus behavior, and hit targets remain live game UI, not text baked into images.
- `pixellab-camp-icons.png`: PixelLab Creator Pro export; the six location icons are unchanged crops.
- `pixellab-zagin-iron-atlas.png`: original PixelLab font atlas, 16 px per cell, Latin letters,
  digits and punctuation. `zagin-iron.ttf` packages those original glyph pixels; Ukrainian labels
  keep the game's existing Cyrillic font. Rebuild the crops and TTF with `tools/pack_pixellab_ui.py`.
