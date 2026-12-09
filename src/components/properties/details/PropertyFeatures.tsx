import { Maximize, BedDouble, Bath } from "lucide-react";

import type { Property } from "@/types/property";

import styles from "./PropertyFeatures.module.css";

type PropertyFeaturesProps = {
  property: Pick<Property, "area" | "bedrooms" | "bathrooms">;
};

export default function PropertyFeatures({ property }: PropertyFeaturesProps) {
  return (
    <section className={styles.section}>
      <h2>Características do imóvel</h2>

      <div className={styles.features}>
        <div className={styles.feature}>
          <Maximize size={24} />

          <strong>{property.area} m²</strong>

          <span>Área do imóvel</span>
        </div>

        {property.bedrooms !== undefined && (
          <div className={styles.feature}>
            <BedDouble size={24} />

            <strong>{property.bedrooms}</strong>

            <span>{property.bedrooms === 1 ? "Quarto" : "Quartos"}</span>
          </div>
        )}

        {property.bathrooms !== undefined && (
          <div className={styles.feature}>
            <Bath size={24} />

            <strong>{property.bathrooms}</strong>

            <span>{property.bathrooms === 1 ? "Banheiro" : "Banheiros"}</span>
          </div>
        )}
      </div>
    </section>
  );
}
