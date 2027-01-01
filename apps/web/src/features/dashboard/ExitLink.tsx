// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

// Internal:
import styles from "./ExitLink.module.css";

// ==============================
// LINK
// ==============================

/** Leaves the dashboard or the account. It takes the place of the main menu. */
export function ExitLink() {
    const { t } = useTranslation();

    return (
        <Link to="/" className={styles.link}>
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
            </svg>
            {t("dashboard.exit")}
        </Link>
    );
}
