// src/lib/imagekit/server.js
// Server-only ImageKit helper. Uses IMAGEKIT_PRIVATE_KEY, which never reaches the browser.
import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";

export const isImageKitConfigured = () => Boolean(process.env.IMAGEKIT_PRIVATE_KEY);

export async function uploadAvatar(uid, buffer, ext) {
  const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
  const fileName = `${uid}.${ext}`;
  const result = await client.files.upload({
    file: await toFile(buffer, fileName),
    fileName,
    folder: "/apartae/avatars",
    useUniqueFileName: false,
    overwriteFile: true,
    tags: ["avatar"],
  });
  // Overwritten files keep their URL, so add a version to bypass CDN and browser caches.
  return `${result.url}?v=${Date.now()}`;
}
// Property photos live under /apartae/properties/{hostId}/{propertyId}. The folder is chosen here,
// never by the client, and the returned url + fileId are stored by trusted server code only.
export async function uploadPropertyImage(hostId, propertyId, buffer, ext) {
  const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
  const fileName = `photo.${ext}`;
  const result = await client.files.upload({
    file: await toFile(buffer, fileName),
    fileName,
    folder: `/apartae/properties/${hostId}/${propertyId}`,
    useUniqueFileName: true,
    tags: ["property"],
  });
  return { url: result.url, fileId: result.fileId };
}

// Best effort: a failed delete must never block the host's edit.
export async function deleteImageFile(fileId) {
  if (!fileId || !isImageKitConfigured()) return;
  try {
    await new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY }).files.delete(fileId);
  } catch {
    /* orphaned files can be cleaned up from the ImageKit media library */
  }
}