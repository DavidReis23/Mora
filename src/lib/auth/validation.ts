export type LoginErrors = {
  email?: string;
  password?: string;
};

export type RegisterErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  accountType?: string;
};

export type ResetPasswordErrors = {
  senha?: string;
  confirmacao?: string;
};

export type LoginData = {
  email: string;
  password: string;
};

export type RegisterData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  accountType: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(data: LoginData): LoginErrors {
  const errors: LoginErrors = {};

  if (!data.email) {
    errors.email = "Informe seu e-mail.";
  } else if (!emailPattern.test(data.email)) {
    errors.email = "Digite um e-mail válido.";
  }

  if (!data.password) {
    errors.password = "Informe sua senha.";
  }

  return errors;
}

export function validateRegister(data: RegisterData): RegisterErrors {
  const errors: RegisterErrors = {};

  if (data.fullName.length < 3) {
    errors.fullName = "Digite seu nome completo.";
  } else if (data.fullName.includes("@")) {
    errors.fullName = "Informe seu nome, não um e-mail.";
  }

  if (!emailPattern.test(data.email)) {
    errors.email = "Digite um e-mail válido.";
  }

  if (data.password.length < 8) {
    errors.password = "Sua senha deve ter pelo menos 8 caracteres.";
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = "Confirme sua senha.";
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = "As senhas não coincidem.";
  }

  if (data.accountType !== "cliente" && data.accountType !== "proprietario") {
    errors.accountType = "Escolha o tipo de conta.";
  }

  return errors;
}

export function validateRecoveryEmail(email: string): string {
  if (!email) {
    return "Informe seu e-mail.";
  }

  if (!emailPattern.test(email)) {
    return "Digite um e-mail válido.";
  }

  return "";
}

export function validatePasswordReset(
  senha: string,
  confirmarSenha: string,
): ResetPasswordErrors {
  const errors: ResetPasswordErrors = {};

  if (!senha) {
    errors.senha = "Informe sua nova senha.";
  } else if (senha.length < 8) {
    errors.senha = "Use pelo menos 8 caracteres.";
  }

  if (!confirmarSenha) {
    errors.confirmacao = "Confirme sua nova senha.";
  } else if (!errors.senha && senha !== confirmarSenha) {
    errors.confirmacao = "As senhas não coincidem.";
  }

  return errors;
}
