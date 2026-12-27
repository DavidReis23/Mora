"use client";

import { useEffect, useRef, useState } from "react";

import { createClient } from "@/lib/supabase/client";

import {
  getHistoryKey,
  getPropertyHistory,
  registerPropertyView,
  removePropertyHistory,
  clearPropertyHistory,
  type PropertyHistoryItem,
} from "@/lib/properties/propertyHistory";

type HistoryStatus = "loading" | "guest" | "ready" | "error";

type HistoryState = {
  status: HistoryStatus;
  items: PropertyHistoryItem[];
};

const initialState: HistoryState = {
  status: "loading",
  items: [],
};

export function usePropertyHistory(propertyId?: string) {
  const accountRef = useRef<string | null>(null);

  const [state, setState] = useState<HistoryState>(initialState);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();

    let active = true;
    let recordedFor: string | null = null;

    function loadHistory(userId: string) {
      try {
        setState({
          status: "ready",
          items: getPropertyHistory(userId),
        });

        setError("");
      } catch {
        setState({
          status: "error",
          items: [],
        });

        setError("Não foi possível carregar o histórico.");
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const user = session?.user;

      const isClient = user?.user_metadata?.account_type === "cliente";

      const account = user && isClient ? user.id : null;

      if (accountRef.current !== account) {
        recordedFor = null;
      }

      accountRef.current = account;

      if (!account) {
        setState({
          status: "guest",
          items: [],
        });

        setError("");
        return;
      }

      if (propertyId && recordedFor !== account) {
        try {
          const items = registerPropertyView(account, propertyId);

          recordedFor = account;

          setState({
            status: "ready",
            items,
          });

          setError("");
        } catch {
          setState({
            status: "error",
            items: [],
          });

          setError("Não foi possível registrar a visualização.");
        }

        return;
      }

      loadHistory(account);
    });

    function handleStorage(event: StorageEvent) {
      const account = accountRef.current;

      if (!active || !account) return;

      if (event.key === getHistoryKey(account) || event.key === null) {
        loadHistory(account);
      }
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      active = false;
      accountRef.current = null;

      subscription.unsubscribe();

      window.removeEventListener("storage", handleStorage);
    };
  }, [propertyId]);

  function reload() {
    const account = accountRef.current;

    if (!account) return;

    try {
      setState({
        status: "ready",
        items: getPropertyHistory(account),
      });

      setError("");
    } catch {
      setError("Não foi possível carregar o histórico.");
    }
  }

  function remove(propertyId: string) {
    const account = accountRef.current;

    if (!account || state.status !== "ready") return;

    try {
      const items = removePropertyHistory(account, propertyId);

      setState({
        status: "ready",
        items,
      });

      setError("");
    } catch {
      setError("Não foi possível remover este imóvel.");
    }
  }

  function clear() {
    const account = accountRef.current;

    if (!account || state.status !== "ready") return;

    try {
      clearPropertyHistory(account);

      setState({
        status: "ready",
        items: [],
      });

      setError("");
    } catch {
      setError("Não foi possível limpar o histórico.");
    }
  }

  return {
    ...state,
    error,
    remove,
    clear,
    reload,
  };
}
