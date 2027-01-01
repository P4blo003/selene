// ==============================
// IMPORTS
// ==============================

// External:
import { createBrowserRouter } from "react-router";

// Internal:
import { SectionPage } from "../features/navigation/SectionPage";
import { LoginPage } from "../features/session/LoginPage";
import { SetupPage } from "../features/setup/SetupPage";
import { loadLoginPage, loadPrivatePages, loadSetupPage } from "./loaders";
import { PRIVATE_ROUTE_ID, RootLayout } from "./RootLayout";

// ==============================
// ROUTER
// ==============================

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        // Nothing is shown while the first page loads its data.
        hydrateFallbackElement: <></>,
        children: [
            // Pages that need a session.
            {
                id: PRIVATE_ROUTE_ID,
                loader: loadPrivatePages,
                children: [
                    {
                        index: true,
                        element: <SectionPage section="home" />,
                    },
                    {
                        path: "search",
                        element: <SectionPage section="search" />,
                    },
                    {
                        path: "series",
                        element: <SectionPage section="series" />,
                    },
                    {
                        path: "movies",
                        element: <SectionPage section="movies" />,
                    },
                ],
            },
            {
                path: "login",
                loader: loadLoginPage,
                element: <LoginPage />,
            },
            {
                path: "setup",
                loader: loadSetupPage,
                element: <SetupPage />,
            },
        ],
    },
]);
