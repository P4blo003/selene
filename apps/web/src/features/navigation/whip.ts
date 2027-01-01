// ==============================
// TYPES
// ==============================

/** Horizontal limits of the panel, in pixels. */
export interface Span {
    left: number;
    right: number;
}

/** Shape of the panel at a given moment. */
export interface WhipShape extends Span {
    /** Height compared with the panel at rest. */
    thickness: number;
    /** Height of the wave, in pixels. */
    amplitude: number;
    /** Movement of the wave along the panel, in radians. */
    phase: number;
}

// ==============================
// CONSTANTS
// ==============================

// Times, in milliseconds.
const RUN_UP_END = 130;
const HEAD_END = 330;
const TAIL_START = 210;
const TAIL_END = 450;
export const WHIP_DURATION = 800;

// Distances, in pixels.
const RUN_UP_DISTANCE = 9;
const MAX_AMPLITUDE = 9;
const RECOIL_DISTANCE = 11;
const WAVE_LENGTH = 190;

const PATH_POINTS = 24;

// ==============================
// FUNCTIONS
// ==============================

/** Progress from 0 to 1 between two times. */
function getProgress(time: number, start: number, end: number): number {
    return Math.min(1, Math.max(0, (time - start) / (end - start)));
}

function interpolate(from: number, to: number, progress: number): number {
    return from + (to - from) * progress;
}

/** Bounce that fades away, from 0 to 1 and back to 0. */
function getRecoil(time: number, start: number): number {
    const progress = getProgress(time, start, WHIP_DURATION);

    return Math.sin(progress * Math.PI * 3) * (1 - progress) ** 2;
}

/**
 * Gets the shape of the panel while it moves like a whip: it takes a run-up, the head shoots out,
 * and the tail stays behind until it catches up with a crack.
 */
export function getWhipShape(from: Span, to: Span, time: number): WhipShape {
    const direction = to.left + to.right >= from.left + from.right ? 1 : -1;
    const [fromHead, toHead, fromTail, toTail] =
        direction === 1
            ? [from.right, to.right, from.left, to.left]
            : [from.left, to.left, from.right, to.right];

    const runUp =
        Math.sin((getProgress(time, 0, RUN_UP_END) * Math.PI) / 2) *
        (1 - getProgress(time, RUN_UP_END, TAIL_START));
    const headProgress = 1 - (1 - getProgress(time, RUN_UP_END, HEAD_END)) ** 3;
    // It accelerates until the end, like the tip of a whip.
    const tailProgress = getProgress(time, TAIL_START, TAIL_END) ** 3;

    const head =
        interpolate(fromHead, toHead, headProgress) +
        direction * RECOIL_DISTANCE * getRecoil(time, HEAD_END) -
        direction * RUN_UP_DISTANCE * runUp;
    const tail =
        interpolate(fromTail, toTail, tailProgress) +
        direction * RECOIL_DISTANCE * getRecoil(time, TAIL_END) -
        direction * RUN_UP_DISTANCE * 0.4 * runUp;

    const tension = Math.sin(getProgress(time, RUN_UP_END, TAIL_END) * Math.PI);

    return {
        left: Math.min(head, tail),
        right: Math.max(head, tail),
        // A stretched rope gets thinner, and it swells with the crack.
        thickness: 1 - 0.34 * tension + 0.1 * getRecoil(time, TAIL_END),
        amplitude: MAX_AMPLITUDE * tension * direction,
        phase: time / 45,
    };
}

/** Gets the SVG path of the centre line of the panel, which is drawn with a thick stroke. */
export function getWhipPath(shape: WhipShape, height: number): string {
    const radius = (height * shape.thickness) / 2;
    const start = shape.left + radius;
    const end = Math.max(start, shape.right - radius);
    const points: string[] = [];

    for (let index = 0; index <= PATH_POINTS; index++) {
        const x = interpolate(start, end, index / PATH_POINTS);
        // The wave grows from the head, which leads the way, to the loose tail.
        const fromHead = shape.amplitude >= 0 ? end - x : x - start;
        const strength = end > start ? fromHead / (end - start) : 0;
        const wave = Math.sin((fromHead / WAVE_LENGTH) * Math.PI * 2 - shape.phase);
        const y = height / 2 + Math.abs(shape.amplitude) * strength * wave;

        points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    }

    return `M${points.join("L")}`;
}
