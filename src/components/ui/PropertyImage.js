import Image from "next/image";

// Shown until a real photograph is supplied via `src`.
const tones = [
  { wall: "#e9e2d6", floor: "#cfc3b0", window: "#f7f3ec", item: "#b9a98f" },
  { wall: "#dfe0dc", floor: "#c2c4bd", window: "#f3f4f1", item: "#8f958c" },
  { wall: "#e7dccf", floor: "#c9b8a2", window: "#faf6ef", item: "#a08c72" },
  { wall: "#d9ddd8", floor: "#b8beb7", window: "#eef1ed", item: "#7f8b82" },
];

export default function PropertyImage({ src, alt = "", tone = 0, sizes, priority = false, className = "" }) {
  const t = tones[tone % tones.length];
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
          <rect width="400" height="300" fill={t.wall} />
          <rect y="214" width="400" height="86" fill={t.floor} />
          <rect x="244" y="52" width="104" height="120" rx="3" fill={t.window} />
          <path d="M296 52v120M244 112h104" stroke={t.wall} strokeWidth="4" />
          <rect x="48" y="132" width="150" height="34" rx="12" fill={t.item} opacity=".7" />
          <rect x="48" y="150" width="150" height="64" rx="12" fill={t.item} />
        </svg>
      )}
    </div>
  );
}
