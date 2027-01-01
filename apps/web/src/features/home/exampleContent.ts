// ==============================
// IMPORTS
// ==============================

// Internal:
import type { GenreRow, HomeContent, HomeItem } from "./homeContent.ts";

// ==============================
// POSTERS
// ==============================

// Temporary: invented content to try the page. Delete this file when the server sends the real one.

/** Drawings of the posters, over a gradient of 200 x 300. */
const SCENES = [
    `<circle cx="138" cy="92" r="42" fill="#fff" opacity=".85"/>
     <path d="M0 210 60 150 105 200 150 165 200 215V300H0Z" opacity=".45"/>
     <path d="M0 245 70 205 130 250 200 220V300H0Z" opacity=".6"/>`,
    `<g fill="none" stroke="#fff" stroke-width="7" opacity=".55">
     <circle cx="100" cy="125" r="24"/><circle cx="100" cy="125" r="52"/>
     <circle cx="100" cy="125" r="82"/><circle cx="100" cy="125" r="114"/></g>`,
    `<path d="M12 300V150H48V300ZM56 300V95H96V300ZM104 300V130H134V300ZM142 300V70H188V300Z"
     opacity=".55"/><circle cx="44" cy="62" r="20" fill="#fff" opacity=".8"/>`,
    `<path d="M-20 130Q40 80 100 130T220 130V300H-20Z" fill="#fff" opacity=".22"/>
     <path d="M-20 170Q40 120 100 170T220 170V300H-20Z" opacity=".3"/>
     <path d="M-20 215Q40 165 100 215T220 215V300H-20Z" opacity=".45"/>`,
];

function getPosterUrl(title: string, index: number): string {
    const hue = (index * 67 + 15) % 360;
    const words = title.toUpperCase().split(" ");
    const lines = words
        .map((word, line) => {
            const y = 278 - (words.length - 1 - line) * 27;

            return `<text x="16" y="${y}">${word}</text>`;
        })
        .join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="400" height="600">
        <linearGradient id="g" x2=".4" y2="1">
        <stop stop-color="hsl(${hue} 62% 58%)"/>
        <stop offset="1" stop-color="hsl(${(hue + 55) % 360} 65% 24%)"/></linearGradient>
        <rect width="200" height="300" fill="url(#g)"/>${SCENES[index % SCENES.length]}
        <g fill="#fff" font-family="Arial, sans-serif" font-size="25" font-weight="800">${lines}</g></svg>`;

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// ==============================
// CONTENT
// ==============================

const TITLES = [
    "Salt Harbor",
    "Nine Echoes",
    "Paper City",
    "The Low Tide",
    "Northbound",
    "Hollow Signal",
    "Glass Avenue",
    "Quiet Rivers",
    "Ember Ridge",
    "Second Orbit",
    "Night Shift",
    "The Long Wave",
    "Last Lantern",
    "Static Bloom",
    "Copper Street",
    "Deep Current",
];

const ITEMS: HomeItem[] = TITLES.map((title, index) => ({
    id: `example-${index}`,
    kind: index % 3 === 1 ? "movie" : "series",
    title,
    year: 2025 - ((index * 5) % 17),
    posterUrl: getPosterUrl(title, index),
}));

/** Gets the items in another order, so the rows are not the same. */
function getItems(first: number, count: number): HomeItem[] {
    return Array.from({ length: count }, (_, index) => ITEMS[(first + index * 5) % ITEMS.length]);
}

function getGenre(name: string, first: number, count: number): GenreRow {
    return { id: name, name, items: getItems(first, count) };
}

export const EXAMPLE_CONTENT: HomeContent = {
    continueWatching: [
        { ...ITEMS[0], episode: { season: 1, number: 4 }, progress: 0.62, minutesLeft: 18 },
        { ...ITEMS[1], progress: 0.35, minutesLeft: 74 },
        { ...ITEMS[6], episode: { season: 3, number: 11 }, progress: 0.88, minutesLeft: 5 },
        { ...ITEMS[11], episode: { season: 2, number: 1 }, progress: 0.12, minutesLeft: 41 },
    ],
    recommendations: getItems(2, 14),
    genres: [
        getGenre("Science Fiction", 5, 12),
        getGenre("Mystery", 3, 14),
        getGenre("Animation", 8, 11),
        getGenre("Drama", 12, 16),
        getGenre("Comedy", 1, 10),
        // Not shown, because there is a maximum of genres.
        getGenre("Western", 4, 10),
    ],
};
