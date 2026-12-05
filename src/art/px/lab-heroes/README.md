# Zagin class atlases

All seven are original PixelLab 64 px low-top-down character exports, with
south-east breathing idle (4 frames), run, attack, and cast (8 frames each).
The game mirrors facing left; the portraits are lossless crops of the south
rotation. Attack and cast have extra canvas margin, and the atlas packer
centers the smaller frames without recoloring, resampling, or redrawing.

Inputs are the official PixelLab ZIPs for Zagin Guardian, Healer, Rogue,
Hunter, Mage, Seer and Runesmith. Atlas layout is emitted by
`tools/pack_pixellab_classes.py`. The two frame size families are 84 and 88 px.
