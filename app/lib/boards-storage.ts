export type SavedRecipe = {
  id: number;
  title: string;
  cookTime: string;
  image: string;
  ingredients: string[];
};

export type Board = {
  id: number;
  title: string;
  description: string;
  surface: string;
  recipes: SavedRecipe[];
};

export const BOARDS_STORAGE_KEY = "pantry-pins-boards-v2";
export const BOARDS_UPDATED_EVENT = "pantry-pins-boards-updated";

export function getBoardsFromStorage(): Board[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBoardsToStorage(boards: Board[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(boards));
    window.dispatchEvent(new Event(BOARDS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}