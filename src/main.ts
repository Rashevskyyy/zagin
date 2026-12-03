import { boot } from './game';
import { loadPaintedParts, paintedPartUrls } from './art/painted';

if (Object.keys(paintedPartUrls).length) {
  void loadPaintedParts().then(boot);
} else {
  boot();
}
