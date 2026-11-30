"use client";

import { useState } from "react";
import Link from "next/link";

type RecipeTag = "Quick" | "One-Pot" | "Protein";
type SurfaceOption = "bg-peach" | "bg-mint" | "bg-sky";

type IngredientDraft = {
  id: number;
  name: string;
  quantity: string;
  unit: string;
};

type CreatedRecipe = {
  id: number;
  title: string;
  description: string;
  cookTime: string;
  tag: RecipeTag;
  surface: SurfaceOption;
  image: string;
  ingredients: IngredientDraft[];
  steps: string[];
};

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80";

const tagOptions: RecipeTag[] = ["Quick", "One-Pot", "Protein"];
const surfaceOptions: { label: string; value: SurfaceOption }[] = [
  { label: "Peach", value: "bg-peach" },
  { label: "Mint", value: "bg-mint" },
  { label: "Sky", value: "bg-sky" },
];

export default function AddRecipePage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cookTime, setCookTime] = useState("20 mins");
  const [tag, setTag] = useState<RecipeTag>("One-Pot");
  const [surface, setSurface] = useState<SurfaceOption>("bg-peach");
  const [image, setImage] = useState("");

  const [ingredients, setIngredients] = useState<IngredientDraft[]>([
    { id: 1, name: "", quantity: "", unit: "" },
  ]);
  const [steps, setSteps] = useState<string[]>([""]);

  const [createdRecipes, setCreatedRecipes] = useState<CreatedRecipe[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  function addIngredientRow() {
    setIngredients((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), name: "", quantity: "", unit: "" },
    ]);
  }

  function updateIngredientRow(
    id: number,
    field: keyof Omit<IngredientDraft, "id">,
    value: string
  ) {
    setIngredients((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  }

  function removeIngredientRow(id: number) {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev
    );
  }

  function addStepRow() {
    setSteps((prev) => [...prev, ""]);
  }

  function updateStepRow(index: number, value: string) {
    setSteps((prev) => prev.map((step, i) => (i === index ? value : step)));
  }

  function removeStepRow(index: number) {
    setSteps((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const cleanedIngredients = ingredients.filter(
      (ing) => ing.name.trim().length > 0
    );
    const cleanedSteps = steps
      .map((step) => step.trim())
      .filter((step) => step.length > 0);

    if (!trimmedTitle) {
      setErrorMessage("Please enter a recipe title.");
      return;
    }

    if (cleanedIngredients.length === 0) {
      setErrorMessage("Add at least one ingredient.");
      return;
    }

    if (cleanedSteps.length === 0) {
      setErrorMessage("Add at least one cooking step.");
      return;
    }

    const newRecipe: CreatedRecipe = {
      id: Date.now(),
      title: trimmedTitle,
      description:
        description.trim() || "Homemade pantry recipe added to your board.",
      cookTime: cookTime.trim() || "20 mins",
      tag,
      surface,
      image: image.trim() || DEFAULT_IMAGE,
      ingredients: cleanedIngredients.map((ing) => ({
        ...ing,
        name: ing.name.trim(),
        quantity: ing.quantity.trim(),
        unit: ing.unit.trim(),
      })),
      steps: cleanedSteps,
    };

    setCreatedRecipes((prev) => [newRecipe, ...prev]);
    setErrorMessage("");

    // Reset form
    setTitle("");
    setDescription("");
    setCookTime("20 mins");
    setTag("One-Pot");
    setSurface("bg-peach");
    setImage("");
    setIngredients([{ id: Date.now(), name: "", quantity: "", unit: "" }]);
    setSteps([""]);
  }

  const previewImage = image.trim() || DEFAULT_IMAGE;
  const previewTitle = title.trim() || "Your New Recipe Pin";
  const previewIngredients = ingredients.filter((ing) => ing.name.trim());

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold text-espresso">Add Recipe</h1>
            <p className="mt-1.5 text-sm text-cocoa">
              Create a detailed recipe pin with exact ingredient measurements and
              cooking steps.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-espresso transition-colors hover:bg-oat"
          >
            ← Back to Board
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Recipe Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-border bg-oat p-6 lg:col-span-2"
          >
            {errorMessage && (
              <div className="rounded-xl border border-tomato/30 bg-white px-4 py-3 text-sm font-medium text-tomato">
                {errorMessage}
              </div>
            )}

            {/* Title & Cook Time */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-espresso">
                  Recipe Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Jeera Aloo"
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-espresso">
                  Cook Time
                </label>
                <input
                  type="text"
                  value={cookTime}
                  onChange={(e) => setCookTime(e.target.value)}
                  placeholder="20 mins"
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-espresso">
                Short Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Quick spiced potatoes tempered with cumin seeds..."
                className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
              />
            </div>

            {/* Tag, Card Surface & Image URL */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-espresso">
                  Category Tag
                </label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value as RecipeTag)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso focus:border-tomato focus:outline-none"
                >
                  {tagOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-espresso">
                  Card Surface
                </label>
                <select
                  value={surface}
                  onChange={(e) => setSurface(e.target.value as SurfaceOption)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso focus:border-tomato focus:outline-none"
                >
                  {surfaceOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-espresso">
                  Image URL
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
                />
              </div>
            </div>

            {/* Ingredients Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wide text-espresso">
                  Ingredients *
                </label>
                <button
                  type="button"
                  onClick={addIngredientRow}
                  className="cursor-pointer rounded-full bg-white px-3 py-1 text-xs font-semibold text-espresso border border-border hover:bg-cream"
                >
                  + Add Ingredient
                </button>
              </div>

              {ingredients.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) =>
                      updateIngredientRow(row.id, "name", e.target.value)
                    }
                    placeholder="Ingredient (e.g., Potato)"
                    className="rounded-xl border border-border bg-white px-3 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={row.quantity}
                    onChange={(e) =>
                      updateIngredientRow(row.id, "quantity", e.target.value)
                    }
                    placeholder="Qty (e.g., 3)"
                    className="rounded-xl border border-border bg-white px-3 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={row.unit}
                    onChange={(e) =>
                      updateIngredientRow(row.id, "unit", e.target.value)
                    }
                    placeholder="Unit (e.g., medium)"
                    className="rounded-xl border border-border bg-white px-3 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(row.id)}
                    className="cursor-pointer rounded-xl border border-border bg-white px-2.5 py-2 text-xs font-medium text-cocoa hover:bg-tomato hover:text-white sm:col-span-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Cooking Steps Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wide text-espresso">
                  Cooking Steps *
                </label>
                <button
                  type="button"
                  onClick={addStepRow}
                  className="cursor-pointer rounded-full bg-white px-3 py-1 text-xs font-semibold text-espresso border border-border hover:bg-cream"
                >
                  + Add Step
                </button>
              </div>

              {steps.map((step, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-espresso text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => updateStepRow(index, e.target.value)}
                    placeholder={`Describe step ${index + 1}...`}
                    className="flex-1 rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeStepRow(index)}
                    className="cursor-pointer rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-cocoa hover:bg-tomato hover:text-white"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-tomato px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Save Recipe
              </button>
            </div>
          </form>

          {/* Live Card Preview */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso">
              Live Card Preview
            </h2>

            <article
              className={`overflow-hidden rounded-2xl border border-border p-4 ${surface}`}
            >
              <img
                src={previewImage}
                alt={previewTitle}
                className="h-44 w-full rounded-xl object-cover"
              />

              <div className="mt-4 flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-espresso">
                  {previewTitle}
                </h3>
                <span className="shrink-0 rounded-full bg-white/85 px-2.5 py-1 text-xs font-medium text-espresso">
                  {cookTime.trim() || "20 mins"}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-espresso/80">
                {description.trim() ||
                  "Your recipe summary and tags will appear here."}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {previewIngredients.length > 0 ? (
                  previewIngredients.map((ing) => (
                    <span
                      key={ing.id}
                      className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-espresso"
                    >
                      {[ing.quantity, ing.unit, ing.name]
                        .filter(Boolean)
                        .join(" ")}
                    </span>
                  ))
                ) : (
                  <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-cocoa">
                    Ingredients preview
                  </span>
                )}
              </div>
            </article>
          </div>
        </div>

        {/* Recently Added Recipes in Current Session */}
        {createdRecipes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-espresso">
              Added in This Session ({createdRecipes.length})
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              {createdRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className={`rounded-2xl border border-border p-5 ${recipe.surface}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-espresso">
                        {recipe.title}
                      </h3>
                      <p className="text-xs text-espresso/75">
                        {recipe.tag} • {recipe.cookTime}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 text-sm text-espresso/90">
                    {recipe.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {recipe.ingredients.map((ing) => (
                      <span
                        key={ing.id}
                        className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-espresso"
                      >
                        {[ing.quantity, ing.unit, ing.name]
                          .filter(Boolean)
                          .join(" ")}
                      </span>
                    ))}
                  </div>

                  <ol className="mt-4 list-decimal space-y-1 pl-5 text-xs text-espresso">
                    {recipe.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}