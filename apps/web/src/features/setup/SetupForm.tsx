// ==============================
// IMPORTS
// ==============================

// External:
import { useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Button } from "../../shared/components/Button.tsx";
import { PasswordField } from "../../shared/components/PasswordField.tsx";
import { TextField } from "../../shared/components/TextField.tsx";
import {
    PASSWORD_MIN_LENGTH,
    USERNAME_MAX_LENGTH,
    validateSetup,
    type SetupErrorCode,
    type SetupValues,
} from "./validation.ts";
import styles from "./SetupForm.module.css";

// ==============================
// TYPES
// ==============================

export interface AdministratorCredentials {
    username: string;
    password: string;
}

interface SetupFormProps {
    /** Creates the administrator. Rejects when it is not possible. */
    onSubmit: (credentials: AdministratorCredentials) => Promise<void>;
}

// ==============================
// FORM
// ==============================

/** Asks for the username and password of the first administrator. */
export function SetupForm({ onSubmit }: SetupFormProps) {
    const { t } = useTranslation();

    const [values, setValues] = useState<SetupValues>({
        username: "",
        password: "",
        passwordConfirmation: "",
    });
    const [wasSubmitted, setWasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);

    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const passwordConfirmationRef = useRef<HTMLInputElement>(null);

    // Nobody sees an error before the first attempt. After it, each
    // error disappears as soon as the field is fixed.
    const errors = wasSubmitted ? validateSetup(values) : {};

    function setValue(field: keyof SetupValues, value: string) {
        setValues((current) => ({ ...current, [field]: value }));
        setHasFailed(false);
    }

    function getErrorMessage(code: SetupErrorCode | undefined) {
        return (
            code &&
            t(`setup.errors.${code}`, { max: USERNAME_MAX_LENGTH, min: PASSWORD_MIN_LENGTH })
        );
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        setHasFailed(false);

        const submitErrors = validateSetup(values);

        // The focus goes to the first invalid field, in visual order.
        if (submitErrors.username) {
            usernameRef.current?.focus();
            return;
        }

        if (submitErrors.password) {
            passwordRef.current?.focus();
            return;
        }

        if (submitErrors.passwordConfirmation) {
            passwordConfirmationRef.current?.focus();
            return;
        }

        setIsSubmitting(true);

        try {
            await onSubmit({ username: values.username.trim(), password: values.password });
        } catch {
            setHasFailed(true);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <TextField
                ref={usernameRef}
                label={t("setup.username")}
                error={getErrorMessage(errors.username)}
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={values.username}
                onChange={(event) => setValue("username", event.target.value)}
            />

            <PasswordField
                ref={passwordRef}
                label={t("setup.password")}
                hint={t("setup.passwordHint", { min: PASSWORD_MIN_LENGTH })}
                error={getErrorMessage(errors.password)}
                name="password"
                autoComplete="new-password"
                required
                value={values.password}
                onChange={(event) => setValue("password", event.target.value)}
            />

            <PasswordField
                ref={passwordConfirmationRef}
                label={t("setup.passwordConfirmation")}
                error={getErrorMessage(errors.passwordConfirmation)}
                name="passwordConfirmation"
                autoComplete="new-password"
                required
                value={values.passwordConfirmation}
                onChange={(event) => setValue("passwordConfirmation", event.target.value)}
            />

            {hasFailed && (
                <p className={styles.failure} role="alert">
                    {t("setup.errors.unavailable")}
                </p>
            )}

            <Button type="submit" aria-disabled={isSubmitting}>
                {isSubmitting ? t("setup.submitting") : t("setup.submit")}
            </Button>
        </form>
    );
}
