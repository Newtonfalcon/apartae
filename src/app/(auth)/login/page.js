// src/app/(auth)/login/page.js
import { Suspense } from "react";
import Link from "next/link";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your stays and booking requests."
      footer={<>New to Apartae? <Link href="/register" className="font-medium text-ink underline underline-offset-4">Create an account</Link></>}
    >
      <Suspense><LoginForm /></Suspense>
    </AuthLayout>
  );
}