import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, Pressable,
  ActivityIndicator, RefreshControl, Linking, StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { fetchEvents, type EventItem, type DateRange } from '@/lib/events-api';

const BG = '#0C0C0C';
const SURFACE = '#161616';
const ACCENT = '#C8F05A';
const TXT = '#F0F0F0';
const MUTED = '#555';
const BORDER = '#2A2A2A';

const DATE_RANGES: { key: DateRange; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'weekend', label: 'Weekend' },
  { key: 'week', label: 'This Week' },
];

const GENRES = ['All', 'Music', 'Electronic', 'Classical', 'Jazz', 'Sports', 'Theatre', 'Festival'];

const GENRE_ICONS: Record<string, string> = {
  All: '✦', Music: '🎵', Electronic: '🎧', Classical: '🎻',
  Jazz: '🎷', Sports: '⚽', Theatre: '🎭', Festival: '🎪',
};

function formatDate(dateStr: string, timeStr: string | null): string {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T${timeStr ?? '00:00:00'}`);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = days[date.getDay()];
  const month = months[date.getMonth()];
  const d = date.getDate();
  const time = timeStr ? ` · ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '';
  return `${day}, ${month} ${d}${time}`;
}

function formatPrice(min: number | null, max: number | null, currency: string): string {
  if (min === null) return 'Free';
  if (min === max || max === null) return `€${min}`;
  return `€${min}–€${max}`;
}

function EventCard({ event }: { event: EventItem }) {
  const hasTickets = !!event.url;
  const tagColor = event.genre === 'Electronic' || event.genre === 'Music' ? '#7C3AED'
    : event.genre === 'Sports' ? '#059669'
    : event.genre === 'Classical' || event.genre === 'Jazz' ? '#B45309'
    : ACCENT;

  return (
    <View style={s.card}>
      <View style={s.imgWrap}>
        {event.image ? (
          <Image source={{ uri: event.image }} style={s.cardImg} contentFit="cover" transition={300} />
        ) : (
          <View style={[s.cardImg, s.imgPlaceholder]} />
        )}
        <View style={s.imgGrad} />
        <View style={[s.genreTag, { backgroundColor: tagColor + '22', borderColor: tagColor + '55' }]}>
          <Text style={[s.genreTagTxt, { color: tagColor }]}>{event.genre ?? 'Event'}</Text>
        </View>
        <View style={s.priceBadge}>
          <Text style={s.priceTxt}>{formatPrice(event.priceMin, event.priceMax, event.currency)}</Text>
        </View>
      </View>

      <View style={s.cardBody}>
        <Text style={s.eventName} numberOfLines={2}>{event.name}</Text>
        <Text style={s.eventDate}>{formatDate(event.date, event.time)}</Text>
        {event.venue && <Text style={s.eventVenue} numberOfLines={1}>📍 {event.venue}</Text>}

        {hasTickets && (
          <Pressable style={s.ticketBtn} onPress={() => Linking.openURL(event.url!)}>
            <Text style={s.ticketBtnTxt}>Get Tickets →</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function EventsScreen() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>('week');
  const [genre, setGenre] = useState('All');

  const load = useCallback(async (range: DateRange, g: string) => {
    try {
      const data = await fetchEvents(range, g === 'All' ? undefined : g);
      setEvents(data);
    } catch { setEvents([]); }
  }, []);

  useEffect(() => {
    setLoading(true);
    load(dateRange, genre).finally(() => setLoading(false));
  }, [dateRange, genre, load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load(dateRange, genre);
    setRefreshing(false);
  }, [dateRange, genre, load]);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
      >
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerLabel}>ROAMI</Text>
          <Text style={s.headerTitle}>Events</Text>
          <Text style={s.headerSub}>What's on in Berlin</Text>
        </View>

        {/* Date range pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.pills} contentContainerStyle={s.pillsC}>
          {DATE_RANGES.map(({ key, label }) => {
            const active = dateRange === key;
            return (
              <Pressable key={key} onPress={() => setDateRange(key)} style={[s.pill, active && s.pillActive]}>
                <Text style={[s.pillTxt, active && s.pillTxtActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Genre chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.genres} contentContainerStyle={s.genresC}>
          {GENRES.map(g => {
            const active = genre === g;
            return (
              <Pressable key={g} onPress={() => setGenre(g)} style={[s.genrePill, active && s.genrePillActive]}>
                <Text style={{ fontSize: 12, opacity: active ? 1 : 0.5 }}>{GENRE_ICONS[g] ?? '🎟️'}</Text>
                <Text style={[s.genreTxt, active && s.genreTxtActive]}>{g}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading && (
          <View style={s.centered}>
            <ActivityIndicator color={ACCENT} size="large" />
            <Text style={s.loadTxt}>Finding events…</Text>
          </View>
        )}

        {!loading && events.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>🎟️</Text>
            <Text style={s.emptyTitle}>No events found</Text>
            <Text style={s.emptyText}>Try a different date or genre</Text>
          </View>
        )}

        {!loading && events.length > 0 && (
          <View style={s.list}>
            <View style={s.resHeader}>
              <Text style={s.resTitle}>
                {DATE_RANGES.find(r => r.key === dateRange)?.label}
              </Text>
              <Text style={s.resCount}>{events.length}</Text>
            </View>
            {events.map(event => <EventCard key={event.id} event={event} />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  content: { paddingBottom: 60 },
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
  headerLabel: { fontSize: 10, fontWeight: '800', color: ACCENT, letterSpacing: 3 },
  headerTitle: { fontSize: 32, fontWeight: '800', color: TXT, letterSpacing: -1, marginTop: 2 },
  headerSub: { fontSize: 13, color: MUTED, marginTop: 4 },
  apiNote: { marginHorizontal: 20, marginBottom: 16, padding: 14, backgroundColor: '#0A0A1A', borderRadius: 12, borderWidth: 1, borderColor: '#1A1A3A' },
  apiNoteTxt: { fontSize: 12, color: MUTED, lineHeight: 18 },
  pills: { flexGrow: 0, marginBottom: 10 },
  pillsC: { paddingHorizontal: 20, gap: 8 },
  pill: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 50, backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER },
  pillActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  pillTxt: { fontSize: 13, fontWeight: '700', color: MUTED },
  pillTxtActive: { color: '#000' },
  genres: { flexGrow: 0, marginBottom: 20 },
  genresC: { paddingHorizontal: 20, gap: 8 },
  genrePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 50, backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER },
  genrePillActive: { backgroundColor: '#1A1A2A', borderColor: '#3A3A6A' },
  genreTxt: { fontSize: 12, fontWeight: '600', color: MUTED },
  genreTxtActive: { color: TXT },
  centered: { alignItems: 'center', marginTop: 60, gap: 12 },
  loadTxt: { color: MUTED, fontSize: 13 },
  empty: { margin: 20, padding: 40, backgroundColor: SURFACE, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  emptyIcon: { fontSize: 44, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: TXT, marginBottom: 6 },
  emptyText: { fontSize: 13, color: MUTED },
  list: { paddingHorizontal: 20 },
  resHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  resTitle: { fontSize: 18, fontWeight: '700', color: TXT },
  resCount: { fontSize: 13, color: ACCENT, fontWeight: '700' },
  card: { backgroundColor: '#161616', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: BORDER, marginBottom: 16 },
  imgWrap: { position: 'relative' },
  cardImg: { width: '100%', height: 200, backgroundColor: SURFACE },
  imgPlaceholder: { backgroundColor: '#1A1A2A' },
  imgGrad: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: 'rgba(12,12,12,0.6)' },
  genreTag: { position: 'absolute', top: 12, left: 12, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1 },
  genreTagTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  priceBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.75)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  priceTxt: { fontSize: 12, fontWeight: '800', color: ACCENT },
  cardBody: { padding: 16 },
  eventName: { fontSize: 17, fontWeight: '800', color: TXT, letterSpacing: -0.3, marginBottom: 6 },
  eventDate: { fontSize: 13, color: ACCENT, fontWeight: '700', marginBottom: 4 },
  eventVenue: { fontSize: 12, color: MUTED, marginBottom: 14 },
  ticketBtn: { backgroundColor: ACCENT, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  ticketBtnTxt: { color: '#000', fontSize: 13, fontWeight: '800' },
});
