"use client";

import { useSyncExternalStore } from "react";

export type NotificationKind = "message" | "price" | "security" | "system";

export type ClientNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  description: string;
  time: string;
  href: string;
  read: boolean;
};

const initialNotifications: ClientNotification[] = [
  {
    id: "demo-message",
    kind: "message",
    title: "Nova mensagem",
    description: "Você recebeu uma mensagem de um anunciante.",
    time: "Há 5 minutos",
    href: "/cliente/mensagens",
    read: false,
  },
  {
    id: "demo-price",
    kind: "price",
    title: "Alteração de preço",
    description: "Um imóvel dos seus favoritos teve o preço reduzido.",
    time: "Há 2 horas",
    href: "/cliente/favoritos",
    read: false,
  },
  {
    id: "demo-security",
    kind: "security",
    title: "Segurança da conta",
    description: "Sua senha foi alterada com sucesso.",
    time: "Ontem",
    href: "/cliente/configuracoes",
    read: false,
  },
];

let notifications = initialNotifications;

const listeners = new Set<() => void>();

function publish(next: ClientNotification[]) {
  notifications = next;

  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);

  return () => {
    listeners.delete(notify);
  };
}

function getSnapshot() {
  return notifications;
}

function getServerSnapshot() {
  return initialNotifications;
}

function markAsRead(id: string) {
  const notification = notifications.find((item) => item.id === id);

  if (!notification || notification.read) return;

  publish(
    notifications.map((item) =>
      item.id === id ? { ...item, read: true } : item,
    ),
  );
}

function markAllAsRead() {
  if (notifications.every((item) => item.read)) return;

  publish(
    notifications.map((item) => ({
      ...item,
      read: true,
    })),
  );
}

export function useNotifications() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const unreadCount = items.filter((item) => !item.read).length;

  return {
    notifications: items,
    unreadCount,
    markAsRead,
    markAllAsRead,
  };
}
