"""Pack the hero idle frames of the live side-view atlases for the folio."""
import json,re
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
src=root/'src/art/px/side'; out=root/'src/art/ui-pixellab/folio';out.mkdir(exist_ok=True)
text=(src/'index.ts').read_text()
lines=["// Exact idle frames packed from the live side-view PixelLab atlases."]
HEROES=('tank','heal','rogue','hunt','mage','seer','rune')
ids=[]
for key,metadata in re.findall(r"  '?([\w-]+)'?: \{src:\w+, \.\.\.(\{.*\})\},",text):
 if key not in HEROES: continue
 m=json.loads(metadata); cw,ch=m['cw'],m['ch'];idle=m['anims']['idle'];sheet=Image.open(src/f'{key}.png').convert('RGBA')
 frames=[sheet.crop((i*cw,idle['row']*ch,(i+1)*cw,(idle['row']+1)*ch)) for i in range(idle['n'])]
 bounds=[f.getchannel('A').getbbox() for f in frames]
 box=(min(x[0] for x in bounds),min(x[1] for x in bounds),max(x[2] for x in bounds),max(x[3] for x in bounds))
 frames=[f.crop(box) for f in frames]
 still=out/f'{key}.png';frames[0].save(still,optimize=True)
 frames[0].save(out/f'{key}.webp',save_all=True,append_images=frames[1:],duration=round(1000/idle['fps']),loop=0,lossless=True,exact=True,method=6)
 lines.extend([f"import {key}Still from './{key}.png';",f"import {key}Motion from './{key}.webp';"])
 ids.append(key)
assert len(ids)==7,ids
(out/'index.ts').write_text('\n'.join(lines+['export const FOLIO_ART={',*[f'  {k}:{{still:{k}Still,motion:{k}Motion}},' for k in ids],'} as const;','']))
