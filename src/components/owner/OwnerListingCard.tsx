import type { OwnerListing } from "@/types/owner";
import styles from "./OwnerListingCard.module.css";

interface OwnerListingCardProps {
  listing: OwnerListing;
  onView: (listing: OwnerListing) => void;
  onEdit: (listing: OwnerListing) => void;
  onToggleStatus: (listingId: string) => void;
  onDelete: (listingId: string) => void;
}

export default function OwnerListingCard({
  listing,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: OwnerListingCardProps) {
  const formattedPrice = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(listing.price);

  const location = `${listing.city}, ${listing.state}`;
  const isVisible = listing.status === "visible";

  return (
    <article className={styles.card}>
      {/* FOTO DO IMÓVEL */}
      {listing.coverImage ? (
        <div
          className={styles.photo}
          role="img"
          aria-label={`Foto de ${listing.title}`}
          style={{ backgroundImage: `url("${listing.coverImage}")` }}
        />
      ) : (
        <div
          className={styles.photoPlaceholder}
          role="img"
          aria-label="Foto demonstrativa do imóvel"
        >
          <span aria-hidden="true">⌂</span>
        </div>
      )}

      {/* INFORMAÇÕES DO ANÚNCIO */}
      <div className={styles.details}>
        <h3 className={styles.title}>{listing.title}</h3>
        <p className={styles.location}>{location}</p>
        <p className={styles.price}>
          {formattedPrice} <span>/ {listing.pricePeriod}</span>
        </p>

        {/* ETIQUETAS */}
        <div className={styles.tags}>
          <span
            className={
              isVisible ? styles.visibleStatus : styles.inactiveStatus
            }
          >
            {isVisible ? "Visível" : listing.status === "paused" ? "Pausado" : "Rascunho"}
          </span>

          {listing.isDemo && <span className={styles.demoTag}>Demonstração</span>}
        </div>
      </div>

      {/* AÇÕES DO ANÚNCIO */}
      <div className={styles.actions} aria-label="Ações do anúncio">
        <button type="button" onClick={() => onView(listing)}>
          Visualizar
        </button>

        <button type="button" onClick={() => onEdit(listing)}>
          Editar
        </button>

        {listing.status !== "draft" && (
          <button
            type="button"
            onClick={() => onToggleStatus(listing.id)}
          >
            {isVisible ? "Pausar" : "Reativar"}
          </button>
        )}

        <button
          type="button"
          className={styles.deleteButton}
          onClick={() => onDelete(listing.id)}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}