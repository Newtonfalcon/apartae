import Link from "next/link";

export const metadata = { title: "Become a host" };

const steps = [
  ["Submit your property", "Add photographs, a description, your nightly price and the amenities you offer."],
  ["We review it", "Our team checks every listing before it is published to guests."],
  ["Receive booking requests", "Accept or decline requests and manage your calendar from your host dashboard."],
];

export default function BecomeHostPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <h1 className="display max-w-3xl text-[clamp(2.25rem,4.6vw,3.6rem)]">Your property deserves more visibility.</h1>
      <p className="mt-6 max-w-xl text-lg text-mute">List your apartment on Apartae and reach guests looking for comfortable stays across Lagos.</p>
      <ol className="mt-14 max-w-3xl">
        {steps.map(([title, text], i) => (
          <li key={title} className="grid gap-1 border-t border-line py-6 sm:grid-cols-[48px_220px_1fr] sm:gap-6">
            <span className="text-mute">{i + 1}</span>
            <span className="font-semibold">{title}</span>
            <span className="text-mute">{text}</span>
          </li>
        ))}
      </ol>
      <Link href="/register" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Create a host account</Link>
    </main>
  );
}
