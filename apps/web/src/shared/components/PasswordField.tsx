// ==============================
// IMPORTS
// ==============================

// External:
import { useState } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { TextField, type TextFieldProps } from "./TextField.tsx";
import styles from "./PasswordField.module.css";

// ==============================
// FIELD
// ==============================

/** Password input with a button to show or hide what is typed. */
export function PasswordField(props: Omit<TextFieldProps, "type" | "action">) {
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(false);

    return (
        <TextField
            {...props}
            type={isVisible ? "text" : "password"}
            autoCapitalize="none"
            spellCheck={false}
            action={
                <button
                    type="button"
                    className={styles.toggle}
                    aria-label={isVisible ? t("password.hide") : t("password.show")}
                    onClick={() => setIsVisible(!isVisible)}
                >
                    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                        {isVisible && <path d="M4 4l16 16" />}
                    </svg>
                </button>
            }
        />
    );
}
