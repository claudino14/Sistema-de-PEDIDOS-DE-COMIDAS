import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type MealApiResponse = {
  meals?: Array<{
    idMeal?: string;
    strMeal?: string;
    strCategory?: string;
    strArea?: string;
    strMealThumb?: string;
    strSource?: string;
    strYoutube?: string;
  }> | null;
};

export async function GET() {
  try {
    const response = await fetch("https://www.themealdb.com/api/json/v1/1/random.php", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      throw new Error("External API error");
    }

    const data = (await response.json()) as MealApiResponse;
    const meal = data.meals?.[0];

    if (!meal) {
      throw new Error("No meal returned");
    }

    return NextResponse.json({
      meal: {
        id: meal.idMeal ?? "external",
        name: meal.strMeal ?? "Chef suggestion",
        category: meal.strCategory ?? "global",
        area: meal.strArea ?? "international",
        imageUrl: meal.strMealThumb ?? null,
        sourceUrl: meal.strSource || meal.strYoutube || "https://www.themealdb.com/",
      },
    });
  } catch {
    return NextResponse.json({
      meal: {
        id: "fallback",
        name: "Sugestão do chef: Bowl tropical de frango",
        category: "healthy",
        area: "FoodFlow",
        imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
        sourceUrl: "https://www.themealdb.com/",
      },
    });
  }
}
