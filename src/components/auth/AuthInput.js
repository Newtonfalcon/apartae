// src/components/auth/AuthInput.js
export default function AuthInput({ id, label, error, hint, trailing, ...props }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-[1rem] outline-none transition-colors placeholder:text-mute/70 focus:border-ink ${error ? "border-red-700" : "border-line"} ${trailing ? "pr-12" : ""}`}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-mute">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>}
    </div>
  );
}