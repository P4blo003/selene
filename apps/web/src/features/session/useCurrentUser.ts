// ==============================
// IMPORTS
// ==============================

// External:
import { useRouteLoaderData } from "react-router";

// Internal:
import type { CurrentUser } from "../../api/generated/selene.ts";

// ==============================
// CONSTANTS
// ==============================

/** Route that loads the user of the pages that need a session. */
export const PRIVATE_ROUTE_ID = "private";

// ==============================
// HOOK
// ==============================

/** Gets the user who is signed in, or undefined in the pages that do not need a session. */
export function useCurrentUser(): CurrentUser | undefined {
    return useRouteLoaderData<CurrentUser>(PRIVATE_ROUTE_ID);
}
