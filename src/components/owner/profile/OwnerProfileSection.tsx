"use client";

import { useState, type FormEvent } from "react";
import styles from "./OwnerProfileSection.module.css";

type ProfileType = "individual" | "company";
type TextField = "name" | "cnpj" | "city" | "phone" | "email" | "bio";

interface ProfileData {
  type: ProfileType;
  name: string;
  cnpj: string;
  city: string;
  phone: string;
  email: string;
  bio: string;
  showCnpj: boolean;
}

const initialProfile: ProfileData = {
  type: "individual",
  name: "",
  cnpj: "",
  city: "",
  phone: "",
  email: "",
  bio: "",
  showCnpj: false,
};

export default function OwnerProfileSection() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [saveMessage, setSaveMessage] = useState("");

  const isCompany = profile.type === "company";

  function updateTextField(field: TextField, value: string) {
    setProfile((currentProfile) => ({
      ...currentProfile,
      [field]: value,
    }));
    setSaveMessage("");
  }

  function selectProfileType(type: ProfileType) {
    setProfile((currentProfile) => ({
      ...currentProfile,
      type,
      cnpj: type === "individual" ? "" : currentProfile.cnpj,
      showCnpj: type === "individual" ? false : currentProfile.showCnpj,
    }));
    setSaveMessage("");
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveMessage(
      "Prévia atualizada. O salvamento definitivo será conectado depois.",
    );
  }

  return (
    <section className={styles.section} aria-labelledby="profile-title">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="profile-title">Dados do proprietário</h2>
          <p>Escolha como você atua no Mora e mantenha seus contatos atualizados.</p>
        </div>
      </div>

      <div className={styles.profileLayout}>
        <form className={styles.form} onSubmit={handleSave}>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Modalidade de cadastro</legend>

            <div className={styles.typeSelector}>
              <button
                type="button"
                className={
                  !isCompany ? styles.typeButtonActive : styles.typeButton
                }
                aria-pressed={!isCompany}
                onClick={() => selectProfileType("individual")}
              >
                Pessoa Física
              </button>

              <button
                type="button"
                className={
                  isCompany ? styles.typeButtonActive : styles.typeButton
                }
                aria-pressed={isCompany}
                onClick={() => selectProfileType("company")}
              >
                Pessoa Jurídica
              </button>
            </div>
          </fieldset>

          <div className={styles.fieldsGrid}>
            <label className={styles.field}>
              <span>{isCompany ? "Razão social" : "Nome completo"}</span>
              <input
                className={styles.input}
                value={profile.name}
                onChange={(event) => updateTextField("name", event.target.value)}
                placeholder={
                  isCompany ? "Nome da empresa" : "Seu nome completo"
                }
                autoComplete="name"
              />
            </label>

            {isCompany && (
              <label className={styles.field}>
                <span>CNPJ</span>
                <input
                  className={styles.input}
                  value={profile.cnpj}
                  onChange={(event) => updateTextField("cnpj", event.target.value)}
                  placeholder="00.000.000/0000-00"
                  inputMode="numeric"
                />
              </label>
            )}

            <label className={styles.field}>
              <span>Cidade / estado</span>
              <input
                className={styles.input}
                value={profile.city}
                onChange={(event) => updateTextField("city", event.target.value)}
                placeholder="Ex.: Tauá, CE"
                autoComplete="address-level2"
              />
            </label>

            <label className={styles.field}>
              <span>Telefone / WhatsApp</span>
              <input
                className={styles.input}
                value={profile.phone}
                onChange={(event) => updateTextField("phone", event.target.value)}
                placeholder="(00) 00000-0000"
                autoComplete="tel"
                inputMode="tel"
              />
            </label>

            <label className={styles.field}>
              <span>E-mail de contato</span>
              <input
                className={styles.input}
                type="email"
                value={profile.email}
                onChange={(event) => updateTextField("email", event.target.value)}
                placeholder="voce@email.com"
                autoComplete="email"
              />
            </label>

            <label className={`${styles.field} ${styles.wideField}`}>
              <span>Sobre você, visível aos clientes</span>
              <textarea
                className={styles.textarea}
                value={profile.bio}
                onChange={(event) => updateTextField("bio", event.target.value)}
                placeholder="Conte um pouco sobre você ou sua empresa."
                rows={4}
              />
            </label>
          </div>

          {isCompany && (
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={profile.showCnpj}
                onChange={(event) =>
                  setProfile((currentProfile) => ({
                    ...currentProfile,
                    showCnpj: event.target.checked,
                  }))
                }
              />
              Exibir CNPJ no perfil público
            </label>
          )}

          <div className={styles.formFooter}>
            <button className={styles.saveButton} type="submit">
              Salvar alterações
            </button>
            <p className={styles.saveMessage} role="status" aria-live="polite">
              {saveMessage}
            </p>
          </div>
        </form>

        <aside className={styles.preview} aria-label="Prévia do perfil público">
          <div className={styles.previewHeading}>
            <div>
              <span className={styles.previewEyebrow}>VISÃO DO CLIENTE</span>
              <h3>Seu perfil público</h3>
            </div>
            <span className={styles.previewBadge}>Prévia</span>
          </div>

          <article className={styles.publicCard}>
            <div className={styles.publicIdentity}>
              <span className={styles.avatar}>
                {profile.name.trim().charAt(0).toUpperCase() || "M"}
              </span>

              <div>
                <span className={styles.accountType}>
                  {isCompany ? "Pessoa Jurídica" : "Pessoa Física"}
                </span>
                <h4>{profile.name || "Seu nome aparecerá aqui"}</h4>
                <p>{profile.city || "Sua cidade aparecerá aqui"}</p>
              </div>
            </div>

            <p className={styles.bio}>
              {profile.bio || "Sua apresentação para os clientes aparecerá aqui."}
            </p>

            {isCompany && profile.showCnpj && profile.cnpj && (
              <p className={styles.publicCnpj}>CNPJ: {profile.cnpj}</p>
            )}

            <div className={styles.contactDetails}>
              <p>
                <strong>Telefone / WhatsApp</strong>
                <span>{profile.phone || "Não informado"}</span>
              </p>
              <p>
                <strong>E-mail</strong>
                <span>{profile.email || "Não informado"}</span>
              </p>
            </div>
          </article>
        </aside>
      </div>
    </section>
  );
}