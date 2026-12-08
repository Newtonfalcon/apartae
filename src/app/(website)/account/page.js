// src/app/(website)/account/page.js
import { redirect } from "next/navigation";

// Legacy route from the authentication stage. Guests now live under /guest.
export default function AccountRedirect() {
  redirect("/guest");
}