// src/components/auth/AuthLayout.js
import Logo from "@/components/layout/Logo";
import PropertyImage from "@/components/ui/PropertyImage";

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div><Logo /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="display text-[clamp(2rem,4vw,2.75rem)]">{title}</h1>
          {subtitle && <p className="mt-3 text-mute">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-[0.95rem] text-mute">{footer}</p>}
        </div>
      </div>
      <aside className="hidden p-4 lg:block" aria-hidden="true">
        <div className="relative h-full overflow-hidden rounded-3xl">
          <div className="absolute inset-0"><PropertyImage tone={2} className="h-full w-full" /></div>
          <p className="absolute bottom-8 left-8 rounded-xl bg-paper px-5 py-3 font-semibold">Better stays. Better experiences.</p>
        </div>
      </aside>
    </div>
  );
}