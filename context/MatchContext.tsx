import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Match, NewMatch } from '../types/match';
import { useAuth } from './AuthContext';

interface MatchContextValue {
  matches: Match[];
  loading: boolean;
  error: string | null;
  refreshMatches: () => Promise<void>;
  createMatch: (payload: NewMatch) => Promise<{ error: string | null }>;
  updateMatch: (id: number, patch: Partial<NewMatch>) => Promise<{ error: string | null }>;
  deleteMatch: (id: number) => Promise<{ error: string | null }>;
}

const MatchContext = createContext<MatchContextValue | undefined>(undefined);

export function MatchProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshMatches = useCallback(async () => {
    if (!session || !isSupabaseConfigured) {
      setMatches([]);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchErr } = await supabase
      .from('matches')
      .select('*')
      .order('id', { ascending: true });

    if (fetchErr) {
      setError(fetchErr.message);
    } else {
      setMatches((data as Match[]) || []);
    }
    setLoading(false);
  }, [session]);

  useEffect(() => {
    if (session) {
      refreshMatches();
    } else {
      setMatches([]);
    }
  }, [session, refreshMatches]);

  const createMatch = async (payload: NewMatch): Promise<{ error: string | null }> => {
    if (!session) return { error: 'Akses ditolak: silakan login terlebih dahulu.' };

    const { data, error: insertErr } = await supabase
      .from('matches')
      .insert({ ...payload, created_by: session.user.id })
      .select()
      .single();

    if (insertErr) return { error: insertErr.message };
    if (data) {
      setMatches((prev) => [...prev, data as Match]);
    }
    return { error: null };
  };

  const updateMatch = async (
    id: number,
    patch: Partial<NewMatch>
  ): Promise<{ error: string | null }> => {
    if (!session) return { error: 'Akses ditolak: silakan login terlebih dahulu.' };

    const { data, error: updErr } = await supabase
      .from('matches')
      .update(patch)
      .eq('id', id)
      .select()
      .single();

    if (updErr) return { error: updErr.message };
    if (data) {
      setMatches((prev) => prev.map((m) => (m.id === id ? (data as Match) : m)));
    }
    return { error: null };
  };

  const deleteMatch = async (id: number): Promise<{ error: string | null }> => {
    if (!session) return { error: 'Akses ditolak: silakan login terlebih dahulu.' };

    const { error: delErr } = await supabase.from('matches').delete().eq('id', id);
    if (delErr) return { error: delErr.message };

    setMatches((prev) => prev.filter((m) => m.id !== id));
    return { error: null };
  };

  return (
    <MatchContext.Provider
      value={{
        matches,
        loading,
        error,
        refreshMatches,
        createMatch,
        updateMatch,
        deleteMatch,
      }}
    >
      {children}
    </MatchContext.Provider>
  );
}

export function useMatches(): MatchContextValue {
  const ctx = useContext(MatchContext);
  if (!ctx) {
    throw new Error('useMatches must be used inside MatchProvider');
  }
  return ctx;
}
