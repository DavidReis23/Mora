import Link from "next/link";

import PropertyActionButton from "../actions/PropertyActionButton";

import type { Property } from "@/types/property";

import {
  typeLabels,
  purposeLabels,
  propertyImages,
  formatPrice,
  formatPriceUnit,
} from "@/lib/properties/presentation";

import PropertyAdvertiser from "./PropertyAdvertiser";

import styles from "./PropertyCard.module.css";

type PropertyCardProps = {
  property: Property;
  showActions?: boolean;
  showFavorite?: boolean;
  origin?: "historico" | "favoritos" | "cliente";
};

export default function PropertyCard({
  property,
  showActions = false,
  showFavorite = showActions,
  origin,
}: PropertyCardProps) {
  const priceSuffix = formatPriceUnit(property.priceUnit);

  const imageUrl = propertyImages[property.type];

  const propertyHref = `/imoveis/${property.id}${
    origin ? `?origem=${origin}` : ""
  }`;

  return (
    <article className={styles.card}>
      <div className={styles.imageArea}>
        <Link
          href={propertyHref}
          aria-label={`Ver detalhes de ${property.title}`}
          className={styles.imageLink}
          style={{
            backgroundImage: `url("${imageUrl}")`,
          }}
        />

        <span className={styles.purpose}>
          {purposeLabels[property.purpose]}
        </span>

        {showFavorite && (
          <PropertyActionButton
            action="favorite"
            propertyId={property.id}
            propertyTitle={property.title}
            className={styles.favoriteButton}
            iconOnly
          />
        )}

        <span className={styles.imageLabel}>Imagem ilustrativa</span>
      </div>

      <div className={styles.content}>
        <span className={styles.type}>{typeLabels[property.type]}</span>

        <h2 className={styles.title}>
          <Link href={propertyHref} className={styles.titleLink}>
            {property.title}
          </Link>
        </h2>

        <p className={styles.location}>
          {property.neighborhood} · {property.city} - {property.state}
        </p>

        <div className={styles.details}>
          <span>{property.area} m²</span>

          {property.bedrooms !== undefined && (
            <span>
              {property.bedrooms}{" "}
              {property.bedrooms === 1 ? "quarto" : "quartos"}
            </span>
          )}

          {property.bathrooms !== undefined && (
            <span>
              {property.bathrooms}{" "}
              {property.bathrooms === 1 ? "banheiro" : "banheiros"}
            </span>
          )}
        </div>

        <div className={styles.price}>
          <strong>{formatPrice(property.price)}</strong>

          <span>{priceSuffix}</span>
        </div>

        {showActions && (
          <div className={styles.actions}>
            {property.advertiser && (
              <PropertyAdvertiser advertiser={property.advertiser} />
            )}

            <PropertyActionButton
              action="message"
              propertyId={property.id}
              propertyTitle={property.title}
              className={styles.messageButton}
            />
          </div>
        )}
      </div>
    </article>
  );
}
