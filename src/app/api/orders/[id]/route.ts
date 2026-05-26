import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

const ORDER_STATUSES = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];

type PatchBody = {
  status?: OrderStatus;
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
  const auth = await requireUser();
  if (auth.response) {
    return auth.response;
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const [existingOrder] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!existingOrder) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as PatchBody | null;
  const status = body?.status;

  if (!status || !ORDER_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
  }

  if (auth.user.role !== "admin") {
    if (existingOrder.userId !== auth.user.id) {
      return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
    }

    if (status !== "cancelled" || !["pending", "confirmed"].includes(existingOrder.status)) {
      return NextResponse.json({ error: "Clientes só podem cancelar pedidos pendentes ou confirmados." }, { status: 403 });
    }
  }

  const [updatedOrder] = await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning();

  return NextResponse.json({ order: updatedOrder });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  await ensureDatabaseSeed();
  const auth = await requireUser();
  if (auth.response) {
    return auth.response;
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const [existingOrder] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!existingOrder) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }

  if (auth.user.role !== "admin") {
    if (existingOrder.userId !== auth.user.id) {
      return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
    }

    if (!["pending", "cancelled"].includes(existingOrder.status)) {
      return NextResponse.json({ error: "Este pedido já está em processamento e não pode ser removido." }, { status: 403 });
    }
  }

  await db.delete(orders).where(eq(orders.id, id));
  return NextResponse.json({ ok: true });
}
