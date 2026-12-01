import Link from "next/link";

import { Heart, MessageCircle } from "lucide-react";

import type { Property } from "@/types/property";

import {
  typeLabels,
  purposeLabels,
  propertyImages,
  formatPrice,
} from "@/lib/properties/presentation";

import PropertyAdvertiser from "./PropertyAdvertiser";

import styles from "./PropertyCard.module.css";

type PropertyCardProps = {
  property: Property;
  showActions?: boolean;
};

export default function PropertyCard({
  property,
  showActions = false,
}: PropertyCardProps) {
  const priceSuffix =
    property.priceUnit === "mes"
      ? "/mês"
      : property.priceUnit === "diaria"
        ? "/diária"
        : "";

  const imageUrl = propertyImages[property.type];

  return (
    <article className={styles.card}>
      <div className={styles.imageArea}>
        <Link
          href={`/imoveis/${property.id}`}
          aria-label={`Ver detalhes de ${property.title}`}
          className={styles.imageLink}
          style={{
            backgroundImage: `url("${imageUrl}")`,
          }}
        />

        <span className={styles.purpose}>
          {purposeLabels[property.purpose]}
        </span>

        {showActions && (
          <Link
            href="/login"
            className={styles.favoriteButton}
            aria-label={`Favoritar ${property.title}`}
            title="Favoritar imóvel"
          >
            <Heart size={20} />
          </Link>
        )}

        <span className={styles.imageLabel}>Imagem ilustrativa</span>
      </div>

      <div className={styles.content}>
        <span className={styles.type}>{typeLabels[property.type]}</span>

        <h2 className={styles.title}>
          <Link href={`/imoveis/${property.id}`} className={styles.titleLink}>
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

            <Link href="/login" className={styles.messageButton}>
              <MessageCircle size={17} />

              <span>Enviar mensagem</span>
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
