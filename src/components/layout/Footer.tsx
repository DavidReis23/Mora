import { LegalLink } from "@/components/legal/LegalNavigation";

import { CookieNoticeButton } from "@/components/privacy/CookieBanner";

import { legalLinks } from "@/constants/legalDocuments";

import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.information}>
          <p>© 2026 Mora. Todos os direitos reservados.</p>

          <p>Mora — Mercado de Oportunidades Residenciais e Aluguéis.</p>
        </div>

        <nav className={styles.legalLinks} aria-label="Informações legais">
          {legalLinks.map(({ key, href, label }) => (
            <LegalLink key={key} href={href}>
              {label}
            </LegalLink>
          ))}

          <CookieNoticeButton />
        </nav>
      </div>
    </footer>
  );
}
