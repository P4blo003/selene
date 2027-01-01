// ==============================
// CONSTANTS
// ==============================

// Same limits as the server, which always has the last word.
export const USERNAME_MAX_LENGTH = 100;
export const PASSWORD_MIN_LENGTH = 12;

// ==============================
// TYPES
// ==============================

/** Each code is a key of "account.errors" in the translations. */
export type UsernameErrorCode = "usernameRequired" | "usernameTooLong";
export type PasswordErrorCode = "passwordTooShort";

// ==============================
// FUNCTIONS
// ==============================

/** Checks a username. Returns the error, or undefined if it is valid. */
export function validateUsername(username: string): UsernameErrorCode | undefined {
    const { length } = username.trim();

    if (length === 0) {
        return "usernameRequired";
    }

    return length > USERNAME_MAX_LENGTH ? "usernameTooLong" : undefined;
}

/** Checks a new password. Returns the error, or undefined if it is valid. */
export function validateNewPassword(password: string): PasswordErrorCode | undefined {
    return password.length < PASSWORD_MIN_LENGTH ? "passwordTooShort" : undefined;
}
