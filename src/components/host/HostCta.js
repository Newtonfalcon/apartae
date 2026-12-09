// src/components/host/HostCta.js
"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function HostCta({ className = "" }) {
  const { status, user } = useAuth();
  const isHost = status === "authenticated" && user.role === "host";
  return (
    <Link href={isHost ? "/host" : "/become-a-host/application"} className={`inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black ${className}`}>
      {isHost ? "Go to host dashboard" : "Apply to host"}
    </Link>
  );
}
