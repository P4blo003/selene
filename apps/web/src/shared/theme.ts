// ==============================
// TYPES
// ==============================

/** "system" follows the preference of the operating system. */
export type ThemeMode = "light" | "dark" | "system";

// ==============================
// CONSTANTS
// ==============================

const STORAGE_KEY = "selene.theme";

export const THEME_MODES: ThemeMode[] = ["light", "dark", "system"];

// ==============================
// FUNCTIONS
// ==============================

/** Gets the mode saved in this browser. */
export function getThemeMode(): ThemeMode {
    const saved = localStorage.getItem(STORAGE_KEY);

    return THEME_MODES.find((mode) => mode === saved) ?? "system";
}

/** Applies a mode to the page. The colours are in "token.css". */
export function applyThemeMode(mode: ThemeMode): void {
    if (mode === "system") {
        delete document.documentElement.dataset.mode;
    } else {
        document.documentElement.dataset.mode = mode;
    }
}

/** Changes the mode and remembers it in this browser. */
export function changeThemeMode(mode: ThemeMode): void {
    localStorage.setItem(STORAGE_KEY, mode);
    applyThemeMode(mode);
}
