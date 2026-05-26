import FoodOrderApp from "@/components/FoodOrderApp";
import { ensureDatabaseSeed } from "@/lib/server/seed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureDatabaseSeed();
  return <FoodOrderApp />;
}
