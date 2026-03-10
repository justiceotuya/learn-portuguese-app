import { NextResponse } from "next/server";

export async function GET() {
  const required = !!process.env.ADMIN_API_KEY;
  return NextResponse.json({ required });
}
