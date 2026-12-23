"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  MessageCircle,
  Search,
  UserRound,
  Reply,
  X,
} from "lucide-react";

import { properties } from "@/mocks/properties";
import type { Property } from "@/types/property";

import { createClient } from "@/lib/supabase/client";
import { useAvatarUrl } from "@/hooks/useAvatarUrl";

import {
  getUserProfile,
  DEFAULT_PROFILE_NAME,
  type Profile,
} from "@/lib/profile";

import MessageComposer, { type OutgoingMessage } from "./MessageComposer";

import MessageBubble, {
  getMessagePreview,
  type Message,
  type DeleteMode,
} from "./MessageBubble";

import styles from "./ClientMessages.module.css";

type Conversation = {
  propertyId: string;
  messages: Message[];
};

export default function ClientMessages() {
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("imovel");

  return (
    <MessagesContent
      key={propertyId ?? "inbox"}
      initialPropertyId={propertyId}
    />
  );
}

type MessagesContentProps = {
  initialPropertyId: string | null;
};

function MessagesContent({ initialPropertyId }: MessagesContentProps) {
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<Profile | null>(null);

  const avatarUrl = useAvatarUrl(supabase, profile?.avatarPath ?? null);

  useEffect(() => {
    let active = true;
    let authChanged = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return;

      authChanged = true;

      setProfile(session?.user ? getUserProfile(session.user) : null);
    });

    void supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active || authChanged) return;

        setProfile(!error && data.user ? getUserProfile(data.user) : null);
      })
      .catch(() => {
        if (!active || authChanged) return;

        setProfile(null);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const initialProperty = properties.find(
    (property) => property.id === initialPropertyId,
  );

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    initialProperty
      ? [
          {
            propertyId: initialProperty.id,
            messages: [],
          },
        ]
      : [],
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    initialProperty?.id ?? null,
  );

  const [search, setSearch] = useState("");

  const [replyingToId, setReplyingToId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    const urls = audioUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const selectedConversation = conversations.find(
    (conversation) => conversation.propertyId === selectedId,
  );

  const selectedProperty = properties.find(
    (property) => property.id === selectedId,
  );

  const filteredConversations = conversations.filter((conversation) => {
    const property = properties.find(
      (item) => item.id === conversation.propertyId,
    );

    const term = search.trim().toLowerCase();

    return (
      property?.title.toLowerCase().includes(term) ||
      property?.advertiser?.name.toLowerCase().includes(term)
    );
  });

  const visibleMessages =
    selectedConversation?.messages.filter((message) => !message.hidden) ?? [];

  const replyingTo = visibleMessages.find(
    (message) => message.id === replyingToId && message.kind !== "deleted",
  );

  const messageCount = visibleMessages.length;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      block: "nearest",
    });
  }, [selectedId, messageCount]);

  function getAdvertiserName(property: Property) {
    return property.advertiser?.name ?? "Anunciante";
  }

  function openConversation(propertyId: string) {
    setSelectedId(propertyId);
    setReplyingToId(null);
  }

  function sendMessage(outgoing: OutgoingMessage) {
    if (!selectedId) return;

    const metadata = {
      id: crypto.randomUUID(),
      replyTo: replyingTo?.id,
      time: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    let message: Message;

    if (outgoing.kind === "text") {
      const text = outgoing.text.trim();

      if (!text) return;

      message = {
        ...metadata,
        kind: "text",
        text,
      };
    } else {
      if (!outgoing.blob.size) return;

      const audioUrl = URL.createObjectURL(outgoing.blob);

      audioUrlsRef.current.add(audioUrl);

      message = {
        ...metadata,
        kind: "audio",
        audioUrl,
      };
    }

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.propertyId === selectedId
          ? {
              ...conversation,
              messages: [...conversation.messages, message],
            }
          : conversation,
      ),
    );

    setReplyingToId(null);
  }

  function reactToMessage(messageId: string, emoji: string) {
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.propertyId === selectedId
          ? {
              ...conversation,
              messages: conversation.messages.map((message) =>
                message.id === messageId &&
                message.kind !== "deleted" &&
                !message.hidden
                  ? {
                      ...message,
                      reaction: message.reaction === emoji ? undefined : emoji,
                    }
                  : message,
              ),
            }
          : conversation,
      ),
    );
  }

  function deleteMessage(messageId: string, mode: DeleteMode) {
    const target = selectedConversation?.messages.find(
      (message) => message.id === messageId,
    );

    if (!target || target.hidden) return;

    if (target.kind === "audio") {
      URL.revokeObjectURL(target.audioUrl);

      audioUrlsRef.current.delete(target.audioUrl);
    }

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.propertyId === selectedId
          ? {
              ...conversation,
              messages: conversation.messages.map((message) => {
                if (message.id !== messageId) {
                  return message;
                }

                return {
                  id: message.id,
                  time: message.time,
                  kind: "deleted" as const,
                  hidden: mode === "me",
                };
              }),
            }
          : conversation,
      ),
    );

    if (replyingToId === messageId) {
      setReplyingToId(null);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <h1>Mensagens</h1>

          <p>Converse com os anunciantes dos imóveis de seu interesse.</p>
        </div>

        <p className={styles.demoNotice}>
          Modo demonstração. As mensagens não são enviadas aos anunciantes e não
          são armazenadas.
        </p>

        <div className={styles.layout}>
          <aside
            className={`${styles.sidebar} ${
              selectedId ? styles.mobileHidden : ""
            }`}
          >
            <div className={styles.sidebarHeader}>
              <h2>Conversas</h2>

              <div className={styles.search}>
                <Search size={18} aria-hidden="true" />

                <input
                  type="search"
                  placeholder="Pesquisar conversas"
                  aria-label="Pesquisar conversas"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div className={styles.conversationList}>
              {filteredConversations.length === 0 && (
                <div className={styles.emptyList}>
                  <MessageCircle
                    size={30}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />

                  <p>
                    {search
                      ? "Nenhuma conversa encontrada."
                      : "Você ainda não possui conversas."}
                  </p>

                  {!search && <Link href="/imoveis">Explorar imóveis</Link>}
                </div>
              )}

              {filteredConversations.map((conversation) => {
                const property = properties.find(
                  (item) => item.id === conversation.propertyId,
                );

                if (!property) return null;

                const lastMessage = conversation.messages
                  .filter((message) => !message.hidden)
                  .at(-1);

                return (
                  <button
                    key={conversation.propertyId}
                    type="button"
                    className={`${styles.conversation} ${
                      selectedId === property.id ? styles.active : ""
                    }`}
                    onClick={() => openConversation(property.id)}
                    aria-pressed={selectedId === property.id}
                  >
                    <span className={styles.avatar}>
                      <UserRound size={21} aria-hidden="true" />
                    </span>

                    <div className={styles.conversationInfo}>
                      <strong>{getAdvertiserName(property)}</strong>

                      <span>{property.title}</span>

                      <small>
                        {lastMessage
                          ? getMessagePreview(lastMessage)
                          : "Nova conversa"}
                      </small>
                    </div>

                    {lastMessage && (
                      <time className={styles.time}>{lastMessage.time}</time>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          <section
            className={`${styles.chat} ${
              !selectedId ? styles.mobileHidden : ""
            }`}
            aria-label="Conversa selecionada"
          >
            {selectedConversation && selectedProperty ? (
              <>
                <header className={styles.chatHeader}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => {
                      setSelectedId(null);
                      setReplyingToId(null);
                    }}
                    aria-label="Voltar às conversas"
                  >
                    <ArrowLeft size={21} aria-hidden="true" />
                  </button>

                  <span className={styles.avatar}>
                    <UserRound size={21} aria-hidden="true" />
                  </span>

                  <div className={styles.chatInfo}>
                    <strong>{getAdvertiserName(selectedProperty)}</strong>

                    <Link href={`/imoveis/${selectedProperty.id}`}>
                      {selectedProperty.title}
                    </Link>
                  </div>
                </header>

                <div
                  className={styles.messages}
                  role="log"
                  aria-label="Histórico de mensagens"
                >
                  {messageCount === 0 && (
                    <div className={styles.startConversation}>
                      <MessageCircle
                        size={34}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />

                      <h3>Inicie a conversa</h3>

                      <p>Envie uma mensagem sobre este imóvel.</p>
                    </div>
                  )}

                  {visibleMessages.map((message) => (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      repliedMessage={selectedConversation.messages.find(
                        (item) => item.id === message.replyTo,
                      )}
                      name={profile?.name ?? DEFAULT_PROFILE_NAME}
                      avatarUrl={avatarUrl}
                      onReply={() => setReplyingToId(message.id)}
                      onReact={(emoji) => reactToMessage(message.id, emoji)}
                      onDelete={(mode) => deleteMessage(message.id, mode)}
                    />
                  ))}

                  <div ref={messagesEndRef} />
                </div>

                {replyingTo && (
                  <div className={styles.replyPreview}>
                    <Reply size={19} aria-hidden="true" />

                    <div className={styles.replyContent}>
                      <strong>Respondendo a você</strong>

                      <span>{getMessagePreview(replyingTo)}</span>
                    </div>

                    <button
                      type="button"
                      className={styles.cancelReply}
                      onClick={() => setReplyingToId(null)}
                      aria-label="Cancelar resposta"
                      title="Cancelar resposta"
                    >
                      <X size={19} aria-hidden="true" />
                    </button>
                  </div>
                )}

                <MessageComposer key={selectedId} onSend={sendMessage} />
              </>
            ) : (
              <div className={styles.emptyChat}>
                <MessageCircle size={48} strokeWidth={1.5} aria-hidden="true" />

                <h2>Suas conversas</h2>

                <p>
                  Selecione uma conversa ou encontre um imóvel para iniciar o
                  contato.
                </p>

                <Link href="/imoveis">Explorar imóveis</Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
