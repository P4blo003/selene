// ==============================
// IMPORTS
// ==============================

// External:
import { useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import type { User } from "../../api/generated/selene.ts";
import {
    PASSWORD_MIN_LENGTH,
    USERNAME_MAX_LENGTH,
    validateNewPassword,
    validateUsername,
} from "../../shared/accountValidation.ts";
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { PasswordField } from "../../shared/components/PasswordField.tsx";
import { SwitchField } from "../../shared/components/SwitchField.tsx";
import { TextField } from "../../shared/components/TextField.tsx";
import type { UserSubmitError } from "./usersApi.ts";
import styles from "./UserForm.module.css";

// ==============================
// TYPES
// ==============================

export interface UserValues {
    username: string;
    /** Only used in a new user. */
    password: string;
    isAdministrator: boolean;
    isDisabled: boolean;
    canViewAdult: boolean;
}

interface UserFormProps {
    /** User to change. Without it, the form is for a new one and asks for the password. */
    user?: User;
    /** Whether it is the current user, who cannot lose the access by mistake. */
    isOwnAccount?: boolean;
    /** Saves the user. Returns the error, or null if it was saved. */
    onSubmit: (values: UserValues) => Promise<UserSubmitError | null>;
}

// ==============================
// FORM
// ==============================

/** Name and permissions of a user. */
export function UserForm({ user, isOwnAccount = false, onSubmit }: UserFormProps) {
    const { t } = useTranslation();

    const [values, setValues] = useState<UserValues>({
        username: user?.username ?? "",
        password: "",
        isAdministrator: user?.isAdministrator ?? false,
        isDisabled: user?.isDisabled ?? false,
        canViewAdult: user?.canViewAdult ?? false,
    });
    const [wasSubmitted, setWasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [wasSaved, setWasSaved] = useState(false);
    const [submitError, setSubmitError] = useState<UserSubmitError | null>(null);

    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    const usernameError = validateUsername(values.username);
    const passwordError = user ? undefined : validateNewPassword(values.password);

    function setValue<Field extends keyof UserValues>(field: Field, value: UserValues[Field]) {
        setValues((current) => ({ ...current, [field]: value }));
        setSubmitError(null);
        setWasSaved(false);
    }

    function getUsernameMessage() {
        if (submitError === "usernameTaken") {
            return t("users.errors.usernameTaken");
        }

        return wasSubmitted && usernameError
            ? t(`account.errors.${usernameError}`, { max: USERNAME_MAX_LENGTH })
            : undefined;
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        setWasSaved(false);
        setSubmitError(null);

        // The focus goes to the first invalid field, in visual order.
        if (usernameError) {
            usernameRef.current?.focus();
            return;
        }

        if (passwordError) {
            passwordRef.current?.focus();
            return;
        }

        setIsSubmitting(true);

        const error = await onSubmit({ ...values, username: values.username.trim() });

        setSubmitError(error);
        setWasSaved(!error);
        setIsSubmitting(false);

        if (error === "usernameTaken") {
            usernameRef.current?.focus();
        }
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <TextField
                ref={usernameRef}
                label={t("account.username")}
                error={getUsernameMessage()}
                name="username"
                // The browser must not fill in the account of the administrator.
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={values.username}
                onChange={(event) => setValue("username", event.target.value)}
            />

            {!user && (
                <PasswordField
                    ref={passwordRef}
                    label={t("account.password")}
                    hint={t("account.passwordHint", { min: PASSWORD_MIN_LENGTH })}
                    error={
                        wasSubmitted && passwordError
                            ? t(`account.errors.${passwordError}`, { min: PASSWORD_MIN_LENGTH })
                            : undefined
                    }
                    name="password"
                    autoComplete="new-password"
                    required
                    value={values.password}
                    onChange={(event) => setValue("password", event.target.value)}
                />
            )}

            <SwitchField
                label={t("userMenu.administrator")}
                hint={t(isOwnAccount ? "users.ownAdministratorHint" : "users.administratorHint")}
                name="isAdministrator"
                disabled={isOwnAccount}
                checked={values.isAdministrator}
                onChange={(event) => setValue("isAdministrator", event.target.checked)}
            />

            <SwitchField
                label={t("users.canViewAdult")}
                hint={t("users.canViewAdultHint")}
                name="canViewAdult"
                checked={values.canViewAdult}
                onChange={(event) => setValue("canViewAdult", event.target.checked)}
            />

            {user && !isOwnAccount && (
                <SwitchField
                    label={t("users.enabled")}
                    hint={t("users.enabledHint")}
                    name="isEnabled"
                    checked={!values.isDisabled}
                    onChange={(event) => setValue("isDisabled", !event.target.checked)}
                />
            )}

            {submitError && submitError !== "usernameTaken" && (
                <Alert variant="danger">{t(`users.errors.${submitError}`)}</Alert>
            )}
            {user && wasSaved && <Alert variant="success">{t("actions.saved")}</Alert>}

            <Button type="submit" aria-disabled={isSubmitting}>
                {isSubmitting ? t("actions.saving") : t(user ? "actions.save" : "users.create")}
            </Button>
        </form>
    );
}
