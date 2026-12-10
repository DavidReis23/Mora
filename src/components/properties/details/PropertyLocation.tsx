import { MapPin } from "lucide-react";

import type { Property } from "@/types/property";

import styles from "./PropertyLocation.module.css";

type PropertyLocationProps = {
  property: Pick<Property, "neighborhood" | "city" | "state">;
};

export default function PropertyLocation({ property }: PropertyLocationProps) {
  return (
    <section className={styles.section}>
      <h2>Localização</h2>

      <div className={styles.location}>
        <MapPin size={24} />

        <div>
          <strong>{property.neighborhood}</strong>

          <p>
            {property.city} - {property.state}
          </p>
        </div>
      </div>
    </section>
  );
}
