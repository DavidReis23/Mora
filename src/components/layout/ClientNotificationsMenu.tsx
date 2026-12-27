"use client";

import { useEffect, useRef } from "react";

import Link from "next/link";

import { Bell, CheckCheck, ArrowRight } from "lucide-react";

import NotificationList from "@/components/client/notifications/NotificationList";

import { useNotifications } from "@/hooks/useNotifications";

import styles from "./ClientNotificationsMenu.module.css";

export default function ClientNotificationsMenu() {
  const menuRef = useRef<HTMLDetailsElement>(null);

  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  useEffect(() => {
    function handleOutside(event: Event) {
      const menu = menuRef.current;

      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      ) {
        menu.open = false;
      }
    }

    function handleEscape(event: KeyboardEvent) {
      const menu = menuRef.current;

      if (event.key !== "Escape" || !menu?.open) {
        return;
      }

      menu.open = false;
      menu.querySelector("summary")?.focus();
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function closeMenu() {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  }

  const recentNotifications = notifications.slice(0, 5);

  return (
    <details className={styles.wrapper} ref={menuRef}>
      <summary
        className={styles.trigger}
        aria-label={
          unreadCount
            ? `Notificações: ${unreadCount} não lidas`
            : "Notificações"
        }
        title="Notificações"
      >
        <Bell size={22} aria-hidden="true" />

        {unreadCount > 0 && (
          <span className={styles.badge} aria-hidden="true">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </summary>

      <section className={styles.dropdown} aria-label="Notificações recentes">
        <header className={styles.header}>
          <div>
            <h2>Notificações</h2>

            <span>
              {unreadCount === 0
                ? "Nenhuma notificação não lida"
                : unreadCount === 1
                  ? "1 não lida"
                  : `${unreadCount} não lidas`}
            </span>
          </div>

          <button
            type="button"
            className={styles.markAllButton}
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            aria-label="Marcar todas como lidas"
            title="Marcar todas como lidas"
          >
            <CheckCheck size={20} aria-hidden="true" />
          </button>
        </header>

        <p className={styles.demoNotice}>Notificações de demonstração</p>

        <div className={styles.notificationList}>
          <NotificationList
            notifications={recentNotifications}
            onRead={markAsRead}
            onNavigate={closeMenu}
          />
        </div>

        <footer className={styles.footer}>
          <Link
            href="/cliente/notificacoes"
            className={styles.viewAll}
            onClick={closeMenu}
          >
            Ver todas as notificações
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </footer>
      </section>
    </details>
  );
}
