export type Theme = "light" | "dark" | "system";

const key = "mora-theme";
const eventName = "mora-theme-change";

export const darkQuery = "(prefers-color-scheme: dark)";

export const themeScript = `(() => {
  let saved;

  try {
    saved = localStorage.getItem("${key}");
  } catch {}

  document.documentElement.dataset.theme =
    saved === "dark" || saved === "light"
      ? saved
      : matchMedia("${darkQuery}").matches
        ? "dark"
        : "light";
})();`;

let temporaryTheme: Theme | undefined;

export function getTheme(): Theme {
  if (temporaryTheme) return temporaryTheme;

  try {
    const saved = localStorage.getItem(key);

    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {}

  return "system";
}

export function subscribeTheme(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      temporaryTheme = undefined;
      callback();
    }
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(eventName, callback);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(eventName, callback);
  };
}

export function changeTheme(value: Theme) {
  try {
    localStorage.setItem(key, value);
    temporaryTheme = undefined;
  } catch {
    temporaryTheme = value;
  }

  window.dispatchEvent(new Event(eventName));
}
