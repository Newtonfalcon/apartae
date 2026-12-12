// src/app/api/guest/profile/route.js
import { updateNameHandler } from "@/lib/account/handlers";

export const PATCH = (request) => updateNameHandler(request, ["guest"]);