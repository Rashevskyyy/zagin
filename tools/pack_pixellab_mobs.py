"""Pack the native PixelLab dungeon roster, without repainting or resampling."""
import argparse
import json
from pathlib import Path
from statistics import median
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'src/art/px/lab-mobs'
FOES={
 'mine-brute':(32,82,(15,-25)), 'mine-caster':(32,96,(22,-37)),
 'mine-stalker':(32,68,(20,-20)), 'mine-big':(32,105,(22,-27)),
 'mine-crys':(32,59,(18,-17)), 'mine-fore':(32,123,(22,-35)),
 'temple-deep':(32,115,(23,-36)), 'temple-siren':(32,129,(23,-35)),
 'temple-netter':(32,109,(21,-27)), 'temple-turtle':(32,112,(27,-23)),
 'temple-priest':(32,135,(24,-38)), 'crypt-skel':(32,87,(17,-26)),
 'crypt-necro':(32,98,(22,-38)), 'crypt-ghost':(32,96,(15,-19)),
 'crypt-ghoul':(32,104,(19,-28)), 'crypt-exec':(32,127,(23,-30)),
 'shared-goblin':(32,80,(17,-20)), 'shared-wolf':(32,67,(22,-20)),
}
MOVES={'idle':6,'run':11,'attack':16,'cast':12}


def read(path):
 with Image.open(path) as im:
  result=im.convert('RGBA')
 if result.getchannel('A').getextrema()!=(0,255):
  raise ValueError(f'No opaque sprite and transparent backdrop in {path}')
 return result


def save_exact(im, path):
 colors=im.getcolors(maxcolors=256)
 if colors:
  rgba=sorted(rgba for _,rgba in colors)
  lookup={color:i for i,color in enumerate(rgba)}
  indexed=Image.new('P',im.size)
  indexed.putpalette([ch for color in rgba for ch in color[:3]])
  indexed.putdata([lookup[color] for color in im.getdata()])
  indexed.info['transparency']=bytes(c[3] for c in rgba)
  assert indexed.convert('RGBA').tobytes()==im.tobytes()
  im=indexed
 im.save(path,optimize=True)


def pack(root):
 OUT.mkdir(parents=True,exist_ok=True)
 imports=['// Generated from official PixelLab enemy ZIPs.']
 entries=[]
 for key,(anchor_x,display_h,tip) in FOES.items():
  src=root/key/'export'/'Idle'
  frames={k:[read(p) for p in sorted(src.glob(
       f'animations/Zagin_{k.capitalize()}/south-east/frame_*.png'))] for k in MOVES}
  if not all(len(fs) in (4,8) and len({im.tobytes() for im in fs})>=2 for fs in frames.values()):
   raise ValueError(f'{key}: expected four complete, animated native clips')
  w=max(im.width for fs in frames.values() for im in fs)
  h=max(im.height for fs in frames.values() for im in fs)
  native=Image.new('RGBA',(w*max(map(len,frames.values())),h*5))
  for j,fs in enumerate(frames.values()):
   for i,im in enumerate(fs):
    native.paste(im,(i*w+(w-im.width)//2,j*h+(h-im.height)//2))
  p=read(src/'rotations'/'south.png')
  p=p.crop(p.getchannel('A').getbbox())
  native.paste(p,(0,h*4))
  save_exact(native,OUT/f'{key}.png')
  var=key.replace('-','_')
  imports.append(f"import {var} from './{key}.png';")
  io=[(i.getchannel('A').getbbox(),(h-i.height)//2) for i in frames['idle']]
  y=int(median(r[3]+d for r,d in io))
  height=y-min(r[1]+d for r,d in io)
  if height<18:raise ValueError(f'{key}: invalid native height')
  data={
   'cw':w,'ch':h,'foot':[anchor_x+(w-64)//2,y],'height':height,
   'scale':round(display_h/height,3),'tip':tip,
   'portrait':{'x':0,'y':h*4,'w':p.width,'h':p.height},
   'anims':{k:{'row':j,'n':len(frames[k]),'fps':fps} for j,(k,fps) in enumerate(MOVES.items())},
  }
  entries.append(f"  '{key}': {{src:{var}, ...{json.dumps(data,separators=(',',':'))}}},")
 (OUT/'index.ts').write_text('\n'.join(imports+['export const PIXELLAB_MOBS = {']+entries+['};','']))


if __name__=='__main__':
 cli=argparse.ArgumentParser(description=__doc__)
 cli.add_argument('root',type=Path)
 pack(cli.parse_args().root)
