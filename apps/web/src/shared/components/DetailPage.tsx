// ==============================
// IMPORTS
// ==============================

// External:
import type { ReactNode } from "react";
import { Link } from "react-router";

// Internal:
import styles from "./DetailPage.module.css";

// ==============================
// TYPES
// ==============================

interface DetailPageProps {
    title: string;
    /** Page with the list, to go back. */
    listPath: string;
    listTitle: string;
    children: ReactNode;
}

interface PageSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
}

// ==============================
// LAYOUT
// ==============================

/** Page of one item of a list, with a link to go back to the list. */
export function DetailPage({ title, listPath, listTitle, children }: DetailPageProps) {
    return (
        <div className={styles.page}>
            <div>
                <Link to={listPath} className={styles.back}>
                    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M15 6l-6 6 6 6" />
                    </svg>
                    {listTitle}
                </Link>
                <h1 className={styles.title}>{title}</h1>
            </div>

            {children}
        </div>
    );
}

/** Part of the page that is saved on its own. */
export function PageSection({ title, description, children }: PageSectionProps) {
    return (
        <section className={styles.section}>
            <div className={styles.introduction}>
                <h2 className={styles.subtitle}>{title}</h2>
                {description && <p className={styles.description}>{description}</p>}
            </div>

            {children}
        </section>
    );
}
