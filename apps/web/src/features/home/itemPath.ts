// ==============================
// IMPORTS
// ==============================

// Internal:
import type { HomeItem } from "./homeContent.ts";

// ==============================
// FUNCTIONS
// ==============================

/** Gets the page of an item. Temporary: each movie and series will have its own. */
export function getItemPath({ kind }: HomeItem): string {
    return kind === "movie" ? "/movies" : "/series";
}
