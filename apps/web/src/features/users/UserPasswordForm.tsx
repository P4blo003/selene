// ==============================
// IMPORTS
// ==============================

// External:
import { useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { PASSWORD_MIN_LENGTH, validateNewPassword } from "../../shared/accountValidation.ts";
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { PasswordField } from "../../shared/components/PasswordField.tsx";
import type { UserSubmitError } from "./usersApi.ts";
import styles from "./UserForm.module.css";

// ==============================
// TYPES
// ==============================

interface UserPasswordFormProps {
    /** Whether it asks for the password in use. */
    needsCurrentPassword: boolean;
    /** Changes the password. Returns the error, or null if it was changed. */
    onSubmit: (newPassword: string, currentPassword: string) => Promise<UserSubmitError | null>;
}

// ==============================
// FORM
// ==============================

/** Changes the password of a user. */
export function UserPasswordForm({ needsCurrentPassword, onSubmit }: UserPasswordFormProps) {
    const { t } = useTranslation();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [wasSubmitted, setWasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [wasSaved, setWasSaved] = useState(false);
    const [submitError, setSubmitError] = useState<UserSubmitError | null>(null);

    const currentPasswordRef = useRef<HTMLInputElement>(null);
    const newPasswordRef = useRef<HTMLInputElement>(null);

    const isCurrentPasswordMissing = needsCurrentPassword && currentPassword.length === 0;
    const newPasswordError = validateNewPassword(newPassword);

    function clearResult() {
        setSubmitError(null);
        setWasSaved(false);
    }

    function getCurrentPasswordMessage() {
        if (submitError === "wrongPassword") {
            return t("users.errors.wrongPassword");
        }

        return wasSubmitted && isCurrentPasswordMissing
            ? t("users.errors.currentPasswordRequired")
            : undefined;
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        clearResult();

        // The focus goes to the first invalid field, in visual order.
        if (isCurrentPasswordMissing) {
            currentPasswordRef.current?.focus();
            return;
        }

        if (newPasswordError) {
            newPasswordRef.current?.focus();
            return;
        }

        setIsSubmitting(true);

        const error = await onSubmit(newPassword, currentPassword);

        setSubmitError(error);
        setIsSubmitting(false);

        if (error === "wrongPassword") {
            currentPasswordRef.current?.focus();
        }

        if (!error) {
            setWasSaved(true);
            // The empty fields are not a mistake.
            setWasSubmitted(false);
            setCurrentPassword("");
            setNewPassword("");
        }
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            {needsCurrentPassword && (
                <PasswordField
                    ref={currentPasswordRef}
                    label={t("users.currentPassword")}
                    error={getCurrentPasswordMessage()}
                    name="currentPassword"
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(event) => {
                        setCurrentPassword(event.target.value);
                        clearResult();
                    }}
                />
            )}

            <PasswordField
                ref={newPasswordRef}
                label={t("users.newPassword")}
                hint={t("account.passwordHint", { min: PASSWORD_MIN_LENGTH })}
                error={
                    wasSubmitted && newPasswordError
                        ? t(`account.errors.${newPasswordError}`, { min: PASSWORD_MIN_LENGTH })
                        : undefined
                }
                name="newPassword"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(event) => {
                    setNewPassword(event.target.value);
                    clearResult();
                }}
            />

            {submitError && submitError !== "wrongPassword" && (
                <Alert variant="danger">{t(`users.errors.${submitError}`)}</Alert>
            )}
            {wasSaved && <Alert variant="success">{t("users.passwordChanged")}</Alert>}

            <Button type="submit" variant="secondary" aria-disabled={isSubmitting}>
                {isSubmitting ? t("users.saving") : t("users.changePassword")}
            </Button>
        </form>
    );
}
