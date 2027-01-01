// ==============================
// IMPORTS
// ==============================

// Standard:
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// External:
import { RouterProvider } from "react-router/dom";

// Internal:
import { router } from "./app/router.tsx";
import { applyThemeMode, getThemeMode } from "./shared/theme.ts";
import "./i18n/i18n.ts";
import "./styles/global.css";

// ==============================
// MAIN
// ==============================

// Before the first render, to avoid a flash of the other mode.
applyThemeMode(getThemeMode());

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);
