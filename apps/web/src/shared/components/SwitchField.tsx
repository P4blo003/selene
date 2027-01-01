// ==============================
// IMPORTS
// ==============================

// External:
import { useId, type ComponentProps } from "react";

// Internal:
import styles from "./SwitchField.module.css";

// ==============================
// TYPES
// ==============================

interface SwitchFieldProps extends Omit<
    ComponentProps<"input">,
    "id" | "className" | "type" | "role"
> {
    label: string;
    hint?: string;
}

// ==============================
// FIELD
// ==============================

/** Option that is on or off, with its label and help. */
export function SwitchField({ label, hint, ...inputProps }: SwitchFieldProps) {
    const id = useId();
    const hintId = `${id}-hint`;

    return (
        <div className={styles.field}>
            <div className={styles.texts}>
                <label className={styles.label} htmlFor={id}>
                    {label}
                </label>
                {hint && (
                    <p id={hintId} className={styles.hint}>
                        {hint}
                    </p>
                )}
            </div>

            <span className={styles.control}>
                <input
                    {...inputProps}
                    id={id}
                    className={styles.input}
                    type="checkbox"
                    role="switch"
                    aria-describedby={hint ? hintId : undefined}
                />
                <span className={styles.knob} aria-hidden="true" />
            </span>
        </div>
    );
}
