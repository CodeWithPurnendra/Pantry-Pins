import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
type MealFilterItem = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
};

type MealDetail = Record<string, string | null> & {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string | null;
  strArea?: string | null;
  strInstructions?: string | null;
};

export type DynamicRecipe = {
  id: number;
  externalId: string;
  title: string;
  cookTime: string;
  surface: "bg-peach" | "bg-mint" | "bg-sky";
  image: string;
  category: string;
  area: string;
  ingredients: string[];
  ingredientDetails: { name: string; measure: string }[];
  instructions: string;
};

const API_KEY = process.env.MEALDB_API_KEY || "1";
const BASE_URL = `https://www.themealdb.com/api/json/v1/${API_KEY}`;
const SURFACES: DynamicRecipe["surface"][] = ["bg-peach", "bg-mint", "bg-sky"];

function estimateCookTime(instructions: string, ingredientCount: number): string {
  const words = instructions.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.min(60, Math.max(15, Math.round(words / 12) + ingredientCount * 2));
  return `${minutes} mins`;
}

function extractIngredients(meal: MealDetail) {
  const details: { name: string; measure: string }[] = [];
  const names: string[] = [];

  for (let i = 1; i <= 20; i++) {
    const rawName = meal[`strIngredient${i}`]?.trim();
    const rawMeasure = meal[`strMeasure${i}`]?.trim() || "";

    if (rawName) {
      details.push({ name: rawName, measure: rawMeasure });
      names.push(rawName);
    }
  }

  return { names, details };
}

async function fetchMealsByIngredient(ingredient: string): Promise<MealFilterItem[]> {
  const formatted = encodeURIComponent(ingredient.trim().toLowerCase().replace(/\s+/g, "_"));
  const res = await fetch(`${BASE_URL}/filter.php?i=${formatted}`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`TheMealDB filter request failed with status ${res.status}`);
  }

  const data = (await res.json()) as { meals: MealFilterItem[] | string | null };
  return Array.isArray(data.meals) ? data.meals : [];
}

async function fetchMealById(idMeal: string): Promise<MealDetail | null> {
  const res = await fetch(`${BASE_URL}/lookup.php?i=${encodeURIComponent(idMeal)}`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as { meals: MealDetail[] | string | null };
  if (!Array.isArray(data.meals) || data.meals.length === 0) {
    return null;
  }

  return data.meals[0];
}

export async function GET(request: NextRequest) {
  try {
    const rawIngredients = request.nextUrl.searchParams.get("ingredients") || "";
    const selectedIngredients = rawIngredients
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (selectedIngredients.length === 0) {
      const randomRes = await fetch(`${BASE_URL}/random.php`, {
        cache: "no-store",
      });
      const randomData = (await randomRes.json()) as { meals: MealDetail[] | null };
      const meal = randomData.meals?.[0];

      if (!meal) {
        return NextResponse.json({ recipes: [] });
      }

      const { names, details } = extractIngredients(meal);
      const instructions = meal.strInstructions?.trim() || "";

      const recipe: DynamicRecipe = {
        id: Number(meal.idMeal) || Date.now(),
        externalId: meal.idMeal,
        title: meal.strMeal,
        cookTime: estimateCookTime(instructions, names.length),
        surface: SURFACES[0],
        image: meal.strMealThumb,
        category: meal.strCategory || "Meal",
        area: meal.strArea || "Global",
        ingredients: names.slice(0, 6),
        ingredientDetails: details,
        instructions,
      };

      return NextResponse.json({ recipes: [recipe] });
    }

    // Query each selected ingredient in parallel
    const perIngredientResults = await Promise.all(
      selectedIngredients.map((ing) => fetchMealsByIngredient(ing))
    );

    // If multiple ingredients are selected, keep meals present across all of them;
    // fall back to union if the intersection is empty so the user still gets ideas.
    const counts = new Map<string, { meal: MealFilterItem; matches: number }>();

    for (const list of perIngredientResults) {
      const uniqueInList = new Map<string, MealFilterItem>();
      for (const meal of list) {
        uniqueInList.set(meal.idMeal, meal);
      }

      for (const [idMeal, meal] of uniqueInList.entries()) {
        const current = counts.get(idMeal);
        if (current) {
          current.matches += 1;
        } else {
          counts.set(idMeal, { meal, matches: 1 });
        }
      }
    }

    const totalSelected = selectedIngredients.length;
    const exactMatches = Array.from(counts.values())
      .filter((entry) => entry.matches === totalSelected)
      .map((entry) => entry.meal);

    const partialMatches = Array.from(counts.values())
      .sort((a, b) => b.matches - a.matches)
      .map((entry) => entry.meal);

    const candidateMeals = (exactMatches.length > 0 ? exactMatches : partialMatches).slice(0, 9);

    const detailedMeals = await Promise.all(
      candidateMeals.map((item) => fetchMealById(item.idMeal))
    );

    const recipes: DynamicRecipe[] = detailedMeals
      .filter((meal): meal is MealDetail => meal !== null)
      .map((meal, index) => {
        const { names, details } = extractIngredients(meal);
        const instructions = meal.strInstructions?.trim() || "";

        return {
          id: Number(meal.idMeal) || index + 1,
          externalId: meal.idMeal,
          title: meal.strMeal,
          cookTime: estimateCookTime(instructions, names.length),
          surface: SURFACES[index % SURFACES.length],
          image: meal.strMealThumb,
          category: meal.strCategory || "Meal",
          area: meal.strArea || "Global",
          ingredients: names.slice(0, 6),
          ingredientDetails: details,
          instructions,
        };
      });

    return NextResponse.json({
      recipes,
      matchedAllSelected: exactMatches.length > 0,
    });
  } catch (error) {
    unstable_rethrow(error)
    console.error("Error fetching dynamic recipes:", error);
    return NextResponse.json(
      { error: "Failed to fetch recipes from external API", recipes: [] },
      { status: 500 }
    );
  }
}