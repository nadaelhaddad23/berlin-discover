import { Cafe, Category, CATEGORY_QUERIES } from './types';

const PLACES_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY!;

const FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.location',
  'places.rating', 'places.userRatingCount', 'places.regularOpeningHours',
  'places.currentOpeningHours', 'places.websiteUri',
  'places.internationalPhoneNumber', 'places.types', 'places.addressComponents',
  'places.photos', 'places.primaryType', 'places.googleMapsUri',
].join(',');

const CATEGORY_TYPES: Record<Category, string> = {
  'Cafés': 'cafe',
  'Restaurants': 'restaurant',
  'Bars': 'bar',
  'Parks': 'park',
};

function haversineM(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000, dLat = ((lat2 - lat1) * Math.PI) / 180, dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function parsePlaces(raw: any[], lat: number, lng: number): Cafe[] {
  return raw.map((p: any): Cafe => {
    const neighborhood = p.addressComponents?.find((c: any) =>
      c.types?.includes('sublocality') || c.types?.includes('neighborhood')
    )?.longText ?? null;
    return {
      id: p.id ?? p.name,
      name: p.displayName?.text ?? 'Unnamed café',
      address: p.formattedAddress ?? null,
      neighborhood,
      lat: p.location?.latitude ?? lat,
      lon: p.location?.longitude ?? lng,
      rating: p.rating ?? null,
      userRatingCount: p.userRatingCount ?? null,
      isOpen: p.currentOpeningHours?.openNow ?? p.regularOpeningHours?.openNow ?? null,
      openingHours: p.regularOpeningHours?.weekdayDescriptions ?? null,
      periods: p.regularOpeningHours?.periods ?? null,
      photos: (p.photos ?? []).slice(0, 5).map((ph: any) => ({ name: ph.name })),
      website: p.websiteUri ?? null,
      phone: p.internationalPhoneNumber ?? null,
      types: p.types ?? [],
      distanceM: haversineM(lat, lng, p.location?.latitude ?? lat, p.location?.longitude ?? lng),
    };
  });
}

export async function geocode(city: string) {
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`,
    { headers: { 'Accept-Language': 'en' } }
  );
  const d = await r.json();
  if (!d.length) throw new Error(`City not found: "${city}"`);
  return { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon) };
}

export async function fetchCafesPage(
  lat: number,
  lng: number,
  category: Category = 'Cafés',
  pageToken?: string,
  radiusM = 5000,
): Promise<{ cafes: Cafe[]; nextPageToken?: string }> {
  const degOffset = radiusM / 111320;
  const body: any = pageToken
    ? { pageToken }
    : {
        textQuery: CATEGORY_QUERIES[category],
        maxResultCount: 20,
        includedType: CATEGORY_TYPES[category],
        languageCode: 'en',
        locationRestriction: {
          rectangle: {
            low: { latitude: lat - degOffset, longitude: lng - degOffset * 1.5 },
            high: { latitude: lat + degOffset, longitude: lng + degOffset * 1.5 },
          },
        },
        rankPreference: 'RELEVANCE',
      };

  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': PLACES_KEY,
      'X-Goog-FieldMask': FIELDS,
    },
    body: JSON.stringify(body),
  });

  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `Google Places error ${r.status}`);
  }

  const data = await r.json();
  return {
    cafes: parsePlaces(data.places ?? [], lat, lng),
    nextPageToken: data.nextPageToken,
  };
}

export async function fetchCafes(lat: number, lng: number, category: Category = 'Cafés', radiusM = 5000) {
  return fetchCafesPage(lat, lng, category, undefined, radiusM);
}

export function getPhotoUrl(photoName: string, w = 400) {
  return `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=${w}&key=${PLACES_KEY}`;
}
