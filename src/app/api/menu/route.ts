import { asc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { menuItems } from "@/db/schema";
import { requireAdmin } from "@/lib/server/auth";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type MenuBody = {
  namePt?: string;
  nameEn?: string;
  descriptionPt?: string;
  descriptionEn?: string;
  category?: string;
  priceCents?: number;
  imageUrl?: string;
  available?: boolean;
};

export async function GET() {
  await ensureDatabaseSeed();
  const items = await db.select().from(menuItems).orderBy(asc(menuItems.category), asc(menuItems.namePt));
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  await ensureDatabaseSeed();
  const auth = await requireAdmin();
  if (auth.response) {
    return auth.response;
  }

  const body = (await request.json().catch(() => null)) as MenuBody | null;
  const priceCents = Number(body?.priceCents ?? 0);

  if (
    !body?.namePt?.trim() ||
    !body?.nameEn?.trim() ||
    !body?.descriptionPt?.trim() ||
    !body?.descriptionEn?.trim() ||
    !body?.category?.trim() ||
    !Number.isInteger(priceCents) ||
    priceCents <= 0
  ) {
    return NextResponse.json({ error: "Preencha nome, descrição, categoria e preço válido." }, { status: 400 });
  }

  const [item] = await db
    .insert(menuItems)
    .values({
      namePt: body.namePt.trim(),
      nameEn: body.nameEn.trim(),
      descriptionPt: body.descriptionPt.trim(),
      descriptionEn: body.descriptionEn.trim(),
      category: body.category.trim().toLowerCase(),
      priceCents,
      imageUrl: body.imageUrl?.trim() || null,
      available: body.available ?? true,
      createdBy: auth.user.id,
    })
    .returning();

  return NextResponse.json({ item }, { status: 201 });
}
