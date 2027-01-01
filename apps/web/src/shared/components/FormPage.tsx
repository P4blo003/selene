// ==============================
// IMPORTS
// ==============================

// External:
import type { ReactNode } from "react";

// Internal:
import styles from "./FormPage.module.css";

// ==============================
// TYPES
// ==============================

interface FormPageProps {
    title: string;
    description: string;
    /** Form of the page. */
    children: ReactNode;
}

// ==============================
// PAGE
// ==============================

/** Page with a title, a description and a single form. */
export function FormPage({ title, description, children }: FormPageProps) {
    return (
        <div className={styles.page}>
            <div className={styles.introduction}>
                <h1 className={styles.title}>{title}</h1>
                <p className={styles.description}>{description}</p>
            </div>

            {children}
        </div>
    );
}
