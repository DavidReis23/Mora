import type { ChangeEventHandler } from "react";

import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";

import styles from "../AuthForm.module.css";

type PasswordFieldProps = {
  id: string;
  name: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  visible: boolean;
  onToggle: () => void;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  error?: string;
};

export default function PasswordField({
  id,
  name,
  placeholder,
  autoComplete,
  visible,
  onToggle,
  onChange,
  error,
}: PasswordFieldProps) {
  return (
    <div className={styles.passwordField}>
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={
          autoComplete === "new-password" ? MIN_PASSWORD_LENGTH : undefined
        }
        required
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={error ? styles.inputError : ""}
      />

      <button
        type="button"
        className={styles.passwordToggle}
        onClick={onToggle}
        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
        aria-controls={id}
      >
        {visible ? "Ocultar" : "Mostrar"}
      </button>
    </div>
  );
}
