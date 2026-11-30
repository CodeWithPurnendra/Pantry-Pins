"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PageShell from "@/Components/PageShell";
import type { DynamicRecipe } from "@/app/api/recipes/route";
import { useRecipeQuery } from "./hooks/useRecipeQuery";

type RecipeTag = "Quick" | "One-Pot" | "Protein";

type HomeBoardRecipe = DynamicRecipe & {
  mins: number;
  tag: RecipeTag;
};

const DEFAULT_HOME_INGREDIENTS = ["Tomato", "Chicken", "Rice"];
const filters = ["All", "Quick", "One-Pot", "Protein"] as const;

function parseMinutes(cookTime: string): number {
  const match = cookTime.match(/\d+/);
  return match ? Number(match[0]) : 25;
}

function classifyTag(recipe: DynamicRecipe, mins: number): RecipeTag {
  const text =
    `${recipe.title} ${recipe.category} ${recipe.ingredients.join(" ")}`.toLowerCase();

  if (mins <= 20) {
    return "Quick";
  }

  if (
    text.includes("chicken") ||
    text.includes("beef") ||
    text.includes("egg") ||
    text.includes("lentil") ||
    text.includes("bean") ||
    text.includes("chickpea") ||
    text.includes("seafood") ||
    text.includes("pork") ||
    text.includes("lamb")
  ) {
    return "Protein";
  }

  return "One-Pot";
}

export default function HomePage() {
  const [activeFilter, setActiveFilter] =
    useState<(typeof filters)[number]>("All");
  const [selectedRecipe, setSelectedRecipe] = useState<HomeBoardRecipe | null>(
    null
  );

  const { recipes, isLoading, error } = useRecipeQuery({
    ingredients: DEFAULT_HOME_INGREDIENTS,
  });

  const boardRecipes = useMemo<HomeBoardRecipe[]>(
    () =>
      recipes.map((item) => {
        const mins = parseMinutes(item.cookTime);
        return {
          ...item,
          mins,
          tag: classifyTag(item, mins),
        };
      }),
    [recipes]
  );

  const visibleRecipes =
    activeFilter === "All"
      ? boardRecipes
      : boardRecipes.filter((recipe) => recipe.tag === activeFilter);

  return (
    <PageShell>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-espresso">
            Pantry Pins — Recipe Board
          </h1>
          <p className="mt-2 text-cocoa">
            Start from what is already in your kitchen.
          </p>
        </div>

        <Link
          href="/can-cook"
          className="inline-flex w-fit items-center rounded-full bg-tomato px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Match with My Pantry →
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {filters.map((filter) => {
          const isActive = activeFilter === filter;

          return (
            <button
              type="button"
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-espresso text-white"
                  : "border border-border bg-white text-espresso hover:bg-oat"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-tomato/30 bg-white p-4 text-sm font-medium text-tomato">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-border bg-oat p-4"
            >
              <div className="h-44 w-full rounded-xl bg-espresso/10" />
              <div className="mt-4 h-5 w-2/3 rounded bg-espresso/10" />
              <div className="mt-3 flex gap-2">
                <div className="h-5 w-14 rounded-full bg-espresso/10" />
                <div className="h-5 w-14 rounded-full bg-espresso/10" />
              </div>
            </div>
          ))}
        </div>
      ) : visibleRecipes.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRecipes.map((recipe) => (
            <article
              key={recipe.externalId || recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className={`cursor-pointer overflow-hidden rounded-2xl border border-border p-4 transition-transform hover:-translate-y-0.5 ${recipe.surface}`}
            >
              <img
                src={recipe.image}
                alt={recipe.title}
                className="h-44 w-full rounded-xl object-cover"
              />

              <div className="mt-4 flex items-start justify-between gap-2">
                <div>
                  <h2 className="line-clamp-2 text-lg font-bold text-espresso">
                    {recipe.title}
                  </h2>
                  <span className="mt-1 inline-block rounded-full bg-white/75 px-2 py-0.5 text-[11px] font-semibold text-cocoa">
                    {recipe.tag}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-white/85 px-2.5 py-1 text-xs font-medium text-espresso">
                  {recipe.cookTime}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {recipe.ingredients.map((ing, idx) => (
                  <span
                    key={`${ing}-${idx}`}
                    className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-espresso"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-border bg-oat p-8 text-center">
          <p className="text-base font-semibold text-espresso">
            No recipes under the &ldquo;{activeFilter}&rdquo; filter right now
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter("All")}
            className="mt-3 cursor-pointer rounded-full bg-espresso px-4 py-1.5 text-xs font-semibold text-white"
          >
            Show All Recipes
          </button>
        </div>
      )}

      {selectedRecipe && (
        <div
          onClick={() => setSelectedRecipe(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-cream p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-cocoa">
                  <span className="rounded-full bg-oat px-2.5 py-0.5 text-espresso">
                    {selectedRecipe.tag}
                  </span>
                  <span>•</span>
                  <span>{selectedRecipe.area}</span>
                  <span>•</span>
                  <span>{selectedRecipe.cookTime}</span>
                </div>
                <h2 className="mt-2 text-2xl font-bold text-espresso">
                  {selectedRecipe.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="cursor-pointer rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-espresso hover:bg-oat"
              >
                ✕ Close
              </button>
            </div>

            <img
              src={selectedRecipe.image}
              alt={selectedRecipe.title}
              className="mt-4 h-56 w-full rounded-xl object-cover"
            />

            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wide text-espresso">
                Ingredients & Measurements
              </h3>
              <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {selectedRecipe.ingredientDetails.map((item, idx) => (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-white px-3 py-2 text-xs text-espresso"
                  >
                    <span className="font-semibold">{item.name}</span>
                    <span className="text-cocoa">{item.measure}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wide text-espresso">
                Instructions
              </h3>
              <div className="mt-2.5 space-y-2.5 rounded-2xl border border-border bg-oat p-4 text-sm leading-relaxed text-espresso">
                {selectedRecipe.instructions
                  .split(/\r?\n/)
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}