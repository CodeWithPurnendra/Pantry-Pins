"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageShell from "@/Components/PageShell";
import {
  PANTRY_UPDATED_EVENT, getPantryFromStorage,
  savePantryToStorage,
  type PantryCategory,
  type PantryItem,
} from "../lib/pantry-storage";

const categories: ("All" | PantryCategory)[] = [
  "All",
  "Produce",
  "Grains & Lentils",
  "Dairy & Protein",
  "Spices & Oils",
];

const formCategories: PantryCategory[] = [
  "Produce",
  "Grains & Lentils",
  "Dairy & Protein",
  "Spices & Oils",
];

export default function PantryPage() {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [activeCategory, setActiveCategory] =
    useState<"All" | PantryCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [newCategory, setNewCategory] = useState<PantryCategory>("Produce");

  function syncPantry() {
    setPantryItems(getPantryFromStorage());
  }

  useEffect(() => {
    syncPantry();
    window.addEventListener(PANTRY_UPDATED_EVENT, syncPantry);
    window.addEventListener("storage", syncPantry);
    return () => {
      window.removeEventListener(PANTRY_UPDATED_EVENT, syncPantry);
      window.removeEventListener("storage", syncPantry);
    };
  }, []);

  function updateAndPersist(nextItems: PantryItem[]) {
    setPantryItems(nextItems);
    savePantryToStorage(nextItems);
  }

  const inStockItems = pantryItems.filter((item) => item.inStock);
  const stockedCount = inStockItems.length;

  const canCookHref =
    inStockItems.length > 0
      ? `/can-cook?ingredients=${encodeURIComponent(
        inStockItems.map((i) => i.name).join(",")
      )}`
      : "/can-cook";

  const visibleItems = pantryItems.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;

    const currentItems = getPantryFromStorage();
    const isDuplicate = currentItems.some(
      (item) => item.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
      const updated = currentItems.map((item) =>
        item.name.trim().toLowerCase() === trimmedName.toLowerCase()
          ? {
            ...item,
            inStock: true,
            quantity: newQuantity.trim() || item.quantity,
            category: newCategory,
          }
          : item
      );
      updateAndPersist(updated);
    } else {
      const created: PantryItem = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: trimmedName,
        category: newCategory,
        quantity: newQuantity.trim() || "1 unit",
        inStock: true,
      };
      updateAndPersist([created, ...currentItems]);
    }

    setNewName("");
    setNewQuantity("");
  }

  function toggleStock(id: number) {
    const currentItems = getPantryFromStorage();
    updateAndPersist(
      currentItems.map((item) =>
        item.id === id ? { ...item, inStock: !item.inStock } : item
      )
    );
  }

  function removeItem(id: number) {
    const currentItems = getPantryFromStorage();
    updateAndPersist(currentItems.filter((item) => item.id !== id));
  }

  return (
    <PageShell>
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-espresso">My Pantry</h1>
          <p className="mt-1.5 text-sm text-cocoa">
            Track what you have in stock so you always know what you can cook.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-basil/20 bg-success-bg px-3.5 py-1.5 text-xs font-semibold text-basil">
            <span className="h-2 w-2 rounded-full bg-basil" />
            {stockedCount} of {pantryItems.length} in stock
          </span>

          <Link
            href={canCookHref}
            className="inline-flex items-center rounded-full bg-tomato px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            What can I cook? →
          </Link>
        </div>
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleAddItem}
        className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-oat p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Ingredient name (e.g., Spinach)"
          aria-label="Ingredient name"
          className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
        />

        <input
          type="text"
          value={newQuantity}
          onChange={(e) => setNewQuantity(e.target.value)}
          placeholder="Quantity (e.g., 500 g)"
          aria-label="Quantity"
          className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
        />

        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as PantryCategory)}
          aria-label="Category"
          className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso focus:border-tomato focus:outline-none"
        >
          {formCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="cursor-pointer rounded-full bg-tomato px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          + Add to Pantry
        </button>
      </form>

      {/* Search & Category Pills */}
      <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                type="button"
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${isActive
                    ? "bg-espresso text-white"
                    : "border border-border bg-white text-espresso hover:bg-oat"
                  }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search pantry..."
          aria-label="Search pantry"
          className="w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none md:w-64"
        />
      </div>

      {/* Pantry Items Grid */}
      {visibleItems.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border border-border p-4 transition-colors ${item.inStock ? "bg-white" : "bg-oat/70 opacity-80"
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-espresso">
                    {item.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-cocoa">{item.quantity}</p>
                </div>

                <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-espresso">
                  {item.category}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleStock(item.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${item.inStock
                      ? "bg-success-bg text-basil"
                      : "border border-border bg-white text-cocoa"
                    }`}
                >
                  {item.inStock ? "• In Stock" : "Out of Stock"}
                </button>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium text-cocoa transition-colors hover:bg-tomato hover:text-white"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-border bg-oat p-10 text-center">
          <p className="text-base font-semibold text-espresso">
            No pantry items match your filter
          </p>
          <p className="mt-1 text-sm text-cocoa">
            Try clearing your search or adding a new ingredient above.
          </p>
        </div>
      )}
    </PageShell>
  );
}