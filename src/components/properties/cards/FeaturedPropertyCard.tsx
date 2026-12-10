import Link from "next/link";

import type { Property } from "@/types/property";

import {
  propertyImages,
  purposeLabels,
  formatPrice,
  formatPriceUnit,
} from "@/lib/properties/presentation";

import styles from "./FeaturedPropertyCard.module.css";

type FeaturedPropertyCardProps = {
  property: Pick<
    Property,
    | "id"
    | "title"
    | "type"
    | "purpose"
    | "city"
    | "state"
    | "price"
    | "priceUnit"
    | "area"
  >;
};

export default function FeaturedPropertyCard({
  property,
}: FeaturedPropertyCardProps) {
  const image = propertyImages[property.type];

  const purpose = purposeLabels[property.purpose];

  const location = `${property.city}, ${property.state}`;

  const priceSuffix = formatPriceUnit(property.priceUnit);

  const href = `/imoveis/${property.id}`;

  return (
    <article
      className={styles.card}
      style={{
        backgroundImage: `
          linear-gradient(
            to top,
            rgba(7, 22, 38, 0.95),
            transparent
          ),
          url("${image}")
        `,
      }}
    >
      <span className={styles.badge}>Em destaque</span>

      <div className={styles.content}>
        <span>
          {purpose} · {location}
        </span>

        <h3>{property.title}</h3>

        <p>
          {formatPrice(property.price)}
          {priceSuffix} · {property.area} m²
        </p>
      </div>

      <Link
        href={href}
        className={styles.cardLink}
        aria-label={`Ver detalhes de ${property.title}`}
      />
    </article>
  );
}
