import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/** Cookie set by /api/login once the admin password is entered. */
export const ADMIN_COOKIE = "auth";

/**
 * Cookie value proving the password was entered. Derived from ROUTE_PASSWORD
 * so it can't be forged by setting `auth=true` by hand, and it rotates if the
 * password does.
 */
export function adminToken(): string | null {
  const secret = process.env.ROUTE_PASSWORD;
  if (!secret) return null;
  return createHmac("sha256", secret).update("mitul.ca:admin").digest("hex");
}

/** Checks a raw cookie value, for callers that read cookies off the request (proxy). */
export function isAdminToken(value: string | undefined): boolean {
  const token = adminToken();
  if (!token || !value || value.length !== token.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(token));
}

export async function isAdmin(): Promise<boolean> {
  return isAdminToken((await cookies()).get(ADMIN_COOKIE)?.value);
}
