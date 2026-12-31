// ==============================
// IMPORTS
// ==============================

// External
import { Outlet } from "react-router";
import { useTranslation } from "react-i18next";

// Internal:
import { LanguageSelector } from "../shared/components/LanguageSelector";
import styles from "./RootLayout.module.css";

// ==============================
// CONSTANTS
// ==============================

const SOURCE_CODE_URL = "https://github.com/P4blo003/selene";

// ==============================
// LAYOUT
// ==============================

export function RootLayout() {
    const { t } = useTranslation();

    return (
        <div className={styles.layout}>
            <header className={styles.header}>
                <span>Selene</span>
                <div className={styles.actions}>
                    <LanguageSelector />
                </div>
            </header>

            <main className={styles.main}>
                <Outlet />
            </main>

            <footer className={styles.footer}>
                <span>{t("footer.license")}</span>
                <a href={SOURCE_CODE_URL}>{t("footer.sourceCode")}</a>
            </footer>
        </div>
    );
}
