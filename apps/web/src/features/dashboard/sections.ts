// ==============================
// CONSTANTS
// ==============================

export const DASHBOARD_PATH = "/dashboard";

/** Sections of the dashboard, in order. Each one is also its path and a key of "sections". */
export const DASHBOARD_SECTIONS = ["users", "libraries", "sessions", "settings"] as const;

// ==============================
// TYPES
// ==============================

export type DashboardSection = (typeof DASHBOARD_SECTIONS)[number];

// ==============================
// FUNCTIONS
// ==============================

/** Checks whether a path belongs to the dashboard, which has its own navigation. */
export function isDashboardPath(pathname: string): boolean {
    return `${pathname}/`.startsWith(`${DASHBOARD_PATH}/`);
}
