import Link from "next/link";

import PropertyCard from "@/components/properties/cards/PropertyCard";

import type { Property } from "@/types/property";

import styles from "./FeaturedPropertiesSection.module.css";

type FeaturedPropertiesSectionProps = {
  properties: Property[];
};

export default function FeaturedPropertiesSection({
  properties,
}: FeaturedPropertiesSectionProps) {
  return (
    <section
      id="imoveis"
      className={styles.section}
      aria-labelledby="featured-title"
    >
      <div className={styles.container}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>ENCONTRE SEU PRÓXIMO LUGAR</span>

            <h2 id="featured-title" className={styles.sectionTitle}>
              Imóveis em destaque
            </h2>
          </div>

          <Link href="/imoveis" className={styles.moreLink}>
            Ver todos os imóveis →
          </Link>
        </div>

        <div className={styles.propertyGrid}>
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </div>
    </section>
  );
}
