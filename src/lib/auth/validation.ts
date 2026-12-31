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
  acceptedTerms?: string;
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
  acceptedTerms: boolean;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;

function validateEmail(email: string): string {
  if (!email.trim()) {
    return "Informe seu e-mail.";
  }

  if (!emailPattern.test(email)) {
    return "Digite um e-mail válido.";
  }

  return "";
}

export function validateLogin(data: LoginData): LoginErrors {
  const errors: LoginErrors = {};

  const emailError = validateEmail(data.email);

  if (emailError) {
    errors.email = emailError;
  }

  if (!data.password) {
    errors.password = "Informe sua senha.";
  }

  return errors;
}

export function validateRegister(data: RegisterData): RegisterErrors {
  const errors: RegisterErrors = {};

  const fullName = data.fullName.trim();

  if (fullName.length < 3) {
    errors.fullName = "Digite seu nome completo.";
  } else if (fullName.includes("@")) {
    errors.fullName = "Informe seu nome, não um e-mail.";
  }

  const emailError = validateEmail(data.email);

  if (emailError) {
    errors.email = emailError;
  }

  if (!data.password) {
    errors.password = "Informe sua senha.";
  } else if (data.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Sua senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = "Confirme sua senha.";
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = "As senhas não coincidem.";
  }

  if (data.accountType !== "cliente" && data.accountType !== "proprietario") {
    errors.accountType = "Escolha o tipo de conta.";
  }

  if (!data.acceptedTerms) {
    errors.acceptedTerms =
      "Você precisa aceitar os Termos de Uso para continuar.";
  }

  return errors;
}

export function validateRecoveryEmail(email: string): string {
  return validateEmail(email);
}

export function validatePasswordReset(
  senha: string,
  confirmarSenha: string,
): ResetPasswordErrors {
  const errors: ResetPasswordErrors = {};

  if (!senha) {
    errors.senha = "Informe sua nova senha.";
  } else if (senha.length < MIN_PASSWORD_LENGTH) {
    errors.senha = `Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  if (!confirmarSenha) {
    errors.confirmacao = "Confirme sua nova senha.";
  } else if (!errors.senha && senha !== confirmarSenha) {
    errors.confirmacao = "As senhas não coincidem.";
  }

  return errors;
}
