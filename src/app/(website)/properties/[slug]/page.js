export default async function PropertyPage({ params }) {
  const { slug } = await params;
  return <main className="mx-auto min-h-[60vh] max-w-7xl px-5 pt-32"><h1 className="text-4xl font-semibold">Property</h1><p className="mt-3 text-zinc-500">{slug}</p></main>;
}
