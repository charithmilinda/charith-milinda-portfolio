import { NewPasswordForm } from "@/components/admin/AuthForms";

// You arrive here from the link in the reset email (it signs you in for a short time).
export default function ResetPasswordPage() {
  return (
    <>
      <p className="text-xs tracking-[0.2em] text-muted">ADMIN ACCESS</p>
      <h1 className="mt-3 font-display text-6xl uppercase">New password</h1>
      <p className="mt-3 mb-9 text-muted">Choose a new password for your admin account.</p>
      <NewPasswordForm />
    </>
  );
}
