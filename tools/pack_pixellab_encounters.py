"""Lossless native rectangular crops of the generated encounter atlas."""
from pathlib import Path
from PIL import Image

ART=Path(__file__).resolve().parents[1]/'src/art/world-pixellab'
source=Image.open(ART/'encounter-props.png').convert('RGBA')
xs,ys=[0,65,129,193,256],[0,85,167,256]
names=['keg','crate','fountain','brazier','chest','phyl','bubble','orb','shrine','spring','earth','crystal']
out=ART/'encounter'
out.mkdir(exist_ok=True)
for i,n in enumerate(names):
 x,y=i%4,i//4
 rect=source.crop((xs[x],ys[y],xs[x+1],ys[y+1]))
 bounds=rect.getchannel('A').getbbox()
 if not bounds:
  raise ValueError(f'PixelLab encounter crop {n} contains no art')
 rect.crop(bounds).save(out/f'{n}.png')
