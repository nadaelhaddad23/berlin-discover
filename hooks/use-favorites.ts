import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';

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

export function useFavorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<SavedCafe[]>([]);
  const [favIds, setFavIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setFavorites([]);
    setFavIds(new Set());
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addFavorite = useCallback(
    async (cafe: CafeFavInput) => {
      const row: SavedCafe = { ...cafe, cafe_id: cafe.id, created_at: new Date().toISOString() };
      setFavorites(prev => [row, ...prev.filter(f => f.cafe_id !== cafe.id)]);
      setFavIds(prev => new Set([...prev, cafe.id]));
    },
    []
  );

  const removeFavorite = useCallback(
    async (cafeId: number) => {
      setFavorites(prev => prev.filter(f => f.cafe_id !== cafeId));
      setFavIds(prev => { const s = new Set(prev); s.delete(cafeId); return s; });
    },
    []
  );

  const isFavorite = useCallback((cafeId: number) => favIds.has(cafeId), [favIds]);

  const toggleFavorite = useCallback(
    async (cafe: CafeFavInput) => {
      if (favIds.has(cafe.id)) {
        await removeFavorite(cafe.id);
      } else {
        await addFavorite(cafe);
      }
    },
    [favIds, addFavorite, removeFavorite]
  );

  return { favorites, loading, isFavorite, toggleFavorite, refresh };
}
