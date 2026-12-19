import type { Place } from '../data/openMeteo';

export const MAX_SAVED = 10;

export function samePlace(a: Place, b: Place): boolean {
  return Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01;
}

/** Adds to the front, removing a duplicate, capped at MAX_SAVED. The 現在地 entry is never saved. */
export function addPlace(list: Place[], place: Place): Place[] {
  if (place.gps) return list;
  return [place, ...list.filter((p) => !samePlace(p, place))].slice(0, MAX_SAVED);
}

export function removePlace(list: Place[], place: Place): Place[] {
  return list.filter((p) => !samePlace(p, place));
}
