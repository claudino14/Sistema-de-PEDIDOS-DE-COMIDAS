import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, getSessionCookieOptions, SESSION_COOKIE } from "@/lib/server/auth";
import { hashPassword } from "@/lib/server/security";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type RegisterBody = {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  address?: string;
};

export async function POST(request: NextRequest) {
  await ensureDatabaseSeed();

  const body = (await request.json().catch(() => null)) as RegisterBody | null;
  const name = body?.name?.trim();
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password ?? "";

  if (!name || !email || password.length < 6) {
    return NextResponse.json({ error: "Informe nome, email e senha com mínimo de 6 caracteres." }, { status: 400 });
  }

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return NextResponse.json({ error: "Este email já está registado." }, { status: 409 });
  }

  const [createdUser] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash: await hashPassword(password),
      role: "customer",
      phone: body?.phone?.trim() || null,
      address: body?.address?.trim() || null,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      address: users.address,
    });

  const session = await createSession(createdUser.id);
  const response = NextResponse.json({ user: createdUser }, { status: 201 });
  response.cookies.set(SESSION_COOKIE, session.token, getSessionCookieOptions(session.expiresAt));

  return response;
}
