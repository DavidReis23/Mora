"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { Smile, Mic, Send, Square, Trash2, LoaderCircle } from "lucide-react";

import {
  useVoiceRecorder,
  formatRecordingTime,
} from "@/hooks/useVoiceRecorder";

import styles from "./MessageComposer.module.css";

const emojis = [
  "😀",
  "😃",
  "😄",
  "😁",
  "😆",
  "😂",
  "🙂",
  "😊",
  "😍",
  "🥰",
  "😎",
  "🤩",
  "🤔",
  "😅",
  "😮",
  "😢",
  "😔",
  "😴",
  "👍",
  "👎",
  "👏",
  "🙌",
  "🤝",
  "🙏",
  "❤️",
  "💙",
  "💚",
  "💛",
  "🔥",
  "✨",
  "🏠",
  "🏡",
  "🏢",
  "🔑",
  "📍",
  "📅",
  "✅",
  "❌",
  "⭐",
  "🎉",
  "💰",
  "📷",
];

export type OutgoingMessage =
  | {
      kind: "text";
      text: string;
    }
  | {
      kind: "audio";
      blob: Blob;
    };

type MessageComposerProps = {
  onSend: (message: OutgoingMessage) => void;
};

export default function MessageComposer({ onSend }: MessageComposerProps) {
  const [draft, setDraft] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);

  const pickerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { status, duration, preview, error, start, stop, cancel } =
    useVoiceRecorder();

  useEffect(() => {
    if (!emojiOpen) return;

    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !pickerRef.current?.contains(event.target)
      ) {
        setEmojiOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEmojiOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutside);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [emojiOpen]);

  function selectEmoji(emoji: string) {
    setDraft((previous) => {
      const next = previous + emoji;

      return next.length <= 1000 ? next : previous;
    });

    inputRef.current?.focus();
  }

  function sendText(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = draft.trim();

    if (!text || status !== "idle") {
      return;
    }

    onSend({
      kind: "text",
      text,
    });

    setDraft("");
    setEmojiOpen(false);
  }

  function sendAudio() {
    if (!preview) return;

    onSend({
      kind: "audio",
      blob: preview.blob,
    });

    cancel();
  }

  function startRecording() {
    setEmojiOpen(false);
    void start();
  }

  return (
    <div className={styles.wrapper}>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {status === "idle" && (
        <form className={styles.composer} onSubmit={sendText}>
          <div className={styles.emojiArea} ref={pickerRef}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => setEmojiOpen((previous) => !previous)}
              aria-label="Inserir emoji"
              aria-expanded={emojiOpen}
            >
              <Smile size={23} />
            </button>

            {emojiOpen && (
              <div
                className={styles.emojiPicker}
                aria-label="Seletor de emojis"
              >
                <strong>Emojis</strong>

                <div className={styles.emojiGrid}>
                  {emojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => selectEmoji(emoji)}
                      aria-label={`Inserir ${emoji}`}
                      className={styles.emojiButton}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <textarea
            ref={inputRef}
            className={styles.input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Digite sua mensagem..."
            aria-label="Mensagem"
            rows={1}
            maxLength={1000}
          />

          <button
            type="button"
            className={styles.iconButton}
            onClick={startRecording}
            aria-label="Gravar áudio"
            title="Gravar áudio"
          >
            <Mic size={22} />
          </button>

          <button
            type="submit"
            className={styles.sendButton}
            disabled={!draft.trim()}
            aria-label="Enviar mensagem"
          >
            <Send size={19} />
          </button>
        </form>
      )}

      {status === "requesting" && (
        <div className={styles.recordingPanel}>
          <LoaderCircle size={20} className={styles.spinner} />

          <p role="status">Aguardando acesso ao microfone...</p>

          <button
            type="button"
            className={styles.iconButton}
            onClick={cancel}
            aria-label="Cancelar gravação"
          >
            <Trash2 size={19} />
          </button>
        </div>
      )}

      {status === "recording" && (
        <div className={styles.recordingPanel}>
          <button
            type="button"
            className={styles.deleteButton}
            onClick={cancel}
            aria-label="Cancelar gravação"
            title="Cancelar gravação"
          >
            <Trash2 size={20} />
          </button>

          <span className={styles.recordingDot} aria-hidden="true" />

          <span className={styles.recordingTime}>
            {formatRecordingTime(duration)}
          </span>

          <span className={styles.recordingLabel}>Gravando áudio...</span>

          <button
            type="button"
            className={styles.stopButton}
            onClick={stop}
            aria-label="Finalizar gravação"
            title="Finalizar gravação"
          >
            <Square size={17} fill="currentColor" />
          </button>
        </div>
      )}

      {status === "stopping" && (
        <div className={styles.recordingPanel} role="status">
          <LoaderCircle size={20} className={styles.spinner} />

          <p>Preparando áudio...</p>
        </div>
      )}

      {status === "ready" && preview && (
        <div className={styles.previewPanel}>
          <button
            type="button"
            className={styles.deleteButton}
            onClick={cancel}
            aria-label="Descartar áudio"
            title="Descartar áudio"
          >
            <Trash2 size={20} />
          </button>

          <audio
            className={styles.audio}
            src={preview.url}
            controls
            preload="metadata"
            aria-label="Prévia do áudio gravado"
          />

          <button
            type="button"
            className={styles.sendButton}
            onClick={sendAudio}
            aria-label="Enviar áudio"
            title="Enviar áudio"
          >
            <Send size={19} />
          </button>
        </div>
      )}
    </div>
  );
}
