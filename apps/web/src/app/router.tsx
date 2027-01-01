// ==============================
// IMPORTS
// ==============================

// External:
import { createBrowserRouter, Navigate } from "react-router";

// Internal:
import { DashboardLayout } from "../features/dashboard/DashboardLayout";
import { DASHBOARD_PATH, DASHBOARD_SECTIONS } from "../features/dashboard/sections";
import { HomePage } from "../features/home/HomePage";
import { SectionPage } from "../features/navigation/SectionPage";
import { LoginPage } from "../features/session/LoginPage";
import { SetupPage } from "../features/setup/SetupPage";
import { loadDashboard, loadLoginPage, loadPrivatePages, loadSetupPage } from "./loaders";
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
                        element: <HomePage />,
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
                    {
                        path: DASHBOARD_PATH,
                        loader: loadDashboard,
                        element: <DashboardLayout />,
                        children: [
                            {
                                index: true,
                                element: <Navigate to={DASHBOARD_SECTIONS[0]} replace />,
                            },
                            ...DASHBOARD_SECTIONS.map((section) => ({
                                path: section,
                                element: <SectionPage key={section} section={section} />,
                            })),
                        ],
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
