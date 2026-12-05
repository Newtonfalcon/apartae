// src/app/(auth)/register/page.js
import { Suspense } from "react";
import Link from "next/link";
import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Save stays and send booking requests across Lagos."
      footer={<>Already have an account? <Link href="/login" className="font-medium text-ink underline underline-offset-4">Log in</Link></>}
    >
      <Suspense><RegisterForm /></Suspense>
    </AuthLayout>
  );
}