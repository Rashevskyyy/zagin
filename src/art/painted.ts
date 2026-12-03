// Keys are atlas attachment names (from exportData().parts). Import artwork with
// Vite's ?inline suffix and assign it here to include it in the offline build.
export const paintedPartUrls: Record<string, string> = {};
const images = new Map<string, HTMLImageElement>();

export async function loadPaintedParts(urls = paintedPartUrls) {
  await Promise.all(Object.entries(urls).map(async ([name, url]) => {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      images.set(name, image);
    } catch {
      console.warn('Using procedural art for attachment', name);
    }
  }));
}

// A replacement fills the original transparent artboard. Attachment coordinates,
// pivots, skins and animations continue to use the dimensions from the rig.
export function attachmentImage(name: string, fallback: HTMLCanvasElement): CanvasImageSource {
  return images.get(name) || fallback;
}
