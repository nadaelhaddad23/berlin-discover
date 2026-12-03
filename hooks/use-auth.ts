import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

type AuthState = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const defaultState: AuthState = {
  session: null,
  user: null,
  loading: true,
  signUp: async () => null,
  signIn: async () => null,
  signOut: async () => {},
};

export const AuthContext = createContext<AuthState>(defaultState);

export function useAuth() {
  return useContext(AuthContext);
}

const MOCK_USER = { id: 'dev', email: 'dev@roami.app' } as unknown as User;

export function useAuthProvider(): AuthState {
  return {
    session: null,
    user: MOCK_USER,
    loading: false,
    signUp: async () => null,
    signIn: async () => null,
    signOut: async () => {},
  };
}
