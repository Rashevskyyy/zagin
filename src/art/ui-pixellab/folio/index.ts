// Exact idle frames packed from the live native PixelLab class atlases.
import tankStill from './tank.png';
import tankMotion from './tank.webp';
import healStill from './heal.png';
import healMotion from './heal.webp';
import rogueStill from './rogue.png';
import rogueMotion from './rogue.webp';
import huntStill from './hunt.png';
import huntMotion from './hunt.webp';
import mageStill from './mage.png';
import mageMotion from './mage.webp';
import seerStill from './seer.png';
import seerMotion from './seer.webp';
import runeStill from './rune.png';
import runeMotion from './rune.webp';
export const FOLIO_ART={
  tank:{still:tankStill,motion:tankMotion},
  heal:{still:healStill,motion:healMotion},
  rogue:{still:rogueStill,motion:rogueMotion},
  hunt:{still:huntStill,motion:huntMotion},
  mage:{still:mageStill,motion:mageMotion},
  seer:{still:seerStill,motion:seerMotion},
  rune:{still:runeStill,motion:runeMotion},
} as const;
