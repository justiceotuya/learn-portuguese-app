import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";

const ADMIN_COOKIE = "admin_token";
const COOKIE_MAX_AGE = 60 * 60 * 24;

export async function POST(request: NextRequest) {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return apiError("Admin not configured", 501);
  }
  const body = await request.json().catch(() => ({}));
  const key = typeof body?.key === "string" ? body.key : null;
  if (key !== adminKey) {
    return apiError("Invalid key", 401);
  }
  const res = apiSuccess({ ok: true });
  res.cookies.set(ADMIN_COOKIE, adminKey, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  return res;
}
