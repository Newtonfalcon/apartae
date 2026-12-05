import { notFound } from "next/navigation";
import { areas } from "@/lib/data/stays";

export function generateStaticParams() {
  return areas.map((a) => ({ area: a.slug }));
}

export default async function LocationPage({ params }) {
  const { area } = await params;
  const match = areas.find((a) => a.slug === area);
  if (!match) notFound();
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <h1 className="display text-4xl">Stays in {match.name}</h1>
    </main>
  );
}
