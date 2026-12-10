import Header from "@/components/layout/Header";
import OwnerListingsSection from "@/components/owner/OwnerListingsSection";
import { ownerListingsDemo } from "@/constants/ownerListings";

import styles from "./page.module.css";

export default function MinhaContaPage() {
  return (
    <>
      {/* CABEÇALHO DO MORA */}
      <Header variant="account" />

      <main className={styles.page}>
        <div className={styles.container}>
          {/* APRESENTAÇÃO DA ÁREA DO PROPRIETÁRIO */}
          <header className={styles.heading}>
            <p className={styles.eyebrow}>ÁREA DO PROPRIETÁRIO</p>
            <h1 className={styles.title}>Minha conta</h1>
            <p className={styles.description}>
              Gerencie seu perfil, acompanhe o desempenho e atualize a
              disponibilidade dos seus imóveis.
            </p>
          </header>

          {/* ANÚNCIOS DO PROPRIETÁRIO */}
          <OwnerListingsSection initialListings={ownerListingsDemo} />
        </div>
      </main>
    </>
  );
}