// src/services/adminSettings.service.js
// settings/platform: one document of platform configuration. No secrets live here.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb } from "@/lib/server/db";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { auditEntry, auditRef } from "@/lib/server/audit";
import { requireAdminActor } from "@/lib/server/db";
import { DEFAULT_SETTINGS } from "@/lib/admin/constants";

const pick = (d) => Object.fromEntries(Object.keys(DEFAULT_SETTINGS).map((k) => [k, d?.[k] ?? DEFAULT_SETTINGS[k]]));

export const adminSettingsService = {
  // Always returns a complete object (defaults fill anything not set). Safe when Firebase is not configured.
  async get() {
    if (!getFirebaseAdmin()) return { ...DEFAULT_SETTINGS };
    const snap = await getDb().collection("settings").doc("platform").get();
    return pick(snap.exists ? snap.data() : {});
  },

  async update(actor, values) {
    requireAdminActor(actor);
    const db = getDb();
    const ref = db.collection("settings").doc("platform");
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const before = pick(snap.exists ? snap.data() : {});
      const after = pick(values);
      const keys = Object.keys(after).filter((k) => before[k] !== after[k]);
      if (keys.length === 0) return;
      tx.set(ref, { ...after, updatedAt: FieldValue.serverTimestamp(), updatedBy: actor.uid });
      tx.create(auditRef(db), auditEntry(actor, { action: "settings.update", collection: "settings", targetId: "platform", previous: Object.fromEntries(keys.map((k) => [k, before[k]])), next: Object.fromEntries(keys.map((k) => [k, after[k]])) }));
    });
    return { settings: await this.get() };
  },
};
