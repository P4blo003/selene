// ==============================
// IMPORTS
// ==============================

// External:
import { redirect } from "react-router";

// Internal:
import { fetchCurrentUser } from "../features/session/sessionApi.ts";
import { fetchIsSetupPending } from "../features/setup/setupApi.ts";

// ==============================
// LOADERS
// ==============================

/** Gets the user of the private pages. Without a session, goes to sign in. */
export async function loadPrivatePages() {
    const user = await fetchCurrentUser();

    return user ?? redirect("/login");
}

/** Opens the dashboard only to administrators. The server also checks it in every request. */
export async function loadDashboard() {
    const user = await fetchCurrentUser();

    // Without a session, the loader of the private pages already goes to sign in.
    return user && !user.isAdministrator ? redirect("/") : null;
}

/** Opens the page to sign in, unless the setup is pending or there is already a session. */
export async function loadLoginPage() {
    if (await fetchIsSetupPending()) {
        return redirect("/setup");
    }

    return (await fetchCurrentUser()) ? redirect("/") : null;
}

/** Opens the setup only while it is pending. */
export async function loadSetupPage() {
    return (await fetchIsSetupPending()) ? null : redirect("/");
}
