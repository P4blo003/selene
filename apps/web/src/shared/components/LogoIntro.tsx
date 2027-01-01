// ==============================
// IMPORTS
// ==============================

// External:
import { useEffectEvent, useLayoutEffect, useRef } from "react";

// Internal:
import styles from "./LogoIntro.module.css";

// ==============================
// TYPES
// ==============================

interface LogoIntroProps {
    /** Whether the page below is still loading. The name waits still until it ends. */
    isLoading: boolean;
    /** Called when the animation ends, or at once if the user prefers less motion. */
    onFinish: () => void;
}

// ==============================
// CONSTANTS
// ==============================

const INITIAL = "S";
const REST = [..."elene"];

// Times, in milliseconds.
const WORD_FADE_IN = 450;
/** Time to read the name, even if the page loads at once. */
const MIN_WAIT = 1000;
const WHIP_RUN_UP = 240;
const WHIP_LETTER_DELAY = 50;
const WHIP_SNAP = 380;
const RECOIL_DURATION = 620;
const ZOOM_DURATION = 800;
const EXIT_DURATION = 450;

// Starts of each step, from the beginning of the whip.
const RECOIL_START = 620;
const ZOOM_START = RECOIL_START + RECOIL_DURATION;
const EXIT_START = ZOOM_START + ZOOM_DURATION;

// Measures of the S in the heading font, in em. They match "transform-origin" in the styles.
const STROKE_CENTER_X = 0.287;
const STROKE_RADIUS = 0.05;
/** Where the letters disappear, from the start of the first one. Matches "clip-path". */
const CLIP_EDGE = -0.28;

// ==============================
// FUNCTIONS
// ==============================

/** Pulls the letters behind the S like a whip: the wave grows towards the last letter. */
function animateWhip(letters: HTMLElement[], fontSize: number, wait: number): Animation[] {
    return letters.map((letter, index) => {
        const distance = CLIP_EDGE * fontSize - letter.offsetLeft - letter.offsetWidth * 1.2;
        // Every letter starts at once, but the last ones take longer to snap.
        const runUp = WHIP_RUN_UP + index * WHIP_LETTER_DELAY;
        const duration = runUp + WHIP_SNAP;
        const strength = 0.5 + index * 0.25;
        // Each letter bends to the opposite side of the previous one.
        const side = index % 2 === 0 ? -1 : 1;

        function at(progress: number, lift: number, angle: number, stretch: number) {
            const x = distance * progress;
            const y = lift * strength * side * fontSize;

            return `translate(${x}px, ${y}px) rotate(${angle * strength * side}deg) scaleX(${stretch})`;
        }

        return letter.animate(
            [
                { transform: at(0, 0, 0, 1), easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
                // Takes a run-up in the opposite direction.
                {
                    offset: runUp / duration,
                    transform: at(-0.03 - index * 0.012, 0.03, -3, 1),
                    easing: "cubic-bezier(0.6, 0, 0.9, 0.6)",
                },
                {
                    offset: (runUp + WHIP_SNAP * 0.42) / duration,
                    transform: at(0.22, 0.24, 13, 1.12),
                    easing: "linear",
                },
                {
                    offset: (runUp + WHIP_SNAP * 0.74) / duration,
                    transform: at(0.68, -0.16, -9, 1.3),
                    easing: "linear",
                },
                { transform: at(1, 0, 0, 1) },
            ],
            {
                delay: wait,
                duration,
                fill: "both",
            },
        );
    });
}

/** Shakes the S with the hit of the letters and leaves it in the centre of the window. */
function animateRecoil(
    initial: HTMLElement,
    center: number,
    fontSize: number,
    wait: number,
): Animation {
    return initial.animate(
        [
            { transform: "none", easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
            {
                offset: 0.2,
                transform: `translateX(${-0.16 * fontSize}px) skewX(9deg) scaleX(0.84)`,
                easing: "cubic-bezier(0.5, 0, 0.3, 1)",
            },
            {
                offset: 0.68,
                transform: `translateX(${center * 1.05}px) skewX(-4deg) scaleX(1.04)`,
                easing: "ease-in-out",
            },
            { transform: `translateX(${center}px)` },
        ],
        { delay: wait + RECOIL_START, duration: RECOIL_DURATION, fill: "forwards" },
    );
}

/** Goes through the stroke of the S until its colour covers the window. */
function animateZoom(
    initial: HTMLElement,
    center: number,
    fontSize: number,
    wait: number,
): Animation {
    const windowRadius = Math.hypot(window.innerWidth, window.innerHeight) / 2;
    const scale = (windowRadius / (STROKE_RADIUS * fontSize)) * 1.1;

    return initial.animate(
        [
            {
                transform: `translateX(${center}px) scale(1)`,
                color: "var(--color-text)",
                easing: "ease-out",
            },
            {
                offset: 0.22,
                transform: `translateX(${center}px) scale(0.88)`,
                color: "var(--color-text)",
                easing: "cubic-bezier(0.75, 0, 0.9, 0.3)",
            },
            // A softer colour, to avoid a white flash in the dark mode.
            {
                transform: `translateX(${center}px) scale(${scale})`,
                color: "var(--color-surface)",
            },
        ],
        { delay: wait + ZOOM_START, duration: ZOOM_DURATION, fill: "forwards" },
    );
}

// ==============================
// INTRO
// ==============================

/** Covers the window with the name of Selene while the page below loads, and then reveals it. */
export function LogoIntro({ isLoading, onFinish }: LogoIntroProps) {
    const introRef = useRef<HTMLDivElement>(null);
    const wordRef = useRef<HTMLDivElement>(null);
    const initialRef = useRef<HTMLSpanElement>(null);
    const restRef = useRef<HTMLSpanElement>(null);
    const startTimeRef = useRef(0);

    const handleFinish = useEffectEvent(onFinish);

    // Before the first paint, so nothing is shown when the animation is skipped.
    useLayoutEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            handleFinish();
            return;
        }

        startTimeRef.current = performance.now();

        const fadeIn = wordRef.current!.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: WORD_FADE_IN,
            easing: "ease-out",
        });

        return () => fadeIn.cancel();
    }, []);

    useLayoutEffect(() => {
        if (isLoading) {
            return;
        }

        const wait = Math.max(0, MIN_WAIT - (performance.now() - startTimeRef.current));

        const intro = introRef.current!;
        const word = wordRef.current!;
        const initial = initialRef.current!;
        const letters = [...restRef.current!.children] as HTMLElement[];

        const fontSize = parseFloat(getComputedStyle(word).fontSize);
        const center = word.offsetWidth / 2 - STROKE_CENTER_X * fontSize;

        const exit = intro.animate([{ opacity: 1 }, { opacity: 0 }], {
            delay: wait + EXIT_START,
            duration: EXIT_DURATION,
            easing: "ease-out",
            fill: "forwards",
        });

        const animations = [
            ...animateWhip(letters, fontSize, wait),
            animateRecoil(initial, center, fontSize, wait),
            animateZoom(initial, center, fontSize, wait),
            exit,
        ];

        // It is not called when the animation is cancelled.
        exit.onfinish = () => handleFinish();

        return () => animations.forEach((animation) => animation.cancel());
    }, [isLoading]);

    return (
        <div ref={introRef} className={styles.intro} aria-hidden="true">
            <div ref={wordRef} className={styles.word}>
                <span ref={initialRef} className={styles.initial}>
                    {INITIAL}
                </span>
                <span ref={restRef} className={styles.rest}>
                    {REST.map((letter, index) => (
                        <span key={index} className={styles.letter}>
                            {letter}
                        </span>
                    ))}
                </span>
            </div>
        </div>
    );
}
