"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageShell from "@/Components/PageShell";
import PantrySidebar from "@/Components/PantrySidebar";
import type { DynamicRecipe } from "@/app/api/recipes/route";
import { useRecipeQuery } from "../hooks/useRecipeQuery";
import {
  BOARDS_UPDATED_EVENT, getBoardsFromStorage,
  saveBoardsToStorage,
  type Board,
  type SavedRecipe,
} from "../lib/boards-storage";

const DEFAULT_PANTRY_INGREDIENTS = ["Tomato", "Rice", "Onion"];

export default function CanCookPage() {
  const [selectIngredient, setSelectIngredient] = useState<string[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<DynamicRecipe | null>(
    null
  );

  const [boards, setBoards] = useState<Board[]>([]);
  const [targetBoardId, setTargetBoardId] = useState<number | "">("");
  const [savedNotice, setSavedNotice] = useState<string>("");

  function syncBoards() {
    const loaded = getBoardsFromStorage();
    setBoards(loaded);

    if (loaded.length === 0) {
      setTargetBoardId("");
      return;
    }

    setTargetBoardId((prev) =>
      typeof prev === "number" && loaded.some((b) => b.id === prev)
        ? prev
        : loaded[0].id
    );
  }

  useEffect(() => {
    syncBoards();
    window.addEventListener(BOARDS_UPDATED_EVENT, syncBoards);
    window.addEventListener("storage", syncBoards);
    return () => {
      window.removeEventListener(BOARDS_UPDATED_EVENT, syncBoards);
      window.removeEventListener("storage", syncBoards);
    };
  }, []);

  const activeQueryIngredients =
    selectIngredient.length > 0 ? selectIngredient : DEFAULT_PANTRY_INGREDIENTS;

  const {
    recipes,
    isLoading,
    error: errorMessage,
  } = useRecipeQuery({
    ingredients: activeQueryIngredients,
  });

  function toggleIngredient(item: string) {
    if (selectIngredient.includes(item)) {
      setSelectIngredient(selectIngredient.filter((ing) => ing !== item));
    } else {
      setSelectIngredient([...selectIngredient, item]);
    }
  }

  function handleSaveToBoard(recipe: DynamicRecipe) {
    const latestBoards = getBoardsFromStorage();

    if (latestBoards.length === 0) {
      setSavedNotice("Create a board on the Boards page first!");
      setTimeout(() => setSavedNotice(""), 3500);
      return;
    }

    const chosenBoard =
      latestBoards.find((b) => b.id === Number(targetBoardId)) ?? latestBoards[0];

    const pin: SavedRecipe = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      title: recipe.title,
      cookTime: recipe.cookTime,
      image: recipe.image,
      ingredients: recipe.ingredients,
    };

    const alreadySaved = chosenBoard.recipes.some(
      (r) => r.title.trim().toLowerCase() === pin.title.trim().toLowerCase()
    );

    if (alreadySaved) {
      setSavedNotice(`"${pin.title}" is already in ${chosenBoard.title}.`);
      setTimeout(() => setSavedNotice(""), 3000);
      return;
    }

    const updatedBoards = latestBoards.map((board) =>
      board.id === chosenBoard.id
        ? { ...board, recipes: [pin, ...board.recipes] }
        : board
    );

    saveBoardsToStorage(updatedBoards);
    setBoards(updatedBoards);
    setTargetBoardId(chosenBoard.id);
    setSavedNotice(`Saved "${pin.title}" to ${chosenBoard.title}!`);
    setTimeout(() => setSavedNotice(""), 3000);
  }

  const activeBoard =
    boards.find((b) => b.id === Number(targetBoardId)) ?? boards[0] ?? null;

  return (
    <PageShell fullWidth>
      <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
        <PantrySidebar
          selectIngredient={selectIngredient}
          onToggleIngredient={toggleIngredient}
        />

        <section className="min-w-0 flex-1 bg-cream p-6 md:p-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-espresso">
                Recipes you can cook now
              </h1>
              <p className="mt-1.5 text-sm text-espresso/70">
                {isLoading
                  ? `Fetching live recipes for ${activeQueryIngredients.join(", ")}...`
                  : selectIngredient.length === 0
                    ? `Showing ${recipes.length} live dishes from default pantry (${DEFAULT_PANTRY_INGREDIENTS.join(", ")})`
                    : `Found ${recipes.length} live ${recipes.length === 1 ? "recipe" : "recipes"
                    } for ${selectIngredient.join(", ")}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {boards.length > 0 ? (
                <>
                  <label htmlFor="board-select" className="sr-only">
                    Target board
                  </label>
                  <select
                    id="board-select"
                    value={targetBoardId}
                    onChange={(e) => setTargetBoardId(Number(e.target.value))}
                    className="rounded-full border border-border bg-white px-3.5 py-2 text-xs font-semibold text-espresso focus:border-tomato focus:outline-none"
                  >
                    {boards.map((board) => (
                      <option key={board.id} value={board.id}>
                        Pin to: {board.title}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <Link
                  href="/boards"
                  className="rounded-full border border-border bg-white px-3.5 py-2 text-xs font-semibold text-tomato hover:bg-oat"
                >
                  + Create a Board First
                </Link>
              )}

              <Link
                href="/boards"
                className="rounded-full border border-border bg-oat px-3.5 py-2 text-xs font-semibold text-espresso transition-colors hover:bg-white"
              >
                View Boards (
                {boards.reduce((sum, b) => sum + b.recipes.length, 0)})
              </Link>
            </div>
          </div>

          {savedNotice && (
            <div className="mt-4 rounded-xl border border-basil/25 bg-success-bg px-4 py-2.5 text-center text-xs font-semibold text-basil">
              {savedNotice}
            </div>
          )}

          {errorMessage && (
            <div className="mx-auto mt-6 max-w-md rounded-2xl border border-tomato/30 bg-white p-4 text-center text-sm font-medium text-tomato">
              {errorMessage}
            </div>
          )}

          {isLoading ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-border bg-oat p-4"
                >
                  <div className="h-40 w-full rounded-xl bg-espresso/10" />
                  <div className="mt-4 h-5 w-2/3 rounded bg-espresso/10" />
                  <div className="mt-3 flex gap-2">
                    <div className="h-5 w-14 rounded-full bg-espresso/10" />
                    <div className="h-5 w-14 rounded-full bg-espresso/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : recipes.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recipes.map((recipe) => {
                const isAlreadyInBoard =
                  activeBoard?.recipes.some(
                    (r) =>
                      r.title.trim().toLowerCase() ===
                      recipe.title.trim().toLowerCase()
                  ) ?? false;

                return (
                  <article
                    key={recipe.externalId || recipe.id}
                    onClick={() => setSelectedRecipe(recipe)}
                    className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border p-4 transition-transform hover:-translate-y-0.5 ${recipe.surface}`}
                  >
                    <div>
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="h-40 w-full rounded-xl object-cover"
                      />

                      <div className="mt-4 flex items-start justify-between gap-2">
                        <h2 className="line-clamp-2 text-lg font-bold text-espresso">
                          {recipe.title}
                        </h2>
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
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                      <span className="text-xs font-semibold text-espresso/75">
                        View steps →
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveToBoard(recipe);
                        }}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${isAlreadyInBoard
                            ? "bg-success-bg text-basil"
                            : "bg-tomato text-white hover:opacity-90"
                          }`}
                      >
                        {isAlreadyInBoard ? "✓ Saved" : "+ Save to Board"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-border bg-oat p-8 text-center">
              <p className="text-base font-semibold text-espresso">
                No recipes match your current selection
              </p>
              <p className="mt-1 text-sm text-espresso/70">
                Try selecting different ingredients in My Pantry to discover new
                dishes.
              </p>
            </div>
          )}
        </section>
      </div>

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
                    {selectedRecipe.category}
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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveToBoard(selectedRecipe)}
                  className="cursor-pointer rounded-full bg-tomato px-3.5 py-1 text-xs font-semibold text-white hover:opacity-90"
                >
                  + Save to Board
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRecipe(null)}
                  className="cursor-pointer rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-espresso hover:bg-oat"
                >
                  ✕ Close
                </button>
              </div>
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