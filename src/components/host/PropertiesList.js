// src/components/host/PropertiesList.js
import Link from "next/link";
import { Plus } from "lucide-react";
import EmptyState from "@/components/guest/EmptyState";
import HostPropertyCard from "./HostPropertyCard";
import { PROPERTY_STATUS, PROPERTY_STATUS_KEYS } from "@/lib/host/constants";

export default function PropertiesList({ properties, status, submitted }) {
  const counts = Object.fromEntries(PROPERTY_STATUS_KEYS.map((k) => [k, properties.filter((p) => p.status === k).length]));
  const active = PROPERTY_STATUS_KEYS.includes(status) ? status : "all";
  const shown = active === "all" ? properties : properties.filter((p) => p.status === active);
  const chips = [{ key: "all", label: "All", count: properties.length }, ...PROPERTY_STATUS_KEYS.filter((k) => counts[k] > 0 || k === active).map((k) => ({ key: k, label: PROPERTY_STATUS[k].label, count: counts[k] }))];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-mute">Your listings and where each one stands. Only published, approved listings appear on Apartae.</p>
        <Link href="/host/properties/new" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black"><Plus className="size-5" /> Add property</Link>
      </div>

      {submitted && <p role="status" className="mt-6 rounded-2xl bg-forest/5 p-5 text-forest">Your listing was submitted for review. We will let you know once it has been decided.</p>}

      {properties.length > 0 && (
        <nav aria-label="Filter properties by status" className="-mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <ul className="flex gap-1">
            {chips.map(({ key, label, count }) => {
              const on = key === active;
              return (
                <li key={key} className="shrink-0">
                  <Link href={key === "all" ? "/host/properties" : `/host/properties?status=${key}`} aria-current={on ? "page" : undefined} className={`block whitespace-nowrap rounded-full px-4 py-2 text-[0.95rem] transition-colors ${on ? "bg-ink font-medium text-paper" : "text-mute hover:bg-sand hover:text-ink"}`}>
                    {label} <span className={on ? "text-paper/70" : "text-mute"}>{count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="mt-6">
        {shown.length > 0 ? (
          <div className="space-y-4">{shown.map((p) => <HostPropertyCard key={p.id} property={p} />)}</div>
        ) : (
          <EmptyState
            title={properties.length === 0 ? "No properties yet" : "Nothing here"}
            text={properties.length === 0 ? "Add your first property. We review every listing before it goes live." : "No listings have this status."}
            href="/host/properties/new"
            cta={properties.length === 0 ? "Add your first property" : null}
          />
        )}
      </div>
    </div>
  );
}
