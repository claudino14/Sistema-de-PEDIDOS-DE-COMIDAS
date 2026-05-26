import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  deleteSessionByToken,
  getExpiredSessionCookieOptions,
  SESSION_COOKIE,
} from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const cookieStore = await cookies();
  await deleteSessionByToken(cookieStore.get(SESSION_COOKIE)?.value);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", getExpiredSessionCookieOptions());

  return response;
}
