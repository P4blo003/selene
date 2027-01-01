// ==============================
// IMPORTS
// ==============================

// External:
import { redirect, type LoaderFunctionArgs } from "react-router";

// Internal:
import {
    changeOwnPassword,
    createUser,
    deleteUser,
    getUser,
    getUsers,
    resetUserPassword,
    updateUser,
    type CreateUserRequest,
    type UpdateUserRequest,
    type User,
    type UserProblemDetailsCode,
} from "../../api/generated/selene.ts";
import { USERS_PATH } from "./paths.ts";

// ==============================
// TYPES
// ==============================

/** Each code is a key of "users.errors" in the translations. */
export type UserSubmitError =
    | UserProblemDetailsCode
    | "notAllowed"
    | "notFound"
    | "tooManyAttempts"
    | "unavailable"
    | "wrongPassword";

/** Part of the responses that every operation has. */
interface Response {
    status: number;
    data: unknown;
}

// ==============================
// LOADERS
// ==============================

/** Gets every user, or null if the server does not answer. */
export async function loadUsers(): Promise<User[] | null> {
    try {
        const response = await getUsers();

        return response.status === 200 ? response.data : null;
    } catch {
        return null;
    }
}

/** Gets the user of the address. Without it, goes to the list, which explains the problem. */
export async function loadUser({ params }: LoaderFunctionArgs) {
    try {
        const response = await getUser(params.userId!);

        return response.status === 200 ? response.data : redirect(USERS_PATH);
    } catch {
        return redirect(USERS_PATH);
    }
}

// ==============================
// FUNCTIONS
// ==============================

/** Sends a change. Returns the error, or null if it was made. */
async function submit(request: Promise<Response>): Promise<UserSubmitError | null> {
    try {
        const { status, data } = await request;

        switch (status) {
            case 200:
            case 201:
            case 204:
                return null;
            case 401:
            case 403:
                return "notAllowed";
            case 404:
                return "notFound";
            case 409:
                return (data as { code: UserProblemDetailsCode }).code;
            case 429:
                return "tooManyAttempts";
            default:
                return "unavailable";
        }
    } catch {
        return "unavailable";
    }
}

export function submitNewUser(user: CreateUserRequest): Promise<UserSubmitError | null> {
    return submit(createUser(user));
}

export function submitUser(id: string, user: UpdateUserRequest): Promise<UserSubmitError | null> {
    return submit(updateUser(id, user));
}

/** Sets the password of another user, which ends their sessions. */
export function submitPasswordReset(id: string, password: string): Promise<UserSubmitError | null> {
    return submit(resetUserPassword(id, { password }));
}

/** Changes the password of the current user, which ends their sessions on other devices. */
export async function submitOwnPassword(
    currentPassword: string,
    newPassword: string,
): Promise<UserSubmitError | null> {
    const request = changeOwnPassword({ currentPassword, newPassword });
    const error = await submit(request);

    // Any user can change their own password, so 403 only means that the current one is wrong.
    return error === "notAllowed" && (await request).status === 403 ? "wrongPassword" : error;
}

export function submitUserDeletion(id: string): Promise<UserSubmitError | null> {
    return submit(deleteUser(id));
}
