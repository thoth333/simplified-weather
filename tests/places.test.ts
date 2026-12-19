import { describe, expect, it } from 'vitest';
import { addPlace, MAX_SAVED, removePlace } from '../src/core/places';
import type { Place } from '../src/data/openMeteo';

const p = (name: string, lat: number): Place => ({ name, area: '', latitude: lat, longitude: 139 });

describe('places', () => {
  it('puts the newest first and drops duplicates', () => {
    const list = addPlace([p('a', 35), p('b', 36)], p('a2', 35.001));
    expect(list.map((x) => x.name)).toEqual(['a2', 'b']);
  });
  it('caps the list length', () => {
    let list: Place[] = [];
    for (let i = 0; i < MAX_SAVED + 3; i++) list = addPlace(list, p(`p${i}`, 30 + i));
    expect(list).toHaveLength(MAX_SAVED);
    expect(list[0]?.name).toBe(`p${MAX_SAVED + 2}`);
  });
  it('never saves the 現在地 entry', () => {
    const here: Place = { ...p('現在地', 35), gps: true };
    expect(addPlace([p('a', 36)], here).map((x) => x.name)).toEqual(['a']);
  });
  it('removes by position', () => {
    expect(removePlace([p('a', 35), p('b', 36)], p('x', 35.002)).map((x) => x.name)).toEqual(['b']);
  });
});
