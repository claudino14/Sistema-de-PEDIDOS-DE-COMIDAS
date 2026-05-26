import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { generateToken, hashToken } from "@/lib/server/security";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type ForgotBody = {
  email?: string;
};

export async function POST(request: NextRequest) {
  await ensureDatabaseSeed();

  const body = (await request.json().catch(() => null)) as ForgotBody | null;
  const email = body?.email?.trim().toLowerCase();

  if (!email) {
    return NextResponse.json({ error: "Informe o email." }, { status: 400 });
  }

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    return NextResponse.json({ message: "Se o email existir, será gerado um código de recuperação." });
  }

  const resetToken = generateToken(24);
  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash: hashToken(resetToken),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  return NextResponse.json({
    message: "Código de recuperação gerado para demonstração.",
    resetToken,
  });
}
