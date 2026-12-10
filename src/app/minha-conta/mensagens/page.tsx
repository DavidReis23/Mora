"use client";

import { useState } from "react";
import Link from "next/link";

import { ownerConversationsDemo } from "@/constants/ownerMessages";
import Header from "@/components/layout/Header";
import OwnerMessagesInbox from "@/components/owner/messages/OwnerMessagesInbox";

import styles from "./page.module.css";

export default function MensagensPage() {
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(() =>
    ownerConversationsDemo.reduce(
      (total, conversation) => total + conversation.unreadCount,
      0,
    ),
  );

  return (
    <>
      <Header
        variant="announcement"
        unreadMessagesCount={unreadMessagesCount}
      />

      <main className={styles.page}>
        <div className={styles.container}>
          <Link href="/minha-conta" className={styles.backLink}>
            <span aria-hidden="true">←</span>
            <span>Voltar para a área do proprietário</span>
          </Link>

          <header className={styles.heading}>
            <p className={styles.eyebrow}>ÁREA DO PROPRIETÁRIO</p>
            <h1 className={styles.title}>Mensagens</h1>
            <p className={styles.description}>
              Acompanhe as conversas sobre seus imóveis.
            </p>
          </header>

          <OwnerMessagesInbox
            onUnreadCountChange={setUnreadMessagesCount}
          />
        </div>
      </main>
    </>
  );
}