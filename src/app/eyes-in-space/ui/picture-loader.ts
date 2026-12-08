import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';
import { PictureFiles, filesOf, pictureUrl } from '../data/pictures';

/** The widths offered to the browser for the picture at its fitted size; the largest file is kept for zooming. */
export const BASE_SRCSET = '640w, 1280w, 1920w';

/** The file of a plain `src`, before the browser has picked from the srcset. */
const DEFAULT_WIDTH = 1280;

/** Files above this long side are only loaded for zooming. */
const BASE_LIMIT = 1920;

/** The smallest file at least as wide as asked for; the largest one below the zoom files when none is that wide. */
export function fileFor(files: PictureFiles, width: number): number {
  const base = files.files.filter((f) => f.size <= BASE_LIMIT);
  return (base.find((f) => f.width >= width) ?? base.at(-1) ?? files.files[0]).size;
}

/** The largest file of a picture: 2560 px on the long side, 5120 px for a panorama, or the original's own size. */
export const largestFile = (files: PictureFiles) => Math.max(...files.files.map((f) => f.size));

/**
 * Pictures of Modul F are files `/eyes/img/<stem>-<long side>.webp` (scripts/build-eyes-assets.mjs). `ngSrc` is the stem;
 * `loaderParams.size` asks for one file by its long side (the zoom layer), otherwise the width the browser asks for
 * picks the file.
 */
export function eyesLoader(config: ImageLoaderConfig): string {
  const asked = config.loaderParams?.['size'];
  const files = filesOf(config.src);
  const size = typeof asked === 'number' ? asked : fileFor(files, config.width ?? DEFAULT_WIDTH);
  return pictureUrl(config.src, size);
}

export const EYES_LOADER: Provider = { provide: IMAGE_LOADER, useValue: eyesLoader };

/**
 * The `sizes` of a picture contained in the screen: the screen's width, or less for a picture taller than the screen's
 * shape, so that the browser picks the file for the picture's real width.
 */
export function containedSizes(files: PictureFiles): string {
  const aspect = (files.width / files.height).toFixed(3);
  return `min(100vw, calc(100vh * ${aspect}))`;
}
