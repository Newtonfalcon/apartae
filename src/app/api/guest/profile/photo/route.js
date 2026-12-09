// src/app/api/guest/profile/photo/route.js
import { uploadAvatarHandler } from "@/lib/account/handlers";

export const POST = (request) => uploadAvatarHandler(request, ["guest"]);