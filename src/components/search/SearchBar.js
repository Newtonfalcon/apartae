import { Search } from "lucide-react";
import { areas } from "@/lib/data/stays";

const field = "flex flex-col gap-1 px-5 py-3.5 text-left";
const label = "text-xs font-semibold text-ink";
const input = "w-full bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-mute";

export default function SearchBar() {
  return (
    <form
      action="/search"
      className="grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_30px_-12px_rgba(36,36,36,0.18)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-[1.4fr_1fr_1fr_.8fr_auto] lg:divide-x"
    >
      <label className={field}>
        <span className={label}>Where</span>
        <input name="location" list="areas" className={input} placeholder="Neighbourhood in Lagos" autoComplete="off" />
        <datalist id="areas">{areas.map((a) => <option key={a.slug} value={a.name} />)}</datalist>
      </label>
      <label className={`${field} sm:border-l sm:border-line lg:border-l-0`}>
        <span className={label}>Check in</span>
        <input name="checkIn" type="date" className={input} />
      </label>
      <label className={`${field} sm:border-t sm:border-line lg:border-t-0`}>
        <span className={label}>Check out</span>
        <input name="checkOut" type="date" className={input} />
      </label>
      <label className={`${field} sm:border-l sm:border-t sm:border-line lg:border-t-0 lg:border-l-0`}>
        <span className={label}>Guests</span>
        <select name="guests" defaultValue="2" className={input}>
          {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>)}
        </select>
      </label>
      <button type="submit" className="m-2.5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink px-7 font-medium text-paper transition-colors hover:bg-black sm:col-span-2 lg:col-span-1">
        <Search className="size-5" /> Search
      </button>
    </form>
  );
}
