import Link from "next/link";

import type { PropertyPriceUnit } from "@/types/property";

import { formatPrice, formatPriceUnit } from "@/lib/properties/presentation";

import styles from "./FeaturedPropertyCard.module.css";

interface FeaturedPropertyCardProps {
  title: string;
  image: string;
  purpose: string;
  location: string;
  price: number;
  area: number;
  href: string;
  priceUnit?: PropertyPriceUnit;
}

export default function FeaturedPropertyCard({
  title,
  image,
  purpose,
  location,
  price,
  area,
  href,
  priceUnit,
}: FeaturedPropertyCardProps) {
  const priceSuffix = formatPriceUnit(priceUnit);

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

        <h3>{title}</h3>

        <p>
          {formatPrice(price)}
          {priceSuffix} · {area} m²
        </p>
      </div>

      <Link
        href={href}
        className={styles.cardLink}
        aria-label={`Ver detalhes de ${title}`}
      />
    </article>
  );
}
