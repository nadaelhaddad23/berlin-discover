import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ScrollView, View, Text, Pressable, ActivityIndicator,
  RefreshControl, TextInput, Modal, SafeAreaView, Linking,
  useWindowDimensions, StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { useFavorites } from '@/hooks/use-favorites';
import { Cafe, Filter, Category, CATEGORIES, CATEGORY_ICONS, CATEGORY_FILTERS, CATEGORY_FILTER_ICONS, Neighborhood, NEIGHBORHOODS, Vibe, VIBES, VIBE_ICONS } from '@/lib/types';
import { geocode, fetchCafes, fetchCafesPage } from '@/lib/cafes-api';
import { formatDist, getImage, renderStars, matchesFilter, matchesVibe, openDirections, cafeToFav } from '@/lib/cafes-helpers';
import { useAppTheme } from '@/hooks/use-theme';
import { useI18n, LANG_LABELS, type Lang } from '@/lib/i18n';
import { makeStyles, makeDtStyles } from './index.styles';

const DEFAULT_CITY = 'Berlin';
const DEFAULT_LAT = 52.52;
const DEFAULT_LNG = 13.405;
const LANGS: Lang[] = ['en', 'de', 'ar', 'it', 'es', 'fr', 'tr', 'pl', 'ru'];

function InfoRow({ icon, label, text, highlight, styles }: { icon: string; label: string; text: string; highlight?: boolean; styles: ReturnType<typeof makeDtStyles> }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoTxt, highlight && styles.infoLink]} numberOfLines={2}>{text}</Text>
      </View>
    </View>
  );
}

function Detail({ cafe, onClose, isFav, onFav, dt, colors, t }: { cafe: Cafe; onClose: () => void; isFav: boolean; onFav: () => void; dt: ReturnType<typeof makeDtStyles>; colors: { accent: string; muted: string; txt: string }; t: (k: any) => string }) {
  return (
    <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={dt.root}>
        <StatusBar barStyle="light-content" />
        <ScrollView showsVerticalScrollIndicator={false}>

          <View style={dt.heroWrap}>
            <Image source={{ uri: getImage(cafe, 800, 500) }} style={dt.hero} contentFit="cover" transition={400} />
            <View style={dt.heroGrad} />
            <Pressable onPress={onClose} style={dt.closeBtn}><Text style={dt.closeTxt}>✕</Text></Pressable>
            <Pressable onPress={onFav} style={dt.favBtn}>
              <Text style={{ fontSize: 20 }}>{isFav ? '❤️' : '🤍'}</Text>
            </Pressable>
            <View style={dt.heroMeta}>
              {cafe.isOpen !== null && (
                <View style={[dt.openBadge, cafe.isOpen ? dt.openY : dt.openN]}>
                  <View style={[dt.dot, { backgroundColor: cafe.isOpen ? colors.accent : '#EF4444' }]} />
                  <Text style={dt.openTxt}>{cafe.isOpen ? t('openNow') : t('closed')}</Text>
                </View>
              )}
              <Text style={dt.heroName}>{cafe.name}</Text>
              {cafe.neighborhood && <Text style={dt.heroNh}>📍 {cafe.neighborhood}</Text>}
            </View>
          </View>

          <View style={dt.body}>
            {cafe.rating && (
              <View style={dt.ratingRow}>
                <Text style={dt.stars}>{renderStars(cafe.rating)}</Text>
                <Text style={dt.ratingNum}>{cafe.rating.toFixed(1)}</Text>
                {cafe.userRatingCount && <Text style={dt.ratingCount}>({cafe.userRatingCount.toLocaleString()} {t('reviews')})</Text>}
                {cafe.distanceM != null && <Text style={dt.distChip}>{formatDist(cafe.distanceM)}</Text>}
              </View>
            )}

            <View style={dt.infoCard}>
              {cafe.address && <InfoRow icon="📍" label={t('address')} text={cafe.address} styles={dt} />}
              {cafe.phone && <InfoRow icon="📞" label={t('phone')} text={cafe.phone} styles={dt} />}
              {cafe.website && (
                <Pressable onPress={() => Linking.openURL(cafe.website!)}>
                  <InfoRow icon="🌐" label={t('website')} text={cafe.website} highlight styles={dt} />
                </Pressable>
              )}
            </View>

            {cafe.openingHours && (
              <View style={dt.hoursCard}>
                <Text style={dt.hoursTitle}>{t('openingHours')}</Text>
                {cafe.openingHours.map((line, i) => {
                  const [day, ...rest] = line.split(': ');
                  const isToday = i === new Date().getDay();
                  return (
                    <View key={i} style={[dt.hoursRow, isToday && dt.hoursRowToday]}>
                      <Text style={[dt.hoursDay, isToday && dt.hoursDayToday]}>{day}</Text>
                      <Text style={[dt.hoursTime, isToday && { color: colors.accent }]}>{rest.join(': ')}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            <Pressable style={dt.mainBtn} onPress={() => openDirections(cafe.lat, cafe.lon, cafe.name)}>
              <Text style={dt.mainBtnTxt}>{t('getDirections')}</Text>
            </Pressable>
            <Pressable style={[dt.secBtn, isFav && dt.secBtnRed]} onPress={onFav}>
              <Text style={[dt.secBtnTxt, isFav && { color: '#EF4444' }]}>
                {isFav ? t('removeFromFav') : t('saveToFav')}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function HomeScreen() {
  const { width: ww } = useWindowDimensions();
  const { colors, isDark, toggle } = useAppTheme();
  const { t, lang, setLang, isRTL } = useI18n();
  const s = makeStyles(colors);
  const dt = makeDtStyles(colors);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();
  const [currentCoords, setCurrentCoords] = useState({ lat: DEFAULT_LAT, lng: DEFAULT_LNG });
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>('Cafés');
  const [neighborhood, setNeighborhood] = useState<Neighborhood | null>(null);
  const [vibe, setVibe] = useState<Vibe | null>(null);
  const [filter, setFilter] = useState<Filter>('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Cafe | null>(null);
  const [city, setCity] = useState(DEFAULT_CITY);
  const [cityInput, setCityInput] = useState('');
  const [citySearching, setCitySearching] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);

  const loadCoords = useCallback(async (lat: number, lng: number, label: string, cat: Category = category, radiusM = 5000) => {
    setError(null); setCity(label); setCurrentCoords({ lat, lng });
    const { cafes: newCafes, nextPageToken: token } = await fetchCafes(lat, lng, cat, radiusM);
    setCafes(newCafes.sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0)));
    setNextPageToken(token);
  }, [category]);

  const loadDefault = useCallback(async () => {
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const [geo] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        await loadCoords(loc.coords.latitude, loc.coords.longitude, geo?.city || geo?.subregion || DEFAULT_CITY);
        return;
      }
    } catch {}
    try { await loadCoords(DEFAULT_LAT, DEFAULT_LNG, DEFAULT_CITY); }
    catch (e: any) { setError(e.message); }
  }, [loadCoords]);

  const switchCategory = useCallback(async (cat: Category) => {
    setCategory(cat);
    setFilter('All');
    setCafes([]);
    setLoading(true);
    const radius = neighborhood ? 1500 : 5000;
    try { await loadCoords(currentCoords.lat, currentCoords.lng, city, cat, radius); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [currentCoords, city, neighborhood, loadCoords]);

  const switchNeighborhood = useCallback(async (hood: Neighborhood | null) => {
    setNeighborhood(hood);
    setFilter('All');
    setCafes([]);
    setLoading(true);
    const lat = hood?.lat ?? currentCoords.lat;
    const lng = hood?.lng ?? currentCoords.lng;
    const label = hood ? `Berlin · ${hood.name}` : city.startsWith('Berlin · ') ? 'Berlin' : city;
    const radius = hood ? 1500 : 5000;
    try { await loadCoords(lat, lng, label, category, radius); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [currentCoords, city, category, loadCoords]);

  const loadMore = useCallback(async () => {
    if (!nextPageToken || loadingMore) return;
    setLoadingMore(true);
    try {
      const { cafes: more, nextPageToken: token } = await fetchCafesPage(currentCoords.lat, currentCoords.lng, category, nextPageToken);
      setCafes(prev => {
        const ids = new Set(prev.map(c => c.id));
        const unique = more.filter(c => !ids.has(c.id));
        return [...prev, ...unique].sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0));
      });
      setNextPageToken(token);
    } catch {}
    finally { setLoadingMore(false); }
  }, [nextPageToken, loadingMore, currentCoords, category]);

  const searchCity = useCallback(async () => {
    if (!cityInput.trim()) return;
    setCitySearching(true); setError(null);
    try {
      const { lat, lng } = await geocode(cityInput.trim());
      await loadCoords(lat, lng, cityInput.trim());
      setCityInput('');
    } catch (e: any) { setError(e.message); }
    finally { setCitySearching(false); }
  }, [cityInput, loadCoords]);

  useEffect(() => { loadDefault().finally(() => setLoading(false)); }, [loadDefault]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await loadDefault(); setRefreshing(false); }, [loadDefault]);

  const filtered = useMemo(() => {
    let list = cafes.filter(c => matchesFilter(c, filter, category));
    if (vibe) list = list.filter(c => matchesVibe(c, vibe));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.address?.toLowerCase().includes(q));
    }
    return list;
  }, [cafes, filter, vibe, search, category]);

  const cols = ww > 700 ? 3 : 2;
  const cardW = (ww - 40 - 12 * (cols - 1)) / cols;

  const rtlStyle = isRTL ? { direction: 'rtl' as const } : undefined;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        <View style={s.header}>
          <View style={s.headerTop}>
            <View>
              <Text style={s.headerLabel}>{t('roami')}</Text>
              <Text style={s.headerCity}>{city}</Text>
            </View>
            <View style={s.headerRight}>
              <Pressable onPress={() => setShowLangPicker(true)} style={s.themeBtn}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: colors.accentText, backgroundColor: colors.accent, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1, overflow: 'hidden' }}>
                  {lang.toUpperCase()}
                </Text>
              </Pressable>
              <Pressable onPress={toggle} style={s.themeBtn}>
                <Text style={{ fontSize: 16 }}>{isDark ? '☀️' : '🌙'}</Text>
              </Pressable>
            </View>
          </View>
          <Text style={s.headerSub}>{t('findSpot')}</Text>

          <View style={s.searchBar}>
            <Text style={s.searchIcon}>🔍</Text>
            <TextInput
              style={s.searchInput}
              placeholder={t('searchPlaces')}
              placeholderTextColor={colors.muted}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Text style={{ color: colors.muted }}>✕</Text>
              </Pressable>
            )}
          </View>

          <View style={s.cityRow}>
            <TextInput
              style={s.cityInput}
              placeholder={t('exploreCity')}
              placeholderTextColor={colors.muted}
              value={cityInput}
              onChangeText={setCityInput}
              onSubmitEditing={searchCity}
              returnKeyType="go"
            />
            <Pressable style={s.cityBtn} onPress={searchCity} disabled={citySearching}>
              {citySearching
                ? <ActivityIndicator color="#000" size="small" />
                : <Text style={s.cityBtnTxt}>{t('go')}</Text>}
            </Pressable>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.neighborhoods} contentContainerStyle={s.neighborhoodsC}>
          {NEIGHBORHOODS.map(hood => {
            const active = neighborhood?.name === hood.name;
            return (
              <Pressable
                key={hood.name}
                onPress={() => switchNeighborhood(active ? null : hood)}
                style={[s.hood, active && s.hoodActive]}
              >
                <Text style={s.hoodEmoji}>{hood.emoji}</Text>
                <Text style={[s.hoodTxt, active && s.hoodTxtActive]}>{hood.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.categories} contentContainerStyle={s.categoriesC}>
          {CATEGORIES.map(cat => {
            const active = category === cat;
            return (
              <Pressable key={cat} onPress={() => switchCategory(cat)} style={[s.catTab, active && s.catTabActive]}>
                <Text style={s.catIcon}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={[s.catLabel, active && s.catLabelActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.vibeRow} contentContainerStyle={s.vibeRowC}>
          {VIBES.map(v => {
            const active = vibe === v;
            return (
              <Pressable key={v} onPress={() => setVibe(active ? null : v)} style={[s.vibePill, active && s.vibePillActive]}>
                <Text style={s.vibeIcon}>{VIBE_ICONS[v]}</Text>
                <Text style={[s.vibeTxt, active && s.vibeTxtActive]}>{v}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filters} contentContainerStyle={s.filtersC}>
          {CATEGORY_FILTERS[category].map(f => {
            const active = filter === f;
            return (
              <Pressable key={f} onPress={() => setFilter(f)} style={[s.pill, active && s.pillActive]}>
                <Text style={{ fontSize: 12, opacity: active ? 1 : 0.5 }}>{CATEGORY_FILTER_ICONS[f] ?? '✦'}</Text>
                <Text style={[s.pillTxt, active && s.pillTxtActive]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading && (
          <View style={s.centered}>
            <ActivityIndicator color={colors.accent} size="large" />
            <Text style={s.loadTxt}>{t('discovering')} {category.toLowerCase()} {t('in')} {city}…</Text>
          </View>
        )}

        {!loading && error && (
          <View style={s.errBox}>
            <Text style={s.errTitle}>{t('couldntLoad')}</Text>
            <Text style={s.errText}>{error}</Text>
            <Pressable style={s.btn} onPress={onRefresh}><Text style={s.btnTxt}>{t('retry')}</Text></Pressable>
          </View>
        )}

        {!loading && !error && filtered.length > 0 && (
          <View style={s.results}>
            <View style={s.resHeader}>
              <Text style={s.resTitle}>{filter === 'All' ? `${t('nearby')} ${category.toLowerCase()}` : filter}</Text>
              <Text style={s.resCount}>{filtered.length}</Text>
            </View>
            <View style={s.grid}>
              {filtered.map(cafe => {
                const fav = isFavorite(cafeToFav(cafe).id);
                return (
                  <Pressable key={cafe.id} style={[s.card, { width: cardW }]} onPress={() => setSelected(cafe)}>
                    <View style={s.imgWrap}>
                      <Image source={{ uri: getImage(cafe, 400, 300, category) }} style={s.cardImg} contentFit="cover" transition={300} />
                      <View style={s.imgGrad} />
                      <Pressable style={s.cardFav} onPress={() => toggleFavorite(cafeToFav(cafe))} hitSlop={10}>
                        <Text style={{ fontSize: 14 }}>{fav ? '❤️' : '🤍'}</Text>
                      </Pressable>
                      {cafe.isOpen !== null && (
                        <View style={[s.openDot, { backgroundColor: cafe.isOpen ? colors.accent : '#EF4444' }]} />
                      )}
                      {cafe.rating && (
                        <View style={s.ratingBadge}>
                          <Text style={s.ratingBadgeTxt}>★ {cafe.rating.toFixed(1)}</Text>
                        </View>
                      )}
                    </View>
                    <View style={s.cardBody}>
                      <Text style={s.cardName} numberOfLines={1}>{cafe.name}</Text>
                      <View style={s.cardMeta}>
                        {cafe.neighborhood && <Text style={s.cardNh} numberOfLines={1}>{cafe.neighborhood}</Text>}
                        {cafe.distanceM != null && <Text style={s.cardDist}>{formatDist(cafe.distanceM)}</Text>}
                      </View>
                      {cafe.isOpen !== null && (
                        <Text style={[s.openLabel, { color: cafe.isOpen ? colors.accent : '#EF4444' }]}>
                          {cafe.isOpen ? t('openNow') : t('closed')}
                        </Text>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {!loading && !error && nextPageToken && filtered.length > 0 && filter === 'All' && !search && (
          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <Pressable style={s.loadMoreBtn} onPress={loadMore} disabled={loadingMore}>
              {loadingMore
                ? <ActivityIndicator color="#000" size="small" />
                : <Text style={s.loadMoreTxt}>{t('loadMore')}</Text>}
            </Pressable>
          </View>
        )}

        {!loading && !error && filtered.length === 0 && cafes.length > 0 && (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>{search ? `${t('noResults')} "${search}"` : t('noFilter')}</Text>
            <Pressable style={s.btn} onPress={() => { setFilter('All'); setSearch(''); }}>
              <Text style={s.btnTxt}>{t('clearFilters')}</Text>
            </Pressable>
          </View>
        )}

        {!loading && !error && cafes.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>{t('noPlaces')}</Text>
            <Text style={s.emptyText}>{t('tryCity')}</Text>
          </View>
        )}
      </ScrollView>

      {selected && (
        <Detail
          cafe={selected}
          onClose={() => setSelected(null)}
          isFav={isFavorite(cafeToFav(selected).id)}
          onFav={() => toggleFavorite(cafeToFav(selected))}
          dt={dt}
          colors={colors}
          t={t}
        />
      )}

      <Modal visible={showLangPicker} transparent animationType="fade" onRequestClose={() => setShowLangPicker(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }} onPress={() => setShowLangPicker(false)}>
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20, width: 260, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.txt, marginBottom: 14, textAlign: 'center' }}>🌍 Language</Text>
            {LANGS.map(l => (
              <Pressable
                key={l}
                onPress={() => { setLang(l); setShowLangPicker(false); }}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, backgroundColor: lang === l ? colors.accent + '18' : 'transparent' }}
              >
                <Text style={{ fontSize: 14, fontWeight: lang === l ? '700' : '400', color: lang === l ? colors.accent : colors.txt, flex: 1 }}>
                  {LANG_LABELS[l]}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>{l.toUpperCase()}</Text>
                {lang === l && <Text style={{ fontSize: 14, marginLeft: 8 }}>✓</Text>}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
