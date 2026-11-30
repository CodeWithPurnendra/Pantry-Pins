import type { DynamicRecipe } from "@/app/api/recipes/route";

const recipeCache = new Map<string, DynamicRecipe[]>();

function normalizeKey(ingredients: string[]): string {
  return [...ingredients]
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .join(",");
}

export function getCachedRecipes(ingredients: string[]): DynamicRecipe[] | null {
  const key = normalizeKey(ingredients);
  return recipeCache.get(key) ?? null;
}

export function setCachedRecipes(
  ingredients: string[],
  recipes: DynamicRecipe[]
): void {
  const key = normalizeKey(ingredients);
  recipeCache.set(key, recipes);
}