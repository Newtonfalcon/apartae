// src/app/api/guest/wishlist/route.js
import { connection } from "next/server";
import { guardApi, json } from "@/lib/auth/api";
import { wishlistService } from "@/services/wishlist.service";
import { stays } from "@/lib/data/stays";
import { propertyService } from "@/services/property.service";

const GUEST = ["guest"];

// A property can be saved if it is a sample stay or a published host listing.
const isKnownProperty = async (id) =>
  typeof id === "string" && /^[a-z0-9-]{1,80}$/.test(id) && (stays.some((s) => s.slug === id) || Boolean(await propertyService.getPublishedBySlug(id)));

async function readPropertyId(request) {
  try {
    const { propertyId } = await request.json();
    return (await isKnownProperty(propertyId)) ? propertyId : null;
  } catch {
    return null;
  }
}

export async function GET(request) {
  await connection();
  const { user, error } = await guardApi(request, { roles: GUEST });
  if (error) return error;
  return json({ propertyIds: await wishlistService.list(user.uid) });
}

export async function POST(request) {
  const { user, error } = await guardApi(request, { write: true, roles: GUEST });
  if (error) return error;
  const propertyId = await readPropertyId(request);
  if (!propertyId) return json({ message: "Unknown property." }, 400);
  await wishlistService.add(user.uid, propertyId);
  return json({ ok: true });
}

export async function DELETE(request) {
  const { user, error } = await guardApi(request, { write: true, roles: GUEST });
  if (error) return error;
  const propertyId = await readPropertyId(request);
  if (!propertyId) return json({ message: "Unknown property." }, 400);
  await wishlistService.remove(user.uid, propertyId);
  return json({ ok: true });
}