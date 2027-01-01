// ==============================
// IMPORTS
// ==============================

// External:
import { createContext } from "react";

// ==============================
// CONTEXT
// ==============================

/** Closes the dialog that contains the component. */
export const DialogCloseContext = createContext<() => void>(() => {});
