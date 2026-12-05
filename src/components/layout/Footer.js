import Link from "next/link";
import Logo from "./Logo";

const columns = [
  { title: "Apartae", links: [["About us", "/about"], ["Explore stays", "/search"], ["Become a host", "/become-a-host"]] },
  { title: "Support", links: [["Help and support", "/contact"], ["Terms and conditions", "/terms"], ["Privacy policy", "/privacy"]] },
  { title: "Follow", links: [["Instagram", "#"], ["TikTok", "#"], ["X", "#"]] },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-mute">Better stays. Better experiences.</p>
          <p className="mt-6 text-sm text-mute">
            hello@apartae.com<br />Lagos, Nigeria
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h2 className="text-sm font-semibold">{c.title}</h2>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-mute">
              {c.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="transition-colors hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-6 text-sm text-mute sm:px-8">© 2026 Apartae. All rights reserved.</p>
      </div>
    </footer>
  );
}
