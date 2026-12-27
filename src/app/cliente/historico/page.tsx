"use client";

import { useRef } from "react";

import Link from "next/link";

import { History, Trash2, Clock3, X } from "lucide-react";

import PropertyCard from "@/components/properties/cards/PropertyCard";

import { usePropertyHistory } from "@/hooks/usePropertyHistory";

import { properties } from "@/mocks/properties";

import styles from "./page.module.css";

const catalog = new Map(properties.map((property) => [property.id, property]));

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function formatViewedAt(value: string) {
  return dateFormatter.format(new Date(value));
}

export default function HistoryPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const { status, items, error, remove, clear, reload } = usePropertyHistory();

  function confirmClear() {
    clear();

    dialogRef.current?.close();
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heading}>
          <div>
            <h1>Histórico de visualizações</h1>

            <p>Encontre novamente os imóveis que você visitou.</p>
          </div>

          {status === "ready" && items.length > 0 && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={() => dialogRef.current?.showModal()}
            >
              <Trash2 size={17} aria-hidden="true" />
              Limpar histórico
            </button>
          )}
        </header>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        {status === "loading" && (
          <p className={styles.status} role="status">
            Carregando histórico...
          </p>
        )}

        {status === "guest" && (
          <div className={styles.empty}>
            <History size={36} strokeWidth={1.5} />

            <h2>Acesse sua conta</h2>

            <p>Entre como cliente para visualizar seu histórico.</p>

            <Link href="/login" className={styles.primaryButton}>
              Entrar
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className={styles.empty}>
            <History size={36} strokeWidth={1.5} />

            <h2>Não foi possível carregar o histórico</h2>

            <button
              type="button"
              className={styles.primaryButton}
              onClick={reload}
            >
              Tentar novamente
            </button>
          </div>
        )}

        {status === "ready" && items.length === 0 && (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <History size={32} strokeWidth={1.5} />
            </span>

            <h2>Seu histórico está vazio</h2>

            <p>
              Os imóveis que você visitar aparecerão aqui, facilitando o acesso
              aos anúncios de seu interesse.
            </p>

            <Link href="/imoveis" className={styles.primaryButton}>
              Explorar imóveis
            </Link>
          </div>
        )}

        {status === "ready" && items.length > 0 && (
          <>
            <p className={styles.count} role="status">
              {items.length === 1
                ? "1 imóvel visualizado"
                : `${items.length} imóveis visualizados`}
            </p>

            <div className={styles.grid}>
              {items.map((item) => {
                const property = catalog.get(item.propertyId);

                return (
                  <div key={item.propertyId} className={styles.historyItem}>
                    {property ? (
                      <PropertyCard
                        property={property}
                        showFavorite
                        origin="historico"
                      />
                    ) : (
                      <div className={styles.unavailable}>
                        Este anúncio não está mais disponível.
                      </div>
                    )}

                    <div className={styles.itemFooter}>
                      <div className={styles.viewedAt}>
                        <Clock3 size={14} aria-hidden="true" />

                        <div>
                          <span>Visualizado em</span>

                          <time dateTime={item.viewedAt}>
                            {formatViewedAt(item.viewedAt)}
                          </time>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => remove(item.propertyId)}
                        aria-label={`Remover ${
                          property?.title ?? "imóvel"
                        } do histórico`}
                        title="Remover do histórico"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="clear-history-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
      >
        <div className={styles.dialogContent}>
          <div className={styles.dialogHeader}>
            <h2 id="clear-history-title">Limpar histórico?</h2>

            <button
              type="button"
              className={styles.closeButton}
              onClick={() => dialogRef.current?.close()}
              aria-label="Fechar confirmação"
            >
              <X size={21} aria-hidden="true" />
            </button>
          </div>

          <p>
            Todos os imóveis visualizados serão removidos do seu histórico neste
            navegador. Essa ação não poderá ser desfeita.
          </p>

          <div className={styles.dialogActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </button>

            <button
              type="button"
              className={styles.confirmButton}
              onClick={confirmClear}
            >
              Limpar histórico
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
