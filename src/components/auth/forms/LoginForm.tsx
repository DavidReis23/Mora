"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";

import FormField from "../fields/FormField";
import PasswordField from "../fields/PasswordField";

import styles from "../AuthForm.module.css";

import { signInWithEmail } from "@/lib/auth/authService";
import { getPostLoginDestination } from "@/lib/auth/redirect";

import { validateLogin, type LoginErrors } from "@/lib/auth/validation";

const REMEMBERED_EMAIL_KEY = "mora:email-lembrado";

export default function LoginForm() {
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [errors, setErrors] = useState<LoginErrors>({});

  const [mensagem, setMensagem] = useState("");
  const [erroGeral, setErroGeral] = useState("");

  const [entrando, setEntrando] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const rememberRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const emailSalvo = localStorage.getItem(REMEMBERED_EMAIL_KEY);

      if (emailSalvo && emailInputRef.current && rememberRef.current) {
        emailInputRef.current.value = emailSalvo;
        rememberRef.current.checked = true;
      }
    } catch {}
  }, []);

  function clearError(field: keyof LoginErrors) {
    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setMensagem("");
    setErroGeral("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (entrando) return;

    const dados = new FormData(event.currentTarget);

    const email = String(dados.get("email") ?? "").trim();
    const senha = String(dados.get("password") ?? "");
    const lembrarEmail = dados.has("rememberMe");

    const novosErros = validateLogin({
      email,
      password: senha,
    });

    setErrors(novosErros);
    setMensagem("");
    setErroGeral("");

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    setEntrando(true);

    try {
      const { data, error } = await signInWithEmail({
        email,
        password: senha,
      });

      if (error) {
        if (error.code === "email_not_confirmed") {
          setErroGeral(
            "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.",
          );
        } else if (error.code === "invalid_credentials") {
          setErroGeral(
            "E-mail ou senha incorretos. Verifique e tente novamente.",
          );
        } else if (error.status === 429) {
          setErroGeral(
            "Muitas tentativas de login. Aguarde e tente novamente.",
          );
        } else {
          setErroGeral(
            "Não foi possível entrar na sua conta. Tente novamente.",
          );
        }

        return;
      }

      if (!data.user || !data.session) {
        setErroGeral("Não foi possível iniciar sua sessão. Tente novamente.");
        return;
      }

      try {
        if (lembrarEmail) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {}

      const destination = getPostLoginDestination(
        window.location.search,
        data.user.user_metadata?.account_type,
      );

      if (destination) {
        window.location.replace(destination);
        return;
      }

      setMensagem(
        "Login realizado com sucesso! Sua sessão está ativa no Mora.",
      );
    } catch {
      setErroGeral(
        "Não foi possível conectar ao serviço. Verifique sua conexão.",
      );
    } finally {
      setEntrando(false);
    }
  }

  return (
    <div className={styles.card}>
      <span className={styles.eyebrow}>ACESSE SUA CONTA</span>

      <h2>Bem-vindo de volta!</h2>

      <p className={styles.description}>
        Entre para salvar imóveis, conversar com anunciantes e gerenciar suas
        reservas.
      </p>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
        aria-busy={entrando}
        noValidate
      >
        <FormField id="email" label="E-mail" error={errors.email}>
          <input
            ref={emailInputRef}
            id="email"
            name="email"
            type="email"
            placeholder="Digite seu e-mail"
            autoComplete="email"
            required
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={errors.email ? styles.inputError : ""}
            onChange={() => clearError("email")}
          />
        </FormField>

        <FormField id="password" label="Senha" error={errors.password}>
          <PasswordField
            id="password"
            name="password"
            placeholder="Digite sua senha"
            autoComplete="current-password"
            visible={mostrarSenha}
            onToggle={() => setMostrarSenha((previous) => !previous)}
            onChange={() => clearError("password")}
            error={errors.password}
          />
        </FormField>

        <div className={styles.rememberRow}>
          <label className={styles.rememberOption}>
            <input ref={rememberRef} type="checkbox" name="rememberMe" />

            <span>Lembrar meu e-mail</span>
          </label>

          <div className={styles.forgotPassword}>
            <Link href="/recuperar-senha">Esqueceu sua senha?</Link>
          </div>
        </div>

        <button type="submit" className={styles.submit} disabled={entrando}>
          {entrando ? "Entrando..." : "Entrar"}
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
        Ainda não tem uma conta? <Link href="/cadastro">Cadastre-se</Link>
      </p>

      <div className={styles.separator}>
        <span>ou</span>
      </div>

      <Link href="/imoveis" className={styles.explore}>
        Explorar imóveis sem entrar
      </Link>
    </div>
  );
}
