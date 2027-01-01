// ==============================
// IMPORTS
// ==============================

// External:
import { useCallback, useState } from "react";
import { Outlet, ScrollRestoration, useLocation, type Location } from "react-router";
import { useTranslation } from "react-i18next";

// Internal:
import { HeaderNavigation } from "../features/navigation/HeaderNavigation";
import { isManagementPath } from "../features/navigation/managementPath";
import { useCurrentUser } from "../features/session/useCurrentUser";
import { UserMenu } from "../features/session/UserMenu";
import { LanguageSelector } from "../shared/components/LanguageSelector";
import { LogoIntro } from "../shared/components/LogoIntro";
import { LogoIntroContext } from "../shared/components/logoIntroContext";
import styles from "./RootLayout.module.css";

// ==============================
// CONSTANTS
// ==============================

const SOURCE_CODE_URL = "https://github.com/P4blo003/selene";

// ==============================
// FUNCTIONS
// ==============================

/** Gets the name to save the scroll of a page. */
function getScrollKey({ key, pathname }: Location): string {
    // Every page opened from the address bar has the same key.
    return key === "default" ? pathname : key;
}

// ==============================
// LAYOUT
// ==============================

/** Header and footer of every page. */
export function RootLayout() {
    const { t } = useTranslation();
    const user = useCurrentUser();
    const { pathname } = useLocation();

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
            {/* New pages open at the top, and going back returns to the same place. */}
            <ScrollRestoration getKey={getScrollKey} />

            {isIntroPlaying && (
                <LogoIntro isLoading={isIntroLoading} onFinish={() => setIsIntroPlaying(false)} />
            )}

            <header className={styles.header} data-fixed={isManagementPath(pathname) || undefined}>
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
