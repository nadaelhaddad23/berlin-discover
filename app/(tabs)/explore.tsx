import { View, Text, StyleSheet, SafeAreaView, ScrollView, Pressable, Linking, Platform, StatusBar } from 'react-native';
import { Image } from 'expo-image';
import { useFavorites, type SavedCafe } from '@/hooks/use-favorites';
import { useAuth } from '@/hooks/use-auth';

const BG = '#0C0C0C';
const SURFACE = '#161616';
const CARD_BG = '#1A1A1A';
const ACCENT = '#C8F05A';
const TXT = '#F0F0F0';
const MUTED = '#555';
const BORDER = '#2A2A2A';

function cafeImage(id: number, w = 400, h = 300) {
  return `https://loremflickr.com/${w}/${h}/coffee,cafe,coffeeshop?lock=${id}`;
}

function openDirections(lat: number, lon: number, name: string) {
  const label = encodeURIComponent(name);
  const url = Platform.OS === 'ios' ? `maps://?q=${label}&ll=${lat},${lon}` : `geo:${lat},${lon}?q=${label}`;
  Linking.openURL(url).catch(() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`));
}

function FavCard({ cafe, onRemove }: { cafe: SavedCafe; onRemove: () => void }) {
  const badges: string[] = [];
  if (cafe.wifi) badges.push('WiFi');
  if (cafe.outdoor) badges.push('Terrace');
  if (cafe.wheelchair) badges.push('Accessible');
  if (cafe.pet_friendly) badges.push('Dogs OK');
  if (cafe.cuisine) badges.push(cafe.cuisine.charAt(0).toUpperCase() + cafe.cuisine.slice(1));

  return (
    <View style={s.card}>
      <View style={s.imgWrap}>
        <Image source={{ uri: cafeImage(cafe.cafe_id) }} style={s.cardImg} contentFit="cover" transition={300} />
        <View style={s.imgGrad} />
        <Pressable onPress={onRemove} style={s.removeFav} hitSlop={8}>
          <Text style={{ fontSize: 14 }}>❤️</Text>
        </Pressable>
        <View style={s.imgBottom}>
          <Text style={s.cardName} numberOfLines={1}>{cafe.name}</Text>
          {(cafe.neighborhood || cafe.address) && (
            <Text style={s.cardLoc} numberOfLines={1}>📍 {cafe.neighborhood || cafe.address}</Text>
          )}
        </View>
      </View>

      <View style={s.cardBody}>
        {cafe.opening_hours && <Text style={s.cardHours} numberOfLines={1}>🕐 {cafe.opening_hours}</Text>}

        {badges.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }} contentContainerStyle={{ gap: 6 }}>
            {badges.map(b => <View key={b} style={s.badge}><Text style={s.badgeTxt}>{b}</Text></View>)}
          </ScrollView>
        )}

        <View style={s.actions}>
          <Pressable style={s.dirBtn} onPress={() => openDirections(cafe.lat, cafe.lon, cafe.name)}>
            <Text style={s.dirTxt}>Directions</Text>
          </Pressable>
          {cafe.website && (
            <Pressable style={s.webBtn} onPress={() => Linking.openURL(cafe.website!)}>
              <Text style={s.webTxt}>Website</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

export default function FavoritesScreen() {
  const { favorites, loading, toggleFavorite } = useFavorites();
  const { user, signOut } = useAuth();

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.centered}><Text style={s.loadTxt}>Loading…</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={s.headerRow}>
            <View>
              <Text style={s.headerLabel}>SAVED</Text>
              <Text style={s.title}>Favorites</Text>
            </View>
            {user && (
              <Pressable onPress={signOut} style={s.signOutBtn}>
                <Text style={s.signOutTxt}>Sign out</Text>
              </Pressable>
            )}
          </View>
          <Text style={s.subtitle}>{favorites.length} café{favorites.length !== 1 ? 's' : ''} saved</Text>
          {user && <Text style={s.userEmail}>{user.email}</Text>}
        </View>

        {favorites.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>☕</Text>
            <Text style={s.emptyTitle}>Nothing saved yet</Text>
            <Text style={s.emptyText}>Tap the heart on any café to save it here</Text>
          </View>
        )}

        {favorites.map(cafe => (
          <FavCard
            key={cafe.cafe_id}
            cafe={cafe}
            onRemove={() => toggleFavorite({
              id: cafe.cafe_id, name: cafe.name, address: cafe.address,
              neighborhood: cafe.neighborhood, lat: cafe.lat, lon: cafe.lon,
              opening_hours: cafe.opening_hours, wifi: cafe.wifi, outdoor: cafe.outdoor,
              wheelchair: cafe.wheelchair, pet_friendly: cafe.pet_friendly,
              website: cafe.website, phone: cafe.phone, cuisine: cafe.cuisine,
            })}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  content: { paddingBottom: 50 },
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLabel: { fontSize: 10, fontWeight: '800', color: ACCENT, letterSpacing: 3 },
  title: { fontSize: 32, fontWeight: '800', color: TXT, letterSpacing: -1, marginTop: 2 },
  subtitle: { fontSize: 13, color: MUTED, marginTop: 6 },
  userEmail: { fontSize: 11, color: '#333', marginTop: 2 },
  signOutBtn: { backgroundColor: '#1A0A0A', borderRadius: 50, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#3A1A1A' },
  signOutTxt: { fontSize: 11, fontWeight: '700', color: '#EF4444' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadTxt: { color: MUTED, fontSize: 14 },
  empty: { margin: 20, padding: 40, backgroundColor: SURFACE, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  emptyIcon: { fontSize: 44, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: TXT, marginBottom: 6 },
  emptyText: { fontSize: 13, color: MUTED, textAlign: 'center', lineHeight: 20 },

  card: { marginHorizontal: 20, marginBottom: 16, backgroundColor: CARD_BG, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: BORDER },
  imgWrap: { position: 'relative' },
  cardImg: { width: '100%', height: 200, backgroundColor: SURFACE },
  imgGrad: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, backgroundColor: 'rgba(12,12,12,0.75)' },
  removeFav: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 50, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  imgBottom: { position: 'absolute', bottom: 14, left: 16, right: 16 },
  cardName: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.4 },
  cardLoc: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  cardBody: { padding: 16 },
  cardHours: { fontSize: 12, color: MUTED, marginBottom: 10 },
  badge: { backgroundColor: SURFACE, borderRadius: 50, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: BORDER },
  badgeTxt: { fontSize: 11, color: TXT, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 10 },
  dirBtn: { backgroundColor: ACCENT, borderRadius: 12, paddingVertical: 12, flex: 1, alignItems: 'center' },
  dirTxt: { color: '#000', fontSize: 13, fontWeight: '800' },
  webBtn: { backgroundColor: SURFACE, borderRadius: 12, paddingVertical: 12, flex: 1, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  webTxt: { color: TXT, fontSize: 13, fontWeight: '600' },
});
