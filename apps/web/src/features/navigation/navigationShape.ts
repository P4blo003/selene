// ==============================
// IMPORTS
// ==============================

// Internal:
import {
    getProgress,
    getWhipShape,
    interpolate,
    WHIP_DURATION,
    type Span,
    type WhipShape,
} from "../../shared/whip/whip.ts";

// ==============================
// TYPES
// ==============================

/** Panel that moves between the menu and the link to leave the dashboard. */
export interface NavigationPanel {
    shape: WhipShape;
    /** Distance to the top of the header, in pixels. They are in different rows if it is narrow. */
    top: number;
    opacity: number;
}

/** Place where the panel can rest. */
export interface NavigationPlace {
    span: Span;
    top: number;
}

// ==============================
// CONSTANTS
// ==============================

/** How many times faster than the normal whip. */
const SPEED = 1.25;

// Times, in milliseconds.
const GROW_DURATION = 170;
const SHRINK_START = 385;
const SHRINK_DURATION = 300;

export const FOLD_DURATION = GROW_DURATION + WHIP_DURATION / SPEED;
export const UNFOLD_DURATION = SHRINK_START + SHRINK_DURATION;

// ==============================
// FUNCTIONS
// ==============================

function smooth(progress: number): number {
    return progress * progress * (3 - 2 * progress);
}

function easeOut(progress: number): number {
    return 1 - (1 - progress) ** 3;
}

/** Changes the size of a panel without the effect of the whip. */
function resize(from: WhipShape, to: Span, progress: number): WhipShape {
    return {
        start: interpolate(from.start, to.start, progress),
        end: interpolate(from.end, to.end, progress),
        thickness: interpolate(from.thickness, 1, progress),
        amplitude: interpolate(from.amplitude, 0, progress),
        phase: from.phase,
    };
}

/** Gets the panel while it covers the whole menu and takes it to the link. */
export function getFoldingPanel(
    from: NavigationPanel,
    menu: NavigationPlace,
    link: NavigationPlace,
    time: number,
): NavigationPanel {
    if (time < GROW_DURATION) {
        const progress = easeOut(time / GROW_DURATION);

        return {
            shape: resize(from.shape, menu.span, progress),
            top: interpolate(from.top, menu.top, progress),
            opacity: interpolate(from.opacity, 1, progress),
        };
    }

    const whipTime = (time - GROW_DURATION) * SPEED;

    return {
        shape: getWhipShape(menu.span, link.span, whipTime),
        top: interpolate(menu.top, link.top, smooth(getProgress(whipTime, 130, 400))),
        // The link has no background at rest.
        opacity: 1 - getProgress(whipTime, 560, WHIP_DURATION),
    };
}

/**
 * Gets the panel while it goes from the link, uncovers the menu and ends in the active item. Without
 * one, because the page is not in the menu, it vanishes.
 */
export function getUnfoldingPanel(
    from: NavigationPanel,
    menu: NavigationPlace,
    activeItem: Span | null,
    time: number,
): NavigationPanel {
    const whipTime = Math.min(time, SHRINK_START) * SPEED;
    const shape = getWhipShape(from.shape, menu.span, whipTime);
    const shrinkProgress = getProgress(time, SHRINK_START, UNFOLD_DURATION);

    return {
        shape:
            activeItem && shrinkProgress > 0
                ? resize(shape, activeItem, smooth(shrinkProgress))
                : shape,
        top: interpolate(from.top, menu.top, smooth(getProgress(whipTime, 130, 400))),
        opacity:
            Math.max(from.opacity, getProgress(whipTime, 0, 90)) *
            (activeItem ? 1 : 1 - shrinkProgress),
    };
}
