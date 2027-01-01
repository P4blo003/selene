// ==============================
// IMPORTS
// ==============================

// Internal:
import { getWhipShape, WHIP_DURATION, type Span, type WhipShape } from "./whip.ts";

// ==============================
// TYPES
// ==============================

/** Movement of a panel between places. */
export interface WhipMotion {
    /** Moves the panel like a whip, from wherever it is now. */
    moveTo: (span: Span) => void;
    /** Puts the panel in a place without moving it. */
    jumpTo: (span: Span) => void;
    /** Removes the panel. */
    clear: () => void;
    /** Stops the movement. */
    stop: () => void;
}

// ==============================
// FUNCTIONS
// ==============================

export function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Creates the movement of a panel.
 * @param draw Draws the panel, or removes it if there is no shape. Called in every frame.
 * @param speed How many times faster than the normal movement.
 */
export function createWhipMotion(
    draw: (shape: WhipShape | null) => void,
    speed: number = 1,
): WhipMotion {
    let current: WhipShape | null = null;
    let target: Span | null = null;
    let frame = 0;

    function show(shape: WhipShape | null) {
        current = shape;
        draw(shape);
    }

    function stop() {
        cancelAnimationFrame(frame);
        target = null;
    }

    function jumpTo(span: Span) {
        stop();
        show({ ...span, thickness: 1, amplitude: 0, phase: 0 });
    }

    function moveTo(span: Span) {
        if (target?.start === span.start && target.end === span.end) {
            return;
        }

        const isSamePlace = current?.start === span.start && current.end === span.end;

        if (!current || isSamePlace || prefersReducedMotion()) {
            jumpTo(span);
            return;
        }

        stop();
        target = span;

        const from = current;
        const startTime = performance.now();

        frame = requestAnimationFrame(function animate() {
            const time = (performance.now() - startTime) * speed;

            if (time >= WHIP_DURATION) {
                jumpTo(span);
                return;
            }

            show(getWhipShape(from, span, time));
            frame = requestAnimationFrame(animate);
        });
    }

    function clear() {
        stop();
        show(null);
    }

    return { moveTo, jumpTo, clear, stop };
}
