import { FigureId, findFigure } from '../data/figures';
import { projectStars } from './sky';

/** Width of the drawing; its height is 1. */
export const FIGURE_WIDTH = 1.6;

export interface FigureDrawing {
  readonly name: string;
  readonly lines: readonly { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number }[];
  readonly stars: readonly { readonly id: string; readonly x: number; readonly y: number; readonly r: number; readonly highlight: boolean }[];
  /** The highlighted star, for its glow. */
  readonly glow: { readonly x: number; readonly y: number } | null;
}

/** Radius of a star in the drawing by its brightness: brighter stars are larger. */
export function starRadius(mag: number): number {
  return Math.max(0.006, Math.min(0.03, 0.006 + (4.5 - mag) * 0.0035));
}

/** The line figure of a constellation in a box FIGURE_WIDTH × 1, with one star highlighted. */
export function figureDrawing(id: FigureId, highlight: string | null): FigureDrawing {
  const figure = findFigure(id);
  const points = projectStars(figure.stars, FIGURE_WIDTH);
  const at = (starId: string) => points.get(starId) as { x: number; y: number };
  const lines = figure.lines.map(([a, b]) => ({ x1: at(a).x, y1: at(a).y, x2: at(b).x, y2: at(b).y }));
  const stars = figure.stars.map((s) => ({ id: s.id, ...at(s.id), r: starRadius(s.mag), highlight: s.id === highlight }));
  const glow = stars.find((s) => s.highlight) ?? null;
  return { name: figure.name, lines, stars, glow: glow ? { x: glow.x, y: glow.y } : null };
}

const f = (n: number) => n.toFixed(4);

/** The drawing as a standalone SVG document, e.g. for the picture card (drawn on the device, no network). */
export function figureSvg(drawing: FigureDrawing, pixelWidth: number): string {
  const height = Math.round(pixelWidth / FIGURE_WIDTH);
  const lines = drawing.lines
    .map((l) => `<line x1="${f(l.x1)}" y1="${f(l.y1)}" x2="${f(l.x2)}" y2="${f(l.y2)}"/>`)
    .join('');
  const stars = drawing.stars
    .filter((s) => !s.highlight)
    .map((s) => `<circle cx="${f(s.x)}" cy="${f(s.y)}" r="${f(s.r)}"/>`)
    .join('');
  const glow = drawing.glow
    ? `<circle cx="${f(drawing.glow.x)}" cy="${f(drawing.glow.y)}" r="0.12" fill="url(#glow)"/><circle cx="${f(drawing.glow.x)}" cy="${f(drawing.glow.y)}" r="0.028" fill="#fff4dc"/>`
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelWidth}" height="${height}" viewBox="0 0 ${FIGURE_WIDTH} 1">` +
    `<defs><radialGradient id="glow"><stop offset="0" stop-color="#f3d9a4" stop-opacity="0.55"/><stop offset="1" stop-color="#f3d9a4" stop-opacity="0"/></radialGradient></defs>` +
    `<g stroke="#c3c6d6" stroke-opacity="0.45" stroke-width="0.006" fill="none">${lines}</g>` +
    `<g fill="#c3c6d6">${stars}</g>${glow}</svg>`
  );
}
