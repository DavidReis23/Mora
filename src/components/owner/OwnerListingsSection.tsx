"use client";

import { useState } from "react";

import type { OwnerListing, OwnerListingStatus } from "@/types/owner";
import OwnerListingCard from "./OwnerListingCard";
import styles from "./OwnerListingsSection.module.css";

interface OwnerListingsSectionProps {
  initialListings: OwnerListing[];
}

type ListingFilter = "all" | "drafts";

export default function OwnerListingsSection({
  initialListings,
}: OwnerListingsSectionProps) {
  const [listings, setListings] = useState(initialListings);
  const [filter, setFilter] = useState<ListingFilter>("all");
  const [notice, setNotice] = useState("");

  const publishedListings = listings.filter(
    (listing) => listing.status !== "draft",
  );

  const draftListings = listings.filter(
    (listing) => listing.status === "draft",
  );

  const visibleListings =
    filter === "drafts" ? draftListings : publishedListings;

  const activeCount = listings.filter(
    (listing) => listing.status === "visible",
  ).length;

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function handleToggleStatus(listingId: string) {
    setListings((currentListings) =>
      currentListings.map((listing) => {
        if (listing.id !== listingId || listing.status === "draft") {
          return listing;
        }

        const nextStatus: OwnerListingStatus =
          listing.status === "visible" ? "paused" : "visible";

        return { ...listing, status: nextStatus };
      }),
    );

    showNotice("Situação do anúncio alterada nesta demonstração.");
  }

  function handleView(listing: OwnerListing) {
    showNotice(`Prévia de “${listing.title}”.`);
  }

  function handleEdit(listing: OwnerListing) {
    showNotice(`A edição de “${listing.title}” será feita na próxima etapa.`);
  }

  function handleDelete(listingId: string) {
    const confirmed = window.confirm(
      "Deseja remover este anúncio da demonstração?",
    );

    if (!confirmed) return;

    setListings((currentListings) =>
      currentListings.filter((listing) => listing.id !== listingId),
    );

    showNotice("Anúncio removido desta demonstração.");
  }

  return (
    <section className={styles.section} aria-labelledby="owner-listings-title">
      {/* CABEÇALHO DA SEÇÃO */}
      <div className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h2 id="owner-listings-title">Meus anúncios</h2>
            <span className={styles.activeCount}>
              {activeCount} {activeCount === 1 ? "ativo" : "ativos"}
            </span>
          </div>

          <p className={styles.description}>
            Gerencie seus imóveis publicados no Mora.
          </p>
        </div>

        {/* FILTROS */}
        <div className={styles.filters} aria-label="Filtrar anúncios">
          <button
            type="button"
            className={filter === "all" ? styles.filterActive : styles.filter}
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
          >
            Todos ({publishedListings.length})
          </button>

          <button
            type="button"
            className={
              filter === "drafts" ? styles.filterActive : styles.filter
            }
            onClick={() => setFilter("drafts")}
            aria-pressed={filter === "drafts"}
          >
            Rascunhos ({draftListings.length})
          </button>
        </div>
      </div>

      {/* LISTA DE ANÚNCIOS */}
      <div className={styles.list}>
        {visibleListings.length > 0 ? (
          visibleListings.map((listing) => (
            <OwnerListingCard
              key={listing.id}
              listing={listing}
              onView={handleView}
              onEdit={handleEdit}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
            />
          ))
        ) : (
          <p className={styles.emptyState}>
            {filter === "drafts"
              ? "Nenhum rascunho pendente no momento."
              : "Você ainda não tem anúncios."}
          </p>
        )}
      </div>

      {/* AVISO DAS AÇÕES DEMONSTRATIVAS */}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
    </section>
  );
}