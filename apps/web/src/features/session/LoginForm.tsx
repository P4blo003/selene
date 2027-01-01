// ==============================
// IMPORTS
// ==============================

// External:
import { useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { PasswordField } from "../../shared/components/PasswordField.tsx";
import { TextField } from "../../shared/components/TextField.tsx";
import type { Credentials, LoginSubmitError } from "./sessionApi.ts";
import styles from "./LoginForm.module.css";

// ==============================
// TYPES
// ==============================

interface LoginFormProps {
    /** Signs in. Returns the error, or null if the session was created. */
    onSubmit: (credentials: Credentials) => Promise<LoginSubmitError | null>;
}

// ==============================
// FORM
// ==============================

/** Asks for the username and the password. */
export function LoginForm({ onSubmit }: LoginFormProps) {
    const { t } = useTranslation();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [wasSubmitted, setWasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<LoginSubmitError | null>(null);

    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    const isUsernameMissing = username.trim().length === 0;
    const isPasswordMissing = password.length === 0;

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        setSubmitError(null);

        // The focus goes to the first empty field, in visual order.
        if (isUsernameMissing) {
            usernameRef.current?.focus();
            return;
        }

        if (isPasswordMissing) {
            passwordRef.current?.focus();
            return;
        }

        setIsSubmitting(true);

        const error = await onSubmit({ username: username.trim(), password });

        setSubmitError(error);
        setIsSubmitting(false);

        if (error === "invalidCredentials") {
            // Ready to type it again, without an extra error for the empty field.
            setPassword("");
            setWasSubmitted(false);
            passwordRef.current?.focus();
        }
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <TextField
                ref={usernameRef}
                label={t("login.username")}
                error={
                    wasSubmitted && isUsernameMissing
                        ? t("login.errors.usernameRequired")
                        : undefined
                }
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
            />

            <PasswordField
                ref={passwordRef}
                label={t("login.password")}
                error={
                    wasSubmitted && isPasswordMissing
                        ? t("login.errors.passwordRequired")
                        : undefined
                }
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
            />

            {submitError && <Alert variant="danger">{t(`login.errors.${submitError}`)}</Alert>}

            <Button type="submit" aria-disabled={isSubmitting}>
                {isSubmitting ? t("login.submitting") : t("login.submit")}
            </Button>
        </form>
    );
}
