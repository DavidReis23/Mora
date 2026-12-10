import AuthLayout from "@/components/auth/layout/AuthLayout";
import RegisterForm from "@/components/auth/forms/RegisterForm";

export default function CadastroPage() {
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
}
