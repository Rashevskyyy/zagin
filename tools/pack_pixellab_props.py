"""Lossless authored crops of PixelLab inventory and effect sprite sheets."""
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]/'src/art/world-pixellab'
SETS = {
 'gear': (['tank','heal','rogue','hunt','mage','seer','rune','armor','trinket'], [0,86,171,256], [0,85,171,256]),
 'fx': (['shield','sun','dagger','arrow','fire','rune','hammer','break','shadow','ice','impact','water'], [0,65,128,191,256], [0,85,171,256]),
 'fire': (['pit','flame-a','flame-b','smoke','embers','lantern'], [0,104,181,256], [0,128,256]),
}
for series,(names,xs,ys) in SETS.items():
 source=Image.open(ROOT/f'{series}-sheet.png').convert('RGBA')
 out=ROOT/series
 out.mkdir(exist_ok=True)
 i=0
 for y0,y1 in zip(ys,ys[1:]):
  for x0,x1 in zip(xs,xs[1:]):
   crop=source.crop((x0,y0,x1,y1));bounds=crop.getchannel('A').getbbox()
   if not bounds:
    raise ValueError(f'No source art for {series}/{names[i]}')
   crop.crop(bounds).save(out/f'{names[i]}.png')
   i+=1
