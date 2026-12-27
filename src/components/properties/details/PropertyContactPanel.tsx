import type { Property } from "@/types/property";

import {
  purposeLabels,
  formatPrice,
  formatPriceUnit,
} from "@/lib/properties/presentation";

import PropertyAdvertiser from "../cards/PropertyAdvertiser";
import PropertyActionButton from "../actions/PropertyActionButton";
import PropertyReportButton from "../actions/PropertyReportButton";

import styles from "./PropertyContactPanel.module.css";

type PropertyContactPanelProps = {
  property: Pick<
    Property,
    "id" | "title" | "purpose" | "price" | "priceUnit" | "advertiser"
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
          propertyId={property.id}
          propertyTitle={property.title}
          className={styles.messageButton}
        />

        <PropertyActionButton
          action="favorite"
          propertyId={property.id}
          propertyTitle={property.title}
          className={styles.favoriteButton}
        />

        <PropertyReportButton propertyTitle={property.title} />
      </div>
    </aside>
  );
}
