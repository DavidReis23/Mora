import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import Hero from "@/components/home/Hero";
import FeaturedPropertiesSection from "@/components/home/FeaturedPropertiesSection";
import AnnounceSection from "@/components/home/AnnounceSection";
import AboutSection from "@/components/home/AboutSection";

import { properties } from "@/mocks/properties";

import styles from "./page.module.css";

export default function HomePage() {
  const featuredProperties = properties.slice(0, 3);

  return (
    <>
      <Header />

      <main className={styles.main}>
        <Hero />

        <FeaturedPropertiesSection properties={featuredProperties} />

        <AnnounceSection />

        <AboutSection />
      </main>

      <Footer />
    </>
  );
}
