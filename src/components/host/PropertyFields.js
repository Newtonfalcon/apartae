// src/components/host/PropertyFields.js
import AuthInput from "@/components/auth/AuthInput";
import { AMENITIES, LAGOS_AREAS, PROPERTY_TYPES } from "@/lib/host/constants";

const field = "w-full rounded-xl border bg-white px-4 py-3 text-[1rem] outline-none transition-colors placeholder:text-mute/70 focus:border-ink";

export function TextArea({ id, label, error, hint, rows = 5, ...props }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <textarea id={id} rows={rows} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={`${field} ${error ? "border-red-700" : "border-line"}`} {...props} />
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-mute">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export function SelectField({ id, label, error, children, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <select id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} className={`${field} ${error ? "border-red-700" : "border-line"}`} {...props}>{children}</select>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export default function PropertyFields({ step, values: v, errors: e, onChange, onToggleAmenity }) {
  const text = (name, label, extra = {}) => <AuthInput id={name} name={name} label={label} value={v[name]} onChange={onChange} error={e[name]} {...extra} />;

  if (step === "basic") {
    return (
      <div className="space-y-5">
        {text("title", "Property title", { placeholder: "e.g. Bright two-bedroom in Lekki Phase 1", maxLength: 80 })}
        <SelectField id="propertyType" name="propertyType" label="Property type" value={v.propertyType} onChange={onChange} error={e.propertyType}>
          <option value="">Choose a type</option>
          {PROPERTY_TYPES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </SelectField>
        <TextArea id="description" name="description" label="Description" value={v.description} onChange={onChange} error={e.description} rows={7} hint={`${v.description.trim().length}/2000. Describe the space, the neighbourhood and what makes it a great stay.`} maxLength={2000} />
      </div>
    );
  }

  if (step === "location") {
    return (
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {text("state", "State", { autoComplete: "off" })}
          {text("city", "City", { autoComplete: "off" })}
        </div>
        <div>
          {text("area", "Area or neighbourhood", { list: "lagos-areas", placeholder: "e.g. Lekki" })}
          <datalist id="lagos-areas">{LAGOS_AREAS.map((a) => <option key={a} value={a} />)}</datalist>
        </div>
        {text("address", "Street address", { autoComplete: "off", placeholder: "House number and street" })}
        <div className="grid gap-5 sm:grid-cols-2">
          {text("latitude", "Latitude (optional)", { inputMode: "decimal", placeholder: "6.4474" })}
          {text("longitude", "Longitude (optional)", { inputMode: "decimal", placeholder: "3.4700" })}
        </div>
        <p className="text-sm text-mute">Coordinates are optional. Enter both or neither. Your exact address is never shown publicly.</p>
      </div>
    );
  }

  if (step === "details") {
    return (
      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-3">
          {text("bedrooms", "Bedrooms", { inputMode: "numeric", hint: "Use 0 for a studio." })}
          {text("bathrooms", "Bathrooms", { inputMode: "numeric" })}
          {text("maxGuests", "Maximum guests", { inputMode: "numeric" })}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Amenities</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {AMENITIES.map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-[0.95rem] has-[:checked]:border-ink has-[:checked]:bg-sand">
                <input type="checkbox" checked={v.amenities.includes(key)} onChange={() => onToggleAmenity(key)} className="size-4 accent-ink" />
                {label}
              </label>
            ))}
          </div>
          {e.amenities && <p className="mt-1.5 text-sm text-red-700">{e.amenities}</p>}
        </fieldset>
      </div>
    );
  }

  if (step === "pricing") {
    return (
      <div className="space-y-5">
        {text("nightlyPrice", "Nightly price (₦)", { inputMode: "numeric", placeholder: "e.g. 85000", hint: "Between ₦5,000 and ₦5,000,000." })}
        {text("cleaningFee", "Cleaning fee (₦)", { inputMode: "numeric", hint: "Optional. Enter 0 if you do not charge one." })}
        {text("minNights", "Minimum stay (nights)", { inputMode: "numeric" })}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {text("checkIn", "Check-in information", { placeholder: "e.g. From 2pm. Self check-in with a key box." })}
      {text("checkOut", "Check-out information", { placeholder: "e.g. By 11am. Leave the keys in the box." })}
      <TextArea id="houseRules" name="houseRules" label="House rules" value={v.houseRules} onChange={onChange} error={e.houseRules} hint="For example: no smoking, no parties, quiet hours." />
      <TextArea id="cancellationPolicy" name="cancellationPolicy" label="Cancellation policy" value={v.cancellationPolicy} onChange={onChange} error={e.cancellationPolicy} rows={4} hint="Explain in plain words when a guest can cancel and what happens to payments." />
    </div>
  );
}
