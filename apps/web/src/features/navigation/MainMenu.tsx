// ==============================
// IMPORTS
// ==============================

// External:
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router";

// Internal:
import { useWhipMarker } from "../../shared/whip/useWhipMarker.ts";
import styles from "./MainMenu.module.css";

// ==============================
// CONSTANTS
// ==============================

const ITEMS = [
    { path: "/", name: "home" },
    { path: "/search", name: "search" },
    { path: "/series", name: "series" },
    { path: "/movies", name: "movies" },
] as const;

// ==============================
// MENU
// ==============================

/** Main sections of Selene. A panel marks the active one and moves like a whip to the next. */
export function MainMenu() {
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const listRef = useRef<HTMLUListElement>(null);
    const strokeRef = useRef<SVGPathElement>(null);

    // Pages inside a section, such as a series, also belong to it.
    const activeIndex = ITEMS.findIndex(({ path }) =>
        path === "/" ? pathname === "/" : `${pathname}/`.startsWith(`${path}/`),
    );

    useWhipMarker(listRef, strokeRef, activeIndex);

    return (
        <nav className={styles.menu} aria-label={t("menu.label")}>
            <svg className={styles.panel} aria-hidden="true">
                <path ref={strokeRef} className={styles.stroke} />
            </svg>
            <ul ref={listRef} className={styles.list}>
                {ITEMS.map(({ path, name }) => (
                    <li key={path}>
                        <NavLink
                            to={path}
                            end={path === "/"}
                            className={styles.link}
                            data-whip-item
                        >
                            {t(`menu.${name}`)}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
