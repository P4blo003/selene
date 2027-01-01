// ==============================
// IMPORTS
// ==============================

// External:
import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router";

// Internal:
import { getHorizontalPath } from "../../shared/whip/whip.ts";
import { prefersReducedMotion } from "../../shared/whip/whipMotion.ts";
import { ExitLink } from "../dashboard/ExitLink.tsx";
import { isDashboardPath } from "../dashboard/sections.ts";
import { MainMenu } from "./MainMenu.tsx";
import {
    FOLD_DURATION,
    getFoldingPanel,
    getUnfoldingPanel,
    UNFOLD_DURATION,
    type NavigationPanel,
    type NavigationPlace,
} from "./navigationShape.ts";
import styles from "./HeaderNavigation.module.css";

// ==============================
// FUNCTIONS
// ==============================

/** Gets the place of an element inside the header, which is the parent of the panel. */
function getPlace(element: Element, header: Element): NavigationPlace {
    const { left, right, top } = element.getBoundingClientRect();
    const origin = header.getBoundingClientRect();

    return { span: { start: left - origin.left, end: right - origin.left }, top: top - origin.top };
}

function getRestingPanel({ span, top }: NavigationPlace, opacity: number): NavigationPanel {
    return { shape: { ...span, thickness: 1, amplitude: 0, phase: 0 }, top, opacity };
}

// ==============================
// NAVIGATION
// ==============================

/**
 * Main menu, or the link to leave the dashboard. When they change, a panel takes the menu to the
 * link or brings it back.
 */
export function HeaderNavigation() {
    const { pathname } = useLocation();
    const isInDashboard = isDashboardPath(pathname);

    const svgRef = useRef<SVGSVGElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const exitRef = useRef<HTMLDivElement>(null);

    const wasInDashboardRef = useRef(isInDashboard);
    /** Last active item of the menu, where the panel starts. */
    const lastItemRef = useRef<Element | null>(null);
    /** Only while it moves, to continue from there if the user changes their mind. */
    const panelRef = useRef<NavigationPanel | null>(null);

    useLayoutEffect(() => {
        const item = menuRef.current!.querySelector('[aria-current="page"]');

        if (item) {
            lastItemRef.current = item;
        }
    }, [pathname]);

    // Drawn without React, because it changes in every frame.
    useLayoutEffect(() => {
        if (wasInDashboardRef.current === isInDashboard) {
            return;
        }

        wasInDashboardRef.current = isInDashboard;

        if (prefersReducedMotion()) {
            return;
        }

        const svg = svgRef.current!;
        const path = svg.querySelector("path")!;
        const header = svg.parentElement!;
        const menuBox = menuRef.current!;
        const exitBox = exitRef.current!;
        const link = exitBox.querySelector("a")!;
        const items = [...menuBox.querySelectorAll("[data-whip-item]")];

        const menu = getPlace(menuBox, header);
        const exit = getPlace(link, header);
        const activeItem = lastItemRef.current ? getPlace(lastItemRef.current, header) : menu;
        const texts = [...items, link].map((element) => {
            const { start, end } = getPlace(element, header).span;

            return { element, center: (start + end) / 2 };
        });

        const from =
            panelRef.current ??
            (isInDashboard ? getRestingPanel(activeItem, 1) : getRestingPanel(exit, 0));
        const duration = isInDashboard ? FOLD_DURATION : UNFOLD_DURATION;
        const height = link.offsetHeight;
        const startTime = performance.now();
        let frame = 0;

        function draw(panel: NavigationPanel) {
            const { shape } = panel;
            // In a narrow window the texts of the other row are not behind the panel.
            const isInMenuRow = Math.abs(panel.top - menu.top) < height / 2;
            const isInExitRow = Math.abs(panel.top - exit.top) < height / 2;

            panelRef.current = panel;
            path.setAttribute("d", getHorizontalPath(shape, height));
            path.setAttribute("transform", `translate(0 ${panel.top})`);
            path.style.strokeWidth = `${height * shape.thickness}px`;
            path.style.opacity = `${panel.opacity}`;

            for (const { element, center } of texts) {
                const isInRow = element === link ? isInExitRow : isInMenuRow;
                const isCovered = isInRow && shape.start < center && center < shape.end;

                element.toggleAttribute("data-covered", isCovered && panel.opacity > 0.5);

                if (isCovered) {
                    element.toggleAttribute("data-shown", true);
                } else if ((element === link) !== isInDashboard) {
                    // The panel takes away what it leaves behind.
                    element.toggleAttribute("data-shown", false);
                }
            }
        }

        function finish() {
            cancelAnimationFrame(frame);
            path.removeAttribute("d");
            menuBox.removeAttribute("data-moving");
            exitBox.removeAttribute("data-moving");
            link.removeAttribute("data-covered");

            for (const { element } of texts) {
                element.removeAttribute("data-shown");
            }

            if (isInDashboard) {
                items.forEach((element) => element.removeAttribute("data-covered"));
            }
        }

        function step() {
            const time = performance.now() - startTime;

            if (time >= duration) {
                panelRef.current = null;
                finish();
                return;
            }

            draw(
                isInDashboard
                    ? getFoldingPanel(from, menu, exit, time)
                    : getUnfoldingPanel(from, menu, activeItem.span, time),
            );
            frame = requestAnimationFrame(step);
        }

        // Before folding, the whole menu is visible.
        if (isInDashboard && !panelRef.current) {
            items.forEach((element) => element.toggleAttribute("data-shown", true));
        }

        menuBox.toggleAttribute("data-moving", true);
        exitBox.toggleAttribute("data-moving", true);
        step();

        return finish;
    }, [isInDashboard]);

    return (
        <>
            <svg ref={svgRef} className={styles.panel} aria-hidden="true">
                <path />
            </svg>
            <div ref={menuRef} className={styles.menu} data-active={!isInDashboard || undefined}>
                <MainMenu />
            </div>
            <div ref={exitRef} className={styles.exit} data-active={isInDashboard || undefined}>
                <ExitLink />
            </div>
        </>
    );
}
