"use client";

import { useState, type FormEvent } from "react";
import { Search, Send } from "lucide-react";

import {
  ownerConversationsDemo,
  type OwnerConversation,
} from "@/constants/ownerMessages";

import styles from "./OwnerMessagesInbox.module.css";


type OwnerMessagesInboxProps = {
  onUnreadCountChange?: (count: number) => void;
};


type ConversationFilter = "all" | "unread";

export default function OwnerMessagesInbox({
  onUnreadCountChange,
}: OwnerMessagesInboxProps) {
  const [conversations, setConversations] = useState<OwnerConversation[]>(
    ownerConversationsDemo,
  );
  const [selectedId, setSelectedId] = useState(
    ownerConversationsDemo[0]?.id ?? "",
  );
  const [filter, setFilter] = useState<ConversationFilter>("all");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");

  const visibleConversations = conversations.filter((conversation) => {
    const matchesFilter =
      filter === "all" || conversation.unreadCount > 0;

    const searchableText = [
      conversation.clientName,
      conversation.propertyTitle,
      conversation.preview,
    ]
      .join(" ")
      .toLocaleLowerCase("pt-BR");

    return matchesFilter && searchableText.includes(normalizedSearch);
  });

  const selectedConversation =
    conversations.find((conversation) => conversation.id === selectedId) ??
    null;

  function selectConversation(conversation: OwnerConversation) {
  setSelectedId(conversation.id);

  const updatedConversations = conversations.map((item) =>
    item.id === conversation.id ? { ...item, unreadCount: 0 } : item,
  );

  setConversations(updatedConversations);

  const unreadTotal = updatedConversations.reduce(
    (total, item) => total + item.unreadCount,
    0,
  );

  onUnreadCountChange?.(unreadTotal);
}

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = draft.trim();

    if (!text || !selectedConversation) return;

    const newMessage = {
      id: `mensagem-${Date.now()}`,
      sender: "owner" as const,
      text,
      time: "Agora",
    };

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              preview: text,
              updatedAt: "Agora",
              messages: [...conversation.messages, newMessage],
            }
          : conversation,
      ),
    );

    setDraft("");
  }

  return (
    <section className={styles.inbox} aria-label="Caixa de mensagens">
      <aside className={styles.sidebar} aria-label="Lista de conversas">
        <div className={styles.sidebarHeading}>
          <div>
            <h2>Conversas</h2>
            <span>{conversations.length} conversas</span>
          </div>
        </div>

        <label className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <span className={styles.visuallyHidden}>Buscar conversas</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome ou imóvel"
          />
        </label>

        <div className={styles.filters} aria-label="Filtrar conversas">
          <button
            type="button"
            className={filter === "all" ? styles.activeFilter : ""}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            Todas
          </button>
          <button
            type="button"
            className={filter === "unread" ? styles.activeFilter : ""}
            aria-pressed={filter === "unread"}
            onClick={() => setFilter("unread")}
          >
            Não lidas
          </button>
        </div>

        <div className={styles.conversationList}>
          {visibleConversations.length > 0 ? (
            visibleConversations.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`${styles.conversation} ${
                  selectedId === conversation.id ? styles.selected : ""
                }`}
                onClick={() => selectConversation(conversation)}
                aria-pressed={selectedId === conversation.id}
              >
                <span className={styles.avatar} aria-hidden="true">
                  {conversation.clientInitials}
                </span>

                <span className={styles.conversationContent}>
                  <span className={styles.conversationTop}>
                    <strong>{conversation.clientName}</strong>
                    <time>{conversation.updatedAt}</time>
                  </span>
                  <span className={styles.propertyTitle}>
                    {conversation.propertyTitle}
                  </span>
                  <span className={styles.preview}>{conversation.preview}</span>
                </span>

                {conversation.unreadCount > 0 && (
                  <span className={styles.unreadCount}>
                    {conversation.unreadCount}
                  </span>
                )}
              </button>
            ))
          ) : (
            <p className={styles.emptyList}>
              Nenhuma conversa encontrada.
            </p>
          )}
        </div>
      </aside>

      <section className={styles.chat} aria-label="Conversa">
        {selectedConversation ? (
          <>
            <header className={styles.chatHeader}>
              <span className={styles.avatar} aria-hidden="true">
                {selectedConversation.clientInitials}
              </span>
              <div>
                <h2>{selectedConversation.clientName}</h2>
                <p>{selectedConversation.propertyTitle}</p>
              </div>
            </header>

            <div className={styles.messages} aria-live="polite">
              {selectedConversation.messages.map((message) => (
                <div
                  key={message.id}
                  className={
                    message.sender === "owner"
                      ? styles.ownerMessage
                      : styles.clientMessage
                  }
                >
                  <p>{message.text}</p>
                  <time>{message.time}</time>
                </div>
              ))}
            </div>

            <form className={styles.replyForm} onSubmit={sendMessage}>
              <label className={styles.visuallyHidden} htmlFor="message-reply">
                Escreva sua mensagem
              </label>
              <input
                id="message-reply"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Escreva uma mensagem..."
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                disabled={!draft.trim()}
              >
                <Send size={18} aria-hidden="true" />
              </button>
            </form>
          </>
        ) : (
          <div className={styles.noConversation}>
            <h2>Selecione uma conversa</h2>
            <p>Escolha uma conversa na lista para ver as mensagens.</p>
          </div>
        )}
      </section>
    </section>
  );
}