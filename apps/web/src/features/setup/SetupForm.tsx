// ==============================
// IMPORTS
// ==============================

// External:
import { useRef, useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import type { CreateAdministratorRequest } from "../../api/generated/selene.ts";
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { PasswordField } from "../../shared/components/PasswordField.tsx";
import { TextField } from "../../shared/components/TextField.tsx";
import { PASSWORD_MIN_LENGTH, USERNAME_MAX_LENGTH } from "../../shared/accountValidation.ts";
import type { SetupSubmitError } from "./setupApi.ts";
import { validateSetup, type SetupErrorCode, type SetupValues } from "./validation.ts";
import styles from "./SetupForm.module.css";

// ==============================
// TYPES
// ==============================

interface SetupFormProps {
    /** Creates the administrator. Returns the error, or null if it was created. */
    onSubmit: (administrator: CreateAdministratorRequest) => Promise<SetupSubmitError | null>;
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
    const [submitError, setSubmitError] = useState<SetupSubmitError | null>(null);

    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const passwordConfirmationRef = useRef<HTMLInputElement>(null);

    // Nobody sees an error before the first attempt. After it, each
    // error disappears as soon as the field is fixed.
    const errors = wasSubmitted ? validateSetup(values) : {};

    function setValue(field: keyof SetupValues, value: string) {
        setValues((current) => ({ ...current, [field]: value }));
        setSubmitError(null);
    }

    function getErrorMessage(code: SetupErrorCode | undefined) {
        return (
            code &&
            t(`account.errors.${code}`, { max: USERNAME_MAX_LENGTH, min: PASSWORD_MIN_LENGTH })
        );
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setWasSubmitted(true);
        setSubmitError(null);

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

        setSubmitError(
            await onSubmit({ username: values.username.trim(), password: values.password }),
        );
        setIsSubmitting(false);
    }

    return (
        // noValidate: the messages are ours, translated and accessible.
        <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <TextField
                ref={usernameRef}
                label={t("account.username")}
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
                label={t("account.password")}
                hint={t("account.passwordHint", { min: PASSWORD_MIN_LENGTH })}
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

            {submitError && <Alert variant="danger">{t(`setup.errors.${submitError}`)}</Alert>}

            <Button type="submit" aria-disabled={isSubmitting}>
                {isSubmitting ? t("setup.submitting") : t("setup.submit")}
            </Button>
        </form>
    );
}
