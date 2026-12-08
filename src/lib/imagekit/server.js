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