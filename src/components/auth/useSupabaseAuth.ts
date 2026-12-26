"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { syncLocalMaterialsToSupabase } from "@/lib/learning-plan";
import { syncLocalProgressToSupabase } from "@/lib/progress-sync";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";
import { SupabaseProgressRepository } from "@/lib/repositories/supabase-progress-repo";
import type { ProgressRepository } from "@/lib/repositories/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseDataSourceEnabled } from "@/lib/supabase/config";
import { syncLocalVerificationsToSupabase } from "@/lib/verification-store";

interface UseSupabaseAuthState {
  authEnabled: boolean;
  loading: boolean;
  user: User | null;
  progressRepo: ProgressRepository;
  syncMessage: string | null;
  signOut: () => Promise<void>;
}

const fallbackLocalRepo = new LocalProgressRepository();

export function useSupabaseAuth(): UseSupabaseAuthState {
  const authEnabled = isSupabaseDataSourceEnabled();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(authEnabled);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const syncedUserRef = useRef<string | null>(null);

  const supabase = useMemo(() => {
    if (!authEnabled) return null;
    try {
      return createSupabaseBrowserClient();
    } catch {
      return null;
    }
  }, [authEnabled]);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;

    const handleUserChange = async (nextUser: User | null) => {
      if (!active) return;
      setUser(nextUser);
      setLoading(false);

      if (nextUser && syncedUserRef.current !== nextUser.id) {
        syncedUserRef.current = nextUser.id;
        try {
          const remoteRepo = new SupabaseProgressRepository(
            supabase,
            nextUser.id
          );
          const [{ syncedAnalysesCount, syncedProgressCount }, syncedMaterials, syncedVerifications] =
            await Promise.all([
              syncLocalProgressToSupabase({
                localRepo: fallbackLocalRepo,
                remoteRepo,
              }),
              syncLocalMaterialsToSupabase(nextUser.id),
              syncLocalVerificationsToSupabase(nextUser.id),
            ]);
          if (
            active &&
            (syncedAnalysesCount > 0 ||
              syncedProgressCount > 0 ||
              syncedMaterials > 0 ||
              syncedVerifications > 0)
          ) {
            const parts: string[] = [];
            if (syncedAnalysesCount > 0)
              parts.push(`${syncedAnalysesCount} program belajar`);
            if (syncedProgressCount > 0)
              parts.push(`${syncedProgressCount} progres`);
            if (syncedMaterials > 0)
              parts.push(`${syncedMaterials} materi selesai`);
            if (syncedVerifications > 0)
              parts.push(`${syncedVerifications} hasil kuis`);
            setSyncMessage(
              `Sinkronisasi selesai: ${parts.join(", ")} digabung ke akunmu.`
            );
          }
        } catch {
          if (active) {
            setSyncMessage(
              "Belum bisa menggabungkan data lokal ke akun saat ini. Data di browser perangkat ini tetap aman."
            );
          }
        }
      }
      if (!nextUser) {
        syncedUserRef.current = null;
        setSyncMessage(null);
      }
    };

    void supabase.auth.getUser().then(({ data }) => {
      void handleUserChange(data.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        void handleUserChange(session?.user ?? null);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  const progressRepo = useMemo<ProgressRepository>(() => {
    if (supabase && user) {
      return new SupabaseProgressRepository(supabase, user.id);
    }
    return fallbackLocalRepo;
  }, [supabase, user]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSyncMessage(null);
  }, [supabase]);

  return {
    authEnabled: Boolean(supabase),
    loading: Boolean(supabase) && loading,
    user,
    progressRepo,
    syncMessage,
    signOut,
  };
}
