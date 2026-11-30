export type PantryCategory =
  | "Produce"
  | "Grains & Lentils"
  | "Dairy & Protein"
  | "Spices & Oils";

export type PantryItem = {
  id: number;
  name: string;
  category: PantryCategory;
  quantity: string;
  inStock: boolean;
};

export const PANTRY_STORAGE_KEY = "pantry-pins-items-v1";
export const PANTRY_UPDATED_EVENT = "pantry-pins-items-updated";

export const defaultPantryItems: PantryItem[] = [
  {
    id: 1,
    name: "Tomato",
    category: "Produce",
    quantity: "6 medium",
    inStock: true,
  },
  {
    id: 2,
    name: "Onion",
    category: "Produce",
    quantity: "5 medium",
    inStock: true,
  },
  {
    id: 3,
    name: "Basmati Rice",
    category: "Grains & Lentils",
    quantity: "2 kg",
    inStock: true,
  },
  {
    id: 4,
    name: "Paneer",
    category: "Dairy & Protein",
    quantity: "250 g",
    inStock: true,
  },
  {
    id: 5,
    name: "Toor Dal",
    category: "Grains & Lentils",
    quantity: "1 kg",
    inStock: true,
  },
  {
    id: 6,
    name: "Garlic",
    category: "Produce",
    quantity: "1 bulb",
    inStock: false,
  },
];

export function getPantryFromStorage(): PantryItem[] {
  if (typeof window === "undefined") return defaultPantryItems;
  try {
    const raw = window.localStorage.getItem(PANTRY_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        PANTRY_STORAGE_KEY,
        JSON.stringify(defaultPantryItems)
      );
      return defaultPantryItems;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultPantryItems;
  } catch {
    return defaultPantryItems;
  }
}

export function savePantryToStorage(items: PantryItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PANTRY_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(PANTRY_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}