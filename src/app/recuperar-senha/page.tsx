import AuthLayout from "@/components/auth/layout/AuthLayout";
import PasswordRecoveryForm from "@/components/auth/forms/PasswordRecoveryForm";

export default function RecuperarSenhaPage() {
  return (
    <AuthLayout>
      <PasswordRecoveryForm />
    </AuthLayout>
  );
}
