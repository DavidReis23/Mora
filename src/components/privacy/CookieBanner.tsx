"use client";

import { useSyncExternalStore } from "react";

import { LegalLink } from "@/components/legal/LegalNavigation";

import { Cookie } from "lucide-react";

import styles from "./CookieBanner.module.css";

const STORAGE_KEY = "mora-cookie-notice";

const STORAGE_VALUE = "acknowledged";

const CHANGE_EVENT = "mora-cookie-notice-change";

let temporaryVisibility: boolean | undefined;

function getSnapshot() {
  if (typeof window === "undefined") {
    return false;
  }

  if (temporaryVisibility !== undefined) {
    return temporaryVisibility;
  }

  try {
    return localStorage.getItem(STORAGE_KEY) !== STORAGE_VALUE;
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return false;
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      temporaryVisibility = undefined;

      callback();
    }
  }

  window.addEventListener("storage", handleStorage);

  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);

    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function notifyChange() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function openCookieNotice() {
  temporaryVisibility = true;

  notifyChange();
}

function acknowledgeNotice() {
  try {
    localStorage.setItem(STORAGE_KEY, STORAGE_VALUE);

    temporaryVisibility = undefined;
  } catch {
    temporaryVisibility = false;
  }

  notifyChange();
}

export function CookieNoticeButton() {
  return (
    <button type="button" onClick={openCookieNotice}>
      Aviso de cookies
    </button>
  );
}

export default function CookieBanner() {
  const visible = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <section
      className={styles.banner}
      data-visible={visible}
      aria-labelledby="cookie-banner-title"
      aria-hidden={!visible}
      inert={!visible}
    >
      <span className={styles.icon}>
        <Cookie size={26} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <div className={styles.content}>
        <h2 id="cookie-banner-title">Sua privacidade importa</h2>

        <p>
          Utilizamos cookies e armazenamento local para garantir o funcionamento
          da plataforma e preservar suas preferências.
        </p>

        <LegalLink href="/cookies" className={styles.policyLink}>
          Conheça nossa Política de Cookies
        </LegalLink>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.acceptButton}
          onClick={acknowledgeNotice}
        >
          Entendi
        </button>
      </div>
    </section>
  );
}
