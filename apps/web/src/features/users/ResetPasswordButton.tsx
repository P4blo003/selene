// ==============================
// IMPORTS
// ==============================

// External:
import { useContext, useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { PASSWORD_MIN_LENGTH, validateNewPassword } from "../../shared/accountValidation.ts";
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { DialogActions, DialogButton } from "../../shared/components/DialogButton.tsx";
import { DialogCloseContext } from "../../shared/components/dialogContext.ts";
import { PasswordField } from "../../shared/components/PasswordField.tsx";
import type { UserSubmitError } from "./usersApi.ts";
import styles from "./UserForm.module.css";

// ==============================
// TYPES
// ==============================

interface ResetPasswordButtonProps {
    username: string;
    /** Sets the new password. Returns the error, or null if it was changed. */
    onReset: (password: string) => Promise<UserSubmitError | null>;
}

interface ResetFormProps {
    onReset: ResetPasswordButtonProps["onReset"];
    onSuccess: () => void;
}

// ==============================
// BUTTON
// ==============================

/** Sets a new password for a user who has forgotten theirs. */
export function ResetPasswordButton({ username, onReset }: ResetPasswordButtonProps) {
    const { t } = useTranslation();
    const [wasReset, setWasReset] = useState(false);

    return (
        <>
            {wasReset && <Alert variant="success">{t("users.passwordReset")}</Alert>}

            <DialogButton
                label={t("users.resetPassword")}
                variant="secondary"
                title={t("users.resetPasswordTitle", { username })}
                description={t("users.resetPasswordWarning")}
            >
                <ResetForm onReset={onReset} onSuccess={() => setWasReset(true)} />
            </DialogButton>
        </>
    );
}

function ResetForm({ onReset, onSuccess }: ResetFormProps) {
    const { t } = useTranslation();
    const close = useContext(DialogCloseContext);

    const [password, setPassword] = useState("");
    const [wasSubmitted, setWasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<UserSubmitError | null>(null);

    const passwordRef = useRef<HTMLInputElement>(null);
    const passwordError = validateNewPassword(password);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        setSubmitError(null);

        if (passwordError) {
            passwordRef.current?.focus();
            return;
        }

        setIsSubmitting(true);

        const error = await onReset(password);

        setSubmitError(error);
        setIsSubmitting(false);

        if (!error) {
            onSuccess();
            close();
        }
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <PasswordField
                ref={passwordRef}
                label={t("users.newPassword")}
                hint={t("account.passwordHint", { min: PASSWORD_MIN_LENGTH })}
                error={
                    wasSubmitted && passwordError
                        ? t(`account.errors.${passwordError}`, { min: PASSWORD_MIN_LENGTH })
                        : undefined
                }
                name="newPassword"
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => {
                    setPassword(event.target.value);
                    setSubmitError(null);
                }}
            />

            {submitError && <Alert variant="danger">{t(`users.errors.${submitError}`)}</Alert>}

            <DialogActions>
                <Button type="button" variant="secondary" onClick={close}>
                    {t("actions.cancel")}
                </Button>
                <Button type="submit" aria-disabled={isSubmitting}>
                    {isSubmitting ? t("actions.saving") : t("users.resetPassword")}
                </Button>
            </DialogActions>
        </form>
    );
}
