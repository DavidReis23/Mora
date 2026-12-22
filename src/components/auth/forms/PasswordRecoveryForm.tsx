"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import FormField from "../fields/FormField";

import styles from "../AuthForm.module.css";

import { requestPasswordReset } from "@/lib/auth/authService";
import { validateRecoveryEmail } from "@/lib/auth/validation";

function RecoveryLinkNotice() {
  const params = useSearchParams();

  if (params.get("erro") !== "link") return null;

  return (
    <p className={styles.generalError} role="alert">
      Não foi possível validar o link de recuperação. Solicite um novo link.
    </p>
  );
}

export default function PasswordRecoveryForm() {
  const [email, setEmail] = useState("");

  const [erroEmail, setErroEmail] = useState("");
  const [erroGeral, setErroGeral] = useState("");

  const [mostrarAvisoLink, setMostrarAvisoLink] = useState(true);

  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (enviando) return;

    setErroEmail("");
    setErroGeral("");
    setMostrarAvisoLink(false);
    setMensagem("");

    const endereco = email.trim();

    const erroValidacao = validateRecoveryEmail(endereco);

    if (erroValidacao) {
      setErroEmail(erroValidacao);
      return;
    }

    setEnviando(true);

    try {
      const { error } = await requestPasswordReset(
        endereco,
        window.location.origin,
      );

      if (error) {
        if (error.status === 429) {
          setErroGeral(
            "Muitas solicitações de recuperação. " +
              "Aguarde antes de tentar novamente.",
          );
        } else if (error.code === "email_address_not_authorized") {
          setErroGeral("O envio para esse endereço ainda não está disponível.");
        } else {
          setErroGeral(
            "Não foi possível enviar o e-mail de recuperação. " +
              "Tente novamente mais tarde.",
          );
        }

        return;
      }

      setMensagem(
        "Se existir uma conta com esse e-mail, você receberá " +
          "um link para redefinir sua senha. Abra-o no mesmo navegador " +
          "e confira também a pasta de spam.",
      );
    } catch {
      setErroGeral(
        "Não foi possível conectar ao serviço. " +
          "Verifique sua conexão e tente novamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={styles.card}>
      <span className={styles.eyebrow}>RECUPERAÇÃO DE CONTA</span>

      <h2>Esqueceu sua senha?</h2>

      <p className={styles.description}>
        Informe o e-mail cadastrado para receber as instruções de recuperação da
        sua conta.
      </p>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
        aria-busy={enviando}
        noValidate
      >
        <FormField id="recoveryEmail" label="E-mail" error={erroEmail}>
          <input
            id="recoveryEmail"
            name="email"
            type="email"
            placeholder="Digite seu e-mail"
            autoComplete="email"
            value={email}
            required
            disabled={enviando}
            onChange={(event) => {
              setEmail(event.target.value);
              setErroEmail("");
              setErroGeral("");
              setMostrarAvisoLink(false);
              setMensagem("");
            }}
            aria-invalid={!!erroEmail}
            aria-describedby={erroEmail ? "recoveryEmail-error" : undefined}
            className={erroEmail ? styles.inputError : ""}
          />
        </FormField>

        <button type="submit" className={styles.submit} disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar link de recuperação"}
        </button>
      </form>

      {mostrarAvisoLink && (
        <Suspense fallback={null}>
          <RecoveryLinkNotice />
        </Suspense>
      )}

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
        Lembrou sua senha? <Link href="/login">Voltar ao login</Link>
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
