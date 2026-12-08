// src/components/ui/Avatar.js
export default function Avatar({ user, className = "size-8 text-sm" }) {
  if (user.photoURL) {
    return (
      // Plain img: profile photos come from ImageKit or Google, so no image-optimiser allow-list is needed.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className={`${className} shrink-0 rounded-full object-cover`} />
    );
  }
  const initial = (user.fullName || user.email).trim().charAt(0).toUpperCase();
  return <span className={`${className} grid shrink-0 place-items-center rounded-full bg-ink font-semibold text-paper`}>{initial}</span>;
}