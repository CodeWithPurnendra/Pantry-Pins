"use client";
import { useState } from "react";

const ingredients = [
  "Tomato",
  "Rice",
  "Onion",
  "Spinach",
  "Lentils",
  "Potato",
  "Garlic",
  "Paneer",
  "Chickpeas",
  "Eggs",
  "Capsicum",
];

type PantrySidebarProps = {
  selectIngredient: string[];
  onToggleIngredient: (item: string) => void;
};

export default function PantrySidebar({
  selectIngredient,
  onToggleIngredient,
}: PantrySidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredIngredients = ingredients.filter((item) =>
    item.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-r border-border bg-oat p-6 md:w-80 lg:w-96">
      <div>
        <h2 className="text-xl font-bold text-espresso">My Pantry</h2>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search ingredients..."
          aria-label="Search ingredients"
          className="mt-3 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-espresso placeholder:text-espresso/50 focus:border-tomato focus:outline-none"
        />

        <div className="mt-4 grid grid-cols-2 gap-2">
          {filteredIngredients.length > 0 ? (
            filteredIngredients.map((item) => {
              const isSelected = selectIngredient.includes(item);

              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => onToggleIngredient(item)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-tomato text-white"
                      : "border border-border bg-white text-espresso"
                  }`}
                >
                  {item}
                </button>
              );
            })
          ) : (
            <p className="col-span-2 py-2 text-xs text-espresso/70">
              No matching ingredients
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-success-bg p-4 text-center text-basil">
        <p className="text-sm font-bold">
          {selectIngredient.length} ingredients selected
        </p>
        <p className="mt-0.5 text-xs">Ready to match recipes</p>
      </div>
    </aside>
  );
}