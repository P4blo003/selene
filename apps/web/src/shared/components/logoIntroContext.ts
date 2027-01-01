// ==============================
// IMPORTS
// ==============================

// External:
import { createContext } from "react";

// ==============================
// CONTEXT
// ==============================

/**
 * Covers the window with the name of Selene until the loading ends, and then plays its animation.
 * It continues if the page changes.
 */
export const LogoIntroContext = createContext<(loading: Promise<unknown>) => void>(() => {});
