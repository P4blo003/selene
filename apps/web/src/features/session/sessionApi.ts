// ==============================
// IMPORTS
// ==============================

// Internal:
import { getCurrentUser, signIn, signOut, type CurrentUser } from "../../api/generated/selene.ts";
import { getDeviceName } from "../../shared/deviceName.ts";

// ==============================
// TYPES
// ==============================

export interface Credentials {
    username: string;
    password: string;
}

/** Each code is a key of "login.errors" in the translations. */
export type LoginSubmitError = "invalidCredentials" | "tooManyAttempts" | "unavailable";

// ==============================
// FUNCTIONS
// ==============================

/** Gets the user who is signed in, or null if there is none or the server does not answer. */
export async function fetchCurrentUser(): Promise<CurrentUser | null> {
    try {
        const response = await getCurrentUser();

        return response.status === 200 ? response.data : null;
    } catch {
        return null;
    }
}

/** Signs in on this browser. Returns the error, or null if the session was created. */
export async function submitLogin(credentials: Credentials): Promise<LoginSubmitError | null> {
    try {
        const response = await signIn({ ...credentials, deviceName: getDeviceName() });

        switch (response.status) {
            case 200:
                return null;
            case 401:
                return "invalidCredentials";
            case 429:
                return "tooManyAttempts";
            default:
                return "unavailable";
        }
    } catch {
        return "unavailable";
    }
}

/** Ends the session. Returns whether there is no longer a session in this browser. */
export async function submitLogout(): Promise<boolean> {
    try {
        const response = await signOut();

        // 401: the session had already ended.
        return response.status === 204 || response.status === 401;
    } catch {
        return false;
    }
}
