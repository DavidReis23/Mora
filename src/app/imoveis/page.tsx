import styles from "./page.module.css";

import Header from "@/components/layout/Header";
import PropertyCarousel from "@/components/properties/carousel/PropertyCarousel";
import PropertyExplorer from "@/components/properties/catalog/PropertyExplorer";

export default function PropertiesPage() {
  return (
    <>
      <Header />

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
