"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { ShieldAlert, Trash2, X } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import styles from "./DeleteAccount.module.css";

export default function DeleteAccount() {
  const submittingRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const canDelete =
    password.length > 0 &&
    password.length <= 1024 &&
    confirmation === "EXCLUIR" &&
    accepted &&
    !deleting;

  useEffect(() => {
    if (open) {
      passwordRef.current?.focus();
    }
  }, [open]);

  function closeForm() {
    if (submittingRef.current) return;

    setOpen(false);
    setPassword("");
    setConfirmation("");
    setAccepted(false);
    setError("");

    triggerRef.current?.focus();
  }

  async function handleDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canDelete || submittingRef.current) return;

    submittingRef.current = true;

    const body = JSON.stringify({
      password,
      confirmation,
      accepted,
    });

    setDeleting(true);
    setError("");
    setPassword("");

    let deleted = false;

    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body,
      });

      const result: unknown = await response.json().catch(() => null);

      const payload =
        result && typeof result === "object" && !Array.isArray(result)
          ? (result as Record<string, unknown>)
          : null;

      if (!response.ok || payload?.success !== true) {
        setError(
          typeof payload?.error === "string"
            ? payload.error
            : "Não foi possível confirmar o resultado da exclusão. Verifique sua conta antes de tentar novamente.",
        );

        return;
      }

      deleted = true;

      setConfirmation("");
      setAccepted(false);

      try {
        const { error: signOutError } = await createClient().auth.signOut({
          scope: "local",
        });

        if (signOutError) {
          console.warn("Não foi possível confirmar o encerramento da sessão.");
        }
      } catch {
        console.warn("Falha ao encerrar a sessão local.");
      }

      window.location.replace("/login?conta=excluida");
    } catch {
      setError(
        "Não foi possível confirmar o resultado da solicitação. Verifique sua conta antes de tentar novamente.",
      );
    } finally {
      if (!deleted) {
        submittingRef.current = false;
        setDeleting(false);
      }
    }
  }

  return (
    <section className={styles.card}>
      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <span className={styles.icon}>
            <Trash2 size={20} aria-hidden="true" />
          </span>

          <div>
            <h2>Excluir conta</h2>

            <p>Exclua permanentemente sua conta do Mora.</p>
          </div>
        </div>

        <button
          type="button"
          className={styles.openButton}
          ref={triggerRef}
          onClick={() => {
            if (open) {
              closeForm();
            } else {
              setOpen(true);
            }
          }}
          disabled={deleting}
          aria-expanded={open}
          aria-controls={open ? "delete-account-form" : undefined}
        >
          {open ? (
            <>
              <X size={16} aria-hidden="true" />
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
            <ShieldAlert size={19} aria-hidden="true" />

            <div>
              <strong>Esta ação não poderá ser desfeita.</strong>

              <p>
                Sua conta e as fotos de perfil serão excluídas. Confirme sua
                identidade para continuar.
              </p>
            </div>
          </div>

          <form onSubmit={handleDelete} aria-busy={deleting}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="delete-password">Senha atual</label>

                <input
                  id="delete-password"
                  ref={passwordRef}
                  type="password"
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={password}
                  maxLength={1024}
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
                  spellCheck={false}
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
                <Trash2 size={16} aria-hidden="true" />

                {deleting ? "Excluindo..." : "Excluir permanentemente"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
