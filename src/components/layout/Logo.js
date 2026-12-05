import Link from "next/link";

export default function Logo({ className = "" }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Apartae home">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="currentColor" />
        <path d="M9 21v-7a5 5 0 0 1 10 0v7" stroke="var(--color-paper)" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M9 17h10" stroke="var(--color-paper)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="text-[1.35rem] font-semibold tracking-[-0.03em]">Apartae</span>
    </Link>
  );
}
