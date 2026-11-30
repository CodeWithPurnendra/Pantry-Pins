"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BOARDS_UPDATED_EVENT, getBoardsFromStorage,
  saveBoardsToStorage,
  type Board,
} from "../lib/boards-storage";
const surfaceCycle = ["bg-peach", "bg-mint", "bg-sky"];

export default function Boards() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  function refreshBoards() {
    setBoards(getBoardsFromStorage());
  }

  useEffect(() => {
    refreshBoards();

    window.addEventListener(BOARDS_UPDATED_EVENT, refreshBoards);
    window.addEventListener("storage", refreshBoards);
    window.addEventListener("focus", refreshBoards);

    return () => {
      window.removeEventListener(BOARDS_UPDATED_EVENT, refreshBoards);
      window.removeEventListener("storage", refreshBoards);
      window.removeEventListener("focus", refreshBoards);
    };
  }, []);

  function updateAndPersist(nextBoards: Board[]) {
    setBoards(nextBoards);
    saveBoardsToStorage(nextBoards);
  }

  const activeBoard =
    boards.find((board) => board.id === selectedBoardId) ?? null;

  function handleCreateBoard(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;

    const currentBoards = getBoardsFromStorage();
    const nextSurface = surfaceCycle[currentBoards.length % surfaceCycle.length];
    const newBoard: Board = {
      id: Date.now(),
      title: trimmedTitle,
      description:
        newDescription.trim() || "Custom recipe collection from your pantry.",
      surface: nextSurface,
      recipes: [],
    };

    updateAndPersist([newBoard, ...currentBoards]);
    setNewTitle("");
    setNewDescription("");
  }

  function handleDeleteBoard(boardId: number) {
    const currentBoards = getBoardsFromStorage();
    updateAndPersist(currentBoards.filter((board) => board.id !== boardId));
    if (selectedBoardId === boardId) {
      setSelectedBoardId(null);
    }
  }

  function handleRemoveRecipe(boardId: number, recipeId: number) {
    const currentBoards = getBoardsFromStorage();
    const nextBoards = currentBoards.map((board) =>
      board.id === boardId
        ? {
          ...board,
          recipes: board.recipes.filter((r) => r.id !== recipeId),
        }
        : board
    );
    updateAndPersist(nextBoards);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-10">
        {activeBoard ? (
          /* Single Board Detail View */
          <div>
            <button
              type="button"
              onClick={() => setSelectedBoardId(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-semibold text-espresso transition-colors hover:bg-oat"
            >
              ← Back to all boards
            </button>

            <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-3xl font-bold text-espresso">
                  {activeBoard.title}
                </h1>
                <p className="mt-1.5 text-sm text-cocoa">
                  {activeBoard.description}
                </p>
              </div>

              <Link
                href="/can-cook"
                className="inline-flex w-fit items-center rounded-full bg-tomato px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                + Find More Recipes
              </Link>
            </div>

            {activeBoard.recipes.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {activeBoard.recipes.map((recipe) => (
                  <article
                    key={recipe.id}
                    className={`overflow-hidden rounded-2xl border border-border p-4 transition-transform hover:-translate-y-0.5 ${activeBoard.surface}`}
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="h-44 w-full rounded-xl object-cover"
                    />

                    <div className="mt-4 flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-espresso">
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

                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveRecipe(activeBoard.id, recipe.id)
                        }
                        className="cursor-pointer rounded-full border border-border bg-white/90 px-3 py-1 text-xs font-medium text-espresso transition-colors hover:bg-tomato hover:text-white"
                      >
                        Remove from board
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-border bg-oat p-10 text-center">
                <p className="text-base font-semibold text-espresso">
                  This board doesn&apos;t have any recipes yet
                </p>
                <p className="mt-1 text-sm text-cocoa">
                  Browse your pantry matches and pin dishes to this collection.
                </p>
                <Link
                  href="/can-cook"
                  className="mt-4 inline-flex rounded-full bg-tomato px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Explore Can Cook
                </Link>
              </div>
            )}
          </div>
        ) : (
          /* All Boards Overview Grid */
          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-3xl font-bold text-espresso">
                  Saved Boards
                </h1>
                <p className="mt-1.5 text-sm text-cocoa">
                  Organize your favorite pantry recipes into custom collections.
                </p>
              </div>

              <span className="w-fit rounded-full bg-oat px-3.5 py-1.5 text-xs font-semibold text-espresso">
                {boards.length} {boards.length === 1 ? "board" : "boards"}
              </span>
            </div>

            {/* Create Board Bar */}
            <form
              onSubmit={handleCreateBoard}
              className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-oat p-4 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="New board title (e.g., Sunday Brunch)"
                aria-label="New board title"
                className="flex-1 rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
              />
              <input
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Short description (optional)"
                aria-label="Board description"
                className="flex-1 rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-tomato px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                + Create Board
              </button>
            </form>

            {/* Boards Grid */}
            {boards.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {boards.map((board) => (
                  <div
                    key={board.id}
                    onClick={() => setSelectedBoardId(board.id)}
                    className={`group cursor-pointer overflow-hidden rounded-2xl border border-border p-4 transition-transform hover:-translate-y-0.5 ${board.surface}`}
                  >
                    {/* Preview Collage */}
                    {board.recipes.length > 0 ? (
                      <div className="grid h-44 grid-cols-2 gap-1.5 overflow-hidden rounded-xl bg-cream/60">
                        {board.recipes.slice(0, 4).map((recipe) => (
                          <img
                            key={recipe.id}
                            src={recipe.image}
                            alt={recipe.title}
                            className={`h-full w-full object-cover ${board.recipes.length === 1 ? "col-span-2" : ""
                              }`}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-border bg-cream/70">
                        <span className="text-xs font-medium text-cocoa">
                          Empty board — click to open
                        </span>
                      </div>
                    )}

                    <div className="mt-4 flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-espresso group-hover:underline">
                        {board.title}
                      </h2>
                      <span className="shrink-0 rounded-full bg-white/85 px-2.5 py-1 text-xs font-medium text-espresso">
                        {board.recipes.length}{" "}
                        {board.recipes.length === 1 ? "recipe" : "recipes"}
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-xs text-espresso/80">
                      {board.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-semibold text-espresso">
                        Open board →
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteBoard(board.id);
                        }}
                        className="cursor-pointer rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-cocoa transition-colors hover:bg-tomato hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-border bg-oat p-10 text-center">
                <p className="text-base font-semibold text-espresso">
                  No saved boards yet
                </p>
                <p className="mt-1 text-sm text-cocoa">
                  Use the bar above to create your first recipe board.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}