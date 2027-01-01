// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";

// Internal:
import type { DashboardSection } from "../dashboard/sections.ts";
import styles from "./SectionPage.module.css";

// ==============================
// TYPES
// ==============================

interface SectionPageProps {
    /** Key of "sections" in the translations. */
    section: "home" | "series" | "movies" | Exclude<DashboardSection, "users" | "libraries">;
}

// ==============================
// PAGE
// ==============================

/** Empty section. Temporary: each one will have its own page when there are libraries. */
export function SectionPage({ section }: SectionPageProps) {
    const { t } = useTranslation();

    return (
        <div className={styles.page}>
            <h1 className={styles.title}>{t(`sections.${section}.title`)}</h1>
            <p className={styles.description}>{t(`sections.${section}.empty`)}</p>
        </div>
    );
}
