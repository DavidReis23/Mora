"use client";

import Link from "next/link";

import {
  Bell,
  MessageCircle,
  TrendingDown,
  ShieldCheck,
  Info,
  Check,
} from "lucide-react";

import type {
  ClientNotification,
  NotificationKind,
} from "@/hooks/useNotifications";

import styles from "./NotificationList.module.css";

type NotificationListProps = {
  notifications: ClientNotification[];
  onRead: (id: string) => void;
  onNavigate?: () => void;
};

const notificationIcons = {
  message: MessageCircle,
  price: TrendingDown,
  security: ShieldCheck,
  system: Info,
};

const notificationStyles: Record<NotificationKind, string> = {
  message: styles.message,
  price: styles.price,
  security: styles.security,
  system: styles.system,
};

export default function NotificationList({
  notifications,
  onRead,
  onNavigate,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <div className={styles.empty}>
        <Bell size={30} strokeWidth={1.5} aria-hidden="true" />

        <strong>Nenhuma notificação</strong>

        <p>Não há notificações para exibir.</p>
      </div>
    );
  }

  return (
    <ul className={styles.list} aria-label="Lista de notificações">
      {notifications.map((notification) => {
        const Icon = notificationIcons[notification.kind];

        return (
          <li
            key={notification.id}
            className={`${styles.item} ${
              !notification.read ? styles.unread : ""
            }`}
          >
            <Link
              href={notification.href}
              className={styles.link}
              onClick={() => {
                onRead(notification.id);
                onNavigate?.();
              }}
            >
              <span
                className={`${styles.icon} ${
                  notificationStyles[notification.kind]
                }`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>

              <div className={styles.content}>
                <strong>{notification.title}</strong>

                <p>{notification.description}</p>

                <span className={styles.time}>{notification.time}</span>
              </div>

              {!notification.read && (
                <span className={styles.unreadDot} aria-label="Não lida" />
              )}
            </Link>

            {!notification.read && (
              <button
                type="button"
                className={styles.readButton}
                onClick={() => onRead(notification.id)}
                aria-label={`Marcar ${notification.title} como lida`}
                title="Marcar como lida"
              >
                <Check size={17} aria-hidden="true" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
