"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Trash2, X } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import styles from "./DeleteAccount.module.css";

export default function DeleteAccount() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const canDelete =
    password.length > 0 && confirmation === "EXCLUIR" && accepted && !deleting;

  function closeForm() {
    if (deleting) return;

    setOpen(false);
    setPassword("");
    setConfirmation("");
    setAccepted(false);
    setError("");
  }

  async function handleDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canDelete) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          password,
          confirmation,
          accepted,
        }),
      });

      const result: {
        success?: boolean;
        error?: string;
      } = await response.json();

      if (!response.ok || !result.success) {
        setError(result.error || "Não foi possível excluir sua conta.");
        return;
      }

      const supabase = createClient();

      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {}

      setPassword("");
      router.replace("/login?conta=excluida");
      router.refresh();
    } catch {
      setError("Não foi possível concluir a solicitação. Tente novamente.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className={styles.card}>
      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <span className={styles.icon}>
            <Trash2 size={20} />
          </span>

          <div>
            <h2>Excluir conta</h2>
            <p>Exclua permanentemente sua conta do Mora.</p>
          </div>
        </div>

        <button
          type="button"
          className={styles.openButton}
          onClick={() => {
            if (open) {
              closeForm();
            } else {
              setOpen(true);
            }
          }}
          disabled={deleting}
          aria-expanded={open}
          aria-controls="delete-account-form"
        >
          {open ? (
            <>
              <X size={16} />
              Cancelar
            </>
          ) : (
            "Excluir conta"
          )}
        </button>
      </div>

      {open && (
        <div id="delete-account-form" className={styles.expanded}>
          <div className={styles.warning}>
            <ShieldAlert size={19} />
            <div>
              <strong>Esta ação não poderá ser desfeita.</strong>
              <p>
                Sua conta e as fotos de perfil serão excluídas. Confirme sua
                identidade para continuar.
              </p>
            </div>
          </div>

          <form onSubmit={handleDelete}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="delete-password">Senha atual</label>

                <input
                  id="delete-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={deleting}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="delete-confirmation">
                  Digite EXCLUIR para confirmar
                </label>

                <input
                  id="delete-confirmation"
                  type="text"
                  placeholder="EXCLUIR"
                  autoComplete="off"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  disabled={deleting}
                  required
                />
              </div>
            </div>

            <label className={styles.checkRow}>
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                disabled={deleting}
              />

              <span>Estou ciente de que a exclusão é permanente.</span>
            </label>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={closeForm}
                disabled={deleting}
              >
                Manter minha conta
              </button>

              <button
                type="submit"
                className={styles.confirmButton}
                disabled={!canDelete}
              >
                <Trash2 size={16} />
                {deleting ? "Excluindo..." : "Excluir permanentemente"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
