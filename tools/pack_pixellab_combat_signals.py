"""Lossless crops from three verified original PixelLab 256×256 galleries."""
import argparse
from pathlib import Path
from shutil import copyfile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/art/world-pixellab/combat-detail'
# Measure this particular export, not an assumed equal grid. The generator
# used a 1/2/3 layout for trim and some hazard cells cross a nominal grid.
AREAS = {
 'hazards': {
   'wave-edge':(16,6,51,83), 'boulder':(55,6,132,80), 'bone':(139,5,174,81),
   'shards':(182,6,254,80), 'floor-fire':(5,94,64,151), 'poison':(65,91,124,157),
   'frost-patch':(125,100,188,153), 'ward':(190,89,247,162), 'radiance':(0,170,79,252),
   'net':(80,179,128,246), 'lightning':(129,201,194,225), 'cleave':(195,180,251,248),
 },
 'signals': {
   'warning':(73,24,124,75), 'skull':(130,20,183,82), 'escape':(188,17,245,80),
   'coin-sack':(19,103,63,153), 'loot-gem':(75,105,125,153), 'rare-chest':(131,101,181,154),
   'focus':(194,100,234,155), 'cast-azure':(10,182,69,232), 'cast-violet':(69,182,130,232),
   'embers':(192,180,240,229),
 },
 'trim': {
   'notice':(23,8,232,86),'button':(35,86,120,171),'tile':(132,84,221,172),
   'warrior':(35,172,99,242),'pause':(108,182,149,239),'objective':(157,176,223,241),
 },
}

def pack(source):
 OUT.mkdir(parents=True,exist_ok=True)
 imports=[]
 keys=[]
 for sheet,boxes in AREAS.items():
  p=source/f'{sheet}.png'
  image=Image.open(p).convert('RGBA')
  assert image.size==(256,256) and image.getchannel('A').getextrema()==(0,255),p
  copyfile(p,OUT/f'{sheet}-source.png')
  for key,box in boxes.items():
   im=image.crop(box)
   alpha=im.getchannel('A')
   bounds=alpha.getbbox()
   assert bounds and (bounds[2]-bounds[0])*(bounds[3]-bounds[1])>=100,key
   im.crop(bounds).save(OUT/f'{key}.png',optimize=True)
   ident=key.replace('-','_')
   imports.append(f"import {ident} from './{key}.png';")
   keys.append(f" '{key}':{ident},")
 (OUT/'sprites.ts').write_text('\n'.join([
  '// Original PixelLab Creator crops; only placement and blending are runtime code.',
  *imports,'export const COMBAT_DETAIL={',*keys,'} as const;',''
 ]))

if __name__=='__main__':
 cli=argparse.ArgumentParser(description=__doc__)
 cli.add_argument('source',type=Path)
 pack(cli.parse_args().source)
