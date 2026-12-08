// src/components/guest/FaqList.js
import { ChevronDown } from "lucide-react";

const faqs = [
  ["How do booking requests work?", "Apartae uses request-to-book. You send your dates and the host or our team confirms availability first. You are only asked to pay after a request is accepted."],
  ["What do the booking statuses mean?", "Pending means we are reviewing your request. Awaiting payment means it was accepted. Confirmed means your stay is secured. Declined, expired and cancelled requests are closed, and completed stays are in the past."],
  ["Can I change or cancel a booking?", "Changes and cancellations are handled by our team for now. Open the booking, choose Contact support and quote its reference."],
  ["When do I pay?", "Payment comes after a request is accepted. Online payment is not available in your dashboard yet, so support will help you complete it."],
  ["How do I save a property?", "Tap the heart on any property card. Saved stays appear in your Wishlist, and you can remove them the same way."],
  ["How do I change my email or password?", "Change your email from Profile and your password from Settings. Both send a confirmation email for your security."],
];

export default function FaqList() {
  return (
    <div className="border-b border-line">
      {faqs.map(([q, a]) => (
        <details key={q} className="group border-t border-line py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="size-5 shrink-0 text-mute transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 max-w-prose text-mute">{a}</p>
        </details>
      ))}
    </div>
  );
}
