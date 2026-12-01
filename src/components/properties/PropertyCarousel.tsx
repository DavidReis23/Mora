"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import styles from "./PropertyCarousel.module.css";
import FeaturedPropertyCard from "./FeaturedPropertyCard";

const featuredProperties = [
  {
    id: 1,
    title: "Casa residencial no Centro",
    image: "/casa.png",
    purpose: "Venda",
    location: "Tauá, CE",
    price: 280000,
    area: 130,
  },
  {
    id: 2,
    title: "Terreno",
    image: "/casa.png",
    purpose: "Venda",
    location: "Tauá, CE",
    price: 280000,
    area: 130,
  },
  {
    id: 3,
    title: "Chácara",
    image: "/casa.png",
    purpose: "Venda",
    location: "Tauá, CE",
    price: 280000,
    area: 130,
  },
  {
    id: 4,
    title: "Apartamento no Centro",
    image: "/casa.png",
    purpose: "Aluguel",
    location: "Tauá, CE",
    price: 1200,
    area: 85,
  },
  {
    id: 5,
    title: "Casa com piscina",
    image: "/casa.png",
    purpose: "Venda",
    location: "Tauá, CE",
    price: 450000,
    area: 210,
  },
  {
    id: 6,
    title: "Ponto comercial",
    image: "/casa.png",
    purpose: "Aluguel",
    location: "Tauá, CE",
    price: 1800,
    area: 100,
  },
];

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
