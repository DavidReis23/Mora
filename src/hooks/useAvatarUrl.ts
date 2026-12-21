"use client";

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { AVATAR_URL_TTL, getAvatarUrl } from "@/lib/profile";

const REFRESH_INTERVAL = (AVATAR_URL_TTL - 60) * 1000;
const RETRY_INTERVAL = 60_000;

type AvatarResult = {
  path: string;
  url: string | null;
};

export function useAvatarUrl(
  supabase: SupabaseClient,
  avatarPath: string | null,
): string | null {
  const [result, setResult] = useState<AvatarResult | null>(null);

  useEffect(() => {
    if (!avatarPath) return;

    const path = avatarPath;

    let active = true;
    let pending = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let nextRefreshAt = 0;

    function schedule(delay: number) {
      clearTimeout(timer);

      nextRefreshAt = Date.now() + delay;

      timer = setTimeout(() => void loadAvatar(), delay);
    }

    async function loadAvatar() {
      if (!active || pending) return;

      pending = true;

      try {
        const url = await getAvatarUrl(supabase, path);

        if (!active) return;

        setResult({ path, url });

        schedule(REFRESH_INTERVAL);
      } catch {
        if (!active) return;

        setResult({ path, url: null });

        schedule(RETRY_INTERVAL);
      } finally {
        pending = false;
      }
    }

    function handleVisibilityChange() {
      if (
        document.visibilityState === "visible" &&
        Date.now() >= nextRefreshAt
      ) {
        void loadAvatar();
      }
    }

    void loadAvatar();

    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.addEventListener("focus", handleVisibilityChange);

    return () => {
      active = false;

      clearTimeout(timer);

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      window.removeEventListener("focus", handleVisibilityChange);
    };
  }, [supabase, avatarPath]);

  return avatarPath && result?.path === avatarPath ? result.url : null;
}
