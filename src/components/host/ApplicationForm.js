// src/components/host/ApplicationForm.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/AuthInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { SelectField, TextArea } from "./PropertyFields";
import { LAGOS_AREAS, PROPERTY_TYPES } from "@/lib/host/constants";
import { applicationSchema, validate } from "@/lib/host/validation";

const EXPERIENCE = [["none", "New to hosting"], ["under_1", "Less than 1 year"], ["one_to_3", "1 to 3 years"], ["over_3", "More than 3 years"]];
const CONTACT = [["phone", "Phone call"], ["whatsapp", "WhatsApp"], ["email", "Email"]];
const OWNERSHIP = [["owner", "I own the property"], ["manager", "I am an authorised manager"]];

function Choice({ legend, name, options, value, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(([v, label]) => (
          <label key={v} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-4 py-3.5 text-[0.95rem] has-[:checked]:border-ink has-[:checked]:bg-sand">
            <input type="radio" name={name} value={v} checked={value === v} onChange={onChange} className="size-4 accent-ink" />
            {label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}

export default function ApplicationForm({ user, previous = null }) {
  const router = useRouter();
  const [v, setV] = useState({
    fullName: previous?.fullName ?? user.fullName,
    phoneNumber: previous?.phoneNumber ?? "",
    residentialAddress: previous?.residentialAddress ?? "",
    applicantType: previous?.applicantType ?? "",
    hostingExperience: previous?.hostingExperience ?? "",
    propertyCount: String(previous?.propertyCount ?? "1"),
    preferredContactMethod: previous?.preferredContactMethod ?? "",
    propertyLocation: previous?.propertyLocation ?? "",
    propertyType: previous?.propertyType ?? "",
    bedrooms: String(previous?.bedrooms ?? ""),
    propertyDescription: previous?.propertyDescription ?? "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setV((x) => ({ ...x, [e.target.name]: e.target.value }));
  const input = (name, label, extra = {}) => <AuthInput id={name} name={name} label={label} value={v[name]} onChange={change} error={errors[name]} {...extra} />;

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const { values, errors: found } = validate(applicationSchema, v);
    setErrors(found ?? {});
    if (!values) return;

    setBusy(true);
    try {
      const res = await fetch("/api/host/application", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ values }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message);
      }
      router.refresh(); // the page now shows the application status
    } catch (err) {
      setFormError(err.message || "We could not submit your application. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-2xl space-y-12">
      {formError && <Alert>{formError}</Alert>}

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">Personal information</h2>
        {input("fullName", "Full name", { autoComplete: "name" })}
        <AuthInput id="email" label="Email address" value={user.email} readOnly disabled hint="Taken from your Apartae account." />
        {input("phoneNumber", "Phone number", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "+234 801 234 5678" })}
        {input("residentialAddress", "Residential address", { autoComplete: "street-address" })}
      </section>

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">About you as a host</h2>
        <Choice legend="Are you the property owner or an authorised property manager?" name="applicantType" options={OWNERSHIP} value={v.applicantType} onChange={change} error={errors.applicantType} />
        <SelectField id="hostingExperience" name="hostingExperience" label="Hosting experience" value={v.hostingExperience} onChange={change} error={errors.hostingExperience}>
          <option value="">Choose one</option>
          {EXPERIENCE.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </SelectField>
        {input("propertyCount", "Number of properties available", { inputMode: "numeric" })}
        <Choice legend="Preferred contact method" name="preferredContactMethod" options={CONTACT} value={v.preferredContactMethod} onChange={change} error={errors.preferredContactMethod} />
      </section>

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">Your first property</h2>
        <div>
          {input("propertyLocation", "Property location", { list: "application-areas", placeholder: "e.g. Lekki Phase 1" })}
          <datalist id="application-areas">{LAGOS_AREAS.map((a) => <option key={a} value={a} />)}</datalist>
        </div>
        <SelectField id="propertyType" name="propertyType" label="Property type" value={v.propertyType} onChange={change} error={errors.propertyType}>
          <option value="">Choose a type</option>
          {PROPERTY_TYPES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </SelectField>
        {input("bedrooms", "Number of bedrooms", { inputMode: "numeric", hint: "Use 0 for a studio." })}
        <TextArea id="propertyDescription" name="propertyDescription" label="Short description" value={v.propertyDescription} onChange={change} error={errors.propertyDescription} rows={5} hint="A few sentences about the property." />
      </section>

      <div className="space-y-3">
        <SubmitButton busy={busy}>Submit application</SubmitButton>
        <p className="text-sm text-mute">We never ask for identity documents at this stage. You can add property photos and details once you are approved.</p>
      </div>
    </form>
  );
}
