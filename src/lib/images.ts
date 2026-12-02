import type { ImageMetadata } from 'astro';

/** Include the original detail, but never generate a larger, empty-pixel upscale. */
export function photoWidths(source: ImageMetadata): number[] {
  return [...new Set([360, 540, 720, 960, 1280, 1600, 2048, 2560, 3200, 4096, source.width])]
    .filter((width) => width <= source.width)
    .sort((a, b) => a - b);
}

/** `sizes` describes the whole image behind object-fit:cover, including the
 * cropped-away pixels. Reserve 6% for the existing hover zoom as well. */
export function coverSizes(source: ImageMetadata, slots: { media?: string; width: string; ratio: number }[]): string {
  return slots.map(({ media, width, ratio }) => {
    const factor = (Math.max(1, source.width / source.height / ratio) * 1.06).toFixed(3);
    return `${media ? media + ' ' : ''}calc(${width} * ${factor})`;
  }).join(', ');
}
