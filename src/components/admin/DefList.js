// src/components/admin/DefList.js
export default function DefList({ items, columns = "sm:grid-cols-2" }) {
  return (
    <dl className={`grid gap-x-8 gap-y-4 ${columns}`}>
      {items.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([label, value]) => (
        <div key={label}><dt className="text-sm text-mute">{label}</dt><dd className="mt-0.5 break-words font-medium">{value}</dd></div>
      ))}
    </dl>
  );
}
