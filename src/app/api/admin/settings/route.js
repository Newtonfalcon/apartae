// src/app/api/admin/settings/route.js
import { adminAction } from "@/lib/admin/route";
import { settingsSchema } from "@/lib/admin/validation";
import { adminSettingsService } from "@/services/adminSettings.service";

export async function PUT(request) {
  return adminAction(request, { schema: settingsSchema, run: (admin, v) => adminSettingsService.update(admin, v) });
}