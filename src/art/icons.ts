import tank from './world-pixellab/gear/tank.png';
import heal from './world-pixellab/gear/heal.png';
import rogue from './world-pixellab/gear/rogue.png';
import hunt from './world-pixellab/gear/hunt.png';
import mage from './world-pixellab/gear/mage.png';
import seer from './world-pixellab/gear/seer.png';
import rune from './world-pixellab/gear/rune.png';
import armor from './world-pixellab/gear/armor.png';
import trinket from './world-pixellab/gear/trinket.png';

const weapons={tank,heal,rogue,hunt,mage,seer,rune};
export function itemIcon(slot:string, cls:string, _tier?:number, _noun?:string|null, _variant?:string|null, _size?:number) {
  if(slot==='armor')return armor;
  if(slot==='trinket')return trinket;
  return weapons[cls as keyof typeof weapons]??tank;
}
