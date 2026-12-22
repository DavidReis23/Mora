"use client";

import { useEffect } from "react";

import { darkQuery, getResolvedTheme, subscribeTheme } from "@/lib/theme";

export default function ThemeSync() {
  useEffect(() => {
    const system = window.matchMedia(darkQuery);

    function applyTheme() {
      document.documentElement.dataset.theme = getResolvedTheme(system.matches);
    }

    applyTheme();

    const unsubscribe = subscribeTheme(applyTheme);

    system.addEventListener("change", applyTheme);
    window.addEventListener("pageshow", applyTheme);

    return () => {
      unsubscribe();

      system.removeEventListener("change", applyTheme);
      window.removeEventListener("pageshow", applyTheme);
    };
  }, []);

  return null;
}
