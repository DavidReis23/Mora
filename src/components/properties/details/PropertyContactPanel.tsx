import type { Property } from "@/types/property";

import {
  purposeLabels,
  formatPrice,
  formatPriceUnit,
} from "@/lib/properties/presentation";

import PropertyAdvertiser from "../cards/PropertyAdvertiser";
import PropertyActionButton from "../actions/PropertyActionButton";

import styles from "./PropertyContactPanel.module.css";

type PropertyContactPanelProps = {
  property: Pick<
    Property,
    "title" | "purpose" | "price" | "priceUnit" | "advertiser"
  >;
};

export default function PropertyContactPanel({
  property,
}: PropertyContactPanelProps) {
  const priceSuffix = formatPriceUnit(property.priceUnit);

  return (
    <aside className={styles.contactPanel}>
      <span className={styles.purpose}>{purposeLabels[property.purpose]}</span>

      <div className={styles.price}>
        <strong>{formatPrice(property.price)}</strong>

        <span>{priceSuffix}</span>
      </div>

      <div className={styles.divider} />

      {property.advertiser && (
        <PropertyAdvertiser advertiser={property.advertiser} />
      )}

      <div className={styles.contactActions}>
        <PropertyActionButton
          action="message"
          propertyTitle={property.title}
          className={styles.messageButton}
        />

        <PropertyActionButton
          action="favorite"
          propertyTitle={property.title}
          className={styles.favoriteButton}
        />
      </div>

      <p className={styles.contactHint}>
        Entre na sua conta para salvar imóveis e conversar com os anunciantes.
      </p>
    </aside>
  );
}
