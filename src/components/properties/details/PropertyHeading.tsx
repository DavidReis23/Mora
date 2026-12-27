import { MapPin } from "lucide-react";

import type { Property } from "@/types/property";

import { typeLabels } from "@/constants/propertyOptions";

import PropertyShareButton from "../actions/PropertyShareButton";

import styles from "./PropertyHeading.module.css";

type PropertyHeadingProps = {
  property: Property;
};

export default function PropertyHeading({ property }: PropertyHeadingProps) {
  return (
    <section className={styles.heading}>
      <span className={styles.type}>{typeLabels[property.type]}</span>

      <div className={styles.titleRow}>
        <h1>{property.title}</h1>

        <PropertyShareButton property={property} />
      </div>

      <p className={styles.location}>
        <MapPin size={18} aria-hidden="true" />
        {property.neighborhood} · {property.city} - {property.state}
      </p>
    </section>
  );
}
