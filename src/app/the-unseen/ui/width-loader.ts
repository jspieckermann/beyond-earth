import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';

/** The width of a picture's file when no width is asked for (the plain `src`). */
const DEFAULT_WIDTH = 960;

/**
 * Pictures of Modul E are written in fixed widths as `<path>-<width>.webp` (scripts/build-unseen-assets.mjs,
 * and Modul A's EHT picture). This loader lets NgOptimizedImage build a srcset from them.
 */
export const widthLoader = (config: ImageLoaderConfig): string => `${config.src}-${config.width ?? DEFAULT_WIDTH}.webp`;

export const WIDTH_LOADER: Provider = { provide: IMAGE_LOADER, useValue: widthLoader };
