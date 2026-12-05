"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { properties } from "@/constants/properties";

import { propertyImages, purposeLabels } from "@/lib/properties/presentation";

import FeaturedPropertyCard from "../cards/FeaturedPropertyCard";
import styles from "./PropertyCarousel.module.css";

const featuredProperties = properties.slice(0, 6).map((property) => ({
  id: property.id,
  title: property.title,
  image: propertyImages[property.type],
  purpose: purposeLabels[property.purpose],
  location: `${property.city}, ${property.state}`,
  price: property.price,
  priceUnit: property.priceUnit,
  area: property.area,
}));

export default function PropertyCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const [direction, setDirection] = useState<-1 | 0 | 1>(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reducedMotion) return;

      setDirection((current) => (current === 0 ? 1 : current));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  function nextSlide() {
    setDirection((current) => (current === 0 ? 1 : current));
  }

  function prevSlide() {
    setDirection((current) => (current === 0 ? -1 : current));
  }

  function handleTransitionEnd() {
    if (direction === 0) return;

    setCurrentIndex(
      (prevIndex) =>
        (prevIndex + direction + featuredProperties.length) %
        featuredProperties.length,
    );

    setDirection(0);
  }

  const visibleProperties = Array.from(
    { length: 5 },
    (_, index) =>
      featuredProperties[
        (currentIndex + index - 1 + featuredProperties.length) %
          featuredProperties.length
      ],
  );

  return (
    <section className={styles.carousel}>
      <h2>Imóveis em destaque</h2>

      <div className={styles.carouselWrapper}>
        <button
          type="button"
          className={styles.prevButton}
          onClick={prevSlide}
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
                handleTransitionEnd();
              }
            }}
          >
            {visibleProperties.map((property, index) => (
              <FeaturedPropertyCard
                key={index}
                title={property.title}
                image={property.image}
                purpose={property.purpose}
                location={property.location}
                price={property.price}
                area={property.area}
                priceUnit={property.priceUnit}
                href={`/imoveis/${property.id}`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className={styles.nextButton}
          onClick={nextSlide}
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
            onClick={() => setCurrentIndex(index)}
            disabled={direction !== 0}
            aria-label={`Ir para o imóvel ${index + 1}`}
            aria-current={currentIndex === index ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
