// Generated from official PixelLab enemy ZIPs.
import mine_brute from './mine-brute.png';
import mine_caster from './mine-caster.png';
import mine_stalker from './mine-stalker.png';
import mine_big from './mine-big.png';
import mine_crys from './mine-crys.png';
import mine_fore from './mine-fore.png';
import temple_deep from './temple-deep.png';
import temple_siren from './temple-siren.png';
import temple_netter from './temple-netter.png';
import temple_turtle from './temple-turtle.png';
import temple_priest from './temple-priest.png';
import crypt_skel from './crypt-skel.png';
import crypt_necro from './crypt-necro.png';
import crypt_ghost from './crypt-ghost.png';
import crypt_ghoul from './crypt-ghoul.png';
import crypt_exec from './crypt-exec.png';
import shared_goblin from './shared-goblin.png';
import shared_wolf from './shared-wolf.png';
export const PIXELLAB_MOBS = {
  'mine-brute': {src:mine_brute, ...{"cw":88,"ch":88,"foot":[44,75],"height":62,"scale":1.323,"tip":[15,-25],"portrait":{"x":0,"y":352,"w":60,"h":60},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'mine-caster': {src:mine_caster, ...{"cw":84,"ch":84,"foot":[42,71],"height":59,"scale":1.627,"tip":[22,-37],"portrait":{"x":0,"y":336,"w":50,"h":60},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'mine-stalker': {src:mine_stalker, ...{"cw":84,"ch":84,"foot":[42,71],"height":58,"scale":1.172,"tip":[20,-20],"portrait":{"x":0,"y":336,"w":54,"h":57},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'mine-big': {src:mine_big, ...{"cw":88,"ch":88,"foot":[44,75],"height":62,"scale":1.694,"tip":[22,-27],"portrait":{"x":0,"y":352,"w":57,"h":59},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'mine-crys': {src:mine_crys, ...{"cw":84,"ch":84,"foot":[42,67],"height":51,"scale":1.157,"tip":[18,-17],"portrait":{"x":0,"y":336,"w":58,"h":49},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'mine-fore': {src:mine_fore, ...{"cw":88,"ch":88,"foot":[44,74],"height":61,"scale":2.016,"tip":[22,-35],"portrait":{"x":0,"y":352,"w":61,"h":59},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'temple-deep': {src:temple_deep, ...{"cw":88,"ch":88,"foot":[44,75],"height":62,"scale":1.855,"tip":[23,-36],"portrait":{"x":0,"y":352,"w":55,"h":60},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'temple-siren': {src:temple_siren, ...{"cw":84,"ch":84,"foot":[42,71],"height":60,"scale":2.15,"tip":[23,-35],"portrait":{"x":0,"y":336,"w":53,"h":62},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'temple-netter': {src:temple_netter, ...{"cw":88,"ch":88,"foot":[44,74],"height":61,"scale":1.787,"tip":[21,-27],"portrait":{"x":0,"y":352,"w":56,"h":62},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'temple-turtle': {src:temple_turtle, ...{"cw":84,"ch":84,"foot":[42,70],"height":56,"scale":2.0,"tip":[27,-23],"portrait":{"x":0,"y":336,"w":56,"h":58},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'temple-priest': {src:temple_priest, ...{"cw":88,"ch":88,"foot":[44,74],"height":62,"scale":2.177,"tip":[24,-38],"portrait":{"x":0,"y":352,"w":51,"h":61},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'crypt-skel': {src:crypt_skel, ...{"cw":88,"ch":88,"foot":[44,74],"height":61,"scale":1.426,"tip":[17,-26],"portrait":{"x":0,"y":352,"w":46,"h":60},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'crypt-necro': {src:crypt_necro, ...{"cw":88,"ch":88,"foot":[44,74],"height":61,"scale":1.607,"tip":[22,-38],"portrait":{"x":0,"y":352,"w":50,"h":60},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'crypt-ghost': {src:crypt_ghost, ...{"cw":88,"ch":88,"foot":[44,70],"height":58,"scale":1.655,"tip":[15,-19],"portrait":{"x":0,"y":352,"w":40,"h":61},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'crypt-ghoul': {src:crypt_ghoul, ...{"cw":84,"ch":84,"foot":[42,72],"height":60,"scale":1.733,"tip":[19,-28],"portrait":{"x":0,"y":336,"w":60,"h":56},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'crypt-exec': {src:crypt_exec, ...{"cw":88,"ch":88,"foot":[44,76],"height":63,"scale":2.016,"tip":[23,-30],"portrait":{"x":0,"y":352,"w":54,"h":62},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'shared-goblin': {src:shared_goblin, ...{"cw":80,"ch":80,"foot":[40,67],"height":54,"scale":1.481,"tip":[17,-20],"portrait":{"x":0,"y":320,"w":48,"h":51},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
  'shared-wolf': {src:shared_wolf, ...{"cw":88,"ch":88,"foot":[44,68],"height":49,"scale":1.367,"tip":[22,-20],"portrait":{"x":0,"y":352,"w":42,"h":52},"anims":{"idle":{"row":0,"n":8,"fps":6},"run":{"row":1,"n":8,"fps":11},"attack":{"row":2,"n":8,"fps":16},"cast":{"row":3,"n":8,"fps":12}}}},
};
