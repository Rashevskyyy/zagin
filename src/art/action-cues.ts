// Release frames are indexed into the live PixelLab clips, not wall-clock timers.
const HUNT={attack:4,cast:4};
const RELEASE:Record<string,{attack:number;cast:number}>={
  hunt:HUNT,tank:{attack:3,cast:4},heal:{attack:3,cast:4},
  rogue:{attack:3,cast:3},mage:{attack:3,cast:4},
  seer:{attack:3,cast:4},rune:{attack:4,cast:4},
};
export function actionCue(v:any,clip:'attack'|'cast'){
  if(v?.isSp){const at=v.contact?.[clip==='cast'?'bash':'attack'];return at!=null?{clip,at}:null}
  if(!v?.isPx||!v.m?.anims?.[clip])return null;
  const a=v.m.anims[clip];
  const frame=Math.min(a.n-1,RELEASE[v.cls]?.[clip]??Math.floor(a.n*.45));
  return {clip,at:frame/a.fps,tip:v.cls==='hunt'?[23,-32] as [number,number]:undefined};
}
export function delayForCue(v:any){
  const cue=actionCue(v,v?.one==='cast'?'cast':'attack');
  return cue?Math.max(0,cue.at-(v.one===cue.clip?v.ot:0)):0;
}
