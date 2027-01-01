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

export type AlertVariant = "danger" | "success";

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
        <div
            className={`${styles.alert} ${styles[variant]}`}
            // An error interrupts what the screen reader is saying; good news can wait.
            role={variant === "danger" ? "alert" : "status"}
        >
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path
                    d={variant === "danger" ? "M12 7.5v5M12 16.5v.01" : "M8 12.5l2.8 2.8L16 9.5"}
                />
            </svg>
            <div className={styles.content}>{children}</div>
        </div>
    );
}
