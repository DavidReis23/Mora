import Link from "next/link";

import Header from "@/components/layout/Header";
import OwnerAnnouncementForm from "@/components/owner/announcement/OwnerAnnouncementForm";

import styles from "./page.module.css";

export default function NovoAnuncioPage() {
  return (
    <>
      {/* CABEÇALHO DE ANÚNCIO: LOGO, MENSAGENS E PERFIL */}
      <Header variant="announcement" />

      <main className={styles.page}>
        <div className={styles.container}>
          {/* LINK DE VOLTA, LOGO ABAIXO DO CABEÇALHO */}
          <Link href="/minha-conta" className={styles.backLink}>
            <span aria-hidden="true">←</span>
            <span>Voltar para a Área do Proprietário</span>
          </Link>

          {/* TÍTULO DA PÁGINA */}
          <header className={styles.heading}>
            <p className={styles.eyebrow}>ÁREA DO PROPRIETÁRIO</p>
            <h1 className={styles.title}>Anunciar imóvel</h1>
            <p className={styles.description}>
              Conte os detalhes do imóvel para criar seu anúncio no Mora.
            </p>
          </header>

          {/* FORMULÁRIO DO ANÚNCIO */}
          <section
            className={styles.formPanel}
            aria-label="Cadastro de imóvel"
          >
            <OwnerAnnouncementForm />
          </section>
        </div>
      </main>
    </>
  );
}