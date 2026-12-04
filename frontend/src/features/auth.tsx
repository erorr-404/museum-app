import type { ApiClient } from "../api/generated/client";

export async function validateSession(api: ApiClient): Promise<boolean> {
  const acc = await api.get("/api/staff/auth/validate");
  if (acc) return true;
  return false;
}
