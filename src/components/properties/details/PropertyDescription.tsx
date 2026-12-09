import type { Property } from "@/types/property";

import { typeLabels } from "@/constants/propertyOptions";

import styles from "./PropertyDescription.module.css";

type PropertyDescriptionProps = {
  property: Pick<Property, "type" | "neighborhood" | "city" | "state" | "area">;
};

export default function PropertyDescription({
  property,
}: PropertyDescriptionProps) {
  return (
    <section className={styles.section}>
      <h2>Sobre o imóvel</h2>

      <p className={styles.description}>
        {typeLabels[property.type]} localizado em {property.neighborhood}, na
        cidade de {property.city} - {property.state}, com área de{" "}
        {property.area} m².
      </p>

      <p className={styles.description}>
        Este anúncio é demonstrativo e foi disponibilizado para testes da
        plataforma Mora.
      </p>
    </section>
  );
}
