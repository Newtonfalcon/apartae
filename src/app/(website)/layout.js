import Link from "next/link";

export default function WebsiteLayout({ children }) {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-20 border-b border-white/15">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 text-white sm:px-8">
          <Link href="/" className="text-xl font-semibold tracking-[0.18em]">APARTAE</Link>
          <div className="hidden items-center gap-7 text-sm md:flex">
            <Link href="/search" className="transition-opacity hover:opacity-70">Explore</Link>
            <Link href="/about" className="transition-opacity hover:opacity-70">About</Link>
            <Link href="/contact" className="transition-opacity hover:opacity-70">Contact</Link>
          </div>
          <Link href="/register" className="rounded-full border border-white/50 px-4 py-2 text-sm transition-colors hover:bg-white hover:text-zinc-950">List your place</Link>
        </nav>
      </header>
      {children}
    </>
  );
}
