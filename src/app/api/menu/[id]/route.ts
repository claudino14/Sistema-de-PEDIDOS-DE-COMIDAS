import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { menuItems } from "@/db/schema";
import { requireAdmin } from "@/lib/server/auth";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type MenuPatchBody = {
  namePt?: string;
  nameEn?: string;
  descriptionPt?: string;
  descriptionEn?: string;
  category?: string;
  priceCents?: number;
  imageUrl?: string | null;
  available?: boolean;
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseId(rawId: string) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  await ensureDatabaseSeed();
  const auth = await requireAdmin();
  if (auth.response) {
    return auth.response;
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as MenuPatchBody | null;
  const patch: Partial<typeof menuItems.$inferInsert> = { updatedAt: new Date() };

  if (body?.namePt !== undefined) patch.namePt = body.namePt.trim();
  if (body?.nameEn !== undefined) patch.nameEn = body.nameEn.trim();
  if (body?.descriptionPt !== undefined) patch.descriptionPt = body.descriptionPt.trim();
  if (body?.descriptionEn !== undefined) patch.descriptionEn = body.descriptionEn.trim();
  if (body?.category !== undefined) patch.category = body.category.trim().toLowerCase();
  if (body?.imageUrl !== undefined) patch.imageUrl = body.imageUrl?.trim() || null;
  if (body?.available !== undefined) patch.available = Boolean(body.available);

  if (body?.priceCents !== undefined) {
    const priceCents = Number(body.priceCents);
    if (!Number.isInteger(priceCents) || priceCents <= 0) {
      return NextResponse.json({ error: "Preço inválido." }, { status: 400 });
    }
    patch.priceCents = priceCents;
  }

  const [item] = await db.update(menuItems).set(patch).where(eq(menuItems.id, id)).returning();

  if (!item) {
    return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ item });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  await ensureDatabaseSeed();
  const auth = await requireAdmin();
  if (auth.response) {
    return auth.response;
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const [deleted] = await db.delete(menuItems).where(eq(menuItems.id, id)).returning({ id: menuItems.id });

  if (!deleted) {
    return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
