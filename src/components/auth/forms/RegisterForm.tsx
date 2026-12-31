"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import FormField from "../fields/FormField";
import PasswordField from "../fields/PasswordField";

import styles from "../AuthForm.module.css";

import { registerAccount } from "@/lib/auth/authService";

import {
  MIN_PASSWORD_LENGTH,
  validateRegister,
  type RegisterData,
  type RegisterErrors,
} from "@/lib/auth/validation";

export default function RegisterForm() {
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [errors, setErrors] = useState<RegisterErrors>({});

  const [mensagem, setMensagem] = useState("");
  const [erroGeral, setErroGeral] = useState("");

  const [enviando, setEnviando] = useState(false);

  function clearError(field: keyof RegisterErrors) {
    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
      ...(field === "password" ? { confirmPassword: undefined } : {}),
    }));

    setMensagem("");
    setErroGeral("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (enviando) return;

    const dados = new FormData(event.currentTarget);

    const registerData: RegisterData = {
      fullName: String(dados.get("fullName") ?? "").trim(),
      email: String(dados.get("email") ?? "").trim(),
      password: String(dados.get("password") ?? ""),
      confirmPassword: String(dados.get("confirmPassword") ?? ""),
      accountType: String(dados.get("accountType") ?? ""),
      acceptedTerms: dados.get("acceptedTerms") === "true",
    };

    const novosErros = validateRegister(registerData);

    setErrors(novosErros);
    setMensagem("");
    setErroGeral("");

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    setEnviando(true);

    try {
      const { data, error } = await registerAccount(
        registerData,
        window.location.origin,
      );

      if (error) {
        if (error.code === "email_address_not_authorized") {
          setErroGeral(
            "O envio de e-mails para esse endereço ainda não está disponível. Utilize um endereço autorizado.",
          );
        } else if (error.code === "over_email_send_rate_limit") {
          setErroGeral(
            "Limite de envio de e-mails atingido. Tente novamente mais tarde.",
          );
        } else if (error.status === 429) {
          setErroGeral(
            "Muitas tentativas de cadastro. Aguarde e tente novamente.",
          );
        } else if (error.code === "weak_password") {
          setErrors((previous) => ({
            ...previous,
            password: "A senha não atende aos requisitos de segurança.",
          }));
        } else {
          setErroGeral(
            "Não foi possível concluir o cadastro. Verifique os dados e tente novamente.",
          );
        }

        return;
      }

      if (data.session) {
        setMensagem("Conta criada com sucesso! Sua sessão está ativa no Mora.");
        return;
      }

      setMensagem(
        "Solicitação de cadastro recebida! " +
          "Se o endereço puder ser cadastrado, " +
          "você receberá um e-mail de confirmação. " +
          "Verifique também a pasta de spam.",
      );
    } catch {
      setErroGeral(
        "Não foi possível conectar ao serviço. Verifique sua conexão.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={`${styles.card} ${styles.registerCard}`}>
      <span className={styles.eyebrow}>CRIE SUA CONTA</span>

      <h2>Faça parte do Mora</h2>

      <p className={styles.description}>
        Crie sua conta para encontrar, salvar ou anunciar imóveis.
      </p>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
        aria-busy={enviando}
        noValidate
      >
        <fieldset
          className={styles.accountTypeField}
          aria-invalid={!!errors.accountType}
          aria-describedby={
            errors.accountType ? "account-type-error" : undefined
          }
        >
          <legend className={styles.accountTypeLegend}>
            <span className={styles.fieldHeading}>
              <span>Como você deseja usar o Mora?</span>

              {errors.accountType && (
                <span
                  id="account-type-error"
                  className={styles.fieldError}
                  role="alert"
                >
                  {errors.accountType}
                </span>
              )}
            </span>
          </legend>

          <div className={styles.accountTypeOptions}>
            <label className={styles.accountTypeOption}>
              <input
                type="radio"
                name="accountType"
                value="cliente"
                required
                onChange={() => clearError("accountType")}
              />

              <span>
                <strong>Cliente</strong>
                <small>Quero encontrar imóveis</small>
              </span>
            </label>

            <label className={styles.accountTypeOption}>
              <input
                type="radio"
                name="accountType"
                value="proprietario"
                required
                onChange={() => clearError("accountType")}
              />

              <span>
                <strong>Proprietário</strong>
                <small>Quero anunciar imóveis</small>
              </span>
            </label>
          </div>
        </fieldset>

        <FormField id="fullName" label="Nome completo" error={errors.fullName}>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Digite seu nome completo"
            autoComplete="name"
            minLength={3}
            required
            aria-invalid={!!errors.fullName}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className={errors.fullName ? styles.inputError : ""}
            onChange={() => clearError("fullName")}
          />
        </FormField>

        <FormField id="registerEmail" label="E-mail" error={errors.email}>
          <input
            id="registerEmail"
            name="email"
            type="email"
            placeholder="Digite seu e-mail"
            autoComplete="email"
            required
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "registerEmail-error" : undefined}
            className={errors.email ? styles.inputError : ""}
            onChange={() => clearError("email")}
          />
        </FormField>

        <FormField id="registerPassword" label="Senha" error={errors.password}>
          <PasswordField
            id="registerPassword"
            name="password"
            placeholder="Crie uma senha"
            autoComplete="new-password"
            visible={mostrarSenha}
            onToggle={() => setMostrarSenha((previous) => !previous)}
            onChange={() => clearError("password")}
            error={errors.password}
          />
        </FormField>

        <FormField
          id="confirmPassword"
          label="Confirmar senha"
          error={errors.confirmPassword}
        >
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={mostrarSenha ? "text" : "password"}
            placeholder="Repita sua senha"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={
              errors.confirmPassword ? "confirmPassword-error" : undefined
            }
            className={errors.confirmPassword ? styles.inputError : ""}
            onChange={() => clearError("confirmPassword")}
          />
        </FormField>

        <div className={styles.termsField}>
          <label className={styles.termsOption}>
            <input
              id="acceptedTerms"
              name="acceptedTerms"
              type="checkbox"
              value="true"
              required
              disabled={enviando}
              aria-invalid={!!errors.acceptedTerms}
              aria-describedby={
                errors.acceptedTerms
                  ? "terms-description terms-error"
                  : "terms-description"
              }
              onChange={() => clearError("acceptedTerms")}
            />

            <span>Li e aceito os Termos de Uso.</span>
          </label>

          <p id="terms-description" className={styles.termsDescription}>
            Consulte os{" "}
            <Link href="/termos" target="_blank" rel="noopener noreferrer">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" target="_blank" rel="noopener noreferrer">
              Política de Privacidade
            </Link>
            .
          </p>

          {errors.acceptedTerms && (
            <p id="terms-error" className={styles.termsError} role="alert">
              {errors.acceptedTerms}
            </p>
          )}
        </div>

        <button type="submit" className={styles.submit} disabled={enviando}>
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      {erroGeral && (
        <p className={styles.generalError} role="alert">
          {erroGeral}
        </p>
      )}

      {mensagem && (
        <p className={styles.message} role="status">
          {mensagem}
        </p>
      )}

      <p className={styles.signup}>
        Já possui uma conta? <Link href="/login">Entrar</Link>
      </p>
    </div>
  );
}
