// src/app/(auth)/verify-email/page.js
import AuthLayout from "@/components/auth/AuthLayout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import VerifyEmailPanel from "@/components/auth/VerifyEmailPanel";

export const metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <AuthLayout title="Verify your email" subtitle="One more step to finish setting up your account.">
      <ProtectedRoute fallback={<p className="text-mute">Loading your account…</p>}>
        <VerifyEmailPanel />
      </ProtectedRoute>
    </AuthLayout>
  );
}