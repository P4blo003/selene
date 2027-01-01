// ==============================
// IMPORTS
// ==============================

// External:
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

// Internal:
import { USERS_PATH } from "./paths.ts";
import styles from "./UserPageLayout.module.css";

// ==============================
// TYPES
// ==============================

interface UserPageLayoutProps {
    title: string;
    children: ReactNode;
}

interface UserPageSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
}

// ==============================
// LAYOUT
// ==============================

/** Page of one user, with a link to go back to the list. */
export function UserPageLayout({ title, children }: UserPageLayoutProps) {
    const { t } = useTranslation();

    return (
        <div className={styles.page}>
            <div>
                <Link to={USERS_PATH} className={styles.back}>
                    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M15 6l-6 6 6 6" />
                    </svg>
                    {t("sections.users.title")}
                </Link>
                <h1 className={styles.title}>{title}</h1>
            </div>

            {children}
        </div>
    );
}

/** Part of the page that is saved on its own. */
export function UserPageSection({ title, description, children }: UserPageSectionProps) {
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
