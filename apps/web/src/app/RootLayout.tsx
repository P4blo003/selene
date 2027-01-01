// ==============================
// IMPORTS
// ==============================

// External:
import { useCallback, useState } from "react";
import { Outlet, useRouteLoaderData } from "react-router";
import { useTranslation } from "react-i18next";

// Internal:
import type { CurrentUser } from "../api/generated/selene";
import { HeaderNavigation } from "../features/navigation/HeaderNavigation";
import { UserMenu } from "../features/session/UserMenu";
import { LanguageSelector } from "../shared/components/LanguageSelector";
import { LogoIntro } from "../shared/components/LogoIntro";
import { LogoIntroContext } from "../shared/components/logoIntroContext";
import styles from "./RootLayout.module.css";

// ==============================
// CONSTANTS
// ==============================

/** Route that loads the user of the pages that need a session. */
export const PRIVATE_ROUTE_ID = "private";

const SOURCE_CODE_URL = "https://github.com/P4blo003/selene";

// ==============================
// LAYOUT
// ==============================

/** Header and footer of every page. */
export function RootLayout() {
    const { t } = useTranslation();
    const user = useRouteLoaderData<CurrentUser>(PRIVATE_ROUTE_ID);

    // It lives here because the page below changes while it plays.
    const [isIntroPlaying, setIsIntroPlaying] = useState(false);
    const [isIntroLoading, setIsIntroLoading] = useState(false);

    const playIntro = useCallback((loading: Promise<unknown>) => {
        setIsIntroPlaying(true);
        setIsIntroLoading(true);

        // Also ends if the loading fails, so the window is never covered forever.
        void Promise.allSettled([loading]).then(() => setIsIntroLoading(false));
    }, []);

    return (
        <div className={styles.layout}>
            {isIntroPlaying && (
                <LogoIntro isLoading={isIntroLoading} onFinish={() => setIsIntroPlaying(false)} />
            )}

            <header className={styles.header}>
                {user ? <HeaderNavigation /> : <span className={styles.name}>Selene</span>}
                <div className={styles.actions}>
                    {user ? <UserMenu user={user} /> : <LanguageSelector />}
                </div>
            </header>

            <main className={styles.main}>
                <LogoIntroContext value={playIntro}>
                    <Outlet />
                </LogoIntroContext>
            </main>

            <footer className={styles.footer}>
                <span>{t("footer.license")}</span>
                <a href={SOURCE_CODE_URL}>{t("footer.sourceCode")}</a>
            </footer>
        </div>
    );
}
