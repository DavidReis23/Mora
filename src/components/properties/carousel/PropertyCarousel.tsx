"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { properties } from "@/mocks/properties";

import { useInfiniteCarousel } from "@/hooks/useInfiniteCarousel";

import { wrapIndex } from "@/lib/properties/carousel";

import FeaturedPropertyCard from "../cards/FeaturedPropertyCard";

import styles from "./PropertyCarousel.module.css";

const featuredProperties = properties.slice(0, 6);

export default function PropertyCarousel() {
  const totalProperties = featuredProperties.length;

  const {
    currentIndex,
    direction,
    nextImage,
    prevImage,
    selectImage,
    finishTransition,
  } = useInfiniteCarousel(totalProperties);

  if (totalProperties === 0) {
    return null;
  }

  const visibleProperties = Array.from(
    { length: 5 },
    (_, index) =>
      featuredProperties[wrapIndex(currentIndex + index - 1, totalProperties)],
  );

  return (
    <section className={styles.carousel}>
      <h2>Imóveis em destaque</h2>

      <div className={styles.carouselWrapper}>
        <button
          type="button"
          className={styles.prevButton}
          onClick={prevImage}
          aria-label="Imóvel anterior"
        >
          <ChevronLeft size={24} />
        </button>

        <div className={styles.viewport}>
          <div
            className={`${styles.track} ${
              direction === 1
                ? styles.forward
                : direction === -1
                  ? styles.backward
                  : ""
            }`}
            onTransitionEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                event.propertyName === "transform"
              ) {
                finishTransition();
              }
            }}
          >
            {visibleProperties.map((property, index) => (
              <FeaturedPropertyCard key={index} property={property} />
            ))}
          </div>
        </div>

        <button
          type="button"
          className={styles.nextButton}
          onClick={nextImage}
          aria-label="Próximo imóvel"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <div className={styles.indicators}>
        {featuredProperties.map((property, index) => (
          <button
            key={property.id}
            type="button"
            className={`${styles.dot} ${
              currentIndex === index ? styles.active : ""
            }`}
            onClick={() => selectImage(index)}
            disabled={direction !== 0}
            aria-label={`Ir para o imóvel ${index + 1}`}
            aria-current={currentIndex === index ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
