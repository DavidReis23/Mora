"use client";

import { useEffect, useState, type FormEvent } from "react";

import Link from "next/link";

import FormField from "../fields/FormField";
import PasswordField from "../fields/PasswordField";

import styles from "../AuthForm.module.css";

import {
  getCurrentUser,
  updatePasswordAndSignOut,
} from "@/lib/auth/authService";

import {
  validatePasswordReset,
  type ResetPasswordErrors,
} from "@/lib/auth/validation";

type Etapa = "verificando" | "pronto" | "invalido" | "concluido";

export default function ResetPasswordForm() {
  const [etapa, setEtapa] = useState<Etapa>("verificando");

  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [erro, setErro] = useState("");

  const [errosCampos, setErrosCampos] = useState<ResetPasswordErrors>({});

  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function verificarSessao() {
      try {
        const {
          data: { user },
          error,
        } = await getCurrentUser();

        if (ativo) {
          setEtapa(!error && user ? "pronto" : "invalido");
        }
      } catch {
        if (ativo) {
          setEtapa("invalido");
        }
      }
    }

    void verificarSessao();

    return () => {
      ativo = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (etapa !== "pronto" || salvando) {
      return;
    }

    setErro("");

    const dados = new FormData(event.currentTarget);

    const senha = String(dados.get("password") ?? "");

    const confirmarSenha = String(dados.get("confirmPassword") ?? "");

    const avisos = validatePasswordReset(senha, confirmarSenha);

    setErrosCampos(avisos);

    if (avisos.senha || avisos.confirmacao) {
      return;
    }

    setSalvando(true);

    try {
      const { error } = await updatePasswordAndSignOut(senha);

      if (error) {
        setErro(
          "Não foi possível alterar a senha. " +
            "Solicite um novo link e tente novamente.",
        );

        return;
      }

      setEtapa("concluido");
    } catch {
      setErro("Ocorreu um problema de conexão. " + "Tente novamente.");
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
          <h2>Link inválido ou expirado</h2>

          <p className={styles.description} role="alert">
            Este link não pode mais ser utilizado. Solicite uma nova recuperação
            de senha.
          </p>

          <Link href="/recuperar-senha" className={styles.explore}>
            Solicitar novo link
          </Link>
        </>
      )}

      {etapa === "pronto" && (
        <>
          <h2>Crie uma nova senha</h2>

          <p className={styles.description}>
            Digite sua nova senha e confirme para recuperar o acesso à sua
            conta.
          </p>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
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
                visible={mostrarSenha}
                onToggle={() => setMostrarSenha((previous) => !previous)}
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
            Sua senha foi atualizada com sucesso. Agora você pode entrar
            novamente no Mora.
          </p>

          <Link href="/login" className={styles.explore}>
            Voltar ao login
          </Link>
        </>
      )}
    </div>
  );
}
