// ==============================
// IMPORTS
// ==============================

// External:
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";

// Internal:
import { getHorizontalPath, type Span, type WhipShape } from "./whip.ts";
import { createWhipMotion, type WhipMotion } from "./whipMotion.ts";

// ==============================
// FUNCTIONS
// ==============================

function getSpan(item: HTMLElement): Span {
    return { start: item.offsetLeft, end: item.offsetLeft + item.offsetWidth };
}

function getItems(list: HTMLElement): HTMLElement[] {
    return [...list.querySelectorAll<HTMLElement>("[data-whip-item]")];
}

/** Draws the panel without React, because it changes in every frame. */
function drawMarker(list: HTMLElement, stroke: SVGPathElement, shape: WhipShape | null): void {
    const height = list.offsetHeight;

    stroke.setAttribute("d", shape ? getHorizontalPath(shape, height) : "");
    stroke.style.strokeWidth = `${height * (shape?.thickness ?? 1)}px`;

    for (const item of getItems(list)) {
        const { start, end } = getSpan(item);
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
 * Marks the active item of a row with a panel that moves like a whip. The items behind which the
 * panel passes have the attribute "data-covered".
 * @param listRef Element with the items, which have the attribute "data-whip-item".
 * @param strokeRef Path of the panel, below the items.
 * @param activeIndex Position of the active item, or -1 if there is none.
 */
export function useWhipMarker(
    listRef: RefObject<HTMLElement | null>,
    strokeRef: RefObject<SVGPathElement | null>,
    activeIndex: number,
): void {
    const motionRef = useRef<WhipMotion | null>(null);

    useLayoutEffect(() => {
        motionRef.current ??= createWhipMotion((shape) =>
            drawMarker(listRef.current!, strokeRef.current!, shape),
        );

        const item = getItems(listRef.current!)[activeIndex];

        if (item) {
            motionRef.current.moveTo(getSpan(item));
        } else {
            motionRef.current.clear();
        }
    }, [activeIndex, listRef, strokeRef]);

    const handleResize = useEffectEvent(() => {
        const item = getItems(listRef.current!)[activeIndex];

        if (item) {
            motionRef.current?.jumpTo(getSpan(item));
        }
    });

    // The texts change their size with the language, the window and the font.
    useEffect(() => {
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
