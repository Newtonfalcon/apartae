// src/app/(website)/become-a-host/page.js
import HostCta from "@/components/host/HostCta";

export const metadata = { title: "Become a host" };

const benefits = [
  ["More visibility", "Reach guests who are looking for reviewed, comfortable stays across Lagos."],
  ["You stay in control", "Set your own price, house rules and availability. Accept or decline every request."],
  ["Reviewed listings build trust", "Every listing is checked by our team before it goes live, so guests book with confidence."],
  ["Support when you need it", "The Apartae team helps with listings, enquiries and guest coordination."],
];

const steps = [
  ["Apply", "Tell us about you and your first property. It takes a few minutes."],
  ["We review your application", "Our team checks every application before opening your host dashboard."],
  ["Add your property", "Upload photographs, set your price and submit the listing for review."],
  ["Receive booking requests", "Accept or decline requests and manage everything from your host dashboard."],
];

function List({ items, numbered }) {
  return (
    <ol className="mt-6 max-w-3xl">
      {items.map(([title, text], i) => (
        <li key={title} className="grid gap-1 border-t border-line py-6 sm:grid-cols-[48px_240px_1fr] sm:gap-6">
          <span className="text-mute">{numbered ? i + 1 : ""}</span>
          <span className="font-semibold">{title}</span>
          <span className="text-mute">{text}</span>
        </li>
      ))}
    </ol>
  );
}

export default function BecomeHostPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <h1 className="display max-w-3xl text-[clamp(2.25rem,4.6vw,3.6rem)]">Your property deserves more visibility.</h1>
      <p className="mt-6 max-w-xl text-lg text-mute">List your apartment on Apartae and reach guests looking for comfortable stays across Lagos.</p>
      <HostCta className="mt-8" />

      <h2 className="heading mt-20 text-[clamp(1.75rem,3vw,2.5rem)]">Why host with Apartae</h2>
      <List items={benefits} />

      <h2 className="heading mt-20 text-[clamp(1.75rem,3vw,2.5rem)]">How it works</h2>
      <List items={steps} numbered />
      <HostCta className="mt-4" />
    </main>
  );
}