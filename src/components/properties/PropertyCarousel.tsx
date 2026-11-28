"use client";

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
];

export default function PropertyCarousel() {
  return (
    <section className={styles.carousel}>
      <h2>Imóveis em destaque</h2>
      <div className={styles.track}>
        {featuredProperties.map((property) => (
          <FeaturedPropertyCard
            key={property.id}
            title={property.title}
            image={property.image}
            purpose={property.purpose}
            location={property.location}
            price={property.price}
            area={property.area}
          />
        ))}
      </div>
    </section>
  );
}
