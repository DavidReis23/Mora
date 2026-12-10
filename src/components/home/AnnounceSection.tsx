import Link from "next/link";

import styles from "./AnnounceSection.module.css";

export default function AnnounceSection() {
  return (
    <section
      id="anunciar"
      className={styles.announceSection}
      aria-labelledby="announce-title"
    >
      <div className={styles.container}>
        <div className={styles.announceContent}>
          <span className={styles.eyebrow}>PARA QUEM DESEJA ANUNCIAR</span>

          <h2 id="announce-title" className={styles.announceTitle}>
            Seu imóvel merece ser encontrado.
          </h2>

          <p className={styles.announceDescription}>
            Divulgue seu imóvel no Mora e conecte-se com pessoas interessadas em
            comprar ou alugar. Tudo em um só lugar.
          </p>

          <Link href="/cadastro" className={styles.announceButton}>
            Anunciar meu imóvel
          </Link>

          <p className={styles.announceNote}>
            Para anunciar, é necessário ter uma conta de proprietário.
          </p>
        </div>
      </div>
    </section>
  );
}
