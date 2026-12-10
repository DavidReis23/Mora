import { MapPin } from "lucide-react";

import type { Property } from "@/types/property";

import { typeLabels } from "@/constants/propertyOptions";

import styles from "./PropertyHeading.module.css";

type PropertyHeadingProps = {
  property: Pick<
    Property,
    "type" | "title" | "neighborhood" | "city" | "state"
  >;
};

export default function PropertyHeading({ property }: PropertyHeadingProps) {
  return (
    <section className={styles.heading}>
      <span className={styles.type}>{typeLabels[property.type]}</span>

      <h1>{property.title}</h1>

      <p>
        <MapPin size={18} />
        {property.neighborhood} · {property.city} - {property.state}
      </p>
    </section>
  );
}
