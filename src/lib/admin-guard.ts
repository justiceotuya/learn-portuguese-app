import { NextResponse } from "next/server";
import { apiError } from "./api-response";

const ADMIN_COOKIE = "admin_token";

export function getAdminToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  const cookieHeader = request.headers.get("cookie");
  const match = cookieHeader?.match(new RegExp(`${ADMIN_COOKIE}=([^;]+)`));
  return match?.[1] ?? null;
}

export function requireAdminAuth(request: Request): NextResponse | null {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) return null;

  const token = getAdminToken(request);
  if (token !== adminKey) {
    return apiError("Unauthorized", 401);
  }
  return null;
}
