// ==============================
// IMPORTS
// ==============================

// Internal:
import {
    createAdministrator,
    getSetupStatus,
    type CreateAdministratorRequest,
} from "../../api/generated/selene.ts";

// ==============================
// TYPES
// ==============================

/** Each code is a key of "setup.errors" in the translations. */
export type SetupSubmitError = "alreadyCompleted" | "unavailable";

// ==============================
// FUNCTIONS
// ==============================

/** Checks whether the first administrator has to be created. */
export async function fetchIsSetupPending(): Promise<boolean> {
    try {
        const response = await getSetupStatus();

        // The server can also answer with errors outside the contract.
        return response.status === 200 && !response.data.isCompleted;
    } catch {
        // Without a server, the login is shown and explains the problem when it is sent.
        return false;
    }
}

/** Creates the first administrator. Returns the error, or null if it was created. */
export async function submitSetup(
    administrator: CreateAdministratorRequest,
): Promise<SetupSubmitError | null> {
    try {
        const response = await createAdministrator(administrator);

        switch (response.status) {
            case 201:
                return null;
            case 409:
                return "alreadyCompleted";
            default:
                return "unavailable";
        }
    } catch {
        return "unavailable";
    }
}
