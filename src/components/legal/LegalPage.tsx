import { LegalBackLink, LegalLink } from "./LegalNavigation";

import { Cookie, FileText, ShieldCheck } from "lucide-react";

import PropertyHeader from "@/components/layout/PropertyHeader";
import Footer from "@/components/layout/Footer";

import {
  legalDocuments,
  legalLinks,
  type LegalDocumentKey,
} from "@/constants/legalDocuments";

import styles from "./LegalPage.module.css";

type LegalPageProps = {
  document: LegalDocumentKey;
};

const icons = {
  termos: FileText,
  privacidade: ShieldCheck,
  cookies: Cookie,
};

export default function LegalPage({ document }: LegalPageProps) {
  const content = legalDocuments[document];

  const Icon = icons[document];

  return (
    <>
      <PropertyHeader />

      <main className={styles.page}>
        <div className={styles.container}>
          <LegalBackLink />

          <header className={styles.heading}>
            <span className={styles.icon}>
              <Icon size={28} aria-hidden="true" />
            </span>

            <div>
              <h1>{content.title}</h1>

              <p>{content.description}</p>
            </div>
          </header>

          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <nav className={styles.navigation} aria-label="Documentos legais">
                <h2>Informações legais</h2>

                {legalLinks.map(({ key, href, label }) => {
                  const NavIcon = icons[key];

                  return (
                    <LegalLink
                      key={key}
                      href={href}
                      className={styles.navLink}
                      aria-current={key === document ? "page" : undefined}
                    >
                      <NavIcon size={18} aria-hidden="true" />

                      <span>{label}</span>
                    </LegalLink>
                  );
                })}
              </nav>

              <nav
                className={styles.contents}
                aria-label="Seções deste documento"
              >
                <h2>Neste documento</h2>

                {content.sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
            </aside>

            <article className={styles.document}>
              <p className={styles.notice}>
                Versão preliminar do projeto. Este documento será revisado antes
                do lançamento oficial da plataforma.
              </p>

              {content.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className={styles.section}
                >
                  <h2>{section.title}</h2>

                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>
              ))}

              <nav
                className={styles.related}
                aria-label="Outros documentos legais"
              >
                {legalLinks
                  .filter((link) => link.key !== document)
                  .map((link) => (
                    <LegalLink key={link.key} href={link.href}>
                      {link.label}
                    </LegalLink>
                  ))}
              </nav>
            </article>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
