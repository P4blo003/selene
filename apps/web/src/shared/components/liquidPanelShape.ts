// ==============================
// IMPORTS
// ==============================

// Internal:
import { getProgress, getRecoil, interpolate } from "../whip/whip.ts";

// ==============================
// TYPES
// ==============================

/** Limits of the panel, in pixels. */
export interface PanelEdges {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

// ==============================
// CONSTANTS
// ==============================

// Times, in milliseconds.
export const OPEN_DURATION = 560;
export const RESIZE_DURATION = 420;

// Distances, in pixels.
const RECOIL_DISTANCE = 9;
const MAX_PINCH = 16;

// ==============================
// FUNCTIONS
// ==============================

/** Fast at the start, like something that is thrown. */
function easeOut(progress: number): number {
    return 1 - (1 - progress) ** 3;
}

/** Fast at the end, like the tip of a whip. */
function easeIn(progress: number): number {
    return progress ** 3;
}

/**
 * Gets the panel while it grows from a drop: the bottom falls first, then it widens, and the top
 * lets go at the end.
 */
export function getOpeningEdges(from: PanelEdges, to: PanelEdges, time: number): PanelEdges {
    return {
        top:
            interpolate(from.top, to.top, easeIn(getProgress(time, 110, 300))) +
            RECOIL_DISTANCE * 0.7 * getRecoil(time, 300, OPEN_DURATION),
        right: to.right,
        bottom:
            interpolate(from.bottom, to.bottom, easeOut(getProgress(time, 40, 260))) +
            RECOIL_DISTANCE * getRecoil(time, 260, OPEN_DURATION),
        left:
            interpolate(from.left, to.left, easeOut(getProgress(time, 110, 320))) -
            RECOIL_DISTANCE * 0.7 * getRecoil(time, 320, OPEN_DURATION),
    };
}

/** Gets the panel while its content changes of height. */
export function getResizingEdges(from: PanelEdges, to: PanelEdges, time: number): PanelEdges {
    const direction = Math.sign(to.bottom - from.bottom);

    return {
        ...to,
        bottom:
            interpolate(from.bottom, to.bottom, easeOut(getProgress(time, 0, 210))) +
            direction * RECOIL_DISTANCE * getRecoil(time, 210, RESIZE_DURATION),
    };
}

/**
 * Gets the SVG path of the panel.
 * @param pinch How much the sides go inwards, from 0 to 1, like a stretched drop.
 */
export function getPanelPath(edges: PanelEdges, cornerRadius: number, pinch: number): string {
    const { top, right, bottom, left } = edges;
    const width = right - left;
    const height = bottom - top;
    const radius = Math.max(0, Math.min(cornerRadius, width / 2, height / 2));
    const middle = (top + bottom) / 2;
    const depth = Math.min(MAX_PINCH, width / 4) * pinch;
    const arc = `A${radius} ${radius} 0 0 1`;

    return (
        `M${left + radius} ${top}H${right - radius}${arc} ${right} ${top + radius}` +
        `Q${right - depth} ${middle} ${right} ${bottom - radius}` +
        `${arc} ${right - radius} ${bottom}H${left + radius}${arc} ${left} ${bottom - radius}` +
        `Q${left + depth} ${middle} ${left} ${top + radius}${arc} ${left + radius} ${top}Z`
    );
}
