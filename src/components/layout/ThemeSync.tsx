"use client";

import { useEffect } from "react";

import { darkQuery, getTheme, subscribeTheme } from "@/lib/theme";

export default function ThemeSync() {
  useEffect(() => {
    const system = window.matchMedia(darkQuery);

    function applyTheme() {
      const choice = getTheme();

      const automatic = system.matches ? "dark" : "light";

      document.documentElement.dataset.theme =
        choice === "system" ? automatic : choice;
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
