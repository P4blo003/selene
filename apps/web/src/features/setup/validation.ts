// ==============================
// IMPORTS
// ==============================

// Internal:
import {
    validateNewPassword,
    validateUsername,
    type PasswordErrorCode,
    type UsernameErrorCode,
} from "../../shared/accountValidation.ts";

// ==============================
// TYPES
// ==============================

export interface SetupValues {
    username: string;
    password: string;
    passwordConfirmation: string;
}

/** Each code is a key of "account.errors" in the translations. */
export type SetupErrorCode = UsernameErrorCode | PasswordErrorCode | "passwordMismatch";

/** Error of each invalid field. Empty when everything is valid. */
export type SetupErrors = Partial<Record<keyof SetupValues, SetupErrorCode>>;

// ==============================
// FUNCTIONS
// ==============================

/** Checks the data of the first administrator (UC-01, flows 4a and 4b). */
export function validateSetup(values: SetupValues): SetupErrors {
    return {
        username: validateUsername(values.username),
        password: validateNewPassword(values.password),
        passwordConfirmation:
            values.passwordConfirmation === values.password ? undefined : "passwordMismatch",
    };
}
