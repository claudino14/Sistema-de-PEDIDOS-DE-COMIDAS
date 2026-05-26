import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseSeed();
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}
