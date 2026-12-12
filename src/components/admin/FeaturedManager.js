// src/components/admin/FeaturedManager.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PropertyImage from "@/components/ui/PropertyImage";
import { Alert } from "@/components/auth/FormParts";
import { formatNaira } from "@/lib/utils/format";

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[0.95rem] outline-none transition-colors focus:border-ink";

function Row({ item, defaults, isFeatured }) {
  const router = useRouter();
  const [order, setOrder] = useState(String(item.featuredOrder ?? 50));
  const [startsAt, setStartsAt] = useState(item.featuredFrom ?? defaults.startsAt);
  const [endsAt, setEndsAt] = useState(item.featuredTo ?? defaults.endsAt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(featured) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/featured/${item.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ featured, order, startsAt, endsAt }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      router.refresh();
    } catch (err) {
      setError(err.message || "We could not update this listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center gap-4">
        <PropertyImage src={item.cover} alt="" tone={1} sizes="96px" className="aspect-[4/3] w-24 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <Link href={`/admin/properties/${item.id}`} className="font-semibold underline-offset-4 hover:underline">{item.title}</Link>
          <p className="text-sm text-mute">{item.area}{item.nightlyPrice ? `. ${formatNaira(item.nightlyPrice)} per night` : ""}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">Display order<input className={`${field} mt-1 font-normal`} inputMode="numeric" value={order} onChange={(e) => setOrder(e.target.value)} /></label>
        <label className="text-sm font-semibold">Starts<input type="date" className={`${field} mt-1 font-normal`} value={startsAt ?? ""} onChange={(e) => setStartsAt(e.target.value)} /></label>
        <label className="text-sm font-semibold">Ends<input type="date" className={`${field} mt-1 font-normal`} value={endsAt ?? ""} onChange={(e) => setEndsAt(e.target.value)} /></label>
      </div>
      {error && <div className="mt-3"><Alert>{error}</Alert></div>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => save(true)} className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-black disabled:opacity-60">{isFeatured ? "Save changes" : "Feature listing"}</button>
        {isFeatured && <button type="button" disabled={busy} onClick={() => save(false)} className="rounded-full border border-line px-5 py-2.5 font-medium transition-colors hover:bg-sand disabled:opacity-60">Remove from featured</button>}
      </div>
    </li>
  );
}

export default function FeaturedManager({ current, candidates, settings, defaults }) {
  return (
    <div className="space-y-12">
      <section>
        <h2 className="heading text-[1.35rem]">Currently featured ({current.length} of {settings.maxFeatured})</h2>
        <p className="mt-2 max-w-xl text-mute">These appear in the public homepage&apos;s featured stays, in display order, inside their date window. Only approved, published listings can be featured.</p>
        {current.length === 0 ? <p className="mt-4 text-mute">Nothing is featured yet, so the homepage shows its default selection.</p> : <ul className="mt-4 space-y-4">{current.map((p) => <Row key={p.id} item={p} defaults={defaults} isFeatured />)}</ul>}
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Published listings you can feature</h2>
        {candidates.length === 0 ? <p className="mt-3 text-mute">No other published listings are available.</p> : <ul className="mt-4 space-y-4">{candidates.map((p) => <Row key={p.id} item={p} defaults={defaults} isFeatured={false} />)}</ul>}
      </section>
    </div>
  );
}
