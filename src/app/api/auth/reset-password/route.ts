import { and, eq, gt, isNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { hashPassword, hashToken } from "@/lib/server/security";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type ResetBody = {
  token?: string;
  password?: string;
};

export async function POST(request: NextRequest) {
  await ensureDatabaseSeed();

  const body = (await request.json().catch(() => null)) as ResetBody | null;
  const token = body?.token?.trim();
  const password = body?.password ?? "";

  if (!token || password.length < 6) {
    return NextResponse.json({ error: "Informe o código e uma nova senha com mínimo de 6 caracteres." }, { status: 400 });
  }

  const [resetRecord] = await db
    .select({ id: passwordResetTokens.id, userId: passwordResetTokens.userId })
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, hashToken(token)),
        gt(passwordResetTokens.expiresAt, new Date()),
        isNull(passwordResetTokens.usedAt),
      ),
    )
    .limit(1);

  if (!resetRecord) {
    return NextResponse.json({ error: "Código inválido ou expirado." }, { status: 400 });
  }

  await db
    .update(users)
    .set({ passwordHash: await hashPassword(password), updatedAt: new Date() })
    .where(eq(users.id, resetRecord.userId));

  await db
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokens.id, resetRecord.id));

  return NextResponse.json({ message: "Senha alterada com sucesso. Faça login novamente." });
}
