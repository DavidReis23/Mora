"use client";

import { useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";

import {
  Sun,
  Moon,
  Monitor,
  LockKeyhole,
  ChevronDown,
  Save,
  CheckCircle2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import styles from "./ClientSettings.module.css";
import DeleteAccount from "./DeleteAccount";

type Theme = "light" | "dark" | "system";

type Feedback = {
  type: "success" | "error";
  text: string;
} | null;

const STORAGE_KEY = "mora-theme";
const THEME_EVENT = "mora-theme-change";

const themes = [
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Escuro", Icon: Moon },
  { value: "system", label: "Automático", Icon: Monitor },
] as const;

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    return "system";
  }

  return "system";
}

export default function ClientSettings() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "system");

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function changeTheme(value: Theme) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {}
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setFeedback(null);

    if (!currentPassword) {
      setFeedback({
        type: "error",
        text: "Informe sua senha atual.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setFeedback({
        type: "error",
        text: "A nova senha deve conter pelo menos 8 caracteres.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        text: "A confirmação não corresponde à nova senha.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      setFeedback({
        type: "error",
        text: "A nova senha deve ser diferente da atual.",
      });
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const { data, error: authError } = await supabase.auth.getUser();

      if (authError || !data.user) {
        throw new Error("Sessão inválida.");
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      });

      if (error) throw error;

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordOpen(false);

      setFeedback({
        type: "success",
        text: "Sua senha foi atualizada com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao alterar senha:", error);

      setFeedback({
        type: "error",
        text: "Não foi possível alterar a senha. Confira a senha atual e tente novamente.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heading}>
          <span>ÁREA DO CLIENTE</span>
          <h1>Configurações</h1>
          <p>
            Personalize sua experiência e gerencie a segurança da sua conta.
          </p>
        </header>

        <div className={styles.content}>
          <section className={styles.card}>
            <div className={styles.cardHeading}>
              <div>
                <h2>Aparência</h2>
                <p>Escolha o tema de sua preferência.</p>
              </div>
            </div>

            <div
              className={styles.themeOptions}
              role="group"
              aria-label="Selecionar tema"
            >
              {themes.map(({ value, label, Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={`${styles.themeOption} ${
                    theme === value ? styles.selected : ""
                  }`}
                  onClick={() => changeTheme(value)}
                  aria-pressed={theme === value}
                >
                  <Icon size={20} />

                  <span>{label}</span>

                  <span className={styles.radioIndicator}>
                    {theme === value && <span className={styles.radioDot} />}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <span className={styles.settingIcon}>
                  <LockKeyhole size={21} />
                </span>

                <div>
                  <h2>Alterar senha</h2>
                  <p>Atualize sua senha para manter sua conta protegida.</p>
                </div>
              </div>

              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => {
                  setPasswordOpen((previous) => !previous);
                  setFeedback(null);
                }}
                aria-expanded={passwordOpen}
                aria-controls="password-fields"
              >
                {passwordOpen ? "Cancelar" : "Alterar senha"}
                <ChevronDown
                  size={16}
                  className={passwordOpen ? styles.chevronOpen : ""}
                />
              </button>
            </div>

            {passwordOpen && (
              <form
                id="password-fields"
                className={styles.passwordForm}
                onSubmit={handlePasswordChange}
              >
                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label htmlFor="current-password">Senha atual</label>
                    <input
                      id="current-password"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(event) =>
                        setCurrentPassword(event.target.value)
                      }
                      required
                      disabled={saving}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="new-password">Nova senha</label>
                    <input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      minLength={8}
                      required
                      disabled={saving}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="confirm-password">
                      Confirmar nova senha
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      required
                      disabled={saving}
                    />
                  </div>
                </div>

                <div className={styles.formFooter}>
                  <p>Utilize uma senha forte e exclusiva.</p>

                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                  >
                    <Save size={17} />
                    {saving ? "Salvando..." : "Salvar nova senha"}
                  </button>
                </div>
              </form>
            )}

            {feedback && (
              <div
                className={`${styles.feedback} ${
                  feedback.type === "success"
                    ? styles.feedbackSuccess
                    : styles.feedbackError
                }`}
                role={feedback.type === "error" ? "alert" : "status"}
              >
                <CheckCircle2 size={17} />
                <span>{feedback.text}</span>
              </div>
            )}
          </section>

          <DeleteAccount />
        </div>
      </div>
    </main>
  );
}
