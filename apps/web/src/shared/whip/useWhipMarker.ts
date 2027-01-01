// ==============================
// IMPORTS
// ==============================

// External:
import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";

// Internal:
import { getHorizontalPath, getVerticalPath, type Span, type WhipShape } from "./whip.ts";
import { createWhipMotion, type WhipMotion } from "./whipMotion.ts";

// ==============================
// CONSTANTS
// ==============================

/** Semicircles at the sides of an item of 44 pixels. */
const COLUMN_RADIUS = 22;

// ==============================
// FUNCTIONS
// ==============================

/** The list can change its direction with the size of the window. */
function isColumn(list: HTMLElement): boolean {
    return getComputedStyle(list).flexDirection === "column";
}

function getSpan(list: HTMLElement, item: HTMLElement): Span {
    return isColumn(list)
        ? { start: item.offsetTop, end: item.offsetTop + item.offsetHeight }
        : { start: item.offsetLeft, end: item.offsetLeft + item.offsetWidth };
}

function getItems(list: HTMLElement): HTMLElement[] {
    return [...list.querySelectorAll<HTMLElement>("[data-whip-item]")];
}

/** Draws the panel without React, because it changes in every frame. */
function drawMarker(list: HTMLElement, path: SVGPathElement, shape: WhipShape | null): void {
    const height = list.offsetHeight;

    if (!shape) {
        path.setAttribute("d", "");
    } else if (isColumn(list)) {
        path.dataset.direction = "column";
        path.setAttribute("d", getVerticalPath(shape, list.offsetWidth, COLUMN_RADIUS));
    } else {
        path.dataset.direction = "row";
        path.setAttribute("d", getHorizontalPath(shape, height));
        path.style.strokeWidth = `${height * shape.thickness}px`;
    }

    for (const item of getItems(list)) {
        const { start, end } = getSpan(list, item);
        const center = (start + end) / 2;

        item.toggleAttribute(
            "data-covered",
            shape !== null && shape.start < center && center < shape.end,
        );
    }
}

// ==============================
// HOOK
// ==============================

/**
 * Marks the active item of a flex row or column with a panel that moves like a whip. The items behind which the
 * panel passes have the attribute "data-covered".
 * @param listRef Element with the items, which have the attribute "data-whip-item".
 * @param pathRef Path of the panel, in "WhipMarker".
 * @param activeIndex Position of the active item, or -1 if there is none.
 */
export function useWhipMarker(
    listRef: RefObject<HTMLElement | null>,
    pathRef: RefObject<SVGPathElement | null>,
    activeIndex: number,
): void {
    const motionRef = useRef<WhipMotion | null>(null);

    useLayoutEffect(() => {
        motionRef.current ??= createWhipMotion((shape) =>
            drawMarker(listRef.current!, pathRef.current!, shape),
        );

        const item = getItems(listRef.current!)[activeIndex];

        if (item) {
            motionRef.current.moveTo(getSpan(listRef.current!, item));
        } else {
            motionRef.current.clear();
        }
    }, [activeIndex, listRef, pathRef]);

    const handleResize = useEffectEvent(() => {
        const item = getItems(listRef.current!)[activeIndex];

        if (item) {
            motionRef.current?.jumpTo(getSpan(listRef.current!, item));
        }
    });

    // The texts change their size with the language, the window and the font. It is a layout effect
    // to stop before the list is removed, which also counts as a change of size.
    useLayoutEffect(() => {
        let isFirstCall = true;

        const observer = new ResizeObserver(() => {
            // The first call only tells the initial size.
            if (!isFirstCall) {
                handleResize();
            }

            isFirstCall = false;
        });

        // The border box includes the padding, which depends on the window.
        getItems(listRef.current!).forEach((item) => observer.observe(item, { box: "border-box" }));

        return () => {
            observer.disconnect();
            motionRef.current?.stop();
        };
    }, [listRef]);
}
