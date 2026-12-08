// src/components/guest/EmptyState.js
import Link from "next/link";

export default function EmptyState({ title, text, href = "/search", cta = "Explore stays" }) {
  return (
    <div className="rounded-2xl bg-sand p-8">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 max-w-md text-mute">{text}</p>
      {cta && <Link href={href} className="mt-5 inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">{cta}</Link>}
    </div>
  );
}
