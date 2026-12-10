import type { Property } from "@/types/property";

import PropertyCard from "../cards/PropertyCard";

import styles from "./SimilarProperties.module.css";

type SimilarPropertiesProps = {
  properties: Property[];
};

export default function SimilarProperties({
  properties,
}: SimilarPropertiesProps) {
  if (properties.length === 0) {
    return null;
  }

  return (
    <section className={styles.similarSection}>
      <h2>Imóveis semelhantes</h2>

      <div className={styles.similarGrid}>
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} showActions />
        ))}
      </div>
    </section>
  );
}
