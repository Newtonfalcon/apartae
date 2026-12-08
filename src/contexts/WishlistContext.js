// src/contexts/WishlistContext.js
"use client";

import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";

export const WishlistContext = createContext(null);

// Client mirror of the guest's wishlist. Firestore (via the server) is the source of truth.
export function WishlistProvider({ children }) {
  const { status, user } = useAuth();
  const uid = status === "authenticated" && user.role === "guest" ? user.uid : null;
  const [data, setData] = useState({ uid: null, ids: [] });

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    fetch("/api/guest/wishlist", { cache: "no-store", credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : { propertyIds: [] }))
      .then(({ propertyIds }) => { if (!cancelled) setData({ uid, ids: propertyIds }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [uid]);

  const loaded = Boolean(uid) && data.uid === uid;
  const ids = useMemo(() => (loaded ? data.ids : []), [loaded, data]);

  const toggle = useCallback(async (propertyId) => {
    const was = ids.includes(propertyId);
    const apply = (add) => setData((d) => ({ ...d, ids: add ? [...d.ids.filter((i) => i !== propertyId), propertyId] : d.ids.filter((i) => i !== propertyId) }));
    apply(!was); // optimistic
    try {
      const res = await fetch("/api/guest/wishlist", {
        method: was ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ propertyId }),
      });
      if (!res.ok) throw new Error();
    } catch {
      apply(was); // revert
    }
  }, [ids]);

  const value = useMemo(() => ({ loaded, isSaved: (id) => ids.includes(id), toggle }), [loaded, ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
