import { notFound } from "next/navigation";
import { stays } from "@/lib/data/stays";

export function generateStaticParams() {
  return stays.map((s) => ({ slug: s.slug }));
}

export default async function PropertyPage({ params }) {
  const { slug } = await params;
  const stay = stays.find((s) => s.slug === slug);
  if (!stay) notFound();
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <h1 className="display text-4xl">{stay.title}</h1>
      <p className="mt-3 text-mute">{stay.type} in {stay.area}</p>
    </main>
  );
}
