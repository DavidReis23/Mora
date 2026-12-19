"use client";

import type { ChangeEvent } from "react";
import Image from "next/image";
import {
  Camera,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";

import { useClientProfile } from "@/hooks/useClientProfile";
import styles from "./ClientProfile.module.css";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "CL";

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ClientProfile() {
  const {
    profile,
    draftName,
    setDraftName,
    loading,
    busy,
    message,
    messageType,
    photoUrl,
    hasChanges,
    selectAvatar,
    removeAvatar,
    saveChanges,
  } = useClientProfile();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (file) {
      selectAvatar(file);
    }
  }

  function renderMessageIcon() {
    if (messageType === "success") return <CheckCircle2 size={18} />;
    if (messageType === "error") return <AlertCircle size={18} />;
    return <Info size={18} />;
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heading}>
          <span>ÁREA DO CLIENTE</span>
          <h1>Meu perfil</h1>
          <p>Gerencie sua foto e as informações da sua conta.</p>
        </header>

        {loading ? (
          <p role="status">Carregando perfil...</p>
        ) : profile ? (
          <>
            <div className={styles.profileGrid}>
              <section className={styles.card}>
                <h2>Foto de perfil</h2>
                <p className={styles.subtitle}>
                  Personalize sua identificação no Mora.
                </p>

                <div className={styles.photoBlock}>
                  <div className={styles.avatar}>
                    {photoUrl ? (
                      <Image
                        key={photoUrl}
                        src={photoUrl}
                        alt="Foto de perfil"
                        width={132}
                        height={132}
                        unoptimized
                        className={styles.avatarImage}
                      />
                    ) : (
                      <span>{getInitials(draftName || profile.name)}</span>
                    )}
                  </div>

                  <div className={styles.photoActions}>
                    <div className={styles.buttons}>
                      <label className={styles.uploadButton}>
                        <Camera size={17} />
                        {photoUrl ? "Alterar foto" : "Adicionar foto"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleFileChange}
                          disabled={busy}
                          className={styles.fileInput}
                        />
                      </label>

                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={removeAvatar}
                        disabled={!photoUrl || busy}
                      >
                        <Trash2 size={17} />
                        Remover foto
                      </button>
                    </div>

                    <p className={styles.hint}>
                      JPG, PNG ou WebP. Máximo de 2 MB.
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.card}>
                <h2>Informações da conta</h2>
                <p className={styles.subtitle}>
                  Atualize seus dados cadastrados no Mora.
                </p>

                <div className={styles.form}>
                  <div className={styles.field}>
                    <label htmlFor="profile-name">Nome completo</label>
                    <input
                      id="profile-name"
                      type="text"
                      value={draftName}
                      onChange={(event) => setDraftName(event.target.value)}
                      maxLength={100}
                      autoComplete="name"
                      disabled={busy}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="profile-email">E-mail</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      readOnly
                    />
                  </div>
                </div>

                <div className={styles.actionsRow}>
                  {message && (
                    <div
                      className={`${styles.feedback} ${
                        messageType === "success"
                          ? styles.feedbackSuccess
                          : messageType === "error"
                            ? styles.feedbackError
                            : styles.feedbackInfo
                      }`}
                      role="status"
                    >
                      {renderMessageIcon()}
                      <span>{message}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    className={styles.saveButton}
                    onClick={saveChanges}
                    disabled={!hasChanges || busy}
                  >
                    <Save size={18} />
                    {busy ? "Salvando..." : "Salvar alterações"}
                  </button>
                </div>
              </section>
            </div>
          </>
        ) : (
          <p>Não foi possível apresentar o perfil.</p>
        )}
      </div>
    </main>
  );
}
