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
import { MainMenu } from "./MainMenu.tsx";
import { isManagementPath } from "./managementPath.ts";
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
 * Main menu, or the link to go back to it from the pages to manage something. When they change, a
 * panel takes the menu to the link or brings it back.
 */
export function HeaderNavigation() {
    const { pathname } = useLocation();
    const isMenuHidden = isManagementPath(pathname);

    const svgRef = useRef<SVGSVGElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const exitRef = useRef<HTMLDivElement>(null);

    const wasMenuHiddenRef = useRef(isMenuHidden);
    /** Active item of the menu, or the last one while the menu is hidden. */
    const lastItemRef = useRef<Element | null>(null);
    /** Only while it moves, to continue from there if the user changes their mind. */
    const panelRef = useRef<NavigationPanel | null>(null);

    useLayoutEffect(() => {
        if (!isMenuHidden) {
            lastItemRef.current = menuRef.current!.querySelector('[aria-current="page"]');
        }
    }, [pathname, isMenuHidden]);

    // Drawn without React, because it changes in every frame.
    useLayoutEffect(() => {
        if (wasMenuHiddenRef.current === isMenuHidden) {
            return;
        }

        wasMenuHiddenRef.current = isMenuHidden;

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
        const activeItem = lastItemRef.current ? getPlace(lastItemRef.current, header) : null;
        const texts = [...items, link].map((element) => {
            const { start, end } = getPlace(element, header).span;

            return { element, center: (start + end) / 2 };
        });

        const from =
            panelRef.current ??
            (isMenuHidden
                ? getRestingPanel(activeItem ?? menu, activeItem ? 1 : 0)
                : getRestingPanel(exit, 0));
        const duration = isMenuHidden ? FOLD_DURATION : UNFOLD_DURATION;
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
                } else if ((element === link) !== isMenuHidden) {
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

            // The marker of the menu stays behind the active item.
            for (const element of items) {
                if (isMenuHidden || element !== lastItemRef.current) {
                    element.removeAttribute("data-covered");
                }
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
                isMenuHidden
                    ? getFoldingPanel(from, menu, exit, time)
                    : getUnfoldingPanel(from, menu, activeItem?.span ?? null, time),
            );
            frame = requestAnimationFrame(step);
        }

        // Before folding, the whole menu is visible.
        if (isMenuHidden && !panelRef.current) {
            items.forEach((element) => element.toggleAttribute("data-shown", true));
        }

        menuBox.toggleAttribute("data-moving", true);
        exitBox.toggleAttribute("data-moving", true);
        step();

        return finish;
    }, [isMenuHidden]);

    return (
        <>
            <svg ref={svgRef} className={styles.panel} aria-hidden="true">
                <path />
            </svg>
            <div ref={menuRef} className={styles.menu} data-active={!isMenuHidden || undefined}>
                <MainMenu />
            </div>
            <div ref={exitRef} className={styles.exit} data-active={isMenuHidden || undefined}>
                <ExitLink />
            </div>
        </>
    );
}
