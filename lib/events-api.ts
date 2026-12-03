export type EventItem = {
  id: string;
  name: string;
  date: string;
  time: string | null;
  venue: string | null;
  address: string | null;
  priceMin: number | null;
  priceMax: number | null;
  currency: string;
  genre: string | null;
  image: string | null;
  url: string | null;
};

export type DateRange = 'today' | 'tomorrow' | 'weekend' | 'week';

// Generate dates relative to today so the data always looks current
function daysFromNow(n: number, time = '20:00:00') {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const pad = (x: number) => String(x).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time,
  };
}

const ALL_EVENTS: EventItem[] = [
  { id: '1', name: 'Berlin Philharmonic — Beethoven & Brahms', ...daysFromNow(0, '19:30:00'), venue: 'Berliner Philharmonie', address: 'Herbert-von-Karajan-Str. 1', priceMin: 35, priceMax: 120, currency: 'EUR', genre: 'Classical', image: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=800&h=450&fit=crop', url: null },
  { id: '2', name: 'Watergate — All Night Long', ...daysFromNow(0, '23:00:00'), venue: 'Watergate', address: 'Falckensteinstr. 49', priceMin: 12, priceMax: 15, currency: 'EUR', genre: 'Electronic', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=450&fit=crop', url: null },
  { id: '3', name: 'Christmas Market — Gendarmenmarkt', ...daysFromNow(1, '11:00:00'), venue: 'Gendarmenmarkt', address: 'Gendarmenmarkt, Mitte', priceMin: 1, priceMax: 1, currency: 'EUR', genre: 'Festival', image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&h=450&fit=crop', url: null },
  { id: '4', name: 'Jazz at A-Trane — Late Session', ...daysFromNow(1, '21:00:00'), venue: 'A-Trane Jazz Club', address: 'Bleibtreustraße 1', priceMin: 10, priceMax: 25, currency: 'EUR', genre: 'Jazz', image: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&h=450&fit=crop', url: null },
  { id: '5', name: 'Berghain — Boris Brejcha', ...daysFromNow(2, '23:59:00'), venue: 'Berghain', address: 'Am Wriezener Bahnhof', priceMin: 15, priceMax: 15, currency: 'EUR', genre: 'Electronic', image: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800&h=450&fit=crop', url: null },
  { id: '6', name: 'Hertha BSC vs RB Leipzig', ...daysFromNow(2, '18:30:00'), venue: 'Olympiastadion Berlin', address: 'Olympischer Platz 3', priceMin: 20, priceMax: 80, currency: 'EUR', genre: 'Sports', image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&h=450&fit=crop', url: null },
  { id: '7', name: 'Tresor — Surgeon b2b Blawan', ...daysFromNow(3, '00:00:00'), venue: 'Tresor', address: 'Köpenicker Str. 70', priceMin: 12, priceMax: 12, currency: 'EUR', genre: 'Electronic', image: 'https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?w=800&h=450&fit=crop', url: null },
  { id: '8', name: 'Comedy Night — English Stand-Up', ...daysFromNow(3, '20:00:00'), venue: 'BKA Theater', address: 'Mehringdamm 34', priceMin: 15, priceMax: 20, currency: 'EUR', genre: 'Theatre', image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&h=450&fit=crop', url: null },
  { id: '9', name: 'Brunch Club — Live House Music', ...daysFromNow(4, '12:00:00'), venue: 'Prince Charles', address: 'Prinzenstr. 85F', priceMin: 8, priceMax: 8, currency: 'EUR', genre: 'Music', image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&h=450&fit=crop', url: null },
  { id: '10', name: 'Staatsoper — La Traviata', ...daysFromNow(4, '19:00:00'), venue: 'Staatsoper Unter den Linden', address: 'Unter den Linden 7', priceMin: 20, priceMax: 180, currency: 'EUR', genre: 'Classical', image: 'https://images.unsplash.com/photo-1486591978090-58e619d37fe7?w=800&h=450&fit=crop', url: null },
  { id: '11', name: 'Flea Market — Mauerpark', ...daysFromNow(5, '09:00:00'), venue: 'Mauerpark', address: 'Bernauer Str. 63-64', priceMin: null, priceMax: null, currency: 'EUR', genre: 'Festival', image: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&h=450&fit=crop', url: null },
  { id: '12', name: 'Sonar Berlin — Modular Synthesizer Night', ...daysFromNow(5, '21:00:00'), venue: 'Kraftwerk Berlin', address: 'Köpenicker Str. 70', priceMin: 18, priceMax: 25, currency: 'EUR', genre: 'Electronic', image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800&h=450&fit=crop', url: null },
  { id: '13', name: 'Berlin Marathon Warm-Up 10K', ...daysFromNow(6, '08:00:00'), venue: 'Tiergarten', address: 'Straße des 17. Juni', priceMin: 15, priceMax: 30, currency: 'EUR', genre: 'Sports', image: 'https://images.unsplash.com/photo-1538956721117-4a23ef1c6eda?w=800&h=450&fit=crop', url: null },
  { id: '14', name: 'Clärchens Ballhaus — Swing Night', ...daysFromNow(6, '20:00:00'), venue: "Clärchens Ballhaus", address: 'Auguststr. 24', priceMin: 7, priceMax: 10, currency: 'EUR', genre: 'Music', image: 'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=800&h=450&fit=crop', url: null },
];

function getDateStr(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export async function fetchEvents(range: DateRange = 'week', genre?: string): Promise<EventItem[]> {
  const today = getDateStr(0);
  const tomorrow = getDateStr(1);
  const now = new Date();
  const dayOfWeek = now.getDay();
  const toSat = (6 - dayOfWeek + 7) % 7;
  const sat = getDateStr(toSat);
  const sun = getDateStr(toSat + 1);
  const weekEnd = getDateStr(7);

  let filtered = ALL_EVENTS.filter(e => {
    if (range === 'today') return e.date === today;
    if (range === 'tomorrow') return e.date === tomorrow;
    if (range === 'weekend') return e.date === sat || e.date === sun;
    return e.date >= today && e.date <= weekEnd;
  });

  if (genre && genre !== 'All') {
    filtered = filtered.filter(e => e.genre === genre);
  }

  return filtered;
}
