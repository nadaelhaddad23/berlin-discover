import { View, Text, SafeAreaView, ScrollView, Pressable, Linking, Platform, StatusBar } from 'react-native';
import { useFavorites, type SavedCafe } from '@/hooks/use-favorites';
import { useAuth } from '@/hooks/use-auth';
import { useAppTheme } from '@/hooks/use-theme';
import { useI18n } from '@/lib/i18n';
import { makeFavStyles } from './explore.styles';

function openDirections(lat: number, lon: number, name: string) {
  const label = encodeURIComponent(name);
  const url = Platform.OS === 'ios' ? `maps://?q=${label}&ll=${lat},${lon}` : `geo:${lat},${lon}?q=${label}`;
  Linking.openURL(url).catch(() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`));
}

function FavCard({ cafe, onRemove, s, t }: { cafe: SavedCafe; onRemove: () => void; s: ReturnType<typeof makeFavStyles>; t: (k: any) => string }) {
  const badges: string[] = [];
  if (cafe.wifi) badges.push('WiFi');
  if (cafe.outdoor) badges.push('Terrace');
  if (cafe.wheelchair) badges.push('Accessible');
  if (cafe.pet_friendly) badges.push('Dogs OK');
  if (cafe.cuisine) badges.push(cafe.cuisine.charAt(0).toUpperCase() + cafe.cuisine.slice(1));

  return (
    <View style={s.card}>
      <View style={s.imgWrap}>
        <View style={s.cardImg} />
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
            <Text style={s.dirTxt}>{t('directions')}</Text>
          </Pressable>
          {cafe.website && (
            <Pressable style={s.webBtn} onPress={() => Linking.openURL(cafe.website!)}>
              <Text style={s.webTxt}>{t('website')}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

export default function FavoritesScreen() {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const s = makeFavStyles(colors);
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
              <Text style={s.headerLabel}>{t('saved')}</Text>
              <Text style={s.title}>{t('favorites')}</Text>
            </View>
            {user && (
              <Pressable onPress={signOut} style={s.signOutBtn}>
                <Text style={s.signOutTxt}>{t('signOut')}</Text>
              </Pressable>
            )}
          </View>
          <Text style={s.subtitle}>
            {favorites.length} {favorites.length !== 1 ? t('placesSaved') : t('placeSaved')}
          </Text>
        </View>

        {favorites.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>☕</Text>
            <Text style={s.emptyTitle}>{t('nothingSaved')}</Text>
            <Text style={s.emptyText}>{t('tapHeart')}</Text>
          </View>
        )}

        {favorites.map(cafe => (
          <FavCard
            key={cafe.cafe_id}
            cafe={cafe}
            s={s}
            t={t}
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
