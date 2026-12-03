import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, Pressable,
  ActivityIndicator, RefreshControl, Linking, StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { fetchEvents, type EventItem, type DateRange } from '@/lib/events-api';
import { useAppTheme } from '@/hooks/use-theme';
import { useI18n } from '@/lib/i18n';
import { makeEventStyles } from './events.styles';

const DATE_RANGE_KEYS: DateRange[] = ['today', 'tomorrow', 'weekend', 'week'];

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

function formatPrice(min: number | null, max: number | null): string {
  if (min === null) return 'Free';
  if (min === max || max === null) return `€${min}`;
  return `€${min}–€${max}`;
}

function EventCard({ event, s }: { event: EventItem; s: ReturnType<typeof makeEventStyles> }) {
  const tagColor = event.genre === 'Electronic' || event.genre === 'Music' ? '#7C3AED'
    : event.genre === 'Sports' ? '#059669'
    : event.genre === 'Classical' || event.genre === 'Jazz' ? '#B45309'
    : '#888';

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
          <Text style={s.priceTxt}>{formatPrice(event.priceMin, event.priceMax)}</Text>
        </View>
      </View>

      <View style={s.cardBody}>
        <Text style={s.eventName} numberOfLines={2}>{event.name}</Text>
        <Text style={s.eventDate}>{formatDate(event.date, event.time)}</Text>
        {event.venue && <Text style={s.eventVenue} numberOfLines={1}>📍 {event.venue}</Text>}

        {event.url && (
          <Pressable style={s.ticketBtn} onPress={() => Linking.openURL(event.url!)}>
            <Text style={s.ticketBtnTxt}>{event.genre === 'Sports' ? '🎟️' : '🎵'} Get Tickets →</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function EventsScreen() {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const s = makeEventStyles(colors);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>('week');
  const [genre, setGenre] = useState('All');

  const dateRangeLabels: Record<DateRange, string> = {
    today: t('today'),
    tomorrow: t('tomorrow'),
    weekend: t('weekend'),
    week: t('thisWeek'),
  };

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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        <View style={s.header}>
          <Text style={s.headerLabel}>{t('roami')}</Text>
          <Text style={s.headerTitle}>{t('events')}</Text>
          <Text style={s.headerSub}>{t('whatsOn')}</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.pills} contentContainerStyle={s.pillsC}>
          {DATE_RANGE_KEYS.map(key => {
            const active = dateRange === key;
            return (
              <Pressable key={key} onPress={() => setDateRange(key)} style={[s.pill, active && s.pillActive]}>
                <Text style={[s.pillTxt, active && s.pillTxtActive]}>{dateRangeLabels[key]}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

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
            <ActivityIndicator color={colors.accent} size="large" />
            <Text style={s.loadTxt}>{t('findingEvents')}</Text>
          </View>
        )}

        {!loading && events.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>🎟️</Text>
            <Text style={s.emptyTitle}>{t('noEvents')}</Text>
            <Text style={s.emptyText}>{t('tryDifferent')}</Text>
          </View>
        )}

        {!loading && events.length > 0 && (
          <View style={s.list}>
            <View style={s.resHeader}>
              <Text style={s.resTitle}>{dateRangeLabels[dateRange]}</Text>
              <Text style={s.resCount}>{events.length}</Text>
            </View>
            {events.map(event => <EventCard key={event.id} event={event} s={s} />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
