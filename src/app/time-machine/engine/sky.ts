import { SkyStar } from '../data/figures';

export interface Point {
  readonly x: number;
  readonly y: number;
}

const RAD = Math.PI / 180;

/** Unit vector of a position on the sky. */
function vector(ra: number, dec: number): [number, number, number] {
  return [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
}

/**
 * Projects stars around their common centre (gnomonic projection) into a box `width` × 1 with a margin,
 * keeping their shape: north up and east left, as seen when looking up.
 */
export function projectStars(stars: readonly SkyStar[], width = 1, margin = 0.12): ReadonlyMap<string, Point> {
  const sum = stars.reduce<[number, number, number]>(
    (acc, star) => {
      const v = vector(star.ra, star.dec);
      return [acc[0] + v[0], acc[1] + v[1], acc[2] + v[2]];
    },
    [0, 0, 0],
  );
  const ra0 = Math.atan2(sum[1], sum[0]);
  const dec0 = Math.atan2(sum[2], Math.hypot(sum[0], sum[1]));
  const raw = stars.map((star) => {
    const ra = star.ra * RAD;
    const dec = star.dec * RAD;
    const cosc = Math.sin(dec0) * Math.sin(dec) + Math.cos(dec0) * Math.cos(dec) * Math.cos(ra - ra0);
    const x = (Math.cos(dec) * Math.sin(ra - ra0)) / cosc;
    const y = (Math.cos(dec0) * Math.sin(dec) - Math.sin(dec0) * Math.cos(dec) * Math.cos(ra - ra0)) / cosc;
    // East left, north up.
    return { id: star.id, x: -x, y: -y };
  });
  const xs = raw.map((p) => p.x);
  const ys = raw.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX || 1e-9;
  const spanY = Math.max(...ys) - minY || 1e-9;
  const scale = Math.min((width - 2 * margin) / spanX, (1 - 2 * margin) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (1 - spanY * scale) / 2;
  return new Map(raw.map((p) => [p.id, { x: offsetX + (p.x - minX) * scale, y: offsetY + (p.y - minY) * scale }]));
}
