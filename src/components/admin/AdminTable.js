// src/components/admin/AdminTable.js
// Responsive table in the same style as the host calendar: bordered white card, hairline rows.
export default function AdminTable({ headers, children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left text-[0.95rem]">
        <thead>
          <tr>{headers.map((h) => <th key={h} scope="col" className="border-b border-line px-4 py-3 text-xs font-semibold text-mute">{h}</th>)}</tr>
        </thead>
        <tbody className="[&>tr:last-child>td]:border-b-0">{children}</tbody>
      </table>
    </div>
  );
}

export const Td = ({ children, className = "" }) => <td className={`border-b border-line px-4 py-3.5 align-top ${className}`}>{children}</td>;
