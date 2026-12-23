"use client";

import { useEffect, useRef, useState } from "react";

import {
  Ban,
  ChevronDown,
  Copy,
  Reply,
  Smile,
  Trash2,
  Mic,
} from "lucide-react";

import VoiceMessage from "./VoiceMessage";

import MessageStatus, { type DeliveryStatus } from "./MessageStatus";

import styles from "./MessageBubble.module.css";

export type Message = {
  id: string;
  time: string;
  status?: DeliveryStatus;
  replyTo?: string;
  reaction?: string;
  hidden?: boolean;
} & (
  | {
      kind: "text";
      text: string;
    }
  | {
      kind: "audio";
      audioUrl: string;
    }
  | {
      kind: "deleted";
    }
);

export type DeleteMode = "me" | "everyone";

type Panel = "actions" | "reactions" | "delete" | null;

type MessageBubbleProps = {
  message: Message;
  repliedMessage?: Message;
  name: string;
  avatarUrl?: string | null;
  onReply: () => void;
  onReact: (emoji: string) => void;
  onDelete: (mode: DeleteMode) => void;
};

const reactions = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export function getMessagePreview(message?: Message): string {
  if (!message || message.hidden) {
    return "Mensagem indisponível";
  }

  if (message.kind === "deleted") {
    return "Mensagem apagada";
  }

  if (message.kind === "audio") {
    return "Mensagem de voz";
  }

  return message.text;
}

export default function MessageBubble({
  message,
  repliedMessage,
  name,
  avatarUrl,
  onReply,
  onReact,
  onDelete,
}: MessageBubbleProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const [feedback, setFeedback] = useState("");

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const deleted = message.kind === "deleted";

  const status = message.status ?? "local";

  useEffect(() => {
    if (!panel) return;

    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !wrapperRef.current?.contains(event.target)
      ) {
        setPanel(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPanel(null);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [panel]);

  useEffect(() => {
    if (!feedback) return;

    const timer = setTimeout(() => {
      setFeedback("");
    }, 2500);

    return () => clearTimeout(timer);
  }, [feedback]);

  async function copyMessage() {
    if (message.kind !== "text") return;

    setPanel(null);

    try {
      await navigator.clipboard.writeText(message.text);

      setFeedback("Mensagem copiada.");
    } catch {
      setFeedback("Não foi possível copiar a mensagem.");
    }
  }

  function replyToMessage() {
    setPanel(null);
    onReply();
  }

  function reactToMessage(emoji: string) {
    onReact(emoji);
    setPanel(null);
  }

  function deleteMessage(mode: DeleteMode) {
    setPanel(null);
    onDelete(mode);
  }

  if (message.hidden) return null;

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.messageRow}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.actionTrigger}
          onClick={() => setPanel((previous) => (previous ? null : "actions"))}
          aria-label="Opções da mensagem"
          aria-expanded={panel !== null}
          title="Opções da mensagem"
        >
          <ChevronDown size={18} aria-hidden="true" />
        </button>

        <div
          className={`${styles.bubble} ${deleted ? styles.deletedBubble : ""}`}
        >
          {!deleted && message.replyTo && (
            <div className={styles.quotedMessage}>
              <strong>Você</strong>

              <span>
                {repliedMessage?.kind === "audio" && !repliedMessage.hidden && (
                  <Mic size={13} aria-hidden="true" />
                )}

                {getMessagePreview(repliedMessage)}
              </span>
            </div>
          )}

          {message.kind === "audio" && (
            <VoiceMessage
              src={message.audioUrl}
              time={message.time}
              name={name}
              avatarUrl={avatarUrl}
              status={status}
              sent
            />
          )}

          {message.kind === "text" && (
            <>
              <p className={styles.text}>{message.text}</p>

              <div className={styles.messageMetadata}>
                <time className={styles.time}>{message.time}</time>

                <MessageStatus status={status} />
              </div>
            </>
          )}

          {message.kind === "deleted" && (
            <>
              <div className={styles.deletedMessage}>
                <Ban size={15} aria-hidden="true" />

                <span>Mensagem apagada</span>
              </div>

              <time className={styles.time}>{message.time}</time>
            </>
          )}
        </div>
      </div>

      {!deleted && message.reaction && (
        <button
          type="button"
          className={styles.reactionBadge}
          onClick={() => {
            if (message.reaction) {
              onReact(message.reaction);
            }
          }}
          aria-label={`Remover reação ${message.reaction}`}
          title="Remover reação"
        >
          <span>{message.reaction}</span>

          <small>1</small>
        </button>
      )}

      {panel === "actions" && (
        <div className={styles.menu} aria-label="Ações da mensagem">
          {!deleted && (
            <>
              <button type="button" onClick={replyToMessage}>
                <Reply size={17} aria-hidden="true" />
                Responder
              </button>

              <button type="button" onClick={() => setPanel("reactions")}>
                <Smile size={17} aria-hidden="true" />
                Reagir
              </button>

              {message.kind === "text" && (
                <button type="button" onClick={copyMessage}>
                  <Copy size={17} aria-hidden="true" />
                  Copiar
                </button>
              )}
            </>
          )}

          <button
            type="button"
            className={styles.dangerAction}
            onClick={() => setPanel("delete")}
          >
            <Trash2 size={17} aria-hidden="true" />
            Apagar mensagem
          </button>
        </div>
      )}

      {panel === "reactions" && !deleted && (
        <div className={styles.reactionPicker} aria-label="Escolher reação">
          {reactions.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={
                message.reaction === emoji ? styles.selectedReaction : ""
              }
              onClick={() => reactToMessage(emoji)}
              aria-label={`Reagir com ${emoji}`}
              aria-pressed={message.reaction === emoji}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {panel === "delete" && (
        <div className={styles.deletePanel}>
          <strong>Apagar mensagem?</strong>

          <p>Escolha como deseja remover esta mensagem.</p>

          <button type="button" onClick={() => deleteMessage("me")}>
            Apagar para mim
          </button>

          {!deleted && (
            <button
              type="button"
              className={styles.dangerAction}
              onClick={() => deleteMessage("everyone")}
            >
              Apagar para todos
            </button>
          )}

          <button type="button" onClick={() => setPanel(null)}>
            Cancelar
          </button>
        </div>
      )}

      {feedback && (
        <span className={styles.feedback} role="status">
          {feedback}
        </span>
      )}
    </div>
  );
}
