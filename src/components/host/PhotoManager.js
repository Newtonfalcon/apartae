// src/components/host/PhotoManager.js
"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Trash2 } from "lucide-react";
import PropertyImage from "@/components/ui/PropertyImage";
import { Alert } from "@/components/auth/FormParts";
import { IMAGE_MAX_BYTES, MAX_IMAGES, MIN_IMAGES } from "@/lib/host/constants";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const icon = "grid size-10 place-items-center rounded-full border border-line bg-white transition-colors hover:bg-sand disabled:opacity-40";

// XHR (not fetch) so the browser reports real upload progress.
function sendPhoto(url, file, onProgress) {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* non-JSON error page */ }
      resolve({ ok: xhr.status >= 200 && xhr.status < 300, data });
    };
    xhr.onerror = () => resolve({ ok: false, data: { message: "Network error. Check your connection and try again." } });
    const body = new FormData();
    body.append("photo", file);
    xhr.send(body);
  });
}

export default function PhotoManager({ propertyId, images, configured, locked, onProperty }) {
  const input = useRef(null);
  const [queue, setQueue] = useState([]); // { key, name, preview, progress, error }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const room = MAX_IMAGES - images.length;
  const patch = (key, p) => setQueue((q) => q.map((x) => (x.key === key ? { ...x, ...p } : x)));

  async function onFiles(e) {
    const files = [...e.target.files];
    e.target.value = "";
    setError("");
    if (files.length === 0) return;
    if (files.length > room) setError(`You can add ${room} more ${room === 1 ? "photo" : "photos"}. Extra files were skipped.`);

    for (const file of files.slice(0, Math.max(room, 0))) {
      const key = `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`;
      const preview = URL.createObjectURL(file);
      const reject = (message) => setQueue((q) => [...q, { key, name: file.name, preview, progress: 0, error: message }]);
      if (!TYPES.includes(file.type)) { reject("Use a JPEG, PNG or WebP photo."); continue; }
      if (file.size > IMAGE_MAX_BYTES) { reject("This photo is over 5 MB."); continue; }

      setQueue((q) => [...q, { key, name: file.name, preview, progress: 0, error: null }]);
      const { ok, data } = await sendPhoto(`/api/host/properties/${propertyId}/images`, file, (progress) => patch(key, { progress }));
      if (ok) {
        onProperty(data.property);
        URL.revokeObjectURL(preview);
        setQueue((q) => q.filter((x) => x.key !== key));
      } else {
        patch(key, { error: data.message ?? "Upload failed. Please try again." });
      }
    }
  }

  function dismiss(item) {
    URL.revokeObjectURL(item.preview);
    setQueue((q) => q.filter((x) => x.key !== item.key));
  }

  async function applyOrder(order) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/host/properties/${propertyId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ order }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      onProperty(data.property);
    } catch (err) {
      setError(err.message || "We could not update your photos. Please try again.");
    } finally {
      setBusy(false);
      setConfirmId(null);
    }
  }

  const ids = images.map((i) => i.id);
  const move = (index, delta) => {
    const next = [...ids];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    applyOrder(next);
  };
  const uploading = queue.some((q) => !q.error);

  return (
    <div className="space-y-5">
      <p className="text-[0.95rem] text-mute">Add at least {MIN_IMAGES} photos (up to {MAX_IMAGES}). The first photo is your cover. JPEG, PNG or WebP, up to 5 MB each.</p>

      {!configured && (
        <Alert>Photo uploads are not available yet because image hosting is not configured on this server. You can continue with the other steps, but a listing cannot be submitted without at least {MIN_IMAGES} photos.</Alert>
      )}
      {error && <Alert>{error}</Alert>}

      <div>
        <input ref={input} id="property-photos" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onFiles} className="sr-only" disabled={!configured || locked || room <= 0} />
        <button type="button" onClick={() => input.current?.click()} disabled={!configured || locked || room <= 0 || uploading} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60">
          <ImagePlus className="size-5" /> {uploading ? "Uploading…" : "Add photos"}
        </button>
        <span className="ml-3 text-sm text-mute">{images.length} of {MAX_IMAGES} added</span>
      </div>

      {queue.length > 0 && (
        <ul className="space-y-3" aria-label="Uploads in progress">
          {queue.map((item) => (
            <li key={item.key} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.preview} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.95rem] font-medium">{item.name}</p>
                {item.error ? (
                  <p className="text-sm text-red-700">{item.error}</p>
                ) : (
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={item.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Uploading ${item.name}`}>
                    <div className="h-full rounded-full bg-ink transition-[width]" style={{ width: `${item.progress}%` }} />
                  </div>
                )}
              </div>
              {item.error && <button type="button" onClick={() => dismiss(item)} className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:bg-sand">Dismiss</button>}
            </li>
          ))}
        </ul>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="relative">
                <PropertyImage src={img.url} alt={`Photo ${i + 1} of your listing`} sizes="(min-width:640px) 30vw, 50vw" className="aspect-[4/3]" />
                {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-paper/95 px-3 py-1 text-xs font-semibold">Cover</span>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 p-2">
                {i === 0 ? <span className="whitespace-nowrap px-2 text-sm text-mute">Cover</span> : (
                  <button type="button" onClick={() => applyOrder([img.id, ...ids.filter((x) => x !== img.id)])} disabled={busy || locked} className="whitespace-nowrap rounded-full px-2 py-2 text-sm font-medium hover:bg-sand disabled:opacity-40">Make cover</button>
                )}
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={busy || locked || i === 0} aria-label={`Move photo ${i + 1} earlier`} className={icon}><ChevronLeft className="size-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={busy || locked || i === images.length - 1} aria-label={`Move photo ${i + 1} later`} className={icon}><ChevronRight className="size-4" /></button>
                  {confirmId === img.id ? (
                    <button type="button" onClick={() => applyOrder(ids.filter((x) => x !== img.id))} disabled={busy} className="rounded-full bg-ink px-3 text-sm font-medium text-paper">Remove?</button>
                  ) : (
                    <button type="button" onClick={() => setConfirmId(img.id)} disabled={busy || locked} aria-label={`Remove photo ${i + 1}`} className={icon}><Trash2 className="size-4" /></button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
