import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { searchPlaces, type Place } from './openMeteo';

/**
 * Place search by the Geospatial Information Authority of Japan (国土地理院) address search.
 * Open-Meteo's geocoder only matches exact names ("富山" finds two villages but not 富山市),
 * the GSI search matches parts of Japanese addresses.
 * The API sends no CORS headers, so the app calls it natively; `npm run dev` goes through
 * a proxy (see vite.config.ts).
 */
const GSI_URL = 'https://msearch.gsi.go.jp/address-search/AddressSearch';

interface GsiItem {
  geometry: { coordinates: [number, number] };
  properties: { title: string };
}

const PREFECTURE = /^(北海道|東京都|京都府|大阪府|[^\s都道府県]{2,3}県)(.+)$/;
/** an address names a municipality (市区町村) right after the prefecture; hospitals, schools etc. do not */
const HAS_MUNICIPALITY = /^[^\d]*?[市区町村]/;
/** a municipality ends in 市/区/町/村 (no town name after it) */
const MUNICIPALITY = /^[^\d]+[市区町村]$/;

/** Keeps addresses ("富山県富山市"), municipalities first; drops landmarks, mountains, etc. */
export function parseGsi(items: GsiItem[], query: string, limit = 15): Place[] {
  const municipalities: Place[] = [];
  const towns: Place[] = [];
  for (const item of items) {
    // the API also returns fuzzy matches ("ニューヨーク" -> 旭市ニ): keep only titles that contain the query
    if (query && !item.properties.title.includes(query)) continue;
    const m = PREFECTURE.exec(item.properties.title);
    if (!m) continue;
    const [lon, lat] = item.geometry.coordinates;
    if (!HAS_MUNICIPALITY.test(m[2]!)) continue;
    const place: Place = { name: m[2]!, area: m[1]!, latitude: lat, longitude: lon };
    (MUNICIPALITY.test(m[2]!) ? municipalities : towns).push(place);
  }
  // names that start with the query come first ("富山市" before "南富山町")
  municipalities.sort((a, b) => Number(b.name.startsWith(query)) - Number(a.name.startsWith(query)));
  return [...municipalities.slice(0, 10), ...towns].slice(0, limit);
}

async function fetchGsi(query: string): Promise<GsiItem[]> {
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({ url: GSI_URL, params: { q: query } });
    return Array.isArray(res.data) ? res.data : JSON.parse(res.data);
  }
  const res = await fetch(`/gsi?${new URLSearchParams({ q: query })}`);
  if (!res.ok) throw new Error(`gsi ${res.status}`);
  return res.json();
}

/** GSI first; Open-Meteo when GSI fails or finds nothing. */
export async function findPlaces(query: string): Promise<Place[]> {
  const q = query.trim();
  if (!q) return [];
  try {
    const found = parseGsi(await fetchGsi(q), q);
    if (found.length) return found;
  } catch {
    /* fall back below */
  }
  return searchPlaces(q);
}
