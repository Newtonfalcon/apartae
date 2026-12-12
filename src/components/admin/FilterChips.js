// src/components/admin/FilterChips.js
import Link from "next/link";

// Same chip pattern as the guest and host lists. `options` is [{ key, label }]; "All" is added automatically.
export default function FilterChips({ basePath, param = "status", active, options, label = "Filter", extra = {} }) {
  const chips = [{ key: "all", label: "All" }, ...options];
  const href = (key) => {
    const q = new URLSearchParams(Object.entries(extra).filter(([, v]) => v));
    if (key !== "all") q.set(param, key);
    const qs = q.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <ul className="flex gap-1">
        {chips.map(({ key, label: text }) => {
          const on = key === (active ?? "all");
          return (
            <li key={key} className="shrink-0">
              <Link href={href(key)} aria-current={on ? "page" : undefined} className={`block whitespace-nowrap rounded-full px-4 py-2 text-[0.95rem] transition-colors ${on ? "bg-ink font-medium text-paper" : "text-mute hover:bg-sand hover:text-ink"}`}>{text}</Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
