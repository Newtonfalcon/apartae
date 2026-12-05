export default async function LocationPage({ params }) {
  const { area } = await params;
  return <main className="mx-auto min-h-[60vh] max-w-7xl px-5 pt-32"><h1 className="text-4xl font-semibold">Stays in {area}</h1></main>;
}
