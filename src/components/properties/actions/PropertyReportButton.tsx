"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import { Flag, X, CheckCircle2, Info } from "lucide-react";

import styles from "./PropertyReportButton.module.css";

const reportReasons = [
  { value: "fraud", label: "Anúncio falso ou golpe" },
  { value: "incorrect", label: "Informações incorretas" },
  { value: "unavailable", label: "Imóvel indisponível" },
  { value: "images", label: "Imagens enganosas" },
  { value: "inappropriate", label: "Conteúdo inadequado" },
  { value: "other", label: "Outro motivo" },
] as const;

type ReportReason = (typeof reportReasons)[number]["value"];

type PropertyReportButtonProps = {
  propertyTitle: string;
};

const maxDescriptionLength = 500;

export default function PropertyReportButton({
  propertyTitle,
}: PropertyReportButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const titleId = useId();
  const reasonId = useId();
  const descriptionId = useId();
  const radioName = useId();

  const [reason, setReason] = useState<ReportReason | "">("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);

  function openReport() {
    setReason("");
    setDescription("");
    setError("");
    setCompleted(false);

    dialogRef.current?.showModal();
  }

  function closeReport() {
    dialogRef.current?.close();
  }

  function selectReason(value: ReportReason) {
    setReason(value);
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!reason) {
      setError("Selecione um motivo para a denúncia.");
      return;
    }

    const details = description.trim();

    if (reason === "other" && details.length < 10) {
      setError("Descreva o motivo da denúncia com pelo menos 10 caracteres.");

      descriptionRef.current?.focus();
      return;
    }

    if (details.length > maxDescriptionLength) {
      setError("A descrição deve ter no máximo 500 caracteres.");
      return;
    }

    setCompleted(true);
  }

  return (
    <>
      <button
        type="button"
        className={styles.reportButton}
        onClick={openReport}
        aria-haspopup="dialog"
      >
        <Flag size={15} aria-hidden="true" />

        <span>Denunciar anúncio</span>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeReport();
          }
        }}
      >
        <div className={styles.content}>
          <header className={styles.header}>
            <h2 id={titleId}>
              {completed ? "Demonstração concluída" : "Denunciar anúncio"}
            </h2>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeReport}
              aria-label="Fechar denúncia"
            >
              <X size={21} aria-hidden="true" />
            </button>
          </header>

          {completed ? (
            <div className={styles.success} role="status">
              <span className={styles.successIcon}>
                <CheckCircle2 size={34} aria-hidden="true" />
              </span>

              <h3>Formulário validado!</h3>

              <p>
                As informações foram validadas com sucesso. Nenhuma denúncia
                real foi enviada nesta demonstração.
              </p>

              <button
                type="button"
                className={styles.finishButton}
                onClick={closeReport}
              >
                Concluir
              </button>
            </div>
          ) : (
            <>
              <p className={styles.description}>
                Ajude a manter o Mora seguro. Informe o motivo pelo qual deseja
                denunciar este anúncio.
              </p>

              <div className={styles.property}>
                <span>Anúncio selecionado</span>

                <strong>{propertyTitle}</strong>
              </div>

              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <fieldset
                  className={styles.reasonField}
                  aria-invalid={!reason && !!error}
                  aria-describedby={
                    !reason && error ? `${reasonId}-error` : undefined
                  }
                >
                  <legend>Motivo da denúncia</legend>

                  <div className={styles.reasons}>
                    {reportReasons.map((item) => (
                      <label key={item.value} className={styles.reason}>
                        <input
                          type="radio"
                          name={radioName}
                          value={item.value}
                          checked={reason === item.value}
                          onChange={() => selectReason(item.value)}
                          required
                        />

                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className={styles.descriptionField}>
                  <label htmlFor={descriptionId}>
                    Informações adicionais{" "}
                    <span>
                      {reason === "other" ? "(obrigatório)" : "(opcional)"}
                    </span>
                  </label>

                  <textarea
                    ref={descriptionRef}
                    id={descriptionId}
                    value={description}
                    onChange={(event) => {
                      setDescription(event.target.value);
                      setError("");
                    }}
                    placeholder="Descreva o problema encontrado..."
                    rows={4}
                    maxLength={maxDescriptionLength}
                    required={reason === "other"}
                    aria-invalid={!!reason && !!error}
                    aria-describedby={`${descriptionId}-counter${
                      reason && error ? ` ${reasonId}-error` : ""
                    }`}
                  />

                  <span
                    id={`${descriptionId}-counter`}
                    className={styles.characterCount}
                  >
                    {description.length}/{maxDescriptionLength}
                  </span>
                </div>

                {error && (
                  <p
                    id={`${reasonId}-error`}
                    className={styles.error}
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <div className={styles.notice}>
                  <Info size={16} aria-hidden="true" />

                  <p>
                    Modo demonstração. As denúncias ainda não são enviadas ou
                    armazenadas.
                  </p>
                </div>

                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={closeReport}
                  >
                    Cancelar
                  </button>

                  <button type="submit" className={styles.submitButton}>
                    Enviar denúncia
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
