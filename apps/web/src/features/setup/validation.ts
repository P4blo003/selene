// ==============================
// CONSTANTS
// ==============================

// Same limits as the server, which always has the last word.
export const USERNAME_MAX_LENGTH = 100;
export const PASSWORD_MIN_LENGTH = 12;

// ==============================
// TYPES
// ==============================

export interface SetupValues {
    username: string;
    password: string;
    passwordConfirmation: string;
}

/** Each code is a key of "setup.errors" in the translations. */
export type SetupErrorCode =
    "usernameRequired" | "usernameTooLong" | "passwordTooShort" | "passwordMismatch";

/** Error of each invalid field. Empty when everything is valid. */
export type SetupErrors = Partial<Record<keyof SetupValues, SetupErrorCode>>;

// ==============================
// FUNCTIONS
// ==============================

/** Checks the data of the first administrator (UC-01, flows 4a and 4b). */
export function validateSetup(values: SetupValues): SetupErrors {
    const errors: SetupErrors = {};
    const username = values.username.trim();

    if (username.length === 0) {
        errors.username = "usernameRequired";
    } else if (username.length > USERNAME_MAX_LENGTH) {
        errors.username = "usernameTooLong";
    }

    if (values.password.length < PASSWORD_MIN_LENGTH) {
        errors.password = "passwordTooShort";
    }

    if (values.passwordConfirmation !== values.password) {
        errors.passwordConfirmation = "passwordMismatch";
    }

    return errors;
}
