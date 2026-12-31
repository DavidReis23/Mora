"use client";

import {
  ShieldCheck,
  Shield,
  FileText,
  Cookie,
  Info,
  ChevronRight,
} from "lucide-react";

import { LegalLink } from "@/components/legal/LegalNavigation";

import { legalLinks } from "@/constants/legalDocuments";

import { openCookieNotice } from "./CookieBanner";

import styles from "./PrivacySettings.module.css";

const icons = {
  termos: FileText,
  privacidade: Shield,
  cookies: Cookie,
};

export default function PrivacySettings() {
  return (
    <section className={styles.card} aria-labelledby="privacy-settings-title">
      <div className={styles.heading}>
        <span className={styles.headingIcon}>
          <ShieldCheck size={21} aria-hidden="true" />
        </span>

        <div>
          <h2 id="privacy-settings-title">Privacidade e dados</h2>

          <p>Consulte os documentos legais e as informações de privacidade.</p>
        </div>
      </div>

      <div className={styles.options}>
        {legalLinks.map(({ key, href, label }) => {
          const Icon = icons[key];

          return (
            <LegalLink key={key} href={href} className={styles.option}>
              <Icon
                size={19}
                className={styles.optionIcon}
                aria-hidden="true"
              />

              <span>{label}</span>

              <ChevronRight
                size={16}
                className={styles.chevron}
                aria-hidden="true"
              />
            </LegalLink>
          );
        })}

        <button
          type="button"
          className={styles.option}
          onClick={openCookieNotice}
        >
          <Info size={19} className={styles.optionIcon} aria-hidden="true" />

          <span>Aviso de cookies</span>

          <ChevronRight
            size={16}
            className={styles.chevron}
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
