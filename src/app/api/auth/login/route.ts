import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, getSessionCookieOptions, SESSION_COOKIE } from "@/lib/server/auth";
import { verifyPassword } from "@/lib/server/security";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type LoginBody = {
  email?: string;
  password?: string;
};

export async function POST(request: NextRequest) {
  await ensureDatabaseSeed();

  const body = (await request.json().catch(() => null)) as LoginBody | null;
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ error: "Informe email e senha." }, { status: 400 });
  }

  const [record] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!record || !(await verifyPassword(password, record.passwordHash))) {
    return NextResponse.json({ error: "Credenciais inválidas." }, { status: 401 });
  }

  const session = await createSession(record.id);
  const response = NextResponse.json({
    user: {
      id: record.id,
      name: record.name,
      email: record.email,
      role: record.role,
      phone: record.phone,
      address: record.address,
    },
  });

  response.cookies.set(SESSION_COOKIE, session.token, getSessionCookieOptions(session.expiresAt));
  return response;
}
