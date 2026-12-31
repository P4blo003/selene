// ==============================
// IMPORTS
// ==============================

// External:
import { createBrowserRouter, Navigate } from "react-router";

// Internal:
import { SetupPage } from "../features/setup/SetupPage";
import { RootLayout } from "./RootLayout";

// ==============================
// ROUTER
// ==============================

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        children: [
            // Temporary: the API will tell whether the setup is pending.
            {
                index: true,
                element: <Navigate to="/setup" replace />,
            },
            {
                path: "setup",
                element: <SetupPage />,
            },
        ],
    },
]);
