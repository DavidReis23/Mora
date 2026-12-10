import type {
  OwnerListing,
  OwnerListingPurpose,
} from "@/types/owner";

import styles from "./OwnerListingCard.module.css";

interface OwnerListingCardProps {
  listing: OwnerListing;
  onView: (listing: OwnerListing) => void;
  onEdit: (listing: OwnerListing) => void;
  onToggleStatus: (listingId: string) => void;
  onDelete: (listingId: string) => void;
}

const purposeLabels: Record<OwnerListingPurpose, string> = {
  sale: "Venda",
  rent: "Aluguel",
  seasonal: "Temporada",
};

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

  const statusLabel =
    listing.status === "visible"
      ? "Visível"
      : listing.status === "paused"
        ? "Pausado"
        : "Rascunho";

  return (
    <article className={styles.card}>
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

      <div className={styles.details}>
        <div className={styles.propertyLabels}>
          {listing.category && (
            <span className={styles.categoryTag}>{listing.category}</span>
          )}

          {listing.purpose && (
            <span className={styles.purposeTag}>
              {purposeLabels[listing.purpose]}
            </span>
          )}
        </div>

        <h3 className={styles.title}>{listing.title}</h3>
        <p className={styles.location}>{location}</p>

        <p className={styles.price}>
          {formattedPrice}
          {listing.pricePeriod && (
            <span> / {listing.pricePeriod}</span>
          )}
        </p>

        <ul className={styles.features} aria-label="Características do imóvel">
          {listing.area !== undefined && (
            <li>{listing.area} m²</li>
          )}
          {listing.bedrooms !== undefined && (
            <li>
              {listing.bedrooms}{" "}
              {listing.bedrooms === 1 ? "quarto" : "quartos"}
            </li>
          )}
          {listing.bathrooms !== undefined && (
            <li>
              {listing.bathrooms}{" "}
              {listing.bathrooms === 1 ? "banheiro" : "banheiros"}
            </li>
          )}
        </ul>

        <div className={styles.tags}>
          <span
            className={
              isVisible ? styles.visibleStatus : styles.inactiveStatus
            }
          >
            {statusLabel}
          </span>

          {listing.isDemo && (
            <span className={styles.demoTag}>Demonstração</span>
          )}
        </div>
      </div>

      <div className={styles.actions} role="group" aria-label="Ações do anúncio">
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