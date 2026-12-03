// Original 32 × 32 sprite. A dot leaves the underlying layer visible.
const colors: Record<string,string> = {
  K:'#171d30', D:'#30394e', S:'#596981', M:'#8799ae', L:'#c1d0d4', W:'#ebeee0',
  B:'#304875', U:'#506ea4', H:'#7493bb', G:'#ae8a55', Y:'#ebce86', E:'#f2b77f'
};

const cloak = [
  '....KKKKKK','...KUUUBBK','..KUHUUUBK','..KUUUUUBK','.KUUUUBBBK',
  '.KUUUBBBDK','KUHUBBBBDK','KUUUBBDDDK','KUBBBKDDDK','KBBKK.KKKK','.KK'
];
const torso = [
  '..KKKKKKKKK','.KLLMMLLMSDK','KLMMLMMMSDSK','KLMSMMMSSDDK','KSSSSSSSDDBK',
  '.KMSMMSSDBBK','.KGGGGGYGDDK','.KSSDDDGSDK','.KMDKKKDDDK'
];
const helm = [
  '....KKKKKKK','..KKMLLLMMMK','.KMLWWLLLMMMK','KMLLLMMMMSMMMK',
  'KMLMMMSSSSSSMK','KMMMMMLLLLMMMKK','KSSDDLSSSSLLLMK','KSSKKKKKKKKKKMK',
  '.KSDKKEKKKEKSMK','.KSSMLSDSDSLMK','..KSSMLDSDSMK','...KKSMMSMMK','.....KKKKKK'
];
const shield = [
  '.KKKKKKKKKKK','KLLLLMLLLLMMK','KLHHUUUUUUUSK','KLUUUUUUUBBSK','KLUUUGYGUUBSK',
  'KLUUUUYUUBBSK','KLUUUUYUBBBSK','KLUUUGYGUBBSK','KLUUUUYUBBBSK','KLUUUBYBBBBSK',
  '.KMUUBBBBBSK','.KMSUUBBBSMK','..KMSBBBSMK','...KMSSSMK','....KMMMK','.....KKK'
];
const boot = ['.KKKKK','.KMMMSK','.KSSDSK','KMMMSDK','KKKKKKK'];
const blade = ['..K','.KLK','.KLK','.KMK','.KMK','.KMK','KGGGK','..GK','..KK'];

const cache = new Map<number,HTMLCanvasElement>();
function sprite(frame:number) {
  let canvas=cache.get(frame);
  if(canvas)return canvas;
  canvas=document.createElement('canvas');canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d')!;
  function ink(rows:string[],x:number,y:number) {
    rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.'){
      ctx.fillStyle=colors[row[i]];ctx.fillRect(x+i,y+j,1,1);
    }});
  }
  const bob=frame===1||frame===3?1:0;
  const lean=frame===4?-1:frame===5?2:0;
  const stride=frame===2?-1:frame===3?1:0;
  ink(cloak,3+lean,14+bob);
  ink(boot,7+stride,26);ink(boot,17-stride,26);
  ink(blade,1+lean,15+bob);
  ink(torso,9+lean,14+bob);ink(helm,8+lean,3+bob);
  ink(shield,frame===5?19:frame===4?14:16,14+bob);
  cache.set(frame,canvas);return canvas;
}

export function paintGuardian(ctx:CanvasRenderingContext2D,x:number,y:number,face:number,
  height:number,state:string,elapsed:number,attackAge:number,alpha:number,flash:number) {
  let frame=state==='run'?2+Math.floor(elapsed/125)%2:Math.floor(elapsed/480)%2;
  if(attackAge>=0&&attackAge<300)frame=attackAge<80?4:attackAge<170?5:1;
  ctx.save();ctx.globalAlpha*=alpha;ctx.imageSmoothingEnabled=false;
  ctx.translate(x,y);ctx.scale(face,1);
  if(state==='death'){ctx.rotate(-1.15);ctx.translate(0,4)}
  const art=sprite(frame);
  ctx.drawImage(art,-height/2,-height,height,height);
  if(flash>.05){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(.6,flash*.6);ctx.drawImage(art,-height/2,-height,height,height)}
  ctx.restore();
}
