import styles from "./page.module.css";

import PropertyHeader from "@/components/layout/PropertyHeader";

import PropertyCarousel from "@/components/properties/carousel/PropertyCarousel";
import PropertyExplorer from "@/components/properties/catalog/PropertyExplorer";

export default function PropertiesPage() {
  return (
    <>
      <PropertyHeader />

      <main className={styles.main}>
        <section className={styles.heading}>
          <h1>Explorar imóveis</h1>

          <p>Encontre seu próximo lugar em Tauá e região.</p>
        </section>

        <PropertyCarousel />

        <PropertyExplorer />
      </main>
    </>
  );
}
