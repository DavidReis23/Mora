import { House, KeyRound, Megaphone } from "lucide-react";

import styles from "./AboutSection.module.css";

export default function AboutSection() {
  return (
    <section
      id="sobre"
      className={styles.aboutSection}
      aria-labelledby="about-title"
    >
      <div className={styles.container}>
        <div className={styles.aboutIntro}>
          <div>
            <span className={styles.eyebrow}>SOBRE O MORA</span>

            <h2 id="about-title" className={styles.aboutTitle}>
              O seu lugar no
              <br />
              mercado imobiliário.
            </h2>
          </div>

          <p className={styles.aboutDescription}>
            O Mora é uma plataforma para quem deseja comprar, alugar ou anunciar
            imóveis. Nosso objetivo é conectar pessoas a oportunidades, com
            praticidade e uma experiência simples.
          </p>
        </div>

        <div className={styles.benefits}>
          <div className={styles.benefitsIntro}>
            <h3>Por que escolher o Mora?</h3>

            <p>
              Mais facilidade para encontrar oportunidades e divulgar imóveis.
            </p>
          </div>

          <div className={styles.benefit}>
            <span className={styles.benefitIcon}>
              <House size={24} strokeWidth={1.8} aria-hidden="true" />
            </span>

            <h4>Compra</h4>

            <p>Explore imóveis disponíveis para venda.</p>
          </div>

          <div className={styles.benefit}>
            <span className={styles.benefitIcon}>
              <KeyRound size={24} strokeWidth={1.8} aria-hidden="true" />
            </span>

            <h4>Aluguel</h4>

            <p>Encontre opções para morar ou alugar.</p>
          </div>

          <div className={styles.benefit}>
            <span className={styles.benefitIcon}>
              <Megaphone size={24} strokeWidth={1.8} aria-hidden="true" />
            </span>

            <h4>Anúncios</h4>

            <p>Um espaço para proprietários divulgarem seus imóveis.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
