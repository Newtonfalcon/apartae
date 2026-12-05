import { getFirebaseClient } from "./client";

export function getFirebaseAuth() {
  return getFirebaseClient()?.auth ?? null;
}
