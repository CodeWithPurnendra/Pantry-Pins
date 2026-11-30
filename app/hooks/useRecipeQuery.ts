"use client";

import { useEffect, useRef, useState } from "react";
import type { DynamicRecipe } from "@/app/api/recipes/route";
import { getCachedRecipes, setCachedRecipes } from "../lib/recipe-cache";

type UseRecipeQueryOptions = {
    ingredients: string[];
    debounceMs?: number;
};

export function useRecipeQuery({
    ingredients,
    debounceMs = 150,
}: UseRecipeQueryOptions) {
    const key = [...ingredients]
        .map((item) => item.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b))
        .join(",");

    const cachedInitial = key ? getCachedRecipes(key.split(",")) : null;

    const [recipes, setRecipes] = useState<DynamicRecipe[]>(cachedInitial ?? []);
    const [isLoading, setIsLoading] = useState<boolean>(!cachedInitial);
    const [error, setError] = useState<string>("");

    const latestKeyRef = useRef(key);
    latestKeyRef.current = key;

    useEffect(() => {
        const list = key ? key.split(",") : [];
        if (list.length === 0) {
            setRecipes([]);
            setIsLoading(false);
            setError("");
            return;
        }

        const hit = getCachedRecipes(list);
        if (hit) {
            setRecipes(hit);
            setIsLoading(false);
            setError("");
            return;
        }

        setIsLoading(true);
        setError("");

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `/api/recipes?ingredients=${encodeURIComponent(list.join(","))}`,
                    { signal: controller.signal }
                );

                if (!res.ok) {
                    throw new Error("Failed to fetch recipes");
                }

                const data = (await res.json()) as { recipes?: DynamicRecipe[] };
                const nextRecipes = Array.isArray(data.recipes) ? data.recipes : [];

                setCachedRecipes(list, nextRecipes);
                if (latestKeyRef.current === key && !controller.signal.aborted) {
                    setRecipes(nextRecipes);
                }
            } catch (err) {
                if ((err as Error).name === "AbortError") return;
                if (!controller.signal.aborted) {
                    setError("Could not load recipes right now. Please try again.");
                    setRecipes([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }, debounceMs);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [key, debounceMs]);

    return { recipes, isLoading, error };
}