"use client";

import { useSyncExternalStore } from "react";

import { createClient } from "@/lib/supabase/client";

type State = {
  status: "loading" | "guest" | "ready" | "error";
  ids: readonly string[];
  pending: readonly string[];
};

const initial: State = {
  status: "loading",
  ids: [],
  pending: [],
};

const listeners = new Set<() => void>();

let state = initial;
let userId: string | null = null;
let version = 0;
let disconnect: (() => void) | undefined;

function publish(next: State) {
  state = next;

  listeners.forEach((notify) => notify());
}

async function loadFavorites() {
  const account = userId;

  if (!account) return;

  const request = ++version;

  publish(initial);

  try {
    const { data, error } = await createClient()
      .from("favorites")
      .select("property_id")
      .eq("user_id", account)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (request !== version) return;

    publish({
      status: "ready",
      ids: data.map((row) => String(row.property_id)),
      pending: [],
    });
  } catch {
    if (request === version) {
      publish({
        ...initial,
        status: "error",
      });
    }
  }
}

function connect() {
  let active = true;

  let timer: ReturnType<typeof setTimeout> | undefined;

  const { data } = createClient().auth.onAuthStateChange((_event, session) => {
    if (!active) return;

    const account = session?.user.id ?? null;

    if (account === userId && (account || state.status === "guest")) {
      return;
    }

    clearTimeout(timer);

    version++;
    userId = account;

    if (!account) {
      publish({
        ...initial,
        status: "guest",
      });

      return;
    }

    publish(initial);

    timer = setTimeout(loadFavorites, 0);
  });

  return () => {
    active = false;

    clearTimeout(timer);

    data.subscription.unsubscribe();

    version++;
    userId = null;
    state = initial;
  };
}

function subscribe(notify: () => void) {
  listeners.add(notify);

  if (listeners.size === 1) {
    disconnect = connect();
  }

  return () => {
    listeners.delete(notify);

    if (!listeners.size) {
      disconnect?.();
      disconnect = undefined;
    }
  };
}

async function toggleFavorite(id: string) {
  const account = userId;

  if (!account || state.status !== "ready" || state.pending.includes(id)) {
    return;
  }

  const request = version;
  const remove = state.ids.includes(id);

  publish({
    ...state,
    pending: [...state.pending, id],
  });

  try {
    const table = createClient().from("favorites");

    const { error } = remove
      ? await table.delete().eq("user_id", account).eq("property_id", id)
      : await table.insert({
          property_id: id,
        });

    if (request !== version) return;

    if (error && (remove || error.code !== "23505")) {
      throw error;
    }

    const ids = remove
      ? state.ids.filter((item) => item !== id)
      : [id, ...state.ids];

    publish({
      ...state,
      ids,
    });
  } catch {
    if (request === version) {
      window.alert("Não foi possível atualizar os favoritos. Tente novamente.");
    }
  } finally {
    if (request === version) {
      publish({
        ...state,
        pending: state.pending.filter((item) => item !== id),
      });
    }
  }
}

export function useFavorites() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  );

  return {
    ...snapshot,
    toggleFavorite,
    reload: loadFavorites,
  };
}
