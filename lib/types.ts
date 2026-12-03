export type Category = 'Cafés' | 'Restaurants' | 'Bars' | 'Parks';

export const CATEGORIES: Category[] = ['Cafés', 'Restaurants', 'Bars', 'Parks'];

export const CATEGORY_ICONS: Record<Category, string> = {
  'Cafés': '☕', 'Restaurants': '🍽️', 'Bars': '🍸', 'Parks': '🌳',
};

export const CATEGORY_QUERIES: Record<Category, string> = {
  'Cafés': 'cafes and coffee shops',
  'Restaurants': 'restaurants and places to eat',
  'Bars': 'bars pubs nightlife',
  'Parks': 'parks and gardens',
};

export type Filter = string;

export const CATEGORY_FILTERS: Record<Category, Filter[]> = {
  'Cafés':       ['All', 'Cozy', 'Brunch', 'Studying', 'Specialty', 'Outdoor'],
  'Restaurants': ['All', 'Fine Dining', 'Casual', 'Vegetarian', 'Asian', 'Italian'],
  'Bars':        ['All', 'Cocktails', 'Beer Garden', 'Club', 'Wine Bar', 'Rooftop'],
  'Parks':       ['All', 'Lake', 'Dog Friendly', 'Sports', 'Garden'],
};

export const CATEGORY_FILTER_ICONS: Record<string, string> = {
  All: '✦',
  // Cafés
  Cozy: '🛋', Brunch: '🥐', Studying: '💻', Specialty: '⭐', Outdoor: '🌿',
  // Restaurants
  'Fine Dining': '🕯️', Casual: '🍴', Vegetarian: '🥦', Asian: '🍜', Italian: '🍝',
  // Bars
  Cocktails: '🍹', 'Beer Garden': '🍺', Club: '🎵', 'Wine Bar': '🍷', Rooftop: '🌆',
  // Parks
  Lake: '🏞️', 'Dog Friendly': '🐕', Sports: '⚽', Garden: '🌸',
};

export type Vibe = 'After Midnight' | 'Biergarten' | 'Work Friendly' | 'Live Music' | 'Outdoor' | 'Rooftop' | 'Party Mode' | 'Brunch Spot';

export const VIBES: Vibe[] = ['After Midnight', 'Biergarten', 'Work Friendly', 'Live Music', 'Outdoor', 'Rooftop', 'Party Mode', 'Brunch Spot'];

export const VIBE_ICONS: Record<Vibe, string> = {
  'After Midnight': '🌙',
  'Biergarten':    '🍺',
  'Work Friendly': '💻',
  'Live Music':    '🎵',
  'Outdoor':       '🌿',
  'Rooftop':       '🌅',
  'Party Mode':    '🎊',
  'Brunch Spot':   '🍳',
};

export type Neighborhood = {
  name: string;
  emoji: string;
  lat: number;
  lng: number;
};

export const NEIGHBORHOODS: Neighborhood[] = [
  { name: 'Mitte',           emoji: '🏛️', lat: 52.5200, lng: 13.4050 },
  { name: 'Kreuzberg',       emoji: '🌈', lat: 52.4987, lng: 13.4034 },
  { name: 'Neukölln',        emoji: '🎨', lat: 52.4812, lng: 13.4316 },
  { name: 'Prenzlauer Berg', emoji: '🌿', lat: 52.5390, lng: 13.4133 },
  { name: 'Friedrichshain',  emoji: '🎵', lat: 52.5151, lng: 13.4546 },
  { name: 'Charlottenburg',  emoji: '👑', lat: 52.5160, lng: 13.3040 },
  { name: 'Schöneberg',      emoji: '🌸', lat: 52.4880, lng: 13.3560 },
  { name: 'Wedding',         emoji: '🔥', lat: 52.5490, lng: 13.3650 },
];

export type PlacePhoto = { name: string };
export type PlacePeriod = {
  open: { day: number; hour: number; minute: number };
  close?: { day: number; hour: number; minute: number };
};

export type Cafe = {
  id: string;
  name: string;
  address: string | null;
  neighborhood: string | null;
  lat: number;
  lon: number;
  rating: number | null;
  userRatingCount: number | null;
  isOpen: boolean | null;
  openingHours: string[] | null;
  periods: PlacePeriod[] | null;
  photos: PlacePhoto[];
  website: string | null;
  phone: string | null;
  types: string[];
  distanceM?: number;
};
