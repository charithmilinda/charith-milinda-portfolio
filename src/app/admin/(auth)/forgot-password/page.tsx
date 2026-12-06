import { ForgotForm } from "@/components/admin/AuthForms";

export default function ForgotPasswordPage() {
  return (
    <>
      <p className="text-xs tracking-[0.2em] text-muted">ADMIN ACCESS</p>
      <h1 className="mt-3 font-display text-6xl uppercase">Reset password</h1>
      <p className="mt-3 mb-9 text-muted">Enter your admin email. We&apos;ll send you a link to choose a new password.</p>
      <ForgotForm />
    </>
  );
}
