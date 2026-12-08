// src/components/guest/PageSkeleton.js
export default function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse space-y-5">
      <div className="h-9 w-1/2 rounded-xl bg-sand" />
      <div className="h-5 w-1/3 rounded-xl bg-sand" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-sand" />
        <div className="h-24 rounded-2xl bg-sand" />
        <div className="h-24 rounded-2xl bg-sand" />
      </div>
      <div className="h-44 rounded-2xl bg-sand" />
    </div>
  );
}
