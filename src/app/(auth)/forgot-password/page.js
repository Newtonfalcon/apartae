// src/app/(auth)/forgot-password/page.js
import Link from "next/link";
import AuthLayout from "@/components/auth/AuthLayout";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we will send you a link to choose a new password."
      footer={<Link href="/login" className="font-medium text-ink underline underline-offset-4">Back to log in</Link>}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}