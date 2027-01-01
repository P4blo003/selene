// ==============================
// TYPES
// ==============================

/** Limits of the panel along its movement, in pixels: left and right, or top and bottom. */
export interface Span {
    start: number;
    end: number;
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
export function getProgress(time: number, start: number, end: number): number {
    return Math.min(1, Math.max(0, (time - start) / (end - start)));
}

export function interpolate(from: number, to: number, progress: number): number {
    return from + (to - from) * progress;
}

/** Bounce that fades away, between -1 and 1. */
export function getRecoil(time: number, start: number, end: number = WHIP_DURATION): number {
    const progress = getProgress(time, start, end);

    return Math.sin(progress * Math.PI * 3) * (1 - progress) ** 2;
}

/**
 * Gets the shape of the panel while it moves like a whip: it takes a run-up, the head shoots out,
 * and the tail stays behind until it catches up with a crack.
 */
export function getWhipShape(from: Span, to: Span, time: number): WhipShape {
    const direction = to.start + to.end >= from.start + from.end ? 1 : -1;
    const [fromHead, toHead, fromTail, toTail] =
        direction === 1
            ? [from.end, to.end, from.start, to.start]
            : [from.start, to.start, from.end, to.end];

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
        start: Math.min(head, tail),
        end: Math.max(head, tail),
        // A stretched rope gets thinner, and it swells with the crack.
        thickness: 1 - 0.34 * tension + 0.1 * getRecoil(time, TAIL_END),
        amplitude: MAX_AMPLITUDE * tension * direction,
        phase: time / 45,
    };
}

/** Gets how much the wave moves a point, given its distance to the head. */
function getWave(shape: WhipShape, fromHead: number, length: number): number {
    // The wave grows from the head, which leads the way, to the loose tail.
    const strength = length > 0 ? fromHead / length : 0;
    const wave = Math.sin((fromHead / WAVE_LENGTH) * Math.PI * 2 - shape.phase);

    return Math.abs(shape.amplitude) * strength * wave;
}

/**
 * Gets the SVG path of a panel that moves horizontally. It is the centre line, which is drawn
 * with a thick stroke.
 */
export function getHorizontalPath(shape: WhipShape, height: number): string {
    const radius = (height * shape.thickness) / 2;
    const start = shape.start + radius;
    const end = Math.max(start, shape.end - radius);
    const points: string[] = [];

    for (let index = 0; index <= PATH_POINTS; index++) {
        const x = interpolate(start, end, index / PATH_POINTS);
        const fromHead = shape.amplitude >= 0 ? end - x : x - start;
        const y = height / 2 + getWave(shape, fromHead, end - start);

        points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    }

    return `M${points.join("L")}`;
}

/** Gets the SVG path of a wide panel that moves vertically. It is the outline, to be filled. */
export function getVerticalPath(shape: WhipShape, width: number, cornerRadius: number): string {
    // Under tension it gets narrower.
    const inset = Math.max(0, width * (1 - shape.thickness) * 0.12);
    const radius = Math.min(cornerRadius, (shape.end - shape.start) / 2);
    const start = shape.start + radius;
    const end = shape.end - radius;
    const left: string[] = [];
    const right: string[] = [];

    for (let index = 0; index <= PATH_POINTS; index++) {
        const y = interpolate(start, end, index / PATH_POINTS);
        const fromHead = shape.amplitude >= 0 ? end - y : y - start;
        const wave = getWave(shape, fromHead, end - start);

        right.push(`${(width - inset + wave).toFixed(2)} ${y.toFixed(2)}`);
        left.unshift(`${(inset + wave).toFixed(2)} ${y.toFixed(2)}`);
    }

    const arc = `A${radius} ${radius} 0 0 1`;
    const topLeft = Number(left.at(-1)!.split(" ")[0]) + radius;
    const topRight = Number(right[0].split(" ")[0]) - radius;
    const bottomRight = Number(right.at(-1)!.split(" ")[0]) - radius;
    const bottomLeft = Number(left[0].split(" ")[0]) + radius;

    return (
        `M${topLeft} ${shape.start}L${topRight} ${shape.start}${arc} ${right.join("L")}` +
        `${arc} ${bottomRight} ${shape.end}L${bottomLeft} ${shape.end}${arc} ${left.join("L")}` +
        `${arc} ${topLeft} ${shape.start}Z`
    );
}
