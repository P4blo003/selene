// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";

// Internal:
import { SetupForm } from "./SetupForm.tsx";
import styles from "./SetupPage.module.css";

// ==============================
// FUNCTIONS
// ==============================

// Temporary: the API does not exist yet, so the form always fails.
async function createAdministrator(): Promise<void> {
    throw new Error("The setup API is not available yet.");
}

// ==============================
// PAGE
// ==============================

/** Initial setup, where the first administrator is created (UC-01). */
export function SetupPage() {
    const { t } = useTranslation();

    return (
        <div className={styles.page}>
            <div className={styles.introduction}>
                <h1 className={styles.title}>{t("setup.title")}</h1>
                <p className={styles.description}>{t("setup.description")}</p>
            </div>

            <SetupForm onSubmit={createAdministrator} />
        </div>
    );
}
