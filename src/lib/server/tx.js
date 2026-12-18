// src/lib/server/tx.js
// Runs a Firestore transaction and turns contention into a clear, retryable answer.
// Firestore aborts a transaction (ABORTED, code 10) or rejects a `create` whose document appeared in the meantime
// (ALREADY_EXISTS, code 6) when another request touched the same nights. We retry a few times so the retry sees the
// new state (and returns the proper "dates unavailable" answer); if contention continues we return 409, never a 500.
import "server-only";
import { AuthError } from "@/lib/auth/errors";

const CONTENTION = (e) => e?.code === 6 || e?.code === 10 || /ALREADY_EXISTS|ABORTED/.test(String(e?.message ?? e?.code ?? ""));

export async function runBookingTx(db, fn, { attempts = 4 } = {}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await db.runTransaction(fn);
    } catch (e) {
      if (!CONTENTION(e)) throw e; // business errors (AuthError) and real failures pass through untouched
      if (attempt >= attempts) throw Object.assign(new AuthError("transaction-conflict", "The calendar just changed. Please try again.", 409), {});
    }
  }
}