import { Platform, Linking } from 'react-native';
import { Cafe, Filter, Category, Vibe } from './types';
import { getPhotoUrl } from './cafes-api';

export function formatDist(m: number) {
  return m < 1000 ? `${Math.round(m)}m` : `${(m / 1000).toFixed(1)}km`;
}

const FALLBACKS: Record<Category, string[]> = {
  'Cafés': [
    'photo-1495474472287-4d71bcdd2085', 'photo-1501339847302-ac426a4a7cbb',
    'photo-1554118811-1e0d58224f24', 'photo-1600093463592-8e36ae95ef56',
    'photo-1509042239860-f550ce710b93', 'photo-1461023058943-07fcbe16d735',
  ],
  'Restaurants': [
    'photo-1517248135467-4c7edcad34c4', 'photo-1414235077428-338989a2e8c0',
    'photo-1552566626-52f8b828a9b2', 'photo-1544148103-0773bf10d330',
  ],
  'Bars': [
    'photo-1572116469696-31de0f17cc34', 'photo-1470337458703-46ad1756a187',
    'photo-1543007630-9710e4a00a20', 'photo-1514362545857-3bc16c4c7d1b',
  ],
  'Parks': [
    'photo-1587300003388-59208cc962cb', 'photo-1559521783-1d1599583485',
    'photo-1476231682828-37e571bc172f', 'photo-1501854140801-50d01698950b',
  ],
};

export function getImage(cafe: Cafe, w = 400, h = 300, category: Category = 'Cafés'): string {
  if (cafe.photos.length > 0) {
    return getPhotoUrl(cafe.photos[0].name, w);
  }
  const seed = Math.abs(cafe.id.split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 0));
  const pool = FALLBACKS[category];
  return `https://images.unsplash.com/${pool[seed % pool.length]}?w=${w}&h=${h}&fit=crop&q=80`;
}

export function renderStars(rating: number) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
}

export function matchesFilter(c: Cafe, f: Filter, category: Category) {
  if (f === 'All') return true;
  const name = c.name.toLowerCase();
  const types = c.types.join(' ').toLowerCase();

  if (category === 'Cafés') {
    if (f === 'Studying') return types.includes('wifi') || types.includes('library');
    if (f === 'Specialty') return name.includes('coffee') || name.includes('espresso') || name.includes('brew');
    if (f === 'Outdoor') return types.includes('outdoor') || name.includes('garden') || name.includes('terrace');
    if (f === 'Cozy') return name.includes('cozy') || name.includes('cosy') || name.includes('gemütlich');
    if (f === 'Brunch') return types.includes('breakfast') || name.includes('brunch') || name.includes('bakery');
  }

  if (category === 'Restaurants') {
    if (f === 'Fine Dining') return types.includes('fine') || (c.rating ?? 0) >= 4.5;
    if (f === 'Casual') return types.includes('casual') || types.includes('fast');
    if (f === 'Vegetarian') return name.includes('vegan') || name.includes('vegetar') || name.includes('green');
    if (f === 'Asian') return name.includes('asian') || name.includes('sushi') || name.includes('ramen') || name.includes('thai') || name.includes('wok');
    if (f === 'Italian') return name.includes('italian') || name.includes('pizza') || name.includes('pasta') || name.includes('trattoria');
  }

  if (category === 'Bars') {
    if (f === 'Cocktails') return name.includes('cocktail') || name.includes('mixolog') || types.includes('bar');
    if (f === 'Beer Garden') return name.includes('biergarten') || name.includes('beer garden') || name.includes('brauerei');
    if (f === 'Club') return types.includes('night_club') || name.includes('club') || name.includes('disco');
    if (f === 'Wine Bar') return name.includes('wine') || name.includes('wein') || name.includes('vinothek');
    if (f === 'Rooftop') return name.includes('rooftop') || name.includes('roof') || name.includes('sky');
  }

  if (category === 'Parks') {
    if (f === 'Lake') return name.includes('see') || name.includes('lake') || name.includes('wasser');
    if (f === 'Dog Friendly') return name.includes('dog') || name.includes('hund') || types.includes('dog_park');
    if (f === 'Sports') return types.includes('stadium') || name.includes('sport') || name.includes('platz');
    if (f === 'Garden') return name.includes('garten') || name.includes('garden') || name.includes('botanical');
  }

  return true;
}

export function matchesVibe(c: Cafe, vibe: Vibe): boolean {
  const name = c.name.toLowerCase();
  const types = c.types.join(' ').toLowerCase();
  switch (vibe) {
    case 'After Midnight':
      return types.includes('night_club') || name.includes('club') || name.includes('bar') || name.includes('late') || name.includes('nacht');
    case 'Biergarten':
      return name.includes('biergarten') || name.includes('beer garden') || name.includes('brauerei') || name.includes('krug') || name.includes('bier');
    case 'Work Friendly':
      return name.includes('coffee') || name.includes('café') || name.includes('cafe') || name.includes('espresso') || types.includes('cafe');
    case 'Live Music':
      return name.includes('jazz') || name.includes('live') || name.includes('musik') || name.includes('music') || types.includes('music') || types.includes('concert');
    case 'Outdoor':
      return name.includes('garden') || name.includes('garten') || name.includes('terrace') || name.includes('outdoor') || name.includes('park') || types.includes('park');
    case 'Rooftop':
      return name.includes('roof') || name.includes('rooftop') || name.includes('sky') || name.includes('dach') || name.includes('top');
    case 'Party Mode':
      return types.includes('night_club') || name.includes('club') || name.includes('disco') || name.includes('party') || name.includes('lounge');
    case 'Brunch Spot':
      return name.includes('brunch') || name.includes('breakfast') || name.includes('bakery') || name.includes('bäckerei') || types.includes('breakfast');
  }
}

export function openDirections(lat: number, lon: number, name: string) {
  const label = encodeURIComponent(name);
  const url = Platform.OS === 'ios'
    ? `maps://?q=${label}&ll=${lat},${lon}`
    : `geo:${lat},${lon}?q=${label}`;
  Linking.openURL(url).catch(() =>
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`)
  );
}

export function cafeToFav(c: Cafe) {
  return {
    id: parseInt(c.id.replace(/\D/g, '').slice(0, 10), 10) || Math.abs(c.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0)),
    name: c.name,
    address: c.address,
    neighborhood: c.neighborhood,
    lat: c.lat,
    lon: c.lon,
    opening_hours: c.openingHours?.[0] ?? null,
    wifi: false,
    outdoor: false,
    wheelchair: false,
    pet_friendly: false,
    website: c.website,
    phone: c.phone,
    cuisine: null,
  };
}
