import type { Place } from '../data/openMeteo';

export const MAX_SAVED = 8;

export function samePlace(a: Place, b: Place): boolean {
  return Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01;
}

/** Adds to the front, removing a duplicate, capped at MAX_SAVED. */
export function addPlace(list: Place[], place: Place): Place[] {
  return [place, ...list.filter((p) => !samePlace(p, place))].slice(0, MAX_SAVED);
}

export function removePlace(list: Place[], place: Place): Place[] {
  return list.filter((p) => !samePlace(p, place));
}
