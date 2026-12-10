import { Suspense } from "react";

import Header from "@/components/layout/Header";
import OwnerListingsSection from "@/components/owner/OwnerListingsSection";
import OwnerProfileSection from "@/components/owner/profile/OwnerProfileSection";
import { ownerListingsDemo } from "@/constants/ownerListings";

import styles from "./page.module.css";

type AccountSection =
  | "perfil"
  | "anuncios"
  | "favoritos"
  | "configuracoes"
  | "mensagens";

type MinhaContaPageProps = {
  searchParams: Promise<{ secao?: string | string[] }>;
};

const availableSections: AccountSection[] = [
  "perfil",
  "anuncios",
  "favoritos",
  "configuracoes",
  "mensagens",
];

const sectionContent: Record<
  AccountSection,
  { title: string; description: string }
> = {
  perfil: {
    title: "Meu perfil público",
    description:
      "Configure seus dados e veja como os clientes encontrarão seu perfil.",
  },
  anuncios: {
    title: "Minha conta",
    description:
      "Gerencie seu perfil, acompanhe o desempenho e atualize a disponibilidade dos seus imóveis.",
  },
  favoritos: {
    title: "Favoritos",
    description: "Esta tela será construída na próxima etapa.",
  },
  configuracoes: {
    title: "Configurações",
    description: "Esta tela será construída na próxima etapa.",
  },
  mensagens: {
    title: "Mensagens",
    description: "Esta tela será construída na próxima etapa.",
  },
};

export default function MinhaContaPage({
  searchParams,
}: MinhaContaPageProps) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <MinhaContaContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MinhaContaContent({ searchParams }: MinhaContaPageProps) {
  const params = await searchParams;
  const requestedSection = Array.isArray(params.secao)
    ? params.secao[0]
    : params.secao;

  const section =
    availableSections.find((item) => item === requestedSection) ?? "anuncios";
  const heading = sectionContent[section];
  const activeMenuSection =
    section === "mensagens" ? "anuncios" : section;

  return (
    <>
      <Header variant="account" activeSection={activeMenuSection} />

      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.heading}>
            <p className={styles.eyebrow}>ÁREA DO PROPRIETÁRIO</p>
            <h1 className={styles.title}>{heading.title}</h1>
            <p className={styles.description}>{heading.description}</p>
          </header>

          {section === "anuncios" && (
            <OwnerListingsSection initialListings={ownerListingsDemo} />
          )}

          {section === "perfil" && <OwnerProfileSection />}

          {section !== "anuncios" && section !== "perfil" && (
            <section className={styles.placeholder}>
              <h2>{heading.title}</h2>
              <p>Vamos montar esta seção em uma próxima etapa.</p>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

function LoadingFallback() {
  return (
    <>
      <Header variant="account" />

      <main className={styles.page}>
        <div className={styles.container}>
          <p className={styles.description}>Carregando área do proprietário...</p>
        </div>
      </main>
    </>
  );
}