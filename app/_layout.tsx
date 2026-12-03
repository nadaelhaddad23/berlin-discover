import { useState, useCallback } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import 'react-native-reanimated';

import { AuthContext, useAuthProvider } from '@/hooks/use-auth';
import { ThemeProvider } from '@/hooks/use-theme';
import { FavoritesContext, useFavoritesProvider } from '@/hooks/use-favorites';
import { I18nContext, type Lang, getTranslation } from '@/lib/i18n';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const auth = useAuthProvider();
  const favs = useFavoritesProvider();
  const [lang, setLangState] = useState<Lang>('en');

  const t = useCallback(getTranslation(lang), [lang]);
  const setLang = useCallback((l: Lang) => setLangState(l), []);

  return (
    <ThemeProvider>
      <AuthContext.Provider value={auth}>
        <FavoritesContext.Provider value={favs}>
          <I18nContext.Provider value={{ lang, setLang, t, isRTL: lang === 'ar' }}>
            <NavThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              </Stack>
              <StatusBar style="auto" />
            </NavThemeProvider>
          </I18nContext.Provider>
        </FavoritesContext.Provider>
      </AuthContext.Provider>
    </ThemeProvider>
  );
}
