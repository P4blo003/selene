// ==============================
// IMPORTS
// ==============================

// External:
import { createBrowserRouter, Navigate } from "react-router";

// Internal:
import { AccountPage } from "../features/account/AccountPage";
import { ACCOUNT_PATH } from "../features/account/paths";
import { DashboardLayout } from "../features/dashboard/DashboardLayout";
import { DASHBOARD_PATH, DASHBOARD_SECTIONS } from "../features/dashboard/sections";
import { HomePage } from "../features/home/HomePage";
import { LibrariesPage } from "../features/libraries/LibrariesPage";
import { loadLibraries, loadLibrary } from "../features/libraries/librariesApi";
import { LibraryPage } from "../features/libraries/LibraryPage";
import { NewLibraryPage } from "../features/libraries/NewLibraryPage";
import { SectionPage } from "../features/navigation/SectionPage";
import { SearchPage } from "../features/search/SearchPage";
import { LoginPage } from "../features/session/LoginPage";
import { PRIVATE_ROUTE_ID } from "../features/session/useCurrentUser";
import { SetupPage } from "../features/setup/SetupPage";
import { NewUserPage } from "../features/users/NewUserPage";
import { UserPage } from "../features/users/UserPage";
import { loadUser, loadUsers } from "../features/users/usersApi";
import { UsersPage } from "../features/users/UsersPage";
import { loadDashboard, loadLoginPage, loadPrivatePages, loadSetupPage } from "./loaders";
import { RootLayout } from "./RootLayout";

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
                        element: <SearchPage />,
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
                        path: ACCOUNT_PATH,
                        element: <AccountPage />,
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
                            {
                                path: "users",
                                children: [
                                    { index: true, loader: loadUsers, element: <UsersPage /> },
                                    { path: "new", element: <NewUserPage /> },
                                    { path: ":userId", loader: loadUser, element: <UserPage /> },
                                ],
                            },
                            {
                                path: "libraries",
                                children: [
                                    {
                                        index: true,
                                        loader: loadLibraries,
                                        element: <LibrariesPage />,
                                    },
                                    { path: "new", element: <NewLibraryPage /> },
                                    {
                                        path: ":libraryId",
                                        loader: loadLibrary,
                                        element: <LibraryPage />,
                                    },
                                ],
                            },
                            // Temporary: each section will have its own page.
                            ...DASHBOARD_SECTIONS.filter(
                                (section) => section !== "users" && section !== "libraries",
                            ).map((section) => ({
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
