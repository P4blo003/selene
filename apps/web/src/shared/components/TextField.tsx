// ==============================
// IMPORTS
// ==============================

// External:
import { useId, type ComponentProps, type ReactNode } from "react";

// Internal:
import styles from "./TextField.module.css";

// ==============================
// TYPES
// ==============================

export interface TextFieldProps extends Omit<ComponentProps<"input">, "id" | "className"> {
    label: string;
    /** Help shown while there is no error, which takes its place. */
    hint?: string;
    /** Why the value is not valid. */
    error?: string;
    /** Control shown inside the field, at the end. */
    action?: ReactNode;
}

// ==============================
// FIELD
// ==============================

/** Text input with its label, help and error. */
export function TextField({ label, hint, error, action, ...inputProps }: TextFieldProps) {
    const id = useId();
    const messageId = `${id}-message`;

    const message = error ?? hint;

    return (
        <div className={styles.field}>
            <label className={styles.label} htmlFor={id}>
                {label}
            </label>

            <div className={styles.control}>
                <input
                    {...inputProps}
                    id={id}
                    className={styles.input}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={message ? messageId : undefined}
                />
                {action}
            </div>

            {message && (
                <p id={messageId} className={error ? styles.error : styles.hint}>
                    {message}
                </p>
            )}
        </div>
    );
}
