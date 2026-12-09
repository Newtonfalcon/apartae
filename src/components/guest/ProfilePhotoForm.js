// src/components/guest/ProfilePhotoForm.js
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { Alert } from "@/components/auth/FormParts";
import { useAuth } from "@/hooks/useAuth";

const MAX = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfilePhotoForm({ user, endpoint = "/api/guest/profile/photo" }) {
  const router = useRouter();
  const { user: live, setUser } = useAuth();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const current = live ?? user;

  async function onChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) return setMessage({ kind: "error", text: "Use a JPEG, PNG or WebP image." });
    if (file.size > MAX) return setMessage({ kind: "error", text: "Choose an image under 2 MB." });

    setBusy(true);
    setMessage(null);
    try {
      const body = new FormData();
      body.append("photo", file);
      const res = await fetch(endpoint, { method: "POST", credentials: "same-origin", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setUser(data.user);
      setMessage({ kind: "success", text: "Your photo has been updated." });
      router.refresh();
    } catch (err) {
      setMessage({ kind: "error", text: err.message || "We could not upload your photo. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md space-y-4">
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <div className="flex items-center gap-5">
        <Avatar user={current} className="size-20 text-2xl" />
        <div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={onChange} className="sr-only" id="photo" />
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-medium transition-colors hover:bg-sand disabled:opacity-60">
            <Camera className="size-4" /> {busy ? "Uploading…" : "Change photo"}
          </button>
          <p className="mt-2 text-sm text-mute">JPEG, PNG or WebP, up to 2 MB.</p>
        </div>
      </div>
    </div>
  );
}