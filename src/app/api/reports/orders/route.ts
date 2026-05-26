import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  await ensureDatabaseSeed();
  const auth = await requireUser();
  if (auth.response) {
    return auth.response;
  }

  const orderRows =
    auth.user.role === "admin"
      ? await db.select().from(orders).orderBy(desc(orders.createdAt))
      : await db.select().from(orders).where(eq(orders.userId, auth.user.id)).orderBy(desc(orders.createdAt));

  const orderIds = orderRows.map((order) => order.id);
  const itemRows = orderIds.length
    ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
    : [];

  const rows = [
    ["ID", "Cliente", "Telefone", "Endereço", "Estado", "Total", "Itens", "Notas", "Criado em"],
    ...orderRows.map((order) => {
      const items = itemRows
        .filter((item) => item.orderId === order.id)
        .map((item) => `${item.quantity}x ${item.itemName}`)
        .join("; ");

      return [
        order.id,
        order.customerName,
        order.phone,
        order.address,
        order.status,
        (order.totalCents / 100).toFixed(2),
        items,
        order.notes ?? "",
        order.createdAt.toISOString(),
      ];
    }),
  ];

  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\n")}`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=foodflow-pedidos.csv",
    },
  });
}
