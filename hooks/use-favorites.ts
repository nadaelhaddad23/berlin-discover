import { createContext, useContext, useState, useCallback } from 'react';

export type SavedCafe = {
  id: number;
  cafe_id: number;
  name: string;
  address: string | null;
  neighborhood: string | null;
  lat: number;
  lon: number;
  opening_hours: string | null;
  wifi: boolean;
  outdoor: boolean;
  wheelchair: boolean;
  pet_friendly: boolean;
  website: string | null;
  phone: string | null;
  cuisine: string | null;
  created_at: string;
};

export type CafeFavInput = {
  id: number;
  name: string;
  address: string | null;
  neighborhood: string | null;
  lat: number;
  lon: number;
  opening_hours: string | null;
  wifi: boolean;
  outdoor: boolean;
  wheelchair: boolean;
  pet_friendly: boolean;
  website: string | null;
  phone: string | null;
  cuisine: string | null;
};

type FavoritesState = {
  favorites: SavedCafe[];
  loading: boolean;
  isFavorite: (cafeId: number) => boolean;
  toggleFavorite: (cafe: CafeFavInput) => Promise<void>;
  refresh: () => Promise<void>;
};

const FavoritesContext = createContext<FavoritesState>({
  favorites: [],
  loading: false,
  isFavorite: () => false,
  toggleFavorite: async () => {},
  refresh: async () => {},
});

export function useFavoritesProvider(): FavoritesState {
  const [favorites, setFavorites] = useState<SavedCafe[]>([]);
  const [favIds, setFavIds] = useState<Set<number>>(new Set());

  const addFavorite = useCallback(async (cafe: CafeFavInput) => {
    const row: SavedCafe = { ...cafe, cafe_id: cafe.id, created_at: new Date().toISOString() };
    setFavorites(prev => [row, ...prev.filter(f => f.cafe_id !== cafe.id)]);
    setFavIds(prev => new Set([...prev, cafe.id]));
  }, []);

  const removeFavorite = useCallback(async (cafeId: number) => {
    setFavorites(prev => prev.filter(f => f.cafe_id !== cafeId));
    setFavIds(prev => { const s = new Set(prev); s.delete(cafeId); return s; });
  }, []);

  const isFavorite = useCallback((cafeId: number) => favIds.has(cafeId), [favIds]);

  const toggleFavorite = useCallback(async (cafe: CafeFavInput) => {
    if (favIds.has(cafe.id)) {
      await removeFavorite(cafe.id);
    } else {
      await addFavorite(cafe);
    }
  }, [favIds, addFavorite, removeFavorite]);

  const refresh = useCallback(async () => {
    setFavorites([]);
    setFavIds(new Set());
  }, []);

  return { favorites, loading: false, isFavorite, toggleFavorite, refresh };
}

export { FavoritesContext };

export function useFavorites() {
  return useContext(FavoritesContext);
}
