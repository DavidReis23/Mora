"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

import FormField from "../fields/FormField";
import PasswordField from "../fields/PasswordField";

import styles from "../AuthForm.module.css";

import { updatePasswordAndSignOut } from "@/lib/auth/authService";
import { checkAuthentication } from "@/lib/auth/checkAuthentication";

import {
  validatePasswordReset,
  type ResetPasswordErrors,
} from "@/lib/auth/validation";

type Etapa =
  | "verificando"
  | "pronto"
  | "invalido"
  | "erro-verificacao"
  | "concluido";

export default function ResetPasswordForm() {
  const [etapa, setEtapa] = useState<Etapa>("verificando");

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  const [tentativa, setTentativa] = useState(0);

  const [erro, setErro] = useState("");
  const [avisoSessao, setAvisoSessao] = useState(false);

  const [errosCampos, setErrosCampos] = useState<ResetPasswordErrors>({});

  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function verificarSessao() {
      const status = await checkAuthentication();

      if (!ativo) return;

      if (status === "authenticated") {
        setEtapa("pronto");
      } else if (status === "unauthenticated") {
        setEtapa("invalido");
      } else {
        setEtapa("erro-verificacao");
      }
    }

    void verificarSessao();

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (etapa !== "pronto" || salvando) return;

    setErro("");

    const dados = new FormData(event.currentTarget);

    const senha = String(dados.get("password") ?? "");

    const confirmarSenha = String(dados.get("confirmPassword") ?? "");

    const avisos = validatePasswordReset(senha, confirmarSenha);

    setErrosCampos(avisos);

    if (avisos.senha || avisos.confirmacao) return;

    setSalvando(true);

    try {
      const { error, signOutFailed } = await updatePasswordAndSignOut(senha);

      if (error) {
        if (error.code === "weak_password") {
          setErrosCampos({
            senha: "A senha não atende aos requisitos de segurança.",
          });
        } else if (error.code === "same_password") {
          setErrosCampos({
            senha: "Escolha uma senha diferente da atual.",
          });
        } else if (error.status === 429) {
          setErro("Muitas tentativas. Aguarde antes de tentar novamente.");
        } else {
          setErro(
            "Não foi possível alterar a senha. " +
              "Tente novamente ou solicite um novo link.",
          );
        }

        return;
      }

      setAvisoSessao(signOutFailed);
      setEtapa("concluido");
    } catch {
      setErro("Ocorreu um problema de conexão. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className={styles.card}>
      <span className={styles.eyebrow}>SEGURANÇA DA CONTA</span>

      {etapa === "verificando" && (
        <>
          <h2>Verificando seu link...</h2>

          <p className={styles.description} role="status">
            Estamos verificando sua solicitação de recuperação.
          </p>
        </>
      )}

      {etapa === "invalido" && (
        <>
          <h2>Sessão de recuperação indisponível</h2>

          <p className={styles.description} role="alert">
            Não encontramos uma sessão ativa. Solicite um novo link de
            recuperação de senha.
          </p>

          <Link href="/recuperar-senha" className={styles.explore}>
            Solicitar novo link
          </Link>
        </>
      )}

      {etapa === "erro-verificacao" && (
        <>
          <h2>Não foi possível verificar sua sessão</h2>

          <p className={styles.description} role="alert">
            Verifique sua conexão e tente novamente.
          </p>

          <button
            type="button"
            className={styles.submit}
            onClick={() => {
              setEtapa("verificando");
              setTentativa((previous) => previous + 1);
            }}
          >
            Tentar novamente
          </button>
        </>
      )}

      {etapa === "pronto" && (
        <>
          <h2>Crie uma nova senha</h2>

          <p className={styles.description}>
            Digite sua nova senha e confirme para recuperar o acesso à sua
            conta.
          </p>

          <form
            className={styles.form}
            onSubmit={handleSubmit}
            aria-busy={salvando}
            noValidate
          >
            <FormField
              id="newPassword"
              label="Nova senha"
              error={errosCampos.senha}
            >
              <PasswordField
                id="newPassword"
                name="password"
                placeholder="Digite sua nova senha"
                autoComplete="new-password"
                visible={mostrarSenha}
                onToggle={() => setMostrarSenha((previous) => !previous)}
                error={errosCampos.senha}
                onChange={() => {
                  setErro("");
                  setErrosCampos({});
                }}
              />
            </FormField>

            <FormField
              id="confirmNewPassword"
              label="Confirmar nova senha"
              error={errosCampos.confirmacao}
            >
              <PasswordField
                id="confirmNewPassword"
                name="confirmPassword"
                placeholder="Confirme sua nova senha"
                autoComplete="new-password"
                visible={mostrarConfirmacao}
                onToggle={() => setMostrarConfirmacao((previous) => !previous)}
                error={errosCampos.confirmacao}
                onChange={() => {
                  setErro("");

                  setErrosCampos((previous) => ({
                    senha: previous.senha,
                  }));
                }}
              />
            </FormField>

            <button type="submit" className={styles.submit} disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>

          {erro && (
            <p className={styles.generalError} role="alert">
              {erro}
            </p>
          )}
        </>
      )}

      {etapa === "concluido" && (
        <>
          <h2>Senha alterada!</h2>

          <p className={styles.message} role="status">
            {avisoSessao
              ? "Sua senha foi atualizada, mas não foi possível confirmar o encerramento das sessões. Saia da conta manualmente e entre novamente."
              : "Sua senha foi atualizada com sucesso. Agora você pode entrar novamente no Mora."}
          </p>

          <Link href="/login" className={styles.explore}>
            Voltar ao login
          </Link>
        </>
      )}
    </div>
  );
}
