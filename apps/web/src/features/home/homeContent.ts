// ==============================
// TYPES
// ==============================

/** Movie or series shown in a card. */
export interface HomeItem {
    id: string;
    kind: "movie" | "series";
    title: string;
    year: number;
    /** Image of 2:3, the proportion of the posters of TheMovieDb. */
    posterUrl: string;
}

/** Something that the user has not finished. */
export interface UnfinishedItem extends HomeItem {
    /** Only in the series. */
    episode?: { season: number; number: number };
    /** From 0 to 1. */
    progress: number;
    minutesLeft: number;
}

export interface GenreRow {
    id: string;
    name: string;
    items: HomeItem[];
}

export interface HomeContent {
    continueWatching: UnfinishedItem[];
    recommendations: HomeItem[];
    /** The most watched first. */
    genres: GenreRow[];
}
