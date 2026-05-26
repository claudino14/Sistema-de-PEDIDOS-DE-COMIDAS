import { and, desc, eq, inArray } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { menuItems, orderItems, orders } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

type OrderBody = {
  address?: string;
  phone?: string;
  notes?: string;
  items?: Array<{ menuItemId?: number; quantity?: number }>;
};

async function listOrdersFor(user: { id: number; role: string }) {
  const orderRows =
    user.role === "admin"
      ? await db.select().from(orders).orderBy(desc(orders.createdAt))
      : await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt));

  const orderIds = orderRows.map((order) => order.id);
  const itemRows = orderIds.length
    ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
    : [];

  return orderRows.map((order) => ({
    ...order,
    items: itemRows.filter((item) => item.orderId === order.id),
  }));
}

export async function GET() {
  await ensureDatabaseSeed();
  const auth = await requireUser();
  if (auth.response) {
    return auth.response;
  }

  return NextResponse.json({ orders: await listOrdersFor(auth.user) });
}

export async function POST(request: NextRequest) {
  await ensureDatabaseSeed();
  const auth = await requireUser();
  if (auth.response) {
    return auth.response;
  }

  const body = (await request.json().catch(() => null)) as OrderBody | null;
  const requestedItems = body?.items ?? [];
  const address = body?.address?.trim() || auth.user.address?.trim();
  const phone = body?.phone?.trim() || auth.user.phone?.trim();

  if (!address || !phone || requestedItems.length === 0) {
    return NextResponse.json({ error: "Informe endereço, telefone e pelo menos um item." }, { status: 400 });
  }

  const normalizedItems = requestedItems
    .map((item) => ({ menuItemId: Number(item.menuItemId), quantity: Number(item.quantity ?? 1) }))
    .filter((item) => Number.isInteger(item.menuItemId) && item.menuItemId > 0 && Number.isInteger(item.quantity) && item.quantity > 0);

  if (normalizedItems.length === 0) {
    return NextResponse.json({ error: "Itens inválidos." }, { status: 400 });
  }

  const ids = Array.from(new Set(normalizedItems.map((item) => item.menuItemId)));
  const availableItems = await db
    .select()
    .from(menuItems)
    .where(and(inArray(menuItems.id, ids), eq(menuItems.available, true)));

  if (availableItems.length !== ids.length) {
    return NextResponse.json({ error: "Um ou mais itens não estão disponíveis." }, { status: 400 });
  }

  const menuMap = new Map(availableItems.map((item) => [item.id, item]));
  const finalItems = normalizedItems.map((item) => {
    const menuItem = menuMap.get(item.menuItemId);
    if (!menuItem) {
      throw new Error("Item indisponível");
    }
    return {
      menuItem,
      quantity: Math.min(item.quantity, 20),
      subtotal: menuItem.priceCents * Math.min(item.quantity, 20),
    };
  });

  const totalCents = finalItems.reduce((sum, item) => sum + item.subtotal, 0);

  const [createdOrder] = await db
    .insert(orders)
    .values({
      userId: auth.user.id,
      customerName: auth.user.name,
      address,
      phone,
      notes: body?.notes?.trim() || null,
      totalCents,
      status: "pending",
    })
    .returning();

  await db.insert(orderItems).values(
    finalItems.map((item) => ({
      orderId: createdOrder.id,
      menuItemId: item.menuItem.id,
      itemName: item.menuItem.namePt,
      quantity: item.quantity,
      unitPriceCents: item.menuItem.priceCents,
    })),
  );

  return NextResponse.json({ order: { ...createdOrder, items: await db.select().from(orderItems).where(eq(orderItems.orderId, createdOrder.id)) } }, { status: 201 });
}
