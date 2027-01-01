// ==============================
// IMPORTS
// ==============================

// External:
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router";

// Internal:
import { useWhipMarker } from "../../shared/whip/useWhipMarker.ts";
import { WhipMarker } from "../../shared/whip/WhipMarker.tsx";
import { DASHBOARD_PATH, DASHBOARD_SECTIONS, type DashboardSection } from "./sections.ts";
import styles from "./DashboardMenu.module.css";

// ==============================
// CONSTANTS
// ==============================

const ICONS: Record<DashboardSection, ReactNode> = {
    users: (
        <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.4a6.5 6.5 0 0 1 3 5.6" />
        </>
    ),
    libraries: <path d="M4 4v16M9 4v16M13.5 4.8l4.6 15.2M4 4h5M4 20h5" />,
    sessions: (
        <>
            <rect x="2.5" y="4" width="14" height="10.5" rx="2" />
            <path d="M6.5 19h6M9.5 14.5V19" />
            <rect x="16" y="10" width="5.5" height="10" rx="1.5" />
        </>
    ),
    settings: (
        <>
            <path d="M4 7h8M18 7h2M4 17h2M12 17h8" />
            <circle cx="15" cy="7" r="2.5" />
            <circle cx="9" cy="17" r="2.5" />
        </>
    ),
};

// ==============================
// MENU
// ==============================

/** Sections of the dashboard: a column, or a row if the window is narrow. */
export function DashboardMenu() {
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const navRef = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const markerRef = useRef<SVGPathElement>(null);

    // Pages inside a section, such as a user, also belong to it.
    const activeIndex = DASHBOARD_SECTIONS.findIndex((section) =>
        `${pathname}/`.startsWith(`${DASHBOARD_PATH}/${section}/`),
    );

    useWhipMarker(listRef, markerRef, activeIndex);

    // In a small window, the active section may be out of the visible part of the menu.
    useEffect(() => {
        const item = listRef.current!.children[activeIndex];
        // Only the box of the menu scrolls: scrollIntoView would also move the page.
        const box = navRef.current!.parentElement!;

        if (item) {
            const itemArea = item.getBoundingClientRect();
            const boxArea = box.getBoundingClientRect();

            box.scrollBy({
                left: itemArea.left + itemArea.width / 2 - boxArea.left - boxArea.width / 2,
                top: itemArea.top + itemArea.height / 2 - boxArea.top - boxArea.height / 2,
            });
        }
    }, [activeIndex]);

    return (
        <nav ref={navRef} className={styles.menu} aria-label={t("dashboard.title")}>
            <WhipMarker pathRef={markerRef} />
            <ul ref={listRef} className={styles.list}>
                {DASHBOARD_SECTIONS.map((section) => (
                    <li key={section}>
                        <NavLink
                            to={`${DASHBOARD_PATH}/${section}`}
                            className={styles.link}
                            data-whip-item
                        >
                            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                                {ICONS[section]}
                            </svg>
                            {t(`sections.${section}.title`)}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
