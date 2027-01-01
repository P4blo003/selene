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

/** Title of the banner. The server prefers what the user has not finished. */
export interface FeaturedItem {
    item: HomeItem | UnfinishedItem;
    /** Wide image without texts, such as the backdrops of TheMovieDb. */
    backdropUrl: string;
    overview: string;
}

export interface GenreRow {
    id: string;
    name: string;
    items: HomeItem[];
}

export interface HomeContent {
    /** Null if no title has an image. */
    featured: FeaturedItem | null;
    continueWatching: UnfinishedItem[];
    recommendations: HomeItem[];
    /** The most watched first. */
    genres: GenreRow[];
}

// ==============================
// CONSTANTS
// ==============================

/** Content of a server without libraries. */
export const EMPTY_CONTENT: HomeContent = {
    featured: null,
    continueWatching: [],
    recommendations: [],
    genres: [],
};
