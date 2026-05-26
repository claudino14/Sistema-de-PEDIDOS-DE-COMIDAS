import { asc } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { menuItems, users } from "@/db/schema";
import { hashPassword } from "./security";

let seeded = false;

async function ensureTables() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      phone TEXT,
      address TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS sessions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS menu_items (
      id SERIAL PRIMARY KEY,
      name_pt TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_pt TEXT NOT NULL,
      description_en TEXT NOT NULL,
      category TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      image_url TEXT,
      available BOOLEAN NOT NULL DEFAULT true,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      total_cents INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
      item_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_cents INTEGER NOT NULL
    );
  `);

  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS menu_items_name_pt_unique ON menu_items(name_pt);`);
}

export async function ensureDatabaseSeed() {
  if (seeded) {
    return;
  }

  try {
    await ensureTables();
    const existingUsers = await db.select({ id: users.id }).from(users).limit(1);

    if (existingUsers.length === 0) {
      await db
        .insert(users)
        .values([
          {
            name: "Administrador FoodFlow",
            email: "admin@foodflow.local",
            passwordHash: await hashPassword("admin123"),
            role: "admin",
            phone: "+244 900 000 001",
            address: "Painel administrativo",
          },
          {
            name: "Cliente Demo",
            email: "cliente@foodflow.local",
            passwordHash: await hashPassword("cliente123"),
            role: "customer",
            phone: "+244 900 000 002",
            address: "Rua da Mutamba, Luanda",
          },
        ])
        .onConflictDoNothing({ target: users.email });
    }

    const existingMenu = await db.select({ id: menuItems.id }).from(menuItems).orderBy(asc(menuItems.id)).limit(1);

    if (existingMenu.length === 0) {
      await db
        .insert(menuItems)
        .values([
          {
            namePt: "Hambúrguer Artesanal",
            nameEn: "Craft Burger",
            descriptionPt: "Pão brioche, carne grelhada, queijo, alface, tomate e molho especial.",
            descriptionEn: "Brioche bun, grilled beef, cheese, lettuce, tomato and signature sauce.",
            category: "fast-food",
            priceCents: 450000,
            imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
            available: true,
          },
          {
            namePt: "Pizza Frango e Milho",
            nameEn: "Chicken Corn Pizza",
            descriptionPt: "Massa fina, molho de tomate, frango desfiado, milho doce e mozzarella.",
            descriptionEn: "Thin crust, tomato sauce, shredded chicken, sweet corn and mozzarella.",
            category: "pizza",
            priceCents: 680000,
            imageUrl: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=900&q=80",
            available: true,
          },
          {
            namePt: "Moamba de Galinha",
            nameEn: "Chicken Moamba",
            descriptionPt: "Prato angolano com galinha, óleo de palma, quiabos e funge.",
            descriptionEn: "Angolan chicken stew with palm oil, okra and funge.",
            category: "tradicional",
            priceCents: 720000,
            imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80",
            available: true,
          },
          {
            namePt: "Salada Tropical",
            nameEn: "Tropical Salad",
            descriptionPt: "Folhas verdes, manga, abacate, tomate cherry e vinagrete cítrico.",
            descriptionEn: "Greens, mango, avocado, cherry tomato and citrus vinaigrette.",
            category: "saudável",
            priceCents: 390000,
            imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
            available: true,
          },
        ])
        .onConflictDoNothing({ target: menuItems.namePt });
    }

    seeded = true;
  } catch (error) {
    console.error("Database seed skipped:", error);
  }
}
