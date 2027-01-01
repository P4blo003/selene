// ==============================
// IMPORTS
// ==============================

// Internal:
import { ACCOUNT_PATH } from "../account/paths.ts";
import { isDashboardPath } from "../dashboard/sections.ts";

// ==============================
// FUNCTIONS
// ==============================

/**
 * Checks whether a page is to manage something and not to explore the content. These pages show a
 * link to leave them instead of the main menu.
 */
export function isManagementPath(pathname: string): boolean {
    return pathname === ACCOUNT_PATH || isDashboardPath(pathname);
}
