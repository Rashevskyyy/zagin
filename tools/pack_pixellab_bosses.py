"""Pack original PixelLab boss ZIP frames in game order without changing their pixels."""
from pathlib import Path
import json
import sys
from PIL import Image

BASE=Path(sys.argv[1])
OUT=Path(__file__).resolve().parents[1]/'src/art/px/lab-bosses'
BOSSES={
    'mine-boss': (2.18,[50,78],[35,-26]),
    'temple-naga': (1.63,[60,103],[28,-34]),
    'crypt-lord': (1.78,[59,113],[28,-38]),
}
MOVES={'idle':6,'run':11,'attack':13,'cast':11}
OUT.mkdir(parents=True,exist_ok=True)
contents=['// Generated from original PixelLab boss exports.']
entries=[]
for key,(scale,foot,tip) in BOSSES.items():
    source=BASE/key/'export'/'Idle'
    frames={k:[Image.open(f).convert('RGBA') for f in sorted(source.glob(
        f'animations/Zagin_{k.capitalize()}/south-east/frame_*.png'))] for k in MOVES}
    if not all(len(fs)==8 and len(set(f.tobytes() for f in fs))>1 for fs in frames.values()):
        raise ValueError(f'{key}: all four motion groups must contain eight native frames')
    w=max(im.width for fs in frames.values() for im in fs)
    h=max(im.height for fs in frames.values() for im in fs)
    out=Image.new('RGBA',(w*8,h*5))
    for j,fs in enumerate(frames.values()):
        for i,im in enumerate(fs):
            if im.getchannel('A').getextrema()!=(0,255):
                raise ValueError(f'{key}: opaque or empty input')
            out.paste(im,(i*w+(w-im.width)//2,j*h+(h-im.height)//2))
    portrait=Image.open(source/'rotations'/'south.png').convert('RGBA')
    portrait=portrait.crop(portrait.getchannel('A').getbbox())
    out.paste(portrait,(0,h*4))
    out.save(OUT/f'{key}.png',optimize=True)
    name=key.replace('-','_')
    contents.append(f"import {name} from './{key}.png';")
    top=min(im.getchannel('A').getbbox()[1]+(h-im.height)//2 for im in frames['idle'])
    data={'cw':w,'ch':h,'foot':foot,'tip':tip,'height':foot[1]-top,'scale':scale,
        'portrait':{'x':0,'y':h*4,'w':portrait.width,'h':portrait.height},
        'anims':{k:{'row':j,'n':8,'fps':fps} for j,(k,fps) in enumerate(MOVES.items())}}
    entries.append(f"  '{key}': {{src:{name}, ...{json.dumps(data,separators=(',',':'))}}},")
(OUT/'index.ts').write_text('\n'.join(contents+['export const PIXELLAB_BOSSES = {']+entries+['};','']))
