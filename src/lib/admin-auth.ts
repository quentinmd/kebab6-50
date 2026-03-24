import { NextRequest } from "next/server";

export function getAdminToken() {
  return process.env.ADMIN_DASHBOARD_TOKEN;
}

export function isAdminAuthorized(request: NextRequest) {
  const expectedToken = getAdminToken();
  const providedToken = request.headers.get("x-admin-token");

  if (!expectedToken) {
    return {
      ok: false,
      reason: "ADMIN_DASHBOARD_TOKEN manquant sur le serveur",
    };
  }

  if (!providedToken || providedToken !== expectedToken) {
    return { ok: false, reason: "Acces admin refuse" };
  }

  return { ok: true as const };
}
