// ==============================
// IMPORTS
// ==============================

// External:
import type { ReactNode } from "react";

// Internal:
import styles from "./Alert.module.css";

// ==============================
// TYPES
// ==============================

export type AlertVariant = "danger";

interface AlertProps {
    variant: AlertVariant;
    children: ReactNode;
}

// ==============================
// ALERT
// ==============================

/** Message about a form or section, announced by screen readers when it appears. */
export function Alert({ variant, children }: AlertProps) {
    return (
        <div className={`${styles.alert} ${styles[variant]}`} role="alert">
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5M12 16.5v.01" />
            </svg>
            <div className={styles.content}>{children}</div>
        </div>
    );
}
