import {
  Check,
  CheckCheck,
  Clock3,
  CircleAlert,
  CircleDashed,
} from "lucide-react";

import styles from "./MessageStatus.module.css";

export type DeliveryStatus =
  | "local"
  | "sending"
  | "sent"
  | "delivered"
  | "read"
  | "error";

type MessageStatusProps = {
  status: DeliveryStatus;
};

const indicators = {
  local: {
    icon: CircleDashed,
    label: "Mensagem de demonstração",
  },
  sending: {
    icon: Clock3,
    label: "Enviando mensagem",
  },
  sent: {
    icon: Check,
    label: "Mensagem enviada",
  },
  delivered: {
    icon: CheckCheck,
    label: "Mensagem entregue",
  },
  read: {
    icon: CheckCheck,
    label: "Mensagem visualizada",
  },
  error: {
    icon: CircleAlert,
    label: "Falha no envio da mensagem",
  },
};

export default function MessageStatus({ status }: MessageStatusProps) {
  const indicator = indicators[status];

  const Icon = indicator.icon;

  return (
    <span
      className={`${styles.indicator} ${styles[status]}`}
      role="img"
      aria-label={indicator.label}
      title={indicator.label}
    >
      <Icon size={14} strokeWidth={2} aria-hidden="true" />
    </span>
  );
}
