"use client";

import { useState } from "react";

import { CheckCheck } from "lucide-react";

import NotificationList from "@/components/client/notifications/NotificationList";

import { useNotifications } from "@/hooks/useNotifications";

import styles from "./page.module.css";

type Filter = "all" | "unread";

export default function NotificationsPage() {
  const [filter, setFilter] = useState<Filter>("all");

  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((item) => !item.read)
      : notifications;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heading}>
          <div>
            <h1>Notificações</h1>

            <p>Acompanhe as novidades e atividades da sua conta no Mora.</p>
          </div>

          <button
            type="button"
            className={styles.markAllButton}
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={18} aria-hidden="true" />
            Marcar todas como lidas
          </button>
        </header>

        <p className={styles.demoNotice}>
          Modo demonstração. Os avisos abaixo são exemplos e não representam
          atividades reais da sua conta.
        </p>

        <section className={styles.panel} aria-label="Central de notificações">
          <div className={styles.toolbar}>
            <div
              className={styles.filters}
              role="group"
              aria-label="Filtrar notificações"
            >
              <button
                type="button"
                className={`${styles.filterButton} ${
                  filter === "all" ? styles.active : ""
                }`}
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                Todas
                <span>{notifications.length}</span>
              </button>

              <button
                type="button"
                className={`${styles.filterButton} ${
                  filter === "unread" ? styles.active : ""
                }`}
                aria-pressed={filter === "unread"}
                onClick={() => setFilter("unread")}
              >
                Não lidas
                <span>{unreadCount}</span>
              </button>
            </div>
          </div>

          <NotificationList
            notifications={filteredNotifications}
            onRead={markAsRead}
          />
        </section>
      </div>
    </main>
  );
}
