// src/components/host/PropertyWizard.js
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import PropertyFields from "./PropertyFields";
import PhotoManager from "./PhotoManager";
import ListingReview from "./ListingReview";
import { MIN_IMAGES, PROPERTY_STATUS, STEPS } from "@/lib/host/constants";
import { STEP_SCHEMAS, pickStep, validate, validateListing } from "@/lib/host/validation";

const FIELD_STEPS = Object.keys(STEP_SCHEMAS);
const str = (v) => (v === null || v === undefined ? "" : String(v));

const toForm = (p) => ({
  title: p?.title ?? "",
  propertyType: p?.propertyType ?? "",
  description: p?.description ?? "",
  state: p?.state || "Lagos",
  city: p?.city || "Lagos",
  area: p?.area ?? "",
  address: p?.address ?? "",
  latitude: str(p?.latitude),
  longitude: str(p?.longitude),
  bedrooms: str(p?.bedrooms),
  bathrooms: str(p?.bathrooms),
  maxGuests: str(p?.maxGuests),
  amenities: p?.amenities ?? [],
  nightlyPrice: str(p?.nightlyPrice),
  cleaningFee: str(p?.cleaningFee ?? 0),
  minNights: str(p?.minNights ?? 1),
  checkIn: p?.checkIn ?? "",
  checkOut: p?.checkOut ?? "",
  houseRules: p?.houseRules ?? "",
  cancellationPolicy: p?.cancellationPolicy ?? "",
});

async function call(url, method, body) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export default function PropertyWizard({ initial = null, initialStep = 0, imagesConfigured }) {
  const router = useRouter();
  const [property, setProperty] = useState(initial);
  const [values, setValues] = useState(() => toForm(initial));
  const [step, setStep] = useState(Math.min(Math.max(initialStep, 0), STEPS.length - 1));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [problems, setProblems] = useState({});
  const [busy, setBusy] = useState(null); // "save" | "submit" | null
  const baseline = toForm(initial);
  const saved = useRef(initial ? Object.fromEntries(FIELD_STEPS.map((k) => [k, JSON.stringify(pickStep(k, baseline))])) : {});

  const key = STEPS[step].key;
  const status = property?.status ?? "draft";
  const images = property?.images ?? [];
  const locked = status === "suspended" || status === "archived";
  const canSubmit = status === "draft" || status === "rejected";

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  const onToggleAmenity = (k) => setValues((v) => ({ ...v, amenities: v.amenities.includes(k) ? v.amenities.filter((a) => a !== k) : [...v.amenities, k] }));
  const needsSave = (k) => JSON.stringify(pickStep(k, values)) !== saved.current[k];

  // Validates one step, then saves it (creating the draft on the first save). Returns true on success.
  async function persist(k) {
    const { values: clean, errors: found } = validate(STEP_SCHEMAS[k], pickStep(k, values));
    if (!clean) { setErrors(found); return false; }
    setErrors({});

    if (!property) {
      const r = await call("/api/host/properties", "POST", { values: clean });
      if (!r.ok) { setFormError(r.data.message ?? "We could not save your draft."); if (r.data.errors) setErrors(r.data.errors); return false; }
      setProperty(r.data.property);
      window.history.replaceState(null, "", `/host/properties/${r.data.property.id}/edit`);
    } else {
      const r = await call(`/api/host/properties/${property.id}`, "PATCH", { step: k, values: clean });
      if (!r.ok) { setFormError(r.data.message ?? "We could not save your changes."); if (r.data.errors) setErrors(r.data.errors); return false; }
      setProperty(r.data.property);
      if (r.data.requiresReview) setNotice("Saved. Because you changed important details, this listing is back in review and is hidden from the public site until it is approved.");
    }
    saved.current[k] = JSON.stringify(pickStep(k, values));
    return true;
  }

  async function run(fn) {
    setFormError("");
    setNotice("");
    setBusy("save");
    try { await fn(); } finally { setBusy(null); }
  }

  const go = (i) => { setErrors({}); setFormError(""); setStep(i); window.scrollTo({ top: 0 }); };

  function next(e) {
    e?.preventDefault();
    run(async () => {
      if (FIELD_STEPS.includes(key) && (needsSave(key) || !property)) { if (!(await persist(key))) return; }
      go(step + 1);
    });
  }

  const saveDraft = () => run(async () => { if (await persist(key)) setNotice("Draft saved."); });

  function reviewProblems() {
    const found = validateListing(values);
    if (images.length < MIN_IMAGES) found.photos = [`Add at least ${MIN_IMAGES} photos.`];
    return found;
  }

  async function submit() {
    setFormError("");
    setNotice("");
    const found = reviewProblems();
    setProblems(found);
    if (Object.keys(found).length) return;
    setBusy("submit");
    try {
      for (const k of FIELD_STEPS) if (needsSave(k) && !(await persist(k))) return; // never submit stale data
      const r = await call(`/api/host/properties/${property.id}/submit`, "POST");
      if (!r.ok) {
        setFormError([r.data.message, ...(r.data.details ?? [])].filter(Boolean).join(" "));
        return;
      }
      router.push("/host/properties?submitted=1");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  const unlocked = Boolean(property);
  const reviewing = key === "review";
  const livePreview = reviewing ? reviewProblems() : {};

  return (
    <div className="max-w-3xl">
      {status === "rejected" && property?.rejectionReason && <div className="mb-6"><Alert>Our reviewer said: {property.rejectionReason}. Update your listing and submit it again.</Alert></div>}
      {status === "published" && <p className="mb-6 rounded-2xl bg-sand p-5 text-[0.95rem]">This listing is live. Changing the title, type, description, location, details, amenities or photos sends it back for review and hides it from the public site until it is approved. Pricing and rules update straight away.</p>}
      {status === "pending_review" && <p className="mb-6 rounded-2xl bg-sand p-5 text-[0.95rem]">This listing is in review. Changes you save are seen by the reviewer.</p>}
      {locked && <div className="mb-6"><Alert>This listing is suspended or archived and cannot be edited. Contact support to resolve it.</Alert></div>}

      <div className="mb-8">
        <p className="text-sm text-mute">Step {step + 1} of {STEPS.length}{property ? `. ${PROPERTY_STATUS[status].label}` : ""}</p>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true"><div className="h-full rounded-full bg-ink transition-[width]" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <nav aria-label="Steps" className="-mx-5 mt-4 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <ol className="flex gap-1">
            {STEPS.map((s, i) => (
              <li key={s.key} className="shrink-0">
                <button type="button" onClick={() => go(i)} disabled={!unlocked && i !== step} aria-current={i === step ? "step" : undefined} className={`whitespace-nowrap rounded-full px-4 py-2 text-[0.95rem] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${i === step ? "bg-ink font-medium text-paper" : "text-mute hover:bg-sand hover:text-ink"}`}>{i + 1}. {s.label}</button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <h2 className="heading text-[1.5rem]">{STEPS[step].label}</h2>

      <div className="mt-5 space-y-5">
        {formError && <Alert>{formError}</Alert>}
        {notice && <Alert kind="success">{notice}</Alert>}
      </div>

      {FIELD_STEPS.includes(key) && (
        <form onSubmit={next} noValidate className="mt-6">
          <fieldset disabled={locked || busy !== null} className="min-w-0 border-0 p-0">
            <PropertyFields step={key} values={values} errors={errors} onChange={onChange} onToggleAmenity={onToggleAmenity} />
          </fieldset>
          <Controls step={step} busy={busy} locked={locked} onBack={() => go(step - 1)} onSave={saveDraft} nextLabel="Save and continue" />
        </form>
      )}

      {key === "photos" && (
        <div className="mt-6">
          <PhotoManager propertyId={property.id} images={images} configured={imagesConfigured} locked={locked} onProperty={setProperty} />
          <Controls step={step} busy={busy} locked={false} onBack={() => go(step - 1)} onNext={() => go(step + 1)} nextLabel="Continue" />
        </div>
      )}

      {reviewing && (
        <div className="mt-6">
          <ListingReview values={values} images={images} problems={problems && Object.keys(problems).length ? problems : livePreview} onEdit={go} />
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand"><ArrowLeft className="size-4" /> Back</button>
            {canSubmit ? (
              <div className="min-w-[220px]"><button type="button" onClick={submit} disabled={busy !== null || locked} className="w-full rounded-xl bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60">{busy === "submit" ? "Submitting…" : "Submit for review"}</button></div>
            ) : (
              <Link href="/host/properties" className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Back to my properties</Link>
            )}
          </div>
          {canSubmit && <p className="mt-3 text-sm text-mute">Our team reviews every listing before it appears on Apartae. You cannot publish a listing yourself.</p>}
        </div>
      )}
    </div>
  );
}

function Controls({ step, busy, locked, onBack, onSave, onNext, nextLabel }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      {step > 0 && <button type="button" onClick={onBack} disabled={busy !== null} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand"><ArrowLeft className="size-4" /> Back</button>}
      {onSave && <button type="button" onClick={onSave} disabled={busy !== null || locked} className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand disabled:opacity-60">Save draft</button>}
      {onNext ? (
        <button type="button" onClick={onNext} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">{nextLabel} <ArrowRight className="size-4" /></button>
      ) : (
        <div className="min-w-[200px]"><SubmitButton busy={busy === "save"} disabled={locked}>{nextLabel}</SubmitButton></div>
      )}
    </div>
  );
}