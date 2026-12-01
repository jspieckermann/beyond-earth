import { GeoPoint } from './ephemeris';

/**
 * Routes and steps are written for the latitudes of Central Europe: 45° to 56° North. The stars stand at the same
 * heights at any longitude in that band, and times are local, so the guides hold from Montreal to Moscow.
 */
export const ROUTE_REGION = { minLat: 45, maxLat: 56 } as const;

export function hasRoutes(p: GeoPoint): boolean {
  return p.lat >= ROUTE_REGION.minLat && p.lat <= ROUTE_REGION.maxLat;
}
