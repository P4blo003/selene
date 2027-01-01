// ==============================
// IMPORTS
// ==============================

// External:
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

// Internal:
import { DashboardMenu } from "./DashboardMenu.tsx";
import styles from "./DashboardLayout.module.css";

// ==============================
// LAYOUT
// ==============================

/** Pages to manage the server, only for administrators. */
export function DashboardLayout() {
    const { t } = useTranslation();

    return (
        <div className={styles.layout}>
            <div className={styles.sidebar}>
                <p className={styles.title}>{t("dashboard.title")}</p>
                <DashboardMenu />
            </div>

            <div>
                <Outlet />
            </div>
        </div>
    );
}
