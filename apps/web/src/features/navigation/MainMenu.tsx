// ==============================
// IMPORTS
// ==============================

// External:
import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router";

// Internal:
import { getWhipPath, getWhipShape, WHIP_DURATION, type Span, type WhipShape } from "./whip.ts";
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
// FUNCTIONS
// ==============================

function getSpan(link: HTMLElement): Span {
    return { left: link.offsetLeft, right: link.offsetLeft + link.offsetWidth };
}

function getRestingShape(span: Span): WhipShape {
    return { ...span, thickness: 1, amplitude: 0, phase: 0 };
}

// ==============================
// MENU
// ==============================

/** Main sections of Selene. A panel marks the active one and moves like a whip to the next. */
export function MainMenu() {
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const listRef = useRef<HTMLUListElement>(null);
    const strokeRef = useRef<SVGPathElement>(null);
    /** What is drawn now, where the next movement starts even if the last one did not end. */
    const shapeRef = useRef<WhipShape | null>(null);

    // Pages inside a section, such as a series, also belong to it.
    const activeIndex = ITEMS.findIndex(({ path }) =>
        path === "/" ? pathname === "/" : `${pathname}/`.startsWith(`${path}/`),
    );

    function getLinks() {
        return [...listRef.current!.querySelectorAll<HTMLElement>("a")];
    }

    // Drawn without React, because it changes in every frame.
    function draw(shape: WhipShape | null) {
        const stroke = strokeRef.current!;
        const height = listRef.current!.offsetHeight;

        shapeRef.current = shape;
        stroke.setAttribute("d", shape ? getWhipPath(shape, height) : "");
        stroke.style.strokeWidth = `${height * (shape?.thickness ?? 1)}px`;

        for (const link of getLinks()) {
            const { left, right } = getSpan(link);
            const center = (left + right) / 2;

            link.toggleAttribute(
                "data-covered",
                shape !== null && shape.left < center && center < shape.right,
            );
        }
    }

    useLayoutEffect(() => {
        const link = getLinks()[activeIndex];
        const from = shapeRef.current;

        if (!link) {
            draw(null);
            return;
        }

        const to = getSpan(link);
        const isSamePlace = from?.left === to.left && from.right === to.right;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (!from || isSamePlace || prefersReducedMotion) {
            draw(getRestingShape(to));
            return;
        }

        const startTime = performance.now();

        let frame = requestAnimationFrame(function animate() {
            const time = performance.now() - startTime;

            if (time >= WHIP_DURATION) {
                draw(getRestingShape(to));
                return;
            }

            draw(getWhipShape(from, to, time));
            frame = requestAnimationFrame(animate);
        });

        return () => cancelAnimationFrame(frame);
    }, [activeIndex]);

    const handleResize = useEffectEvent(() => {
        const link = getLinks()[activeIndex];

        if (link) {
            draw(getRestingShape(getSpan(link)));
        }
    });

    // The texts change their size with the language, the window and the font.
    useEffect(() => {
        const observer = new ResizeObserver(() => handleResize());

        // The border box includes the padding, which depends on the window.
        getLinks().forEach((link) => observer.observe(link, { box: "border-box" }));

        return () => observer.disconnect();
    }, []);

    return (
        <nav className={styles.menu} aria-label={t("menu.label")}>
            <svg className={styles.panel} aria-hidden="true">
                <path ref={strokeRef} className={styles.stroke} />
            </svg>
            <ul ref={listRef} className={styles.list}>
                {ITEMS.map(({ path, name }) => (
                    <li key={path}>
                        <NavLink to={path} end={path === "/"} className={styles.link}>
                            {t(`menu.${name}`)}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
