// src/hooks/useWishlist.js
"use client";

import { useContext } from "react";
import { WishlistContext } from "@/contexts/WishlistContext";

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>.");
  return ctx;
}