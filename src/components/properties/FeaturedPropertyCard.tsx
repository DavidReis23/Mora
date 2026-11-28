import styles from "./FeaturedPropertyCard.module.css";

interface FeaturedPropertyCardProps {
  title: string;
  image: string;
  purpose: string;
  location: string;
  price: number;
  area: number;
}

export default function FeaturedPropertyCard({
  title,
  image,
  purpose,
  location,
  price,
  area,
}: FeaturedPropertyCardProps) {
  return (
    <article
      className={styles.card}
      style={{
        backgroundImage: `
      linear-gradient(to top, rgba(7, 22, 38, 0.95), transparent),
      url("${image}")
    `,
      }}
    >
      <span className={styles.badge}>Em destaque</span>

      <div className={styles.content}>
        <span>
          {purpose} · {location}
        </span>

        <h3>{title}</h3>

        <p>
          {price.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })}{" "}
          · {area} m²
        </p>
      </div>
    </article>
  );
}
